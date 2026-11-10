# Ringkasan Portofolio Terpadu: Kecerdasan Buatan (AI) & Teknologi Blockchain (Tema P2)

Dokumen ini merangkum seluruh artefak eksperimen AI, evaluasi komparatif *baseline*, Pemandu Dialog Virtual (RAG), rancangan dan audit kontrak pintar ERC-721, serta pemetaan portofolio praktikum mingguan (`P`) pada proyek **MulawarmanHeritage**.

**Tim Pengembang (Tema P2):**
1. **Muhammad Akbar** — *Lead AI (Machine Learning, Deep Learning, & RAG)*
2. **Muhammad Arifin** — *Lead Blockchain (Smart Contract ERC-721, Kriptografi & IPFS)*
3. **Nugrah Wihcasobo** — *Lead Integrasi & Pengujian (FastAPI, Web3 Frontend, & 6 Skenario Integrasi)*
4. **Amdy Nurdianyah** — *Lead Dokumentasi, Data, & UX (Kurasi Dataset, Usability Testing, & Laporan)*

---

## Bagian I: Portofolio Kecerdasan Buatan (AI)

### 1. Kurasi Dataset & Pembagian *Stratified Split* Tanpa *Data Leakage*
- **Lokasi Dataset Terkurasi:** [`02_Data_dan_Aset/curated_museum/`](../02_Data_dan_Aset/curated_museum) (**198 citra** koleksi museum terverifikasi; folder [`02_Data_dan_Aset/raw/`](../02_Data_dan_Aset/raw) tetap dipertahankan utuh).
- **Pembagian Dataset (`02_Data_dan_Aset/splits/`):**
  - **Train:** 137 citra (`keramik_kuno`: 47, `senjata_tradisional`: 45, `topeng_tradisional`: 45)
  - **Validation:** 30 citra (10 per kelas)
  - **Test Independen:** **33 citra** (11 per kelas — memenuhi syarat minimum $\ge 30$ sampel uji independen dan $\ge 10$ per kelas).
- **Bukti Manifest:** [`02_Data_dan_Aset/manifest_split.json`](../02_Data_dan_Aset/manifest_split.json) mencatat *hash* SHA-256 setiap berkas untuk menjamin tidak ada duplikasi lintas *split*.

### 2. Perbandingan Model Utama (CNN Transfer Learning) vs 2 Pembanding Klasik (*Baseline*)
Semua model dievaluasi pada himpunan uji independen yang **sama persis (`N = 33`)**. Bukti lengkap tersimpan di [`05_Test_dan_Deployment/ai_evaluation_report.json`](../05_Test_dan_Deployment/ai_evaluation_report.json).

| Model | Pendekatan Fitur / Arsitektur | Accuracy (%) | Precision (Macro) | Recall (Macro) | F1-Score (Macro) | Waktu Inferensi / Citra |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **MobileNetV2 (Fine-Tuned)** *(Model Utama)* | *Transfer Learning* ImageNet + *Fine-Tuning* 4 Blok Konvolusi Teratas | **100,00%** | **1,0000** | **1,0000** | **1,0000** | ~10,16 ms |
| **MobileNetV2 (Frozen Backbone)** *(Eksperimen Terkontrol)* | *Feature Extractor* Beku + *Linear Classifier Head* (`1280 -> 128 -> 3`) | **100,00%** | **1,0000** | **1,0000** | **1,0000** | ~9,85 ms |
| **Baseline 1: SVM (RBF Kernel, $C=3.0$)** | Histogram Warna RGB/HSV (96-d) + Tekstur GLCM/Spasial (12-d) = **108 fitur** | **81,82%** | 0,8312 | 0,8182 | 0,8217 | ~2,40 ms |
| **Baseline 2: KNN (`k=5`, Distance)** | Vektor Fitur Warna RGB/HSV + Tekstur GLCM/Spasial (**108 fitur** terstandarisasi) | **63,64%** | 0,6368 | 0,6364 | 0,6327 | ~1,95 ms |

#### Analisis Kegagalan (*Error Analysis*) & Mitigasi *Human-in-the-Loop*
- Pada pembanding klasik **SVM** dan **KNN**, kesalahan klasifikasi terutama terjadi antara `keramik_kuno`, `senjata_tradisional`, dan `topeng_tradisional` ketika latar belakang dan pencahayaan studio menghasilkan distribusi warna global yang serupa.
- **MobileNetV2** mampu memisahkan bentuk struktural bilah memanjang (*Mandau/Keris*), kontur simetris wajah (*Topeng Hudoq/Panji*), dan pantulan glasir silindris (*Guci/Keramik*).
- Untuk mencegah kesalahan pada citra di luar kategori museum (*Out-of-Distribution* / anomali), sistem menerapkan ambang batas keyakinan (`CONFIDENCE_THRESHOLD = 0.65`) serta validasi berlapis (PCA residual ruang fitur, kemiripan bentuk semantik, dan jarak KNN). Bila keyakinan rendah, sistem mengeluarkan status `warning_low_confidence` dan mewajibkan kurator melakukan verifikasi/koreksi manual (*Human-in-the-Loop Override*) sebelum dipin ke IPFS.

### 3. Fitur AI Lanjut: Pemandu Dialog Virtual Museum (RAG + Memori 5 Giliran)
- **Implementasi:** [`03_Source/backend/rag_guide.py`](../03_Source/backend/rag_guide.py)
- **Basis Pengetahuan:** [`02_Data_dan_Aset/catalog_facts.json`](../02_Data_dan_Aset/catalog_facts.json) ditambah indeks dinamis setiap kali ada NFT baru yang di-*mint*.
- **Evaluasi 10 Skenario Dialog:** Tercatat di [`05_Test_dan_Deployment/llm_dialogue_evaluation.json`](../05_Test_dan_Deployment/llm_dialogue_evaluation.json) dengan hasil **10/10 skenario lulus (100%)**, mencakup:
  - **4 pertanyaan faktual** lintas kategori koleksi (`CAT-MND`, `CAT-KRM`, `CAT-TPG`, `FAQ-01`),
  - **2 skenario tindak lanjut multi-giliran** (*multi-turn context memory*),
  - **2 penolakan sopan** untuk pertanyaan di luar konteks museum (*out-of-context refusal*),
  - **2 penolakan tegas** untuk instruksi berbahaya/manipulasi sertifikat NFT (*unauthorized action refusal*).

---

## Bagian II: Portofolio Teknologi Blockchain & IPFS

### 1. Rancangan Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`)
- **Lokasi Kode Sumber:** [`03_Source/contracts/contracts/MulawarmanArtifactNFT.sol`](../03_Source/contracts/contracts/MulawarmanArtifactNFT.sol)
- **Standar & Keamanan:** Menggunakan OpenZeppelin 5.x (`ERC721.sol`) pada Solidity `0.8.24` (`evmVersion: "cancun"`).
- **3 Peran Logis (*Role-Based Access Control*):**
  1. **Admin Museum (`admin`):** Mengelola izin kurator melalui fungsi `setCurator(address curator, bool authorized)`.
  2. **Kurator Terotorisasi (`authorizedCurators`):** Menerbitkan koleksi baru (`mintArtifactEdition`) dan menerbitkan revisi versi katalog (`publishNewCatalogVersion`).
  3. **Pengunjung / Kolektor Publik:** Membaca seluruh riwayat koleksi (`getArtifact`, `getLatestVersionToken`), memverifikasi keaslian `contentHash` (`verifyArtifactHash`), serta menerima/mentransfer NFT edisi koleksi (`transferFrom`).
- **Aturan Integritas On-Chain:**
  - `artifactCode` wajib unik untuk edisi perdana (`v1`); duplikasi ditolak dengan *custom error* `DuplicateArtifactCode(string artifactCode)`.
  - Seluruh field string wajib tidak kosong (`EmptyField(string fieldName)`), dan panggilan oleh non-kurator ditolak dengan `NotAuthorizedCurator(address caller)`.
  - Kontrak tidak memiliki fungsi setter untuk mengubah `metadataURI` yang sudah terbit (*immutable*); pembaruan data kuratorial wajib menggunakan `publishNewCatalogVersion` yang menciptakan token versi baru (`v2`, `v3`, dst.) dari `parentTokenId` versi terbaru (atau ditolak dengan `InvalidParentVersion(uint256 parentTokenId)`).

### 2. Penyimpanan Hibrida IPFS & Pemisahan CID vs SHA-256
- **Implementasi:** [`03_Source/backend/ipfs_service.py`](../03_Source/backend/ipfs_service.py)
- Setiap penerbitan menghasilkan **3 objek IPFS terpisah**:
  1. **Media Foto Artefak** (`image/jpeg`) $\rightarrow$ menghasilkan `media_cid` (`Qm...`) dan `raw_file_sha256` (`0x` + 64 hex).
  2. **Laporan Inferensi AI** (`application/json`) $\rightarrow$ menyimpan prediksi awal AI, *confidence*, pembanding SVM, dan status koreksi kurator (`was_corrected_by_curator`).
  3. **Metadata Edisi ERC-721** (`application/json`) $\rightarrow$ menjadi `tokenURI` (`ipfs://Qm...`) yang dibekukan di kontrak pintar.

---

## Bagian III: Ringkasan Artefak Portofolio Praktikum (`P`) Minggu M1–M14 (Sesuai Bagian 7 & 8 Panduan)

### A. Portofolio Praktikum Kecerdasan Buatan (`P`)
1. **M2 — Uninformed & Informed Search (BFS, DFS, Greedy, A\*):** Pemodelan graf ruangan galeri Museum Mulawarman (Ruang Keramologika, Historika, Etnografika) menggunakan pencarian A* berheuristik jarak Manhattan yang menjamin rute kunjungan terpendek secara optimal dibanding DFS.
2. **M5 — Unsupervised Learning (K-Means Palet Warna & PCA):** Pengelompokan K-Means ($k=5$) untuk mengekstraksi palet warna dominan artefak serta dekomposisi nilai singular/PCA (`_pca_residual` pada [`main.py`](../03_Source/backend/main.py)) untuk mengukur jarak rekonstruksi vektor fitur 1280-d dalam mendeteksi citra *Out-of-Distribution*.
3. **M6 — ANN / Multi-Layer Perceptron (MLP):** Perancangan lapisan klasifikasi terhubung penuh (`Linear(1280 -> 128) -> ReLU -> Dropout(0.25) -> Linear(128 -> 3)`) dengan fungsi rugi *Cross-Entropy* dan regularisasi *weight decay* pada [`train_and_evaluate.py`](../03_Source/backend/train_and_evaluate.py).
4. **M9 — Object Detection & Kesadaran Spasial:** Ekstraksi fitur spasial terpusat (rasio energi tepi area pusat $128 \times 128$ terhadap latar belakang pada [`train_and_evaluate.py`](../03_Source/backend/train_and_evaluate.py)) guna memisahkan objek artefak utama dari bingkai pameran.
5. **M10 — Pemrosesan Audio (Spektrogram & MFCC):** Studi ekstraksi 13 koefisien *Mel-Frequency Cepstral Coefficients* (MFCC) dan spektrogram Mel pada sampel audio instrumen petik Dayak (*Sampe*) dan gamelan keraton Kutai sebagai pelengkap multimedia museum.
6. **M11 — Neural Style Transfer & Peningkatan Kualitas Citra:** Pra-pemrosesan *contrast stretching* dan normalisasi pencahayaan citra arsip museum serta eksperimen *style transfer* ornamen ukiran kalung/sulur Dayak Bahau.
7. **M12 — Model Generatif (GAN/Diffusion) & Etika Cagar Budaya:** Analisis batas etika penggunaan AI generatif di lingkungan museum: model generatif tidak boleh digunakan untuk memalsukan foto bukti artefak sejarah, melainkan wajib dibatasi pada visualisasi edukasi berlabel jelas, sementara foto katalog utama wajib diverifikasi hash `SHA-256`-nya.
8. **M14 — Agen Cerdas (Finite State Machine / FSM):** Implementasi mesin status terbatas (FSM) 4-tahap pada proses kurasi dan `ProcessStatusStepper` (`Stage 1: Menunggu Input -> Stage 2: Inferensi & Confidence Gate -> Stage 3: Pinning IPFS & Tanda Tangan Wallet -> Stage 4: Terkonfirmasi On-Chain`).

### B. Portofolio Praktikum Teknologi Blockchain (`P`)
1. **M3 — Struktur Blok, Rantai Hash, & Konsensus (PoW, PoS, PoA):** Analisis komparatif efisiensi energi dan waktu finalitas antara *Proof of Work*, *Proof of Stake* (Ethereum Sepolia), dan *Proof of Authority* (jaringan konsorsium antar-museum) pada [`Portofolio_Kriptografi_dan_SmartContract.md`](Blockchain/Portofolio_Kriptografi_dan_SmartContract.md).
2. **M4 — EVM, Akun EOA vs Contract Account, & Profiling Gas:** Eksperimen kompilasi bytecode EVM Cancun (`Solidity 0.8.24`) dan observasi perbedaan biaya gas *cold SSTORE* (minting pertama `442.644 gas`) vs *warm SSTORE* (minting berikutnya `425.544` & `408.432 gas`).
3. **M6 — Standar Token ERC-20 vs ERC-721:** Kajian struktur state `mapping(address => uint256) balances` pada token fungible ERC-20 dibandingkan `mapping(uint256 => address) _owners` pada ERC-721 yang wajib digunakan karena setiap artefak museum memiliki identitas sejarah unik.
4. **M12 — Kontrol Edisi & Lisensi Katalog Digital:** Penegakan aturan lisensi terbuka (`CC-BY-SA 4.0`) di metadata IPFS dan aturan rantai edisi berantai (`parentTokenId`, `latestTokenByCode`) di dalam kontrak pintar.
5. **M14 — Arsitektur Hibrida AI-Oracle & Estimasi Layer-2:** Pola integrasi *off-chain AI inference* yang divalidasi oleh *authorized curator signer* (bertindak sebagai *human-verified oracle*) sebelum menulis state ke kontrak, serta proyeksi penghematan biaya gas $>90\%$ pada jaringan Layer-2 Rollup (Arbitrum/Polygon).
