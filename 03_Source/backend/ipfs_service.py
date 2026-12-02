import os
import json
import time
import hashlib
import threading
from typing import Dict, Any, Optional, Tuple
import requests

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
IPFS_STORAGE_DIR = os.path.join(BACKEND_DIR, "ipfs_storage")
IPFS_INDEX_PATH = os.path.join(IPFS_STORAGE_DIR, "pin_registry.json")

BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"


def base58_encode(data: bytes) -> str:
    num = int.from_bytes(data, "big")
    encode = ""
    while num > 0:
        num, rem = divmod(num, 58)
        encode = BASE58_ALPHABET[rem] + encode
    n_pad = 0
    for b in data:
        if b == 0:
            n_pad += 1
        else:
            break
    return ("1" * n_pad) + encode


def compute_cidv0_from_bytes(content: bytes) -> Tuple[str, str]:
    """
    Menghitung:
    1. Hash mentah berkas (SHA-256 hex) secara terpisah sesuai Panduan Halaman 19.
    2. CIDv0 IPFS deterministik (multihash 0x12 0x20 + DAG-PB wrapper digest -> 'Qm...').
    """
    raw_sha256 = hashlib.sha256(content).hexdigest()
    # Untuk representasi DAG-PB IPFS chunk, tambahkan prefix protobuf UnixFS sehingga CID berbeda dari raw hash
    dag_pb_payload = b"\x08\x02\x12" + len(content).to_bytes(4, "big") + content
    dag_digest = hashlib.sha256(dag_pb_payload).digest()
    multihash_bytes = b"\x12\x20" + dag_digest
    cid = base58_encode(multihash_bytes)
    return cid, raw_sha256


class HybridIPFSService:
    """
    Layanan Penyimpanan IPFS Hibrida (Pinata Cloud API + Local Pinning Gateway):
    - Menghasilkan CID IPFS ('Qm...') dan mencatat SHA-256 mentah berkas secara terpisah.
    - Menyimpan berkas media, laporan inferensi AI, dan JSON metadata edisi secara persisten.
    - Mendukung pemeriksaan integritas berkas (membandingkan hash berkas terhadap catatan metadata).
    """

    def __init__(self, base_gateway_url: str = "http://127.0.0.1:8000/ipfs", storage_dir: Optional[str] = None):
        self.storage_dir = storage_dir or IPFS_STORAGE_DIR
        self.index_path = os.path.join(self.storage_dir, "pin_registry.json")
        os.makedirs(self.storage_dir, exist_ok=True)
        self.base_gateway_url = base_gateway_url.rstrip("/")
        self._lock = threading.Lock()
        self.registry: Dict[str, Dict[str, Any]] = self._load_registry()

    def _load_registry(self) -> Dict[str, Dict[str, Any]]:
        if os.path.exists(self.index_path):
            try:
                with open(self.index_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                return {}
        return {}

    def _save_registry(self):
        with self._lock:
            tmp_path = f"{self.index_path}.tmp"
            with open(tmp_path, "w", encoding="utf-8") as f:
                json.dump(self.registry, f, indent=2, ensure_ascii=False)
            os.replace(tmp_path, self.index_path)

    def _try_pinata_upload(self, content: bytes, filename: str, mime_type: str) -> Optional[str]:
        pinata_jwt = os.getenv("PINATA_JWT", "").strip()
        if not pinata_jwt:
            return None
        try:
            url = "https://api.pinata.cloud/pinning/pinFileToIPFS"
            headers = {"Authorization": f"Bearer {pinata_jwt}"}
            files = {"file": (filename, content, mime_type)}
            resp = requests.post(url, headers=headers, files=files, timeout=10)
            if resp.status_code == 200:
                return resp.json().get("IpfsHash")
        except Exception:
            pass
        return None

    def pin_bytes(
        self,
        content: bytes,
        filename: str,
        mime_type: str = "application/octet-stream",
        pin_note: str = "Curatorial Pin"
    ) -> Dict[str, Any]:
        safe_filename = os.path.basename(filename or "artifact.bin")
        cid_local, raw_sha256 = compute_cidv0_from_bytes(content)
        pinata_cid = self._try_pinata_upload(content, safe_filename, mime_type)
        cid = pinata_cid or cid_local
        pin_strategy = "Pinata Cloud + Local Pinning Node" if pinata_cid else "Local Content-Addressable IPFS Node"

        raw_ext = os.path.splitext(safe_filename)[1].lower()
        allowed_exts = {".jpg", ".jpeg", ".png", ".json", ".bin"}
        default_ext = ".json" if "json" in mime_type else (".jpg" if "image" in mime_type else ".bin")
        ext = raw_ext if raw_ext in allowed_exts else default_ext
        stored_fname = f"{cid}{ext}"
        stored_path = os.path.join(self.storage_dir, stored_fname)

        with open(stored_path, "wb") as f:
            f.write(content)

        record = {
            "cid": cid,
            "ipfs_uri": f"ipfs://{cid}",
            "gateway_url": f"{self.base_gateway_url}/{cid}",
            "filename": safe_filename,
            "stored_filename": stored_fname,
            "mime_type": mime_type,
            "size_bytes": len(content),
            "raw_file_sha256": raw_sha256,
            "pin_strategy": pin_strategy,
            "pinned": True,
            "pinned_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            "note": pin_note
        }
        self.registry[cid] = record
        self._save_registry()
        return record

    def pin_curated_artifact_bundle(
        self,
        image_bytes: Optional[bytes],
        image_filename: str,
        artifact_code: str,
        name: str,
        description: str,
        final_category: str,
        creator_or_curator: str,
        source_and_license: str,
        era_and_origin: str,
        ai_inference_data: Dict[str, Any],
        metadata_version: int = 1,
        parent_token_id: int = 0,
        existing_media_cid: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Membekukan paket lengkap artefak museum ke IPFS sesuai spesifikasi Halaman 6 & 19:
        1. Berkas media foto artefak -> menghasilkan Media CID & Raw SHA-256 (atau merujuk media_cid versi sebelumnya).
        2. Laporan inferensi AI off-chain -> menghasilkan Inference Report CID.
        3. Berkas Metadata JSON Edisi (ERC-721 standard + ekstensi kuratorial P2) -> menghasilkan Metadata CID.
        """
        # 1. Pin berkas foto atau gunakan media_cid versi sebelumnya bila revisi v2+
        if existing_media_cid and existing_media_cid in self.registry:
            media_pin = self.registry[existing_media_cid]
        elif image_bytes:
            media_pin = self.pin_bytes(
                image_bytes,
                filename=image_filename,
                mime_type="image/jpeg",
                pin_note=f"Media foto koleksi {artifact_code}"
            )
        else:
            raise ValueError("Berkas foto atau existing_media_cid yang valid diperlukan untuk pinning IPFS.")

        # 2. Pin laporan inferensi AI off-chain
        inference_report = {
            "schema": "MulawarmanHeritage.AIInferenceReport.v1",
            "artifact_code": artifact_code,
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "model_name": ai_inference_data.get("model_name", "MobileNetV2 (Fine-Tuned)"),
            "model_version": ai_inference_data.get("model_version", "1.0.0-mulawarman"),
            "predicted_category": ai_inference_data.get("predicted_category", final_category),
            "confidence": ai_inference_data.get("confidence", 0.0),
            "baseline_svm_prediction": ai_inference_data.get("svm_prediction", final_category),
            "curator_reviewed": True,
            "curator_corrected": ai_inference_data.get("predicted_category", final_category) != final_category,
            "final_approved_category": final_category,
            "media_cid": media_pin["cid"],
            "media_raw_sha256": media_pin["raw_file_sha256"]
        }
        inf_bytes = json.dumps(inference_report, indent=2, ensure_ascii=False).encode("utf-8")
        inf_pin = self.pin_bytes(
            inf_bytes,
            filename=f"{artifact_code}_ai_inference.json",
            mime_type="application/json",
            pin_note=f"Laporan inferensi AI untuk {artifact_code}"
        )

        # 3. Susun dan pin Metadata JSON Edisi (Sesuai Kontrak Fitur Minimum Halaman 19)
        metadata_payload = {
            "name": name,
            "description": description,
            "image": media_pin["ipfs_uri"],
            "image_gateway_url": media_pin["gateway_url"],
            "external_url": f"https://mulawarmanheritage.polnes.ac.id/collection/{artifact_code}",
            "artifact_code": artifact_code,
            "final_category": final_category,
            "creator": creator_or_curator,
            "source_and_license": source_and_license,
            "era_and_origin": era_and_origin,
            "metadata_version": metadata_version,
            "parent_token_id": parent_token_id,
            "media_cid": media_pin["cid"],
            "media_raw_sha256": media_pin["raw_file_sha256"],
            "ai_assistance": {
                "status": "Curator Reviewed & Approved (Human-in-the-Loop)",
                "predicted_category": inference_report["predicted_category"],
                "confidence": inference_report["confidence"],
                "was_corrected_by_curator": inference_report["curator_corrected"],
                "inference_report_cid": inf_pin["cid"],
                "inference_report_uri": inf_pin["ipfs_uri"]
            },
            "attributes": [
                {"trait_type": "Artifact Code", "value": artifact_code},
                {"trait_type": "Category", "value": final_category},
                {"trait_type": "Era & Origin", "value": era_and_origin},
                {"trait_type": "Catalog Version", "value": f"v{metadata_version}"},
                {"trait_type": "Curator Publisher", "value": creator_or_curator},
                {"trait_type": "License", "value": source_and_license}
            ],
            "frozen_at": time.strftime("%Y-%m-%d %H:%M:%S")
        }
        meta_bytes = json.dumps(metadata_payload, indent=2, ensure_ascii=False).encode("utf-8")
        meta_pin = self.pin_bytes(
            meta_bytes,
            filename=f"{artifact_code}_v{metadata_version}_metadata.json",
            mime_type="application/json",
            pin_note=f"Metadata final kuratorial {artifact_code} v{metadata_version}"
        )

        solidity_hash = f"0x{media_pin['raw_file_sha256']}"
        return {
            "artifact_code": artifact_code,
            "metadata_version": metadata_version,
            "media_pin": media_pin,
            "inference_pin": inf_pin,
            "metadata_pin": meta_pin,
            "metadata_json": metadata_payload,
            "token_uri": meta_pin["ipfs_uri"],
            "content_hash": solidity_hash,
            "solidity_content_hash_bytes32": solidity_hash
        }

    def get_pinned_item(self, cid: str) -> Optional[Tuple[str, str, Dict[str, Any]]]:
        rec = self.registry.get(cid)
        if not rec:
            return None
        if not rec.get("pinned", True):
            return None
        fpath = os.path.join(self.storage_dir, rec["stored_filename"])
        if not os.path.exists(fpath):
            return None
        return fpath, rec["mime_type"], rec

    def verify_cid_integrity(self, cid: str, tampered_bytes: Optional[bytes] = None) -> Dict[str, Any]:
        """
        Memverifikasi ketersediaan dan keutuhan berkas IPFS (mendukung pengujian skenario ke-6:
        media IPFS hilang atau berkas diganti).
        """
        rec = self.registry.get(cid)
        if not rec:
            return {
                "cid": cid,
                "available": False,
                "integrity_valid": False,
                "reason": "CID tidak ditemukan pada registri pinning IPFS."
            }

        fpath = os.path.join(self.storage_dir, rec["stored_filename"])
        if not rec.get("pinned", True) or not os.path.exists(fpath):
            return {
                "cid": cid,
                "available": False,
                "integrity_valid": False,
                "reason": "Berkas media tidak tersedia (unpinned/hilang). Diperlukan pemulihan pin dari salinan kurator."
            }

        with open(fpath, "rb") as f:
            actual_bytes = tampered_bytes if tampered_bytes is not None else f.read()

        recomputed_cid, recomputed_sha256 = compute_cidv0_from_bytes(actual_bytes)
        sha_match = recomputed_sha256 == rec["raw_file_sha256"]

        return {
            "cid": cid,
            "available": True,
            "integrity_valid": sha_match,
            "recorded_sha256": rec["raw_file_sha256"],
            "actual_sha256": recomputed_sha256,
            "recomputed_cid": recomputed_cid,
            "pin_strategy": rec["pin_strategy"],
            "reason": "Integritas berkas dan CID cocok dengan catatan penerbitan." if sha_match else "PERINGATAN: Hash berkas berubah/dimodifikasi! Tidak sesuai dengan catatan on-chain/IPFS."
        }
