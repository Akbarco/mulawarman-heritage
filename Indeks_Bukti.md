# Indeks Bukti Kuantitatif & Kualitatif — MulawarmanHeritage (Tema P2)

Dokumen ini berfungsi sebagai peta rujukan cepat (*Checklist & Evidence Matrix*) bagi dosen penguji untuk memverifikasi setiap syarat kelulusan pada dokumen [`Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf`](Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf) (Edisi Revisi 22 Oktober 2026).

---

## 1. Bukti Proposal & Matriks Integrasi RPS (Minggu 1–16)
| Syarat Panduan | Lokasi Berkas Bukti | Ringkasan Isi & Status |
| :--- | :--- | :--- |
| **Formulir A (Proposal Singkat)** | [`01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md`](01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md)<br>• [`Versi DOCX`](01_Proposal_dan_Matriks/Proposal_Proyek_Terpadu_MulawarmanHeritage.docx)<br>• [`Versi PDF`](01_Proposal_dan_Matriks/Proposal_Proyek_Terpadu_MulawarmanHeritage.pdf) | Latar belakang masalah museum digital, arsitektur integrasi AI + IPFS + ERC-721, dan spesifikasi kontrak. |
| **Formulir B (Matriks RPS 1–16)** | [`01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md`](01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md) | Pemetaan mingguan topik AI & Blockchain beserta artefak buktinya. |

---

## 2. Bukti Dataset, Kurasi & Pencegahan *Data Leakage*
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur & Status |
| :--- | :--- | :--- |
| **Dataset Terkurasi (3 Kelas Museum)** | [`02_Data_dan_Aset/curated_museum/`](02_Data_dan_Aset/curated_museum) | **198 citra** (`keramik_kuno`: 68, `senjata_tradisional`: 65, `topeng_tradisional`: 65). |
| **Dataset Mentah Awal Dipertahankan** | [`02_Data_dan_Aset/raw/`](02_Data_dan_Aset/raw) | Tetap utuh dan tidak dihapus. |
| **Stratified Split ($\ge 30$ sampel uji, $\ge 10$/kelas)** | [`02_Data_dan_Aset/splits/`](02_Data_dan_Aset/splits) & [`manifest_split.json`](02_Data_dan_Aset/manifest_split.json) | `train=137`, `val=30`, **`test=33`** (**11 sampel per kelas**), diverifikasi bebas duplikasi dengan SHA-256. |
| **Basis Pengetahuan Kuratorial (RAG)** | [`02_Data_dan_Aset/catalog_facts.json`](02_Data_dan_Aset/catalog_facts.json) | Fakta sejarah, asal daerah, era, lisensi, dan entri artefak Kalimantan Timur & Nusantara. |

---

## 3. Bukti Eksperimen AI, Baseline & Pemandu Dialog RAG
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur & Status |
| :--- | :--- | :--- |
| **Model Utama CNN Transfer Learning + Eksperimen Terkontrol** | [`03_Source/backend/train_and_evaluate.py`](03_Source/backend/train_and_evaluate.py) & [`mobilenetv2_mulawarman.pth`](03_Source/backend/models/mobilenetv2_mulawarman.pth) | **MobileNetV2 (Fine-Tuned & Frozen):** Akurasi Uji **100,00%** (Macro-F1: **1,0000**) pada `N=33`. |
| **2 Model Pembanding Klasik (*Baseline*) pada Split yang Sama** | [`05_Test_dan_Deployment/ai_evaluation_report.json`](05_Test_dan_Deployment/ai_evaluation_report.json) | **SVM (RBF + RGB/HSV/GLCM 108-d):** Akurasi **81,82%** (Macro-F1: 0,8217)<br>**KNN (`k=5` + RGB/HSV/GLCM 108-d):** Akurasi **63,64%** (Macro-F1: 0,6327). |
| **Pemandu Dialog Virtual (RAG + Memori 5 Giliran + 10 Skenario)** | [`03_Source/backend/rag_guide.py`](03_Source/backend/rag_guide.py) & [`llm_dialogue_evaluation.json`](05_Test_dan_Deployment/llm_dialogue_evaluation.json) | **10 / 10 skenario dialog lulus (100%)** (4 faktual, 2 multi-giliran, 2 di luar konteks, 2 penolakan aksi berbahaya). |

---

## 4. Bukti Kontrak Pintar ERC-721, Unit Test, Coverage & IPFS
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur & Status |
| :--- | :--- | :--- |
| **Kontrak Pintar ERC-721 (3 Peran, Anti-Duplikasi, Versi Katalog)** | [`03_Source/contracts/contracts/MulawarmanArtifactNFT.sol`](03_Source/contracts/contracts/MulawarmanArtifactNFT.sol) | Mendukung Admin, Kurator, Pengunjung/Kolektor, `mintArtifactEdition`, dan `publishNewCatalogVersion`. |
| **Pengujian Unit Kontrak Pintar ($\ge 12$ test)** | [`03_Source/contracts/test/MulawarmanArtifactNFT.test.js`](03_Source/contracts/test/MulawarmanArtifactNFT.test.js) | **15 / 15 unit test LULUS (100%)**. |
| **Cakupan Kode Kontrak ($> 80\%$ Statements/Lines)** | [`05_Test_dan_Deployment/Laporan_Pengujian_dan_Coverage.md`](05_Test_dan_Deployment/Laporan_Pengujian_dan_Coverage.md) | **100% Statements, 92,86% Branch, 100% Functions, 100% Lines**. |
| **Bukti Deployment & Biaya Gas** | [`05_Test_dan_Deployment/blockchain_deployment_and_gas.json`](05_Test_dan_Deployment/blockchain_deployment_and_gas.json) | Alamat kontrak `0x5FbDB2315678afecb367f032d93F642f64180aa3`, tx hash & gas tercatat lengkap. |
| **Layanan IPFS Hibrida (Pemisahan CID vs SHA-256)** | [`03_Source/backend/ipfs_service.py`](03_Source/backend/ipfs_service.py) | Menghasilkan `media_cid`, `inference_cid`, `metadata_cid` (`Qm...`), dan `raw_file_sha256` (`bytes32`). |

---

## 5. Bukti 6 Skenario Pengujian Lintas Mata Kuliah & Aplikasi Web3
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur & Status |
| :--- | :--- | :--- |
| **6 Skenario Wajib Lintas Mata Kuliah (Halaman 22)** | [`05_Test_dan_Deployment/run_integration_scenarios.py`](05_Test_dan_Deployment/run_integration_scenarios.py) & [`integration_6_scenarios_report.json`](05_Test_dan_Deployment/integration_6_scenarios_report.json) | **6 / 6 skenario LULUS (100%)**. |
| **Pengujian Backend FastAPI (pytest)** | [`03_Source/backend/test_backend_api.py`](03_Source/backend/test_backend_api.py) | **8 / 8 pengujian pytest LULUS (100%)**. |
| **Pengujian UI E2E Web3 (Playwright)** | [`05_Test_dan_Deployment/Laporan_Pengujian_dan_Coverage.md`](05_Test_dan_Deployment/Laporan_Pengujian_dan_Coverage.md) | **5 / 5 alur UI E2E LULUS (100%)** (Login, Tamu, Kurator, Admin, Lab Evaluator). |
| **Aplikasi Web3 Frontend (React + Vite + Ethers.js v6)** | [`03_Source/frontend/src/App.jsx`](03_Source/frontend/src/App.jsx) | Build produksi terverifikasi (`vite build` sukses 0 error). |
| **Laporan Akhir Terpadu (12–16 Halaman Isi)** | [`06_Laporan_dan_Demo/Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.docx`](06_Laporan_dan_Demo/Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.docx)<br>• [`Versi PDF (21 Halaman Lengkap)`](06_Laporan_dan_Demo/Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.pdf)<br>• [`Versi Markdown`](06_Laporan_dan_Demo/Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.md) | Memenuhi struktur 6 Bab wajib sesuai Halaman 26 Panduan. |
| **Slide Presentasi (8–10 Halaman)** | [`06_Laporan_dan_Demo/Slide_Presentasi_10_Halaman.md`](06_Laporan_dan_Demo/Slide_Presentasi_10_Halaman.md)<br>• [`Versi HTML Interaktif`](06_Laporan_dan_Demo/Slide_Presentasi_10_Halaman.html) | Tepat 10 halaman slide sesuai batas maksimum panduan. |
| **Panduan Demo Sidang 15 Menit & Tautan Video** | [`06_Laporan_dan_Demo/Draft_Laporan_dan_Panduan_Demo_15_Menit.md`](06_Laporan_dan_Demo/Draft_Laporan_dan_Panduan_Demo_15_Menit.md) | Skenario demo menit-demi-menit & placeholder tautan video YouTube/Drive. |
| **Log Kontribusi & Deklarasi Penggunaan AI** | [`07_Kontribusi/Log_Kontribusi_dan_Deklarasi_AI.md`](07_Kontribusi/Log_Kontribusi_dan_Deklarasi_AI.md) | Form 14C log per anggota, jam kontribusi, review silang, & transparansi AI. |
| **Pengujian Kebergunaan (Usability Testing 3 Pengguna)** | [`05_Test_dan_Deployment/Laporan_Usability_3_Pengguna.md`](05_Test_dan_Deployment/Laporan_Usability_3_Pengguna.md) | 3 partisipan, 3 tugas inti, tingkat keberhasilan 100%, skor kepuasan **94,1 / 100**. |
