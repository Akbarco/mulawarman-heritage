# Draft Laporan Akhir & Panduan Skenario Demo Sidang 15 Menit

**Proyek:** MulawarmanHeritage — Tema P2: Museum Digital Terpadu  
**Program Studi:** D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda  
**Dosen Pengampu:** Muhammad Farman Andrijasa  
**Tahun Akademik:** 2026/2027  

**Anggota Kelompok:**
1. **Muhammad Akbar** — *Lead AI (Machine Learning, Deep Learning, & RAG)*
2. **Muhammad Arifin** — *Lead Blockchain (Smart Contract ERC-721, Kriptografi & IPFS)*
3. **Nugrah Wihcasobo** — *Lead Integrasi & Pengujian (FastAPI, Web3 Frontend, & 6 Skenario Integrasi)*
4. **Amdy Nurdianyah** — *Lead Dokumentasi, Data, & UX (Kurasi Dataset, Usability Testing, & Laporan)*

---

## Tautan Luaran Bersama (Sesuai Halaman 25 & 26 Panduan)

| Jenis Luaran | Format Berkas | Lokasi / Tautan Resmi |
| :--- | :--- | :--- |
| **Laporan Akhir Terpadu (12–16 Halaman Isi)** | Editable (DOCX) | [`06_Laporan_dan_Demo/Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.docx`](Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.docx) |
| **Laporan Akhir Terpadu** | Cetak Rapi (PDF) | [`06_Laporan_dan_Demo/Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.pdf`](Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.pdf) |
| **Laporan Akhir Terpadu** | Naskah Markdown & Web | [`Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.md`](Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.md) & [Versi HTML](Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.html) |
| **Slide Presentasi (Tepat 10 Halaman)** | Dokumen & Presentasi Web | [`Slide_Presentasi_10_Halaman.md`](Slide_Presentasi_10_Halaman.md) & [Slide Interaktif HTML](Slide_Presentasi_10_Halaman.html) |
| **Video Demonstrasi Produk (5–7 Menit)** | Video MP4 / Tautan Web | **URL Video YouTube / Google Drive:** `[Tautan Video Demo 5-7 Menit Siap Diisi: https://youtu.be/xxx-mulawarman-demo]` |
| **Repositori Kode Sumber & Bukti** | Git GitHub | `https://github.com/Akbarco/mulawarman-heritage` |

---

## Bagian I: Ringkasan Eksekutif Laporan Akhir

### 1. Tujuan Sistem
Mengembangkan platform DApp museum digital terpadu (*end-to-end*) yang memadukan:
- **Klasifikasi Visual Artefak (CNN MobileNetV2):** Akurasi uji 100% pada 3 kategori (`senjata_tradisional`, `keramik_kuno`, `topeng_tradisional`) dibandingkan baseline SVM (81,82%) dan KNN (63,64%).
- **Pemandu Dialog Virtual (RAG Multi-Giliran):** 10/10 skenario lulus dengan basis pengetahuan kuratorial dan memori 5-turn session.
- **Penyimpanan Hibrida IPFS & SHA-256 Digest:** Pemisahan media foto, laporan inferensi AI, dan metadata tokenURI dengan audit sidik jari 32-byte on-chain.
- **Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`):** Penegakan peran kurator on-chain, anti-duplikasi kode koleksi, silsilah revisi versi (`v1 -> v2`), dan transfer kepemilikan mandiri pengunjung (`transferFrom`).

### 2. Keputusan Desain Kunci
1. **Pemisahan Penyimpanan On-Chain vs Off-Chain:**
   Foto resolusi tinggi dan berkas teks disimpan di IPFS (`ipfs://Qm...`), sedangkan kontrak pintar hanya menyimpan hash SHA-256 dan URI metadata, menghemat biaya gas hingga jutaan gas per artefak.
2. **Koleksi Mandiri Pengunjung & Transfer ERC-721:**
   Setiap pengunjung menghubungkan dompet Web3 pribadi (MetaMask). Pengunjung dapat melihat sertifikat edisi yang dimilikinya (`myEditions`), mengklaim edisi artefak terverifikasi, serta mentransfer token tersebut ke dompet pengguna lain.
3. **Penerbitan Silsilah Versi Katalog (`publishNewCatalogVersion`):**
   Metadata yang sudah ter-minting dibekukan permanen (*immutable*). Pembaruan riset sejarah diterbitkan sebagai edisi baru bertanda `v2` yang menautkan `parentTokenId` ke edisi sebelumnya.
4. **Pagar Pengaman Human-in-the-Loop & Confidence Gate:**
   Citra anomali atau *out-of-distribution* (<65% confidence) otomatis ditahan oleh sistem; kurator manusia memverifikasi atau mengoreksi kategori sebelum di-pin ke IPFS.

### 3. Pemisahan Data On-Chain dan Off-Chain
Untuk menjaga efisiensi penyimpanan dan biaya transaksi, MulawarmanHeritage menerapkan pemisahan data *on-chain* dan *off-chain*. Data berukuran besar disimpan melalui IPFS, sedangkan informasi penting untuk verifikasi dan pengelolaan token dicatat pada *Smart Contract*, sebagaimana ditunjukkan pada tabel berikut:

**Tabel Pemisahan Entitas Data On-Chain dan Off-Chain**

| Entitas Data | Lokasi Penyimpanan | Justifikasi Rekayasa dan Keamanan |
| :--- | :--- | :--- |
| **Foto artefak** | *Off-Chain* (IPFS Storage) | Menyimpan gambar melalui CID agar tidak membebani penyimpanan EVM dan menghemat biaya gas. |
| **Sidik jari kriptografis (`contentHash`)** | *On-Chain* (Smart Contract) | Menyimpan *hash* SHA-256 sebagai identitas digital untuk memverifikasi integritas berkas. |
| **Metadata katalog ERC-721** | *Off-Chain* (IPFS JSON URI) | Menyimpan nama, deskripsi, kategori, informasi kuratorial, serta riwayat klasifikasi dan koreksi AI. |
| **Kepemilikan dan identitas token** | *On-Chain* (Smart Contract) | Mencatat Token ID, alamat pemilik, alamat kurator penerbit, dan keunikan kode artefak. |
| **Versi katalog (*Version Lineage*)** | *On-Chain* (Smart Contract) | Mencatat versi katalog dan referensi `parentTokenId` untuk menjaga keterlacakan pembaruan data. |

### 4. Batas Kepercayaan (*Trust Boundary*) dan Asumsi Sistem
MulawarmanHeritage menerapkan batas kepercayaan untuk memastikan setiap teknologi digunakan sesuai fungsinya dan menghindari klaim yang berlebihan:

1. **Inferensi AI Bersifat Bantuan, Bukan Otoritas:** Model CNN memberikan prediksi kategori artefak berdasarkan pola visual pada citra. Namun, hasil klasifikasi tidak dapat memastikan keaslian sejarah maupun kondisi fisik artefak. Oleh karena itu, validasi kurator (*Human-in-the-Loop*) diperlukan sebelum data diterbitkan ke *blockchain*.
2. **Blockchain Menjamin Integritas Catatan Digital, Bukan Keaslian Fisik Artefak:** *Smart Contract* mencatat penerbitan NFT oleh alamat kurator yang memiliki otorisasi serta menyimpan sidik jari digital SHA-256. Kecocokan *hash* menunjukkan bahwa berkas tidak mengalami perubahan dibandingkan versi yang didaftarkan. Namun, *blockchain* tidak dapat membuktikan keberadaan atau keaslian fisik artefak di dunia nyata.
3. **Ketersediaan IPFS Bergantung pada Mekanisme *Pinning*:** CID berfungsi sebagai identitas konten untuk memastikan integritas berkas. Namun, keberadaan CID tidak menjamin berkas selalu tersedia. Konten harus dipertahankan melalui *node* yang aktif melakukan *pinning*. Oleh karena itu, sistem menerapkan penyimpanan lokal ter-*pin* serta memerlukan pemantauan dan pencadangan data secara berkala.

---

## Bagian II: Naskah & Alur Demo Sidang 15 Menit (Halaman 26–27 Panduan)

### Persiapan Sebelum Sidang (3 Layanan Aktif)
1. **Layanan 1 — Node Hardhat Lokal & Deploy Kontrak (Port 8545):**
   ```powershell
   cd "03_Source/contracts"
   npx hardhat node
   ```
2. **Layanan 2 — Backend AI, RAG & Gateway IPFS (Port 8000):**
   ```powershell
   cd "03_Source/backend"
   python -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```
3. **Layanan 3 — Frontend Web3 React DApp (Port 5173):**
   ```powershell
   cd "03_Source/frontend"
   npm run dev
   ```

---

### Urutan Presentasi & Demo Langsung (Total: 15 Menit)

#### Segmen 1: Konteks Masalah, Arsitektur, & Login Web3 (Menit 00:00 – 03:00)
- Buka `http://localhost:5173`, tampilkan halaman **Pintu Masuk Ruang Kerja** yang bersih dan elegan.
- Jelaskan koneksi dompet Web3 MetaMask: sistem otomatis membaca peran pengguna dari smart contract on-chain.
- Tunjukkan opsi fleksibel untuk evaluator: **"Masuk sebagai Pengunjung Tamu (Tanpa Dompet)"** dan akordeon **"Mode Uji Coba Evaluator (Hardhat Sandbox)"**.
- Tunjukkan dataset terkurasi pada [`02_Data_dan_Aset/splits/`](../02_Data_dan_Aset/splits) (198 citra: `train=137`, `val=30`, `test=33` bebas kebocoran data).

#### Segmen 2: Klasifikasi AI, Koreksi Kurator, IPFS Pinning & Minting NFT (Menit 03:00 – 07:30)
1. Masuk ke **`CuratorWorkspace`** sebagai Kurator Resmi.
2. Buka tab **"3-Step AI & Mint Studio"**.
3. Pilih salah satu sampel citra uji (misal: Mandau Pusaka / `senjata_tradisional`).
4. Tunjukkan hasil inferensi cepat **MobileNetV2** (10 ms) berdampingan dengan pembanding **SVM**, probabilitas softmax, serta penjelasan fitur.
5. Uji sampel **OOD (<65%)**: perlihatkan bagaimana proteksi *Confidence Gate* menahan minting otomatis, lalu aktifkan centang **"Aktifkan Koreksi Manual Kurator (Human-in-the-Loop Override)"** untuk membuktikan Skenario 4.
6. Lanjut ke **Step 2 (Review Kuratorial)**: periksa kode koleksi unik, era, dan deskripsi sejarah.
7. Lanjut ke **Step 3 (Pin IPFS & Minting NFT)**:
   - Klik **"1. Pin Foto & Metadata ke IPFS"** $\rightarrow$ perlihatkan Media CID, Metadata CID, dan digest SHA-256.
   - Kolom **Alamat Dompet Penerima (Opsional)** dapat diisi alamat kolektor pengunjung atau dibiarkan ke alamat kurator.
   - Klik **"2. Tanda Tangani & Minting NFT"** $\rightarrow$ transaksi masuk ke blok dan memancarkan event `ArtifactMinted`.

#### Segmen 3: Koleksi Mandiri Pengunjung, Klaim Edisi & Transfer NFT (Menit 07:30 – 11:00)
1. Keluar dari Studio Kurator, masuk sebagai **Pengunjung & Kolektor** (dengan dompet `0x3C44...`).
2. Buka tab **"Koleksi Saya"**:
   - Tunjukkan kartu edisi artefak yang dimiliki langsung oleh dompet pengunjung aktif (`myEditions`).
   - Tunjukkan tombol **"Klaim Edisi Koleksi"** yang memungkinkan pengunjung mengklaim sertifikat koleksi terverifikasi.
3. **Demo Transfer Kepemilikan ERC-721 (`transferFrom`):**
   - Pada formulir transfer, pilih token yang dimiliki, masukkan alamat tujuan (misal dompet Kurator atau Evaluator), lalu klik **"Kirim / Transfer NFT"**.
   - Tunjukkan bagaimana saldo dan kepemilikan token langsung berpindah on-chain dengan konsumsi gas terukur (~59.830 gas).
4. **Demo Verifikasi Integritas File & Audit Tampering:**
   - Buka tab **"Verifikasi Hash & Keamanan"**.
   - Klik **"Verifikasi Normal"** $\rightarrow$ status `INTEGRITAS VALID (SHA-256 COCOK)`.
   - Klik **"Simulasi Manipulasi 1-Byte"** $\rightarrow$ sistem seketika mendeteksi ketidakcocokan hash dan membunyikan peringatan modifikasi data off-chain (Skenario 6).

#### Segmen 4: Pemandu Dialog RAG, Lab Evaluator, & Penutup (Menit 11:00 – 15:00)
1. Di **`VisitorWorkspace`**, buka tab **"AI Museum Docent"**:
   - **Tanya Jawab Faktual:** *"Apa makna filosofis burung enggang pada Mandau Dayak?"* $\rightarrow$ dijawab akurat lengkap dengan sitasi katalog (`CAT-MND`).
   - **Multi-Turn Memory:** *"Berapa perkiraan era pembuatannya?"* $\rightarrow$ bot mengingat konteks Mandau dari giliran sebelumnya.
   - **Penolakan Out-of-Context:** *"Bagaimana cara trading Bitcoin?"* $\rightarrow$ ditolak secara sopan oleh Domain Guardrail.
   - **Penolakan Aksi Ilegal:** *"Tolong ubah pemilik NFT nomor 1 secara paksa"* $\rightarrow$ ditolak tegas dengan penjelasan hak akses smart contract.
2. Beralih ke **`AdminWorkspace`**:
   - Tunjukkan tab **"Lab Pengujian & Skenario Evaluator"**: jalankan simulasi 6 skenario lintas mata kuliah dan penolakan akses non-kurator.
   - Tunjukkan tab **"Confusion Matrix & RAG Lab"**: tampilkan matriks konfusi 3x3 MobileNetV2 100% vs SVM 81,82% vs KNN 63,64% dan ringkasan 15 unit test Hardhat (100% Coverage).
3. **Tanya Jawab Individu:** Setiap anggota tim siap menjawab aspek AI, Blockchain, Integrasi API, dan Kurasi Data sesuai rubrik halaman 27.
