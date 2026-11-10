# Portofolio Kriptografi, Penyimpanan IPFS & Smart Contract ERC-721 — Tema P2: Museum Digital Terpadu

Dokumen ini memenuhi ketentuan **Tabel 11 (`04_Portofolio_AI_dan_Blockchain/Blockchain/`)** dan **Bagian 5C & 8B** pada *Panduan Proyek Terpadu AI & Blockchain*.

---

## 1. Integritas Kriptografi SHA-256 & Penyimpanan Off-Chain IPFS

### A. Pemisahan Data *On-Chain* vs *Off-Chain*
Sesuai praktik terbaik rekayasa blockchain (Bagian 5C Hal. 12), berkas gambar resolusi tinggi dan dokumen JSON metadata lengkap **tidak disimpan mentah di dalam storage EVM** karena biaya gas yang sangat mahal ($\approx 20.000$ gas per 32 byte *SSTORE*). Sebagai gantinya:
1. **Off-Chain (Hybrid IPFS Pinning — [`03_Source/backend/ipfs_service.py`](../../03_Source/backend/ipfs_service.py)):**
   * Menyimpan berkas citra artefak (`media_cid`), laporan telemetri AI (`inference_cid`), dan bundel standar ERC-721 (`metadata_cid`).
2. **On-Chain ([`MulawarmanArtifactNFT.sol`](../../03_Source/contracts/contracts/MulawarmanArtifactNFT.sol)):**
   * Hanya menyimpan *pointer* `metadataURI` (`ipfs://<CID>`) dan intisari kriptografi `string contentHash` (`0x` + 64 karakter hex hasil fungsi `SHA-256` atas berkas gambar mentah).

### B. Pembuktian Deteksi Manipulasi 1-Byte (*Tamper Detection*)
Apabila berkas di server atau gateway IPFS dimodifikasi walau hanya 1 byte, nilai digest $\text{SHA-256}(\text{file}')$ akan berubah secara drastis (*avalanche effect*) dan tidak lagi cocok dengan `contentHash` yang tercatat di blok Ethereum. Fitur ini dapat diuji langsung melalui fungsi `verifyArtifactHash(tokenId, candidateHash)` maupun pada tab **Verifikasi Hash & Keamanan** di Workspace Pengunjung.

---

## 2. Analisis Mekanisme Konsensus & Standar Token untuk Museum Digital

| Aspek Evaluasi | Proof of Work (PoW) | Proof of Stake (PoS - Ethereum/Sepolia) | Proof of Authority (PoA - Konsorsium Museum) |
| :--- | :--- | :--- | :--- |
| **Konsumsi Energi** | Sangat tinggi (penambangan komputasi) | Rendah ($\approx 99,95\%$ lebih hemat dari PoW) | Sangat rendah (validator institusi resmi) |
| **Finalitas & Throughput** | Lambat ($\approx 10$ menit - 1 jam) | Cepat ($\approx 12$ detik per blok) | Instan ($1-3$ detik per blok) |
| **Kesesuaian untuk MulawarmanHeritage** | Tidak direkomendasikan | Sangat cocok untuk publikasi sertifikat NFT publik & kolektor global (Sepolia/Mainnet) | Sangat cocok untuk jaringan internal antar-museum nasional & Balai Pelestarian Kebudayaan |

### Mengapa ERC-721 (Non-Fungible Token) dan Bukan ERC-20?
Setiap artefak bersejarah di Museum Mulawarman (seperti *Mandau Pusaka MND-001* atau *Guci Ming KRM-001*) memiliki identitas fisik, silsilah kuratorial, dan nilai sejarah yang **unik serta tidak dapat dipertukarkan secara setara (*non-fungible*)**. Oleh karena itu, standar **ERC-721** digunakan agar setiap `tokenId` merepresentasikan satu edisi sertifikat spesifik lengkap dengan `tokenURI` dan `parentTokenId`.

---

## 3. Audit Keamanan Smart Contract (`MulawarmanArtifactNFT.sol`)

Kontrak pintar telah dirancang dengan perlindungan berlapis:
1. **Kontrol Akses Berbasis Peran (`onlyAdmin` & `onlyCurator`):**
   * Hanya `admin` yang dapat mengatur izin kurator melalui `setCurator(address curator, bool authorized)` (pelanggaran oleh non-admin memicu `OnlyAdmin()`).
   * Hanya alamat wallet yang terdaftar di `mapping(address => bool) public authorizedCurators` yang dapat memanggil `mintArtifactEdition` dan `publishNewCatalogVersion`.
   * Panggilan ilegal dari wallet pengunjung akan langsung memicu *custom error* `NotAuthorizedCurator(msg.sender)` (menghemat gas dibanding `require` string panjang).
2. **Pencegahan Duplikasi & Input Kosong:**
   * Menolak field string kosong (`artifactCode`, `category`, `metadataURI`, `contentHash`) dengan error `EmptyField(string fieldName)`.
   * Menolak pendaftaran kode artefak perdana yang duplikat melalui `DuplicateArtifactCode(string artifactCode)`.
3. **Immutability Sejarah Katalog & Versioning Berantai (`v1 -> v2`):**
   * Kontrak tidak menyediakan fungsi setter untuk menghapus atau menimpa `metadataURI` pada token yang sudah terbit.
   * Jika terdapat koreksi atau temuan penelitian baru, kurator memanggil `publishNewCatalogVersion(parentTokenId, to, newMetadataURI, newContentHash)` yang memvalidasi bahwa `parentTokenId` adalah versi terbaru (`InvalidParentVersion` jika merujuk versi usang) dan menerbitkan token versi baru (`version = parent.version + 1`) sembari mempertahankan keutuhan token induk.
