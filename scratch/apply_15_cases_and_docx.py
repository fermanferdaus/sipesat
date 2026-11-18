import re
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

# 15 Essential Test Cases
test_cases_15 = [
    (
        1,
        "Registrasi Akun Pemohon Baru",
        "Menginput NIK 16 digit valid, nama lengkap, surel, nomor telepon, dan kata sandi",
        "Sistem memvalidasi format NIK 16 digit, mencegah duplikasi akun terdaftar, dan mengenkripsi kata sandi",
        "Sistem berhasil memvalidasi format NIK 16 digit, menolak data duplikat, dan menyimpan akun terenkripsi",
        "Sesuai"
    ),
    (
        2,
        "Autentikasi Masuk & Proteksi Rute (*RBAC*)",
        "Menginput surel dan kata sandi valid, serta mencoba mengakses rute URL internal yang tidak sesuai hak akses",
        "Sistem mengotentikasi pengguna dan memblokir akses rute internal tanpa wewenang melalui *middleware* proteksi",
        "Sistem berhasil mengarahkan pengguna ke antarmuka terotorisasi dan memblokir upaya akses rute tidak sah",
        "Sesuai"
    ),
    (
        3,
        "Pemeriksaan Kelengkapan Profil Pemohon",
        "Mengakses menu buat pengajuan saat data identitas kependudukan profil belum lengkap",
        "Sistem mencegat pengajuan via *middleware* `profile.complete` dan mengalihkan pemohon ke form biodata",
        "Sistem berhasil mencegat permohonan dan mewajibkan pemohon melengkapi biodata identitas sebelum membuat pengajuan",
        "Sesuai"
    ),
    (
        4,
        "Pemilihan Layanan & Formulir Dinamis",
        "Memilih 1 dari 5 jenis layanan (SKCK, SKTLK, SIK, Rekomendasi Narkoba, Pengawalan Lantas)",
        "Sistem memuat halaman formulir spesifik dengan bidang isian dinamis sesuai karakteristik surat",
        "Formulir dinamis berhasil dirender sesuai parameter kebutuhan jenis layanan yang dipilih",
        "Sesuai"
    ),
    (
        5,
        "Pengunggahan Berkas Persyaratan Digital Valid",
        "Mengunggah pindaian berkas persyaratan format PDF/JPG/PNG dengan ukuran $\le$ 5 MB",
        "Sistem memvalidasi tipe MIME berkas, mengenkripsi nama file acak, dan menyimpannya pada direktori terisolasi",
        "Berkas persyaratan berhasil tersimpan pada direktori terisolasi dengan identitas acak terenkripsi",
        "Sesuai"
    ),
    (
        6,
        "Validasi Penolakan Berkas Persyaratan Ilegal",
        "Mengunggah berkas format non-standar (contoh: .exe, .sh) atau kapasitas ukuran > 5 MB",
        "Sistem menolak berkas, membatalkan proses unggahan, dan menyajikan pesan peringatan kesalahan",
        "Sistem menampilkan notifikasi penolakan berkas ilegal dan mencegah penyimpanan ke server",
        "Sesuai"
    ),
    (
        7,
        "Penerbitan Nomor Registrasi Unik Otomatis",
        "Mengirimkan (*submit*) formulir pengajuan lengkap beserta berkas pindaian yang valid",
        "Sistem menerbitkan kode registrasi unik (`SPS-YYYYMMDD-XXXX`), menetapkan status *Pending*, dan mengirim notifikasi",
        "Nomor registrasi unik terbit otomatis dan permohonan tercatat dengan status awal *Pending*",
        "Sesuai"
    ),
    (
        8,
        "Pembatalan Pengajuan Mandiri oleh Pemohon",
        "Menekan tombol pembatalan permohonan pada pengajuan yang berstatus *Pending*",
        "Sistem memperbarui status permohonan menjadi *Cancelled* dan membatalkan alur verifikasi loket",
        "Status permohonan berhasil diperbarui menjadi *Cancelled* dan berkas dinonaktifkan dari antrean",
        "Sesuai"
    ),
    (
        9,
        "Peninjauan Dokumen Digital oleh Petugas (*Viewer*)",
        "Membuka detail antrean permohonan dan memilih dokumen persyaratan yang diunggah pemohon",
        "Sistem menampilkan pratinjau dokumen pindaian pemohon secara utuh melalui instrumen *document viewer*",
        "Instrumen *viewer* berhasil merender berkas pindaian pemohon secara jelas tanpa perlu mengunduh berkas",
        "Sesuai"
    ),
    (
        10,
        "Penetapan Catatan Perbaikan Berkas (*Revision Cycle*)",
        "Memilih opsi butuh perbaikan, mengisi dialog instruksi catatan koreksi, dan mengirimkan keputusan",
        "Sistem memperbarui status menjadi *Needs Correction*, mencatat riwayat perubahan, dan meneruskan instruksi ke pemohon",
        "Status permohonan berubah menjadi *Needs Correction* dan catatan instruksi revisi tampil pada dashboard pemohon",
        "Sesuai"
    ),
    (
        11,
        "Unggah Ulang Dokumen Perbaikan oleh Pemohon",
        "Mengunggah berkas pindaian revisi sesuai instruksi verifikator dan menekan tombol kirim ulang",
        "Berkas usang tergantikan oleh dokumen baru dan status permohonan otomatis bertransisi kembali ke status *Pending*",
        "Berkas revisi berhasil disimpan menggantikan dokumen lama dan status permohonan kembali aktif sebagai *Pending*",
        "Sesuai"
    ),
    (
        12,
        "Persetujuan Verifikasi Daring (*Approval*) & Cetak",
        "Memilih opsi setujui verifikasi berkas (*Verified*) setelah seluruh dokumen digital dinyatakan sah dan lengkap",
        "Status permohonan diperbarui menjadi *Verified*, berlanjut ke tahap cetak fisik (*Processing*), dan menerbitkan bukti pengambilan",
        "Status berhasil diperbarui menjadi *Verified* dan beralih ke *Processing* dengan bukti registrasi siap diunduh pemohon",
        "Sesuai"
    ),
    (
        13,
        "Pemindaian Kode Registrasi di Loket Fisik (*Scanner*)",
        "Memindai barcode/QR kode registrasi bukti pendaftaran fisik pemohon menggunakan alat pemindai loket",
        "Sistem mengenali nomor registrasi dan membuka lembar kerja pencocokan fisik pemohon secara otomatis",
        "Sistem berhasil mengidentifikasi kode registrasi dan menampilkan berkas permohonan pemohon secara instan",
        "Sesuai"
    ),
    (
        14,
        "Pencocokan Dokumen Fisik Asli & Penyerahan Surat",
        "Mencocokkan berkas fisik asli pemohon dengan arsip dan menekan tombol konfirmasi penyerahan dokumen",
        "Sistem memvalidasi kesesuaian fisik, menyelesaikan alur pelayanan, dan memperbarui status akhir menjadi *Picked Up*",
        "Status akhir permohonan berhasil diperbarui menjadi *Picked Up* dan transaksi pelayanan ditutup secara tuntas",
        "Sesuai"
    ),
    (
        15,
        "Rekapitulasi Laporan Pelayanan oleh Administrator",
        "Menentukan filter rentang tanggal, kategori layanan kepolisian, dan status pada panel laporan",
        "Sistem mengkalkulasi rekapitulasi data secara akurat dan mengekspor laporan transaksi dalam format tabular",
        "Laporan rekapitulasi pelayanan berhasil diunduh dengan struktur data transaksi yang valid dan rapi",
        "Sesuai"
    )
]

# 1. Update Markdown files
narrative = """### a. Evaluasi Fungsionalitas Melalui Pengujian Black-Box
Pengujian fungsionalitas sistem dilakukan secara komprehensif menggunakan metode *Black-Box Testing* dengan teknik *equivalence partitioning* guna memastikan setiap fitur esensial beroperasi sesuai spesifikasi kebutuhan yang telah dirancang [20]. Penerapan teknik *equivalence partitioning* menguji partisi kelas masukan valid dan tidak valid guna memastikan integritas data formulir sebelum dieksekusi oleh basis data [21]. Pengujian berfokus pada lima belas skenario krusial yang merepresentasikan titik-titik kritis alur pelayanan, mencakup aspek registrasi identitas, kontrol hak akses, verifikasi kelengkapan profil pemohon, formulir dinamis multi-layanan, validasi berkas persyaratan, alur siklus revisi berkas, verifikasi berkas daring, pemindaian kode registrasi loket fisik, hingga pelaporan administratif. Seluruh skenario pengujian menunjukkan kesesuaian antara hasil yang diharapkan dengan hasil pengujian aktual tanpa ditemukan kegagalan logika maupun kesalahan eksekusi antarmuka. Rincian skenario pengujian, nilai masukan, luaran yang diharapkan, luaran aktual, serta status pengujian disajikan pada Tabel 1."""

md_table_lines = [
    narrative,
    "",
    "Tabel 1. Hasil Pengujian Fungsionalitas Sistem Menggunakan Metode *Black-Box Testing*",
    "",
    "| No | Modul / Skenario Pengujian | Masukan (*Input*) | Hasil yang Diharapkan (*Expected Result*) | Hasil Pengujian Aktual (*Actual Result*) | Status |",
    "|:---:|:---|:---|:---|:---|:---:|"
]

for no, scen, inp, exp, act, stat in test_cases_15:
    md_table_lines.append(f"| {no} | {scen} | {inp} | {exp} | {act} | {stat} |")

new_section_a = "\n".join(md_table_lines) + "\n\n"

target_files = [
    r"D:\Ferman Ferdaus\client\karin\markdown\hasil_dan_pembahasan_polres_tubaba.md",
    r"D:\Ferman Ferdaus\client\karin\markdown\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\artikel_jurnal_polres_tubaba_lengkap.md"
]

for filepath in target_files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    idx_start = content.find("### a. Evaluasi Fungsionalitas")
    idx_end = content.find("### b. Analisis Dampak")
    if idx_start == -1 or idx_end == -1:
        print(f"Error: Could not find section markers in {filepath}")
        sys.exit(1)

    updated_content = content[:idx_start] + new_section_a + content[idx_end:]

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(updated_content)

    print(f"Successfully updated markdown: {filepath}")

# 2. Generate Word-Ready TSV / TXT file
txt_lines = [
    "No\tModul / Skenario Pengujian\tMasukan (Input)\tHasil yang Diharapkan (Expected Result)\tHasil Pengujian Aktual (Actual Result)\tStatus"
]
for no, scen, inp, exp, act, stat in test_cases_15:
    # Remove markdown formatting like * or ` for clean Word paste
    scen_clean = scen.replace("*", "").replace("`", "")
    inp_clean = inp.replace("*", "").replace("`", "")
    exp_clean = exp.replace("*", "").replace("`", "")
    act_clean = act.replace("*", "").replace("`", "")
    txt_lines.append(f"{no}\t{scen_clean}\t{inp_clean}\t{exp_clean}\t{act_clean}\t{stat}")

txt_path = r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_word_ready.txt"
with open(txt_path, 'w', encoding='utf-8') as f:
    f.write("\n".join(txt_lines))
print(f"Successfully generated Word-ready text: {txt_path}")

# 3. Generate Native .docx file using python-docx
doc = docx.Document()

# Set page margins to standard 1 inch
for sec in doc.sections:
    sec.top_margin = Inches(1)
    sec.bottom_margin = Inches(1)
    sec.left_margin = Inches(1)
    sec.right_margin = Inches(1)

# Title
p_title = doc.add_paragraph()
r_title = p_title.add_run("Tabel 1. Hasil Pengujian Fungsionalitas Sistem Menggunakan Metode Black-Box Testing")
r_title.bold = True
r_title.font.name = "Times New Roman"
r_title.font.size = Pt(10)
p_title.paragraph_format.space_after = Pt(6)

# Create table with 1 header row + 15 data rows = 16 rows, 6 columns
table = doc.add_table(rows=16, cols=6)
table.alignment = WD_TABLE_ALIGNMENT.CENTER

headers = ["No", "Modul / Skenario Pengujian", "Masukan (Input)", "Hasil yang Diharapkan (Expected Result)", "Hasil Pengujian Aktual (Actual Result)", "Status"]
col_widths = [Inches(0.4), Inches(1.3), Inches(1.5), Inches(1.6), Inches(1.6), Inches(0.6)]

# Format header row
hdr_cells = table.rows[0].cells
for i, title in enumerate(headers):
    hdr_cells[i].text = title
    hdr_cells[i].width = col_widths[i]
    p = hdr_cells[i].paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(3)
    for run in p.runs:
        run.bold = True
        run.font.name = "Times New Roman"
        run.font.size = Pt(9)

# Format data rows
for row_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases_15, start=1):
    row_cells = table.rows[row_idx].cells
    data = [
        str(no),
        scen.replace("*", "").replace("`", ""),
        inp.replace("*", "").replace("`", ""),
        exp.replace("*", "").replace("`", ""),
        act.replace("*", "").replace("`", ""),
        stat
    ]
    for c_idx, val in enumerate(data):
        row_cells[c_idx].text = val
        row_cells[c_idx].width = col_widths[c_idx]
        p = row_cells[c_idx].paragraphs[0]
        p.paragraph_format.space_before = Pt(3)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.05
        # Align center for No and Status, left for others
        if c_idx in [0, 5]:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        else:
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for run in p.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(9)

# Set borders (IEEE style: top border, bottom of header border, bottom of table border)
def set_cell_border(cell, **kwargs):
    """
    kwargs: top, bottom, left, right
    values: {"val": "single", "sz": "4", "color": "000000"}
    """
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = tcPr.first_child_found_in("w:tcBorders")
    if tcBorders is None:
        tcBorders = OxmlElement('w:tcBorders')
        tcPr.append(tcBorders)
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        edge_data = kwargs.get(edge)
        if edge_data:
            tag = 'w:{}'.format(edge)
            element = tcBorders.find(qn(tag))
            if element is None:
                element = OxmlElement(tag)
                tcBorders.append(element)
            for key, val in edge_data.items():
                element.set(qn('w:{}'.format(key)), str(val))

border_thick = {"val": "single", "sz": "8", "color": "000000"}
border_thin = {"val": "single", "sz": "4", "color": "000000"}
border_none = {"val": "nil"}

for c_idx in range(6):
    set_cell_border(table.rows[0].cells[c_idx], top=border_thick, bottom=border_thin, left=border_none, right=border_none)
    for r_idx in range(1, 15):
        set_cell_border(table.rows[r_idx].cells[c_idx], top=border_none, bottom=border_none, left=border_none, right=border_none)
    set_cell_border(table.rows[15].cells[c_idx], top=border_none, bottom=border_thick, left=border_none, right=border_none)

docx_path = r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_blackbox.docx"
doc.save(docx_path)
print(f"Successfully generated native Word document: {docx_path}")

print("All tasks completed successfully!")
