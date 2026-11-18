import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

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
        "Autentikasi Masuk & Proteksi Rute (RBAC)",
        "Menginput surel dan kata sandi valid, serta mencoba mengakses rute URL internal yang tidak sesuai hak akses",
        "Sistem mengotentikasi pengguna dan memblokir akses rute internal tanpa wewenang melalui middleware proteksi",
        "Sistem berhasil mengarahkan pengguna ke antarmuka terotorisasi dan memblokir upaya akses rute tidak sah",
        "Sesuai"
    ),
    (
        3,
        "Pemeriksaan Kelengkapan Profil Pemohon",
        "Mengakses menu buat pengajuan saat data identitas kependudukan profil belum lengkap",
        "Sistem mencegat pengajuan via middleware profile.complete dan mengalihkan pemohon ke form biodata",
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
        "Mengunggah pindaian berkas persyaratan format PDF/JPG/PNG dengan ukuran ≤ 5 MB",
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
        "Mengirimkan (submit) formulir pengajuan lengkap beserta berkas pindaian yang valid",
        "Sistem menerbitkan kode registrasi unik (SPS-YYYYMMDD-XXXX), menetapkan status Pending, dan mengirim notifikasi",
        "Nomor registrasi unik terbit otomatis dan permohonan tercatat dengan status awal Pending",
        "Sesuai"
    ),
    (
        8,
        "Pembatalan Pengajuan Mandiri oleh Pemohon",
        "Menekan tombol pembatalan permohonan pada pengajuan yang berstatus Pending",
        "Sistem memperbarui status permohonan menjadi Cancelled dan membatalkan alur verifikasi loket",
        "Status permohonan berhasil diperbarui menjadi Cancelled dan berkas dinonaktifkan dari antrean",
        "Sesuai"
    ),
    (
        9,
        "Peninjauan Dokumen Digital oleh Petugas (Viewer)",
        "Membuka detail antrean permohonan dan memilih dokumen persyaratan yang diunggah pemohon",
        "Sistem menampilkan pratinjau dokumen pindaian pemohon secara utuh melalui instrumen document viewer",
        "Instrumen viewer berhasil merender berkas pindaian pemohon secara jelas tanpa perlu mengunduh berkas",
        "Sesuai"
    ),
    (
        10,
        "Penetapan Catatan Perbaikan Berkas (Revision Cycle)",
        "Memilih opsi butuh perbaikan, mengisi dialog instruksi catatan koreksi, dan mengirimkan keputusan",
        "Sistem memperbarui status menjadi Needs Correction, mencatat riwayat perubahan, dan meneruskan instruksi ke pemohon",
        "Status permohonan berubah menjadi Needs Correction dan catatan instruksi revisi tampil pada dashboard pemohon",
        "Sesuai"
    ),
    (
        11,
        "Unggah Ulang Dokumen Perbaikan oleh Pemohon",
        "Mengunggah berkas pindaian revisi sesuai instruksi verifikator dan menekan tombol kirim ulang",
        "Berkas usang tergantikan oleh dokumen baru dan status permohonan otomatis bertransisi kembali ke status Pending",
        "Berkas revisi berhasil disimpan menggantikan dokumen lama dan status permohonan kembali aktif sebagai Pending",
        "Sesuai"
    ),
    (
        12,
        "Persetujuan Verifikasi Daring (Approval) & Cetak",
        "Memilih opsi setujui verifikasi berkas (Verified) setelah seluruh dokumen digital dinyatakan sah dan lengkap",
        "Status permohonan diperbarui menjadi Verified, berlanjut ke tahap cetak fisik (Processing), dan menerbitkan bukti pengambilan",
        "Status berhasil diperbarui menjadi Verified dan beralih ke Processing dengan bukti registrasi siap diunduh pemohon",
        "Sesuai"
    ),
    (
        13,
        "Pemindaian Kode Registrasi di Loket Fisik (Scanner)",
        "Memindai barcode/QR kode registrasi bukti pendaftaran fisik pemohon menggunakan alat pemindai loket",
        "Sistem mengenali nomor registrasi dan membuka lembar kerja pencocokan fisik pemohon secara otomatis",
        "Sistem berhasil mengidentifikasi kode registrasi dan menampilkan berkas permohonan pemohon secara instan",
        "Sesuai"
    ),
    (
        14,
        "Pencocokan Dokumen Fisik Asli & Penyerahan Surat",
        "Mencocokkan berkas fisik asli pemohon dengan arsip dan menekan tombol konfirmasi penyerahan dokumen",
        "Sistem memvalidasi kesesuaian fisik, menyelesaikan alur pelayanan, dan memperbarui status akhir menjadi Picked Up",
        "Status akhir permohonan berhasil diperbarui menjadi Picked Up dan transaksi pelayanan ditutup secara tuntas",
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

def create_table_docx(filepath):
    doc = docx.Document()

    # Page setup: A4, 1-inch margins (matching BUFNETS template)
    section = doc.sections[0]
    section.page_width = Inches(8.26875)
    section.page_height = Inches(11.69375)
    section.top_margin = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)

    # Narrative explanation (MUST BE ABOVE THE TABLE)
    p_lead = doc.add_paragraph()
    p_lead.paragraph_format.line_spacing = 1.15
    p_lead.paragraph_format.space_after = Pt(8)
    p_lead.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    r_lead = p_lead.add_run(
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
    r_lead.font.name = "Times New Roman"
    r_lead.font.size = Pt(10)

    # Caption paragraph
    p_cap = doc.add_paragraph()
    p_cap.paragraph_format.space_before = Pt(6)
    p_cap.paragraph_format.space_after = Pt(4)
    p_cap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r_cap1 = p_cap.add_run("Tabel 1. ")
    r_cap1.bold = True
    r_cap1.font.name = "Times New Roman"
    r_cap1.font.size = Pt(10)
    r_cap2 = p_cap.add_run("Hasil Pengujian Fungsionalitas Sistem Menggunakan Metode ")
    r_cap2.font.name = "Times New Roman"
    r_cap2.font.size = Pt(10)
    r_cap3 = p_cap.add_run("Black-Box Testing")
    r_cap3.italic = True
    r_cap3.font.name = "Times New Roman"
    r_cap3.font.size = Pt(10)

    # Table creation
    headers = [
        "No",
        "Modul / Skenario Pengujian",
        "Masukan (Input)",
        "Hasil yang Diharapkan\n(Expected Result)",
        "Hasil Pengujian Aktual\n(Actual Result)",
        "Status"
    ]
    # Total width = 6.26 in to exactly match printable area of A4 with 1-in margins
    col_widths = [Inches(0.35), Inches(1.20), Inches(1.45), Inches(1.45), Inches(1.35), Inches(0.46)]

    table = doc.add_table(rows=1 + len(test_cases_15), cols=6)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    # XML Table formatting: cell margins
    tblPr = table._tbl.tblPr
    tblCellMar = parse_xml(r'''
        <w:tblCellMar %s>
            <w:top w:w="80" w:type="dxa"/>
            <w:left w:w="100" w:type="dxa"/>
            <w:bottom w:w="80" w:type="dxa"/>
            <w:right w:w="100" w:type="dxa"/>
        </w:tblCellMar>
    ''' % nsdecls('w'))
    tblPr.append(tblCellMar)

    # Header Row
    hdr_row = table.rows[0]
    # Set header repeat across pages (tblHeader) and prevent split
    trPr = hdr_row._tr.get_or_add_trPr()
    trPr.append(parse_xml(r'<w:tblHeader %s/>' % nsdecls('w')))
    trPr.append(parse_xml(r'<w:cantSplit %s/>' % nsdecls('w')))

    for i, title in enumerate(headers):
        cell = hdr_row.cells[i]
        cell.width = col_widths[i]
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

        # Shading background #F2F4F7 (light gray/blue professional header)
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

    # Data Rows
    for r_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases_15, start=1):
        row = table.rows[r_idx]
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

            # Highlight status column bold green
            if c_idx == 5:
                run.bold = True
                run.font.color.rgb = RGBColor(16, 128, 48)

    # Set Borders: Standard Academic 3-line table with subtle inner horizontal lines
    # Header: top border 1pt (sz=8), bottom border 0.75pt (sz=6)
    # Inner rows: bottom border 0.25pt subtle (sz=2, color=D3D3D3)
    # Bottom row: bottom border 1pt (sz=8)
    def apply_cell_border(cell, top=None, bottom=None):
        tcPr = cell._tc.get_or_add_tcPr()
        tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
        # Nil for left and right
        tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))

        if top:
            tcBorders.append(parse_xml(rf'<w:top %s w:val="{top.get("val","single")}" w:sz="{top.get("sz","4")}" w:space="0" w:color="{top.get("color","000000")}"/>' % nsdecls('w')))
        else:
            tcBorders.append(parse_xml(r'<w:top %s w:val="nil"/>' % nsdecls('w')))

        if bottom:
            tcBorders.append(parse_xml(rf'<w:bottom %s w:val="{bottom.get("val","single")}" w:sz="{bottom.get("sz","4")}" w:space="0" w:color="{bottom.get("color","000000")}"/>' % nsdecls('w')))
        else:
            tcBorders.append(parse_xml(r'<w:bottom %s w:val="nil"/>' % nsdecls('w')))

        tcPr.append(tcBorders)

    border_thick = {"val": "single", "sz": "10", "color": "000000"}  # ~1.25 pt
    border_med = {"val": "single", "sz": "6", "color": "000000"}    # ~0.75 pt
    border_light = {"val": "single", "sz": "2", "color": "CCCCCC"}  # ~0.25 pt light gray

    for c in range(6):
        apply_cell_border(table.rows[0].cells[c], top=border_thick, bottom=border_med)
        for r in range(1, 15):
            apply_cell_border(table.rows[r].cells[c], top=None, bottom=border_light)
        apply_cell_border(table.rows[15].cells[c], top=None, bottom=border_thick)

    doc.save(filepath)
    print(f"Successfully generated high-quality Word table: {filepath}")

create_table_docx(r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_blackbox.docx")
