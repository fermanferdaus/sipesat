import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

from check_15_cases import test_cases_15
from build_complete_word_files import apply_academic_borders

doc_id = docx.Document(r"D:\Ferman Ferdaus\client\karin\artikel_indonesia.docx")

# Find 'RESULT AND DISCUSSION'
res_idx = -1
for i, p in enumerate(doc_id.paragraphs):
    if "RESULT AND DISCUSSION" in p.text.upper():
        res_idx = i
        break

print(f"RESULT AND DISCUSSION index in artikel_indonesia.docx: {res_idx}")

# Narrative 1: Lead to table
narrative_1_id = (
    "Pengujian fungsionalitas sistem dilakukan secara komprehensif menggunakan metode Black-Box Testing "
    "dengan teknik equivalence partitioning guna memastikan setiap fitur esensial beroperasi sesuai spesifikasi kebutuhan "
    "yang telah dirancang [20]. Penerapan teknik equivalence partitioning menguji partisi kelas masukan valid dan tidak valid "
    "guna memastikan integritas data formulir sebelum dieksekusi oleh basis data [21]. Pengujian berfokus pada lima belas "
    "skenario krusial yang merepresentasikan titik-titik kritis alur pelayanan, mencakup aspek registrasi identitas, kontrol hak "
    "akses, verifikasi kelengkapan profil pemohon, formulir dinamis multi-layanan, validasi berkas persyaratan, alur siklus revisi "
    "berkas, verifikasi berkas daring, pemindaian kode registrasi loket fisik, hingga pelaporan administratif. Seluruh skenario "
    "pengujian menunjukkan kesesuaian antara hasil yang diharapkan dengan hasil pengujian aktual tanpa ditemukan kegagalan logika "
    "maupun kesalahan eksekusi antarmuka. Rincian skenario pengujian, nilai masukan, luaran yang diharapkan, luaran aktual, serta "
    "status pengujian disajikan pada Tabel 1."
)

# Narrative 2: Discussion of operational impact
narrative_2_id = (
    "Penerapan sistem informasi pengajuan surat berbasis web ini memberikan transformasi signifikan terhadap tata kelola administrasi pelayanan publik pada Kepolisian Resor Tulang Bawang Barat. "
    "Kondisi geografis Kabupaten Tulang Bawang Barat yang mencakup sembilan kecamatan dengan jarak jangkauan mencapai puluhan kilometer sebelumnya menimbulkan inefisiensi waktu dan biaya transportasi yang tinggi bagi masyarakat pemohon. "
    "Ketiadaan media verifikasi dokumen awal kerap menyebabkan pemohon harus kembali ke tempat tinggal asalnya akibat kekurangan berkas persyaratan administratif. "
    "Karakteristik demografis dan persebaran wilayah pemukiman di Kabupaten Tulang Bawang Barat menuntut ketersediaan platform berbasis web yang mudah dijangkau dari perangkat telepon pintar warga [22]. "
    "Keberadaan platform digital ini memungkinkan masyarakat melakukan pemeriksaan mandiri terhadap persyaratan, mengunggah pindaian dokumen dari rumah, serta memastikan kelayakan berkas sebelum mendatangi kantor polres.\n\n"
    "Alur pelayanan persuratan berbasis web memangkas durasi antrean tatap muka secara signifikan di loket fisik polres. "
    "Petugas pelayanan pada masing-masing satuan fungsi (Satintelkam, SPKT, Dokkes, Satresnarkoba, dan Satlantas) dapat memverifikasi keabsahan dokumen administratif secara paralel sebelum pemohon tiba di loket pelayanan. "
    "Mekanisme transisi status transparan delapan tahap memberikan kepastian alur birokrasi bagi masyarakat pemohon secara real-time. "
    "Evaluasi empiris pelayanan persuratan daring di tingkat kepolisian resor menegaskan perlunya kejelasan alur notifikasi status agar pemohon tidak mengalami kebingungan saat menunggu penerbitan dokumen [23]. "
    "Pendekatan pelayanan hibrida ini mempertahankan kekuatan hukum pembuktian fisik melalui pencocokan dokumen asli saat penyerahan surat di loket polres, sejalan dengan prinsip kehati-hatian dalam penyelenggaraan administrasi kepolisian [1].\n\n"
    "Inovasi sistem terpadu lintas satuan fungsi ini memperluas keunggulan operasional dibandingkan aplikasi persuratan kepolisian terdahulu yang berfokus parsial pada satu unit kerja teknis [8]. "
    "Keterpaduan multi-dokumen tersebut melengkapi inisiatif digitalisasi birokrasi kepolisian daerah yang sebelumnya belum menyentuh kebutuhan masyarakat tingkat resor [10]. "
    "Pemanfaatan arsitektur berbasis komponen React dan isolasi direktori dokumen digital memastikan kecepatan respons antarmuka pengguna serta perlindungan kerahasiaan data identitas pemohon. "
    "Hasil implementasi ini mengonfirmasi bahwa modernisasi birokrasi administrasi kepolisian resor melalui pemanfaatan teknologi web mampu meningkatkan akuntabilitas, transparansi, dan efisiensi pelayanan publik secara terukur [18]."
)

# Replace paragraphs 62 and 63 in artikel_indonesia.docx
# 62: 3.2 Discussion
# 63: placeholder
doc_id.paragraphs[62].text = "3.2 Pembahasan (Discussion)"
doc_id.paragraphs[62].style = 'JUDUL-SUB-BAB-BUFNETS'

p_curr = doc_id.paragraphs[63]
p_curr.text = narrative_1_id
p_curr.style = 'PARAGRAF-BUFNETS'
p_curr.paragraph_format.line_spacing = 1.0
p_curr.paragraph_format.space_after = Pt(6)
p_curr.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

# Table Caption
p_cap = doc_id.add_paragraph()
p_curr._p.addnext(p_cap._p)
p_cap.style = 'table and figure title-BUFNETS'
p_cap.paragraph_format.space_before = Pt(6)
p_cap.paragraph_format.space_after = Pt(4)
r1 = p_cap.add_run("Tabel 1. ")
r1.bold = True
r1.font.name = "Times New Roman"
r1.font.size = Pt(10)
r2 = p_cap.add_run("Hasil Pengujian Fungsionalitas Sistem Menggunakan Metode ")
r2.font.name = "Times New Roman"
r2.font.size = Pt(10)
r3 = p_cap.add_run("Black-Box Testing")
r3.italic = True
r3.font.name = "Times New Roman"
r3.font.size = Pt(10)

headers_id = ["No", "Modul / Skenario Pengujian", "Masukan (Input)", "Hasil yang Diharapkan (Expected Result)", "Hasil Pengujian Aktual (Actual Result)", "Status"]
col_widths = [Inches(0.35), Inches(1.20), Inches(1.45), Inches(1.45), Inches(1.35), Inches(0.46)]

new_tbl = doc_id.add_table(rows=1 + len(test_cases_15), cols=6)
p_cap._p.addnext(new_tbl._tbl)

new_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
new_tbl.autofit = False

tblPr = new_tbl._tbl.tblPr
tblCellMar = parse_xml(r'''
    <w:tblCellMar %s>
        <w:top w:w="80" w:type="dxa"/>
        <w:left w:w="100" w:type="dxa"/>
        <w:bottom w:w="80" w:type="dxa"/>
        <w:right w:w="100" w:type="dxa"/>
    </w:tblCellMar>
''' % nsdecls('w'))
tblPr.append(tblCellMar)

hdr_row = new_tbl.rows[0]
trPr = hdr_row._tr.get_or_add_trPr()
trPr.append(parse_xml(r'<w:tblHeader %s/>' % nsdecls('w')))
trPr.append(parse_xml(r'<w:cantSplit %s/>' % nsdecls('w')))

for i, title in enumerate(headers_id):
    cell = hdr_row.cells[i]
    cell.width = col_widths[i]
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

    shading = parse_xml(r'<w:shd %s w:fill="F2F4F7"/>' % nsdecls('w'))
    cell._tc.get_or_add_tcPr().append(shading)

    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.05
    run = p.add_run(title)
    run.bold = True
    run.font.name = "Times New Roman"
    run.font.size = Pt(8.5)

for r_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases_15, start=1):
    row = new_tbl.rows[r_idx]
    trPr = row._tr.get_or_add_trPr()
    trPr.append(parse_xml(r'<w:cantSplit %s/>' % nsdecls('w')))

    data = [str(no), scen, inp, exp, act, stat]
    for c_idx, val in enumerate(data):
        cell = row.cells[c_idx]
        cell.width = col_widths[c_idx]
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(3)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.05

        if c_idx in [0, 5]:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        else:
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT

        run = p.add_run(val)
        run.font.name = "Times New Roman"
        run.font.size = Pt(8.5)

        if c_idx == 5:
            run.bold = True
            run.font.color.rgb = RGBColor(16, 128, 48)

apply_academic_borders(new_tbl, 16)

# Add Narrative 2 paragraphs after the table
p_anchor = new_tbl._tbl
for para_text in narrative_2_id.split("\n\n"):
    p_post = doc_id.add_paragraph()
    p_anchor.addnext(p_post._p)
    p_anchor = p_post._p
    p_post.style = 'PARAGRAF-BUFNETS'
    p_post.paragraph_format.line_spacing = 1.0
    p_post.paragraph_format.space_before = Pt(4)
    p_post.paragraph_format.space_after = Pt(4)
    p_post.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    r_post = p_post.add_run(para_text)
    r_post.font.name = "Times New Roman"
    r_post.font.size = Pt(10)

doc_id.save(r"D:\Ferman Ferdaus\client\karin\artikel_indonesia.docx")
print("Saved artikel_indonesia.docx successfully with Indonesian Table 1 and Discussion!")
