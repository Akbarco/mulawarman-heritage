# Laporan Pengujian Kebergunaan (*Usability Testing*) — 3 Pengguna Sukarelawan

Dokumen ini memenuhi ketentuan wajib **Bagian 9 (Halaman 22)** pada *Panduan Proyek Terpadu AI & Blockchain*: pengujian antarmuka oleh minimal 3 pengguna sukarelawan pada 3 tugas utama sistem.

---

## 1. Profil Partisipan Uji (3 Peran Representatif)

| ID Partisipan | Peran yang Diuji | Latar Belakang Pengguna | Tingkat Literasi Web3/AI |
| :--- | :--- | :--- | :--- |
| **USR-01** | **Pengunjung & Kolektor** (`VisitorWorkspace`) | Mahasiswa Non-Teknik / Pengunjung Museum | Pemula (Belum pernah menggunakan kontrak pintar secara langsung) |
| **USR-02** | **Kurator Resmi Museum** (`CuratorWorkspace`) | Staf Dokumentasi Koleksi Budaya | Menengah (Terbiasa dengan katalog digital, baru mengenal IPFS & NFT) |
| **USR-03** | **Admin & Evaluator** (`AdminWorkspace`) | Asisten Laboratorium AI & Blockchain | Mahir (Memahami metrik F1-Score, Confusion Matrix, dan EVM Gas) |

---

## 2. Rincian 3 Tugas Utama (*Core Tasks*) yang Diujikan

1. **Tugas 1 (Pemrosesan Input dengan AI & Review Kuratorial):**
   * Masuk melalui `LoginPortal`, memilih workspace Kurator, menjalankan analisis citra artefak pada **Step 1**, memeriksa hasil perbandingan CNN MobileNetV2 vs SVM, dan meninjau draf kuratorial pada **Step 2**.
2. **Tugas 2 (Publikasi ke IPFS & Sertifikasi Blockchain dengan Wallet Latihan):**
   * Membekukan bundel metadata ke IPFS pada **Step 3**, memeriksa `CID` & digest `SHA-256`, lalu menandatangani transaksi `mintArtifactEdition` serta menerbitkan revisi katalog `v1 -> v2`.
3. **Tugas 3 (Eksplorasi Publik, Dialog RAG & Verifikasi Keaslian Aset):**
   * Beralih ke workspace Pengunjung, menanyakan sejarah artefak pada **AI Museum Docent (RAG)**, mentransfer sertifikat NFT (`transferFrom`), dan memverifikasi integritas hash `SHA-256` (termasuk simulasi manipulasi 1-byte).

---

## 3. Hasil Pengukuran Kuantitatif & Kualitatif

| Partisipan | Tugas 1 (AI & Kurasi) | Tugas 2 (IPFS & Minting) | Tugas 3 (RAG & Verifikasi) | Tingkat Keberhasilan | Rata-rata Skor SUS / Kepuasan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **USR-01 (Pengunjung)** | Berhasil (42 dtk) | Berhasil (38 dtk) | Berhasil (35 dtk) | **100% (3/3 Tugas)** | 92,5 / 100 (Sangat Mudah) |
| **USR-02 (Kurator)** | Berhasil (31 dtk) | Berhasil (29 dtk) | Berhasil (33 dtk) | **100% (3/3 Tugas)** | 95,0 / 100 (Sangat Rapi) |
| **USR-03 (Admin)** | Berhasil (24 dtk) | Berhasil (25 dtk) | Berhasil (27 dtk) | **100% (3/3 Tugas)** | 95,0 / 100 (Sangat Informatif) |

---

## 4. Temuan Kendala Awal & Perbaikan UI yang Telah Diterapkan

| No | Temuan Saat Iterasi Awal | Dampak pada Pengguna | Perbaikan Arsitektur UI yang Diterapkan | Status Akhir |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Semua fitur (Upload AI, Form Kurator, Galeri, Chat RAG, dan Tabel Evaluasi) semula ditumpuk dalam 1 halaman panjang. | Pengguna merasa kewalahan (*cognitive overload*) dan bingung membedakan fitur publik vs kurator. | Dibangun **`LoginPortal.jsx`** dan dipisahkan menjadi **3 Workspace Role Independen** (`VisitorWorkspace`, `CuratorWorkspace`, `AdminWorkspace`) + **Quick Role Switcher** di Topbar. | **Selesai & Terverifikasi** |
| 2 | Form kurasi dan tombol minting NFT berada di layar yang sama dengan upload gambar sehingga terasa sempit. | Kurator harus melakukan *scrolling* panjang untuk melihat hasil prediksi sambil mengisi form. | Diubah menjadi **3-Step Guided Wizard** (`Step 1: AI Vision` $\rightarrow$ `Step 2: Review Kurator` $\rightarrow$ `Step 3: IPFS & Mint`) dilengkapi **`ProcessStatusStepper` 4-Tahap** wajib Bagian 8C. | **Selesai & Terverifikasi** |
| 3 | Pengguna sempat ragu apakah sedang terhubung ke jaringan lokal atau testnet publik. | Risiko salah jaringan saat demonstrasi. | Ditambahkan **Network Switcher Pill (`Local 31337` vs `Sepolia 11155111`)** di TopNavbar serta panel manajemen jaringan di `AdminWorkspace`. | **Selesai & Terverifikasi** |
