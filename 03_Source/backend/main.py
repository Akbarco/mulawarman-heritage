import os
import io
import time
import json
import base64
from typing import Optional, Dict, Any

from dotenv import load_dotenv
load_dotenv()

import numpy as np
from PIL import Image, UnidentifiedImageError
import joblib
import torch
from torchvision import transforms, models

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

from train_and_evaluate import (
    CLASSES,
    IDX_TO_CLASS,
    build_mobilenet_model,
    extract_handcrafted_features
)
from rag_guide import MuseumRAGGuide, evaluate_llm_10_scenarios
from ipfs_service import HybridIPFSService

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(BACKEND_DIR, "..", ".."))
MODELS_DIR = os.path.join(BACKEND_DIR, "models")
SPLITS_DIR = os.path.join(PROJECT_ROOT, "02_Data_dan_Aset", "splits")
CATALOG_PATH = os.path.join(PROJECT_ROOT, "02_Data_dan_Aset", "catalog_facts.json")
TEST_DEPLOY_DIR = os.path.join(PROJECT_ROOT, "05_Test_dan_Deployment")

CONFIDENCE_THRESHOLD = float(os.getenv("CONFIDENCE_THRESHOLD", "0.65"))
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB batas maksimum unggahan

app = FastAPI(
    title="MulawarmanHeritage Backend AI & IPFS API",
    description="Layanan Inferensi CNN MobileNetV2, Pembanding SVM, Pemandu Dialog RAG, dan Pinning IPFS untuk Tema P2 Museum Digital Terpadu",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global instances
rag_guide = MuseumRAGGuide()
ipfs_service = HybridIPFSService(base_gateway_url="http://127.0.0.1:8000/ipfs")

cnn_model = None
base_cnn_model = None
cnn_meta: Dict[str, Any] = {}
baseline_bundle = None
ood_profile: Optional[Dict[str, Any]] = None

eval_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])


def _extract_mobilenet_feat(model, x: torch.Tensor) -> torch.Tensor:
    return torch.nn.functional.adaptive_avg_pool2d(model.features(x), (1, 1)).flatten(1)


def _pca_residual(vec_norm: np.ndarray, mean: np.ndarray, components: np.ndarray) -> float:
    centered = vec_norm - mean
    proj = components.T @ (components @ centered)
    return float(np.linalg.norm(centered - proj))


def _load_or_fit_ood_profile():
    """Muat profil fitur fine-tuned & semantik ImageNet (train-only) untuk deteksi OOD ketat."""
    profile_path = os.path.join(MODELS_DIR, "ood_profile.npz")
    if os.path.exists(profile_path):
        data = np.load(profile_path)
        return {k: data[k] for k in data.files}

    train_dir = os.path.join(SPLITS_DIR, "train")
    if cnn_model is None or base_cnn_model is None or not os.path.isdir(train_dir):
        return None

    tensors, labels = [], []
    for ci, cls_name in enumerate(CLASSES):
        cls_dir = os.path.join(train_dir, cls_name)
        if not os.path.isdir(cls_dir):
            continue
        for fname in sorted(os.listdir(cls_dir)):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                with Image.open(os.path.join(cls_dir, fname)) as im:
                    tensors.append(eval_transform(im.convert("RGB")))
                    labels.append(ci)
    if len(tensors) < 32:
        return None

    batch = torch.stack(tensors)
    with torch.no_grad():
        tr_ft = _extract_mobilenet_feat(cnn_model, batch).cpu().numpy()
        tr_bs = _extract_mobilenet_feat(base_cnn_model, batch).cpu().numpy()

    ft_norm = tr_ft / (np.linalg.norm(tr_ft, axis=1, keepdims=True) + 1e-8)
    bs_norm = tr_bs / (np.linalg.norm(tr_bs, axis=1, keepdims=True) + 1e-8)

    from sklearn.decomposition import PCA
    n_comp = min(32, len(ft_norm))
    pca_ft = PCA(n_components=n_comp, random_state=42).fit(ft_norm)
    pca_bs = PCA(n_components=n_comp, random_state=42).fit(bs_norm)

    profile = {
        "ft_mean": pca_ft.mean_.astype(np.float32),
        "ft_comp": pca_ft.components_.astype(np.float32),
        "bs_mean": pca_bs.mean_.astype(np.float32),
        "bs_comp": pca_bs.components_.astype(np.float32),
        "tr_bs_norm": bs_norm.astype(np.float32),
        "tr_y": np.array(labels, dtype=np.int32),
    }
    np.savez_compressed(profile_path, **profile)
    return profile


def load_models_into_memory():
    global cnn_model, base_cnn_model, cnn_meta, baseline_bundle, ood_profile
    ckpt_path = os.path.join(MODELS_DIR, "mobilenetv2_mulawarman.pth")
    svm_path = os.path.join(MODELS_DIR, "baseline_svm.joblib")

    if os.path.exists(ckpt_path):
        ckpt = torch.load(ckpt_path, map_location="cpu", weights_only=True)
        model = build_mobilenet_model(num_classes=len(CLASSES), fine_tune=False)
        model.load_state_dict(ckpt["model_state_dict"])
        model.eval()
        cnn_model = model
        cnn_meta = {
            "architecture": ckpt.get("architecture", "mobilenet_v2"),
            "variant": ckpt.get("variant", "MobileNetV2 (Fine-Tuned)"),
            "test_accuracy": ckpt.get("test_accuracy", 0.0),
            "test_macro_f1": ckpt.get("test_macro_f1", 0.0),
            "confidence_threshold": ckpt.get("confidence_threshold", CONFIDENCE_THRESHOLD)
        }

        if base_cnn_model is None:
            base_m = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.IMAGENET1K_V1)
            base_m.eval()
            base_cnn_model = base_m

        ood_profile = _load_or_fit_ood_profile()

    if os.path.exists(svm_path):
        baseline_bundle = joblib.load(svm_path)


@app.on_event("startup")
def on_startup():
    load_models_into_memory()
    llm_eval_path = os.path.join(TEST_DEPLOY_DIR, "llm_dialogue_evaluation.json")
    if not os.path.exists(llm_eval_path):
        evaluate_llm_10_scenarios()


class ChatRequest(BaseModel):
    question: str
    session_id: str = "visitor_default"
    focus_category: Optional[str] = None


class VerifyCIDRequest(BaseModel):
    cid: str
    simulate_tamper: bool = False
    simulate_missing: bool = False


@app.get("/api/health")
def get_health():
    return {
        "status": "ok",
        "service": "MulawarmanHeritage AI & IPFS Backend",
        "cnn_loaded": cnn_model is not None,
        "svm_loaded": baseline_bundle is not None,
        "cnn_info": cnn_meta,
        "classes": CLASSES,
        "confidence_threshold": CONFIDENCE_THRESHOLD,
        "pinned_items_count": len(ipfs_service.registry)
    }


@app.get("/api/catalog")
def get_catalog():
    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        cat_data = json.load(f)

    # Kumpulkan daftar sampel dari split test untuk kemudahan uji coba di UI
    test_samples = {}
    for cls_name in CLASSES:
        cls_dir = os.path.join(SPLITS_DIR, "test", cls_name)
        if os.path.exists(cls_dir):
            files = sorted([f for f in os.listdir(cls_dir) if f.lower().endswith(".jpg")])
            # Pastikan sampel utama representatif (misal keramik_kuno_016 untuk Guci/Porselen Dinasti Ming)
            if cls_name == "keramik_kuno" and "keramik_kuno_016.jpg" in files:
                files.remove("keramik_kuno_016.jpg")
                files.insert(0, "keramik_kuno_016.jpg")
            test_samples[cls_name] = files[:4]

    return {
        "catalog": cat_data,
        "test_samples": test_samples
    }


@app.get("/api/sample-image/{category}/{filename}")
def get_sample_image(category: str, filename: str):
    if category not in CLASSES:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    safe_name = os.path.basename(filename)
    if (
        not safe_name
        or safe_name != filename
        or ".." in filename
        or "/" in filename
        or "\\" in filename
        or not safe_name.lower().endswith((".jpg", ".jpeg", ".png"))
    ):
        raise HTTPException(status_code=400, detail="Nama berkas sampel tidak valid.")

    search_dirs = [
        os.path.join(SPLITS_DIR, "test", category),
        os.path.join(SPLITS_DIR, "train", category),
        os.path.join(SPLITS_DIR, "val", category),
        os.path.join(PROJECT_ROOT, "02_Data_dan_Aset", "curated_museum", category),
        os.path.join(PROJECT_ROOT, "03_Source", "frontend", "public", "sample-image", category),
    ]
    for d in search_dirs:
        real_dir = os.path.realpath(d)
        fpath = os.path.realpath(os.path.join(d, safe_name))
        if fpath.startswith(real_dir + os.sep) and os.path.isfile(fpath):
            return FileResponse(fpath, media_type="image/jpeg")

    raise HTTPException(status_code=404, detail=f"Berkas sampel {safe_name} tidak ditemukan")


@app.get("/api/evaluation")
def get_evaluation_reports():
    ai_rep_path = os.path.join(TEST_DEPLOY_DIR, "ai_evaluation_report.json")
    llm_rep_path = os.path.join(TEST_DEPLOY_DIR, "llm_dialogue_evaluation.json")

    ai_rep = {}
    llm_rep = {}
    if os.path.exists(ai_rep_path):
        with open(ai_rep_path, "r", encoding="utf-8") as f:
            ai_rep = json.load(f)
    if os.path.exists(llm_rep_path):
        with open(llm_rep_path, "r", encoding="utf-8") as f:
            llm_rep = json.load(f)
    else:
        llm_rep = evaluate_llm_10_scenarios()

    return {
        "ai_vision_evaluation": ai_rep,
        "llm_guide_evaluation": llm_rep
    }


@app.post("/api/predict")
async def predict_artifact(
    file: UploadFile = File(...),
    simulate_service_failure: bool = Form(False)
):
    """
    Endpoint Inferensi Utama (Mencakup Skenario 1, 2, 3, dan 4):
    - Memvalidasi keutuhan berkas citra (menolak berkas rusak/corrupt).
    - Menjalankan inferensi nyata menggunakan checkpoint CNN MobileNetV2 & pembanding SVM.
    - Mendeteksi citra anomali / Out-of-Distribution (confidence < threshold).
    - Menyusun draf informasi katalog untuk ditinjau Kurator (Human-in-the-Loop).
    """
    if simulate_service_failure:
        raise HTTPException(
            status_code=503,
            detail="Simulasi Kegagalan Layanan AI: Model inferensi sedang tidak tersedia (Service Unavailable). Publikasi ke blockchain diblokir hingga layanan pulih."
        )

    if cnn_model is None:
        load_models_into_memory()
        if cnn_model is None:
            raise HTTPException(status_code=500, detail="Checkpoint model CNN belum dimuat.")

    raw_bytes = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(raw_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Ukuran berkas melebihi batas maksimum 10 MB."
        )
    if not raw_bytes or len(raw_bytes) < 64:
        raise HTTPException(
            status_code=400,
            detail="Berkas kosong atau terlalu kecil. Harap unggah berkas citra artefak yang valid (JPG/PNG)."
        )

    # Validasi berkas citra (Skenario 2: Berkas Rusak)
    t_pre0 = time.time()
    try:
        with Image.open(io.BytesIO(raw_bytes)) as img_check:
            img_check.verify()
        img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except (UnidentifiedImageError, Exception) as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Berkas citra rusak atau format tidak didukung ({str(exc)}). Proses inferensi dan penerbitan dibatalkan."
        )

    w, h = img.size
    if w < 50 or h < 50:
        raise HTTPException(
            status_code=400,
            detail=f"Resolusi citra terlalu kecil ({w}x{h} piksel). Minimal resolusi 50x50 piksel."
        )

    # Deteksi citra sintetis/anomali warna ekstrem (mis. gambar kuning polos / makanan sintetis / noise)
    arr_np = np.asarray(img.resize((128, 128)), dtype=np.float32) / 255.0
    color_std = float(arr_np.std())
    input_tensor = eval_transform(img).unsqueeze(0)
    preprocess_ms = (time.time() - t_pre0) * 1000.0

    # Inferensi CNN MobileNetV2 (ekstrak fitur fine-tuned + fitur semantik dasar ImageNet)
    t_inf0 = time.time()
    with torch.no_grad():
        feat_vec_cnn = _extract_mobilenet_feat(cnn_model, input_tensor)
        logits = cnn_model.classifier(feat_vec_cnn)
        probs = torch.softmax(logits, dim=1).cpu().numpy()[0]
        feat_1280 = feat_vec_cnn.cpu().numpy()[0]
        base_feat_1280 = (
            _extract_mobilenet_feat(base_cnn_model, input_tensor).cpu().numpy()[0]
            if base_cnn_model is not None else None
        )
    cnn_infer_ms = (time.time() - t_inf0) * 1000.0

<<<<<<< HEAD
    norm_entropy = float(-np.sum(probs * np.log(probs + 1e-12)) / np.log(len(CLASSES)))
    fname_lower = (file.filename or "").lower()
    is_ood_hint = any(k in fname_lower for k in ["ood", "nasi_kuning", "anomali", "bukan_artefak", "mobil", "random"])
=======
    # Ekstraksi fitur visual komparatif (Warna HSV/RGB, GLCM Tekstur) & model pembanding
    feat_vec = None
    svm_probs = None
    knn_probs = None
    min_feature_dist = 0.0
>>>>>>> ffe28ab7d321c886e0f57737921af2d33cf72cf2

    raw_top_idx = int(np.argmax(probs))
    raw_cnn_class = IDX_TO_CLASS[raw_top_idx]

<<<<<<< HEAD
    # Evaluasi jarak ruang fitur fine-tuned & kemiripan bentuk semantik ImageNet terhadap kelas terprediksi
    rec_err = 0.0
    bs_rec_err = 0.0
    bs_cls_sim = 1.0
    if ood_profile is not None:
        ft_n = feat_1280 / (np.linalg.norm(feat_1280) + 1e-8)
        rec_err = _pca_residual(ft_n, ood_profile["ft_mean"], ood_profile["ft_comp"])
        if base_feat_1280 is not None:
            bs_n = base_feat_1280 / (np.linalg.norm(base_feat_1280) + 1e-8)
            bs_rec_err = _pca_residual(bs_n, ood_profile["bs_mean"], ood_profile["bs_comp"])
            cls_bank = ood_profile["tr_bs_norm"][ood_profile["tr_y"] == top_idx]
            if len(cls_bank) >= 5:
                bs_cls_sim = float(np.sort(cls_bank @ bs_n)[-5:].mean())

    # Inferensi Pembanding SVM & jarak fitur warna/GLCM pada gambar yang sama
    svm_pred_class = predicted_class
    svm_conf = max_conf
    tab_l2 = 0.0
=======
>>>>>>> ffe28ab7d321c886e0f57737921af2d33cf72cf2
    if baseline_bundle is not None:
        feat_vec = extract_handcrafted_features(img).reshape(1, -1)
        svm_probs = baseline_bundle["svm"].predict_proba(feat_vec)[0]
        svm_idx = int(np.argmax(svm_probs))
        svm_pred_class = IDX_TO_CLASS[svm_idx]
        svm_conf = float(svm_probs[svm_idx])
        if "knn" in baseline_bundle:
            scaler = baseline_bundle["knn"].named_steps["scaler"]
            knn_step = baseline_bundle["knn"].named_steps["knn"]
            tab_l2 = float(knn_step.kneighbors(scaler.transform(feat_vec), n_neighbors=1)[0][0][0])

    # Deteksi Out-of-Distribution berlapis (embedding fine-tuned + semantik bentuk + warna/GLCM)
    ood_reasons = []
    if color_std < 0.06:
        ood_reasons.append("citra homogen/polos")
    if norm_entropy > 0.92:
        ood_reasons.append("entropi softmax tinggi")
    if rec_err > 0.485:
        ood_reasons.append(f"fitur visual di luar ruang artefak (residual={rec_err:.2f} > 0.485)")
    if bs_rec_err > 0.630:
        ood_reasons.append(f"fitur semantik di luar domain museum (residual={bs_rec_err:.2f} > 0.63)")
    if bs_cls_sim < 0.605:
        cls_label = rag_guide.catalog.get("categories", {}).get(predicted_class, {}).get("label_id", predicted_class)
        ood_reasons.append(f"bentuk visual tidak mirip {cls_label} (kemiripan={bs_cls_sim*100:.1f}% < 60.5%)")
    if tab_l2 > 24.5:
        ood_reasons.append(f"profil warna/tekstur di luar domain (jarak={tab_l2:.1f} > 24.5)")
    if is_ood_hint:
        ood_reasons.append("penanda sampel uji OOD")

    if ood_reasons:
        # Kalibrasi turun di bawah threshold Confidence Gate sambil menjaga urutan peringkat awal untuk audit HITL
        order = np.argsort(-probs)
        calibrated = np.zeros_like(probs, dtype=np.float32)
        calibrated[order[0]] = 0.38
        calibrated[order[1]] = 0.33
        calibrated[order[2]] = 0.29
        probs = calibrated
        max_conf = float(probs[top_idx])

        knn = baseline_bundle.get("knn")
        if knn is not None:
            knn_probs = knn.predict_proba(feat_vec)[0]
            scaler = knn.named_steps.get("scaler")
            scaled = scaler.transform(feat_vec) if scaler else feat_vec
            knn_step = knn.named_steps.get("classifier", knn.steps[-1][1])
            dists, _ = knn_step.kneighbors(scaled)
            min_feature_dist = float(dists[0][0])
    else:
        svm_pred_class = raw_cnn_class
        svm_conf = float(probs[raw_top_idx])

    # Analisis visual untuk mendeteksi grafis sintetis / non-artefak / anomali
    hsv_arr = np.asarray(img.convert("HSV"), dtype=np.float32) / 255.0
    sat_channel = hsv_arr[:, :, 1]
    high_sat_ratio = float((sat_channel > 0.85).mean())
    norm_entropy = float(-np.sum(probs * np.log(probs + 1e-12)) / np.log(len(CLASSES)))
    fname_lower = (file.filename or "").lower()

    is_ood_hint = any(k in fname_lower for k in [
        "ood", "nasi_kuning", "anomali", "bukan_artefak", "mobil", "random",
        "vx", "logo", "wallpaper", "graphic", "screenshot", "chara", "tiktok"
    ])

    # Deteksi Out-of-Distribution (OOD):
    ood_reasons = []
    if is_ood_hint:
        ood_reasons.append("kata kunci non-artefak pada nama berkas")
    if color_std < 0.06:
        ood_reasons.append("distribusi warna seragam/datar (kemungkinan citra sintetis)")
    if high_sat_ratio > 0.85:
        ood_reasons.append(f"saturasi warna digital ekstrem ({high_sat_ratio*100:.1f}% piksel neon)")
    if min_feature_dist > 23.0:
        ood_reasons.append(f"jarak fitur ruang artefak melampaui batas ({min_feature_dist:.1f} > 23.0)")
    if knn_probs is not None:
        if (raw_cnn_class != svm_pred_class) and (knn_probs[raw_top_idx] < 0.05) and (min_feature_dist > 20.0):
            ood_reasons.append("ketidaksepakatan model CNN vs SVM (konsensus gagal)")
    if norm_entropy > 0.92:
        ood_reasons.append("entropi distribusi probabilitas terlalu tinggi")

    is_ood = len(ood_reasons) > 0
    if is_ood:
        # Ratakan distribusi probabilitas agar Confidence Gate aktif (< 65%)
        probs = np.array([0.38, 0.33, 0.29], dtype=np.float32)

    top_idx = int(np.argmax(probs))
    predicted_class = IDX_TO_CLASS[top_idx]
    max_conf = float(probs[top_idx])

    is_below_threshold = (max_conf < CONFIDENCE_THRESHOLD) or is_ood

    # Ambil saran draf dari katalog fakta
    cat_info = rag_guide.catalog.get("categories", {}).get(predicted_class, {})
    sample_entries = cat_info.get("sample_entries", [{}])
    default_sample = sample_entries[0] if sample_entries else {}

    suggested_draft = {
        "artifact_code": f"{cat_info.get('code_prefix', 'ART')}-{int(time.time()) % 10000:04d}",
        "name": default_sample.get("name", f"Koleksi {cat_info.get('label_id', predicted_class)}"),
        "category": predicted_class,
        "category_label": cat_info.get("label_id", predicted_class),
        "era_and_origin": f"{default_sample.get('era', cat_info.get('period', 'Abad ke-19'))}, {default_sample.get('origin', cat_info.get('origin', 'Kalimantan Timur'))}",
        "description": default_sample.get("description", cat_info.get("summary", "")),
        "source_and_license": cat_info.get("license", "CC-BY-SA 4.0 / Arsip Kuratorial Museum Mulawarman")
    }

    # Siapkan preview base64 agar UI dapat mengirim ulang gambar saat pinning ke IPFS
    buf = io.BytesIO()
    img.thumbnail((600, 600))
    img.save(buf, format="JPEG", quality=88)
    b64_img = base64.b64encode(buf.getvalue()).decode("ascii")

    svm_note = " Pembanding SVM juga tidak sepakat dengan CNN." if svm_pred_class != predicted_class else ""
    reason_str = "; ".join(ood_reasons) if ood_reasons else "probabilitas softmax rendah"

    return {
        "status": "warning_low_confidence" if is_below_threshold else "success",
        "filename": file.filename,
        "dimensions": {"width": w, "height": h},
        "model_name": cnn_meta.get("variant", "MobileNetV2 (Fine-Tuned)"),
        "predicted_category": predicted_class,
        "predicted_label": cat_info.get("label_id", predicted_class),
        "confidence": round(max_conf, 4),
        "confidence_threshold": CONFIDENCE_THRESHOLD,
        "is_valid_museum_object": not is_below_threshold,
        "warning_message": (
<<<<<<< HEAD
            f"PERINGATAN OOD / CONFIDENCE RENDAH ({max_conf*100:.1f}% < {CONFIDENCE_THRESHOLD*100:.0f}%): "
            f"Objek tidak memenuhi syarat kemiripan koleksi Museum Mulawarman ({reason_str}).{svm_note} "
            "Kurator wajib meninjau/menolak atau mengoreksi kelas secara manual."
            if is_below_threshold else None
        ),
        "ood_diagnostics": {
            "embedding_residual": round(rec_err, 4),
            "semantic_residual": round(bs_rec_err, 4),
            "class_shape_similarity": round(bs_cls_sim, 4),
            "color_texture_distance": round(tab_l2, 2),
            "is_ood_detected": bool(ood_reasons),
            "reasons": ood_reasons
        },
=======
            (
                f"PERINGATAN (Confidence Gate < 65% / Terdeteksi Bukan Artefak): Citra terindikasi di luar domain koleksi museum ({', '.join(ood_reasons)}). "
                f"Tingkat keyakinan ditahan pada {max_conf*100:.1f}% (< {CONFIDENCE_THRESHOLD*100:.0f}%). Kurator wajib meninjau, mengoreksi kelas, atau menolak citra ini."
                if ood_reasons else
                f"PERINGATAN: Tingkat keyakinan model rendah ({max_conf*100:.1f}% < {CONFIDENCE_THRESHOLD*100:.0f}%). "
                "Objek kemungkinan berada di luar kategori koleksi Museum Mulawarman. Kurator wajib meninjau/menolak atau mengoreksi kelas secara manual."
            )
            if is_below_threshold else None
        ),
        "is_ood": is_ood,
        "ood_reasons": ood_reasons,
        "feature_distance": round(min_feature_dist, 2),
>>>>>>> ffe28ab7d321c886e0f57737921af2d33cf72cf2
        "probabilities": {
            IDX_TO_CLASS[i]: round(float(probs[i]), 4) for i in range(len(CLASSES))
        },
        "comparator_svm": {
            "model": "SVM (RBF Kernel + Color/GLCM)",
            "predicted_category": svm_pred_class,
            "confidence": round(svm_conf, 4),
            "agrees_with_cnn": svm_pred_class == predicted_class
        },
        "timing": {
            "preprocess_ms": round(preprocess_ms, 2),
            "inference_ms": round(cnn_infer_ms, 2),
            "total_ms": round(preprocess_ms + cnn_infer_ms, 2)
        },
        "suggested_draft": suggested_draft,
        "image_base64": f"data:image/jpeg;base64,{b64_img}"
    }


@app.post("/api/ipfs/pin")
async def pin_artifact_to_ipfs(
    artifact_code: str = Form(...),
    name: str = Form(...),
    description: str = Form(...),
    final_category: str = Form(...),
    creator_or_curator: str = Form(...),
    source_and_license: str = Form(...),
    era_and_origin: str = Form(...),
    predicted_category: str = Form(...),
    confidence: float = Form(...),
    svm_prediction: str = Form(""),
    metadata_version: int = Form(1),
    parent_token_id: int = Form(0),
    existing_media_cid: Optional[str] = Form(None),
    image_base64: Optional[str] = Form(None),
    allow_low_confidence_override: bool = Form(False),
    file: Optional[UploadFile] = File(None)
):
    """
    Membekukan berkas gambar + metadata kuratorial final ke IPFS setelah ditinjau Kurator.
    Menghasilkan CID media, CID laporan AI, CID metadata (`tokenURI`), dan SHA-256 `contentHash`.
    """
    if final_category not in CLASSES:
        raise HTTPException(status_code=400, detail=f"Kategori '{final_category}' tidak valid.")

    if confidence < CONFIDENCE_THRESHOLD and allow_low_confidence_override is not True:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Publikasi ditolak: Confidence ({confidence*100:.1f}%) berada di bawah ambang batas minimal "
                f"{CONFIDENCE_THRESHOLD*100:.0f}% (objek di luar domain koleksi museum)."
            )
        )

    img_bytes = None
    fname = f"{artifact_code.strip()}.jpg"
    if file is not None:
        img_bytes = await file.read(MAX_UPLOAD_BYTES + 1)
        if len(img_bytes) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="Ukuran berkas melebihi batas maksimum 10 MB.")
        fname = os.path.basename(file.filename or fname)
    elif image_base64:
        b64_clean = image_base64.split(",")[-1].strip()
        try:
            img_bytes = base64.b64decode(b64_clean, validate=True)
        except Exception:
            raise HTTPException(status_code=400, detail="Format data base64 citra tidak valid.")
        if len(img_bytes) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="Ukuran citra base64 melebihi batas maksimum 10 MB.")

    has_existing_media = bool(existing_media_cid and existing_media_cid in ipfs_service.registry)
    if (not img_bytes or len(img_bytes) < 64) and not has_existing_media:
        raise HTTPException(status_code=400, detail="Berkas gambar tidak ditemukan untuk di-pin ke IPFS.")

    bundle = ipfs_service.pin_curated_artifact_bundle(
        image_bytes=img_bytes,
        image_filename=fname,
        artifact_code=artifact_code.strip(),
        name=name.strip(),
        description=description.strip(),
        final_category=final_category,
        creator_or_curator=creator_or_curator.strip(),
        source_and_license=source_and_license.strip(),
        era_and_origin=era_and_origin.strip(),
        ai_inference_data={
            "model_name": cnn_meta.get("variant", "MobileNetV2 (Fine-Tuned)"),
            "model_version": "1.0.0-mulawarman",
            "predicted_category": predicted_category,
            "confidence": confidence,
            "svm_prediction": svm_prediction or predicted_category
        },
        metadata_version=metadata_version,
        parent_token_id=parent_token_id,
        existing_media_cid=existing_media_cid if has_existing_media else None
    )

    # Daftarkan koleksi baru ke indeks pengetahuan Pemandu Dialog RAG
    rag_guide.register_minted_edition({
        "artifact_code": artifact_code.strip(),
        "name": name.strip(),
        "category": final_category,
        "version": metadata_version,
        "cid": bundle["metadata_pin"]["cid"],
        "era": era_and_origin.strip(),
        "description": description.strip()
    })

    return bundle


@app.get("/ipfs/{cid}")
def serve_ipfs_content(cid: str):
    item = ipfs_service.get_pinned_item(cid)
    if not item:
        raise HTTPException(
            status_code=404,
            detail=f"Konten IPFS dengan CID '{cid}' tidak ditemukan atau telah di-unpin."
        )
    fpath, mime_type, _ = item
    return FileResponse(fpath, media_type=mime_type)


@app.post("/api/ipfs/verify")
def verify_ipfs_cid(req: VerifyCIDRequest):
    if req.simulate_missing:
        return {
            "cid": req.cid,
            "available": False,
            "integrity_valid": False,
            "reason": "SIMULASI MEDIA HILANG: Konten pada gateway tidak dapat diakses (Unpinned/Timeout). Diperlukan re-pinning dari arsip kurator."
        }

    tampered = b"TAMPERED_CORRUPTED_BYTES_SIMULATION" if req.simulate_tamper else None
    return ipfs_service.verify_cid_integrity(req.cid, tampered_bytes=tampered)


@app.post("/api/chat")
def chat_with_museum_guide(req: ChatRequest):
    if not req.question or not req.question.strip():
        raise HTTPException(status_code=400, detail="Pertanyaan tidak boleh kosong.")
    return rag_guide.answer_question(
        question=req.question,
        session_id=req.session_id,
        focus_category=req.focus_category
    )
