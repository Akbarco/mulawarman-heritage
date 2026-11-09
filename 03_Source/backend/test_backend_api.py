"""
Unit Testing API Backend MulawarmanHeritage (FastAPI)
Memverifikasi Endpoint Health, Catalog, Predict (Corrupt/503), Chat RAG & IPFS Integrity.
Memenuhi Bukti TST-02 pada Formulir 14C (Log Pengujian Terpadu).
"""
import unittest
import io
import json
import asyncio
from PIL import Image

import main as backend_app


class TestBackendAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        backend_app.load_models_into_memory()

    def test_01_health_endpoint(self):
        """Uji endpoint health status."""
        health = backend_app.get_health()
        self.assertEqual(health["status"], "ok")
        self.assertIn("classes", health)
        self.assertIn("senjata_tradisional", health["classes"])
        self.assertIn("keramik_kuno", health["classes"])
        self.assertIn("topeng_tradisional", health["classes"])
        self.assertGreaterEqual(health["confidence_threshold"], 0.6)

    def test_02_catalog_endpoint(self):
        """Uji endpoint katalog fakta kuratorial."""
        cat_data = backend_app.get_catalog()
        self.assertIn("catalog", cat_data)
        self.assertIn("test_samples", cat_data)

    def test_03_predict_reject_corrupt_file(self):
        """Uji Skenario 2: Menolak berkas rusak / non-gambar dengan HTTP 400."""
        corrupt_bytes = b"CORRUPTED_NON_IMAGE_DATA_BYTES_RANDOM"
        upload_file = backend_app.UploadFile(
            filename="corrupt_artefact.jpg",
            file=io.BytesIO(corrupt_bytes)
        )
        with self.assertRaises(backend_app.HTTPException) as ctx:
            asyncio.run(backend_app.predict_artifact(file=upload_file, simulate_service_failure=False))
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("rusak", ctx.exception.detail.lower())

    def test_04_predict_service_failure_503(self):
        """Uji Skenario 3: Menangani kegagalan layanan AI dengan HTTP 503."""
        # Dummy valid image
        img = Image.new("RGB", (100, 100), color=(120, 80, 50))
        buf = io.BytesIO()
        img.save(buf, format="JPEG")
        upload_file = backend_app.UploadFile(
            filename="test_sample.jpg",
            file=io.BytesIO(buf.getvalue())
        )
        with self.assertRaises(backend_app.HTTPException) as ctx:
            asyncio.run(backend_app.predict_artifact(file=upload_file, simulate_service_failure=True))
        self.assertEqual(ctx.exception.status_code, 503)
        self.assertIn("kegagalan layanan ai", ctx.exception.detail.lower())

    def test_05_rag_factual_and_out_of_domain(self):
        """Uji Pemandu Dialog RAG: Pertanyaan Faktual vs Out-of-Domain."""
        # 1. Pertanyaan Faktual
        req_factual = backend_app.ChatRequest(
            question="Jelaskan ciri khas senjata Mandau suku Dayak di Museum Mulawarman!",
            session_id="test_session"
        )
        res_fact = backend_app.chat_with_museum_guide(req_factual)
        self.assertFalse(res_fact.get("is_out_of_domain", False))
        self.assertIn("Mandau", res_fact.get("answer", ""))
        self.assertGreater(len(res_fact.get("citations", [])), 0)

        # 2. Pertanyaan Out-of-Domain (Guardrail penolakan)
        req_ood = backend_app.ChatRequest(
            question="Bagaimana resep cara membuat nasi goreng pedas manis?",
            session_id="test_session"
        )
        res_ood = backend_app.chat_with_museum_guide(req_ood)
        self.assertTrue(res_ood.get("is_out_of_domain", False))
        self.assertIn("di luar", res_ood.get("answer", "").lower())

    def test_06_ipfs_verify_tamper_detection(self):
        """Uji Skenario 6: Integritas IPFS & Deteksi Manipulasi Berkas SHA-256."""
        # Pin sample metadata
        dummy_img = Image.new("RGB", (80, 80), color=(200, 150, 100))
        img_buf = io.BytesIO()
        dummy_img.save(img_buf, format="JPEG")
        img_bytes = img_buf.getvalue()

        pin_bundle = backend_app.ipfs_service.pin_curated_artifact_bundle(
            image_bytes=img_bytes,
            image_filename="test_pin.jpg",
            artifact_code="TST-PIN-001",
            name="Artefak Uji Integritas",
            description="Deskripsi uji integritas",
            final_category="keramik_kuno",
            creator_or_curator="0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
            source_and_license="CC-BY-SA 4.0",
            era_and_origin="Abad ke-19 — Kutai",
            ai_inference_data={"model": "Test", "confidence": 0.99},
            metadata_version=1,
            parent_token_id=0
        )
        media_cid = pin_bundle["media_pin"]["cid"]

        # Cek integritas normal -> harus valid
        req_normal = backend_app.VerifyCIDRequest(cid=media_cid, simulate_tamper=False)
        verify_normal = backend_app.verify_ipfs_cid(req_normal)
        self.assertTrue(verify_normal.get("integrity_valid", False))

        # Cek integritas saat dimanipulasi 1 byte -> harus terdeteksi invalid (tamper)
        req_tamper = backend_app.VerifyCIDRequest(cid=media_cid, simulate_tamper=True)
        verify_tamper = backend_app.verify_ipfs_cid(req_tamper)
        self.assertFalse(verify_tamper.get("integrity_valid", True))
        self.assertIn("mismatch", verify_tamper.get("reason", "").lower())


if __name__ == "__main__":
    unittest.main()
