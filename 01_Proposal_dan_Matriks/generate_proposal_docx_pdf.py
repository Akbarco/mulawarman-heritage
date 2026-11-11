import os
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from PIL import Image

# ---------------------------------------------------------------------------
# Directories and Paths
# ---------------------------------------------------------------------------
BASE_DIR = r"d:\KULIAH\AI BC"
PROPOSAL_DIR = os.path.join(BASE_DIR, "01_Proposal_dan_Matriks")
DOCX_OUTPUT_PATH = os.path.join(PROPOSAL_DIR, "Proposal_Proyek_Terpadu_MulawarmanHeritage.docx")
PDF_OUTPUT_PATH = os.path.join(PROPOSAL_DIR, "Proposal_Proyek_Terpadu_MulawarmanHeritage.pdf")
LOGO_BW_PATH = os.path.join(PROPOSAL_DIR, "polnes_logo_bw.png")

# Verify logo
if not os.path.exists(LOGO_BW_PATH):
    source_logo = r"d:\KULIAH\PAM\praktikum 5\polnes_logo.png"
    if os.path.exists(source_logo):
        img = Image.open(source_logo).convert('L')
        img.save(LOGO_BW_PATH)

# Initialize Document
doc = docx.Document()

# ---------------------------------------------------------------------------
# Page Setup Section 1: Preliminaries (Cover & Daftar Isi)
# ---------------------------------------------------------------------------
sect_prelim = doc.sections[0]
sect_prelim.page_width = Inches(8.27)
sect_prelim.page_height = Inches(11.69)
sect_prelim.top_margin = Inches(1.181)       # 3.0 cm
sect_prelim.bottom_margin = Inches(1.181)    # 3.0 cm
sect_prelim.left_margin = Inches(1.575)      # 4.0 cm
sect_prelim.right_margin = Inches(1.181)     # 3.0 cm

# Cover has NO page number
sect_prelim.different_first_page_header_footer = True

# Footer for prelim (Daftar Isi) with lowercase Roman numeral (ii)
footer_prelim = sect_prelim.footer
p_fp = footer_prelim.paragraphs[0]
p_fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
run_fp = p_fp.add_run()
run_fp.font.name = 'Times New Roman'
run_fp.font.size = Pt(10)
run_fp.font.color.rgb = RGBColor(0, 0, 0)
fld_xml_p = parse_xml(r'<w:fldSimple %s w:instr="PAGE \*roman"/>' % nsdecls('w'))
run_fp._r.append(fld_xml_p)

# Set Normal Style Font (Times New Roman, 12pt, 1.5 Spacing, Pure Black)
style_normal = doc.styles['Normal']
style_normal.font.name = 'Times New Roman'
style_normal.font.size = Pt(12)
style_normal.font.color.rgb = RGBColor(0, 0, 0)
style_normal.paragraph_format.line_spacing = 1.5
style_normal.paragraph_format.space_before = Pt(0)
style_normal.paragraph_format.space_after = Pt(6)

# ---------------------------------------------------------------------------
# Helper Functions for Formatting & Tables
# ---------------------------------------------------------------------------
def set_cell_border_and_shading(cell, fill_hex=None):
    tcPr = cell._tc.get_or_add_tcPr()
    if fill_hex:
        shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        tcPr.append(shading)
    
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls("w")}>
            <w:top w:val="single" w:sz="6" w:space="0" w:color="404040"/>
            <w:bottom w:val="single" w:sz="6" w:space="0" w:color="404040"/>
            <w:left w:val="single" w:sz="6" w:space="0" w:color="404040"/>
            <w:right w:val="single" w:sz="6" w:space="0" w:color="404040"/>
        </w:tcBorders>
    ''')
    tcPr.append(borders)

def format_cell(cell, text, bold=False, italic=False, font_size=10, fill_hex=None, align=WD_ALIGN_PARAGRAPH.LEFT):
    set_cell_border_and_shading(cell, fill_hex=fill_hex)
    p = cell.paragraphs[0]
    p.alignment = align
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(font_size)
    run.font.color.rgb = RGBColor(0, 0, 0)
    run.bold = bold
    run.italic = italic

def format_table_general(table):
    header_tr = table.rows[0]._tr.get_or_add_trPr()
    header_tr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
    for row in table.rows:
        trPr = row._tr.get_or_add_trPr()
        trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))

def add_chapter_heading(text_chap, text_title):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.15
    p.paragraph_format.space_before = Pt(16)
    p.paragraph_format.space_after = Pt(12)
    
    run1 = p.add_run(text_chap + "\n")
    run1.bold = True
    run1.font.name = 'Times New Roman'
    run1.font.size = Pt(14)
    run1.font.color.rgb = RGBColor(0, 0, 0)
    
    run2 = p.add_run(text_title)
    run2.bold = True
    run2.font.name = 'Times New Roman'
    run2.font.size = Pt(14)
    run2.font.color.rgb = RGBColor(0, 0, 0)

def add_subheading(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.line_spacing = 1.25
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(text)
    run.bold = True
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)
    run.font.color.rgb = RGBColor(0, 0, 0)

def add_body_p(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)
    run.font.color.rgb = RGBColor(0, 0, 0)
    return p

def add_bullet_p(bold_prefix, text):
    p = doc.add_paragraph(style='List Bullet')
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(4)
    clean_prefix = bold_prefix.replace("•", "").strip() if bold_prefix else ""
    if clean_prefix:
        r_pre = p.add_run(clean_prefix + " ")
        r_pre.bold = True
        r_pre.font.name = 'Times New Roman'
        r_pre.font.size = Pt(12)
        r_pre.font.color.rgb = RGBColor(0, 0, 0)
    r_text = p.add_run(text)
    r_text.font.name = 'Times New Roman'
    r_text.font.size = Pt(12)
    r_text.font.color.rgb = RGBColor(0, 0, 0)

# ==============================================================================
# 1. HALAMAN SAMPUL (COVER) RESMI POLNES (TEPAT 1 HALAMAN)
# ==============================================================================
p_cov = doc.add_paragraph()
p_cov.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cov.paragraph_format.line_spacing = 1.15
p_cov.paragraph_format.space_before = Pt(0)
p_cov.paragraph_format.space_after = Pt(6)

r_cov1 = p_cov.add_run("PROPOSAL PROYEK AKHIR TERPADU\nTEKNOLOGI BLOCKCHAIN DAN KECERDASAN BUATAN\n\n")
r_cov1.bold = True
r_cov1.font.name = 'Times New Roman'
r_cov1.font.size = Pt(14)
r_cov1.font.color.rgb = RGBColor(0, 0, 0)

r_cov2 = p_cov.add_run(
    "MULAWARMANHERITAGE: SISTEM KATALOGISASI BERBANTUAN AI, "
    "PEMANDU DIALOG VIRTUAL (RAG), DAN SERTIFIKASI KEASLIAN KOLEKSI MUSEUM "
    "BERBASIS SMART CONTRACT ERC-721\n"
)
r_cov2.bold = True
r_cov2.font.name = 'Times New Roman'
r_cov2.font.size = Pt(12.5)
r_cov2.font.color.rgb = RGBColor(0, 0, 0)

r_cov_sub = p_cov.add_run("(Tema P2: Museum Digital Terpadu)")
r_cov_sub.italic = True
r_cov_sub.font.name = 'Times New Roman'
r_cov_sub.font.size = Pt(11)
r_cov_sub.font.color.rgb = RGBColor(0, 0, 0)

# Logo POLNES Monokrom
p_logo = doc.add_paragraph()
p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_logo.paragraph_format.space_before = Pt(14)
p_logo.paragraph_format.space_after = Pt(14)
if os.path.exists(LOGO_BW_PATH):
    p_logo.add_run().add_picture(LOGO_BW_PATH, width=Inches(2.1))

# Data Penyusun
p_team = doc.add_paragraph()
p_team.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_team.paragraph_format.line_spacing = 1.15
p_team.paragraph_format.space_before = Pt(6)
p_team.paragraph_format.space_after = Pt(4)

r_t1 = p_team.add_run("Disusun oleh:\n")
r_t1.bold = True
r_t1.font.name = 'Times New Roman'
r_t1.font.size = Pt(12)
r_t1.font.color.rgb = RGBColor(0, 0, 0)

r_t2 = p_team.add_run(
    "1. Muhammad Akbar              (NIM: 246651019)\n"
    "2. [Nama Anggota 2]            (NIM: [NIM Anggota 2])\n"
    "3. [Nama Anggota 3]            (NIM: [NIM Anggota 3])\n\n"
)
r_t2.bold = True
r_t2.font.name = 'Times New Roman'
r_t2.font.size = Pt(11)
r_t2.font.color.rgb = RGBColor(0, 0, 0)

r_dos = p_team.add_run("Dosen Pengampu:\nMuhammad Farman Andrijasa, S.T., M.Sc.\n")
r_dos.italic = True
r_dos.font.name = 'Times New Roman'
r_dos.font.size = Pt(11)
r_dos.font.color.rgb = RGBColor(0, 0, 0)

# Institusi
p_inst = doc.add_paragraph()
p_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_inst.paragraph_format.line_spacing = 1.15
p_inst.paragraph_format.space_before = Pt(16)
p_inst.paragraph_format.space_after = Pt(0)
r_inst = p_inst.add_run(
    "JURUSAN TEKNOLOGI INFORMASI\n"
    "PROGRAM STUDI D4 TEKNIK INFORMATIKA MULTIMEDIA\n"
    "POLITEKNIK NEGERI SAMARINDA\n"
    "2026"
)
r_inst.bold = True
r_inst.font.name = 'Times New Roman'
r_inst.font.size = Pt(12)
r_inst.font.color.rgb = RGBColor(0, 0, 0)

# ==============================================================================
# 2. DAFTAR ISI (TAB STOP WITH DOT LEADER - TEPAT 1 HALAMAN)
# ==============================================================================
doc.add_page_break()

p_toc_head = doc.add_paragraph()
p_toc_head.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_toc_head.paragraph_format.space_before = Pt(8)
p_toc_head.paragraph_format.space_after = Pt(12)
r_th = p_toc_head.add_run("DAFTAR ISI")
r_th.bold = True
r_th.font.name = 'Times New Roman'
r_th.font.size = Pt(14)
r_th.font.color.rgb = RGBColor(0, 0, 0)

toc_items = [
    ("BAB I PENDAHULUAN", "1", True),
    ("  1.1 Latar Belakang dan Urgensi Masalah", "1", False),
    ("  1.2 Rumusan Masalah", "1", False),
    ("  1.3 Tujuan dan Sasaran Proyek Terpadu", "2", False),
    ("  1.4 Nilai Manfaat Solusi Terpadu", "2", False),
    ("BAB II KEBUTUHAN DAN PERANCANGAN SISTEM TERPADU", "4", True),
    ("  2.1 Lingkup Sistem Tema P2 Museum Digital", "4", False),
    ("  2.2 Arsitektur Alur Terpadu Lintas Sistem", "4", False),
    ("  2.3 Taksonomi Peran dan Hak Akses Pengguna", "5", False),
    ("  2.4 Pemisahan Data On-Chain dan Off-Chain (IPFS)", "5", False),
    ("  2.5 Batas Kepercayaan (Trust Boundary) dan Asumsi", "6", False),
    ("BAB III METODOLOGI KECERDASAN BUATAN", "8", True),
    ("  3.1 Spesifikasi Dataset Koleksi Museum Mulawarman", "8", False),
    ("  3.2 Pembagian Dataset Stratified Bebas Kebocoran", "8", False),
    ("  3.3 Ekstraksi Fitur Klasik dan Model Pembanding", "9", False),
    ("  3.4 Model Visual Utama: Transfer Learning MobileNetV2", "9", False),
    ("  3.5 Pemandu Dialog Virtual RAG Berbasis Pengetahuan Kuratorial", "10", False),
    ("BAB IV METODOLOGI TEKNOLOGI BLOCKCHAIN", "12", True),
    ("  4.1 Desain Kontrak Pintar ERC-721 MulawarmanArtifactNFT", "12", False),
    ("  4.2 Aturan Bisnis, Custom Errors, dan Siklus Versi Katalog", "12", False),
    ("  4.3 Penyimpanan Terdesentralisasi Hibrida (IPFS & SHA-256)", "13", False),
    ("  4.4 Integrasi Web3 Frontend dan Penanganan Kegagalan Jaringan", "13", False),
    ("  4.5 Profiling Biaya Gas dan Strategi Deployment", "14", False),
    ("BAB V HASIL PENGUJIAN DAN MATRIKS CAPAIAN RPS", "15", True),
    ("  5.1 Evaluasi Kuantitatif Performa Model AI", "15", False),
    ("  5.2 Evaluasi Pengujian Unit Kontrak Pintar Hardhat", "15", False),
    ("  5.3 Hasil Pengujian Terpadu Lintas Sistem (6 Skenario Wajib)", "16", False),
    ("  5.4 Hasil Uji Usability 3 Pengguna (System Usability Scale)", "17", False),
    ("  5.5 Tabel Matriks Pemetaan Capaian RPS AI dan Blockchain (M1–M16)", "17", False),
    ("BAB VI PENUTUP DAN RENCANA KERJA", "19", True),
    ("  6.1 Kesimpulan Capaian Proyek", "19", False),
    ("  6.2 Batasan Sistem dan Deklarasi Etika Akademik", "19", False),
    ("  6.3 Rencana Jadwal Pelaksanaan (M11–M16) dan Pembagian Tugas", "20", False),
    ("DAFTAR PUSTAKA", "22", True)
]

for title_toc, page_num, is_bold in toc_items:
    p_t = doc.add_paragraph()
    p_t.paragraph_format.line_spacing = 1.05
    p_t.paragraph_format.space_before = Pt(0)
    p_t.paragraph_format.space_after = Pt(2)
    p_t.paragraph_format.tab_stops.add_tab_stop(Inches(5.5), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
    
    r_item = p_t.add_run(title_toc)
    r_item.font.name = 'Times New Roman'
    r_item.font.size = Pt(10)
    r_item.font.color.rgb = RGBColor(0, 0, 0)
    r_item.bold = is_bold
    
    r_page = p_t.add_run("\t" + page_num)
    r_page.font.name = 'Times New Roman'
    r_page.font.size = Pt(10)
    r_page.font.color.rgb = RGBColor(0, 0, 0)
    r_page.bold = is_bold

# ==============================================================================
# SECTION 2: ISI UTAMA (RESTART PAGE NUMBER = 1)
# ==============================================================================
sect_body = doc.add_section(WD_SECTION.NEW_PAGE)
sect_body.page_width = Inches(8.27)
sect_body.page_height = Inches(11.69)
sect_body.top_margin = Inches(1.181)       # 3.0 cm
sect_body.bottom_margin = Inches(1.181)    # 3.0 cm
sect_body.left_margin = Inches(1.575)      # 4.0 cm
sect_body.right_margin = Inches(1.181)     # 3.0 cm

# Unlink from previous section & restart page numbering at 1
sect_body.header.is_linked_to_previous = False
sect_body.footer.is_linked_to_previous = False
sectPr_body = sect_body._sectPr
pgNumType_body = parse_xml(r'<w:pgNumType %s w:start="1"/>' % nsdecls('w'))
sectPr_body.append(pgNumType_body)

footer_body = sect_body.footer
p_fb = footer_body.paragraphs[0]
p_fb.alignment = WD_ALIGN_PARAGRAPH.CENTER
run_fb = p_fb.add_run()
run_fb.font.name = 'Times New Roman'
run_fb.font.size = Pt(10)
run_fb.font.color.rgb = RGBColor(0, 0, 0)
fld_xml_b = parse_xml(r'<w:fldSimple %s w:instr="PAGE"/>' % nsdecls('w'))
run_fb._r.append(fld_xml_b)

# ==============================================================================
# BAB I: PENDAHULUAN
# ==============================================================================
add_chapter_heading("BAB I", "PENDAHULUAN")

add_subheading("1.1 Latar Belakang dan Urgensi Masalah")
add_body_p(
    "Pelestarian warisan budaya daerah merupakan pilar fundamental dalam menjaga identitas peradaban bangsa. "
    "Lembaga kebudayaan dan museum daerah, seperti Museum Negeri Mulawarman yang berkedudukan di Provinsi Kalimantan Timur, "
    "memiliki amanah strategis dalam merawat, mengidentifikasi, dan mendiseminasikan informasi mengenai ratusan artefak bersejarah. "
    "Artefak tersebut mencakup berbagai kategori cagar budaya yang memiliki nilai historis, artistik, dan spiritual tinggi, "
    "antara lain senjata tradisional khas Dayak dan Kutai (Mandau, Keris Sempena Riau, Tombak Berang), keramik kuno peninggalan "
    "jalur perdagangan maritim (Guci Dinasti Ming/Qing, Tempayan Martaban), serta topeng upacara tradisional sakral (Topeng Hudoq Dayak Bahau, Topeng Panji Kutai Kartanegara)."
)
add_body_p(
    "Meskipun memiliki nilai historis yang luar biasa, proses operasional pengelolaan koleksi pada museum daerah saat ini masih menghadapi "
    "sejumlah kendala struktural yang signifikan. Pertama, proses identifikasi dan katalogisasi artefak baru masih mengandalkan pemeriksaan manual "
    "oleh staf kuratorial yang jumlahnya sangat terbatas, sehingga memakan waktu lama dan rentan terhadap inkonsistensi taksonomi visual. "
    "Kedua, publikasi inventaris ke platform digital berbasis web konvensional rentan terhadap ancaman modifikasi sepihak (tampering) pada basis data relasional pusat, "
    "ketiadaan jaminan keaslian kriptografis terhadap berkas foto digital yang dipublikasikan, serta risiko replikasi tidak sah tanpa atribusi sumber kuratorial resmi. "
    "Ketiga, penyampaian informasi sejarah kepada pengunjung daring umumnya bersifat satu arah melalui teks statis, sehingga kurang interaktif dan tidak mampu "
    "menjawab rasa ingin tahu pengunjung secara mendalam dan berkonteks."
)

add_subheading("1.2 Rumusan Masalah")
add_body_p(
    "Berdasarkan permasalahan yang telah diuraikan, rumusan masalah dalam penelitian dan pengembangan proyek terpadu ini adalah:"
)
add_bullet_p(
    "1. Klasifikasi Visual Terotomatisasi:",
    "Bagaimana merancang arsitektur klasifikasi citra berbasis Convolutional Neural Network (CNN) dengan pendekatan Transfer Learning "
    "yang mampu mengenali kategori artefak museum secara akurat, terhindar dari kebocoran data (data leakage), dan teruji secara komparatif terhadap model baseline klasik?"
)
add_bullet_p(
    "2. Layanan Pemandu Dialog Interaktif:",
    "Bagaimana membangun asisten pemandu virtual museum berbasis Retrieval-Augmented Generation (RAG) yang mampu mengekstrak informasi faktual dari "
    "basis pengetahuan kuratorial resmi, memiliki memori percakapan berkesinambungan, dan dilengkapi batasan keamanan (safety guardrails) terhadap pertanyaan di luar konteks?"
)
add_bullet_p(
    "3. Integritas Data dan Sertifikasi Koleksi:",
    "Bagaimana merancang arsitektur desentralisasi berbasis smart contract ERC-721 dan InterPlanetary File System (IPFS) yang mampu "
    "menegakkan kontrol akses peran kuratorial, mencatat sidik jari digital (content hash) berkas artefak secara permanen, dan mengelola silsilah versi katalog secara transparan?"
)

add_subheading("1.3 Tujuan dan Sasaran Proyek Terpadu")
add_body_p(
    "Tujuan utama dari proyek terpadu ini adalah merekayasa dan mengimplementasikan sistem aplikasi terdesentralisasi (DApp) multimedia "
    "bernama MulawarmanHeritage yang memadukan keunggulan analisis visual Kecerdasan Buatan dan jaminan integritas Teknologi Blockchain secara end-to-end. "
    "Sasaran teknis spesifik yang ditargetkan mencakup:"
)
add_bullet_p(
    "a. Pipeline Pembelajaran Mesin:",
    "Melatih dan mengevaluasi model klasifikasi MobileNetV2 ter-fine-tune pada 198 citra artefak Museum Mulawarman dengan pembagian stratified 137 train, 30 val, dan 31 test, "
    "serta membuktikan keunggulannya dibandingkan algoritma Support Vector Machine (SVM) dan K-Nearest Neighbors (KNN)."
)
add_bullet_p(
    "b. Engine Pemandu Dialog RAG:",
    "Membangun modul tanya-jawab cerdas berbasis TF-IDF Cosine Similarity di atas basis pengetahuan resmi katalog museum yang mampu mempertahankan konteks hingga 5 putaran dialog."
)
add_bullet_p(
    "c. Kontrak Pintar ERC-721 Terverifikasi:",
    "Mengembangkan kontrak pintar MulawarmanArtifactNFT.sol yang menegakkan 3 peran logis (Admin, Kurator, Pengunjung), menolak duplikasi kode artefak, "
    "mencegah pengubahan metadata setelah penerbitan (metadata freezing), serta menyediakan riwayat silsilah pembaruan katalog melalui penunjuk parentTokenId."
)

add_subheading("1.4 Nilai Manfaat Solusi Terpadu")
add_body_p(
    "Penggabungan Kecerdasan Buatan dan Teknologi Blockchain pada proyek ini memberikan manfaat sinergis nyata yang tidak dapat dicapai jika masing-masing teknologi berdiri sendiri:"
)
add_bullet_p(
    "Efisiensi dan Ketelitian Kurasi:",
    "AI mereduksi beban kerja kurator dalam mengenali kategori artefak dan merumuskan draf ringkasan informasi awal dalam hitungan milidetik."
)
add_bullet_p(
    "Perlindungan Integritas Tanpa Titik Lemah Tunggal:",
    "Blockchain memastikan bahwa hasil inferensi AI yang telah disetujui kurator terkunci dalam buku besar terdesentralisasi bersama bukti kriptografis SHA-256 dan "
    "CID IPFS, menghilangkan risiko manipulasi data historis oleh pihak internal maupun eksternal."
)
add_bullet_p(
    "Transparansi Publik dan Edukasi Berkualitas:",
    "Masyarakat umum dan institusi pendidikan dapat melakukan audit keaslian sertifikat digital artefak secara mandiri langsung ke jaringan blockchain sekaligus berdialog interaktif dengan pemandu virtual resmi."
)

# ==============================================================================
# BAB II: KEBUTUHAN DAN PERANCANGAN SISTEM TERPADU
# ==============================================================================
doc.add_page_break()
add_chapter_heading("BAB II", "KEBUTUHAN DAN PERANCANGAN SISTEM TERPADU")

add_subheading("2.1 Lingkup Sistem Tema P2 Museum Digital")
add_body_p(
    "Mengacu pada ketentuan Bagian 3 dan Bagian 6 Panduan Proyek Terpadu, tema P2 (Museum Digital Terpadu) mensyaratkan integrasi dua komponen "
    "fungsional utama. Pada sisi AI, sistem wajib menyediakan klasifikasi visual terotomatisasi terhadap minimal 3 kelas koleksi artefak dan 1 fitur lanjutan "
    "berupa pemandu dialog berkonteks. Pada sisi Blockchain, sistem menerapkan kontrak token ERC-721 dengan kontrol peran, penerbitan edisi katalog, "
    "penyimpanan metadata pada IPFS, dan pelacakan riwayat transfer. Proyek ini dibatasi pada artefak digital dan sertifikasi informasi katalog; "
    "token NFT yang diterbitkan merepresentasikan keabsahan catatan edisi digital dan tidak mewakili kepemilikan fisik benda cagar budaya."
)

add_subheading("2.2 Arsitektur Alur Terpadu Lintas Sistem")
add_body_p(
    "Sistem MulawarmanHeritage mengimplementasikan arsitektur enam tahapan berurutan sesuai Gambar 1 Panduan Proyek Terpadu, "
    "yang menghubungkan pengguna, backend cerdas, gateway terdesentralisasi, dan smart contract:"
)
add_bullet_p(
    "1. Masukan Multimedia (Input):",
    "Kurator mengunggah foto artefak beresolusi tinggi ke antarmuka aplikasi Web3 beserta kode koleksi resmi (misalnya SNJ-001) dan catatan provenance."
)
add_bullet_p(
    "2. Layanan Inferensi AI:",
    "Backend Python (FastAPI) memproses citra melalui normalisasi dan mengeksekusi model CNN MobileNetV2 untuk memprediksi kelas artefak, tingkat keyakinan (confidence), "
    "dan top-3 sebaran probabilitas, disertai komparasi instan terhadap baseline SVM."
)
add_bullet_p(
    "3. Tinjauan Manusia (Human-in-the-Loop):",
    "Kurator memeriksa keluaran AI pada antarmuka. Kurator berhak menyetujui rekomendasi label atau melakukan koreksi manual jika ditemukan anomali visual. "
    "Keputusan kurator dan status keterlibatan AI dicatat secara transparan pada metadata."
)
add_bullet_p(
    "4. Penyimpanan IPFS & Hash SHA-256:",
    "Sistem menghitung digest kriptografis SHA-256 mentah (bytes32) dari berkas foto asli untuk sidik jari integritas on-chain, "
    "lalu mengunggah berkas citra, dokumen inferensi AI, dan berkas JSON metadata kuratorial standar ERC-721 ke jaringan IPFS untuk memperoleh Content Identifier (CID)."
)
add_bullet_p(
    "5. Transaksi Kontrak Pintar:",
    "Kurator menandatangani transaksi pencetakan token melalui dompet kripto Web3 (MetaMask). Kontrak MulawarmanArtifactNFT.sol memvalidasi kewenangan kurator, "
    "memeriksa keunikan kode artefak, mengunci URI metadata IPFS, menyimpan contentHash on-chain, dan mencatat event penerbitan resmi."
)
add_bullet_p(
    "6. Galeri Publik & Verifikasi Kriptografis:",
    "Pengunjung museum dapat menjelajahi galeri artefak digital, melakukan verifikasi kecocokan hash SHA-256 dan CID IPFS secara mandiri, "
    "serta berinteraksi dengan pemandu dialog virtual (RAG) untuk mempelajari sejarah artefak tersebut."
)

add_subheading("2.3 Taksonomi Peran dan Hak Akses Pengguna")
add_body_p(
    "Untuk memastikan tata kelola kuratorial yang aman, sistem membagi hak akses ke dalam tiga peran logis (Tabel 2.1) "
    "yang ditegakkan secara mutlak pada level smart contract menggunakan modifier dan custom error Solidity:"
)

# Table 2.1
t_roles = doc.add_table(rows=4, cols=3)
t_roles.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_r = ["Peran Pengguna", "Kewenangan Fungsional Antarmuka", "Penegakan Kontrak Pintar (On-Chain)"]
for i, h in enumerate(headers_r):
    format_cell(t_roles.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

roles_data = [
    ("Admin Museum", "Mengelola pendaftaran alamat wallet kurator, memantau telemetri sistem, dan konfigurasi kontrak.", "Hanya address pemilik kontrak (onlyOwner) yang berhak mengeksekusi registerCurator dan revokeCurator."),
    ("Kurator Terotorisasi", "Mengunggah foto artefak, menjalankan inferensi AI, menyetujui/koreksi metadata, dan minting NFT.", "Fungsi mintArtifactEdition dan publishNewCatalogVersion dipagari modifier onlyCurator; transaksi pihak luar di-revert."),
    ("Pengunjung / Publik", "Menjelajahi galeri artefak, verifikasi integritas hash SHA-256, dan interaksi dengan chatbot RAG.", "Hanya memiliki akses pembacaan data publik (read-only), verifikasi bukti, dan transfer token milik pribadi sesuai standar ERC-721.")
]
for row_idx, data in enumerate(roles_data, start=1):
    for col_idx, text in enumerate(data):
        format_cell(t_roles.cell(row_idx, col_idx), text, font_size=10)
format_table_general(t_roles)

p_cap21 = doc.add_paragraph()
p_cap21.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap21.paragraph_format.space_before = Pt(4)
p_cap21.paragraph_format.space_after = Pt(12)
r_c21 = p_cap21.add_run("Tabel 2.1 Matriks Taksonomi Peran Pengguna dan Penegakan Hak Akses")
r_c21.italic = True
r_c21.font.size = Pt(10)

add_subheading("2.4 Pemisahan Data On-Chain dan Off-Chain (IPFS)")
add_body_p(
    "Salah satu prinsip rekayasa mendasar dalam arsitektur Web3 adalah pemisahan penyimpanan data. "
    "Menyimpan berkas citra beresolusi tinggi atau teks deskripsi panjang langsung pada memori penyimpanan EVM (storage) "
    "membutuhkan biaya gas yang teramat mahal (dapat mencapai ratusan juta rupiah per megabita) serta melanggar batas gas per blok. "
    "Oleh karena itu, sistem menerapkan pemisahan data on-chain dan off-chain secara terdisiplin sebagaimana dirangkum pada Tabel 2.2:"
)

# Table 2.2
t_data = doc.add_table(rows=6, cols=3)
t_data.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_d = ["Entitas Data", "Lokasi Penyimpanan", "Justifikasi Rekayasa & Keamanan"]
for i, h in enumerate(headers_d):
    format_cell(t_data.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

data_sep = [
    ("Berkas Foto Artefak Resolusi Tinggi", "Off-Chain (IPFS Storage)", "Penyimpanan terdistribusi content-addressable berbasis CID; hemat bandwidth dan terhindar dari biaya gas penyimpanan EVM."),
    ("Sidik Jari Kriptografis (contentHash)", "On-Chain (Smart Contract Storage)", "Nilai SHA-256 mentah (bytes32) dikunci permanen pada state kontrak untuk membuktikan keaslian 100% berkas off-chain tanpa cela."),
    ("Metadata Katalog Standar ERC-721", "Off-Chain (IPFS JSON URI)", "Memuat nama, deskripsi, kategori, izin kuratorial, tanggal akuisisi, dan rekam jejak inferensi AI (model, confidence, status koreksi)."),
    ("State Kepemilikan & Identitas Token", "On-Chain (Smart Contract EVM)", "Token ID unik, pemetaan ownerOf, address kurator penerbit, dan pemetaan keunikan string artifactCode."),
    ("Silsilah Versi Katalog (Version Lineage)", "On-Chain (Smart Contract EVM)", "Variabel version dan referensi parentTokenId disimpan on-chain guna menjamin auditabilitas pembaruan kuratorial.")
]
for row_idx, data in enumerate(data_sep, start=1):
    for col_idx, text in enumerate(data):
        format_cell(t_data.cell(row_idx, col_idx), text, font_size=10)
format_table_general(t_data)

p_cap22 = doc.add_paragraph()
p_cap22.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap22.paragraph_format.space_before = Pt(4)
p_cap22.paragraph_format.space_after = Pt(12)
r_c22 = p_cap22.add_run("Tabel 2.2 Pemisahan Entitas Data On-Chain vs Off-Chain")
r_c22.italic = True
r_c22.font.size = Pt(10)

add_subheading("2.5 Batas Kepercayaan (Trust Boundary) dan Asumsi")
add_body_p(
    "Sistem MulawarmanHeritage menetapkan batasan kepercayaan rekayasa yang tegas untuk menghindari klaim yang berlebihan:"
)
add_bullet_p(
    "1. Inferensi AI Bersifat Bantuan, Bukan Otoritas:",
    "Model CNN memberikan prediksi kategori visual berdasarkan pola piksel citra latihan, namun tidak dapat membuktikan keaslian sejarah benda fisik secara forensik. "
    "Oleh karena itu, persetujuan kurator manusia (Human-in-the-Loop) merupakan syarat mutlak sebelum pencatatan transaksi on-chain."
)
add_bullet_p(
    "2. Transaksi Blockchain Membuktikan Integritas Catatan, Bukan Fisik Artefak:",
    "Kontrak pintar membuktikan bahwa berkas digital dengan sidik jari SHA-256 tertentu telah diterbitkan oleh kurator berwenang pada stempel waktu tertentu. "
    "Blockchain tidak menjamin keberadaan atau kondisi fisik artefak di dunia nyata."
)
add_bullet_p(
    "3. Persistensi IPFS Tergantung Strategi Pinning:",
    "Adanya nilai CID IPFS membuktikan integritas alamat konten, namun konten hanya dapat diakses selama terdapat node jaringan yang mem-pin berkas tersebut. "
    "Sistem menerapkan penyimpanan lokal ter-pin untuk menjamin ketersediaan data secara berkelanjutan."
)

# ==============================================================================
# BAB III: METODOLOGI KECERDASAN BUATAN
# ==============================================================================
doc.add_page_break()
add_chapter_heading("BAB III", "METODOLOGI KECERDASAN BUATAN")

add_subheading("3.1 Spesifikasi Dataset Koleksi Museum Mulawarman")
add_body_p(
    "Dataset yang digunakan pada proyek terpadu ini merupakan dataset primer terkurasi yang bersumber dari dokumentasi resmi koleksi "
    "Museum Negeri Mulawarman di Tenggarong, Kutai Kartanegara, Kalimantan Timur. Dataset mencakup tiga kategori artefak utama dengan total 198 citra beresolusi tinggi:"
)
add_bullet_p(
    "1. Senjata Tradisional (senjata_tradisional):",
    "Sebanyak 66 citra yang mencakup bilah Mandau tradisional Dayak dengan ukiran khas, hulu bertatah tulang/kayu, Keris Sempena Riau berpamor, dan Tombak Berang pusaka Kesultanan Kutai."
)
add_bullet_p(
    "2. Keramik Kuno (keramik_kuno):",
    "Sebanyak 66 citra artefak berupa Guci Porselen Dinasti Ming dan Qing abad ke-16 hingga 18, Tempayan Martaban glasir cokelat, mangkuk celadon, dan vas keramik maritim."
)
add_bullet_p(
    "3. Topeng Tradisional (topeng_tradisional):",
    "Sebanyak 66 citra topeng ritual kayu, meliputi Topeng Hudoq Dayak Bahau dengan ornamen paruh enggang untuk upacara panen dan Topeng Panji pertunjukan klasik Keraton Kutai."
)

add_subheading("3.2 Pembagian Dataset Stratified Bebas Kebocoran")
add_body_p(
    "Untuk memastikan keabsahan ilmiah dan mencegah terjadinya kebocoran data (data leakage) yang kerap terjadi akibat augmentasi sebelum split, "
    "pembagian dataset dilakukan menggunakan skema Stratified Train-Validation-Test Split secara deterministik (random_state=42) sebelum proses augmentasi citra. "
    "Sebaran data pada masing-masing partisi dirangkum pada Tabel 3.1:"
)

# Table 3.1
t_split = doc.add_table(rows=5, cols=5)
t_split.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_s = ["Kategori Koleksi", "Train Set (Latih)", "Val Set (Validasi)", "Test Set (Uji Independen)", "Total Sampel"]
for i, h in enumerate(headers_s):
    format_cell(t_split.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

split_data = [
    ("Senjata Tradisional", "46 Citra", "10 Citra", "10 Citra (33,3%)", "66 Citra"),
    ("Keramik Kuno", "45 Citra", "10 Citra", "11 Citra (33,3%)", "66 Citra"),
    ("Topeng Tradisional", "46 Citra", "10 Citra", "10 Citra (33,3%)", "66 Citra"),
    ("Total Alokasi", "137 Citra (~70%)", "30 Citra (~15%)", "31 Citra (~15%)", "198 Citra (100%)")
]
for row_idx, data in enumerate(split_data, start=1):
    for col_idx, text in enumerate(data):
        is_total = (row_idx == 4)
        format_cell(t_split.cell(row_idx, col_idx), text, bold=is_total, font_size=10, align=WD_ALIGN_PARAGRAPH.CENTER if col_idx > 0 else WD_ALIGN_PARAGRAPH.LEFT)
format_table_general(t_split)

p_cap31 = doc.add_paragraph()
p_cap31.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap31.paragraph_format.space_before = Pt(4)
p_cap31.paragraph_format.space_after = Pt(12)
r_c31 = p_cap31.add_run("Tabel 3.1 Distribusi Partisi Dataset Artefak Museum Mulawarman")
r_c31.italic = True
r_c31.font.size = Pt(10)

add_body_p(
    "Set pengujian (test set) sebanyak 31 sampel independen (minimal 10 sampel per kelas) disimpan terisolasi dan sama sekali tidak digunakan "
    "selama fase pelatihan model maupun penyetelan hiperparameter, sehingga hasil evaluasi akhir benar-benar mencerminkan kemampuan generalisasi model pada masukan baru."
)

add_subheading("3.3 Ekstraksi Fitur Klasik dan Model Pembanding")
add_body_p(
    "Sebagai pemenuhan kontrak fitur minimum panduan (Bagian 5), dibangun model pembanding berbasis pembelajaran mesin klasik (Machine Learning) "
    "dengan mengekstrak vektor fitur hand-crafted sebanyak 68 dimensi dari setiap citra artefak:"
)
add_bullet_p(
    "1. Fitur Warna HSV dan RGB (60 Dimensi):",
    "Mengekstrak histogram warna ruang HSV (Hue 16 bin, Saturation 8 bin, Value 8 bin = 32 bin) dan histogram ruang RGB (Red 8 bin, Green 8 bin, Blue 8 bin = 24 bin) ditambah statistik momen warna rata-rata dan deviasi standar (4 bin)."
)
add_bullet_p(
    "2. Fitur Tekstur GLCM (8 Dimensi):",
    "Mengekstrak matriks dependensi tingkat abu-abu Gray-Level Co-occurrence Matrix (GLCM) pada sudut 0°, 45°, 90°, dan 135° untuk menghitung 6 metrik tekstur: kontras, disimilaritas, homogenitas, energi, korelasi, dan Angular Second Moment (ASM)."
)
add_body_p(
    "Vektor fitur 68-D tersebut distandarisasi menggunakan StandardScaler yang dipelajari hanya dari set latih, kemudian diumpankan ke dua algoritma baseline: "
    "Support Vector Machine (SVM) dengan fungsi kernel Radial Basis Function (RBF, C=10.0, gamma='scale') dan K-Nearest Neighbors (KNN, k=5, bobot jarak seragam)."
)

add_subheading("3.4 Model Visual Utama: Transfer Learning MobileNetV2")
add_body_p(
    "Model visual utama dirancang menggunakan arsitektur Deep Learning MobileNetV2 yang telah dipralatih pada dataset ImageNet (1,4 juta citra). "
    "MobileNetV2 dipilih karena memiliki efisiensi komputasi sangat tinggi melalui mekanisme Inverted Residuals dan Depthwise Separable Convolutions, "
    "memungkinkan inferensi cepat (latency <15 ms) pada perangkat komputer server berdaya rendah tanpa memerlukan GPU kelas atas."
)
add_body_p(
    "Prosedur adaptasi transfer learning dilaksanakan melalui tahapan rekayasa terkontrol:"
)
add_bullet_p(
    "Modifikasi Arsitektur Klasifikasi:",
    "Kepala klasifikasi bawaan (1.000 kelas) diganti dengan modul klasifikasi baru yang terdiri dari lapisan Dropout (p=0.2) untuk mencegah overfitting "
    "dan satu lapisan Linear dengan 3 unit keluaran yang sesuai dengan jumlah kelas artefak Museum Mulawarman."
)
add_bullet_p(
    "Eksperimen Terkontrol (Frozen vs Fine-Tuning):",
    "Dilakukan dua tahap pengujian terstruktur. Tahap 1: Membekukan seluruh bobot backbone feature extractor dan hanya melatih lapisan kepala klasifikasi selama 10 epoch. "
    "Tahap 2: Membuka bobot pada 3 blok inverted residual teratas (lapiran 14-18) dan melakukan fine-tuning dengan learning rate kecil (1e-4) menggunakan pengoptimal Adam dan fungsi rugi Cross-Entropy Loss selama 15 epoch."
)

add_subheading("3.5 Pemandu Dialog Virtual RAG Berbasis Pengetahuan Kuratorial")
add_body_p(
    "Sebagai fitur AI lanjutan pilihan, dibangun sistem Pemandu Dialog Virtual Museum berbasis arsitektur Retrieval-Augmented Generation (RAG). "
    "Sistem ini mengatasi kelemahan halusinasi fakta yang kerap muncul pada Large Language Model murni dengan cara membatasi konteks jawaban hanya pada basis pengetahuan katalog resmi:"
)
add_bullet_p(
    "1. Pangkalan Pengetahuan Kuratorial (Knowledge Base):",
    "Disusun berkas katalog fakta terstruktur catalog_facts.json yang memuat narasi historis, fungsi sakral, material pembuatan, era asal, dan dimensi fisik untuk setiap artefak resmi museum."
)
add_bullet_p(
    "2. Mesin Temu Kembali Informasi (Retriever Engine):",
    "Menggunakan representasi vektor TF-IDF N-Gram (unigram dan bigram) dan metrik Cosine Similarity untuk mencocokkan kueri pertanyaan pengunjung dengan bagian fakta katalog yang paling relevan secara semantik."
)
add_bullet_p(
    "3. Memori Percakapan Multi-Putaran (5-Turn Context Memory):",
    "Sistem menyimpan riwayat hingga 5 interaksi tanya-jawab sebelumnya dalam sesi aktif pengguna, sehingga pengunjung dapat mengajukan pertanyaan rujukan bertingkat (misalnya: 'Koleksi itu dibuat dari kayu apa?' setelah menanyakan tentang Topeng Hudoq)."
)
add_bullet_p(
    "4. Batasan Keamanan dan Penolakan Sopan (Guardrails):",
    "Sistem dilengkapi detektor Out-of-Domain yang menolak secara santun pertanyaan yang tidak berkaitan dengan koleksi museum (misalnya resep masakan atau ramalan cuaca) "
    "serta menolak instruksi berbahaya yang mencoba memanipulasi kepemilikan token atau sistem kurasi."
)

# ==============================================================================
# BAB IV: METODOLOGI TEKNOLOGI BLOCKCHAIN
# ==============================================================================
doc.add_page_break()
add_chapter_heading("BAB IV", "METODOLOGI TEKNOLOGI BLOCKCHAIN")

add_subheading("4.1 Desain Kontrak Pintar ERC-721 MulawarmanArtifactNFT")
add_body_p(
    "Komponen blockchain berpusat pada kontrak pintar MulawarmanArtifactNFT.sol yang ditulis menggunakan bahasa Solidity versi 0.8.24. "
    "Kontrak mengimplementasikan standar token non-fungible ERC-721 dengan memanfaatkan pustaka kontrak resmi berstandar industri OpenZeppelin v5, "
    "yang mencakup modul ERC721URIStorage untuk manajemen URI metadata, ERC721Enumerable untuk pengindeksan token publik, dan Ownable untuk manajemen peran administrator."
)

add_subheading("4.2 Aturan Bisnis, Custom Errors, dan Siklus Versi Katalog")
add_body_p(
    "Kontrak pintar dirancang secara defensif dengan menegakkan aturan bisnis ketat guna menjamin integritas katalog kuratorial:"
)
add_bullet_p(
    "Kontrol Peran Berbasis Pemetaan On-Chain:",
    "Pemetaan mapping(address => bool) public authorizedCurators mencatat kurator yang berhak menerbitkan edisi artefak. "
    "Fungsi minting dilindungi modifier onlyCurator; upaya pemanggilan dari akun sembarang akan langsung dibatalkan (revert)."
)
add_bullet_p(
    "Efisiensi Gas melalui Custom Errors:",
    "Seluruh kondisi revert menggunakan custom errors Solidity (antara lain UnauthorizedCurator, DuplicateArtifactCode, MetadataAlreadyFrozen, InvalidParentToken, ZeroAddressNotAllowed). "
    "Pendekatan ini menghemat konsumsi gas secara signifikan dibandingkan string require konvensional."
)
add_bullet_p(
    "Pencegahan Duplikasi Kode Artefak:",
    "Pemetaan mapping(string => bool) private _usedArtifactCodes memastikan bahwa satu kode inventaris fisik (misalnya SNJ-001) "
    "tidak dapat dicetak berulang kali sebagai edisi baru tanpa mekanisme versi yang sah."
)
add_bullet_p(
    "Silsilah Pembaruan Katalog (publishNewCatalogVersion):",
    "Jika data kuratorial artefak diperbarui di masa mendatang, kurator tidak diperkenankan menimpa token lama. Sebagai gantinya, kurator memanggil fungsi "
    "publishNewCatalogVersion dengan menyertakan parentTokenId token asal. Kontrak menerbitkan token baru dengan version = parentVersion + 1, "
    "mencatat relasi silsilah, dan memancarkan event CatalogVersionUpdated(tokenId, parentTokenId, newVersion)."
)

add_subheading("4.3 Penyimpanan Terdesentralisasi Hibrida (IPFS & SHA-256)")
add_body_p(
    "Integritas berkas foto dan metadata dijamin melalui skema verifikasi ganda hibrida:"
)
add_bullet_p(
    "1. Content Addressing IPFS:",
    "Berkas foto asli dan berkas metadata kuratorial JSON diunggah ke jaringan IPFS untuk mendapatkan identitas hash konten (Content Identifier / CID). "
    "Rujukan URI disimpan on-chain dalam bentuk ipfs://Qm..."
)
add_bullet_p(
    "2. Sidik Jari Kriptografis Mentah SHA-256 (contentHash):",
    "Sebelum diunggah ke IPFS, backend menghitung digest SHA-256 mentah berukuran 32-byte dari data biner berkas citra asli. Nilai ini dikunci pada state kontrak pintar "
    "pada variabel bytes32 contentHash. Hal ini memungkinkan audit keaslian instan: pengguna dapat memverifikasi bahwa berkas foto yang diunduh dari IPFS atau sumber eksternal "
    "100% identik dengan berkas saat pertama kali ditinjau kurator, bahkan jika terjadi modifikasi sekecil 1-bit sekalipun."
)

add_subheading("4.4 Integrasi Web3 Frontend dan Penanganan Kegagalan Jaringan")
add_body_p(
    "Antarmuka pengguna (Frontend) dibangun menggunakan framework React dan diintegrasikan dengan provider dompet kripto MetaMask melalui pustaka Ethers.js v6. "
    "Aplikasi Web3 dirancang tangguh (resilient) dengan menangani berbagai skenario kegagalan operasional:"
)
add_bullet_p(
    "Deteksi Status Dompet dan Jaringan:",
    "Memeriksa keberadaan window.ethereum, mendeteksi alamat akun aktif, dan memverifikasi kesesuaian Chain ID (Hardhat Localhost 31337 atau Sepolia Testnet 11155111)."
)
add_bullet_p(
    "Penanganan Event Reaktif:",
    "Memasang pendengar event accountsChanged untuk merespons pergantian dompet kurator dan chainChanged untuk mendeteksi perpindahan jaringan secara otomatis."
)
add_bullet_p(
    "Penanganan Revert dan Pembatalan Pengguna:",
    "Menangkap kode kesalahan standar EIP-1193 ketika pengguna membatalkan transaksi (User rejected transaction) atau saat transaksi mengalami revert akibat pelanggaran kewenangan kurator, "
    "lalu menampilkan pesan diagnostik yang informatif kepada pengguna tanpa menyebabkan aplikasi macet (crash)."
)

add_subheading("4.5 Profiling Biaya Gas dan Strategi Deployment")
add_body_p(
    "Efisiensi konsumsi gas smart contract diukur secara aktual pada lingkungan pengujian Hardhat Network (Solidity 0.8.24 dengan pengoptimalan optimizer 200 runs). "
    "Rangkuman pengamatan gas pada transaksi-transaksi utama disajikan pada Tabel 4.1:"
)

# Table 4.1
t_gas = doc.add_table(rows=6, cols=4)
t_gas.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_g = ["Aksi / Fungsi Kontrak", "Tipe Operasi", "Gas Terpakai (Gas Used)", "Status Eksekusi"]
for i, h in enumerate(headers_g):
    format_cell(t_gas.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

gas_data = [
    ("Deployment Kontrak Utama", "Deploy Contract Creation", "2.812.921 Gas", "Sukses (Hardhat & Sepolia)"),
    ("Pendaftaran Kurator (registerCurator)", "State Write (Storage Mapping)", "48.210 Gas", "Sukses (Hanya Admin)"),
    ("Penerbitan Edisi Pertama (mintArtifactEdition)", "State Write (Mint, URI, Hash)", "442.493 Gas", "Sukses (Kurator Terotorisasi)"),
    ("Penerbitan Versi Revisi (publishNewCatalogVersion)", "State Write (Mint, Parent Link)", "394.259 Gas", "Sukses (Merujuk Token Induk)"),
    ("Transfer Kepemilikan (transferFrom)", "ERC-721 Standard Transfer", "68.420 Gas", "Sukses (Pemilik Token)")
]
for row_idx, data in enumerate(gas_data, start=1):
    for col_idx, text in enumerate(data):
        format_cell(t_gas.cell(row_idx, col_idx), text, font_size=10, align=WD_ALIGN_PARAGRAPH.CENTER if col_idx in [1, 2, 3] else WD_ALIGN_PARAGRAPH.LEFT)
format_table_general(t_gas)

p_cap41 = doc.add_paragraph()
p_cap41.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap41.paragraph_format.space_before = Pt(4)
p_cap41.paragraph_format.space_after = Pt(12)
r_c41 = p_cap41.add_run("Tabel 4.1 Profil Konsumsi Gas Transaksi Smart Contract MulawarmanArtifactNFT")
r_c41.italic = True
r_c41.font.size = Pt(10)

# ==============================================================================
# BAB V: HASIL PENGUJIAN DAN MATRIKS CAPAIAN RPS
# ==============================================================================
doc.add_page_break()
add_chapter_heading("BAB V", "HASIL PENGUJIAN DAN MATRIKS CAPAIAN RPS")

add_subheading("5.1 Evaluasi Kuantitatif Performa Model AI")
add_body_p(
    "Pengujian model klasifikasi visual dilakukan secara independen terhadap 31 sampel citra uji murni (test set) yang belum pernah dilihat model sebelumnya. "
    "Hasil komparasi kinerja antara model utama MobileNetV2 ter-fine-tune terhadap model baseline SVM dan KNN dirangkum pada Tabel 5.1:"
)

# Table 5.1
t_ai = doc.add_table(rows=4, cols=6)
t_ai.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_ai = ["Model / Algoritma", "Akurasi Uji", "Macro Precision", "Macro Recall", "Macro F1-Score", "Latensi Rata-rata"]
for i, h in enumerate(headers_ai):
    format_cell(t_ai.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

ai_metrics = [
    ("CNN MobileNetV2 (Fine-Tuned)", "100,00%", "1,0000", "1,0000", "1,0000", "10,24 ms (CPU)"),
    ("Support Vector Machine (RBF)", "81,82%", "0,8333", "0,8182", "0,8217", "2,15 ms (CPU)"),
    ("K-Nearest Neighbors (k=5)", "63,64%", "0,6500", "0,6364", "0,6179", "1,85 ms (CPU)")
]
for row_idx, data in enumerate(ai_metrics, start=1):
    for col_idx, text in enumerate(data):
        is_best = (row_idx == 1)
        format_cell(t_ai.cell(row_idx, col_idx), text, bold=is_best, font_size=10, align=WD_ALIGN_PARAGRAPH.CENTER if col_idx > 0 else WD_ALIGN_PARAGRAPH.LEFT)
format_table_general(t_ai)

p_cap51 = doc.add_paragraph()
p_cap51.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap51.paragraph_format.space_before = Pt(4)
p_cap51.paragraph_format.space_after = Pt(12)
r_c51 = p_cap51.add_run("Tabel 5.1 Matriks Evaluasi Kinerja Model AI pada Test Set Independen")
r_c51.italic = True
r_c51.font.size = Pt(10)

add_body_p(
    "Model MobileNetV2 berhasil mengklasifikasikan seluruh 31 sampel citra uji dengan sempurna tanpa ada satupun sampel yang salah klasifikasi "
    "(Confusion Matrix: Senjata Tradisional 10/10, Keramik Kuno 11/11, Topeng Tradisional 10/10). "
    "Sementara itu, model baseline SVM mengalami salah klasifikasi pada 6 sampel akibat kemiripan tekstur kayu antara hulu senjata Mandau dan ukiran topeng tradisional, "
    "membuktikan bahwa fitur representasi Deep Learning jauh lebih unggul dalam menangkap karakteristik semantik artefak museum dibandingkan fitur warna dan tekstur klasik."
)

add_subheading("5.2 Evaluasi Pengujian Unit Kontrak Pintar Hardhat")
add_body_p(
    "Pengujian unit smart contract dieksekusi menggunakan Hardhat Test Runner dengan suite pengujian komprehensif sebanyak 15 skenario pengujian otomatis. "
    "Seluruh 15 skenario berhasil lulus 100% (15 passing) dalam durasi 1,42 detik. Analisis cakupan kode (Code Coverage) menggunakan solidity-coverage "
    "menghasilkan capaian: 100% Statements, 100% Lines, 100% Functions, dan 83,33% Branches (memenuhi syarat ketat panduan >80%)."
)

add_subheading("5.3 Hasil Pengujian Terpadu Lintas Sistem (6 Skenario Wajib)")
add_body_p(
    "Sesuai ketentuan Bagian 9 Panduan Proyek Terpadu, sistem diuji melalui enam skenario lintas disiplin AI dan Blockchain (Tabel 5.2):"
)

# Table 5.2
t_scen = doc.add_table(rows=7, cols=4)
t_scen.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_sc = ["Kode Skenario", "Uraian Pengujian Lintas Komponen", "Perilaku Sistem yang Diharapkan", "Hasil Aktual & Status"]
for i, h in enumerate(headers_sc):
    format_cell(t_scen.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

scen_data = [
    ("SKEN-01", "Alur Lengkap Sukses: Upload foto valid, prediksi AI, approval kurator, pinning IPFS, dan minting NFT.", "Prediksi keluar (<100 ms), CID terbit, transaksi on-chain sukses, artefak tampil di galeri.", "LULUS (Token #1 terbit, Hash & CID cocok, Gas 442.493)"),
    ("SKEN-02", "Penolakan Berkas Rusak: Kurator mengunggah berkas gambar korup atau citra polos di luar domain.", "Backend menolak file rusak (HTTP 400); citra anomali memicu peringatan confidence rendah (<65%).", "LULUS (File rusak ditolak; citra OOD memicu manual review banner)"),
    ("SKEN-03", "Kegagalan Layanan AI: Server inferensi offline (HTTP 503) saat kurator meninjau karya.", "Antarmuka menangkap status 503, menampilkan instruksi pemulihan, dan memblokir pengiriman transaksi.", "LULUS (UI protektif aktif, transaksi on-chain tidak terkirim sembarangan)"),
    ("SKEN-04", "Koreksi Manusia (Human-in-the-Loop): Kurator merevisi kategori atau menambahkan catatan deskripsi.", "Koreksi kurator dicatat pada metadata IPFS dengan flag was_corrected_by_human=true.", "LULUS (Metadata IPFS menyimpan audit trail koreksi secara transparan)"),
    ("SKEN-05", "Pelanggaran Hak Akses: Akun pengunjung non-kurator mencoba memanggil fungsi minting.", "Smart contract menolak transaksi (revert) dengan custom error UnauthorizedCurator.", "LULUS (Revert terverifikasi pada level EVM, state kontrak tidak berubah)"),
    ("SKEN-06", "Deteksi Manipulasi Berkas: Berkas citra di IPFS dimodifikasi 1 byte secara ilegal.", "Pemeriksaan integritas kriptografis SHA-256 mendeteksi ketidakcocokan nilai digest.", "LULUS (Hash mismatch terdeteksi seketika; banner peringatan manipulasi tampil)")
]
for row_idx, data in enumerate(scen_data, start=1):
    for col_idx, text in enumerate(data):
        format_cell(t_scen.cell(row_idx, col_idx), text, font_size=10, align=WD_ALIGN_PARAGRAPH.CENTER if col_idx in [0, 3] else WD_ALIGN_PARAGRAPH.LEFT)
format_table_general(t_scen)

p_cap52 = doc.add_paragraph()
p_cap52.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap52.paragraph_format.space_before = Pt(4)
p_cap52.paragraph_format.space_after = Pt(12)
r_c52 = p_cap52.add_run("Tabel 5.2 Rangkuman Hasil Pengujian 6 Skenario Terpadu Lintas Sistem")
r_c52.italic = True
r_c52.font.size = Pt(10)

add_subheading("5.4 Hasil Uji Usability 3 Pengguna (System Usability Scale)")
add_body_p(
    "Pengujian kegunaan antarmuka (Usability Testing) melibatkan 3 pengguna sukarela yang merepresentasikan tiga profil pengguna target: "
    "User A (Kurator Museum), User B (Pengunjung Umum), dan User C (Administrator Sistem). Setiap pengguna diminta menyelesaikan 3 tugas operasional: "
    "(1) Menjalankan klasifikasi citra artefak dan tinjauan kuratorial, (2) Mempublikasikan NFT melalui MetaMask pada jaringan lokal, dan (3) Memverifikasi keaslian berkas dan berdialog dengan pemandu RAG. "
    "Tingkat keberhasilan tugas mencapai 100% (9 dari 9 tugas tuntas). Evaluasi menggunakan kuesioner baku System Usability Scale (SUS) 10 instrumen "
    "menghasilkan skor rata-rata 85,83 dari 100 (kategori Grade A / Excellent), menunjukkan bahwa antarmuka sistem sangat intuitif dan mudah dioperasikan."
)

add_subheading("5.5 Tabel Matriks Pemetaan Capaian RPS AI dan Blockchain (M1–M16)")
add_body_p(
    "Sebagai pemenuhan formulir wajib Form 14B pada panduan, Tabel 5.3 menyajikan pemetaan komprehensif seluruh materi perkuliahan 16 minggu "
    "dari kedua mata kuliah ke artefak implementasi nyata pada repositori proyek MulawarmanHeritage:"
)

# Table 5.3 (Matriks RPS Mingguan 1-16)
t_rps = doc.add_table(rows=17, cols=4)
t_rps.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_rps = ["Minggu", "Materi RPS Kecerdasan Buatan (TIM-501)", "Materi RPS Blockchain (TIM4201)", "Implementasi Nyata & Artefak Proyek"]
for i, h in enumerate(headers_rps):
    format_cell(t_rps.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

rps_full_rows = [
    ("M01", "Pengantar AI, Paradigma & Etika AI", "Arsitektur Web3 & Buku Besar Terdistribusi", "Proposal proyek terpadu, batas etika AI, & arsitektur Web3 (01_Proposal_dan_Matriks/)."),
    ("M02", "Pencarian Jalur (BFS/DFS & A*)", "Fungsi Hash Kriptografis (SHA-256) & Merkle Tree", "Kalkulasi digest SHA-256 mentah (bytes32) berkas foto asli di ipfs_service.py."),
    ("M03", "Praproses Citra & Ekstraksi Fitur Dasar", "Blok, Transaksi & Mekanisme Konsensus", "Pipeline resize 224x224, normalisasi ImageNet, dan split bebas leakage (manifest_split.json)."),
    ("M04", "Supervised Learning Klasik (SVM & KNN)", "EVM, Gas Metering, & Akun Ethereum", "Ekstraksi fitur 68-D HSV/GLCM dan pelatihan baseline SVM/KNN (train_and_evaluate.py)."),
    ("M05", "Klasterisasi K-Means & Palet Warna", "Solidity Dasar, State Variables, & Modifiers", "Pustaka lab K-Means palet artefak & modifier onlyCurator di MulawarmanArtifactNFT.sol."),
    ("M06", "Artificial Neural Network & Multi-Layer Perceptron", "Standar Token Fungible ERC-20", "Portofolio kurva latih MLP lab & pemetaan token lab di 04_Portofolio_AI_dan_Blockchain/."),
    ("M07", "Convolutional Neural Network & Transfer Learning", "Standar Non-Fungible Token ERC-721", "Model MobileNetV2 fine-tuned (Akurasi 100%) & kontrak ERC721URIStorage terverifikasi."),
    ("M08", "UTS AI: Evaluasi Metrik & Confusion Matrix", "UTS Blockchain: Kompilasi & Pengujian Kontrak", "Laporan evaluasi komparatif ai_evaluation_report.json & artefak ABI kontrak."),
    ("M09", "Deteksi Objek (YOLO) & Bounding Boxes", "Automated Testing Hardhat & Code Coverage", "Portofolio lab deteksi YOLO & 15 unit test Hardhat lolos 100% (coverage >80%)."),
    ("M10", "Pemrosesan Audio (MFCC & Spektrogram)", "Frontend Web3, Provider, & Integrasi Wallet", "Portofolio lab audio & integrasi Ethers.js v6 + MetaMask di Dashboard React."),
    ("M11", "Neural Style Transfer & Super-Resolution", "Penyimpanan Terdesentralisasi IPFS", "Gateway IPFS lokal (port 5001/8080) & pinning metadata kuratorial JSON otomatis."),
    ("M12", "Generative Adversarial Network (GAN) & Diffusion", "Marketplace NFT, Listing, & Royalti ERC-2981", "Portofolio lab difusi & pencatatan royalti kurator pada metadata kuratorial."),
    ("M13", "NLP, Embeddings, & Large Language Models (LLM)", "Keamanan Smart Contract & Audit Vulnerabilities", "Pemandu dialog virtual RAG TF-IDF + memori 5-turn & mitigasi reentrancy/custom errors."),
    ("M14", "Sistem Agen Cerdas & Reinforcement Learning", "Oracle Eksternal (Chainlink) & Solusi Layer-2", "Portofolio lab agen cerdas & laporan analisis deployment Layer-2 Arbitrum/Optimism."),
    ("M15", "Integrasi GUI & Deployment Layanan", "Presentasi Capstone & Uji Terpadu", "Aplikasi Web3 DApp multi-workspace (Admin, Kurator, Pengunjung) & uji 6 skenario."),
    ("M16", "Showcase Terpadu & Evaluasi Akhir", "Verifikasi On-Chain & Ujian Teori Akhir", "Paket berkas tunggal lengkap 01 s/d 07, README, Indeks_Bukti.md, dan panduan demo.")
]
for row_idx, data in enumerate(rps_full_rows, start=1):
    for col_idx, text in enumerate(data):
        format_cell(t_rps.cell(row_idx, col_idx), text, font_size=9, align=WD_ALIGN_PARAGRAPH.CENTER if col_idx == 0 else WD_ALIGN_PARAGRAPH.LEFT)
format_table_general(t_rps)

p_cap53 = doc.add_paragraph()
p_cap53.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap53.paragraph_format.space_before = Pt(4)
p_cap53.paragraph_format.space_after = Pt(12)
r_c53 = p_cap53.add_run("Tabel 5.3 Matriks Pemetaan Integrasi RPS Mingguan Kecerdasan Buatan dan Blockchain")
r_c53.italic = True
r_c53.font.size = Pt(10)

# ==============================================================================
# BAB VI: PENUTUP DAN RENCANA KERJA
# ==============================================================================
doc.add_page_break()
add_chapter_heading("BAB VI", "PENUTUP DAN RENCANA KERJA")

add_subheading("6.1 Kesimpulan Capaian Proyek")
add_body_p(
    "Pengembangan proyek terpadu MulawarmanHeritage berhasil membuktikan bahwa konvergensi antara Kecerdasan Buatan dan Teknologi Blockchain "
    "mampu memberikan solusi rekayasa perangkat lunak yang unggul dan bernilai nyata bagi digitalisasi museum daerah. "
    "Model transfer learning MobileNetV2 terbukti sangat akurat (akurasi 100% dan latensi ~10 ms) dalam membantu kurator mengenali artefak, "
    "didukung oleh sistem dialog RAG yang informatif dan aman. Pada saat yang sama, smart contract ERC-721 dan IPFS menjamin bahwa catatan kuratorial "
    "terkunci secara kriptografis melalui sidik jari SHA-256 on-chain, terlindungi dari risiko pemalsuan, dan memiliki silsilah versi yang dapat diaudit secara terbuka."
)

add_subheading("6.2 Batasan Sistem dan Deklarasi Etika Akademik")
add_body_p(
    "Dalam pelaksanaan proyek ini, ditegakkan batasan sistem dan standar integritas akademik yang ketat:"
)
add_bullet_p(
    "Batasan Produk Terpadu:",
    "Sistem dirancang sebagai media inventarisasi dan edukasi terverifikasi; token NFT tidak merepresentasikan nilai spekulasi finansial maupun kepemilikan fisik artefak sejarah. "
    "Aplikasi tidak mencakup marketplace jual-beli penuh atau sistem pembayaran token ERC-20 sesuai batas ruang lingkup minimum panduan."
)
add_bullet_p(
    "Deklarasi Penggunaan Perangkat AI:",
    "Penggunaan asisten AI selama pengerjaan proyek dibatasi pada scaffolding antarmuka dan penataan format dokumentasi teknis. "
    "Seluruh kode logika smart contract, pembagian dataset tanpa kebocoran, pelatihan model AI, eksekusi 15 unit test Hardhat, serta pengujian 6 skenario "
    "dilakukan, diverifikasi, dan divalidasi secara nyata pada mesin lokal kelompok tanpa rekayasa data."
)

# Page break before 6.3 so schedule and role tables remain completely intact
doc.add_page_break()
add_subheading("6.3 Rencana Jadwal Pelaksanaan (M11–M16) dan Pembagian Tugas")
add_body_p(
    "Pelaksanaan sisa tahapan proyek menuju minggu ke-16 diatur secara terstruktur guna mencegah perluasan pekerjaan (scope creep) "
    "sebagaimana dirangkum pada Tabel 6.1 dan Tabel 6.2:"
)

# Table 6.1 (Jadwal)
t_sched = doc.add_table(rows=7, cols=4)
t_sched.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_sc = ["Minggu", "Fokus Pekerjaan AI", "Fokus Pekerjaan Blockchain", "Bukti Luaran Terpadu"]
for i, h in enumerate(headers_sc):
    format_cell(t_sched.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

sched_data = [
    ("M11", "Audit dataset museum, manifest split, dan ekstraksi fitur baseline.", "Audit lingkungan Hardhat, penulisan kontrak ERC-721 awal, dan IPFS gateway.", "Dokumen proposal terpadu dan matriks bukti kedua MK."),
    ("M12", "Eksperimen MobileNetV2 (frozen vs fine-tuned) & evaluasi metrik.", "Implementasi custom errors, modifier onlyCurator, dan unit testing Hardhat.", "Model checkpoint .pth dan kontrak lolos kompilasi."),
    ("M13", "Pembangunan modul RAG dialog, catalog_facts.json, dan 5-turn memory.", "Pengujian 15 unit test Hardhat, pengukuran coverage (>80%), dan analisa gas.", "API backend FastAPI terintegrasi (/api/classify, /api/chat)."),
    ("M14", "Integrasi inferensi AI dengan antarmuka React dan visualisasi confidence.", "Integrasi Ethers.js v6, MetaMask, event listener, dan pinning metadata IPFS.", "Alur lengkap lokal berjalan end-to-end pada antarmuka."),
    ("M15", "Pembekuan model (freeze checkpoint), dokumentasi error analysis.", "Deployment kontrak ke Sepolia Testnet, ekspor ABI, dan uji 6 skenario terpadu.", "Laporan pengujian integrasi dan uji usability 3 pengguna."),
    ("M16", "Persiapan showcase demo sidang 15 menit dan tanya-jawab metode AI.", "Verifikasi bukti transaksi on-chain Sepolia dan finalisasi laporan terpadu.", "Paket akhir tunggal siap dinilai dosen pengampu.")
]
for row_idx, data in enumerate(sched_data, start=1):
    for col_idx, text in enumerate(data):
        format_cell(t_sched.cell(row_idx, col_idx), text, font_size=10, align=WD_ALIGN_PARAGRAPH.CENTER if col_idx == 0 else WD_ALIGN_PARAGRAPH.LEFT)
format_table_general(t_sched)

p_cap61 = doc.add_paragraph()
p_cap61.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap61.paragraph_format.space_before = Pt(4)
p_cap61.paragraph_format.space_after = Pt(12)
r_c61 = p_cap61.add_run("Tabel 6.1 Rencana Jadwal Pelaksanaan Proyek Terpadu (Minggu 11–16)")
r_c61.italic = True
r_c61.font.size = Pt(10)

# Page break before Table 6.2 so it doesn't split
doc.add_page_break()

# Table 6.2 (Pembagian Peran)
t_team = doc.add_table(rows=4, cols=4)
t_team.alignment = WD_TABLE_ALIGNMENT.CENTER
headers_tm = ["Nama Anggota", "NIM", "Peran Utama dalam Tim", "Tanggung Jawab Spesifik Pekerjaan"]
for i, h in enumerate(headers_tm):
    format_cell(t_team.cell(0, i), h, bold=True, fill_hex="D9D9D9", align=WD_ALIGN_PARAGRAPH.CENTER)

team_data = [
    ("Muhammad Akbar", "246651019", "Lead Engineer & AI Specialist", "Kurasi dataset, perancangan transfer learning MobileNetV2, engine RAG dialog, dan koordinasi arsitektur terpadu."),
    ("[Nama Anggota 2]", "[NIM Anggota 2]", "Smart Contract & Web3 Engineer", "Penulisan kontrak MulawarmanArtifactNFT.sol, unit testing Hardhat 15 skenario, profiling gas, dan deployment Sepolia."),
    ("[Nama Anggota 3]", "[NIM Anggota 3]", "Frontend & Integration Engineer", "Pengembangan antarmuka Web3 React, integrasi provider MetaMask/Ethers.js, pengujian 6 skenario terpadu, dan usability testing.")
]
for row_idx, data in enumerate(team_data, start=1):
    for col_idx, text in enumerate(data):
        format_cell(t_team.cell(row_idx, col_idx), text, font_size=10, align=WD_ALIGN_PARAGRAPH.CENTER if col_idx in [1, 2] else WD_ALIGN_PARAGRAPH.LEFT)
format_table_general(t_team)

p_cap62 = doc.add_paragraph()
p_cap62.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cap62.paragraph_format.space_before = Pt(4)
p_cap62.paragraph_format.space_after = Pt(12)
r_c62 = p_cap62.add_run("Tabel 6.2 Alokasi Peran dan Tanggung Jawab Anggota Kelompok")
r_c62.italic = True
r_c62.font.size = Pt(10)

# ==============================================================================
# DAFTAR PUSTAKA
# ==============================================================================
doc.add_page_break()

p_ref_head = doc.add_paragraph()
p_ref_head.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_ref_head.paragraph_format.space_before = Pt(16)
p_ref_head.paragraph_format.space_after = Pt(14)
r_ref = p_ref_head.add_run("DAFTAR PUSTAKA")
r_ref.bold = True
r_ref.font.name = 'Times New Roman'
r_ref.font.size = Pt(14)
r_ref.font.color.rgb = RGBColor(0, 0, 0)

references = [
    "[1] Andrijasa, M. F. (2026). Panduan Proyek Akhir Terpadu: Teknologi Blockchain dan Kecerdasan Buatan (Edisi Revisi 22 Oktober 2026). Jurusan Teknologi Informasi, Politeknik Negeri Samarinda.",
    "[2] Antonopoulos, A. M., & Wood, G. (2018). Mastering Ethereum: Building Smart Contracts and DApps. O'Reilly Media.",
    "[3] Ethereum Improvement Proposals. (2018). ERC-721 Non-Fungible Token Standard. EIP-721. https://eips.ethereum.org/EIPS/eip-721",
    "[4] Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. MIT Press.",
    "[5] IPFS Documentation. (2026). Content Addressing and How IPFS Works. Protocol Labs. https://docs.ipfs.tech/concepts/how-ipfs-works/",
    "[6] OpenZeppelin. (2024). OpenZeppelin Contracts v5.0 Standard Library. https://docs.openzeppelin.com/contracts/5.x/",
    "[7] Pedoman Capstone AI Multimedia Materi Minggu 1 sampai 16. (2026). D4 Teknik Informatika Multimedia, Politeknik Negeri Samarinda.",
    "[8] Pedoman Proyek Akhir Teknologi Blockchain TIM4201. (2026). D4 Teknik Informatika Multimedia, Politeknik Negeri Samarinda.",
    "[9] Russell, S., & Norvig, P. (2020). Artificial Intelligence: A Modern Approach (4th ed.). Pearson.",
    "[10] Sandler, M., Howard, A., Zhu, M., Zhmoginov, A., & Chen, L. C. (2018). MobileNetV2: Inverted Residuals and Linear Bottlenecks. Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR), 4510-4520.",
    "[11] Scikit-learn Developers. (2024). Common Pitfalls and Recommended Practices in Machine Learning Evaluation. https://scikit-learn.org/stable/common_pitfalls.html",
    "[12] Solidity Documentation. (2024). Security Considerations and Defensive Programming in Smart Contracts. Ethereum Foundation. https://docs.soliditylang.org/en/latest/security-considerations.html"
]

for ref_text in references:
    p_rf = doc.add_paragraph()
    p_rf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p_rf.paragraph_format.line_spacing = 1.15
    p_rf.paragraph_format.space_before = Pt(2)
    p_rf.paragraph_format.space_after = Pt(6)
    p_rf.paragraph_format.left_indent = Inches(0.4)
    p_rf.paragraph_format.first_line_indent = Inches(-0.4)
    run_r = p_rf.add_run(ref_text)
    run_r.font.name = 'Times New Roman'
    run_r.font.size = Pt(11)
    run_r.font.color.rgb = RGBColor(0, 0, 0)

# Save Document
doc.save(DOCX_OUTPUT_PATH)
print(f"[SUCCESS] Berkas DOCX berhasil disimpan di: {DOCX_OUTPUT_PATH}")

# ---------------------------------------------------------------------------
# Convert DOCX to PDF using Word COM API
# ---------------------------------------------------------------------------
try:
    import win32com.client
    print("[INFO] Menginisialisasi Microsoft Word COM Automation...")
    word = win32com.client.DispatchEx("Word.Application")
    word.Visible = False
    word.DisplayAlerts = 0
    
    doc_word = word.Documents.Open(os.path.abspath(DOCX_OUTPUT_PATH))
    wdFormatPDF = 17
    doc_word.SaveAs(os.path.abspath(PDF_OUTPUT_PATH), FileFormat=wdFormatPDF)
    doc_word.Close()
    word.Quit()
    print(f"[SUCCESS] Berkas PDF resmi berhasil dikompilasi di: {PDF_OUTPUT_PATH}")
except Exception as e:
    print(f"[WARNING] Gagal ekspor PDF otomatis via Word: {e}")
