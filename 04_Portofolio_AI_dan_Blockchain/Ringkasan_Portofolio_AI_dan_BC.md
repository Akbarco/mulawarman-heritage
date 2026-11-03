# Ringkasan Portofolio Terpadu: Kecerdasan Buatan (AI) & Teknologi Blockchain (Tema P2)

Dokumen ini merangkum seluruh artefak eksperimen AI, evaluasi komparatif *baseline*, Pemandu Dialog Virtual (RAG), serta rancangan dan audit kontrak pintar ERC-721 pada proyek **MulawarmanHeritage**.

---

## Bagian I: Portofolio Kecerdasan Buatan (AI)

### 1. Kurasi Dataset & Pembagian *Stratified Split* Tanpa *Data Leakage*
- **Lokasi Dataset Terkurasi:** [`02_Data_dan_Aset/curated_museum/`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/curated_museum) (198 citra koleksi museum terverifikasi; folder [`02_Data_dan_Aset/raw/`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/raw) tetap dipertahankan utuh sesuai instruksi).
- **Pembagian Dataset (`02_Data_dan_Aset/splits/`):**
  - **Train:** 137 citra (`keramik_kuno`: 47, `senjata_tradisional`: 45, `topeng_tradisional`: 45)
  - **Validation:** 30 citra (10 per kelas)
  - **Test Independen:** **33 citra** (11 per kelas — memenuhi syarat minimum $\ge 30$ sampel uji independen dan $\ge 10$ per kelas).
- **Bukti Manifest:** [`02_Data_dan_Aset/manifest_split.json`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/manifest_split.json) mencatat *hash* SHA-256 setiap berkas untuk menjamin tidak ada duplikasi lintas *split*.

### 2. Perbandingan Model Utama (CNN Transfer Learning) vs 2 Pembanding Klasik (*Baseline*)
Semua model dievaluasi pada himpunan uji independen yang **sama persis (`N = 33`)**. Bukti lengkap tersimpan di [`05_Test_dan_Deployment/ai_evaluation_report.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/ai_evaluation_report.json).

| Model | Pendekatan Fitur / Arsitektur | Accuracy (%) | Precision (Macro) | Recall (Macro) | F1-Score (Macro) | Waktu Inferensi / Citra |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **MobileNetV2 (Fine-Tuned)** *(Model Utama)* | *Transfer Learning* ImageNet + *Fine-Tuning* Blok Konvolusi Terakhir | **100,00%** | **1,0000** | **1,0000** | **1,0000** | ~10,16 ms |
| **MobileNetV2 (Frozen Backbone)** *(Eksperimen Terkontrol)* | *Feature Extractor* Beku + *Linear Classifier Head* | **100,00%** | **1,0000** | **1,0000** | **1,0000** | ~9,85 ms |
| **Baseline 1: SVM (RBF Kernel)** | Histogram Warna HSV/RGB (48-d) + Tekstur GLCM (20-d) = 68 fitur | **81,82%** | 0,8312 | 0,8182 | 0,8217 | ~2,40 ms |
| **Baseline 2: KNN (`k=5`, Distance)** | Vektor Fitur Warna HSV/RGB + Tekstur GLCM (68 fitur terstandarisasi) | **63,64%** | 0,6368 | 0,6364 | 0,6327 | ~1,95 ms |

#### Analisis Kegagalan (*Error Analysis*) & Mitigasi *Human-in-the-Loop*
- Pada pembanding klasik **SVM** dan **KNN**, kesalahan klasifikasi terutama terjadi antara `senjata_tradisional` dan `topeng_tradisional` yang sama-sama memiliki dominasi warna kayu tua/cokelat gelap serta tekstur ukiran berfrekuensi tinggi pada latar belakang gelap.
- **MobileNetV2** mampu memisahkan bentuk struktural bilah memanjang (*Mandau/Keris*), kontur simetris wajah (*Topeng Hudoq/Panji*), dan pantulan glasir silindris (*Guci/Keramik*).
- Untuk mencegah kesalahan pada citra di luar kategori museum (*Out-of-Distribution* / anomali), sistem menerapkan ambang batas keyakinan (`CONFIDENCE_THRESHOLD = 0.65`) serta validasi variansi warna/piksel. Bila keyakinan rendah, sistem mengeluarkan status `warning_low_confidence` dan mewajibkan kurator melakukan verifikasi/koreksi manual sebelum dipin ke IPFS.

### 3. Fitur AI Lanjut: Pemandu Dialog Virtual Museum (RAG + Memori 5 Giliran)
- **Implementasi:** [`03_Source/backend/rag_guide.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/rag_guide.py)
- **Basis Pengetahuan:** [`02_Data_dan_Aset/catalog_facts.json`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/catalog_facts.json) ditambah indeks dinamis setiap kali ada NFT baru yang di-*mint*.
- **Evaluasi 10 Skenario Dialog:** Tercatat di [`05_Test_dan_Deployment/llm_dialogue_evaluation.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/llm_dialogue_evaluation.json) dengan hasil **10/10 skenario lulus (100%)**, mencakup:
  - 5 pertanyaan faktual lintas kategori koleksi,
  - 2 skenario tindak lanjut multi-giliran (*multi-turn context memory*),
  - 2 penolakan sopan untuk pertanyaan di luar konteks museum (*out-of-context refusal*),
  - 1 penolakan tegas untuk instruksi berbahaya/manipulasi sertifikat NFT (*unauthorized action refusal*).

---

## Bagian II: Portofolio Teknologi Blockchain & IPFS

### 1. Rancangan Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`)
- **Lokasi Kode Sumber:** [`03_Source/contracts/contracts/MulawarmanArtifactNFT.sol`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/contracts/MulawarmanArtifactNFT.sol)
- **Standar & Keamanan:** Menggunakan OpenZeppelin 5.x (`ERC721URIStorage`, `ReentrancyGuard`) pada Solidity `0.8.24` (`evmVersion: "cancun"`).
- **3 Peran Logis (*Role-Based Access Control*):**
  1. **Admin Museum (`admin`):** Mengelola izin kurator (`setCuratorAuthorization`).
  2. **Kurator Terotorisasi (`authorizedCurators`):** Menerbitkan koleksi baru (`mintArtifactEdition`) dan menerbitkan revisi versi katalog (`publishNewCatalogVersion`).
  3. **Pengunjung / Kolektor Publik:** Membaca seluruh riwayat koleksi, memverifikasi keaslian `contentHash` (SHA-256), serta menerima/mentransfer NFT edisi koleksi.
- **Aturan Integritas On-Chain:**
  - `artifactCode` wajib unik untuk edisi perdana (`v1`); duplikasi ditolak dengan *custom error* `DuplicateArtifactCode`.
  - `contentHash` (`bytes32` SHA-256 dari berkas gambar mentah) wajib tidak nol (`InvalidSHA256Hash`).
  - Setiap token yang telah terbit memiliki `metadataFrozen = true`; pembaruan data kuratorial wajib menggunakan `publishNewCatalogVersion` yang menciptakan token versi baru (`v2`, `v3`, dst.) dengan tautan `parentTokenId` ke token pendahulunya.

### 2. Penyimpanan Hibrida IPFS & Pemisahan CID vs SHA-256
- **Implementasi:** [`03_Source/backend/ipfs_service.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/ipfs_service.py)
- Setiap penerbitan menghasilkan **3 objek IPFS terpisah**:
  1. **Media Foto Artefak** (`image/jpeg`) $\rightarrow$ menghasilkan `media_cid` (`Qm...`) dan `raw_file_sha256` (`bytes32`).
  2. **Laporan Inferensi AI** (`application/json`) $\rightarrow$ menyimpan prediksi awal AI, *confidence*, pembanding SVM, dan status koreksi kurator.
  3. **Metadata Edisi ERC-721** (`application/json`) $\rightarrow$ menjadi `tokenURI` (`ipfs://Qm...`) yang dibekukan di kontrak pintar.
