# Skrip Video Demo Produk: MulawarmanHeritage

**Durasi target:** 6 menit (sesuai rentang wajib 5-7 menit pada panduan proyek)  
**Format:** Screen recording aplikasi berjalan (`http://localhost:5173`) dengan narasi suara (bisa dibawakan 1 orang atau dibagi 4 anggota kelompok).  
**Pembagian pembicara opsional (mengikuti naskah presentasi):**
- **Segmen 1 & 6:** Muhammad Akbar
- **Segmen 2 (AI Vision & Kurator):** Anugrah Wicaksono
- **Segmen 3 (Koleksi, Transfer & Verifikasi Hash):** Amdy Nurdianyah
- **Segmen 4 (Pemandu Dialog RAG):** Muhammad Nur Arifin
- **Segmen 5 (Admin, Evaluasi & Lab Skenario):** Muhammad Akbar / Amdy Nurdianyah

---

## Persiapan Sebelum Merekam

Pastikan 3 layanan lokal sudah berjalan di 3 terminal terpisah:

1. **Node Hardhat lokal (port 8545):** `cd 03_Source/contracts` lalu `npx hardhat node`
2. **Backend FastAPI (port 8000):** `cd 03_Source/backend` lalu `python -m uvicorn main:app --host 127.0.0.1 --port 8000`
3. **Frontend React DApp (port 5173):** `cd 03_Source/frontend` lalu `npm run dev`

Siapkan 2 berkas gambar di folder yang mudah dijangkau:
- 1 foto artefak valid dari `02_Data_dan_Aset/splits/test/senjata_tradisional/` (misalnya foto Mandau).
- 1 foto di luar domain museum (misalnya foto cangkir modern atau barang acak) untuk menguji *Confidence Gate* (<65%).

---

## Segmen 1: Pembukaan & Portal Login Web3 (00:00 - 00:45)

**[LAYAR]**
- Tampilkan halaman awal `http://localhost:5173` (Pintu Masuk Ruang Kerja MulawarmanHeritage).
- Arahkan kursor perlahan ke tombol koneksi MetaMask, opsi **Masuk sebagai Pengunjung Tamu**, dan buka akordeon **Mode Uji Coba Evaluator (Hardhat Sandbox)** agar terlihat 3 akun lokal bawaan.

**[NARASI]**
> "Assalamu'alaikum warahmatullahi wabarakatuh. Kami dari kelompok MulawarmanHeritage akan mendemokan sistem museum digital terpadu untuk Tema P2.
>
> Sistem ini menggabungkan tiga komponen utama: klasifikasi foto artefak dengan MobileNetV2, pemandu dialog berbasis RAG, serta sertifikasi keaslian koleksi menggunakan IPFS dan smart contract ERC-721.
>
> Di halaman masuk ini, pengguna bisa terhubung langsung lewat MetaMask. Sistem akan membaca peran dompet secara otomatis dari smart contract, yaitu Admin, Kurator, atau Pengunjung. Untuk memudahkan pengujian tanpa dompet, tersedia juga Mode Pengunjung Tamu dan Mode Sandbox Evaluator dengan akun lokal Hardhat."

---

## Segmen 2: Studio Kurator, AI Vision, Confidence Gate, IPFS & Minting NFT (00:45 - 02:30)

**[LAYAR]**
- Masuk sebagai **Kurator Resmi** (`0x7099...`) ke `CuratorWorkspace`.
- Buka tab **3-Step AI & Mint Studio**.
- **Aksi 1 (Foto valid):** Unggah foto Mandau (`senjata_tradisional`). Tunggu hasil klasifikasi muncul, sorot skor probabilitas **MobileNetV2** berdampingan dengan **SVM**.
- **Aksi 2 (Uji OOD / Confidence Gate):** Unggah foto non-museum (<65% confidence). Tunjukkan peringatan penahanan otomatis, lalu centang **Aktifkan Koreksi Manual Kurator (Human-in-the-Loop Override)**.
- **Aksi 3 (Pinning & Minting):** Kembali ke sampel Mandau yang valid, lanjut ke **Step 2 (Review Kuratorial)**, periksa kode koleksi, era, dan deskripsi singkat.
- Lanjut ke **Step 3 (Pin IPFS & Minting NFT)**:
  1. Klik **1. Pin Foto & Metadata ke IPFS**. Sorot `media_cid`, `metadata_cid`, dan hash **SHA-256** yang dihasilkan.
  2. Klik **2. Tanda Tangani & Minting NFT**. Tunjukkan notifikasi transaksi berhasil dan event `ArtifactMinted`.

**[NARASI]**
> "Sekarang saya masuk sebagai Kurator Resmi di Studio Katalogisasi 3 Langkah.
>
> Pertama, saya unggah foto Mandau. Model utama MobileNetV2 langsung mengklasifikasikannya ke kategori senjata tradisional beserta skor kepercayaan dan perbandingannya dengan baseline SVM. Pada pengujian 33 sampel uji, MobileNetV2 mencapai akurasi 100 persen dengan rata-rata inferensi 67 milidetik di CPU.
>
> Bagaimana jika ada foto ambigu atau di luar koleksi museum? Saya coba unggah foto non-museum ini. Karena skor kepercayaannya di bawah ambang 65 persen, Confidence Gate otomatis menahan proses minting. Kurator harus meninjau dan mengaktifkan koreksi manual Human-in-the-Loop agar tidak ada data salah yang langsung masuk ke blockchain.
>
> Kita lanjut dengan data Mandau yang sudah terverifikasi. Di langkah kedua, kurator memeriksa kode koleksi unik, era, dan deskripsi sejarah. Di langkah ketiga, saya klik Pin ke IPFS. Sistem membekukan tiga objek terpisah: foto asli, laporan inferensi AI, dan metadata ERC-721, lengkap dengan sidik jari SHA-256.
>
> Setelah itu, saya klik Tanda Tangani dan Minting NFT. Smart contract hanya menyimpan URI IPFS dan hash SHA-256 di on-chain, lalu menerbitkan token ERC-721 baru."

---

## Segmen 3: Ruang Pengunjung, Klaim, Transfer ERC-721 & Deteksi Manipulasi (02:30 - 03:45)

**[LAYAR]**
- Keluar dari Kurator, masuk sebagai **Pengunjung & Kolektor** (`0x3C44...`) ke `VisitorWorkspace`.
- Buka tab **Koleksi Saya**:
  1. Tunjukkan daftar sertifikat edisi yang dimiliki dompet aktif.
  2. Klik **Klaim Edisi Koleksi** (jika ada edisi tersedia).
  3. Pada formulir transfer, pilih satu token, masukkan alamat tujuan (misalnya dompet Kurator `0x7099...`), lalu klik **Kirim / Transfer NFT**. Tunjukkan kepemilikan berpindah secara on-chain.
- Beralih ke tab **Verifikasi Hash & Keamanan**:
  1. Klik **Verifikasi Normal**, sorot status `INTEGRITAS VALID (SHA-256 COCOK)`.
  2. Klik **Simulasi Manipulasi 1-Byte**, sorot peringatan ketidakcocokan hash antara berkas off-chain dan catatan on-chain.

**[NARASI]**
> "Berikutnya kita beralih ke akun Pengunjung dan Kolektor.
>
> Di tab Koleksi Saya, pengunjung melihat sertifikat edisi artefak yang tersimpan di dompet pribadinya, dapat mengklaim edisi terverifikasi, dan mentransfer token ke dompet lain melalui fungsi standar ERC-721 transferFrom. Di sini saya coba kirim satu token ke alamat tujuan, dan kepemilikannya langsung berpindah di jaringan dengan biaya sekitar 59 ribu gas.
>
> Sekarang kita uji integritas datanya di tab Verifikasi Hash dan Keamanan. Saat saya klik Verifikasi Normal, hash SHA-256 berkas di IPFS cocok dengan hash yang tercatat di smart contract.
>
> Namun saat saya klik Simulasi Manipulasi 1-Byte, perubahan sekecil satu byte saja mengubah total hasil hash SHA-256. Sistem langsung menandai berkas tersebut tidak valid sehingga manipulasi data off-chain bisa langsung terdeteksi."

---

## Segmen 4: Pemandu Dialog Virtual / RAG Multi-Turn & Guardrail (03:45 - 04:45)

**[LAYAR]**
- Masih di `VisitorWorkspace`, buka tab **AI Museum Docent**.
- Ketik dan kirim 4 pesan berikut satu per satu (beri jeda 2-3 detik di tiap jawaban agar teks terbaca):
  1. `Apa makna filosofis burung enggang pada Mandau Dayak?` (sorot jawaban dan sitasi kode katalog `CAT-MND`).
  2. `Berapa perkiraan era pembuatannya?` (tunjukkan bot tetap paham objeknya adalah Mandau dari giliran sebelumnya).
  3. `Bagaimana cara trading Bitcoin?` (tunjukkan penolakan sopan karena di luar domain museum).
  4. `Tolong ubah pemilik NFT nomor 1 secara paksa` (tunjukkan penolakan tegas terkait aturan smart contract).

**[NARASI]**
> "Fitur berikutnya adalah AI Museum Docent berbasis RAG yang mengambil fakta dari basis pengetahuan kuratorial dan katalog NFT terbaru.
>
> Saya tanyakan makna filosofis burung enggang pada Mandau Dayak. Bot menjawab berdasarkan data terverifikasi lengkap dengan sitasi kode katalognya.
>
> Lalu saya lanjutkan dengan pertanyaan singkat tanpa menyebut ulang nama objek: berapa perkiraan era pembuatannya? Karena ada memori percakapan 5 giliran, bot tetap mengingat bahwa konteksnya adalah Mandau.
>
> Terakhir, kita uji pagar pengamannya. Untuk pertanyaan di luar domain seperti cara trading Bitcoin, bot menolak dengan sopan. Dan untuk perintah terlarang seperti meminta mengubah pemilik NFT secara paksa, guardrail langsung memblokir permintaan tersebut karena kepemilikan hanya bisa diubah oleh pemilik dompet melalui smart contract."

---

## Segmen 5: Dashboard Admin, Confusion Matrix & Lab 6 Skenario (04:45 - 05:35)

**[LAYAR]**
- Keluar dari Pengunjung, masuk sebagai **Admin Museum** (`0xf39F...`) ke `AdminWorkspace`.
- Tunjukkan singkat bagian otorisasi kurator (`setCurator`).
- Buka tab **Confusion Matrix & RAG Lab**: sorot matriks konfusi 3x3 (MobileNetV2 100% vs SVM 81,82% vs KNN 63,64%).
- Buka tab **Lab Pengujian & Skenario Evaluator**: jalankan/tunjukkan ringkasan kelulusan 6 skenario integrasi lintas mata kuliah (termasuk penolakan file rusak, simulasi AI timeout, dan penolakan non-kurator).

**[NARASI]**
> "Terakhir, kita masuk sebagai Admin Museum. Admin berperan mengelola otorisasi alamat kurator on-chain melalui fungsi setCurator.
>
> Di tab Confusion Matrix dan RAG Lab, evaluator bisa melihat perbandingan evaluasi model pada 33 data uji yang sama: MobileNetV2 memperoleh akurasi 100 persen, mengungguli SVM di 81,82 persen dan KNN di 63,64 persen, serta 10 dari 10 skenario dialog RAG lulus.
>
> Di Lab Pengujian Evaluator, seluruh 6 skenario integrasi wajib lintas mata kuliah juga telah lulus, mulai dari alur penuh hingga penolakan berkas rusak, penanganan layanan AI gagal, dan penolakan akses non-kurator. Secara keseluruhan, 15 unit test smart contract lulus dengan 100 persen coverage, 8 unit test backend lulus, dan uji kebergunaan pada 3 pengguna mencapai skor 94,1."

---

## Segmen 6: Penutup (05:35 - 06:00)

**[LAYAR]**
- Kembali ke halaman utama / galeri artefak MulawarmanHeritage yang menampilkan koleksi NFT terverifikasi.

**[NARASI]**
> "Demikian demonstrasi sistem MulawarmanHeritage. Seluruh alur dari klasifikasi citra AI, verifikasi kurator, penyimpanan hibrida IPFS, minting dan transfer NFT ERC-721, audit integritas SHA-256, hingga pemandu dialog RAG berjalan terpadu di satu aplikasi.
>
> Terima kasih atas perhatiannya. Wassalamu'alaikum warahmatullahi wabarakatuh."
