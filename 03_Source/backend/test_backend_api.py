<<<<<<< HEAD
"""
Unit Testing API Backend MulawarmanHeritage (FastAPI)
Memverifikasi Endpoint Health, Catalog, Sample Image Security, Predict (Corrupt/503), Chat RAG & IPFS Integrity.
Memenuhi Bukti TST-02 pada Formulir 14C (Log Pengujian Terpadu).
"""
import unittest
import io
import os
import shutil
import tempfile
import asyncio
from PIL import Image

import main as backend_app
from ipfs_service import HybridIPFSService


class TestBackendAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        backend_app.load_models_into_memory()
        cls._orig_ipfs = backend_app.ipfs_service
        cls._temp_ipfs_dir = tempfile.mkdtemp(prefix="mulawarman_test_ipfs_")
        backend_app.ipfs_service = HybridIPFSService(
            storage_dir=cls._temp_ipfs_dir,
            base_gateway_url="http://127.0.0.1:8000/ipfs"
        )

    @classmethod
    def tearDownClass(cls):
        backend_app.ipfs_service = cls._orig_ipfs
        if os.path.exists(cls._temp_ipfs_dir):
            shutil.rmtree(cls._temp_ipfs_dir, ignore_errors=True)

    def test_01_health_endpoint(self):
        """Uji endpoint health status."""
        health = backend_app.get_health()
        self.assertEqual(health["status"], "ok")
        self.assertIn("classes", health)
        self.assertIn("senjata_tradisional", health["classes"])
        self.assertIn("keramik_kuno", health["classes"])
        self.assertIn("topeng_tradisional", health["classes"])
        self.assertGreaterEqual(health["confidence_threshold"], 0.6)

    def test_02_catalog_and_sample_image_security(self):
        """Uji endpoint katalog fakta kuratorial & proteksi path traversal sample-image."""
        cat_data = backend_app.get_catalog()
        self.assertIn("catalog", cat_data)
        self.assertIn("test_samples", cat_data)

        # Pastikan upaya path traversal ditolak dengan HTTP 400
        with self.assertRaises(backend_app.HTTPException) as ctx:
            backend_app.get_sample_image("keramik_kuno", "..\\..\\catalog_facts.json")
        self.assertEqual(ctx.exception.status_code, 400)

        # Pastikan berkas sampel yang tidak ada mengembalikan HTTP 404 (bukan fallback diam-diam)
        with self.assertRaises(backend_app.HTTPException) as ctx_404:
            backend_app.get_sample_image("keramik_kuno", "tidak_ada_berkas_ini_9999.jpg")
        self.assertEqual(ctx_404.exception.status_code, 404)

    def test_03_predict_reject_corrupt_file(self):
        """Uji Skenario 2: Menolak berkas rusak / non-gambar (>= 64 byte) dengan HTTP 400."""
        corrupt_bytes = b"CORRUPTED_NON_IMAGE_DATA_BYTES_RANDOM_PADDING_TO_EXCEED_64_BYTES_THRESHOLD_1234567890"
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
        self.assertGreater(len(res_fact.get("retrieved_docs", [])), 0)

        # 2. Pertanyaan Out-of-Domain (Guardrail penolakan)
        req_ood = backend_app.ChatRequest(
            question="Bagaimana resep cara membuat nasi goreng pedas manis?",
            session_id="test_session"
        )
        res_ood = backend_app.chat_with_museum_guide(req_ood)
        self.assertTrue(res_ood.get("is_out_of_domain", False))
        self.assertIn("hanya dapat menjawab", res_ood.get("answer", "").lower())

    def test_06_ipfs_verify_tamper_detection(self):
        """Uji Skenario 6: Integritas IPFS & Deteksi Manipulasi Berkas SHA-256."""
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
        self.assertEqual(pin_bundle["content_hash"], pin_bundle["solidity_content_hash_bytes32"])

        # Cek integritas normal -> harus valid
        req_normal = backend_app.VerifyCIDRequest(cid=media_cid, simulate_tamper=False)
        verify_normal = backend_app.verify_ipfs_cid(req_normal)
        self.assertTrue(verify_normal.get("integrity_valid", False))

        # Cek integritas saat dimanipulasi -> harus terdeteksi invalid (tamper)
        req_tamper = backend_app.VerifyCIDRequest(cid=media_cid, simulate_tamper=True)
        verify_tamper = backend_app.verify_ipfs_cid(req_tamper)
        self.assertFalse(verify_tamper.get("integrity_valid", True))
        reason_lower = verify_tamper.get("reason", "").lower()
        self.assertTrue(any(w in reason_lower for w in ["dimodifikasi", "berubah", "mismatch"]))

    def test_07_predict_ood_non_museum_graphic_flagged(self):
        """Uji deteksi OOD ketat (grafis, pohon/langit, noise) vs seluruh 33 artefak museum di test split."""
        import numpy as np
        from PIL import ImageDraw

        # 1. Grafis logo biru-hitam tanpa penanda nama file
        ood_logo = Image.new("RGB", (224, 224), (8, 12, 32))
        ImageDraw.Draw(ood_logo).polygon(
            [(40, 50), (105, 175), (175, 50), (145, 50), (105, 130), (70, 50)],
            fill=(0, 160, 255)
        )

        # 2. Pemandangan pohon berdaun + langit biru (sebelumnya rawan salah dikira Topeng)
        ood_tree = Image.new("RGB", (224, 224), (130, 195, 250))
        dr = ImageDraw.Draw(ood_tree)
        dr.rectangle([100, 90, 124, 224], fill=(95, 70, 45))
        for dx, dy in [(-40, -20), (40, -20), (-35, 10), (35, 10), (0, -45)]:
            dr.ellipse([112 + dx - 25, 90 + dy - 12, 112 + dx + 25, 90 + dy + 12], fill=(60, 110, 40))

        # 3. Derau acak (random pixel noise)
        rng = np.random.default_rng(42)
        ood_noise = Image.fromarray(rng.integers(0, 255, (224, 224, 3), dtype=np.uint8))

        for fname, im in [
            ("vx_digital_logo.jpg", ood_logo),
            ("sky_tree_photo.jpg", ood_tree),
            ("noise_random.jpg", ood_noise),
        ]:
            buf = io.BytesIO()
            im.save(buf, format="JPEG")
            up = backend_app.UploadFile(filename=fname, file=io.BytesIO(buf.getvalue()))
            res_ood = asyncio.run(backend_app.predict_artifact(file=up, simulate_service_failure=False))
            self.assertEqual(res_ood["status"], "warning_low_confidence", msg=f"{fname} lolos OOD!")
            self.assertFalse(res_ood["is_valid_museum_object"], msg=f"{fname} dianggap valid!")
            self.assertTrue(res_ood["ood_diagnostics"]["is_ood_detected"])

        # Pastikan seluruh 33 citra artefak museum asli di split test tetap lolos dengan benar
        for cls_name in backend_app.CLASSES:
            cls_dir = os.path.join(backend_app.SPLITS_DIR, "test", cls_name)
            for sample_name in sorted(f for f in os.listdir(cls_dir) if f.lower().endswith(".jpg")):
                with open(os.path.join(cls_dir, sample_name), "rb") as f:
                    real_bytes = f.read()
                up_real = backend_app.UploadFile(filename=sample_name, file=io.BytesIO(real_bytes))
                res_real = asyncio.run(backend_app.predict_artifact(file=up_real, simulate_service_failure=False))
                self.assertEqual(res_real["status"], "success", msg=f"{cls_name}/{sample_name} terblokir false-positive: {res_real.get('ood_diagnostics')}")
                self.assertTrue(res_real["is_valid_museum_object"])
                self.assertEqual(res_real["predicted_category"], cls_name)

    def test_08_pin_blocks_low_confidence_without_override(self):
        """Uji bahwa /api/ipfs/pin menolak publikasi objek dengan confidence < 65%."""
        dummy_img = Image.new("RGB", (80, 80), color=(20, 40, 80))
        img_buf = io.BytesIO()
        dummy_img.save(img_buf, format="JPEG")
        up_file = backend_app.UploadFile(filename="kualitas_akustik.jpg", file=io.BytesIO(img_buf.getvalue()))
        with self.assertRaises(backend_app.HTTPException) as ctx:
            asyncio.run(
                backend_app.pin_artifact_to_ipfs(
                    artifact_code="KRM-999",
                    name="Objek Tidak Valid",
                    description="Uji penolakan publikasi di bawah threshold",
                    final_category="keramik_kuno",
                    creator_or_curator="0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
                    source_and_license="CC-BY-SA 4.0",
                    era_and_origin="Kalimantan Timur",
                    predicted_category="keramik_kuno",
                    confidence=0.36,
                    file=up_file,
                )
            )
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("ditolak", ctx.exception.detail.lower())


if __name__ == "__main__":
    unittest.main()
=======
"""
Unit Testing API Backend MulawarmanHeritage (FastAPI)
Memverifikasi Endpoint Health, Catalog, Sample Image Security, Predict (Corrupt/503), Chat RAG & IPFS Integrity.
Memenuhi Bukti TST-02 pada Formulir 14C (Log Pengujian Terpadu).
"""
import unittest
import io
import os
import shutil
import tempfile
import asyncio
from PIL import Image

import main as backend_app
from ipfs_service import HybridIPFSService


class TestBackendAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        backend_app.load_models_into_memory()
        cls._orig_ipfs = backend_app.ipfs_service
        cls._temp_ipfs_dir = tempfile.mkdtemp(prefix="mulawarman_test_ipfs_")
        backend_app.ipfs_service = HybridIPFSService(
            storage_dir=cls._temp_ipfs_dir,
            base_gateway_url="http://127.0.0.1:8000/ipfs"
        )

    @classmethod
    def tearDownClass(cls):
        backend_app.ipfs_service = cls._orig_ipfs
        if os.path.exists(cls._temp_ipfs_dir):
            shutil.rmtree(cls._temp_ipfs_dir, ignore_errors=True)

    def test_01_health_endpoint(self):
        """Uji endpoint health status."""
        health = backend_app.get_health()
        self.assertEqual(health["status"], "ok")
        self.assertIn("classes", health)
        self.assertIn("senjata_tradisional", health["classes"])
        self.assertIn("keramik_kuno", health["classes"])
        self.assertIn("topeng_tradisional", health["classes"])
        self.assertGreaterEqual(health["confidence_threshold"], 0.6)

    def test_02_catalog_and_sample_image_security(self):
        """Uji endpoint katalog fakta kuratorial & proteksi path traversal sample-image."""
        cat_data = backend_app.get_catalog()
        self.assertIn("catalog", cat_data)
        self.assertIn("test_samples", cat_data)

        # Pastikan upaya path traversal ditolak dengan HTTP 400
        with self.assertRaises(backend_app.HTTPException) as ctx:
            backend_app.get_sample_image("keramik_kuno", "..\\..\\catalog_facts.json")
        self.assertEqual(ctx.exception.status_code, 400)

        # Pastikan berkas sampel yang tidak ada mengembalikan HTTP 404 (bukan fallback diam-diam)
        with self.assertRaises(backend_app.HTTPException) as ctx_404:
            backend_app.get_sample_image("keramik_kuno", "tidak_ada_berkas_ini_9999.jpg")
        self.assertEqual(ctx_404.exception.status_code, 404)

    def test_03_predict_reject_corrupt_file(self):
        """Uji Skenario 2: Menolak berkas rusak / non-gambar (>= 64 byte) dengan HTTP 400."""
        corrupt_bytes = b"CORRUPTED_NON_IMAGE_DATA_BYTES_RANDOM_PADDING_TO_EXCEED_64_BYTES_THRESHOLD_1234567890"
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
        self.assertGreater(len(res_fact.get("retrieved_docs", [])), 0)

        # 2. Pertanyaan Out-of-Domain (Guardrail penolakan)
        req_ood = backend_app.ChatRequest(
            question="Bagaimana resep cara membuat nasi goreng pedas manis?",
            session_id="test_session"
        )
        res_ood = backend_app.chat_with_museum_guide(req_ood)
        self.assertTrue(res_ood.get("is_out_of_domain", False))
        self.assertIn("hanya dapat menjawab", res_ood.get("answer", "").lower())

    def test_06_ipfs_verify_tamper_detection(self):
        """Uji Skenario 6: Integritas IPFS & Deteksi Manipulasi Berkas SHA-256."""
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
        self.assertEqual(pin_bundle["content_hash"], pin_bundle["solidity_content_hash_bytes32"])

        # Cek integritas normal -> harus valid
        req_normal = backend_app.VerifyCIDRequest(cid=media_cid, simulate_tamper=False)
        verify_normal = backend_app.verify_ipfs_cid(req_normal)
        self.assertTrue(verify_normal.get("integrity_valid", False))

        # Cek integritas saat dimanipulasi -> harus terdeteksi invalid (tamper)
        req_tamper = backend_app.VerifyCIDRequest(cid=media_cid, simulate_tamper=True)
        verify_tamper = backend_app.verify_ipfs_cid(req_tamper)
        self.assertFalse(verify_tamper.get("integrity_valid", True))
        reason_lower = verify_tamper.get("reason", "").lower()
        self.assertTrue(any(w in reason_lower for w in ["dimodifikasi", "berubah", "mismatch"]))


    def test_07_predict_ood_and_anomaly_detection(self):
        """Uji Skenario 2 & 4: Deteksi Citra Out-of-Distribution (OOD) / Bukan Artefak (Confidence Gate)."""
        # 1. Uji citra anomali/sintetis dengan saturasi ekstrem/noise
        synthetic_img = Image.new("HSV", (100, 100), color=(180, 250, 240)).convert("RGB")
        buf = io.BytesIO()
        synthetic_img.save(buf, format="JPEG")
        upload_ood = backend_app.UploadFile(
            filename="citra_bukan_artefak_neon.jpg",
            file=io.BytesIO(buf.getvalue())
        )
        res_ood = asyncio.run(backend_app.predict_artifact(file=upload_ood, simulate_service_failure=False))
        self.assertFalse(res_ood["is_valid_museum_object"])
        self.assertTrue(res_ood["is_ood"])
        self.assertLess(res_ood["confidence"], 0.65)
        self.assertEqual(res_ood["status"], "warning_low_confidence")
        self.assertIsNotNone(res_ood["warning_message"])

        # 2. Uji citra artefak asli museum (keramik_kuno_016.jpg)
        real_sample_path = os.path.join(
            backend_app.PROJECT_ROOT, "02_Data_dan_Aset", "curated_museum", "keramik_kuno", "keramik_kuno_016.jpg"
        )
        if os.path.exists(real_sample_path):
            with open(real_sample_path, "rb") as rf:
                upload_real = backend_app.UploadFile(
                    filename="keramik_kuno_016.jpg",
                    file=io.BytesIO(rf.read())
                )
            res_real = asyncio.run(backend_app.predict_artifact(file=upload_real, simulate_service_failure=False))
            self.assertTrue(res_real["is_valid_museum_object"])
            self.assertFalse(res_real["is_ood"])
            self.assertEqual(res_real["predicted_category"], "keramik_kuno")
            self.assertGreaterEqual(res_real["confidence"], 0.65)
            self.assertEqual(res_real["status"], "success")


if __name__ == "__main__":
    unittest.main()
>>>>>>> ffe28ab7d321c886e0f57737921af2d33cf72cf2
