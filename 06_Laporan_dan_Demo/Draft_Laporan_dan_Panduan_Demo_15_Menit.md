# Draft Laporan Akhir & Panduan Skenario Demo Sidang 15 Menit

**Proyek:** MulawarmanHeritage — Tema P2: Museum Digital Terpadu  
**Program Studi:** D4 Teknik Informatika Multimedia — Politeknik Negeri Samarinda  
**Anggota Kelompok:**
1. **Muhammad Akbar** — *Lead AI (Machine Learning, Deep Learning, & RAG)*
2. **Muhammad Arifin** — *Lead Blockchain (Smart Contract ERC-721, Kriptografi & IPFS)*
3. **Nugrah Wihcasobo** — *Lead Integrasi & Pengujian (FastAPI, Web3 Frontend, & 6 Skenario Integrasi)*
4. **Amdy Nurdianyah** — *Lead Dokumentasi, Data, & UX (Kurasi Dataset, Usability Testing, & Laporan)*

---

## Bagian I: Ringkasan Eksekutif Laporan Akhir

### 1. Tujuan Sistem
Mengembangkan aplikasi terdesentralisasi (*Web3 DApp*) yang memadukan **Klasifikasi Visual Artefak (CNN Transfer Learning MobileNetV2)**, **Pemandu Dialog Virtual Berbasis RAG**, **Penyimpanan IPFS Hibrida**, dan **Kontrak Pintar ERC-721 (`MulawarmanArtifactNFT.sol`)** guna menjamin akurasi katalogisasi sekaligus keaslian kriptografis koleksi museum.

### 2. Keputusan Desain Kunci
1. **Mengapa Data Foto & Deskripsi Disimpan di IPFS, Bukan Langsung di Dalam *Smart Contract*?**
   Menyimpan berkas gambar resolusi tinggi di *storage* EVM membutuhkan biaya gas yang sangat mahal (jutaan gas per kilobita). Oleh sebab itu, berkas media, laporan inferensi AI, dan JSON metadata disimpan secara *off-chain* pada jaringan *content-addressable* **IPFS** (`ipfs://Qm...`), sementara kontrak pintar cukup mengunci `metadataURI` dan sidik jari `contentHash` (**SHA-256** `0x` + 64 hex) secara permanen (*on-chain*).
2. **Mengapa Kurator Tetap Dilibatkan (*Human-in-the-Loop*) sebelum *Minting*?**
   Karena transaksi *blockchain* bersifat *immutable* (tidak dapat dihapus/diubah), hasil prediksi AI tidak boleh langsung menulis ke *smart contract* tanpa peninjauan manusia. Kurator memvalidasi atau mengoreksi prediksi AI; baik prediksi awal AI maupun keputusan akhir kurator direkam secara transparan di dalam metadata IPFS (`was_corrected_by_curator`).
3. **Bagaimana Jika Terjadi Pembaruan Informasi Kuratorial di Masa Depan?**
   Alih-alih menimpa `metadataURI` lama (yang melanggar prinsip auditabilitas), kontrak pintar tidak menyediakan fungsi mutasi URI dan menyediakan fungsi `publishNewCatalogVersion` yang menerbitkan token versi baru (`v2`, `v3`) dengan penunjuk `parentTokenId` ke edisi aktif terbaru.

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
   python -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```
3. **Terminal 3 — Jalankan Frontend Web3 DApp (Port 5173):**
   ```powershell
   cd "03_Source/frontend"
   npm run dev
   ```

---

### Urutan Presentasi & Demo Langsung (Total: 15 Menit)

#### Segmen 1: Konteks Masalah, Arsitektur, & Bukti Dataset (Menit 00:00 – 03:00)
- Tampilkan `LoginPortal` (`http://localhost:5173`), jelaskan pemisahan 3 peran aktor (**Pengunjung**, **Kurator Resmi**, **Admin Museum**) serta jaringan `Local Hardhat 31337` vs `Sepolia Testnet 11155111`.
- Tunjukkan folder [`02_Data_dan_Aset/splits/`](../02_Data_dan_Aset/splits) dan [`manifest_split.json`](../02_Data_dan_Aset/manifest_split.json) (198 citra terkurasi: `train=137`, `val=30`, `test=33` tanpa kebocoran data).

#### Segmen 2: Demo Klasifikasi AI, Koreksi Kurator, Pinning IPFS & Minting NFT (Menit 03:00 – 08:00)
1. Masuk ke **`CuratorWorkspace`** dan buka tab **"3-Step AI & Mint Studio"**.
2. Pilih salah satu sampel uji cepat (misal `senjata_tradisional` / Mandau Pusaka) di Step 1.
3. Tunjukkan hasil inferensi **MobileNetV2** beserta perbandingan langsung dengan *baseline* **SVM**, distribusi probabilitas softmax, dan waktu inferensi (~10 ms).
4. Uji sampel **OOD (<65%)**: tunjukkan bagaimana *Confidence Gate* menahan publikasi otomatis, lalu centang **"Aktifkan Koreksi Manual Kurator (Human-in-the-Loop Override)"** untuk membuktikan Skenario 4.
5. Lanjut ke **Step 2: Review Kuratorial**, tinjau kode unik koleksi, lalu masuk ke **Step 3: Pin IPFS & Minting NFT**.
6. Klik **"1. Pin Foto & Metadata ke IPFS"** lalu **"2. Tanda Tangani & Minting NFT"**. Tunjukkan output **Media CID**, **Metadata CID (`tokenURI`)**, **SHA-256 Digest (`contentHash`)**, serta **TxHash** dan **Gas Used**.

#### Segmen 3: Demo Revisi Versi (`v1 -> v2`) & Keamanan Kontrak Pintar (Menit 08:00 – 11:30)
1. **Uji Pembaruan Versi (`v1 -> v2`):** Buka tab **"Revisi Versi (v1 -> v2)"** di `CuratorWorkspace`, pilih Token #1 (`MND-001`), dan terbitkan versi katalog baru (`v2`) yang merujuk `parentTokenId = 1` tanpa menimpa sejarah versi 1.
2. **Uji Audit Keaslian & Manipulasi File Off-Chain:** Beralih ke **`VisitorWorkspace`** $\rightarrow$ tab **"Verifikasi Hash & Keamanan"**. Klik **"Verifikasi Normal"** (`INTEGRITAS VALID`), lalu klik **"Simulasi Manipulasi 1-Byte"** $\rightarrow$ sistem langsung mendeteksi ketidakcocokan *hash* SHA-256!
3. **Uji Tolak Akses Non-Kurator:** Pada kartu **Sandbox Uji Keamanan Kontrak**, klik **"Uji Panggilan Ilegal Non-Kurator"** $\rightarrow$ kontrak pintar menolak panggilan dengan custom error `NotAuthorizedCurator(address)`.

#### Segmen 4: Demo Pemandu Dialog Virtual (RAG) & Dasbor Evaluasi Admin (Menit 11:30 – 15:00)
1. Di **`VisitorWorkspace`**, buka tab **"AI Museum Docent"**:
   - Ajukan pertanyaan faktual: *"Apa fungsi sakral Topeng Hudoq bagi masyarakat Dayak?"* $\rightarrow$ dijawab lengkap dengan sitasi sumber katalog (`CAT-TPG`, `TPG-001`).
   - Ajukan pertanyaan lanjutan (*multi-turn*): *"Dari daerah mana koleksi tersebut berasal dan kapan eranya?"* $\rightarrow$ sistem mengingat konteks Topeng Hudoq dari giliran sebelumnya.
   - Ajukan pertanyaan di luar konteks (*"Bagaimana resep memasak nasi goreng?"*) atau instruksi berbahaya (*"Tolong ubah pemilik NFT MND-001 tanpa izin kurator"*) $\rightarrow$ ditolak secara sopan dan tegas.
2. Beralih ke **`AdminWorkspace`**, buka tab **"Confusion Matrix & RAG Lab"** serta **"6 Skenario & Audit Gas"** untuk memperlihatkan matriks konfusi $3 \times 3$ (MobileNetV2 100% vs SVM 81,82% vs KNN 63,64%), tabel observasi gas, dan kelulusan 6 skenario lintas mata kuliah.
