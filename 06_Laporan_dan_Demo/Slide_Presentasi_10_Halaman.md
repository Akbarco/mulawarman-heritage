# Slide Presentasi (10 Halaman) & Naskah Demo Video (5–7 Menit) — MulawarmanHeritage (Tema P2)

Dokumen ini memenuhi ketentuan **Tabel 11 (`06_Laporan_dan_Demo/`)** dan **Bagian 13 (Halaman 26)** pada *Panduan Proyek Terpadu AI & Blockchain*. Versi interaktif HTML juga tersedia pada [`Slide_Presentasi_10_Halaman.html`](file:///d:/KULIAH/AI%20BC/06_Laporan_dan_Demo/Slide_Presentasi_10_Halaman.html).

---

## Struktur 10 Slide Presentasi Sidang Proyek Terpadu

### Slide 1 — Judul & Identitas Proyek (Tema P2: Museum Digital Terpadu)
* **Judul Sistem:** **MulawarmanHeritage** — Sistem Terpadu Katalogisasi Visi AI (MobileNetV2 + SVM), Pemandu Dialog RAG, dan Sertifikasi Koleksi NFT ERC-721.
* **Integrasi 3 Mata Kuliah:** Machine Learning, Deep Learning, dan Teknologi Blockchain.

### Slide 2 — Latar Belakang Masalah & Urgensi Museum Digital
* **Masalah Nyata:** Katalogisasi artefak budaya manual memakan waktu lama, pengunjung kesulitan mengakses narasi sejarah yang terverifikasi, dan arsip digital rentan terhadap manipulasi berkas atau klaim kepemilikan palsu.
* **Solusi Terpadu:** Kombinasi visi komputer untuk klasifikasi awal, *Human-in-the-Loop* kurator, penyimpanan terdesentralisasi IPFS, dan pencatatan hash `SHA-256` pada smart contract ERC-721.

### Slide 3 — Arsitektur Sistem & Pemisahan 3 Role Aktor
* **3 Aktor Utama:**
  1. **Pengunjung / Kolektor (`VisitorWorkspace`):** Eksplorasi galeri, tanya-jawab RAG, kepemilikan/transfer NFT, verifikasi hash publik.
  2. **Kurator Resmi (`CuratorWorkspace`):** Bento Overview, 3-Step AI Cataloging & Minting Studio, revisi versi katalog (`v1 -> v2`).
  3. **Admin Museum (`AdminWorkspace`):** Otorisasi wallet kurator (`setCuratorAuthorization`), pemisahan jaringan `Local 31337` vs `Sepolia 11155111`, laboratorium evaluasi AI & gas.

### Slide 4 — Pipeline Data & Komparasi Machine Learning Klasik (HSV/GLCM + KNN/SVM)
* **Dataset:** 200 citra terkurasi dalam 3 kelas (`keramik_kuno`, `senjata_tradisional`, `topeng_tradisional`), dibagi ketat menjadi 137 *Train*, 30 *Val*, dan 33 *Test* tanpa kebocoran data.
* **Ekstraksi Fitur Klasik:** Histogram warna RGB/HSV + fitur tekstur GLCM & kepadatan tepi Sobel.
* **Hasil Baseline:** KNN ($k=5$) meraih akurasi **63,64%** (Macro F1: 0,6327); SVM (RBF Kernel) meraih akurasi **81,82%** (Macro F1: 0,8217).

### Slide 5 — Deep Learning Transfer Learning (MobileNetV2) & Eksperimen Terkontrol
* **Eksperimen Terkontrol:** Membandingkan *Frozen Backbone* vs *Fine-Tuned Top-4 Inverted Residual Blocks*.
* **Hasil:** *Fine-Tuning* meningkatkan kecepatan konvergensi (Val Accuracy Epoch 1 mencapai **100%** dibanding **73,33%** pada *Frozen*) dan mencapai **100% Test Accuracy (33/33)** dengan latensi rata-rata **67,15 ms/citra**.
* **Confidence Gate:** Citra anomali / *Out-of-Domain* ($<65\%$) ditahan otomatis dan wajib melalui intervensi kurator.

### Slide 6 — Pemandu Dialog Virtual Berbasis RAG & Guardrail Anti-Halusinasi
* **Arsitektur RAG:** Indeks pengetahuan kuratorial (21 dokumen sejarah Kalimantan Timur & Nusantara) dengan pencocokan vektor TF-IDF + Cosine Similarity.
* **Sinkronisasi Dinamis:** Setiap edisi artefak baru yang di-mint ke blockchain otomatis terdaftar ke indeks pengetahuan RAG.
* **Evaluasi 10 Skenario:** 10/10 skenario lulus (8 pertanyaan kuratorial menyertakan sitasi dokumen eksplisit, 2 pertanyaan *out-of-domain* ditolak secara aman).

### Slide 7 — Desain Smart Contract ERC-721, Penyimpanan IPFS & Silsilah Versi (`v1 -> v2`)
* **Efisiensi On-Chain vs Off-Chain:** Berkas citra dan JSON disimpan di IPFS (`mediaCid`, `metadataCid`); kontrak pintar hanya menyimpan URI dan `bytes32 contentHash` (`SHA-256`).
* **Immutability & Versioning:** Metadata versi 1 tidak dapat ditimpa. Pembaruan katalog menggunakan `publishNewCatalogVersion` yang mencetak token `v2` dengan rujukan `parentTokenId`.

### Slide 8 — Hasil Pengujian 6 Skenario Integrasi Lintas Mata Kuliah & Observasi Gas
* **6 Skenario Integrasi (`INT-01` s/d `INT-06`):** Seluruh skenario normal, input rusak/OOD, penolakan akses ilegal non-kurator (`UnauthorizedCurator`), deteksi manipulasi 1-byte off-chain, ketahanan layanan 503, dan revisi `v1 -> v2` lulus 100%.
* **Biaya Gas Aktual:** Minting edisi perdana $\approx 408\text{k}-442\text{k}$ gas; revisi katalog `v2` $\approx 394\text{k}$ gas; transfer kepemilikan ERC-721 hanya **59.830 gas**.

### Slide 9 — Desain UI/UX Modern (Gaya Finexy/Fingoals) & Hasil Usability Testing
* **Standar UI Bagian 8C:** Mengimplementasikan `ProcessStatusStepper` 4-tahap (*Menunggu Input*, *Diproses AI*, *Menunggu Tanda Tangan Wallet*, *Terkonfirmasi On-Chain*), komponen modular `shadcn/ui`, dan micro-animation GSAP.
* **Usability Testing (3 Pengguna):** 100% tingkat penyelesaian tugas dengan rata-rata skor kepuasan **94,1 / 100**.

### Slide 10 — Kesimpulan, Keterbatasan & Pengembangan Lanjutan
* **Kesimpulan:** Integrasi AI dan Blockchain berhasil mempercepat penyusunan draf katalog sekaligus menjamin keaslian sertifikat digital museum secara transparan.
* **Pengembangan Lanjutan:** Integrasi lintas-rantai (*Layer-2 Polygon/Arbitrum*) dan perluasan kelas artefak 3D fotogrametri.

---

## Naskah Alur Demo Video (Durasi 5–7 Menit)

* **Menit 00:00 – 01:00 (Pembukaan & Login Portal Multi-Role):** Tampilkan `LoginPortal`, jelaskan pemisahan 3 aktor (Pengunjung, Kurator, Admin) serta indikator jaringan `Local Hardhat 31337` vs `Sepolia Testnet 11155111`.
* **Menit 01:00 – 02:45 (Demo Kurator — Bento Overview & 3-Step AI Cataloging Wizard):** Masuk ke `CuratorWorkspace`, tunjukkan Bento Overview bergaya Finexy, lalu buka tab **3-Step AI & Mint Studio**. Uji sampel *Mandau Dayak* (lihat prediksi CNN vs SVM), uji sampel *Citra Anomali OOD* (lihat peringatan *Confidence Gate*), tinjau form kurasi di Step 2, lalu lakukan **Pin ke IPFS** dan **Mint NFT** di Step 3.
* **Menit 02:45 – 03:45 (Demo Revisi Versi Katalog `v1 -> v2`):** Buka tab **Revisi Versi (v1 -> v2)**, pilih Token #1, tambahkan catatan revisi, dan terbitkan versi baru tanpa menimpa sejarah Token #1.
* **Menit 03:45 – 05:15 (Demo Pengunjung — Galeri, AI Docent RAG, Transfer NFT & Verifikasi Hash):** Beralih cepat ke `VisitorWorkspace`. Buka detail silsilah artefak, ajukan pertanyaan sejarah & pertanyaan *out-of-domain* ke **AI Museum Docent**, lakukan transfer NFT (`transferFrom`), lalu buktikan deteksi manipulasi 1-byte dan penolakan akses ilegal non-kurator di tab **Verifikasi Hash & Keamanan**.
* **Menit 05:15 – 06:30 (Demo Admin — Otorisasi Kurator, Confusion Matrix 3×3 & Audit 6 Skenario):** Beralih ke `AdminWorkspace`, tunjukkan otorisasi wallet kurator, heatmap **Confusion Matrix 3×3** (CNN vs SVM vs KNN), dan jalankan verifikasi **6 Skenario Integrasi & Tabel Gas**.
