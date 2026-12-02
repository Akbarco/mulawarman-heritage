# Laporan Pengujian Unit, Cakupan Kode (*Coverage*), Biaya Gas, dan Pengujian Terpadu

Dokumen ini merangkum seluruh bukti pengujian kuantitatif dan kualitatif untuk **MulawarmanHeritage (Tema P2: Museum Digital Terpadu)** sesuai ketentuan Bagian 9 (*Pengujian dan Validitas Hasil*, Halaman 22–24) dan Bagian 11 (*Paket Pengumpulan Tunggal*, Halaman 25) pada [`Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf`](../Panduan_Proyek_Terpadu_AI_Blockchain_2.pdf).

---

## 1. Hasil 15 Unit Test Kontrak Pintar (`npx hardhat test`)

- **Berkas Pengujian:** [`03_Source/contracts/test/MulawarmanArtifactNFT.test.js`](../03_Source/contracts/test/MulawarmanArtifactNFT.test.js)
- **Status:** **15 / 15 Lulus (100% Passing)** *(Melebihi syarat minimum $\ge 12$ automated tests pada Halaman 23 Panduan)*

| No | Kategori Pengujian | Nama Unit Test | Keterangan & Assertions | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Inisialisasi & Hak Akses | Menginisialisasi nama, simbol, admin, dan kurator awal dengan benar | `name() == "Mulawarman Artifact NFT"`, `symbol() == "MULAWARMAN"`, admin & kurator valid | **PASS** |
| 2 | Otorisasi Kurator | Admin mengangkat dan mencabut otorisasi Kurator (`setCurator`) | Memancarkan event `CuratorStatusUpdated`, status boolean kurator terbarui on-chain | **PASS** |
| 3 | Pengujian Negatif Akses | Menolak non-admin mengatur kurator & menolak alamat kurator nol | Revert dengan custom error `OnlyAdmin()` dan `ZeroAddress()` | **PASS** |
| 4 | Penerbitan Sah (Minting) | Kurator resmi menerbitkan edisi perdana (`mintArtifactEdition`) | Saldo kurator bertambah, pemilik token tercatat, event `ArtifactEditionMinted` terpancar | **PASS** |
| 5 | Pengujian Negatif Role | Menolak penerbitan oleh pengguna biasa / akun non-kurator | Revert dengan custom error `NotAuthorizedCurator`, state kontrak tidak berubah | **PASS** |
| 6 | Validasi Alamat Penerima | Menolak penerbitan ke alamat penerima nol (`address(0)`) | Revert dengan custom error `ZeroAddress()` | **PASS** |
| 7 | Validasi Parameter Input | Menolak penerbitan apabila parameter string atau hash kosong | Revert dengan custom error `EmptyField(fieldName)` | **PASS** |
| 8 | Anti-Duplikasi Tema P2 | Menolak penerbitan edisi perdana dengan `artifactCode` ganda | Revert dengan custom error `DuplicateArtifactCode(artifactCode)` | **PASS** |
| 9 | Verifikasi Metadata | Pembacaan `tokenURI` dan struct `ArtifactEdition` sesuai spesifikasi | `tokenURI(tokenId)` mengembalikan URI IPFS valid; menolak query token tak terdaftar | **PASS** |
| 10 | Silsilah Versi Tema P2 | Penerbitan versi katalog baru (`publishNewCatalogVersion`) merujuk versi asal | Token baru terbit dengan `version = parent.version + 1` & `parentTokenId` terkait; URI lama beku | **PASS** |
| 11 | Negatif Revisi Versi | Menolak versi baru jika `parentTokenId` tidak ada atau non-kurator | Revert dengan `ArtifactDoesNotExist` atau `NotAuthorizedCurator` | **PASS** |
| 12 | Transfer Standar ERC-721 | Pemilik sah mentransfer token ke alamat lain (`transferFrom`) | `ownerOf(tokenId)` berpindah, `balanceOf` pengirim & penerima terbarui akurat | **PASS** |
| 13 | Keamanan Transfer | Menolak transfer token oleh pihak tanpa hak / tanpa izin | Revert dengan `ERC721InsufficientApproval` | **PASS** |
| 14 | Validasi Transfer Alamat | Menolak transfer token ke alamat nol (`address(0)`) | Revert dengan `ERC721InvalidReceiver` | **PASS** |
| 15 | Approval & Operator | Operator yang diberi izin (`approve`) dapat mentransfer token | Transfer oleh pihak ketiga yang terotorisasi berhasil sesuai standar ERC-721 | **PASS** |

---

## 2. Cakupan Kode Kontrak Pintar (`npx hardhat coverage`)

Pengujian cakupan kode dieksekusi menggunakan pustaka resmi `solidity-coverage`:

| Berkas Kontrak | % Statements | % Branch | % Functions | % Lines | Syarat Minimum Panduan | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`contracts/MulawarmanArtifactNFT.sol`** | **100,00%** | **92,86%** | **100,00%** | **100,00%** | $> 80\%$ Statements & Lines | **MEMENUHI SYARAT (EXCELLENT)** |
| **Total Seluruh Kode Buatan Kelompok** | **100,00%** | **92,86%** | **100,00%** | **100,00%** | $> 80\%$ Statements & Lines | **MEMENUHI SYARAT (EXCELLENT)** |

*(Catatan: 100% Statements, Functions, dan Lines tercakup penuh tanpa satupun baris yang terlewat).*

---

## 3. Profil Konsumsi Biaya Gas Aktual (`blockchain_deployment_and_gas.json`)

Tercatat pada jaringan EVM lokal Hardhat (`chainId: 31337`, Solidity `0.8.24`, `evmVersion: cancun`):

| Operasi Kontrak Pintar | Akun Pemanggil | Konsumsi Gas Aktual (*gasUsed*) | Keterangan & Konteks Eksekusi |
| :--- | :--- | :---: | :--- |
| **Deployment Kontrak `MulawarmanArtifactNFT`** | Admin (`0xf39F...2266`) | **2.075.348 gas** | Inisialisasi ERC-721, registrasi peran admin & kurator default |
| **Otorisasi Kurator (`setCurator`)** | Admin (`0xf39F...2266`) | **46.669 gas** | Penulisan mapping status otorisasi kurator baru |
| **Minting Edisi 1 (`MND-001` Mandau Pusaka)** | Kurator (`0x7099...79C8`) | **442.644 gas** | *Cold storage write* untuk mapping kode artefak perdana |
| **Minting Edisi 2 (`KRM-001` Guci Dinasti Ming)** | Kurator (`0x7099...79C8`) | **425.544 gas** | *Warm storage write* & penambahan counter token |
| **Minting Edisi 3 (`TPG-001` Topeng Hudoq)** | Kurator (`0x7099...79C8`) | **408.432 gas** | Penambahan edisi baru ke katalog museum |
| **Penerbitan Revisi Katalog (`v2` Token #4)** | Kurator (`0x7099...79C8`) | **394.682 gas** | Perekaman silsilah `parentTokenId = 1` tanpa mengubah token #1 |
| **Transfer Token ERC-721 (`transferFrom`)** | Kolektor (`0x3C44...93BC`) | **59.830 gas** | Perpindahan kepemilikan NFT ke dompet pengguna lain |

---

## 4. Hasil 8 Unit Test Backend FastAPI (`pytest`)

- **Berkas Pengujian:** [`03_Source/backend/test_backend_api.py`](../03_Source/backend/test_backend_api.py)
- **Status:** **8 / 8 Lulus (100% Passing)**

| No | Nama Pengujian Backend | Endpoint yang Diuji | Hasil Aktual |
| :---: | :--- | :--- | :---: |
| 1 | `test_01_health_endpoint` | `GET /api/health` | Status 200, model termuat, IPFS aktif |
| 2 | `test_02_catalog_and_sample_image_security` | `GET /api/catalog` & `/api/sample-image` | Pembacaan basis data katalog aman dari eksploitasi path traversal |
| 3 | `test_03_predict_reject_corrupt_file` | `POST /api/predict` | File rusak/non-citra ditolak HTTP 400 sebelum diproses model |
| 4 | `test_04_predict_service_failure_503` | `POST /api/predict` | Simulasi kegagalan model menghasilkan HTTP 503 dengan pesan aman |
| 5 | `test_05_rag_factual_and_out_of_domain` | `POST /api/chat` | Menjawab fakta sejarah museum dan menolak topik di luar domain |
| 6 | `test_06_ipfs_verify_tamper_detection` | `POST /api/ipfs/verify` | Berkas asli valid, perubahan 1-byte terdeteksi sebagai pemalsuan |
| 7 | `test_07_predict_ood_non_museum_graphic_flagged` | `POST /api/predict` | Citra sintetis / non-museum ditandai peringatan keyakinan rendah (<65%) |
| 8 | `test_08_pin_blocks_low_confidence_without_override` | `POST /api/ipfs/pin` | Memblokir pinning berkas ambigu jika kurator belum mengaktifkan override |

---

## 5. Hasil 6 Skenario Pengujian Lintas Mata Kuliah (Halaman 22 Panduan)

Dijalankan secara otomatis melalui skrip [`05_Test_dan_Deployment/run_integration_scenarios.py`](run_integration_scenarios.py) dan tersimpan di [`integration_6_scenarios_report.json`](integration_6_scenarios_report.json):

| Skenario | Nama & Skenario Pengujian | Hasil Pengujian | Status |
| :---: | :--- | :--- | :---: |
| **Skenario 1** | **Alur Sukses Penuh (End-to-End)**: Unggah citra uji valid $\rightarrow$ inferensi CNN & SVM $\rightarrow$ peninjauan kurator $\rightarrow$ pinning IPFS (media, inferensi, metadata) $\rightarrow$ minting NFT on-chain. | Citra terklasifikasi akurat (`senjata_tradisional`, 100%), hash SHA-256 cocok, token tercatat on-chain. | **LULUS (PASS)** |
| **Skenario 2** | **Berkas Input Rusak / Format Salah**: Mengunggah berkas biner korup ke endpoint inferensi. | Ditolak pada tahap pra-pemrosesan (HTTP 400 Bad Request), proses pinning dan blockchain dicegah. | **LULUS (PASS)** |
| **Skenario 3** | **Layanan AI Gagal / Timeout**: Simulasi kegagalan modul deep learning saat kurator mengunggah data. | Mengembalikan HTTP 503 Service Unavailable, antarmuka frontend memblokir pengiriman transaksi kosong. | **LULUS (PASS)** |
| **Skenario 4** | **Prediksi AI Ambigu & Koreksi Kurator**: Citra di luar katalog museum memicu peringatan keyakinan rendah (*Confidence Gate*). | Sistem mewajibkan kurator mengaktifkan koreksi manual (*Human-in-the-Loop*), dan metadata IPFS mencatat flag `was_corrected_by_curator: true`. | **LULUS (PASS)** |
| **Skenario 5** | **Transaksi Ditolak / Akses Tidak Sah**: Pengguna biasa mencoba memanggil fungsi `mintArtifactEdition`. | Smart contract langsung me-*revert* transaksi dengan *custom error* `NotAuthorizedCurator`, state blockchain tetap bersih. | **LULUS (PASS)** |
| **Skenario 6** | **Media IPFS Dimanipulasi / File Hilang**: Simulasi manipulasi berkas fisik 1-byte pada penyimpanan off-chain. | Modul audit integritas mendeteksi ketidakcocokan *hash* SHA-256 terhadap `contentHash` on-chain dan membunyikan alarm manipulasi. | **LULUS (PASS)** |

---

## 6. Hasil Pengujian Antarmuka UI End-to-End (Playwright)

Pengujian simulasi peramban peramban Edge/Chromium secara otomatis:
1. **TEST 1 (Portal Login)**: Halaman portal login termuat sempurna dengan desain terpusat, clean, dan ambient glow. (**LULUS**)
2. **TEST 2 (Akses Pengunjung Tamu)**: Pengguna dapat menjelajahi galeri koleksi dan berdialog dengan AI Docent dalam mode tamu tanpa dompet. (**LULUS**)
3. **TEST 3 (Akses Kurator Resmi)**: Kurator resmi dapat membuka Studio Kurasi 3-Langkah dan meninjau hasil klasifikasi. (**LULUS**)
4. **TEST 4 (Akses Admin Museum)**: Admin dapat membuka panel tata kelola dan memantau status kontrak on-chain. (**LULUS**)
5. **TEST 5 (Lab Evaluator Terpusat)**: Tab Lab Evaluator di Admin Workspace dapat diakses untuk memicu ke-6 skenario pengujian dengan 1 klik. (**LULUS**)
