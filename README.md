# MulawarmanHeritage — Museum Digital Terpadu (Tema P2)

**Katalogisasi Berbantuan AI (MobileNetV2), Pemandu Dialog Virtual (RAG + Memori 5 Giliran), Penyimpanan Hibrida IPFS, dan Sertifikasi Keaslian Koleksi Berbasis NFT ERC-721**  
*Proyek Terpadu Mata Kuliah Kecerdasan Buatan & Teknologi Blockchain — D4 Teknik Informatika Multimedia, Politeknik Negeri Samarinda*

---

## Ringkasan Proyek

**MulawarmanHeritage** adalah sistem museum digital terpadu (*end-to-end*) yang dirancang khusus mengikuti spesifikasi **Tema P2** pada dokumen [`Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf`](Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf). Sistem ini menyelesaikan masalah lambatnya katalogisasi manual dan rentannya manipulasi data koleksi budaya melalui gabungan 4 komponen utama:

1. **Klasifikasi Visual Artefak Museum (AI Vision):**
   - Mengklasifikasikan foto artefak ke dalam 3 kategori koleksi: **`senjata_tradisional`** (*Mandau, Keris, Tombak*), **`keramik_kuno`** (*Guci Dinasti Ming/Qing, Tempayan Martaban*), dan **`topeng_tradisional`** (*Topeng Hudoq Dayak, Topeng Panji Kutai*).
   - Model utama menggunakan **CNN Transfer Learning (MobileNetV2)** dengan eksperimen terkontrol (*Frozen Backbone* vs *Fine-Tuned*) dan dibandingkan pada *split* uji yang sama persis (`N = 33`) terhadap 2 pembanding klasik (**SVM RBF** dan **KNN** berbasis fitur warna HSV/RGB + tekstur GLCM).
2. **Pemandu Dialog Virtual Museum (RAG + LLM Hibrida):**
   - Menjawab pertanyaan pengunjung berdasarkan basis pengetahuan kuratorial terverifikasi ([`catalog_facts.json`](02_Data_dan_Aset/catalog_facts.json)) dan daftar NFT yang telah di-*mint*, dilengkapi **memori percakapan 5 giliran**, sitasi sumber, serta *guardrail* penolakan topik di luar konteks dan penolakan tindakan terlarang (lulus **10/10 skenario evaluasi dialog**).
3. **Penyimpanan Hibrida IPFS & Sidik Jari SHA-256:**
   - Setiap artefak yang telah diverifikasi kurator (*Human-in-the-Loop*) dibekukan ke IPFS menjadi 3 objek terpisah: berkas foto asli (`media_cid`), laporan inferensi AI (`inference_cid`), dan metadata standar ERC-721 (`metadata_cid` / `tokenURI`), disertai perhitungan *hash* mentah **SHA-256 (`bytes32`)** untuk deteksi manipulasi berkas *off-chain*.
4. **Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`):**
   - Mengatur 3 peran logis (**Admin Museum**, **Kurator Terotorisasi**, **Pengunjung/Kolektor**), menolak duplikasi `artifactCode`, membekukan metadata pasca-*minting*, dan menyediakan penerbitan versi katalog baru (`publishNewCatalogVersion` dengan referensi `parentTokenId`).
   - Lulus **15/15 pengujian unit Hardhat** dengan cakupan kode **100% Statements & 100% Lines**.

---

## Tim Pengembang (Kelompok Tema P2)

1. **Muhammad Akbar** — *Lead AI (Machine Learning, Deep Learning, & RAG)*
2. **Muhammad Arifin** — *Lead Blockchain (Smart Contract ERC-721, Kriptografi & IPFS)*
3. **Nugrah Wihcasobo** — *Lead Integrasi & Pengujian (FastAPI, Web3 Frontend, & 6 Skenario Integrasi)*
4. **Amdy Nurdianyah** — *Lead Dokumentasi, Data, & UX (Kurasi Dataset, Usability Testing, & Laporan)*

---

## Struktur Direktori Paket Pengumpulan (Sesuai Panduan Halaman 26)

```text
mulawarman-heritage/
├── README.md                                      # Dokumentasi utama & panduan instalasi/eksekusi
├── Indeks_Bukti.md                                # Peta rujukan cepat seluruh bukti kuantitatif & kualitatif
├── 01_Proposal_dan_Matriks/
│   └── Proposal_dan_Matriks_RPS_P2.md             # Formulir A (Proposal) & Formulir B (Matriks RPS Minggu 1-16)
├── 02_Data_dan_Aset/
│   ├── curated_museum/                            # 198 citra koleksi museum terkurasi (3 kelas)
│   ├── raw/                                       # Dataset awal (dipertahankan utuh)
│   ├── splits/                                    # Stratified split: train (137), val (30), test (33)
│   ├── manifest_split.json                        # Manifest pembagian dataset beserta SHA-256 tiap berkas
│   ├── catalog_facts.json                         # Basis pengetahuan kuratorial untuk RAG & draf metadata
│   └── prepare_split_and_catalog.py               # Skrip pembuat split & katalog secara deterministik
├── 03_Source/
│   ├── backend/                                   # Server FastAPI (Port 8000): MobileNetV2, SVM, RAG, IPFS
│   │   ├── main.py                                # Endpoint REST API & Gateway IPFS lokal
│   │   ├── train_and_evaluate.py                  # Skrip pelatihan & evaluasi MobileNetV2 vs SVM vs KNN
│   │   ├── rag_guide.py                           # Mesin RAG TF-IDF + memori 5 giliran + evaluasi 10 skenario
│   │   ├── ipfs_service.py                        # Layanan IPFS Hibrida (CIDv0 + SHA-256 terpisah)
│   │   └── models/                                # Checkpoint mobilenetv2_mulawarman.pth & baseline_svm.joblib
│   ├── contracts/                                 # Proyek Hardhat (Solidity 0.8.24, OpenZeppelin 5.x)
│   │   ├── contracts/MulawarmanArtifactNFT.sol    # Kontrak pintar ERC-721 Museum Digital P2
│   │   ├── test/MulawarmanArtifactNFT.test.js     # 15 pengujian unit komprehensif
│   │   └── scripts/deploy.js                      # Skrip deployment & pencatatan biaya gas otomatis
│   └── frontend/                                  # Aplikasi Web3 React + Vite + Tailwind + Ethers.js v6
├── 04_Portofolio_AI_dan_Blockchain/
│   └── Ringkasan_Portofolio_AI_dan_BC.md          # Analisis hasil eksperimen AI, error analysis & desain BC
├── 05_Test_dan_Deployment/
│   ├── ai_evaluation_report.json                  # Metrik lengkap MobileNetV2 vs SVM vs KNN pada test split (N=33)
│   ├── llm_dialogue_evaluation.json               # Hasil evaluasi 10 skenario Pemandu Dialog RAG (10/10 lulus)
│   ├── blockchain_deployment_and_gas.json         # Bukti alamat kontrak, tx hash, dan rincian gas
│   ├── MulawarmanArtifactNFT.abi.json             # ABI kontrak pintar hasil kompilasi
│   ├── integration_6_scenarios_report.json        # Bukti kelulusan 6 skenario wajib lintas mata kuliah
│   ├── run_integration_scenarios.py               # Skrip penguji otomatis 6 skenario lintas mata kuliah
│   └── Laporan_Pengujian_dan_Coverage.md          # Ringkasan tabel unit test, coverage (100%), & gas
├── 06_Laporan_dan_Demo/
│   └── Draft_Laporan_dan_Panduan_Demo_15_Menit.md # Laporan akhir & skenario demo sidang 15 menit
└── 07_Kontribusi/
    └── Log_Kontribusi_dan_Deklarasi_AI.md         # Log kontribusi & deklarasi penggunaan AI generatif
```

---

## Cara Menjalankan Sistem Secara Lengkap

### 1. Menjalankan Backend AI, RAG & Gateway IPFS (Terminal 1)
```powershell
cd "03_Source/backend"
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```
*Dokumentasi interaktif Swagger UI dapat diakses di `http://127.0.0.1:8000/docs`.*

### 2. Menjalankan Node Blockchain Lokal & Unit Test Kontrak Pintar (Terminal 2)
```powershell
cd "03_Source/contracts"
npx hardhat test
npx hardhat coverage
# Untuk menjalankan node lokal di port 8545:
npx hardhat node
```
*(Catatan: Aplikasi frontend juga dilengkapi **Simulator On-Chain Terintegrasi** yang langsung terhubung dengan data deployment kontrak sehingga seluruh alur minting, revisi versi `v2`, dan simulasi penolakan akses non-kurator dapat langsung didemokan bahkan sebelum MetaMask dihubungkan).*

### 3. Menjalankan Aplikasi Web3 Frontend (Terminal 3)
```powershell
cd "03_Source/frontend"
npm run dev
```
Buka peramban di **`http://localhost:5173`**.

### 4. Menjalankan Ulang Verifikasi Otomatis 6 Skenario Lintas Mata Kuliah
```powershell
python "05_Test_dan_Deployment/run_integration_scenarios.py"
```
