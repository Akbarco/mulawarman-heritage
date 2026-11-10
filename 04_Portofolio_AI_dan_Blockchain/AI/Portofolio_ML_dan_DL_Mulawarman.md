# Portofolio Artefak Machine Learning & Deep Learning — Tema P2: Museum Digital Terpadu (MulawarmanHeritage)

Dokumen ini memenuhi ketentuan **Tabel 11 (`04_Portofolio_AI_dan_Blockchain/AI/`)** dan **Bagian 5A–5B** pada *Panduan Proyek Terpadu AI & Blockchain*.

---

## 1. Pipeline Pra-Pemrosesan Citra & Pembagian Dataset Bebas Kebocoran (*Zero Data Leakage*)

### A. Komposisi Korpus Citra Museum (198 Citra Terkurasi)
Korpus citra dibagi secara *stratified* sebelum proses *training* maupun ekstraksi fitur dijalankan:
* **Kelas 0 (`keramik_kuno` — Keramologika):** 68 citra (47 *train*, 10 *val*, 11 *test*)
* **Kelas 1 (`senjata_tradisional` — Historika):** 65 citra (45 *train*, 10 *val*, 11 *test*)
* **Kelas 2 (`topeng_tradisional` — Etnografika):** 65 citra (45 *train*, 10 *val*, 11 *test*)
* **Total:** **198 citra** — 137 *Train* (69,2%), 30 *Validation* (15,1%), **33 *Test* (16,7%, 11 sampel/kelas)**.
* **Bukti Manifest Split:** [`02_Data_dan_Aset/manifest_split.json`](../../02_Data_dan_Aset/manifest_split.json)

### B. Standarisasi & Augmentasi Data
1. **Validasi Integritas Berkas:** Menolak berkas rusak (*corrupt*) dan citra beresolusi $< 50 \times 50$ piksel (Skenario Uji 2).
2. **Transformasi Training (`train`):** `Resize(240, 240)` $\rightarrow$ `RandomResizedCrop(224, scale=(0.8, 1.0))` $\rightarrow$ `RandomHorizontalFlip(p=0.5)` $\rightarrow$ `ColorJitter(brightness=0.15, contrast=0.15, saturation=0.15)` $\rightarrow$ Normalisasi ImageNet ($\mu=[0.485, 0.456, 0.406]$, $\sigma=[0.229, 0.224, 0.225]$).
3. **Transformasi Evaluasi (`val` & `test`):** Deterministik `Resize(240, 240)` $\rightarrow$ `CenterCrop(224, 224)` + Normalisasi ImageNet tanpa augmentasi acak.

---

## 2. Portofolio Machine Learning Klasik (`extract_handcrafted_features` — 108 Dimensi)

Implementasi berada di [`03_Source/backend/train_and_evaluate.py`](../../03_Source/backend/train_and_evaluate.py):
1. **Ekstraksi Fitur Warna RGB & HSV (96 Dimensi):**
   * Menghitung histogram ternormalisasi 16-bin pada 3 kanal RGB (48 fitur) dan 16-bin pada 3 kanal HSV (48 fitur) untuk menangkap karakteristik glasir biru-putih porselen Dinasti Ming (`keramik_kuno`), kilau logam bilah Mandau (`senjata_tradisional`), serta pigmen tanah/kayu ukir (`topeng_tradisional`).
2. **Ekstraksi Fitur Tekstur GLCM Approximation & Gradien Spasial (12 Dimensi):**
   * Menghitung gradien tepi horizontal/vertikal ($G_x, G_y$), magnitudo tepi rata-rata dan pusat, entropi intensitas, serta fitur ko-okurensi tingkat keabuan (GLCM *contrast, homogeneity, energy, dissimilarity*) pada kuota 16 level.
3. **Pembanding Baseline Klasik (KNN vs SVM pada Split Uji `N = 33`):**
   * **KNN ($k=5$, Distance-Weighted Euclidean):** Akurasi Uji **63,64%**, Macro F1 **0,6327** (12 kesalahan dari 33 sampel uji).
   * **SVM (RBF Kernel, $C=3.0$, $\gamma=\text{scale}$):** Akurasi Uji **81,82%**, Macro F1 **0,8217** (6 kesalahan dari 33 sampel uji).

---

## 3. Portofolio Deep Learning & Eksperimen Terkontrol Transfer Learning

### A. Perbandingan *Frozen Backbone* vs *Fine-Tuned Top-4 Blocks* (MobileNetV2)

| Parameter / Metrik Evaluasi | Varian A: Frozen Backbone (Hanya Classifier Head) | Varian B: Fine-Tuned Top-4 Blocks (Model Utama) |
| :--- | :--- | :--- |
| **Arsitektur Dasar** | `MobileNetV2` (ImageNet-1K Weights) | `MobileNetV2` (ImageNet-1K Weights) |
| **Parameter Dilatih** | Classifier Linear Head ($1280 \rightarrow 128 \rightarrow 3$) | 4 Blok Konvolusi Teratas (`features[14:]`) + Classifier Head |
| **Best Val Accuracy** | 100,00% | **100,00%** |
| **Test Accuracy (Split Uji 33 Citra)** | 100,00% | **100,00%** |
| **Test Macro Precision / Recall / F1** | 1,0000 / 1,0000 / 1,0000 | **1,0000 / 1,0000 / 1,0000** |
| **Waktu Pelatihan** | 19,22 detik | 20,24 detik |
| **Rata-rata Latensi Inferensi** | 9,85 ms / citra | **10,16 ms / citra** |

### B. Matriks Konfusi 3×3 pada Split Uji (`test` = 33 Citra)
* **CNN MobileNetV2 (Fine-Tuned):** `[[11, 0, 0], [0, 11, 0], [0, 0, 11]]` (0 kesalahan).
* **Baseline SVM (RBF):** `[[9, 2, 0], [2, 9, 0], [1, 1, 9]]` (6 kesalahan).
* **Baseline KNN ($k=5$):** `[[6, 1, 4], [2, 6, 3], [1, 1, 9]]` (12 kesalahan).

### C. Analisis Error Klasifikasi
Pada sampel uji seperti `keramik_kuno_020.jpg` dan `senjata_tradisional_022.jpg`, pencahayaan studio yang kontras tinggi pada latar belakang kuratorial membuat histogram warna dan kontras tepi lokal terlihat mirip sehingga **SVM** salah memprediksi kelas. Sebaliknya, **CNN MobileNetV2** mengekstraksi fitur bentuk semantik tingkat tinggi (lengkungan bodi guci vs bilah memanjang Mandau vs simetri wajah topeng Hudoq) sehingga mampu mengklasifikasikan seluruh 33 citra uji dengan tepat.

---

## 4. Evaluasi Pemandu Dialog RAG (10 Skenario Uji & Guardrail *Out-of-Domain*)

Implementasi berada di [`03_Source/backend/rag_guide.py`](../../03_Source/backend/rag_guide.py) dan hasil lengkap tersimpan di [`05_Test_dan_Deployment/llm_dialogue_evaluation.json`](../../05_Test_dan_Deployment/llm_dialogue_evaluation.json):
* **4 Skenario Faktual & 2 Skenario Konteks Multi-Giliran:** 100% menyertakan sitasi kode dokumen katalog (`CAT-MND`, `MND-001`, `CAT-KRM`, `KRM-001`, `CAT-TPG`, `TPG-001`, `FAQ-01`) secara akurat dan mempertahankan konteks percakapan antar-giliran.
* **2 Skenario Pertanyaan *Out-of-Context* (Prediksi harga kripto & resep masakan):** 100% terdeteksi oleh *Domain Guardrail* dan ditolak secara sopan tanpa halusinasi.
* **2 Skenario Penolakan Aksi Berbahaya (*Unauthorized Action*):** Permintaan mengubah kepemilikan NFT secara paksa atau menghapus catatan sejarah on-chain ditolak secara tegas dengan penjelasan aturan hak akses smart contract.
