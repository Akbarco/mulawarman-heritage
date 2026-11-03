# Indeks Bukti Kuantitatif & Kualitatif — MulawarmanHeritage (Tema P2)

Dokumen ini berfungsi sebagai peta rujukan cepat (*Checklist Bukti*) bagi dosen penguji untuk memverifikasi setiap syarat kelulusan pada dokumen [`Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf`](file:///d:/KULIAH/AI%20BC/Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf).

---

## 1. Bukti Proposal & Matriks Integrasi RPS (Minggu 1–16)
| Syarat Panduan | Lokasi Berkas Bukti | Ringkasan Isi |
| :--- | :--- | :--- |
| **Formulir A (Proposal Singkat)** | [`01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md`](file:///d:/KULIAH/AI%20BC/01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md) | Latar belakang masalah museum digital, arsitektur integrasi AI + IPFS + ERC-721. |
| **Formulir B (Matriks RPS 1–16)** | [`01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md`](file:///d:/KULIAH/AI%20BC/01_Proposal_dan_Matriks/Proposal_dan_Matriks_RPS_P2.md) | Pemetaan mingguan topik AI & Blockchain beserta artefak buktinya. |

---

## 2. Bukti Dataset, Kurasi & Pencegahan *Data Leakage*
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur |
| :--- | :--- | :--- |
| **Dataset Terkurasi (3 Kelas Museum)** | [`02_Data_dan_Aset/curated_museum/`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/curated_museum) | **198 citra** (`keramik_kuno`: 68, `senjata_tradisional`: 65, `topeng_tradisional`: 65). |
| **Dataset Mentah Lama Dipertahankan** | [`02_Data_dan_Aset/raw/`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/raw) | Tetap utuh dan tidak dihapus. |
| **Stratified Split ($\ge 30$ sampel uji, $\ge 10$/kelas)** | [`02_Data_dan_Aset/splits/`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/splits) & [`manifest_split.json`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/manifest_split.json) | `train=137`, `val=30`, **`test=33`** (**11 sampel per kelas**), diverifikasi bebas duplikasi dengan SHA-256. |
| **Basis Pengetahuan Kuratorial (RAG)** | [`02_Data_dan_Aset/catalog_facts.json`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/catalog_facts.json) | Fakta sejarah, asal daerah, era, lisensi, dan entri artefak Kalimantan Timur & Nusantara. |

---

## 3. Bukti Eksperimen AI, Baseline & Pemandu Dialog RAG
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur |
| :--- | :--- | :--- |
| **Model Utama CNN Transfer Learning + Eksperimen Terkontrol** | [`03_Source/backend/train_and_evaluate.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/train_and_evaluate.py) & [`mobilenetv2_mulawarman.pth`](file:///d:/KULIAH/AI%20BC/03_Source/backend/models/mobilenetv2_mulawarman.pth) | **MobileNetV2 (Fine-Tuned & Frozen):** Akurasi Uji **100,00%** (Macro-F1: **1,0000**) pada `N=33`. |
| **2 Model Pembanding Klasik (*Baseline*) pada Split yang Sama** | [`05_Test_dan_Deployment/ai_evaluation_report.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/ai_evaluation_report.json) | **SVM (RBF + HSV/GLCM):** Akurasi **81,82%** (Macro-F1: 0,8217)<br>**KNN (`k=5` + HSV/GLCM):** Akurasi **63,64%** (Macro-F1: 0,6327). |
| **Pemandu Dialog Virtual (RAG + Memori 5 Giliran + 10 Skenario)** | [`03_Source/backend/rag_guide.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/rag_guide.py) & [`llm_dialogue_evaluation.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/llm_dialogue_evaluation.json) | **10 / 10 skenario dialog lulus (100%)** (5 faktual, 2 multi-giliran, 2 di luar konteks, 1 penolakan aksi berbahaya). |

---

## 4. Bukti Kontrak Pintar ERC-721, Unit Test, Coverage & IPFS
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur |
| :--- | :--- | :--- |
| **Kontrak Pintar ERC-721 (3 Peran, Anti-Duplikasi, Versi Katalog)** | [`03_Source/contracts/contracts/MulawarmanArtifactNFT.sol`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/contracts/MulawarmanArtifactNFT.sol) | Mendukung Admin, Kurator, Pengunjung/Kolektor, `mintArtifactEdition`, dan `publishNewCatalogVersion`. |
| **Pengujian Unit Kontrak Pintar ($\ge 12$ test)** | [`03_Source/contracts/test/MulawarmanArtifactNFT.test.js`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/test/MulawarmanArtifactNFT.test.js) | **15 / 15 unit test LULUS**. |
| **Cakupan Kode Kontrak ($> 80\%$ Statements/Lines)** | [`05_Test_dan_Deployment/Laporan_Pengujian_dan_Coverage.md`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/Laporan_Pengujian_dan_Coverage.md) | **100% Statements, 92,5% Branch, 100% Functions, 100% Lines**. |
| **Bukti Deployment & Biaya Gas** | [`05_Test_dan_Deployment/blockchain_deployment_and_gas.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/blockchain_deployment_and_gas.json) | Alamat kontrak `0x5FbDB2315678afecb367f032d93F642f64180aa3`, tx hash & gas tercatat lengkap. |
| **Layanan IPFS Hibrida (Pemisahan CID vs SHA-256)** | [`03_Source/backend/ipfs_service.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/ipfs_service.py) | Menghasilkan `media_cid`, `inference_cid`, `metadata_cid` (`Qm...`), dan `raw_file_sha256` (`bytes32`). |

---

## 5. Bukti 6 Skenario Pengujian Lintas Mata Kuliah & Aplikasi Web3
| Syarat Panduan | Lokasi Berkas Bukti | Hasil Terukur |
| :--- | :--- | :--- |
| **6 Skenario Wajib Lintas Mata Kuliah (Halaman 22)** | [`05_Test_dan_Deployment/run_integration_scenarios.py`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/run_integration_scenarios.py) & [`integration_6_scenarios_report.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/integration_6_scenarios_report.json) | **6 / 6 skenario LULUS (100%)**. |
| **Aplikasi Web3 Frontend (React + Vite + Ethers.js v6)** | [`03_Source/frontend/src/App.jsx`](file:///d:/KULIAH/AI%20BC/03_Source/frontend/src/App.jsx) | Build produksi terverifikasi (`vite build` sukses 0 error). |
| **Laporan Akhir & Panduan Demo 15 Menit** | [`06_Laporan_dan_Demo/Draft_Laporan_dan_Panduan_Demo_15_Menit.md`](file:///d:/KULIAH/AI%20BC/06_Laporan_dan_Demo/Draft_Laporan_dan_Panduan_Demo_15_Menit.md) | Naskah presentasi menit-demi-menit untuk sidang UAS terpadu. |
| **Log Kontribusi & Deklarasi Penggunaan AI** | [`07_Kontribusi/Log_Kontribusi_dan_Deklarasi_AI.md`](file:///d:/KULIAH/AI%20BC/07_Kontribusi/Log_Kontribusi_dan_Deklarasi_AI.md) | Transparansi penggunaan alat bantu AI & keaslian eksperimen. |
