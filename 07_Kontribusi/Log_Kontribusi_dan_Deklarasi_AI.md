# Log Kontribusi Individual, Log Pengujian Terpadu & Deklarasi Penggunaan AI (Form 14C)

Dokumen ini memenuhi ketentuan **Bagian 12 (`07_Kontribusi/`)** dan **Lampiran C / Form 14C (Halaman 28)** pada *Panduan Proyek Terpadu AI & Blockchain*.

---

## 1. Pembagian Peran & Log Kontribusi Teknis

| Komponen / Modul | Deskripsi Pekerjaan & Artefak Bukti | Status Verifikasi |
| :--- | :--- | :---: |
| **Rekayasa Data & Kurasi Koleksi (`02_Data_dan_Aset/`)** | Kurasi 198 citra museum pada 3 kelas (`senjata_tradisional`, `keramik_kuno`, `topeng_tradisional`), pembagian *stratified split* (`train=137`, `val=30`, `test=33`), pembuatan `manifest_split.json` dan `catalog_facts.json`. | Selesai & Terverifikasi |
| **Pemodelan AI & Evaluasi (`03_Source/backend/train_and_evaluate.py`)** | Implementasi CNN *Transfer Learning* **MobileNetV2** (*Frozen* vs *Fine-Tuned*) serta ekstraksi fitur warna HSV/RGB + tekstur GLCM untuk *baseline* **SVM** dan **KNN**. | Selesai & Terverifikasi |
| **Pemandu Dialog Virtual RAG (`03_Source/backend/rag_guide.py`)** | Mesin *retrieval* TF-IDF Cosine Similarity + memori percakapan 5 giliran + *guardrails* penolakan di luar konteks & aksi terlarang, dievaluasi pada 10 skenario dialog. | Selesai & Terverifikasi |
| **Penyimpanan Hibrida IPFS (`03_Source/backend/ipfs_service.py`)** | Implementasi pembuatan CIDv0 (`Qm...`) terpisah dari *hash* berkas mentah SHA-256 (`bytes32`), *pinning* bundel 3 berkas, dan verifikasi integritas berkas. | Selesai & Terverifikasi |
| **Kontrak Pintar ERC-721 (`03_Source/contracts/`)** | Penulisan `MulawarmanArtifactNFT.sol`, 15 pengujian unit Hardhat, laporan cakupan kode (`100% Statements/Lines`), dan skrip *deployment* + *gas profiling*. | Selesai & Terverifikasi |
| **Aplikasi Web3 Frontend (`03_Source/frontend/`)** | Antarmuka React + Vite + Tailwind CSS + Ethers.js v6 dengan 4 modul terpadu (Studio Kurator, Galeri & Verifikasi On-Chain, Pemandu RAG, Dasbor Evaluasi). | Selesai & Terverifikasi |

---

## 2. Deklarasi Transparansi Penggunaan AI Generatif (Sesuai Panduan Halaman 29)

Sesuai kebijakan integritas akademik pada Panduan Proyek Terpadu AI & Blockchain:
1. **Peran Alat Bantu AI (*Pair-Programming Assistant*):**
   Alat bantu asisten pengkodean AI digunakan untuk mempercepat penyusunan struktur kode (*boilerplate*), penulisan skrip otomatisasi pengujian, serta pemformatan dokumentasi teknis.
2. **Keaslian Eksperimen & Bukti Kuantitatif:**
   - **Tidak ada angka metrik, *transaction hash*, maupun *coverage* yang dikarang secara fiktif.**
   - Seluruh angka akurasi, presisi, *recall*, F1, dan matriks kebingungan (*confusion matrix*) dihasilkan langsung dari eksekusi nyata [`train_and_evaluate.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/train_and_evaluate.py) terhadap 33 citra uji independen di [`02_Data_dan_Aset/splits/test/`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/splits/test).
   - Seluruh laporan biaya gas, alamat kontrak, dan *transaction hash* dihasilkan dari eksekusi nyata node EVM Hardhat melalui [`deploy.js`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/scripts/deploy.js) dan 15 pengujian unit pada [`MulawarmanArtifactNFT.test.js`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/test/MulawarmanArtifactNFT.test.js).
   - Seluruh 6 skenario lintas mata kuliah dapat diuji ulang kapan saja secara deterministik dengan menjalankan `python 05_Test_dan_Deployment/run_integration_scenarios.py`.
