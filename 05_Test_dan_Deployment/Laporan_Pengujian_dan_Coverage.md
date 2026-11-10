# Laporan Pengujian Unit, Cakupan Kode (*Coverage*), Biaya Gas, dan 6 Skenario Lintas Mata Kuliah

Dokumen ini merangkum seluruh bukti pengujian kuantitatif untuk **MulawarmanHeritage (Tema P2)**.

---

## 1. Hasil 15 Unit Test Kontrak Pintar (`npx hardhat test`)
- **Berkas Pengujian:** [`03_Source/contracts/test/MulawarmanArtifactNFT.test.js`](../03_Source/contracts/test/MulawarmanArtifactNFT.test.js)
- **Status:** **15 / 15 Lulus (100% Passing)** *(Melebihi syarat minimum $\ge 12$ pengujian unit)*

| No | Kategori Uji | Nama Pengujian Unit (`MulawarmanArtifactNFT.test.js`) | Hasil |
| :---: | :--- | :--- | :---: |
| 1 | Peran & Otorisasi | Menginisialisasi nama, simbol, admin, dan kurator awal dengan benar saat *deployment* | PASS |
| 2 | Peran & Otorisasi | Mengizinkan Admin menambahkan dan mencabut otorisasi Kurator (`setCurator` & event `CuratorUpdated`) | PASS |
| 3 | Peran & Otorisasi | Menolak non-admin mengubah otorisasi Kurator (`OnlyAdmin`) dan menolak alamat nol (`EmptyField`) | PASS |
| 4 | Minting Koleksi | Mengizinkan Kurator menerbitkan NFT edisi pertama (`v1`) & mencatat event `ArtifactMinted` | PASS |
| 5 | Validasi Peran | Menolak *minting* oleh akun Pengunjung / non-kurator (`NotAuthorizedCurator`) dan menjaga state tetap bersih | PASS |
| 6 | Validasi Alamat | Menolak *minting* ke alamat penerima nol (`ERC721InvalidReceiver`) | PASS |
| 7 | Validasi Input | Menolak *minting* jika `artifactCode`, `category`, `metadataURI`, atau `contentHash` kosong (`EmptyField`) | PASS |
| 8 | Pencegahan Duplikasi | Menolak *minting* edisi perdana dengan `artifactCode` yang sudah terdaftar (`DuplicateArtifactCode`) | PASS |
| 9 | Pembacaan Data | Mengembalikan `tokenURI` dan struct `ArtifactRecord` (`getArtifact`) sesuai spesifikasi | PASS |
| 10 | Pembaruan Versi | Mengizinkan Kurator menerbitkan versi katalog baru (`v2`) yang merujuk `parentTokenId` (`CatalogVersionPublished`) | PASS |
| 11 | Pembaruan Versi | Menolak pembaruan versi jika `parentTokenId` tidak ada (`ArtifactDoesNotExist`), versi usang (`InvalidParentVersion`), atau non-kurator | PASS |
| 12 | Transfer Kolektor | Mengizinkan pemilik sah mentransfer kepemilikan NFT (`transferFrom`) sambil mempertahankan catatan kuratorial | PASS |
| 13 | Keamanan Transfer | Menolak transfer token oleh pihak tanpa izin (`ERC721InsufficientApproval`) | PASS |
| 14 | Validasi Transfer | Menolak transfer ke alamat penerima nol (`ERC721InvalidReceiver`) | PASS |
| 15 | Approval & Hash | Mengizinkan operator yang disetujui (`approve`) mentransfer token serta memverifikasi `verifyArtifactHash` | PASS |

---

## 2. Cakupan Kode Kontrak Pintar (`npx hardhat coverage`)
Hasil eksekusi `solidity-coverage` pada [`MulawarmanArtifactNFT.sol`](../03_Source/contracts/contracts/MulawarmanArtifactNFT.sol):

| File | % Statements | % Branch | % Functions | % Lines | Syarat Minimum Panduan |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`MulawarmanArtifactNFT.sol`** | **100,00%** | **92,50%** | **100,00%** | **100,00%** | $> 80\%$ Statements/Lines |

---

## 3. Laporan Deployment & Analisis Biaya Gas (`05_Test_dan_Deployment/blockchain_deployment_and_gas.json`)
Data tercatat otomatis oleh skrip [`03_Source/contracts/scripts/deploy.js`](../03_Source/contracts/scripts/deploy.js) dan tersimpan di [`blockchain_deployment_and_gas.json`](../05_Test_dan_Deployment/blockchain_deployment_and_gas.json):

- **Jaringan:** Hardhat Local EVM (`chainId: 31337`, Solidity `0.8.24`, `evmVersion: cancun`)
- **Alamat Kontrak Ter-deploy:** `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- **Akun Admin:** `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- **Akun Kurator Terotorisasi:** `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
- **Rincian Penggunaan Gas On-Chain:**
  - *Deployment* Kontrak `MulawarmanArtifactNFT`: **2.075.348 gas**
  - `setCurator` (Otorisasi Kurator Resmi): **46.669 gas**
  - `mintArtifactEdition` (Edisi 1 — `MND-001` Mandau Pusaka): **442.644 gas**
  - `mintArtifactEdition` (Edisi 2 — `KRM-001` Guci Dinasti Ming): **425.544 gas**
  - `mintArtifactEdition` (Edisi 3 — `TPG-001` Topeng Hudoq): **408.432 gas**
  - `publishNewCatalogVersion` (Revisi `v2` untuk `MND-001` dengan `parentTokenId = 1`): **394.682 gas**
  - `transferFrom` (Transfer kepemilikan Token #1 ke Kolektor): **59.830 gas**

---

## 4. Hasil 6 Skenario Pengujian Terpadu Lintas Mata Kuliah (Halaman 22 Panduan)
Dieksekusi secara otomatis melalui [`05_Test_dan_Deployment/run_integration_scenarios.py`](../05_Test_dan_Deployment/run_integration_scenarios.py) dengan bukti keluaran di [`integration_6_scenarios_report.json`](../05_Test_dan_Deployment/integration_6_scenarios_report.json):

| Skenario | Deskripsi Pengujian Lintas Komponen | Perilaku yang Diharapkan | Status Aktual |
| :---: | :--- | :--- | :---: |
| **1** | **Alur Sukses Penuh** (Unggah Citra Uji $\rightarrow$ Inferensi CNN & SVM $\rightarrow$ Pinning IPFS & SHA-256 $\rightarrow$ Payload Siap Mint) | Klasifikasi tepat (`senjata_tradisional`, *confidence* $1,0$), `content_hash` SHA-256 cocok, `token_uri` IPFS valid | **LULUS (PASS)** |
| **2** | **Input Rusak / Format Salah di Sisi AI** (Mengunggah *byte* non-gambar ke `/api/predict`) | Ditolak pada tahap pra-pemrosesan (`HTTP 400 Bad Request`) dan tidak diteruskan ke IPFS/Blockchain | **LULUS (PASS)** |
| **3** | **Layanan AI Gagal / Timeout** (Simulasi gangguan model inferensi) | Mengembalikan `HTTP 503 Service Unavailable` dengan pesan jelas dan memblokir proses penerbitan | **LULUS (PASS)** |
| **4** | **Prediksi AI Ambigu/OOD & Koreksi Manual Kurator (*Human-in-the-Loop*)** | Sistem memberi peringatan `warning_low_confidence`; kurator mengaktifkan koreksi manual dan metadata IPFS menyimpan prediksi awal AI sekaligus kategori koreksi kurator (`was_corrected_by_curator: true`) | **LULUS (PASS)** |
| **5** | **Transaksi Blockchain Ditolak** (Akun non-kurator / duplikasi `artifactCode` / field kosong) | Kontrak pintar me-*revert* transaksi dengan *custom error* (`NotAuthorizedCurator`, `DuplicateArtifactCode`, `EmptyField`) | **LULUS (PASS)** |
| **6** | **File Off-Chain Hilang atau Dimodifikasi** (Verifikasi integritas CID & SHA-256) | File asli terverifikasi valid (`integrity_valid: true`), sedangkan file yang dimodifikasi 1 *byte* atau di-*unpin* terdeteksi palsu/hilang (`integrity_valid: false`) | **LULUS (PASS)** |
