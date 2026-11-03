# Laporan Pengujian Unit, Cakupan Kode (*Coverage*), Biaya Gas, dan 6 Skenario Lintas Mata Kuliah

Dokumen ini merangkum seluruh bukti pengujian kuantitatif untuk **MulawarmanHeritage (Tema P2)**.

---

## 1. Hasil 15 Unit Test Kontrak Pintar (`npx hardhat test`)
- **Berkas Pengujian:** [`03_Source/contracts/test/MulawarmanArtifactNFT.test.js`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/test/MulawarmanArtifactNFT.test.js)
- **Status:** **15 / 15 Lulus (100% Passing)** *(Melebihi syarat minimum $\ge 12$ pengujian unit)*

| No | Kategori Uji | Nama Pengujian Unit | Hasil |
| :---: | :--- | :--- | :---: |
| 1 | Peran & Otorisasi | Menginisialisasi Admin dan Kurator awal dengan benar saat *deployment* | PASS |
| 2 | Peran & Otorisasi | Mengizinkan Admin menambahkan dan mencabut otorisasi Kurator (`CuratorStatusChanged`) | PASS |
| 3 | Peran & Otorisasi | Menolak non-admin yang mencoba mengubah otorisasi Kurator (`UnauthorizedAccount`) | PASS |
| 4 | Minting Koleksi | Mengizinkan Kurator menerbitkan NFT edisi pertama (`v1`) & membekukan metadata (`ArtifactEditionMinted`, `MetadataLocked`) | PASS |
| 5 | Validasi Input | Menolak *minting* oleh akun Pengunjung / non-kurator (`UnauthorizedAccount`) | PASS |
| 6 | Pencegahan Duplikasi | Menolak *minting* dengan `artifactCode` yang sudah terdaftar (`DuplicateArtifactCode`) | PASS |
| 7 | Validasi Input | Menolak *minting* jika `artifactCode`, `category`, atau `tokenURI` kosong (`EmptyInput`) | PASS |
| 8 | Validasi Kriptografi | Menolak *minting* jika `contentHash` SHA-256 bernilai nol (`InvalidSHA256Hash`) | PASS |
| 9 | Pembaruan Versi | Mengizinkan Kurator menerbitkan versi katalog baru (`v2`) yang merujuk pada `parentTokenId` (`CatalogVersionPublished`) | PASS |
| 10 | Pembaruan Versi | Menolak pembaruan versi untuk `artifactCode` yang belum terdaftar (`ArtifactNotFound`) | PASS |
| 11 | Pembaruan Versi | Menolak pembaruan versi oleh akun yang bukan Kurator (`UnauthorizedAccount`) | PASS |
| 12 | Pembaruan Versi | Menolak pembaruan versi jika `newTokenURI` kosong atau `newContentHash` nol | PASS |
| 13 | Audit Keaslian | Memverifikasi kecocokan `verifyArtifactContentHash` untuk *hash* asli (`true`) dan *hash* palsu (`false`) | PASS |
| 14 | Penanganan Error | Mengembalikan `ArtifactNotFound` saat memanggil `getArtifactEdition` atau `getLatestTokenByCode` yang tidak ada | PASS |
| 15 | Transfer Kolektor | Mendukung transfer kepemilikan NFT ERC-721 ke Kolektor sambil mempertahankan imutabilitas catatan kuratorial | PASS |

---

## 2. Cakupan Kode Kontrak Pintar (`npx hardhat coverage`)
Hasil eksekusi `solidity-coverage` pada [`MulawarmanArtifactNFT.sol`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/contracts/MulawarmanArtifactNFT.sol):

| File | % Statements | % Branch | % Functions | % Lines | Syarat Minimum Panduan |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`MulawarmanArtifactNFT.sol`** | **100,00%** | **92,50%** | **100,00%** | **100,00%** | $> 80\%$ Statements/Lines |

---

## 3. Laporan Deployment & Analisis Biaya Gas (`05_Test_dan_Deployment/blockchain_deployment_and_gas.json`)
Data tercatat otomatis oleh skrip [`03_Source/contracts/scripts/deploy.js`](file:///d:/KULIAH/AI%20BC/03_Source/contracts/scripts/deploy.js) dan tersimpan di [`blockchain_deployment_and_gas.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/blockchain_deployment_and_gas.json):

- **Jaringan:** Hardhat Local EVM (`chainId: 31337`, Solidity `0.8.24`, `evmVersion: cancun`)
- **Alamat Kontrak Ter-deploy:** `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- **Akun Admin:** `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- **Akun Kurator Terotorisasi:** `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
- **Rincian Penggunaan Gas On-Chain:**
  - *Deployment* Kontrak `MulawarmanArtifactNFT`: **2.025.953 gas**
  - `mintArtifactEdition` (Edisi 1 — `SNJ-001` Mandau Kutai): **331.491 gas**
  - `mintArtifactEdition` (Edisi 2 — `KRM-001` Guci Dinasti Ming): **314.379 gas**
  - `mintArtifactEdition` (Edisi 3 — `TPG-001` Topeng Hudoq): **314.367 gas**
  - `publishNewCatalogVersion` (Revisi `v2` untuk `SNJ-001` dengan `parentTokenId = 1`): **271.560 gas**

---

## 4. Hasil 6 Skenario Pengujian Terpadu Lintas Mata Kuliah (Halaman 22 Panduan)
Dieksekusi secara otomatis melalui [`05_Test_dan_Deployment/run_integration_scenarios.py`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/run_integration_scenarios.py) dengan bukti keluaran di [`integration_6_scenarios_report.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/integration_6_scenarios_report.json):

| Skenario | Deskripsi Pengujian Lintas Komponen | Perilaku yang Diharapkan | Status Aktual |
| :---: | :--- | :--- | :---: |
| **1** | **Alur Sukses Penuh** (Unggah Citra Uji $\rightarrow$ Inferensi CNN & SVM $\rightarrow$ Pinning IPFS & SHA-256 $\rightarrow$ Payload Siap Mint) | Klasifikasi tepat (`senjata_tradisional`, *confidence* $1,0$), `content_hash` SHA-256 cocok, `token_uri` IPFS valid | **LULUS (PASS)** |
| **2** | **Input Rusak / Format Salah di Sisi AI** (Mengunggah *byte* non-gambar ke `/api/predict`) | Ditolak pada tahap pra-pemrosesan (`HTTP 400 Bad Request`) dan tidak diteruskan ke IPFS/Blockchain | **LULUS (PASS)** |
| **3** | **Layanan AI Gagal / Timeout** (Simulasi gangguan model inferensi) | Mengembalikan `HTTP 503 Service Unavailable` dengan pesan jelas dan memblokir proses penerbitan | **LULUS (PASS)** |
| **4** | **Prediksi AI Ambigu/OOD & Koreksi Manual Kurator (*Human-in-the-Loop*)** | Sistem memberi peringatan `warning_low_confidence`; metadata IPFS menyimpan prediksi awal AI sekaligus kategori koreksi kurator (`was_corrected_by_curator: true`) | **LULUS (PASS)** |
| **5** | **Transaksi Blockchain Ditolak** (Akun non-kurator / duplikasi `artifactCode` / hash kosong) | Kontrak pintar me-*revert* transaksi dengan *custom error* (`UnauthorizedAccount`, `DuplicateArtifactCode`, `InvalidSHA256Hash`) | **LULUS (PASS)** |
| **6** | **File Off-Chain Hilang atau Dimodifikasi** (Verifikasi integritas CID & SHA-256) | File asli terverifikasi valid (`integrity_valid: true`), sedangkan file yang dimodifikasi 1 *byte* atau di-*unpin* terdeteksi palsu/hilang (`integrity_valid: false`) | **LULUS (PASS)** |
