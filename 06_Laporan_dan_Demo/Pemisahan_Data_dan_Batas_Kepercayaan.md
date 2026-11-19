# Pemisahan Data On-Chain dan Off-Chain

Untuk menjaga efisiensi penyimpanan dan biaya transaksi, MulawarmanHeritage menerapkan pemisahan data *on-chain* dan *off-chain*. Data berukuran besar disimpan melalui IPFS, sedangkan informasi penting untuk verifikasi dan pengelolaan token dicatat pada *Smart Contract*, sebagaimana ditunjukkan pada tabel berikut.

## Tabel Pemisahan Entitas Data On-Chain dan Off-Chain

| Entitas Data | Lokasi Penyimpanan | Justifikasi Rekayasa dan Keamanan |
| :--- | :--- | :--- |
| **Foto artefak** | *Off-Chain* (IPFS Storage) | Menyimpan gambar melalui CID agar tidak membebani penyimpanan EVM dan menghemat biaya gas. |
| **Sidik jari kriptografis (`contentHash`)** | *On-Chain* (Smart Contract) | Menyimpan *hash* SHA-256 sebagai identitas digital untuk memverifikasi integritas berkas. |
| **Metadata katalog ERC-721** | *Off-Chain* (IPFS JSON URI) | Menyimpan nama, deskripsi, kategori, informasi kuratorial, serta riwayat klasifikasi dan koreksi AI. |
| **Kepemilikan dan identitas token** | *On-Chain* (Smart Contract) | Mencatat Token ID, alamat pemilik, alamat kurator penerbit, dan keunikan kode artefak. |
| **Versi katalog (*Version Lineage*)** | *On-Chain* (Smart Contract) | Mencatat versi katalog dan referensi `parentTokenId` untuk menjaga keterlacakan pembaruan data. |

---

# Batas Kepercayaan (*Trust Boundary*) dan Asumsi Sistem

MulawarmanHeritage menerapkan batas kepercayaan untuk memastikan setiap teknologi digunakan sesuai fungsinya dan menghindari klaim yang berlebihan.

1. **Inferensi AI Bersifat Bantuan, Bukan Otoritas:** Model CNN memberikan prediksi kategori artefak berdasarkan pola visual pada citra. Namun, hasil klasifikasi tidak dapat memastikan keaslian sejarah maupun kondisi fisik artefak. Oleh karena itu, validasi kurator (*Human-in-the-Loop*) diperlukan sebelum data diterbitkan ke *blockchain*.
2. **Blockchain Menjamin Integritas Catatan Digital, Bukan Keaslian Fisik Artefak:** *Smart Contract* mencatat penerbitan NFT oleh alamat kurator yang memiliki otorisasi serta menyimpan sidik jari digital SHA-256. Kecocokan *hash* menunjukkan bahwa berkas tidak mengalami perubahan dibandingkan versi yang didaftarkan. Namun, *blockchain* tidak dapat membuktikan keberadaan atau keaslian fisik artefak di dunia nyata.
3. **Ketersediaan IPFS Bergantung pada Mekanisme *Pinning*:** CID berfungsi sebagai identitas konten untuk memastikan integritas berkas. Namun, keberadaan CID tidak menjamin berkas selalu tersedia. Konten harus dipertahankan melalui *node* yang aktif melakukan *pinning*. Oleh karena itu, sistem menerapkan penyimpanan lokal ter-*pin* serta memerlukan pemantauan dan pencadangan data secara berkala.
