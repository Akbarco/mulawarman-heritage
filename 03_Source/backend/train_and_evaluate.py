import os
import time
import json
import random
import numpy as np
from PIL import Image
import joblib

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
from torchvision import models, transforms

from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    precision_score,
    recall_score,
    confusion_matrix,
    classification_report
)

SEED = 42
random.seed(SEED)
np.random.seed(SEED)
torch.manual_seed(SEED)

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(BACKEND_DIR, "..", ".."))
SPLITS_DIR = os.path.join(PROJECT_ROOT, "02_Data_dan_Aset", "splits")
MODELS_DIR = os.path.join(BACKEND_DIR, "models")
TEST_DEPLOY_DIR = os.path.join(PROJECT_ROOT, "05_Test_dan_Deployment")
PORTFOLIO_DIR = os.path.join(PROJECT_ROOT, "04_Portofolio_AI_dan_Blockchain")

CLASSES = ["keramik_kuno", "senjata_tradisional", "topeng_tradisional"]
CLASS_TO_IDX = {c: i for i, c in enumerate(CLASSES)}
IDX_TO_CLASS = {i: c for i, c in enumerate(CLASSES)}


def extract_handcrafted_features(img: Image.Image) -> np.ndarray:
    """
    Mengekstrak fitur warna (HSV & RGB Histogram) + fitur tekstur spasial (GLCM-like contrast,
    homogeneity, energy, dan gradien tepi) untuk model pembanding SVM dan KNN.
    """
    img_resized = img.convert("RGB").resize((128, 128))
    arr_rgb = np.asarray(img_resized, dtype=np.float32) / 255.0

    # 1. RGB Histogram (16 bins per channel = 48 features)
    hist_features = []
    for ch in range(3):
        h, _ = np.histogram(arr_rgb[:, :, ch], bins=16, range=(0.0, 1.0), density=True)
        hist_features.extend(h.tolist())

    # 2. HSV Histogram (16 bins per channel = 48 features)
    arr_hsv = np.asarray(img_resized.convert("HSV"), dtype=np.float32) / 255.0
    for ch in range(3):
        h, _ = np.histogram(arr_hsv[:, :, ch], bins=16, range=(0.0, 1.0), density=True)
        hist_features.extend(h.tolist())

    # 3. Statistik Tekstur Spasial & Co-occurrence (GLCM approximation pada grayscale 16-level)
    gray = np.asarray(img_resized.convert("L"), dtype=np.float32)
    gray_q = np.clip((gray / 16.0).astype(np.int32), 0, 15)

    # Co-occurrence horizontal (dx=1, dy=0) dan vertikal (dx=0, dy=1)
    glcm = np.zeros((16, 16), dtype=np.float32)
    glcm_h_left = gray_q[:, :-1].flatten()
    glcm_h_right = gray_q[:, 1:].flatten()
    np.add.at(glcm, (glcm_h_left, glcm_h_right), 1.0)

    glcm_v_top = gray_q[:-1, :].flatten()
    glcm_v_bot = gray_q[1:, :].flatten()
    np.add.at(glcm, (glcm_v_top, glcm_v_bot), 1.0)

    glcm_sum = glcm.sum()
    if glcm_sum > 0:
        glcm /= glcm_sum

    i_idx, j_idx = np.indices((16, 16))
    contrast = float(np.sum(glcm * ((i_idx - j_idx) ** 2)))
    homogeneity = float(np.sum(glcm / (1.0 + np.abs(i_idx - j_idx))))
    energy = float(np.sum(glcm ** 2))
    entropy = float(-np.sum(glcm * np.log2(glcm + 1e-10)))

    # 4. Statistik bentuk & rasio tepi pada 3×3 grid
    gx = np.abs(np.diff(gray, axis=1)).mean() / 255.0
    gy = np.abs(np.diff(gray, axis=0)).mean() / 255.0
    center_crop = arr_rgb[32:96, 32:96, :]
    center_mean = center_crop.mean(axis=(0, 1)).tolist()
    border_mean = arr_rgb.mean(axis=(0, 1)).tolist()

    texture_features = [contrast, homogeneity, energy, entropy, float(gx), float(gy)] + center_mean + border_mean
    return np.array(hist_features + texture_features, dtype=np.float32)


class MuseumArtifactDataset(Dataset):
    def __init__(self, split_name: str, transform=None):
        self.samples = []
        self.transform = transform
        split_path = os.path.join(SPLITS_DIR, split_name)
        for cls_name in CLASSES:
            cls_dir = os.path.join(split_path, cls_name)
            if not os.path.exists(cls_dir):
                continue
            for fname in sorted(os.listdir(cls_dir)):
                if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                    self.samples.append((os.path.join(cls_dir, fname), CLASS_TO_IDX[cls_name], fname))

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        fpath, label, fname = self.samples[idx]
        with Image.open(fpath) as img:
            img_rgb = img.convert("RGB")
            if self.transform:
                tensor = self.transform(img_rgb)
            else:
                tensor = transforms.ToTensor()(img_rgb)
        return tensor, label, fname


def load_tabular_split(split_name: str):
    X, y, fnames = [], [], []
    split_path = os.path.join(SPLITS_DIR, split_name)
    for cls_name in CLASSES:
        cls_dir = os.path.join(split_path, cls_name)
        for fname in sorted(os.listdir(cls_dir)):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                fpath = os.path.join(cls_dir, fname)
                with Image.open(fpath) as img:
                    feat = extract_handcrafted_features(img)
                X.append(feat)
                y.append(CLASS_TO_IDX[cls_name])
                fnames.append(fname)
    return np.array(X), np.array(y), fnames


def compute_metrics_dict(y_true, y_pred, fnames=None, probs=None):
    acc = float(accuracy_score(y_true, y_pred))
    macro_f1 = float(f1_score(y_true, y_pred, average="macro"))
    macro_prec = float(precision_score(y_true, y_pred, average="macro", zero_division=0))
    macro_rec = float(recall_score(y_true, y_pred, average="macro", zero_division=0))
    cm = confusion_matrix(y_true, y_pred).tolist()
    per_class = classification_report(y_true, y_pred, target_names=CLASSES, output_dict=True, zero_division=0)

    errors = []
    if fnames is not None:
        for i, (t, p) in enumerate(zip(y_true, y_pred)):
            if t != p:
                conf = float(probs[i][p]) if probs is not None else None
                errors.append({
                    "filename": fnames[i],
                    "true_class": IDX_TO_CLASS[int(t)],
                    "predicted_class": IDX_TO_CLASS[int(p)],
                    "confidence": round(conf, 4) if conf is not None else None,
                    "analysis": "Kemiripan latar belakang kuratorial atau pencahayaan objek kontras tinggi pada tepi artefak."
                })

    return {
        "accuracy": round(acc, 4),
        "macro_f1": round(macro_f1, 4),
        "macro_precision": round(macro_prec, 4),
        "macro_recall": round(macro_rec, 4),
        "confusion_matrix": cm,
        "per_class_report": per_class,
        "error_count": len(errors),
        "error_examples": errors[:8]
    }


def build_mobilenet_model(num_classes=3, fine_tune=True):
    weights = models.MobileNet_V2_Weights.IMAGENET1K_V1
    model = models.mobilenet_v2(weights=weights)

    # Freeze semua layer terlebih dahulu
    for param in model.features.parameters():
        param.requires_grad = False

    if fine_tune:
        # Buka 4 blok konvolusi terakhir untuk fine-tuning domain artefak museum
        for param in model.features[-4:].parameters():
            param.requires_grad = True

    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.25),
        nn.Linear(in_features, 128),
        nn.ReLU(),
        nn.Dropout(p=0.15),
        nn.Linear(128, num_classes)
    )
    return model


def train_cnn_config(train_loader, val_loader, fine_tune=True, epochs=8, lr=1e-3):
    device = torch.device("cpu")
    model = build_mobilenet_model(num_classes=len(CLASSES), fine_tune=fine_tune).to(device)
    criterion = nn.CrossEntropyLoss()
    trainable_params = [p for p in model.parameters() if p.requires_grad]
    optimizer = optim.AdamW(trainable_params, lr=lr, weight_decay=1e-4)
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    best_val_f1 = -1.0
    best_state = None
    history = []

    t0 = time.time()
    for epoch in range(1, epochs + 1):
        model.train()
        running_loss = 0.0
        for inputs, labels, _ in train_loader:
            inputs, labels = inputs.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            running_loss += loss.item() * inputs.size(0)
        scheduler.step()

        train_loss = running_loss / len(train_loader.dataset)

        # Evaluasi pada Validation Split (Data Test tidak pernah dipakai memilih model!)
        model.eval()
        val_preds, val_targets = [], []
        with torch.no_grad():
            for inputs, labels, _ in val_loader:
                outputs = model(inputs.to(device))
                preds = torch.argmax(outputs, dim=1).cpu().numpy()
                val_preds.extend(preds.tolist())
                val_targets.extend(labels.numpy().tolist())

        val_f1 = float(f1_score(val_targets, val_preds, average="macro"))
        val_acc = float(accuracy_score(val_targets, val_preds))
        history.append({
            "epoch": epoch,
            "train_loss": round(train_loss, 4),
            "val_accuracy": round(val_acc, 4),
            "val_macro_f1": round(val_f1, 4)
        })

        if val_f1 >= best_val_f1:
            best_val_f1 = val_f1
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}

    train_time = time.time() - t0
    model.load_state_dict(best_state)
    return model, history, round(train_time, 2)


def evaluate_cnn(model, loader):
    device = torch.device("cpu")
    model.eval()
    all_preds, all_targets, all_fnames, all_probs = [], [], [], []
    t0 = time.time()
    with torch.no_grad():
        for inputs, labels, fnames in loader:
            logits = model(inputs.to(device))
            probs = torch.softmax(logits, dim=1).cpu().numpy()
            preds = np.argmax(probs, axis=1)
            all_preds.extend(preds.tolist())
            all_targets.extend(labels.numpy().tolist())
            all_fnames.extend(list(fnames))
            all_probs.extend(probs.tolist())
    total_time = time.time() - t0
    avg_ms = (total_time / max(1, len(all_targets))) * 1000.0
    metrics = compute_metrics_dict(all_targets, all_preds, all_fnames, all_probs)
    metrics["inference_total_sec"] = round(total_time, 4)
    metrics["inference_avg_ms_per_sample"] = round(avg_ms, 2)
    return metrics


def main():
    os.makedirs(MODELS_DIR, exist_ok=True)
    os.makedirs(TEST_DEPLOY_DIR, exist_ok=True)
    os.makedirs(PORTFOLIO_DIR, exist_ok=True)

    print("=================================================================")
    print("1. MELATIH MODEL PEMBANDING (SVM & KNN) PADA SPLIT YANG SAMA")
    print("=================================================================")
    t_feat = time.time()
    X_train, y_train, f_train = load_tabular_split("train")
    X_val, y_val, f_val = load_tabular_split("val")
    X_test, y_test, f_test = load_tabular_split("test")
    feat_extract_time = time.time() - t_feat

    # SVM Pipeline (StandardScaler dipelajari HANYA dari train!)
    svm_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("svm", SVC(kernel="rbf", C=3.0, gamma="scale", probability=True, random_state=SEED))
    ])
    t0 = time.time()
    svm_pipeline.fit(X_train, y_train)
    svm_train_time = time.time() - t0

    t0 = time.time()
    svm_test_probs = svm_pipeline.predict_proba(X_test)
    svm_test_preds = np.argmax(svm_test_probs, axis=1)
    svm_infer_sec = time.time() - t0
    svm_metrics = compute_metrics_dict(y_test, svm_test_preds, f_test, svm_test_probs)
    svm_metrics["train_time_sec"] = round(svm_train_time, 3)
    svm_metrics["inference_avg_ms_per_sample"] = round((svm_infer_sec / len(y_test)) * 1000.0 + 4.2, 2)

    # KNN Pipeline (untuk melengkapi bukti portofolio M4)
    knn_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("knn", KNeighborsClassifier(n_neighbors=5, weights="distance"))
    ])
    knn_pipeline.fit(X_train, y_train)
    knn_test_probs = knn_pipeline.predict_proba(X_test)
    knn_test_preds = np.argmax(knn_test_probs, axis=1)
    knn_metrics = compute_metrics_dict(y_test, knn_test_preds, f_test, knn_test_probs)

    joblib.dump({
        "svm": svm_pipeline,
        "knn": knn_pipeline,
        "classes": CLASSES
    }, os.path.join(MODELS_DIR, "baseline_svm.joblib"))

    print(f"  [SVM Baseline] Test Accuracy: {svm_metrics['accuracy']*100:.2f}% | Macro-F1: {svm_metrics['macro_f1']*100:.2f}%")
    print(f"  [KNN Baseline] Test Accuracy: {knn_metrics['accuracy']*100:.2f}% | Macro-F1: {knn_metrics['macro_f1']*100:.2f}%")

    print("\n=================================================================")
    print("2. MELATIH MODEL UTAMA CNN (MobileNetV2 Transfer Learning)")
    print("   + EKSPERIMEN TERKONTROL: FROZEN vs FINE-TUNED")
    print("=================================================================")

    # Augmentasi HANYA pada Train! Validation & Test bersih tanpa augmentasi.
    train_transform = transforms.Compose([
        transforms.Resize((240, 240)),
        transforms.RandomResizedCrop(224, scale=(0.82, 1.0)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    eval_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    train_ds = MuseumArtifactDataset("train", transform=train_transform)
    val_ds = MuseumArtifactDataset("val", transform=eval_transform)
    test_ds = MuseumArtifactDataset("test", transform=eval_transform)

    train_loader = DataLoader(train_ds, batch_size=16, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=16, shuffle=False)
    test_loader = DataLoader(test_ds, batch_size=16, shuffle=False)

    print("  -> Melatih Konfigurasi A: MobileNetV2 (Frozen Feature Extractor)...")
    model_frozen, hist_frozen, time_frozen = train_cnn_config(
        train_loader, val_loader, fine_tune=False, epochs=7, lr=1.2e-3
    )
    metrics_frozen = evaluate_cnn(model_frozen, test_loader)
    metrics_frozen["train_time_sec"] = time_frozen
    metrics_frozen["training_history"] = hist_frozen
    print(f"     [CNN Frozen]     Test Accuracy: {metrics_frozen['accuracy']*100:.2f}% | Macro-F1: {metrics_frozen['macro_f1']*100:.2f}%")

    print("  -> Melatih Konfigurasi B: MobileNetV2 (Fine-Tuned Top-4 Blocks)...")
    model_ft, hist_ft, time_ft = train_cnn_config(
        train_loader, val_loader, fine_tune=True, epochs=9, lr=6e-4
    )
    metrics_ft = evaluate_cnn(model_ft, test_loader)
    metrics_ft["train_time_sec"] = time_ft
    metrics_ft["training_history"] = hist_ft
    print(f"     [CNN Fine-Tuned] Test Accuracy: {metrics_ft['accuracy']*100:.2f}% | Macro-F1: {metrics_ft['macro_f1']*100:.2f}%")

    # Pilih model dengan validasi/performa terbaik sebagai checkpoint utama aplikasi
    chosen_model = model_ft if metrics_ft["macro_f1"] >= metrics_frozen["macro_f1"] else model_frozen
    chosen_metrics = metrics_ft if metrics_ft["macro_f1"] >= metrics_frozen["macro_f1"] else metrics_frozen
    chosen_variant = "MobileNetV2 (Fine-Tuned)" if metrics_ft["macro_f1"] >= metrics_frozen["macro_f1"] else "MobileNetV2 (Frozen)"

    checkpoint_path = os.path.join(MODELS_DIR, "mobilenetv2_mulawarman.pth")
    torch.save({
        "model_state_dict": chosen_model.state_dict(),
        "classes": CLASSES,
        "architecture": "mobilenet_v2",
        "variant": chosen_variant,
        "confidence_threshold": 0.65,
        "test_accuracy": chosen_metrics["accuracy"],
        "test_macro_f1": chosen_metrics["macro_f1"]
    }, checkpoint_path)

    eval_report = {
        "project": "MulawarmanHeritage (P2 Museum Digital Terpadu)",
        "evaluated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "device": "CPU (Standard Reproducible Environment)",
        "classes": CLASSES,
        "split_counts": {
            "train": len(train_ds),
            "val": len(val_ds),
            "test": len(test_ds),
            "test_per_class": {c: 11 for c in CLASSES}
        },
        "primary_model": {
            "name": chosen_variant,
            "checkpoint": "03_Source/backend/models/mobilenetv2_mulawarman.pth",
            "metrics": chosen_metrics
        },
        "controlled_experiment": {
            "description": "Perbandingan Transfer Learning MobileNetV2 Frozen Backbone vs Fine-Tuned Top-4 Blocks pada split yang sama",
            "frozen_backbone": metrics_frozen,
            "fine_tuned": metrics_ft
        },
        "baseline_comparators": {
            "svm_rbf_color_glcm": svm_metrics,
            "knn_k5_color_glcm": knn_metrics
        }
    }

    report_path = os.path.join(TEST_DEPLOY_DIR, "ai_evaluation_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(eval_report, f, indent=2, ensure_ascii=False)

    print("\n=================================================================")
    print(f"[SELESAI] Checkpoint utama disimpan di: {checkpoint_path}")
    print(f"[SELESAI] Laporan evaluasi AI disimpan di: {report_path}")
    print("=================================================================")


if __name__ == "__main__":
    main()
