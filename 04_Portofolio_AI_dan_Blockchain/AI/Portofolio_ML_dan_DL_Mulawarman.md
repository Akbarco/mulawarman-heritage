# Portofolio Artefak Machine Learning & Deep Learning — Tema P2: Museum Digital Terpadu (MulawarmanHeritage)

Dokumen ini memenuhi ketentuan **Tabel 11 (`04_Portofolio_AI_dan_Blockchain/AI/`)** dan **Bagian 5A–5B** pada *Panduan Proyek Terpadu AI & Blockchain*.

---

## 1. Pipeline Pra-Pemrosesan Citra & Pembagian Dataset Bebas Kebocoran (*Zero Data Leakage*)

### A. Komposisi Korpus Citra Museum (200 Citra Terkurasi)
Korpus citra dibagi secara *stratified* sebelum proses *training* maupun ekstraksi fitur dijalankan:
* **Kelas 0 (`keramik_kuno` — Keramologika):** 67 citra (46 *train*, 10 *val*, 11 *test*)
* **Kelas 1 (`senjata_tradisional` — Historika):** 67 citra (46 *train*, 10 *val*, 11 *test*)
* **Kelas 2 (`topeng_tradisional` — Etnografika):** 66 citra (45 *train*, 10 *val*, 11 *test*)
* **Total:** 137 *Train* (68,5%), 30 *Validation* (15,0%), 33 *Test* (16,5%).
* **Bukti Manifest Split:** [`02_Data_dan_Aset/dataset_splits_manifest.json`](file:///d:/KULIAH/AI%20BC/02_Data_dan_Aset/dataset_splits_manifest.json)

### B. Standarisasi & Augmentasi Data
1. **Validasi Integritas Berkas:** Menolak berkas rusak (*corrupt*) dan citra beresolusi $< 50 \times 50$ piksel (Skenario Uji 2).
2. **Transformasi Training (`train`):** `Resize(256, 256)` $\rightarrow$ `RandomResizedCrop(224, scale=(0.8, 1.0))` $\rightarrow$ `RandomHorizontalFlip(p=0.5)` $\rightarrow$ `ColorJitter(brightness=0.15, contrast=0.15)` $\rightarrow$ Normalisasi ImageNet ($\mu=[0.485, 0.456, 0.406]$, $\sigma=[0.229, 0.224, 0.225]$).
3. **Transformasi Evaluasi (`val` & `test`):** Deterministik `Resize(224, 224)` + Normalisasi ImageNet tanpa augmentasi acak.

---

## 2. Portofolio Machine Learning Klasik (`extract_handcrafted_features`)

Implementasi berada di [`03_Source/backend/train_and_evaluate.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/train_and_evaluate.py):
1. **Ekstraksi Fitur Warna (HSV & RGB Histogram + Statistik Momen):**
   * Menghitung histogram ternormalisasi pada ruang warna RGB dan HSV untuk menangkap karakteristik glasir biru-putih porselen Dinasti Ming (`keramik_kuno`), kilau logam bilah Mandau (`senjata_tradisional`), serta pigmen tanah/kayu ukir (`topeng_tradisional`).
2. **Ekstraksi Fitur Tekstur & Tepi (GLCM Approximation & Sobel Edge Density):**
   * Menghitung gradien tepi horizontal/vertikal ($G_x, G_y$), kontras ketetanggaan piksel (GLCM *contrast, homogeneity, energy*), dan rasio kepadatan kontur ukiran.
3. **Pembanding Baseline Klasik (KNN vs SVM):**
   * **KNN ($k=5$, Euclidean Distance):** Akurasi Uji **63,64%**, Macro F1 **0,6327** (12 kesalahan dari 33 sampel uji).
   * **SVM (RBF Kernel, $C=5.0$, $\gamma=\text{scale}$):** Akurasi Uji **81,82%**, Macro F1 **0,8217** (6 kesalahan dari 33 sampel uji).

---

## 3. Portofolio Deep Learning & Eksperimen Terkontrol Transfer Learning

### A. Perbandingan *Frozen Backbone* vs *Fine-Tuned Top-4 Blocks* (MobileNetV2)

| Parameter / Metrik Evaluasi | Varian A: Frozen Backbone (Hanya Classifier Head) | Varian B: Fine-Tuned Top-4 Blocks (Model Utama) |
| :--- | :--- | :--- |
| **Arsitektur Dasar** | `MobileNetV2` (ImageNet-1K Weights) | `MobileNetV2` (ImageNet-1K Weights) |
| **Parameter Dilatih** | Classifier Linear Head ($1280 \rightarrow 256 \rightarrow 3$) | 4 Blok Konvolusi Teratas + Classifier Head |
| **Val Accuracy (Epoch 1)** | 73,33% (Macro F1: 0,6706) | **100,00%** (Macro F1: 1,0000) |
| **Test Accuracy (Split Uji 33 Citra)** | 100,00% | **100,00%** |
| **Test Macro Precision / Recall / F1** | 1,0000 / 1,0000 / 1,0000 | **1,0000 / 1,0000 / 1,0000** |
| **Waktu Pelatihan (CPU)** | 79,86 detik | 144,39 detik |
| **Rata-rata Latensi Inferensi** | 59,86 ms / citra | **67,15 ms / citra** |

### B. Matriks Konfusi 3×3 pada Split Uji (`test` = 33 Citra)
* **CNN MobileNetV2 (Fine-Tuned):** `[[11, 0, 0], [0, 11, 0], [0, 0, 11]]` (0 kesalahan).
* **Baseline SVM (RBF):** `[[9, 2, 0], [2, 9, 0], [1, 1, 9]]` (6 kesalahan).
* **Baseline KNN ($k=5$):** `[[6, 1, 4], [2, 6, 3], [1, 1, 9]]` (12 kesalahan).

### C. Analisis Error Klasifikasi
Pada sampel uji seperti `keramik_kuno_020.jpg` dan `senjata_tradisional_022.jpg`, pencahayaan studio yang kontras tinggi pada latar belakang kuratorial membuat histogram warna dan kontras tepi lokal terlihat mirip sehingga **SVM** salah memprediksi kelas. Sebaliknya, **CNN MobileNetV2** mengekstraksi fitur bentuk semantik tingkat tinggi (lengkungan bodi guci vs bilah memanjang Mandau vs simetri wajah topeng Hudoq) sehingga mampu mengklasifikasikan seluruh 33 citra uji dengan tepat.

---

## 4. Evaluasi Pemandu Dialog RAG (10 Skenario Uji & Guardrail *Out-of-Domain*)

Implementasi berada di [`03_Source/backend/rag_guide.py`](file:///d:/KULIAH/AI%20BC/03_Source/backend/rag_guide.py) dan hasil lengkap tersimpan di [`05_Test_dan_Deployment/llm_dialogue_evaluation.json`](file:///d:/KULIAH/AI%20BC/05_Test_dan_Deployment/llm_dialogue_evaluation.json):
* **8 Skenario Pertanyaan Kuratorial & Lintas-Dokumen:** 100% menyertakan sitasi kode dokumen (`DOC-MND`, `DOC-KRM`, `DOC-TPG`, `DOC-BC`) secara akurat.
* **2 Skenario Pertanyaan *Out-of-Domain* (Prediksi saham/kripto & resep masakan/bioskop):** 100% terdeteksi oleh *Confidence & Domain Guardrail* (`retrieval_score < 0.14`) dan ditolak secara sopan tanpa halusinasi.
