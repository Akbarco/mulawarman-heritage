import os
import sys
import re
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from PIL import Image

# ---------------------------------------------------------------------------
# Directories and Paths
# ---------------------------------------------------------------------------
BASE_DIR = r"d:\KULIAH\AI BC"
LAPORAN_DIR = os.path.join(BASE_DIR, "06_Laporan_dan_Demo")
MD_PATH = os.path.join(LAPORAN_DIR, "Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.md")
DOCX_OUTPUT_PATH = os.path.join(LAPORAN_DIR, "Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.docx")
PDF_OUTPUT_PATH = os.path.join(LAPORAN_DIR, "Laporan_Akhir_Proyek_Terpadu_MulawarmanHeritage.pdf")
LOGO_BW_PATH = os.path.join(BASE_DIR, "01_Proposal_dan_Matriks", "polnes_logo_bw.png")

print(f"[INFO] Membaca sumber Markdown: {MD_PATH}")
with open(MD_PATH, "r", encoding="utf-8") as f:
    md_content = f.read()

# Initialize Document
doc = docx.Document()

# ---------------------------------------------------------------------------
# Section 1: Preliminaries (Cover Page & Daftar Isi)
# ---------------------------------------------------------------------------
sect_prelim = doc.sections[0]
sect_prelim.page_width = Inches(8.27)
sect_prelim.page_height = Inches(11.69)
sect_prelim.top_margin = Inches(1.181)       # 3.0 cm
sect_prelim.bottom_margin = Inches(1.181)    # 3.0 cm
sect_prelim.left_margin = Inches(1.575)      # 4.0 cm
sect_prelim.right_margin = Inches(1.181)     # 3.0 cm
sect_prelim.different_first_page_header_footer = True

# Style Normal: Times New Roman, 12pt, 1.15 line spacing
style_normal = doc.styles['Normal']
style_normal.font.name = 'Times New Roman'
style_normal.font.size = Pt(12)
style_normal.font.color.rgb = RGBColor(0, 0, 0)

# Helper XML styling
def set_cell_background(cell, fill_hex):
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def add_page_number_to_section(section):
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = p.add_run()
    r.font.name = 'Times New Roman'
    r.font.size = Pt(10)
    fld = parse_xml(r'<w:fldSimple %s w:instr="PAGE"/>' % nsdecls('w'))
    r._r.append(fld)

# ---------------------------------------------------------------------------
# COVER PAGE
# ---------------------------------------------------------------------------
p_cov_type = doc.add_paragraph()
p_cov_type.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cov_type.paragraph_format.space_before = Pt(0)
p_cov_type.paragraph_format.space_after = Pt(8)
r_ct = p_cov_type.add_run("LAPORAN AKHIR PROYEK TERPADU\nKECERDASAN BUATAN DAN TEKNOLOGI BLOCKCHAIN")
r_ct.bold = True
r_ct.font.size = Pt(14)

p_cov_tema = doc.add_paragraph()
p_cov_tema.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cov_tema.paragraph_format.space_after = Pt(20)
r_tm = p_cov_tema.add_run("TEMA P2: MUSEUM DIGITAL TERPADU")
r_tm.bold = True
r_tm.font.size = Pt(12)

# Logo
if os.path.exists(LOGO_BW_PATH):
    p_logo = doc.add_paragraph()
    p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_logo.paragraph_format.space_after = Pt(24)
    run_logo = p_logo.add_run()
    run_logo.add_picture(LOGO_BW_PATH, width=Inches(1.8))

p_cov_title = doc.add_paragraph()
p_cov_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cov_title.paragraph_format.space_after = Pt(28)
r_title = p_cov_title.add_run(
    "MULAWARMANHERITAGE: SISTEM KATALOGISASI ARTEFAK BERBANTUAN VISI KOMPUTER (CNN MOBILENETV2), "
    "PEMANDU DIALOG VIRTUAL (RAG MULTI-GILIRAN), PENYIMPANAN HIBRIDA IPFS, DAN SERTIFIKASI "
    "KEASLIAN KOLEKSI BERBASIS SMART CONTRACT ERC-721"
)
r_title.bold = True
r_title.font.size = Pt(12)

p_cov_authors = doc.add_paragraph()
p_cov_authors.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cov_authors.paragraph_format.space_after = Pt(36)
r_auth_label = p_cov_authors.add_run("Disusun Oleh:\n")
r_auth_label.bold = True
r_auth_label.font.size = Pt(11)
r_authors = p_cov_authors.add_run(
    "1. Muhammad Akbar (Lead AI — Machine Learning, Deep Learning, & RAG)\n"
    "2. Muhammad Arifin (Lead Blockchain — Smart Contract ERC-721, Kriptografi & IPFS)\n"
    "3. Nugrah Wihcasobo (Lead Integrasi & Pengujian — FastAPI, Web3 Frontend, & 6 Skenario Integrasi)\n"
    "4. Amdy Nurdianyah (Lead Dokumentasi, Data, & UX — Kurasi Dataset, Usability Testing, & Laporan)"
)
r_authors.font.size = Pt(11)

p_cov_inst = doc.add_paragraph()
p_cov_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_cov_inst.paragraph_format.space_after = Pt(0)
r_inst = p_cov_inst.add_run(
    "PROGRAM STUDI D4 TEKNIK INFORMATIKA MULTIMEDIA\n"
    "JURUSAN TEKNOLOGI INFORMASI\n"
    "POLITEKNIK NEGERI SAMARINDA\n"
    "2026/2027"
)
r_inst.bold = True
r_inst.font.size = Pt(12)

# Page Break to Content Section
doc.add_page_break()

# ---------------------------------------------------------------------------
# Section 2: Body Content (12-16 Content Pages)
# ---------------------------------------------------------------------------
sect_body = doc.add_section(WD_SECTION.NEW_PAGE)
sect_body.page_width = Inches(8.27)
sect_body.page_height = Inches(11.69)
sect_body.top_margin = Inches(1.181)       # 3.0 cm
sect_body.bottom_margin = Inches(1.181)    # 3.0 cm
sect_body.left_margin = Inches(1.575)      # 4.0 cm
sect_body.right_margin = Inches(1.181)     # 3.0 cm
add_page_number_to_section(sect_body)

# Parse Markdown into Docx Paragraphs, Headings, and Tables
lines = md_content.splitlines()
in_table = False
table_buffer = []
in_code = False
code_buffer = []

def flush_table(rows_data):
    if not rows_data:
        return
    parsed_rows = []
    for r in rows_data:
        cells = [c.strip() for c in r.split('|')]
        if len(cells) >= 3:
            parsed_rows.append(cells[1:-1])
    if len(parsed_rows) < 2:
        return
    
    # Filter out divider row (---|---)
    header = parsed_rows[0]
    data_rows = [r for r in parsed_rows[1:] if not all(c.startswith('-') or c == '' for c in r)]
    
    num_cols = len(header)
    t = doc.add_table(rows=len(data_rows) + 1, cols=num_cols)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    # Format header
    hdr_cells = t.rows[0].cells
    for i, col_title in enumerate(header):
        hdr_cells[i].text = col_title
        set_cell_background(hdr_cells[i], "F1F5F9")
        set_cell_margins(hdr_cells[i], top=120, bottom=120, left=140, right=140)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for r in p.runs:
            r.bold = True
            r.font.name = "Times New Roman"
            r.font.size = Pt(10)
            
    # Format data rows
    for row_idx, d_row in enumerate(data_rows):
        row_cells = t.rows[row_idx + 1].cells
        for col_idx in range(num_cols):
            val = d_row[col_idx] if col_idx < len(d_row) else ""
            row_cells[col_idx].text = val
            set_cell_margins(row_cells[col_idx], top=100, bottom=100, left=140, right=140)
            p = row_cells[col_idx].paragraphs[0]
            if col_idx == 0 and ("No" in header[0] or len(val) <= 4):
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for r in p.runs:
                r.font.name = "Times New Roman"
                r.font.size = Pt(10)

def flush_code(code_lines):
    if not code_lines:
        return
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.left_indent = Inches(0.2)
    p.paragraph_format.line_spacing = 1.0
    r = p.add_run("\n".join(code_lines))
    r.font.name = "Courier New"
    r.font.size = Pt(9.5)
    r.font.color.rgb = RGBColor(30, 41, 59)

# Iterate lines
skip_header = True
for line in lines:
    stripped = line.strip()
    
    # Skip until after Cover Header in markdown
    if "## DAFTAR ISI" in stripped:
        skip_header = False
    if skip_header:
        continue
        
    # Code block detection
    if stripped.startswith("```"):
        if in_code:
            in_code = False
            flush_code(code_buffer)
            code_buffer = []
        else:
            in_code = True
            code_buffer = []
        continue
    if in_code:
        code_buffer.append(line)
        continue
        
    # Table detection
    if "|" in stripped and not stripped.startswith("#"):
        in_table = True
        table_buffer.append(stripped)
        continue
    else:
        if in_table:
            in_table = False
            flush_table(table_buffer)
            table_buffer = []
            
    if not stripped or stripped == "---":
        continue
        
    # Headers
    if stripped.startswith("# BAB"):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(16)
        p.paragraph_format.space_after = Pt(8)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(stripped.replace("# ", ""))
        r.bold = True
        r.font.size = Pt(14)
    elif stripped.startswith("### "):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(stripped.replace("### ", ""))
        r.bold = True
        r.font.size = Pt(12)
    elif stripped.startswith("## "):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(stripped.replace("## ", ""))
        r.bold = True
        r.font.size = Pt(13)
    elif stripped.startswith("* ") or stripped.startswith("- "):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.first_line_indent = Inches(-0.2)
        p.paragraph_format.line_spacing = 1.15
        
        # Clean markdown bold
        text_body = stripped[2:]
        parts = re.split(r'(\*\*.*?\*\*)', text_body)
        r_bullet = p.add_run("• ")
        r_bullet.bold = True
        for part in parts:
            if part.startswith("**") and part.endswith("**"):
                r_part = p.add_run(part[2:-2])
                r_part.bold = True
            else:
                r_part = p.add_run(part)
    elif re.match(r'^\d+\.\s+', stripped):
        # Numbered list
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.left_indent = Inches(0.3)
        p.paragraph_format.first_line_indent = Inches(-0.2)
        p.paragraph_format.line_spacing = 1.15
        
        parts = re.split(r'(\*\*.*?\*\*)', stripped)
        for part in parts:
            if part.startswith("**") and part.endswith("**"):
                r_part = p.add_run(part[2:-2])
                r_part.bold = True
            else:
                r_part = p.add_run(part)
    else:
        # Standard paragraph
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.first_line_indent = Inches(0.3)
        
        parts = re.split(r'(\*\*.*?\*\*)', stripped)
        for part in parts:
            if part.startswith("**") and part.endswith("**"):
                r_part = p.add_run(part[2:-2])
                r_part.bold = True
            else:
                r_part = p.add_run(part)

# Flush any trailing table
if in_table:
    flush_table(table_buffer)

# Save DOCX
doc.save(DOCX_OUTPUT_PATH)
print(f"[SUCCESS] Berkas DOCX Laporan Akhir berhasil disimpan di: {DOCX_OUTPUT_PATH}")

# ---------------------------------------------------------------------------
# Convert to PDF using Word COM
# ---------------------------------------------------------------------------
try:
    import win32com.client
    print("[INFO] Mengonversi DOCX ke PDF via Word COM Automation...")
    word = win32com.client.DispatchEx("Word.Application")
    word.Visible = False
    word.DisplayAlerts = 0
    
    doc_word = word.Documents.Open(os.path.abspath(DOCX_OUTPUT_PATH))
    wdFormatPDF = 17
    doc_word.SaveAs(os.path.abspath(PDF_OUTPUT_PATH), FileFormat=wdFormatPDF)
    doc_word.Close()
    word.Quit()
    print(f"[SUCCESS] Berkas PDF resmi Laporan Akhir berhasil dikompilasi di: {PDF_OUTPUT_PATH}")
except Exception as e:
    print(f"[WARNING] Gagal ekspor PDF otomatis via Word: {e}")
