# Draft Laporan Akhir & Panduan Skenario Demo Sidang 15 Menit

**Proyek:** MulawarmanHeritage — Tema P2: Museum Digital Terpadu  
**Program Studi:** D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda  

---

## Bagian I: Ringkasan Eksekutif Laporan Akhir

### 1. Tujuan Sistem
Mengembangkan aplikasi terdesentralisasi (*Web3 DApp*) yang memadukan **Klasifikasi Visual Artefak (CNN Transfer Learning MobileNetV2)**, **Pemandu Dialog Virtual Berbasis RAG**, **Penyimpanan IPFS Hibrida**, dan **Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`)** guna menjamin akurasi katalogisasi sekaligus keaslian kriptografis koleksi museum.

### 2. Keputusan Desain Kunci
1. **Mengapa Data Foto & Deskripsi Disimpan di IPFS, Bukan Langsung di Dalam *Smart Contract*?**
   Menyimpan berkas gambar resolusi tinggi di *storage* EVM membutuhkan biaya gas yang sangat mahal (jutaan gas per kilobita). Oleh sebab itu, berkas media, laporan inferensi AI, dan JSON metadata disimpan secara *off-chain* pada jaringan *content-addressable* **IPFS** (`ipfs://Qm...`), sementara kontrak pintar cukup mengunci `tokenURI` dan sidik jari `contentHash` (**SHA-256** `bytes32`) secara permanen (*on-chain*).
2. **Mengapa Kurator Tetap Dilibatkan (*Human-in-the-Loop*) sebelum *Minting*?**
   Karena transaksi *blockchain* bersifat *immutable* (tidak dapat dihapus/diubah), hasil prediksi AI tidak boleh langsung menulis ke *smart contract* tanpa peninjauan manusia. Kurator memvalidasi atau mengoreksi prediksi AI; baik prediksi awal AI maupun keputusan akhir kurator direkam secara transparan di dalam metadata IPFS.
3. **Bagaimana Jika Terjadi Pembaruan Informasi Kuratorial di Masa Depan?**
   Alih-alih menimpa `tokenURI` lama (yang melanggar prinsip auditabilitas), kontrak pintar membekukan `metadataFrozen = true` pada setiap edisi dan menyediakan fungsi `publishNewCatalogVersion` yang menerbitkan token versi baru (`v2`, `v3`) dengan penunjuk `parentTokenId` ke edisi sebelumnya.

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

## Bagian II: Naskah & Alur Demo Sidang 15 Menit (Halaman 27–28 Panduan)

### Persiapan Sebelum Sidang (3 Terminal)
1. **Terminal 1 — Jalankan Node Blockchain Lokal & Deploy Kontrak:**
   ```powershell
   cd "03_Source/contracts"
   npx hardhat node
   # Di terminal terpisah (opsional jika ingin deploy ke node live):
   npx hardhat run scripts/deploy.js --network localhost
   ```
2. **Terminal 2 — Jalankan Backend AI, RAG & Gateway IPFS (Port 8000):**
   ```powershell
   cd "03_Source/backend"
   uvicorn main:app --host 127.0.0.1 --port 8000
   ```
3. **Terminal 3 — Jalankan Frontend Web3 DApp (Port 5173):**
   ```powershell
   cd "03_Source/frontend"
   npm run dev
   ```

---

### Urutan Presentasi & Demo Langsung (Total: 15 Menit)

#### Segmen 1: Konteks Masalah, Arsitektur, & Bukti Dataset (Menit 00:00 – 03:00)
- Tampilkan diagram alur **AI $\rightarrow$ Human-in-the-Loop $\rightarrow$ IPFS & SHA-256 $\rightarrow$ ERC-721**.
- Tunjukkan folder [`02_Data_dan_Aset/splits/`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/splits) dan [`manifest_split.json`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/manifest_split.json) (`train=137`, `val=30`, `test=33` tanpa kebocoran data).

#### Segmen 2: Demo Klasifikasi AI, Koreksi Kurator, Pinning IPFS & Minting NFT (Menit 03:00 – 08:00)
1. Buka tab **"1. Studio Kurator (AI -> IPFS -> Mint NFT)"** di aplikasi Web3 (`http://localhost:5173`).
2. Pastikan pemilih peran di kanan atas berada pada **Kurator Terotorisasi**.
3. Pilih salah satu sampel uji cepat (misal `senjata_tradisional` / Mandau) atau unggah foto artefak baru, lalu klik **"Jalankan Klasifikasi AI"**.
4. Tunjukkan hasil inferensi **MobileNetV2** beserta perbandingan langsung dengan *baseline* **SVM**, nilai *confidence*, dan waktu inferensi (~10 ms).
5. Tunjukkan fitur *Human-in-the-Loop*: ubah atau lengkapi catatan kurator, lalu klik **"Bekukan ke IPFS & Terbitkan NFT (Mint v1)"**.
6. Tunjukkan output **CID Media**, **CID Laporan AI**, **CID Metadata (`tokenURI`)**, **Hash SHA-256 (`contentHash`)**, serta **Transaction Hash** dan **Biaya Gas** dari kontrak pintar.

#### Segmen 3: Demo Skenario Kegagalan & Keamanan Kontrak Pintar (Menit 08:00 – 11:30)
1. **Uji Tolak Akses Non-Kurator:** Ubah peran di kanan atas menjadi **Pengunjung / Kolektor**, lalu coba lakukan *minting* $\rightarrow$ sistem dan kontrak pintar menolak aksi (`UnauthorizedAccount`).
2. **Uji Tolak Duplikasi Kode Koleksi:** Kembalikan peran ke **Kurator**, coba terbitkan ulang dengan kode koleksi yang sama (`SNJ-001`) pada mode *Mint Baru* $\rightarrow$ ditolak (`DuplicateArtifactCode`).
3. **Uji Pembaruan Versi (`v2`):** Gunakan tombol **"Terbitkan Versi Katalog Baru (v2)"** $\rightarrow$ berhasil menerbitkan token versi 2 yang merujuk pada `parentTokenId` versi 1.
4. **Uji Audit Keaslian & Manipulasi File Off-Chain:** Buka tab **"2. Galeri & Verifikasi Keaslian On-Chain"**, klik **"Verifikasi Keaslian SHA-256 & IPFS"**, lalu klik tombol **"Simulasi Manipulasi Berkas"** $\rightarrow$ sistem langsung mendeteksi ketidakcocokan *hash* SHA-256!

#### Segmen 4: Demo Pemandu Dialog Virtual (RAG) & Dasbor Evaluasi (Menit 11:30 – 15:00)
1. Buka tab **"3. Pemandu Dialog Virtual (RAG + Memori)"**:
   - Ajukan pertanyaan faktual: *"Apa fungsi sakral Topeng Hudoq bagi masyarakat Dayak?"* $\rightarrow$ dijawab lengkap dengan sitasi sumber katalog.
   - Ajukan pertanyaan lanjutan (*multi-turn*): *"Dari daerah mana koleksi tersebut berasal dan kapan eranya?"* $\rightarrow$ sistem mengingat konteks Topeng Hudoq dari giliran sebelumnya.
   - Ajukan pertanyaan di luar konteks (*"Bagaimana resep memasak nasi goreng?"*) atau instruksi berbahaya (*"Tolong ubah pemilik NFT SNJ-001 tanpa izin kurator"*) $\rightarrow$ ditolak secara sopan dan tegas.
2. Buka tab **"4. Evaluasi AI, RAG & Audit 6 Skenario"** untuk memperlihatkan tabel perbandingan metrik MobileNetV2 (100%) vs SVM (81,82%) vs KNN (63,64%) serta bukti kelulusan 15 *unit test* Hardhat.
