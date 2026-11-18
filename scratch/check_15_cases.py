import re
import sys

# Define 15 essential test cases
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

print(f"Total test cases: {len(test_cases_15)}")

# Check forbidden words
forbidden = ['sipesat', 'terbukti', 'audit log']
for no, scen, inp, exp, act, stat in test_cases_15:
    row_text = f"{scen} {inp} {exp} {act} {stat}"
    for f in forbidden:
        if re.search(rf'\b{f}\b', row_text, re.IGNORECASE):
            print(f"Forbidden word '{f}' in case {no}")
            sys.exit(1)

# Check sentence starters
conjunctions = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

for no, scen, inp, exp, act, stat in test_cases_15:
    for field_val in [scen, inp, exp, act]:
        sentences = re.split(r'(?<=[.!?])\s+', field_val)
        for s in sentences:
            s_clean = s.strip()
            if not s_clean:
                continue
            w1 = s_clean.split()[0].lower().strip("*,._()\"'")
            w2 = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
            for c in conjunctions:
                if w1 == c or w2 == c:
                    print(f"Starts with conjunction '{c}' in case {no}: {s_clean}")
                    sys.exit(1)

print("All 15 test cases passed checks!")
