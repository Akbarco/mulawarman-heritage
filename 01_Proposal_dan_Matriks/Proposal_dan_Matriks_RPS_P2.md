# Proposal & Matriks Integrasi RPS — Tema P2: Museum Digital Terpadu

**Judul Proyek:** **MulawarmanHeritage — Sistem Katalogisasi Berbantuan AI, Pemandu Dialog Virtual (RAG), dan Sertifikasi Keaslian Koleksi Museum Berbasis NFT ERC-721**  
**Program Studi:** D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda  
**Mata Kuliah Terpadu:** Kecerdasan Buatan (AI) & Teknologi Blockchain  
**Dosen Pengampu:** Muhammad Farman Andrijasa  

---

## Formulir A: Proposal Singkat Proyek Terpadu (1–2 Halaman)

### 1. Latar Belakang & Rumusan Masalah
Museum daerah dan lembaga pelestarian cagar budaya (seperti Museum Negeri Mulawarman di Kalimantan Timur) mengelola ratusan hingga ribuan artefak bersejarah yang mencakup senjata tradisional (*Mandau*, *Keris*, *Tombak*), keramik kuno (*Guci Dinasti Ming/Qing*, *Tempayan Martaban*), serta topeng upacara tradisional (*Topeng Hudoq*, *Topeng Panji*). Proses katalogisasi manual memakan waktu lama, rentan terhadap inkonsistensi penamaan, dan tidak memiliki mekanisme kriptografis untuk menjamin bahwa foto digital maupun catatan kuratorial di pangkalan data publik tidak dimanipulasi oleh pihak yang tidak berwenang.

### 2. Solusi Terpadu AI + Blockchain
**MulawarmanHeritage** mengintegrasikan dua pilar teknologi secara berurutan (*end-to-end*):
1. **Sisi Kecerdasan Buatan (AI):**
   - **Klasifikasi Visual Otomatis:** Menggunakan *Transfer Learning* **MobileNetV2** yang di-*fine-tune* pada dataset kurasi artefak museum (3 kelas utama, 198 citra terkurasi dengan pembagian *stratified* `train=137`, `val=30`, `test=33`) dan dibandingkan secara adil terhadap 2 *baseline* fitur klasik (**SVM RBF** dan **KNN** berbasis histogram warna HSV/RGB + tekstur GLCM).
   - **Pemandu Dialog Virtual Museum (RAG + LLM):** Sistem *Retrieval-Augmented Generation* hibrida berbasis *TF-IDF Cosine Similarity* di atas basis pengetahuan katalog kuratorial resmi, dilengkapi memori percakapan 5 giliran (*5-turn memory*), penolakan sopan di luar konteks (*out-of-context guard*), dan penolakan tindakan terlarang (*safety boundary*).
2. **Sisi Teknologi Blockchain (Web3 & IPFS):**
   - **Penyimpanan Off-Chain Content-Addressable (IPFS) & Sidik Jari SHA-256:** Berkas foto asli artefak dihitung nilai *hash* SHA-256 mentahnya (`bytes32`) dan diunggah bersama metadata standar ERC-721 ke IPFS (`ipfs://Qm...`).
   - **Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`):** Mengatur 3 peran logis (**Admin Museum**, **Kurator Terotorisasi**, **Pengunjung/Kolektor**), menolak duplikasi `artifactCode`, membekukan metadata pasca-*minting*, dan menyediakan riwayat pembaruan versi katalog (`publishNewCatalogVersion` dengan referensi `parentTokenId`).

### 3. Arsitektur Alur Data Lintas Komponen
```mermaid
flowchart LR
    A["Kurator Unggah Foto Artefak"] --> B["Backend AI (MobileNetV2)"]
    B --> C["Prediksi Kelas + Confidence + Top-3 Probabilitas"]
    C --> D["Verifikasi / Koreksi Manual Kurator (Human-in-the-Loop)"]
    D --> E["Layanan IPFS + Hash SHA-256 Mentah (bytes32)"]
    E --> F["Smart Contract ERC-721 (MulawarmanArtifactNFT.sol)"]
    F --> G["Galeri Publik Web3 & Audit Keaslian SHA-256 + Chatbot RAG"]
```

---

## Formulir B: Matriks Pemetaan RPS Mingguan (Minggu 1–16)

| Minggu | Topik RPS Kecerdasan Buatan (AI) | Topik RPS Teknologi Blockchain | Implementasi & Bukti pada Proyek MulawarmanHeritage |
| :--- | :--- | :--- | :--- |
| **1** | Pengantar AI, Taksonomi & Etika AI | Pengantar Desentralisasi & Kriptografi Dasar | Definisi masalah museum digital, pemisahan peran AI vs Blockchain di `01_Proposal_dan_Matriks/` |
| **2** | Akuisisi Data, Kurasi & Pra-pemrosesan Citra | Fungsi Hash Kriptografis (SHA-256 & Keccak-256) | Kurasi 198 citra museum (`02_Data_dan_Aset/curated_museum/`) + perhitungan SHA-256 berkas asli di `ipfs_service.py` |
| **3** | Pembagian Dataset (*Stratified Split*) & Pencegahan *Data Leakage* | Struktur Blok, Transaksi, dan *Merkle Tree* | Skrip `prepare_split_and_catalog.py` menghasilkan `manifest_split.json` (`train=137`, `val=30`, `test=33`) |
| **4** | Ekstraksi Fitur Klasik (Warna HSV/RGB & Tekstur GLCM) | Arsitektur Ethereum, EVM, Akun (EOA vs Contract) | Ekstraktor fitur 68-dimensi pada `train_and_evaluate.py` & konfigurasi EVM Hardhat (`hardhat.config.js`) |
| **5** | Pembelajaran Mesin Klasik (*Baseline* SVM & KNN) | Bahasa Pemrograman Solidity & Tipe Data State | Pelatihan & evaluasi *baseline* SVM (Akurasi 81,82%) & KNN (Akurasi 63,64%) pada `train_and_evaluate.py` |
| **6** | Jaringan Saraf Tiruan & *Convolutional Neural Networks* (CNN) | *Access Control*, *Modifiers*, dan *Custom Errors* | Arsitektur CNN & implementasi `onlyAdmin`, `onlyCurator`, serta 6 *custom errors* di `MulawarmanArtifactNFT.sol` |
| **7** | *Transfer Learning* & *Fine-Tuning* (MobileNetV2) | Standar Token ERC-721 (Non-Fungible Token) | Eksperimen terkontrol MobileNetV2 (*Frozen Backbone* vs *Fine-Tuned*) + kontrak warisan `ERC721URIStorage` |
| **8** | **UTS AI:** Evaluasi Metrik Klasifikasi & *Confusion Matrix* | **UTS Blockchain:** Desain & Kompilasi Kontrak Pintar | Laporan metrik lengkap (`ai_evaluation_report.json`) & ABI kontrak (`MulawarmanArtifactNFT.abi.json`) |
| **9** | Analisis Kegagalan Model (*Error Analysis*) & *Human-in-the-Loop* | Penyimpanan Terdesentralisasi (IPFS & CIDv0) | Pencatatan koreksi kurator (`was_corrected_by_human`) di bundel JSON IPFS (`ipfs_service.py`) |
| **10** | Pengantar NLP, *Information Retrieval* & *Embeddings* (TF-IDF) | Siklus Hidup Metadata NFT & Pembekuan (*Immutability*) | Mesin pencari pengetahuan katalog berbasis TF-IDF Cosine Similarity di `rag_guide.py` + `metadataFrozen` di kontrak |
| **11** | *Retrieval-Augmented Generation* (RAG) & *Prompt Engineering* | *Event Logging*, Pengindeksan, dan Pelacakan Riwayat Versi | Pemandu dialog virtual museum + fungsi `publishNewCatalogVersion` dengan jejak `parentTokenId` |
| **12** | Memori Percakapan Multi-Giliran & Batasan Keamanan (*Guardrails*) | Pengujian Unit Kontrak Pintar (*Hardhat Unit Testing*) | Memori 5 giliran + evaluasi 10 skenario dialog (`llm_dialogue_evaluation.json`) & 15 *unit test* Hardhat |
| **13** | Penyajian Model via REST API (FastAPI) | Analisis Biaya Gas (*Gas Profiling*) & *Code Coverage* | Server `main.py` (`/api/classify`, `/api/chat`, `/api/ipfs/pin`) & cakupan 100% *Statements/Lines* |
| **14** | Integrasi Frontend dengan Layanan AI | Integrasi Web3 Frontend (Ethers.js v6 & MetaMask) | Aplikasi React `03_Source/frontend/src/App.jsx` yang menghubungkan AI, IPFS, dan kontrak ERC-721 |
| **15** | Pengujian Terpadu Lintas Sistem (6 Skenario Wajib) | Audit Keaslian On-Chain vs Off-Chain | Skrip otomatis `05_Test_dan_Deployment/run_integration_scenarios.py` (6/6 skenario lulus) |
| **16** | **UAS Terpadu:** Sidang Demo End-to-End & Portofolio | **UAS Terpadu:** Verifikasi Bukti On-Chain & Laporan Akhir | Paket lengkap proyek `01` s/d `07`, `Indeks_Bukti.md`, dan panduan demo 15 menit |
