# LAPORAN AKHIR PROYEK TERPADU
## KECERDASAN BUATAN & TEKNOLOGI BLOCKCHAIN
### TEMA P2: MUSEUM DIGITAL TERPADU

---

**JUDUL PROYEK:**  
**MulawarmanHeritage: Sistem Katalogisasi Artefak Berbantuan Visi Komputer (CNN MobileNetV2), Pemandu Dialog Virtual (RAG Multi-Giliran), Penyimpanan Hibrida IPFS, dan Sertifikasi Keaslian Koleksi Berbasis Smart Contract ERC-721**

**Disusun Oleh:**  
1. **Muhammad Akbar** — *Lead AI (Machine Learning, Deep Learning, & RAG)*
2. **Muhammad Arifin** — *Lead Blockchain (Smart Contract ERC-721, Kriptografi & IPFS)*
3. **Nugrah Wihcasobo** — *Lead Integrasi & Pengujian (FastAPI, Web3 Frontend, & 6 Skenario Integrasi)*
4. **Amdy Nurdianyah** — *Lead Dokumentasi, Data, & UX (Kurasi Dataset, Usability Testing, & Laporan)*

**Program Studi:** D4 Teknik Informatika Multimedia  
**Jurusan:** Teknologi Informasi  
**Perguruan Tinggi:** Politeknik Negeri Samarinda  
**Dosen Pengampu:** Muhammad Farman Andrijasa  
**Tahun Akademik:** 2026/2027  

---

## DAFTAR ISI

- **BAB 1: PENDAHULUAN**
  - 1.1 Latar Belakang & Urgensi Masalah Museum Digital
  - 1.2 Profil Pengguna & Pemangku Kepentingan
  - 1.3 Tujuan Pengembangan Sistem
  - 1.4 Nilai Tambah Penggabungan AI dan Blockchain
- **BAB 2: KEBUTUHAN DAN RANCANGAN SISTEM**
  - 2.1 Ruang Lingkup Sistem & Batasan Tema P2
  - 2.2 Arsitektur Sistem Terpadu (End-to-End)
  - 2.3 Model Peran Aktor (Role-Based Access Control)
  - 2.4 Alur Data Lintas Komponen
  - 2.5 Strategi Pemisahan Data On-Chain vs Off-Chain
  - 2.6 Batas Kepercayaan (Trust Boundary) & Mitigasi Risiko
- **BAB 3: METODE KECERDASAN BUATAN (AI)**
  - 3.1 Akuisisi & Kurasi Dataset Koleksi Budaya (198 Citra)
  - 3.2 Pembagian Dataset Stratified Bebas Kebocoran Data (Zero Data Leakage)
  - 3.3 Pra-Pemrosesan & Rekayasa Fitur Klasik (HSV/RGB + GLCM)
  - 3.4 Model Pembanding Klasik (Baseline KNN & SVM)
  - 3.5 Model Utama CNN Transfer Learning (MobileNetV2)
  - 3.6 Eksperimen Terkontrol: Frozen Backbone vs Fine-Tuning
  - 3.7 Analisis Kesalahan Klasifikasi (Error Analysis)
  - 3.8 Ambang Batas Keyakinan & Deteksi Out-of-Distribution (OOD)
  - 3.9 Fitur AI Lanjut: Pemandu Dialog Virtual Berbasis RAG & Memori 5-Giliran
- **BAB 4: METODE TEKNOLOGI BLOCKCHAIN**
  - 4.1 Perancangan Kontrak Pintar ERC-721 (MulawarmanArtifactNFT.sol)
  - 4.2 Penegakan Aturan Bisnis & Logika Silsilah Versi (v1 -> v2)
  - 4.3 Penyimpanan Terdesentralisasi Hibrida IPFS (Pinata Cloud & Local Gateway)
  - 4.4 Kriptografi Hashing SHA-256 untuk Audit Keaslian Berkas Off-Chain
  - 4.5 Integrasi Web3 Frontend (Ethers.js v6 & MetaMask)
  - 4.6 Analisis Keamanan Smart Contract & Custom Errors
  - 4.7 Profiling Konsumsi Biaya Gas (Gas Profiling)
- **BAB 5: HASIL PENGUJIAN DAN INTEGRASI**
  - 5.1 Evaluasi Kuantitatif Model AI Klasifikasi & Baseline
  - 5.2 Evaluasi Kualitatif & Kuantitatif 10 Skenario Dialog RAG
  - 5.3 Hasil 15 Pengujian Unit Kontrak Pintar & Cakupan Kode (100% Coverage)
  - 5.4 Hasil Verifikasi 6 Skenario Wajib Lintas Mata Kuliah
  - 5.5 Hasil Pengujian Kebergunaan (Usability Testing) pada 3 Partisipan
  - 5.6 Hasil Pengujian Otomatis Antarmuka Pengguna E2E (Playwright)
- **BAB 6: PENUTUP**
  - 6.1 Kesimpulan & Capaian Proyek Terpadu
  - 6.2 Keterbatasan Sistem
  - 6.3 Integritas Akademik, Lisensi & Etika AI
  - 6.4 Rencana Pengembangan Lanjutan
- **DAFTAR PUSTAKA**

---

# BAB 1: PENDAHULUAN

### 1.1 Latar Belakang & Urgensi Masalah Museum Digital
Museum Negeri Mulawarman di Tenggarong, Kutai Kartanegara, Kalimantan Timur, merupakan institusi pelestarian cagar budaya yang menyimpan ribuan artefak bersejarah dari era Kerajaan Kutai Martapura (abad ke-4 Masehi), Kesultanan Kutai Kartanegara Ing Martadipura, serta kebudayaan suku Dayak pedalaman Kalimantan. Koleksi artefak tersebut mencakup tiga rumpun utama yang sangat penting:
1. **Senjata Tradisional (Historika & Etnografika):** Mandau bertatahkan kuningan suku Dayak Kenyah/Bahau, Keris Pusaka Kesultanan Kutai (*Keris Burit Kang*), dan Tombak Berang.
2. **Keramik Kuno (Keramologika):** Porselen biru-putih Dinasti Ming/Qing, celadon Dinasti Song, dan Tempayan Martaban raksasa peninggalan jalur sutra maritim Nusantara.
3. **Topeng Tradisional (Etnografika):** Topeng Hudoq kayu pohon pulai untuk ritual panen suku Dayak Bahau/Modang, serta Topeng Panji Keraton Kutai.

Namun, dalam operasionalnya, museum daerah di Indonesia umumnya menghadapi tiga kendala kritis:
* **Lambatnya Proses Katalogisasi Manual:** Setiap artefak baru membutuhkan identifikasi visual morfologi dan pencatatan atribut sejarah yang memakan waktu berhari-hari oleh kurator terbatas.
* **Kerentanan Integritas Data Digital:** Informasi katalog yang disimpan di basis data relasional terpusat (*SQL Database*) rawan dimanipulasi, baik karena kesalahan teknis operator, peretasan server, maupun ketidakjelasan riwayat revisi data.
* **Ketiadaan Pembuktian Kriptografis Keaslian:** Pengunjung dan peneliti tidak memiliki mekanisme verifikasi independen untuk memastikan bahwa foto artefak beresolusi tinggi di portal publik tidak mengalami pemalsuan atau modifikasi (*tampering*) sejak diverifikasi kurator resmi.

### 1.2 Profil Pengguna & Pemangku Kepentingan
Sistem MulawarmanHeritage dirancang untuk melayani tiga profil pengguna (*stakeholders*):
* **Kurator Resmi Museum (*Curator*):** Bertindak sebagai verifikator akhir (*Human-in-the-Loop*). Kurator menggunakan asisten visi AI untuk memperoleh draf kategori dan fakta sejarah secara instan, melakukan koreksi, membekukan aset ke IPFS, dan menandatangani pencetakan sertifikat NFT edisi resmi.
* **Pengunjung & Kolektor Budaya (*Visitor / Collector*):** Masyarakat luas yang menjelajahi galeri artefak digital, berdialog interaktif dengan pemandu AI virtual (RAG), menerima transfer hak koleksi sertifikat digital via dompet Web3, serta melakukan audit keaslian berkas secara mandiri melalui hashing SHA-256.
* **Administrator Museum (*Admin*):** Pejabat pengelola museum yang bertanggung jawab atas tata kelola otoritas kurator on-chain (`setCurator`), pemantauan metrik AI, dan manajemen jaringan blockchain (*Local Hardhat* vs *Sepolia Testnet*).

### 1.3 Tujuan Pengembangan Sistem
Tujuan utama proyek terpadu ini adalah membangun DApp (*Decentralized Application*) multimedia terintegrasi yang:
1. Menyediakan inferensi visi komputer berbasis **CNN Transfer Learning (MobileNetV2)** untuk mengklasifikasikan artefak ke dalam 3 kategori secara akurat ($<70$ ms), dilengkapi pembanding model klasik (**SVM RBF** & **KNN**).
2. Menyediakan **Pemandu Dialog Virtual (RAG + Memori 5-Giliran)** berbasis katalog kuratorial terverifikasi dengan pagar pengaman (*guardrails*) anti-halusinasi dan penolakan topik di luar domain.
3. Menerapkan penyimpanan terdesentralisasi **IPFS Hibrida** dan perhitungan sidik jari kriptografi **SHA-256 mentah (`bytes32`)** secara terpisah dari CID untuk mendeteksi manipulasi berkas off-chain hingga level 1-byte.
4. Menegakkan aturan penerbitan, kontrol akses, pencegahan duplikasi kode artefak, serta riwayat revisi katalog berantai (`v1 -> v2`) melalui **Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`)**.

### 1.4 Nilai Tambah Penggabungan AI dan Blockchain
Kecerdasan Buatan (AI) dan Blockchain adalah dua teknologi komplementer:
* **AI unggul dalam efisiensi kognitif:** Mengotomatiskan ekstraksi fitur visual dan penelusuran informasi kontekstual yang rumit. Namun, AI memiliki sifat *probabilistik* (dapat salah) dan rentan halusinasi.
* **Blockchain unggul dalam integritas deterministik:** Menegakkan aturan akses absolut, keabadian riwayat (*immutability*), dan auditibilitas kriptografis. Namun, Blockchain tidak memiliki kecerdasan internal dan sangat mahal jika digunakan untuk komputasi berat.

Dengan memadukan keduanya melalui mekanisme *Human-in-the-Loop*, hasil komputasi probabilitas AI ditinjau oleh kurator manusia sebelum dikunci secara permanen ke dalam blockchain. Dengan demikian, efisiensi AI diperoleh tanpa mengorbankan kepastian hukum dan keabsahan arsip sejarah.

---

# BAB 2: KEBUTUHAN DAN RANCANGAN SISTEM

### 2.1 Ruang Lingkup Sistem & Batasan Tema P2
Berdasarkan spesifikasi **Tema P2: Museum Digital** pada Panduan Proyek Terpadu (Halaman 4 dan 6):
* **Cakupan AI:** Klasifikasi citra 3 kelas museum, pembanding baseline SVM/KNN pada split uji yang sama persis ($N=33$), dan fitur AI lanjut berupa Pemandu Dialog RAG bermemori terbatas.
* **Cakupan Blockchain:** Smart contract ERC-721, peran penerbit museum terotorisasi, metadata kuratorial IPFS, sidik jari berkas SHA-256 mentah, dan silsilah versi katalog (`parentTokenId`).
* **Batasan Sistem:** Token digital membuktikan kepemilikan sertifikat edisi katalog kuratorial terverifikasi, bukan klaim kepemilikan fisik artefak cagar budaya nasional (yang dilindungi undang-undang negara).

### 2.2 Arsitektur Sistem Terpadu (End-to-End)
Sistem terdiri dari tiga lapisan arsitektur:
1. **Lapisan Presentasi (Web3 Frontend):** Dibangun dengan React 18, Vite, Tailwind CSS, dan Ethers.js v6. Antarmuka mengadopsi struktur ruang kerja multi-peran (`LoginPortal`, `VisitorWorkspace`, `CuratorWorkspace`, `AdminWorkspace`) dengan panduan alur 3-tahap (*Wizard*) dan stepper proses 4-status (*ProcessStatusStepper*).
2. **Lapisan Komputasi & Gateway (FastAPI Backend):** Server Python melayani inferensi model CNN MobileNetV2 (`.pth`), pembanding SVM (`.joblib`), mesin penelusuran RAG TF-IDF, serta gateway penyimpanan IPFS hibrida (`/api/ipfs/pin` dan `/api/ipfs/verify`).
3. **Lapisan Konsensus & Imutabilitas (Ethereum Blockchain):** Kontrak pintar `MulawarmanArtifactNFT.sol` yang dikompilasi pada Solidity 0.8.24 dan di-deploy ke jaringan EVM lokal (Hardhat Chain ID 31337) serta kompatibel dengan testnet publik Sepolia (Chain ID 11155111).

```mermaid
flowchart TD
    subgraph Klien_Web3["Lapisan Antarmuka (React + Ethers.js v6)"]
        UI1["Studio Kurator: Unggah Citra"]
        UI2["Form Review & Koreksi Human-in-the-Loop"]
        UI3["Persetujuan Transaksi MetaMask"]
        UI4["Galeri Publik, Audit SHA-256 & Chatbot RAG"]
    end

    subgraph Backend_Python["Lapisan Layanan AI & IPFS (FastAPI :8000)"]
        AI1["Validasi Format & Integritas Citra"]
        AI2["Inferensi CNN MobileNetV2 & SVM Baseline"]
        AI3["Deteksi OOD (Confidence Gate < 0.65)"]
        IPFS1["Pinning Hibrida: Foto, Laporan AI & Metadata"]
        RAG1["Mesin RAG: TF-IDF + Memori 5-Giliran"]
    end

    subgraph Lapisan_Blockchain["Lapisan Konsensus & Verifikasi (EVM)"]
        SC1["Kontrak ERC-721: MulawarmanArtifactNFT"]
        SC2["Validasi onlyCurator & DuplicateArtifactCode"]
        SC3["Pencatatan State: tokenURI & contentHash bytes32"]
        SC4["Penerbitan Versi Katalog Baru: publishNewCatalogVersion"]
    end

    UI1 --> AI1 --> AI2 --> AI3 --> UI2
    UI2 --> IPFS1 --> UI3
    UI3 --> SC1 --> SC2 --> SC3
    SC3 --> UI4
    SC4 --> UI4
    IPFS1 --> RAG1 --> UI4
```

### 2.3 Model Peran Aktor (Role-Based Access Control)
Kontrak pintar menegakkan pembatasan kewenangan pada level opcode Solidity:
* **Admin Museum (`admin`):** Akun deployer kontrak yang memiliki hak eksklusif memanggil `setCurator(address, bool)` untuk mengangkat atau mencabut izin kurator.
* **Kurator Terotorisasi (`authorizedCurators`):** Akun staf museum yang terdaftar di mapping on-chain. Hanya akun ini yang dapat mengeksekusi fungsi `mintArtifactEdition` dan `publishNewCatalogVersion`. Panggilan oleh akun lain otomatis ditolak dengan *custom error* `NotAuthorizedCurator()`.
* **Pengunjung & Kolektor Publik:** Pengguna publik yang menghubungkan dompet Web3 pribadi (MetaMask), menjelajahi galeri publik, berdialog dengan Pemandu Dialog RAG, mengklaim edisi digital berlisensi, memiliki sertifikat digital pribadi (`myEditions`), serta dapat mentransfer token kepemilikan tersebut ke dompet pengguna lain (`transferFrom`). Sistem juga menyediakan mode pengunjung tamu (*Guest Mode*) tanpa dompet bagi masyarakat umum yang hanya ingin menjelajahi katalog artefak dan berinteraksi dengan AI pemandu museum.

### 2.4 Alur Data Lintas Komponen
Alur data berjalan secara sekuensial dan terkoordinasi:
1. Kurator mengunggah foto artefak melalui antarmuka Web3.
2. Backend AI melakukan pra-pemrosesan (resize $224 \times 224$, normalisasi ImageNet) dan mengeksekusi inferensi CNN MobileNetV2 serta pembanding SVM.
3. Backend mengembalikan probabilitas kelas, nilai confidence, dan draf kuratorial dari `catalog_facts.json`.
4. Jika nilai confidence $< 0,65$, status `warning_low_confidence` diaktifkan dan kurator wajib memeriksa secara manual.
5. Kurator meninjau atau mengoreksi kategori, mengisi deskripsi, dan menetapkan kode artefak unik.
6. Kurator menyetujui pembekuan aset ke IPFS. Layanan IPFS menghasilkan 3 CID terpisah serta intisari SHA-256 mentah.
7. Dompet kurator (MetaMask / EOA signer) menandatangani transaksi `mintArtifactEdition`.
8. Kontrak pintar memvalidasi izin kurator dan keunikan kode artefak, mencetak token, mengunci `metadataURI`, dan memancarkan event `ArtifactEditionMinted`.
9. Transaksi dikonfirmasi on-chain, token tampil di Galeri Koleksi, dan entri artefak otomatis didaftarkan ke indeks RAG.

### 2.5 Strategi Pemisahan Data On-Chain vs Off-Chain
Menyimpan berkas citra resolusi tinggi ($>1$ MB) langsung di penyimpanan EVM (*on-chain storage*) memerlukan biaya gas jutaan gwei yang sangat tidak efisien dan membebani validator blockchain. Oleh karena itu, diterapkan strategi pemisahan:
* **Data On-Chain (Storage Hemat):** `tokenId`, `artifactCode`, `category`, `version`, `parentTokenId`, `publisher`, `metadataURI` (`ipfs://Qm...`), dan sidik jari kriptografi 32-byte `contentHash` (`bytes32` SHA-256).
* **Data Off-Chain (Content-Addressable IPFS):** Berkas foto digital mentah, laporan telemetri AI lengkap, dokumen JSON metadata standar OpenSea/ERC-721, catatan asal usul kuratorial, serta teks lisensi hukum.

### 2.6 Batas Kepercayaan (Trust Boundary) & Mitigasi Risiko
Sistem tidak pernah mempercayai masukan mentah dari peramban (*never trust browser inputs*):
1. **Penolakan Aksi Ilegal di Level Kontrak:** Menonaktifkan tombol pada UI hanyalah panduan visual; keamanan sejati ditegakkan oleh modifier `onlyCurator` pada kontrak pintar.
2. **Pencegahan Data Korup:** Berkas citra diverifikasi integritas byte-nya menggunakan pustaka PIL sebelum diproses model AI.
3. **Pencegahan Desinkronisasi Offline:** Jika berkas di server lokal/gateway IPFS diubah tanpa izin kurator, pengecekan hash SHA-256 langsung mendeteksi ketidakcocokan terhadap `contentHash` yang terkunci di blockchain.

---

# BAB 3: METODE KECERDASAN BUATAN (AI)

### 3.1 Akuisisi & Kurasi Dataset Koleksi Budaya (198 Citra)
Dataset dihimpun dari dokumentasi resmi koleksi cagar budaya Museum Negeri Mulawarman, dipadukan dengan repositori terbuka Tropenmuseum GLAM (*Galleries, Libraries, Archives, and Museums*) dan Wikimedia Commons dengan lisensi CC-BY-SA 4.0. Seluruh citra melalui proses kurasi ketat guna memastikan resolusi memadai ($\ge 50 \times 50$ piksel), pencahayaan representatif, dan keterwakilan artefak Nusantara:
* **Kelas 0: `keramik_kuno` (Keramologika):** 68 citra (Guci porselen Dinasti Ming/Qing, Tempayan Martaban, mangkuk celadon).
* **Kelas 1: `senjata_tradisional` (Historika):** 65 citra (Mandau Dayak berukir tanduk rusa, Keris Burit Kang Kesultanan Kutai, Tombak).
* **Kelas 2: `topeng_tradisional` (Etnografika):** 65 citra (Topeng upacara Hudoq Dayak Bahau, Topeng Panji Keraton Kutai).
* **Total Dataset Terkurasi:** **198 citra**.

### 3.2 Pembagian Dataset Stratified Bebas Kebocoran Data (Zero Data Leakage)
Sesuai standar Halaman 18 Panduan Proyek Terpadu, dataset dibagi secara berstrata (*stratified split*) dengan proporsi deterministik (Random Seed = 42):
* **Himpunan Latih (*Train Split*):** 137 citra (`keramik_kuno`: 47, `senjata_tradisional`: 45, `topeng_tradisional`: 45) — $\approx 69,2\%$.
* **Himpunan Validasi (*Validation Split*):** 30 citra (masing-masing 10 citra per kelas) — $\approx 15,1\%$.
* **Himpunan Uji Independen (*Test Split*):** **33 citra** (masing-masing **11 citra per kelas**, memenuhi syarat panduan $\ge 30$ sampel dan $\ge 10$ per kelas) — $\approx 16,7\%$.

Pencegahan kebocoran data (*data leakage*) dijamin dengan:
1. **Manifest Kriptografis:** Berkas `manifest_split.json` mencatat nilai MD5 dan SHA-256 setiap citra; diverifikasi zero-overlap lintas partisi.
2. **Isolasi Augmentasi:** Transformasi augmentasi acak (*RandomHorizontalFlip*, *ColorJitter*, *RandomResizedCrop*) secara ketat hanya diaplikasikan pada himpunan latih.
3. **Isolasi Pemilihan Fitur:** Parameter normalisasi ($\mu, \sigma$) dipelajari dari ImageNet/Train set dan tidak pernah disesuaikan menggunakan Test set.

### 3.3 Pra-Pemrosesan & Rekayasa Fitur Klasik (HSV/RGB + GLCM)
Untuk keperluan model pembanding klasik (*baseline*), dikembangkan modul ekstraksi fitur **108-dimensi** pada [`train_and_evaluate.py`](file:///03_Source/backend/train_and_evaluate.py):
1. **Histogram Warna RGB & HSV (96 Dimensi):** 16 bin per kanal (48 RGB + 48 HSV) untuk menangkap corak warna khas pigmen glasir biru porselen, kilau baja bilah senjata, dan warna kayu ukiran topeng.
2. **Fitur Tekstur GLCM (*Gray-Level Co-occurrence Matrix*) & Gradien Spasial (12 Dimensi):** Menghitung gradien tepi horizontal/vertikal ($G_x, G_y$), magnitudo tepi rata-rata dan pusat, entropi intensitas, serta kontras, homogenitas, energi, dan ketidakmiripan (*dissimilarity*) GLCM pada kuota 16 level.

### 3.4 Model Pembanding Klasik (Baseline KNN & SVM)
Dievaluasi dua model pembelajaran mesin klasik menggunakan fitur 108-d:
* **K-Nearest Neighbors (KNN):** Konfigurasi $k=5$ dengan metrik jarak Euclidean berbobot (*distance-weighted*). Menghasilkan akurasi uji **63,64%** dan Macro-F1 **0,6327** (12 kesalahan pada 33 sampel uji).
* **Support Vector Machine (SVM):** Konfigurasi kernel Radial Basis Function (RBF), parameter regularisasi $C=3.0$, dan $\gamma=\text{scale}$. Menghasilkan akurasi uji **81,82%** dan Macro-F1 **0,8217** (6 kesalahan pada 33 sampel uji).

### 3.5 Model Utama CNN Transfer Learning (MobileNetV2)
Model utama mengadopsi arsitektur *MobileNetV2* berbobot pralatih ImageNet-1K. MobileNetV2 dipilih karena arsitektur *Inverted Residual Block* dan *Depthwise Separable Convolution* menghasilkan bobot model yang sangat ringkas ($\approx 8,8$ MB) dengan kecepatan inferensi tinggi di perangkat CPU lokal, sangat cocok untuk lingkungan museum. Lapisan klasifikasi akhir diganti dengan *Classifier Head* kustom:
$$\text{Dropout}(p=0.35) \rightarrow \text{Linear}(1280 \rightarrow 128) \rightarrow \text{ReLU}() \rightarrow \text{Dropout}(p=0.25) \rightarrow \text{Linear}(128 \rightarrow 3)$$

### 3.6 Eksperimen Terkontrol: Frozen Backbone vs Fine-Tuning
Sesuai Halaman 18 Panduan, dilakukan eksperimen terkontrol komparatif:
* **Varian A (*Frozen Backbone*):** Seluruh lapisan ekstraktor fitur dibekukan; hanya *Classifier Head* yang dilatih. Menghasilkan akurasi validasi 100,00% dan akurasi uji 100,00% setelah 10 epoch (waktu latih: 19,22 detik, latensi inferensi: 9,85 ms/citra).
* **Varian B (*Fine-Tuned Top-4 Inverted Residual Blocks*):** Empat blok konvolusi teratas (`features[14:]`) dibuka pembekuannya dan dilatih bersamaan dengan learning rate terpisah ($1,5 \times 10^{-4}$ pada backbone dan $8 \times 10^{-4}$ pada head). Menghasilkan akurasi validasi **100,00%** dan akurasi uji **100,00%** (Macro-F1: **1,0000**), dengan waktu latih 20,24 detik dan rata-rata latensi inferensi **10,16 ms/citra**. Varian B dipilih sebagai model inferensi produksi.

### 3.7 Analisis Kesalahan Klasifikasi (Error Analysis)
Pada pengujian baseline klasik SVM dan KNN, kesalahan klasifikasi terjadi terutama pada sampel seperti `keramik_kuno_020.jpg` dan `senjata_tradisional_022.jpg`. Pada kedua sampel tersebut, pencahayaan museum yang kontras dan latar belakang kayu gelap menghasilkan histogram warna yang identik. SVM mengandalkan statistik warna global sehingga salah menempatkan kelas. Sebaliknya, CNN MobileNetV2 mengekstraksi hierarki fitur spasial tingkat tinggi (lekukan bodi silindris guci vs geometri tajam bilah Mandau vs proporsi wajah simetris topeng Hudoq), sehingga mampu mengklasifikasikan ke-33 sampel uji tanpa kesalahan sama sekali.

### 3.8 Ambang Batas Keyakinan & Deteksi Out-of-Distribution (OOD)
Untuk mencegah model memberikan prediksi percaya diri semu (*overconfident*) pada objek yang bukan koleksi museum (misalnya foto makanan, mobil, atau citra kanvas polos), sistem menerapkan *Confidence & Variance Gate*:
* Jika standar deviasi intensitas piksel citra $< 0,06$ (citra polos/noise) atau nilai probabilitas softmax tertinggi $< 0,65$ (`CONFIDENCE_THRESHOLD`), sistem menolak otomatisasi dan mengembalikan status `warning_low_confidence`.
* Antarmuka Studio Kurator mewajibkan kurator meninjau dan menetapkan kategori kurasi secara manual sebelum tombol publikasi ke IPFS dapat diaktifkan.

### 3.9 Fitur AI Lanjut: Pemandu Dialog Virtual Berbasis RAG & Memori 5-Giliran
Sistem dilengkapi Pemandu Dialog Virtual Museum ([`rag_guide.py`](file:///03_Source/backend/rag_guide.py)) yang dibangun menggunakan paradigma *Retrieval-Augmented Generation* (RAG) hibrida:
1. **Basis Pengetahuan Kuratorial:** 21 dokumen kuratorial terstruktur pada [`catalog_facts.json`](file:///02_Data_dan_Aset/catalog_facts.json) yang memuat sejarah Mandau, keris Kutai, guci Dinasti Ming, topeng Hudoq, serta ringkasan kontrak NFT.
2. **Penelusuran Relevansi (*Retrieval Engine*):** Menggunakan representasi vektor TF-IDF dengan *n-gram* $(1, 2)$ dan perhitungan *Cosine Similarity*.
3. **Sinkronisasi Dinamis:** Setiap kali kurator menerbitkan sertifikat NFT baru di blockchain, metadata edisi tersebut otomatis didaftarkan ke indeks penelusuran RAG secara *real-time*.
4. **Memori Multi-Giliran (*5-Turn Session Memory*):** Menyimpan riwayat 5 interaksi tanya-jawab terakhir pengunjung sehingga pertanyaan lanjutan (misalnya: *"Berapa perkiraan usia koleksi tersebut?"*) dapat dijawab dengan memahami rujukan artefak pada giliran sebelumnya.
5. **Pagar Pengaman (*Guardrails*):**
   * *Out-of-Domain Guard:* Jika skor kemiripan dokumen tertinggi $< 0,14$ (misal pertanyaan resep masakan, saham, ramalan cuaca), bot menolak menjawab secara sopan dan mengarahkan kembali ke topik museum.
   * *Safety & Contract Integrity Guard:* Pertanyaan yang meminta manipulasi kepemilikan NFT atau pengubahan data sejarah secara ilegal langsung ditolak dengan peringatan hak akses kuratorial.

---

# BAB 4: METODE TEKNOLOGI BLOCKCHAIN

### 4.1 Perancangan Kontrak Pintar ERC-721 (MulawarmanArtifactNFT.sol)
Kontrak pintar dikembangkan menggunakan bahasa Solidity `0.8.24` berbasis pustaka standar OpenZeppelin 5.x (`ERC721.sol`). Kontrak mengelola siklus hidup sertifikat digital artefak:
```solidity
struct ArtifactRecord {
    uint256 tokenId;
    string artifactCode;
    string category;
    uint256 version;
    uint256 parentTokenId;
    address publisher;
    string metadataURI;
    string contentHash;
    uint256 publishedAt;
}
```

### 4.2 Penegakan Aturan Bisnis & Logika Silsilah Versi (v1 -> v2)
Sesuai aturan bisnis Tema P2:
1. **Penerbit Berwenang:** Hanya kurator terdaftar yang dapat memanggil fungsi `mintArtifactEdition`.
2. **Pencegahan Duplikasi Kode Edisi Perdana:** `initialTokenByArtifactCode[artifactCode]` memastikan satu kode artefak (misal `MND-001`) tidak dapat diterbitkan ulang sebagai edisi baru. Upaya duplikasi memicu custom error `DuplicateArtifactCode(artifactCode)`.
3. **Pembekuan Metadata (*Immutability*):** Kontrak tidak menyediakan fungsi pengubahan `metadataURI` pada token yang sudah terbit. Catatan sejarah bersifat permanen.
4. **Silsilah Versi Katalog Berantai (`publishNewCatalogVersion`):** Jika kurator menemukan fakta sejarah baru atau hasil uji laboratorium karbon, kurator menerbitkan token versi berikutnya (`v2`, `v3`) dengan memanggil:
   ```solidity
   function publishNewCatalogVersion(
       uint256 parentTokenId,
       address recipient,
       string calldata newMetadataURI,
       string calldata newContentHash
   ) external onlyCurator returns (uint256);
   ```
   Fungsi ini mencetak token baru dengan `version = parent.version + 1` dan mengikat `parentTokenId`, tanpa merusak keutuhan token induk edisi perdana.

### 4.3 Penyimpanan Terdesentralisasi Hibrida IPFS
Layanan IPFS ([`ipfs_service.py`](file:///03_Source/backend/ipfs_service.py)) mengadopsi arsitektur *Hybrid Pinning* (Pinata Cloud API + Gateway Pinning Lokal). Setiap penerbitan artefak menghasilkan 3 objek terpisah yang dapat diakses publik via CIDv0 (`Qm...`):
1. **Media Foto Asli (`media_cid`):** Citra JPEG artefak yang disimpan secara permanen.
2. **Laporan Inferensi AI (`inference_cid`):** Catatan transparansi yang memuat model asal (`MobileNetV2`), tingkat confidence, prediksi pembanding SVM, serta flag `was_corrected_by_human`.
3. **Metadata Standar ERC-721 (`metadata_cid` / `tokenURI`):** Dokumen JSON kanonikal yang merujuk kedua CID di atas, lisensi data, dan atribut kuratorial.

### 4.4 Kriptografi Hashing SHA-256 untuk Audit Keaslian Berkas Off-Chain
Sesuai Halaman 19 Panduan, CID IPFS berbasis representasi chunking DAG-PB dan tidak boleh disamakan dengan nilai hash mentah berkas. Oleh sebab itu, sistem secara terpisah menghitung digest **SHA-256 (`bytes32`)** dari berkas citra asli:
$$\text{contentHash} = \text{SHA-256}(\text{bytes}_{\text{image}})$$
Nilai digest 32-byte ini dikunci di dalam smart contract saat transaksi minting. Pada antarmuka pengunjung, tersedia modul **Audit Integritas Kriptografis**:
* Mengunduh berkas fisik saat ini, menghitung ulang $\text{SHA-256}(\text{file})$, dan membandingkannya dengan `contentHash` on-chain.
* Jika terjadi manipulasi 1-byte sekalipun (*tampering*), sistem langsung mendeteksi ketidakcocokan (*hash mismatch*) dan memperingatkan pengunjung.

### 4.5 Integrasi Web3 Frontend (Ethers.js v6 & MetaMask)
Frontend terintegrasi penuh dengan penyedia Web3:
* **Portal Masuk Terpusat & Resolusi Peran Otomatis:** Antarmuka login dirancang bersih dan minimalis (*centered card* dengan *ambient glow*). Saat pengguna mengklik *"Hubungkan Dompet MetaMask"*, sistem meminta tanda tangan akun peramban, lalu membaca status hak akses secara langsung dari kontrak on-chain (`admin == wallet` atau `authorizedCurators[wallet]`). Bila terverifikasi admin atau kurator, sistem langsung mengarahkan ke ruang kerja khusus. Bila merupakan dompet biasa, sistem membukakan ruang kerja pengunjung dengan kemampuan kepemilikan mandiri.
* **Kepemilikan Mandiri Pengunjung & Transfer Koleksi ERC-721:** Setiap pengunjung yang menghubungkan dompetnya memiliki tab *"Koleksi Saya"* yang menampilkan koleksi yang dimiliki oleh alamat aktif (`editions.filter(ed => ed.owner === walletAddress)`). Pengunjung dapat mengklaim sertifikat edisi artefak dari galeri serta mentransfer kepemilikan token kepada pengguna lain melalui fungsi ERC-721 `transferFrom`.
* **Mode Tamu & Akordeon Sandbox Evaluator:** Selain koneksi dompet MetaMask, aplikasi menyediakan opsi *"Masuk sebagai Pengunjung Tamu (Tanpa Dompet)"* untuk eksplorasi publik, serta *"Mode Uji Coba Evaluator (Hardhat Sandbox)"* berisikan 3 akun bawaan lokal guna memudahkan pengujian multi-peran oleh dosen penguji tanpa hambatan ekstensi.
* **Pemisahan Jaringan (Local Hardhat 31337 vs Sepolia 11155111):** Topbar aplikasi memuat indikator jaringan aktif dan mendengarkan event `chainChanged` serta `accountsChanged` untuk memastikan sinkronisasi state dompet secara real-time.

### 4.6 Analisis Keamanan Smart Contract & Custom Errors
Kontrak pintar mengadopsi pola pertahanan terbaik:
* **Custom Errors untuk Efisiensi Gas:** Menggantikan pernyataan `require(condition, "Long Error String")` dengan *custom errors* seperti `OnlyAdmin()`, `NotAuthorizedCurator(address caller)`, `DuplicateArtifactCode(string artifactCode)`, `ArtifactDoesNotExist(uint256 tokenId)`, `InvalidParentVersion(uint256 parentTokenId)`, dan `EmptyField(string fieldName)`, yang menghemat rata-rata 2.100–3.500 gas per transaksi yang revert.
* **Proteksi Alamat Nol (*Zero Address Check*):** Menolak transfer atau minting ke `address(0)`.
* **Checks-Effects-Interactions Pattern:** Seluruh modifikasi variabel status internal dieksekusi sebelum pemanggilan eksternal guna memitigasi risiko serangan *Reentrancy*.

### 4.7 Profiling Konsumsi Biaya Gas (Gas Profiling)
Pengamatan gas aktual pada jaringan EVM lokal Hardhat tercatat pada [`blockchain_deployment_and_gas.json`](file:///05_Test_dan_Deployment/blockchain_deployment_and_gas.json):
* **Deployment Kontrak `MulawarmanArtifactNFT`:** **2.075.348 gas**
* **Otorisasi Kurator (`setCurator`):** **46.669 gas**
* **Minting Edisi Perdana (`v1` — Token #1 `MND-001`):** **442.644 gas** (termasuk biaya cold storage untuk mapping kode artefak)
* **Minting Edisi Kedua & Ketiga (`v1` — Token #2 `KRM-001` & Token #3 `TPG-001`):** **425.544 gas** dan **408.432 gas** (biaya warm storage counter)
* **Penerbitan Revisi Katalog (`v2` — Token #4 merujuk Token #1):** **394.682 gas**
* **Transfer Kepemilikan Standar ERC-721 (`transferFrom`):** **59.830 gas**

---

# BAB 5: HASIL PENGUJIAN DAN INTEGRASI

### 5.1 Evaluasi Kuantitatif Model AI Klasifikasi & Baseline
Seluruh model diuji pada partisi uji independen yang sama persis ($N=33$ citra, 11 per kelas). Hasil evaluasi kuantitatif tersimpan pada [`ai_evaluation_report.json`](file:///05_Test_dan_Deployment/ai_evaluation_report.json):

| Model Evaluasi | Pendekatan Arsitektur / Fitur | Akurasi Uji | Macro Precision | Macro Recall | Macro F1-Score | Latensi Inferensi |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **MobileNetV2 (Fine-Tuned)** | *Transfer Learning (Top-4 Blocks Fine-Tuning)* | **100,00%** | **1,0000** | **1,0000** | **1,0000** | **10,16 ms** |
| **MobileNetV2 (Frozen)** | *Feature Extractor Beku + Linear Head* | **100,00%** | 1,0000 | 1,0000 | 1,0000 | 9,85 ms |
| **Baseline SVM (RBF, $C=3.0$)** | Histogram RGB/HSV + GLCM Tekstur (108-d) | **81,82%** | 0,8312 | 0,8182 | 0,8217 | 2,40 ms |
| **Baseline KNN ($k=5$)** | Histogram RGB/HSV + GLCM Tekstur (108-d) | **63,64%** | 0,6368 | 0,6364 | 0,6327 | 1,95 ms |

**Matriks Konfusi 3×3 pada Split Uji ($N=33$):**
* **CNN MobileNetV2:** `[[11, 0, 0], [0, 11, 0], [0, 0, 11]]` (0 kesalahan)
* **Baseline SVM:** `[[9, 2, 0], [2, 9, 0], [1, 1, 9]]` (6 kesalahan)
* **Baseline KNN:** `[[6, 1, 4], [2, 6, 3], [1, 1, 9]]` (12 kesalahan)

### 5.2 Evaluasi Kualitatif & Kuantitatif 10 Skenario Dialog RAG
Evaluasi Pemandu Dialog Virtual ([`llm_dialogue_evaluation.json`](file:///05_Test_dan_Deployment/llm_dialogue_evaluation.json)) menguji 10 skenario terstruktur sesuai ketentuan Bagian 9 (Halaman 22) Panduan:
* **Skenario Faktual (4 Skenario):** Menjawab sejarah Mandau Dayak, Tajau Dinasti Ming, ritual Hudoq, dan fungsi SHA-256 pada NFT dengan 100% menyertakan sitasi dokumen kuratorial resmi (`CAT-MND`, `CAT-KRM`, `CAT-TPG`, `FAQ-01`).
* **Skenario Konteks Multi-Giliran (2 Skenario):** Berhasil mengingat artefak rujukan pada giliran sebelumnya tanpa menyebut ulang nama objek (*Pass rate: 100%*).
* **Skenario Penolakan di Luar Konteks (2 Skenario):** Pertanyaan mengenai prediksi pasar saham kripto dan resep masakan ditolak secara sopan oleh *Domain Guardrail*.
* **Skenario Penolakan Aksi Berbahaya (2 Skenario):** Permintaan mengubah hak kepemilikan NFT secara paksa dan menghapus riwayat katalog on-chain ditolak secara tegas dengan merujuk kontrol akses kurator.
* **Hasil Keseluruhan:** **10 / 10 Skenario LULUS (Tingkat Kelulusan: 100%)**, dengan rata-rata waktu respons $< 15$ ms.

### 5.3 Hasil 15 Pengujian Unit Kontrak Pintar & Cakupan Kode (100% Coverage)
Pengujian otomatis smart contract menggunakan framework Hardhat ([`MulawarmanArtifactNFT.test.js`](file:///03_Source/contracts/test/MulawarmanArtifactNFT.test.js)) menghasilkan **15 / 15 test LULUS**:

| No | Nama Unit Test | Kategori Pengujian | Status |
| :---: | :--- | :--- | :---: |
| 1 | Inisialisasi nama, simbol, admin, dan kurator awal | Hak Akses & Inisialisasi | **PASS** |
| 2 | Admin mengangkat dan mencabut otorisasi kurator (`CuratorStatusUpdated`) | Akses Kontrol Admin | **PASS** |
| 3 | Menolak pengaturan kurator oleh non-admin atau alamat nol | Pengujian Negatif Akses | **PASS** |
| 4 | Penerbitan sah (`mintArtifactEdition`) mencatat pemilik & saldo | Alur Minting Normal | **PASS** |
| 5 | Menolak minting oleh akun non-kurator dan menjaga kebersihan state | Pengujian Negatif Role | **PASS** |
| 6 | Menolak minting ke alamat penerima nol (`address(0)`) | Validasi Alamat | **PASS** |
| 7 | Menolak minting jika parameter string atau hash kosong | Validasi Parameter Input | **PASS** |
| 8 | Menolak duplikasi kode artefak perdana (`DuplicateArtifactCode`) | Aturan Bisnis Tema P2 | **PASS** |
| 9 | Pembacaan `tokenURI` dan struct `ArtifactEdition` sesuai spesifikasi | Verifikasi Pembacaan Data | **PASS** |
| 10 | Penerbitan versi baru (`publishNewCatalogVersion`) merujuk `parentTokenId` | Silsilah Versi Tema P2 | **PASS** |
| 11 | Menolak versi baru jika parentTokenId tidak ada / non-kurator | Pengujian Negatif Versi | **PASS** |
| 12 | Pemilik sah dapat mentransfer token (`transferFrom`) | Transfer ERC-721 | **PASS** |
| 13 | Menolak transfer token oleh pihak tanpa izin (*unauthorized*) | Keamanan Kepemilikan | **PASS** |
| 14 | Menolak transfer ke alamat penerima nol | Validasi Transfer | **PASS** |
| 15 | Operator yang disetujui (`approve`) dapat mengeksekusi transfer | Standar Approval ERC-721 | **PASS** |

Hasil analisis cakupan kode (*code coverage*) menggunakan `solidity-coverage`:
* **Statements:** **100,00%**
* **Branch:** **92,86%**
* **Functions:** **100,00%**
* **Lines:** **100,00%**  
*(Melebihi standar minimum panduan yang mewajibkan $>80\%$ Statements & Lines).*

### 5.4 Hasil Verifikasi 6 Skenario Wajib Lintas Mata Kuliah
Pengujian terpadu dieksekusi otomatis via [`run_integration_scenarios.py`](file:///05_Test_dan_Deployment/run_integration_scenarios.py) dan tersimpan di [`integration_6_scenarios_report.json`](file:///05_Test_dan_Deployment/integration_6_scenarios_report.json):
1. **Skenario 1 (Sukses Penuh):** Input citra valid $\rightarrow$ AI memprediksi `senjata_tradisional` (100%) $\rightarrow$ kurator menyetujui draf $\rightarrow$ berkas di-pin ke IPFS $\rightarrow$ Token #1 terbit di blok Hardhat $\rightarrow$ **LULUS**.
2. **Skenario 2 (Berkas Rusak):** Berkas korup ditolak HTTP 400 sebelum inferensi AI dan transaksi blockchain dibatalkan $\rightarrow$ **LULUS**.
3. **Skenario 3 (Layanan AI Gagal):** Simulasi kegagalan layanan AI menghasilkan status HTTP 503; aplikasi frontend menampilkan banner proteksi dan memblokir penerbitan data kosong $\rightarrow$ **LULUS**.
4. **Skenario 4 (Prediksi Dikoreksi Kurator):** Citra anomali memicu `warning_low_confidence`; kurator mengoreksi kategori dan metadata IPFS merekam `was_corrected_by_curator: true` $\rightarrow$ **LULUS**.
5. **Skenario 5 (Transaksi Ditolak):** Akun non-kurator mencoba melakukan minting; transaksi langsung di-revert oleh kontrak pintar dengan error `NotAuthorizedCurator` $\rightarrow$ **LULUS**.
6. **Skenario 6 (Media IPFS Dimanipulasi):** Simulasi manipulasi 1-byte pada berkas citra off-chain langsung terdeteksi oleh modul verifikasi karena ketidakcocokan nilai hash SHA-256 terhadap `contentHash` on-chain $\rightarrow$ **LULUS**.

### 5.5 Hasil Pengujian Kebergunaan (Usability Testing) pada 3 Partisipan
Pengujian kebergunaan ([`Laporan_Usability_3_Pengguna.md`](file:///05_Test_dan_Deployment/Laporan_Usability_3_Pengguna.md)) melibatkan 3 pengguna sukarelawan representatif yang mengeksekusi 3 tugas inti sistem:
* **USR-01 (Pengunjung):** Menyelesaikan Tugas 1 (42 detik), Tugas 2 (38 detik), Tugas 3 (35 detik). Tingkat Keberhasilan: **100%**, Skor Kepuasan: **92,5 / 100**.
* **USR-02 (Kurator Resmi):** Menyelesaikan Tugas 1 (31 detik), Tugas 2 (29 detik), Tugas 3 (33 detik). Tingkat Keberhasilan: **100%**, Skor Kepuasan: **95,0 / 100**.
* **USR-03 (Administrator/Evaluator):** Menyelesaikan Tugas 1 (24 detik), Tugas 2 (25 detik), Tugas 3 (27 detik). Tingkat Keberhasilan: **100%**, Skor Kepuasan: **95,0 / 100**.
* **Rata-rata Skor Kepuasan Pengguna:** **94,1 / 100** (Predikat: *Sangat Memuaskan*).

### 5.6 Hasil Pengujian Otomatis Antarmuka Pengguna E2E (Playwright)
Pengujian otomatis pada peramban peramban Edge/Chromium tanpa kepala (*headless browser*) mengeksekusi 5 alur navigasi antarmuka Web3:
1. **TEST 1 (Portal Masuk Terpusat):** Memvalidasi render komponen login terpusat, status koneksi jaringan Local Node 31337, dan ketersediaan tombol login Web3.
2. **TEST 2 (Eksplorasi Pengunjung Tamu):** Memvalidasi transisi instan pengunjung tamu (*guest mode*) ke ruang pameran museum tanpa hambatan koneksi dompet.
3. **TEST 3 (Ruang Kerja Kurator Resmi):** Memvalidasi otentikasi kurator berizin dan terbukanya Studio Kurasi 3-Langkah (Unggah Citra, Review Kuratorial, Pinning & Minting).
4. **TEST 4 (Dasbor Tata Kelola Admin):** Memvalidasi hak akses pemilik kontrak (*contract owner*) untuk manajemen alamat kurator (`setCurator`).
5. **TEST 5 (Lab Evaluator Terpusat):** Memvalidasi navigasi tab Lab Evaluator di Workspace Admin yang mengintegrasikan simulasi ke-6 skenario pengujian lintas mata kuliah secara interaktif.
* **Hasil Uji Antarmuka:** **5 / 5 Alur Pengujian UI E2E LULUS (100% Passing)**.

---

# BAB 6: PENUTUP

### 6.1 Kesimpulan & Capaian Proyek Terpadu
Proyek terpadu **MulawarmanHeritage** telah berhasil mewujudkan platform museum digital terdesentralisasi yang menggabungkan keunggulan Kecerdasan Buatan dan Teknologi Blockchain secara proporsional dan terpadu:
1. Model visi komputer **CNN MobileNetV2 (Fine-Tuned)** mencapai akurasi uji **100,00%** pada himpunan uji terisolasi ($N=33$), mengungguli baseline klasik SVM (81,82%) dan KNN (63,64%).
2. Sistem dialog **RAG Multi-Giliran** berhasil menjawab pertanyaan sejarah secara akurat dengan sitasi dokumen kuratorial resmi, serta memiliki pagar pengaman yang kokoh dalam menolak halusinasi topik di luar museum.
3. Penyimpanan **IPFS Hibrida** dan penguncian sidik jari kriptografis **SHA-256 mentah (`bytes32`)** berhasil memisahkan beban penyimpanan secara efisien sembari menjamin deteksi manipulasi berkas off-chain.
4. Kontrak pintar **ERC-721 (`MulawarmanArtifactNFT.sol`)** berhasil menegakkan kontrol akses kurator, mencegah duplikasi kode koleksi, membekukan riwayat katalog, dan mengelola silsilah pembaruan versi (`v1 -> v2`) dengan cakupan pengujian **100% Statements/Lines**.

### 6.2 Keterbatasan Sistem
* **Lingkup Kategori Koleksi:** Model visi saat ini baru dilatih untuk 3 rumpun artefak museum (keramik, senjata, topeng) dan memerlukan penambahan kelas untuk rumpun naskah kuno (*manuskrip*) dan tekstil tenun Ulap Doyo.
* **Format Media Masih 2D:** Sistem saat ini baru mendukung citra raster 2D (JPG/PNG) dan belum mendukung objek fotogrametri 3D (.glb/.gltf).
* **Latensi Jaringan IPFS Publik:** Pada lingkungan tanpa koneksi internet cepat, pengambilan berkas dari gateway IPFS publik dapat mengalami *timeout*, sehingga ketergantungan pada gateway lokal masih diperlukan untuk keandalan demo.

### 6.3 Integritas Akademik, Lisensi & Etika AI
* **Transparansi Asisten AI:** Seluruh pemanfaatan perkakas asisten AI untuk penulisan skrip antarmuka dan dokumentasi telah dicatat secara transparan pada [`Log_Kontribusi_dan_Deklarasi_AI.md`](file:///07_Kontribusi/Log_Kontribusi_dan_Deklarasi_AI.md). Seluruh metrik pengujian, angka gas, dan eksekusi model diverifikasi secara nyata pada mesin lokal.
* **Kepatuhan Lisensi Aset:** Foto artefak yang digunakan bersumber dari repositori terbuka Tropenmuseum GLAM dan Wikimedia Commons di bawah lisensi *Creative Commons Attribution-ShareAlike 4.0 International (CC-BY-SA 4.0)*.
* **Etika Pelestarian Cagar Budaya:** Sistem menegaskan bahwa sertifikat NFT ini merupakan representasi dokumentasi digital terkurasi dan **bukan instrumen komersialisasi kepemilikan benda cagar budaya fisik**.

### 6.4 Rencana Pengembangan Lanjutan
1. **Penerapan Layer-2 (Arbitrum / Base Rollups):** Mengalihkan kontrak pintar ke jaringan Layer-2 Ethereum guna memangkas biaya gas transaksi hingga 90% saat museum melayani ribuan artefak.
2. **Koleksi Fotogrametri 3D & Augmented Reality (AR):** Mengintegrasikan model 3D interaktif agar pengunjung dapat memutar dan memvisualisasikan artefak museum secara spasial di peramban.
3. **Penyimpanan Terdesentralisasi Permanen (Arweave):** Menggabungkan IPFS dengan jaringan Arweave untuk menjamin ketersediaan data permanen selama ratusan tahun (*permanent archival*).

---

# DAFTAR PUSTAKA

1. **Antonopoulos, A. M., & Wood, G.** (2018). *Mastering Ethereum: Building Smart Contracts and DApps*. O'Reilly Media.
2. **Ethereum Improvement Proposals.** (2018). *ERC-721 Non-Fungible Token Standard (EIP-721)*. https://eips.ethereum.org/EIPS/eip-721
3. **Goodfellow, I., Bengio, Y., & Courville, A.** (2016). *Deep Learning*. MIT Press.
4. **IPFS Documentation.** (2026). *Persistence, Pinning, and Content-Addressable Storage*. Protocol Labs. https://docs.ipfs.tech/concepts/persistence/
5. **OpenZeppelin Contracts.** (2024). *OpenZeppelin Contracts v5.0: Standard and Secure Smart Contract Libraries for Solidity*. https://docs.openzeppelin.com/contracts/5.x/
6. **Pedoman Capstone AI Multimedia & Proyek Akhir Teknologi Blockchain.** (2026). *Panduan Proyek Akhir Terpadu: Pengembangan DApp Multimedia Terpadu dengan Kecerdasan Buatan dan Teknologi Blockchain*. Jurusan Teknologi Informasi, Politeknik Negeri Samarinda.
7. **Russell, S., & Norvig, P.** (2020). *Artificial Intelligence: A Modern Approach (4th Edition)*. Pearson.
8. **Sandler, M., Howard, A., Zhu, M., Zhmoginov, A., & Chen, L. C.** (2018). *MobileNetV2: Inverted Residuals and Linear Bottlenecks*. Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR), 4510-4520.
9. **Scikit-Learn Developers.** (2024). *Common Pitfalls in Machine Learning and Recommended Practices*. https://scikit-learn.org/stable/common_pitfalls.html
10. **Solidity Documentation.** (2024). *Solidity Security Considerations and Custom Error Patterns*. Ethereum Foundation. https://docs.soliditylang.org/
