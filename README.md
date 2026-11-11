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
4. **Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`) & Antarmuka Web3:**
   - Mengatur 3 peran logis (**Admin Museum**, **Kurator Terotorisasi**, **Pengunjung & Kolektor**).
   - Pengunjung menghubungkan dompet Web3 pribadi (MetaMask), memiliki ruang koleksi mandiri (`myEditions`), dapat mengklaim sertifikat edisi artefak, serta mentransfer token ke dompet lain (`transferFrom`).
   - Tersedia opsi **Pengunjung Tamu (*Guest Mode*)** tanpa dompet dan **Mode Sandbox Evaluator** dengan akun lokal bawaan.
   - Lulus **15/15 pengujian unit Hardhat** dengan cakupan kode **100% Statements & 100% Lines**, serta **6/6 skenario integrasi lintas mata kuliah**.

---

## Tim Pengembang (Kelompok Tema P2)

1. **Muhammad Akbar** — *Lead AI (Machine Learning, Deep Learning, & RAG)*
2. **Muhammad Arifin** — *Lead Blockchain (Smart Contract ERC-721, Kriptografi & IPFS)*
3. **Nugrah Wihcasobo** — *Lead Integrasi & Pengujian (FastAPI, Web3 Frontend, & 6 Skenario Integrasi)*
4. **Amdy Nurdianyah** — *Lead Dokumentasi, Data, & UX (Kurasi Dataset, Usability Testing, & Laporan)*

---

## Struktur Direktori Paket Pengumpulan (Sesuai Panduan Halaman 25)

```text
mulawarman-heritage/
├── README.md                                      # Dokumentasi utama & panduan eksekusi sistem
├── Indeks_Bukti.md                                # Checklist & peta rujukan cepat seluruh bukti
├── Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf     # Dokumen acuan resmi proyek terpadu
├── 01_Proposal_dan_Matriks/
│   ├── Proposal_dan_Matriks_RPS_P2.md             # Naskah Proposal & Matriks RPS Minggu 1-16
│   ├── Proposal_Proyek_Terpadu_MulawarmanHeritage.docx # Berkas Proposal Resmi Editable
│   ├── Proposal_Proyek_Terpadu_MulawarmanHeritage.pdf  # Berkas Proposal Resmi Cetak (PDF)
│   └── generate_proposal_docx_pdf.py              # Skrip kompilasi otomatis Proposal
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
│   │   ├── train_and_evaluate.py                  # Pelatihan & evaluasi MobileNetV2 vs SVM vs KNN
│   │   ├── rag_guide.py                           # Mesin RAG TF-IDF + memori 5 giliran + 10 skenario
│   │   ├── ipfs_service.py                        # Layanan IPFS Hibrida (CIDv0 + SHA-256)
│   │   ├── test_backend_api.py                    # 8 Unit test backend (pytest)
│   │   └── models/                                # Checkpoint model (.pth & .joblib)
│   ├── contracts/                                 # Proyek Hardhat (Solidity 0.8.24, OpenZeppelin 5.x)
│   │   ├── contracts/MulawarmanArtifactNFT.sol    # Kontrak pintar ERC-721 Museum Digital P2
│   │   ├── test/MulawarmanArtifactNFT.test.js     # 15 pengujian unit komprehensif
│   │   └── scripts/deploy.js                      # Skrip deployment & pencatatan biaya gas otomatis
│   └── frontend/                                  # DApp Web3 React + Vite + Tailwind + Ethers.js v6
│       ├── src/pages/LoginPortal.jsx              # Portal login terpusat (MetaMask + Tamu + Sandbox)
│       ├── src/pages/VisitorWorkspace.jsx         # Galeri, Koleksi Mandiri, Transfer & Chatbot RAG
│       ├── src/pages/CuratorWorkspace.jsx         # Studio Kurasi 3-Langkah & Revisi Versi Katalog
│       └── src/pages/AdminWorkspace.jsx           # Tata kelola peran, matriks konfusi & Lab Evaluator
├── 04_Portofolio_AI_dan_Blockchain/
│   ├── AI/Portofolio_ML_dan_DL_Mulawarman.md      # Portofolio eksperimen machine learning & deep learning
│   ├── Blockchain/Portofolio_Kriptografi_dan_SmartContract.md # Portofolio kriptografi, smart contract & gas
│   └── Ringkasan_Portofolio_AI_dan_BC.md          # Ringkasan terpadu portofolio AI dan Blockchain
├── 05_Test_dan_Deployment/
│   ├── ai_evaluation_report.json                  # Metrik lengkap MobileNetV2 vs SVM vs KNN (N=33)
│   ├── llm_dialogue_evaluation.json               # Hasil evaluasi 10 skenario Pemandu Dialog RAG (10/10 lulus)
│   ├── blockchain_deployment_and_gas.json         # Bukti alamat kontrak, tx hash, dan rincian gas
│   ├── MulawarmanArtifactNFT.abi.json             # ABI kontrak pintar hasil kompilasi
│   ├── integration_6_scenarios_report.json        # Bukti kelulusan 6 skenario wajib lintas mata kuliah
│   ├── run_integration_scenarios.py               # Skrip penguji otomatis 6 skenario lintas mata kuliah
│   ├── Laporan_Pengujian_dan_Coverage.md          # Laporan 15 unit test, coverage (100%), gas & Playwright
│   └── Laporan_Usability_3_Pengguna.md            # Hasil pengujian kebergunaan (3 pengguna, 94,1/100)
├── 06_Laporan_dan_Demo/
│   ├── Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.docx # Laporan Akhir Resmi Editable (Word)
│   ├── Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.pdf  # Laporan Akhir Resmi Cetak (PDF, 21 Hal)
│   ├── Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.md   # Naskah Laporan Akhir (Markdown)
│   ├── Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.html # Versi Web Laporan Akhir
│   ├── Slide_Presentasi_10_Halaman.md             # Naskah Slide Presentasi (10 Halaman) & Video Outline
│   ├── Slide_Presentasi_10_Halaman.html           # Slide Presentasi Interaktif HTML
│   ├── Draft_Laporan_dan_Panduan_Demo_15_Menit.md # Panduan skenario demo sidang 15 menit & tautan video
│   └── generate_laporan_docx_pdf.py              # Skrip kompilasi otomatis Laporan DOCX & PDF
└── 07_Kontribusi/
    └── Log_Kontribusi_dan_Deklarasi_AI.md         # Form 14C log per anggota, log pengujian & deklarasi AI
```

---

## Panduan Pengujian & Menjalankan Sistem

### 1. Menjalankan Suite Pengujian Otomatis

Seluruh pengujian telah terverifikasi 100% lulus pada mesin lokal:

```powershell
# A. Pengujian Unit Smart Contract & Coverage (15/15 Lulus, 100% Statements & Lines)
cd "03_Source/contracts"
npx hardhat test
npx hardhat coverage

# B. Pengujian Unit Backend FastAPI & AI (8/8 Lulus)
cd "../../03_Source/backend"
pytest -v

# C. Pengujian 6 Skenario Integrasi Wajib Lintas Mata Kuliah (6/6 Lulus)
cd "../.."
python "05_Test_dan_Deployment/run_integration_scenarios.py"

# D. Verifikasi Build Frontend Produksi (0 Error)
cd "03_Source/frontend"
npm run build
```

---

### 2. Menjalankan DApp Secara Interaktif (3 Layanan)

#### Layanan 1 — Node Hardhat Lokal (Terminal 1)
```powershell
cd "03_Source/contracts"
npx hardhat node
```
*Node berjalan di `http://127.0.0.1:8545` dengan Chain ID 31337.*

#### Layanan 2 — Backend AI, RAG & Gateway IPFS (Terminal 2)
```powershell
cd "03_Source/backend"
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```
*Dokumentasi Swagger UI interaktif: `http://127.0.0.1:8000/docs`.*

#### Layanan 3 — Frontend Web3 React DApp (Terminal 3)
```powershell
cd "03_Source/frontend"
npm run dev
```
*Buka peramban di **`http://localhost:5173`**.*

---

## Akun Latihan & Peran untuk Evaluator

Aplikasi mendukung koneksi langsung dompet **MetaMask** serta menyediakan opsi **Mode Uji Coba Evaluator (Hardhat Sandbox)** pada portal login:

| Peran | Alamat Akun Latihan Hardhat | Kewenangan & Fitur yang Dapat Didemokan |
| :--- | :--- | :--- |
| **Kurator Resmi Museum** | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | Mengunggah foto artefak, klasifikasi AI (MobileNetV2 + SVM), koreksi manual kurator (*Human-in-the-Loop*), pinning IPFS, minting NFT ERC-721, dan merilis versi katalog baru (`v1 -> v2`). |
| **Admin Museum** | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | Pemilik kontrak (*contract owner*), otorisasi kurator (`setCurator`), pemantauan metrik Confusion Matrix 3x3, dan eksekusi Lab Evaluator untuk 6 skenario integrasi. |
| **Pengunjung & Kolektor** | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` | Menjelajahi galeri artefak, berdialog dengan AI Museum Docent (RAG), melihat sertifikat edisi pribadi (*Koleksi Saya*), mengklaim edisi koleksi, serta mentransfer token ke dompet lain (`transferFrom`). |
| **Pengunjung Tamu (*Guest*)** | *Tanpa Dompet* | Eksplorasi galeri publik dan berdialog dengan AI pemandu museum tanpa memerlukan ekstensi dompet Web3. |
