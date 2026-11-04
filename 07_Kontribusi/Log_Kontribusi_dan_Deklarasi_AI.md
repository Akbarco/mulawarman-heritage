# Log Kontribusi Individual, Log Pengujian Terpadu & Deklarasi Penggunaan AI (Form 14C)

Dokumen ini memenuhi ketentuan **Bagian 12 (`07_Kontribusi/`)** dan **Lampiran C / Form 14C (Halaman 28)** pada *Panduan Proyek Terpadu AI & Blockchain*.

---

## 1. Tabel Log Kontribusi Pekerjaan (Format Wajib Form 14C)

| Tanggal | Nama | Pekerjaan | Artefak / Commit | Jam Aktual | Review Silang | Tindak Lanjut |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-10-28 | Akbar (Lead Engineer) | Kurasi 200 citra artefak Museum Mulawarman (3 kelas) & pembuatan manifest split `train/val/test` bebas kebocoran data | [`02_Data_dan_Aset/dataset_splits_manifest.json`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/dataset_splits_manifest.json) | 6,0 Jam | Diverifikasi distribusi stratified 137/30/33 | Lanjut ke ekstraksi fitur & pelatihan model |
| 2026-10-30 | Akbar (Lead Engineer) | Implementasi ekstraksi fitur HSV/GLCM, pelatihan baseline KNN ($k=5$) & SVM (RBF), serta eksperimen terkontrol CNN MobileNetV2 (*Frozen vs Fine-Tuned*) | [`03_Source/backend/train_and_evaluate.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/train_and_evaluate.py) | 8,5 Jam | Diverifikasi metrik Test F1 = 1,000 (CNN) vs 0,8217 (SVM) | Simpan checkpoint `.pth` & `.joblib` |
| 2026-11-01 | Akbar (Lead Engineer) | Pengembangan Pemandu Dialog RAG (`rag_guide.py`), layanan Hybrid IPFS + SHA-256 (`ipfs_service.py`), dan REST API FastAPI (`main.py`) | [`03_Source/backend/main.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/main.py) | 7,5 Jam | Diverifikasi 10 skenario RAG & guardrail out-of-domain | Integrasikan dengan kontrak pintar |
| 2026-11-02 | Akbar (Lead Engineer) | Penulisan kontrak pintar ERC-721 `MulawarmanArtifactNFT.sol`, skrip deploy Hardhat, dan pengujian otomatis 5 skenario kontrak | [`03_Source/contracts/contracts/MulawarmanArtifactNFT.sol`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/contracts/MulawarmanArtifactNFT.sol) | 7,0 Jam | Diverifikasi `npx hardhat test` (5/5 passing) & observasi gas | Ekspor ABI & `contractData.json` ke frontend |
| 2026-11-04 | Akbar (Lead Engineer) | Re-arsitektur Dashboard Multi-Role (`LoginPortal`, `VisitorWorkspace`, `CuratorWorkspace`, `AdminWorkspace`) berbasis modular `shadcn/ui` + GSAP (Zero Emoji) & pelengkapan portofolio `01`–`07` | [`03_Source/frontend/src/App.jsx`](file:///d:/KULIAH/AI%20BC/03_Source/frontend/src/App.jsx) (`main` branch) | 9,0 Jam | Diverifikasi build Vite sukses, 0 emoji, & usability 3 pengguna | Siap untuk demonstrasi & penilaian akhir |

---

## 2. Tabel Log Pengujian Terpadu (Format Wajib Form 14C)

| ID | Input / Prasyarat | Expected Output | Actual Output | Lulus / Gagal | Path Bukti | Tanggal | Penguji |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TST-01** | Citra uji valid `senjata_tradisional_001.jpg`, wallet Kurator Resmi (`0x7099...79C8`) aktif | Prediksi CNN MobileNetV2 & SVM keluar ($<100$ ms), draf disetujui kurator, di-pin ke IPFS, dan Token #1 terbit di blok | Prediksi `senjata_tradisional` (Confidence 99,4%), CID IPFS & `contentHash` tercatat pada Token #1 (Gas: 442.493) | **LULUS** | [`05_Test_dan_Deployment/integration_6_scenarios_report.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/integration_6_scenarios_report.json) | 2026-11-04 | Akbar |
| **TST-02** | Berkas bukan gambar (corrupt) & citra anomali warna polos (*Out-of-Domain*) pada `/api/predict` | Berkas rusak ditolak HTTP 400; citra OOD menghasilkan `warning_low_confidence` ($<65\%$) & menahan auto-publish | HTTP 400 menolak file rusak; citra OOD menghasilkan confidence 38,0% & mengaktifkan peringatan kurasi manual | **LULUS** | [`03_Source/backend/test_backend_api.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/test_backend_api.py) | 2026-11-04 | Akbar |
| **TST-03** | Wallet Pengunjung (`0x3C44...93BC`) mencoba memanggil fungsi `mintArtifactEdition` | Smart contract menolak transaksi secara deterministik (*revert*) dengan custom error `UnauthorizedCurator` | Transaksi revert dengan `UnauthorizedCurator("0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC")` | **LULUS** | [`03_Source/contracts/test/MulawarmanArtifactNFT.test.js`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/test/MulawarmanArtifactNFT.test.js) | 2026-11-04 | Akbar |
| **TST-04** | Berkas metadata/media di-pin ke IPFS lalu disimulasikan perubahan 1-byte pada `/api/ipfs/verify` | Pemeriksaan kriptografi SHA-256 mendeteksi ketidakcocokan digest (`integrity_valid: false`) | Sistem mendeteksi *hash mismatch* antara digest berkas saat ini dan `contentHash` on-chain | **LULUS** | [`05_Test_dan_Deployment/integration_6_scenarios_report.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/integration_6_scenarios_report.json) | 2026-11-04 | Akbar |
| **TST-05** | Simulasi kegagalan layanan AI (`simulate_service_failure=true` / HTTP 503) saat kurator mengunggah citra | Antarmuka menangkap error HTTP 503 dengan rapi, menampilkan pesan diagnostik, dan memblokir minting | Banner proteksi tampil tanpa *crash* aplikasi dan transaksi tidak dikirim ke jaringan | **LULUS** | [`03_Source/frontend/src/pages/CuratorWorkspace.jsx`](file:///d:/KULIAH/AI%20BC/03_Source/frontend/src/pages/CuratorWorkspace.jsx) | 2026-11-04 | Akbar |
| **TST-06** | Kurator menerbitkan revisi katalog `v2` dari induk Token #1 melalui `publishNewCatalogVersion` | Token #4 terbit dengan `version=2` & `parentTokenId=1`, sementara Token #1 tetap utuh (*immutable*) | Token #4 tercatat pada blok #5 (Gas: 394.259) merujuk Token #1 dan terindeks otomatis ke RAG | **LULUS** | [`05_Test_dan_Deployment/blockchain_deployment_and_gas.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/blockchain_deployment_and_gas.json) | 2026-11-04 | Akbar |
| **TST-07** | Evaluasi otomatis 10 skenario tanya-jawab pengunjung pada Pemandu Dialog RAG (`/api/chat`) | 8 pertanyaan kuratorial menyertakan sitasi dokumen; 2 pertanyaan *out-of-domain* ditolak secara aman | 10/10 skenario lulus (Pass Rate: 100%, waktu respons rata-rata $<15$ ms) | **LULUS** | [`05_Test_dan_Deployment/llm_dialogue_evaluation.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/llm_dialogue_evaluation.json) | 2026-11-04 | Akbar |

---

## 3. Deklarasi Penggunaan Perangkat Kecerdasan Buatan (AI Assistance Declaration)

Sesuai kebijakan integritas akademik pada **Bagian 12 & Lampiran C**, berikut adalah deklarasi transparan penggunaan asisten AI selama pengerjaan proyek:
1. **Perkakas yang Digunakan:** Asisten Pemrograman AI (*Pair Programming Agent*) untuk *scaffolding* komponen antarmuka React/`shadcn/ui`, penulisan dokumentasi terstruktur, dan penyusunan skrip pengujian regresi otomatis.
2. **Bagian yang Diverifikasi & Diuji Secara Mandiri:**
   * Seluruh pembagian dataset (`train/val/test`), pelatihan model CNN `MobileNetV2` & baseline `SVM`/`KNN`, serta pengujian metrik akurasi/F1 dijalankan secara nyata pada mesin lokal.
   * Seluruh logika kontrak pintar `MulawarmanArtifactNFT.sol`, aturan akses kurator, silsilah versi `v1 -> v2`, dan perhitungan gas diverifikasi menggunakan kompilator Solidity `0.8.24` dan jaringan uji Hardhat.
