import re
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

# 15 Ringkas Indonesian Test Cases
test_cases_15_id_short = [
    (
        1,
        "Registrasi Akun Pemohon Baru",
        "Input NIK 16 digit valid, surel, dan kata sandi",
        "Sistem memvalidasi data dan akun berhasil terdaftar",
        "Akun baru pemohon berhasil terdaftar",
        "Sesuai"
    ),
    (
        2,
        "Autentikasi Masuk & Proteksi Rute (RBAC)",
        "Input surel dan kata sandi valid; coba akses URL internal",
        "Pengguna masuk ke halaman hak akses; rute internal terblokir",
        "Pengguna berhasil masuk dan rute tidak sah terblokir",
        "Sesuai"
    ),
    (
        3,
        "Validasi Kelengkapan Profil Pemohon",
        "Akses menu pengajuan saat data profil kependudukan kosong",
        "Sistem mencegat pengajuan dan mengalihkan ke form profil",
        "Pengajuan dicegat dan pemohon diarahkan melengkapi profil",
        "Sesuai"
    ),
    (
        4,
        "Pemilihan Layanan & Formulir Dinamis",
        "Pilih jenis layanan (SKCK, SKTLK, SIK, Narkoba, Lantas)",
        "Sistem menampilkan formulir dinamis sesuai layanan",
        "Formulir dinamis berhasil ditampilkan sesuai jenis surat",
        "Sesuai"
    ),
    (
        5,
        "Unggah Berkas Persyaratan Digital Valid",
        "Unggah berkas pindaian (PDF/JPG/PNG) ukuran ≤ 5 MB",
        "Berkas tersimpan pada penyimpanan aman terisolasi",
        "Berkas berhasil disimpan pada direktori terisolasi",
        "Sesuai"
    ),
    (
        6,
        "Validasi Penolakan Berkas Ilegal",
        "Unggah berkas format non-standar (.exe) atau ukuran > 5 MB",
        "Sistem menolak berkas dan menampilkan pesan kesalahan",
        "Berkas ditolak dan sistem menampilkan notifikasi kesalahan",
        "Sesuai"
    ),
    (
        7,
        "Penerbitan Nomor Registrasi Otomatis",
        "Kirim formulir pengajuan lengkap beserta berkas pindaian",
        "Nomor registrasi unik terbit otomatis dengan status Pending",
        "Nomor registrasi unik terbit dan tercatat sebagai Pending",
        "Sesuai"
    ),
    (
        8,
        "Pembatalan Pengajuan oleh Pemohon",
        "Klik tombol batalkan pada permohonan berstatus Pending",
        "Status permohonan berubah menjadi Cancelled",
        "Status permohonan berhasil diperbarui menjadi Cancelled",
        "Sesuai"
    ),
    (
        9,
        "Peninjauan Berkas Digital oleh Petugas",
        "Buka detail berkas pemohon dan pilih pindaian dokumen",
        "Pindaian berkas tampil utuh pada peninjau dokumen (viewer)",
        "Pindaian dokumen berhasil ditampilkan secara jelas",
        "Sesuai"
    ),
    (
        10,
        "Penetapan Catatan Perbaikan (Revision)",
        "Pilih opsi butuh perbaikan dan input catatan koreksi",
        "Status berubah menjadi Needs Correction dan catatan terkirim",
        "Status berhasil diubah dan catatan muncul di akun pemohon",
        "Sesuai"
    ),
    (
        11,
        "Unggah Ulang Berkas Revisi Pemohon",
        "Unggah berkas perbaikan dan klik kirim ulang",
        "Berkas lama tergantikan dan status kembali Pending",
        "Berkas berhasil diperbarui dan status kembali Pending",
        "Sesuai"
    ),
    (
        12,
        "Persetujuan Verifikasi Daring & Cetak",
        "Klik setujui verifikasi setelah berkas dinyatakan lengkap",
        "Status beralih ke Verified lalu Processing untuk cetak",
        "Status berhasil diperbarui ke Verified dan Processing",
        "Sesuai"
    ),
    (
        13,
        "Pemindaian Kode Registrasi di Loket",
        "Pindai barcode/QR kode registrasi bukti pendaftaran fisik",
        "Sistem mengenali kode dan membuka lembar kerja pemohon",
        "Data permohonan berhasil ditemukan secara instan",
        "Sesuai"
    ),
    (
        14,
        "Pencocokan Fisik Asli & Serah Terima",
        "Cocokkan dokumen fisik asli dan klik konfirmasi penyerahan",
        "Sistem memperbarui status akhir menjadi Picked Up",
        "Status akhir permohonan berhasil diperbarui ke Picked Up",
        "Sesuai"
    ),
    (
        15,
        "Rekapitulasi Laporan Administrator",
        "Tentukan filter tanggal, jenis surat, dan unduh laporan",
        "Sistem mengekspor rekapitulasi data ke format tabular",
        "Laporan rekapitulasi pelayanan berhasil diunduh",
        "Sesuai"
    )
]

# 15 Concise English Test Cases
test_cases_15_en_short = [
    (
        1,
        "New Applicant Account Registration",
        "Enter valid 16-digit NIK, email, and password",
        "System validates data and account is registered",
        "New applicant account successfully registered",
        "Valid"
    ),
    (
        2,
        "User Authentication & Route Protection (RBAC)",
        "Enter valid credentials; attempt unauthorized route access",
        "User directed to authorized page; internal routes blocked",
        "User successfully logged in and unauthorized routes blocked",
        "Valid"
    ),
    (
        3,
        "Applicant Profile Completeness Verification",
        "Access application menu while profile data is incomplete",
        "System intercepts submission and redirects to profile form",
        "Submission intercepted and redirected to complete profile",
        "Valid"
    ),
    (
        4,
        "Service Selection & Dynamic Form Rendering",
        "Select service type (SKCK, SKTLK, SIK, Drug Clearance, Escort)",
        "System renders dynamic form according to selected service",
        "Dynamic form successfully rendered for the service",
        "Valid"
    ),
    (
        5,
        "Valid Digital Requirement File Upload",
        "Upload scanned document (PDF/JPG/PNG) size ≤ 5 MB",
        "File stored securely in an isolated directory",
        "File successfully stored in isolated storage directory",
        "Valid"
    ),
    (
        6,
        "Rejection of Invalid Prerequisite Files",
        "Upload non-standard file (.exe) or file exceeding 5 MB",
        "System rejects file and displays error message",
        "File rejected and error alert displayed",
        "Valid"
    ),
    (
        7,
        "Automated Unique Registration Number Generation",
        "Submit completed application form and requirement scans",
        "Unique registration code generated with Pending status",
        "Unique registration number generated with Pending status",
        "Valid"
    ),
    (
        8,
        "Applicant Self-Cancellation of Application",
        "Click cancel button on a Pending submission",
        "Application status updated to Cancelled",
        "Application status successfully updated to Cancelled",
        "Valid"
    ),
    (
        9,
        "Digital Document Examination via Viewer",
        "Open application details and select uploaded document scan",
        "Document scan displayed clearly in the embedded viewer",
        "Document scan successfully rendered in the viewer",
        "Valid"
    ),
    (
        10,
        "Document Revision Note Issuance (Revision)",
        "Select revision action and enter correction instructions",
        "Status updated to Needs Correction and notes sent to user",
        "Status updated and revision notes displayed to applicant",
        "Valid"
    ),
    (
        11,
        "Applicant Document Re-upload (Resubmission)",
        "Upload corrected document scan and click resubmit",
        "Outdated file replaced and status returns to Pending",
        "File updated and status successfully returns to Pending",
        "Valid"
    ),
    (
        12,
        "Online Verification Approval & Printing",
        "Click approve verification after documents confirmed valid",
        "Status updates to Verified then Processing for printing",
        "Status successfully updated to Verified and Processing",
        "Valid"
    ),
    (
        13,
        "Registration Code Barcode Scanning at Counter",
        "Scan registration barcode using the counter scanner device",
        "System recognizes code and opens applicant record",
        "Application record instantly retrieved upon scanning",
        "Valid"
    ),
    (
        14,
        "Physical Document Verification & Handover",
        "Verify physical documents and click confirm handover",
        "System updates final status to Picked Up",
        "Final status successfully updated to Picked Up",
        "Valid"
    ),
    (
        15,
        "Service Report Recapitulation Export",
        "Set date filter, service type, and click export report",
        "System exports recapitulation data to tabular format",
        "Service recapitulation report successfully downloaded",
        "Valid"
    )
]

# Verification of constraints
forbidden = ['sipesat', 'terbukti', 'audit log']
for no, scen, inp, exp, act, stat in test_cases_15_id_short:
    row_text = f"{scen} {inp} {exp} {act} {stat}"
    for f in forbidden:
        if re.search(rf'\b{f}\b', row_text, re.IGNORECASE):
            print(f"Forbidden word '{f}' in ID case {no}")
            sys.exit(1)

for no, scen, inp, exp, act, stat in test_cases_15_en_short:
    row_text = f"{scen} {inp} {exp} {act} {stat}"
    for f in forbidden:
        if re.search(rf'\b{f}\b', row_text, re.IGNORECASE):
            print(f"Forbidden word '{f}' in EN case {no}")
            sys.exit(1)

conjunctions_id = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

for no, scen, inp, exp, act, stat in test_cases_15_id_short:
    for field_val in [scen, inp, exp, act]:
        sentences = re.split(r'(?<=[.!?])\s+', field_val)
        for s in sentences:
            s_clean = s.strip()
            if not s_clean:
                continue
            w1 = s_clean.split()[0].lower().strip("*,._()\"'")
            w2 = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
            for c in conjunctions_id:
                if w1 == c or w2 == c:
                    print(f"Starts with conjunction '{c}' in ID case {no}: {s_clean}")
                    sys.exit(1)

conjunctions_en = [
    'and', 'however', 'but', 'furthermore', 'in addition', 'moreover', 'although',
    'therefore', 'thus', 'hence', 'meanwhile', 'besides', 'so', 'because'
]

for no, scen, inp, exp, act, stat in test_cases_15_en_short:
    for field_val in [scen, inp, exp, act]:
        sentences = re.split(r'(?<=[.!?])\s+', field_val)
        for s in sentences:
            s_clean = s.strip()
            if not s_clean:
                continue
            w1 = s_clean.split()[0].lower().strip("*,._()\"'")
            w2 = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
            for c in conjunctions_en:
                if w1 == c or w2 == c:
                    print(f"Starts with conjunction '{c}' in EN case {no}: {s_clean}")
                    sys.exit(1)

print("Constraint verification passed for all concise test cases!")

# Helper: Apply academic borders
def apply_academic_borders(table, total_rows):
    border_thick = {"val": "single", "sz": "10", "color": "000000"}
    border_med = {"val": "single", "sz": "6", "color": "000000"}
    border_light = {"val": "single", "sz": "2", "color": "CCCCCC"}

    for c in range(6):
        tcPr = table.rows[0].cells[c]._tc.get_or_add_tcPr()
        tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
        tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:top %s w:val="single" w:sz="10" w:space="0" w:color="000000"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:bottom %s w:val="single" w:sz="6" w:space="0" w:color="000000"/>' % nsdecls('w')))
        tcPr.append(tcBorders)

        for r in range(1, total_rows - 1):
            tcPr = table.rows[r].cells[c]._tc.get_or_add_tcPr()
            tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
            tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
            tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))
            tcBorders.append(parse_xml(r'<w:top %s w:val="nil"/>' % nsdecls('w')))
            tcBorders.append(parse_xml(r'<w:bottom %s w:val="single" w:sz="2" w:space="0" w:color="CCCCCC"/>' % nsdecls('w')))
            tcPr.append(tcBorders)

        tcPr = table.rows[total_rows - 1].cells[c]._tc.get_or_add_tcPr()
        tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
        tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:top %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:bottom %s w:val="single" w:sz="10" w:space="0" w:color="000000"/>' % nsdecls('w')))
        tcPr.append(tcBorders)

# 1. Update Markdown files (Indonesian)
narrative_id = """### a. Evaluasi Fungsionalitas Melalui Pengujian Black-Box
Pengujian fungsionalitas sistem dilakukan secara komprehensif menggunakan metode *Black-Box Testing* dengan teknik *equivalence partitioning* guna memastikan setiap fitur esensial beroperasi sesuai spesifikasi kebutuhan yang telah dirancang [20]. Penerapan teknik *equivalence partitioning* menguji partisi kelas masukan valid dan tidak valid guna memastikan integritas data formulir sebelum dieksekusi oleh basis data [21]. Pengujian berfokus pada lima belas skenario krusial yang merepresentasikan titik-titik kritis alur pelayanan, mencakup aspek registrasi identitas, kontrol hak akses, verifikasi kelengkapan profil pemohon, formulir dinamis multi-layanan, validasi berkas persyaratan, alur siklus revisi berkas, verifikasi berkas daring, pemindaian kode registrasi loket fisik, hingga pelaporan administratif. Seluruh skenario pengujian menunjukkan kesesuaian antara hasil yang diharapkan dengan hasil pengujian aktual tanpa ditemukan kegagalan logika maupun kesalahan eksekusi antarmuka. Rincian skenario pengujian, nilai masukan, luaran yang diharapkan, luaran aktual, serta status pengujian disajikan pada Tabel 1."""

md_lines_id = [
    narrative_id,
    "",
    "Tabel 1. Hasil Pengujian Fungsionalitas Sistem Menggunakan Metode *Black-Box Testing*",
    "",
    "| No | Modul / Skenario Pengujian | Masukan (*Input*) | Hasil yang Diharapkan (*Expected Result*) | Hasil Pengujian Aktual (*Actual Result*) | Status |",
    "|:---:|:---|:---|:---|:---|:---:|"
]
for no, scen, inp, exp, act, stat in test_cases_15_id_short:
    md_lines_id.append(f"| {no} | {scen} | {inp} | {exp} | {act} | {stat} |")

new_sec_a_id = "\n".join(md_lines_id) + "\n\n"

for fp in [
    r"D:\Ferman Ferdaus\client\karin\markdown\hasil_dan_pembahasan_polres_tubaba.md",
    r"D:\Ferman Ferdaus\client\karin\markdown\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\artikel_jurnal_polres_tubaba_lengkap.md"
]:
    with open(fp, 'r', encoding='utf-8') as f:
        c = f.read()
    i1 = c.find("### a. Evaluasi Fungsionalitas")
    i2 = c.find("### b. Analisis Dampak")
    if i1 != -1 and i2 != -1:
        updated = c[:i1] + new_sec_a_id + c[i2:]
        with open(fp, 'w', encoding='utf-8') as f:
            f.write(updated)
        print(f"Updated markdown: {fp}")

# 2. Update TSV files
# ID TSV
tsv_id = ["No\tModul / Skenario Pengujian\tMasukan (Input)\tHasil yang Diharapkan (Expected Result)\tHasil Pengujian Aktual (Actual Result)\tStatus"]
for no, scen, inp, exp, act, stat in test_cases_15_id_short:
    tsv_id.append(f"{no}\t{scen}\t{inp}\t{exp}\t{act}\t{stat}")
with open(r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_word_ready.txt", 'w', encoding='utf-8') as f:
    f.write("\n".join(tsv_id))
print("Updated tabel_pengujian_word_ready.txt")

# EN TSV
tsv_en = ["No\tModule / Test Scenario\tInput\tExpected Result\tActual Result\tStatus"]
for no, scen, inp, exp, act, stat in test_cases_15_en_short:
    tsv_en.append(f"{no}\t{scen}\t{inp}\t{exp}\t{act}\t{stat}")
with open(r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_word_ready_english.txt", 'w', encoding='utf-8') as f:
    f.write("\n".join(tsv_en))
print("Updated tabel_pengujian_word_ready_english.txt")

# 3. Helper: Populate Word Table
col_widths = [Inches(0.35), Inches(1.20), Inches(1.45), Inches(1.45), Inches(1.35), Inches(0.46)]

def fill_word_table(tbl, test_cases, headers, status_word):
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False

    tblPr = tbl._tbl.tblPr
    tblCellMar = parse_xml(r'''
        <w:tblCellMar %s>
            <w:top w:w="80" w:type="dxa"/>
            <w:left w:w="100" w:type="dxa"/>
            <w:bottom w:w="80" w:type="dxa"/>
            <w:right w:w="100" w:type="dxa"/>
        </w:tblCellMar>
    ''' % nsdecls('w'))
    tblPr.append(tblCellMar)

    # Header
    hdr_row = tbl.rows[0]
    trPr = hdr_row._tr.get_or_add_trPr()
    trPr.append(parse_xml(r'<w:tblHeader %s/>' % nsdecls('w')))
    trPr.append(parse_xml(r'<w:cantSplit %s/>' % nsdecls('w')))

    for i, title in enumerate(headers):
        cell = hdr_row.cells[i]
        cell.width = col_widths[i]
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

        shd = parse_xml(r'<w:shd %s w:fill="F2F4F7"/>' % nsdecls('w'))
        cell._tc.get_or_add_tcPr().append(shd)

        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.05
        run = p.add_run(title)
        run.bold = True
        run.font.name = "Times New Roman"
        run.font.size = Pt(8.5)

    # Data
    for r_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases, start=1):
        row = tbl.rows[r_idx]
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

    apply_academic_borders(tbl, len(test_cases) + 1)

# 4. Generate standalone Word documents
# Indonesian Standalone Table docx
doc_stand_id = docx.Document()
sec_id = doc_stand_id.sections[0]
sec_id.page_width = Inches(8.26875)
sec_id.page_height = Inches(11.69375)
sec_id.top_margin = Inches(1.0)
sec_id.bottom_margin = Inches(1.0)
sec_id.left_margin = Inches(1.0)
sec_id.right_margin = Inches(1.0)

p1 = doc_stand_id.add_paragraph()
p1.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
p1.paragraph_format.space_after = Pt(6)
r1 = p1.add_run(narrative_id.replace("### a. Evaluasi Fungsionalitas Melalui Pengujian Black-Box\n", ""))
r1.font.name = "Times New Roman"
r1.font.size = Pt(10)

p_c1 = doc_stand_id.add_paragraph()
p_c1.paragraph_format.space_before = Pt(6)
p_c1.paragraph_format.space_after = Pt(4)
rc1 = p_c1.add_run("Tabel 1. ")
rc1.bold = True
rc1.font.name = "Times New Roman"
rc1.font.size = Pt(10)
rc2 = p_c1.add_run("Hasil Pengujian Fungsionalitas Sistem Menggunakan Metode ")
rc2.font.name = "Times New Roman"
rc2.font.size = Pt(10)
rc3 = p_c1.add_run("Black-Box Testing")
rc3.italic = True
rc3.font.name = "Times New Roman"
rc3.font.size = Pt(10)

tbl_stand_id = doc_stand_id.add_table(rows=16, cols=6)
headers_id = ["No", "Modul / Skenario Pengujian", "Masukan (Input)", "Hasil yang Diharapkan (Expected Result)", "Hasil Pengujian Aktual (Actual Result)", "Status"]
fill_word_table(tbl_stand_id, test_cases_15_id_short, headers_id, "Sesuai")
doc_stand_id.save(r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_blackbox.docx")
print("Updated tabel_pengujian_blackbox.docx (standalone)")

# English Standalone Table docx
narrative_en = (
    "System functionality testing was comprehensively conducted using the Black-Box Testing method "
    "with the equivalence partitioning technique to ensure that every essential feature operates in accordance with "
    "the specified requirements [20]. The application of equivalence partitioning evaluates valid and invalid input class "
    "partitions to guarantee form data integrity prior to database execution [21]. The evaluation focuses on fifteen crucial "
    "scenarios representing critical milestones across the service delivery lifecycle, encompassing identity registration, "
    "role-based access control, applicant profile completeness verification, multi-service dynamic forms, prerequisite file upload "
    "validation, the document revision cycle, online verification approval, counter barcode scanning, and administrative reporting. "
    "All testing scenarios demonstrated complete alignment between expected results and actual test outcomes without logical flaws "
    "or interface execution failures. The comprehensive test scenarios, input values, expected outputs, actual outputs, and execution "
    "statuses are presented in Table 1."
)

doc_stand_en = docx.Document()
sec_en = doc_stand_en.sections[0]
sec_en.page_width = Inches(8.26875)
sec_en.page_height = Inches(11.69375)
sec_en.top_margin = Inches(1.0)
sec_en.bottom_margin = Inches(1.0)
sec_en.left_margin = Inches(1.0)
sec_en.right_margin = Inches(1.0)

p2 = doc_stand_en.add_paragraph()
p2.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
p2.paragraph_format.space_after = Pt(6)
r2 = p2.add_run(narrative_en)
r2.font.name = "Times New Roman"
r2.font.size = Pt(10)

p_c2 = doc_stand_en.add_paragraph()
p_c2.paragraph_format.space_before = Pt(6)
p_c2.paragraph_format.space_after = Pt(4)
rc1_en = p_c2.add_run("Table 1. ")
rc1_en.bold = True
rc1_en.font.name = "Times New Roman"
rc1_en.font.size = Pt(10)
rc2_en = p_c2.add_run("System Functionality Testing Results Using the ")
rc2_en.font.name = "Times New Roman"
rc2_en.font.size = Pt(10)
rc3_en = p_c2.add_run("Black-Box Testing")
rc3_en.italic = True
rc3_en.font.name = "Times New Roman"
rc3_en.font.size = Pt(10)
rc4_en = p_c2.add_run(" Method")
rc4_en.font.name = "Times New Roman"
rc4_en.font.size = Pt(10)

tbl_stand_en = doc_stand_en.add_table(rows=16, cols=6)
headers_en = ["No", "Module / Test Scenario", "Input", "Expected Result", "Actual Result", "Status"]
fill_word_table(tbl_stand_en, test_cases_15_en_short, headers_en, "Valid")
doc_stand_en.save(r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_blackbox_english.docx")
print("Updated tabel_pengujian_blackbox_english.docx (standalone)")

# 5. Update artikel_indonesia.docx
doc_art_id = docx.Document(r"D:\Ferman Ferdaus\client\karin\artikel_indonesia.docx")
# The table is Table 2 in doc_art_id
tbl_art_id = doc_art_id.tables[2]
# Update cells
for r_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases_15_id_short, start=1):
    row = tbl_art_id.rows[r_idx]
    data = [str(no), scen, inp, exp, act, stat]
    for c_idx, val in enumerate(data):
        cell = row.cells[c_idx]
        p = cell.paragraphs[0]
        p.text = val
        for r in p.runs:
            r.font.name = "Times New Roman"
            r.font.size = Pt(8.5)
            if c_idx == 5:
                r.bold = True
                r.font.color.rgb = RGBColor(16, 128, 48)

doc_art_id.save(r"D:\Ferman Ferdaus\client\karin\artikel_indonesia.docx")
print("Updated artikel_indonesia.docx (manuscript)")

# 6. Update artikel_english_with_table.docx
doc_art_en = docx.Document(r"D:\Ferman Ferdaus\client\karin\artikel_english_with_table.docx")
tbl_art_en = doc_art_en.tables[2]
for r_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases_15_en_short, start=1):
    row = tbl_art_en.rows[r_idx]
    data = [str(no), scen, inp, exp, act, stat]
    for c_idx, val in enumerate(data):
        cell = row.cells[c_idx]
        p = cell.paragraphs[0]
        p.text = val
        for r in p.runs:
            r.font.name = "Times New Roman"
            r.font.size = Pt(8.5)
            if c_idx == 5:
                r.bold = True
                r.font.color.rgb = RGBColor(16, 128, 48)

doc_art_en.save(r"D:\Ferman Ferdaus\client\karin\artikel_english_with_table.docx")
print("Updated artikel_english_with_table.docx (manuscript)")

# 7. Try updating artikel_english.docx if unlocked
try:
    doc_art_en.save(r"D:\Ferman Ferdaus\client\karin\artikel_english.docx")
    print("SUCCESS: Directly updated artikel_english.docx!")
except Exception as e:
    print(f"Notice: artikel_english.docx is currently open in Word ({e}), updated artikel_english_with_table.docx instead.")

print("All tasks completed successfully!")
