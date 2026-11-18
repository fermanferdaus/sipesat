import re
import sys

# List of all test cases
# Schema: (No, Modul/Skenario, Input, Expected, Actual, Status)
test_cases = [
    # Modul 1: Informasi Publik & Katalog Layanan
    (
        1,
        "Akses Beranda Utama Publik",
        "Membuka URL utama platform pada peramban web",
        "Sistem menampilkan beranda publik lengkap dengan navigasi, ringkasan alur, komitmen pelayanan bebas biaya calo, FAQ, dan tautan masuk",
        "Beranda publik berhasil ditampilkan secara responsif beserta seluruh komponen navigasi dan informasi alur pelayanan",
        "Sesuai"
    ),
    (
        2,
        "Penyaringan Katalog Layanan Persuratan",
        "Memilih tab filter kategori satuan fungsi (Satintelkam, SPKT, Dokkes/Satresnarkoba, Satlantas) atau mengetikkan kata kunci",
        "Sistem menyaring kartu katalog layanan kepolisian secara dinamis sesuai kategori unit kerja atau kata kunci pencarian",
        "Daftar kartu layanan berhasil terfilter secara interaktif sesuai kriteria satuan fungsi yang dipilih",
        "Sesuai"
    ),
    (
        3,
        "Akses Rincian Informasi & Persyaratan Layanan",
        "Menekan tombol detail persyaratan pada salah satu kartu produk layanan",
        "Sistem menampilkan halaman rincian dokumen persyaratan, dasar hukum, tarif resmi PNBP, serta estimasi durasi penyelesaian",
        "Informasi detail persyaratan, biaya PNBP, dan estimasi waktu penyelesaian surat berhasil disajikan secara transparan",
        "Sesuai"
    ),

    # Modul 2: Autentikasi & Kontrol Akses Peran
    (
        4,
        "Registrasi Akun Pemohon Baru (Data Valid)",
        "Menginput NIK 16 digit valid, nama lengkap, surel, nomor telepon, dan kata sandi",
        "Sistem memvalidasi keabsahan data, mengenkripsi kata sandi, menyimpan akun baru, dan mengarahkan pengguna ke halaman masuk",
        "Akun masyarakat berhasil terdaftar dan data kredensial tersimpan secara terenkripsi pada basis data",
        "Sesuai"
    ),
    (
        5,
        "Validasi Duplikasi Pendaftaran NIK atau Surel",
        "Menginput NIK atau alamat surel yang sebelumnya telah terdaftar pada basis data",
        "Sistem menolak pendaftaran dan menyajikan pesan peringatan bahwa NIK atau surel telah digunakan",
        "Sistem menolak proses registrasi dan menampilkan pesan kesalahan validasi data duplikat",
        "Sesuai"
    ),
    (
        6,
        "Validasi Format NIK Tidak Memenuhi Ketentuan",
        "Menginput NIK dengan panjang kurang dari 16 digit atau mengandung karakter alfabet/simbol",
        "Sistem menolak masukan formulir dan menampilkan instruksi bahwa NIK wajib berupa 16 digit angka numerik",
        "Sistem mendeteksi inkonsistensi format NIK dan memblokir pengiriman formulir pendaftaran",
        "Sesuai"
    ),
    (
        7,
        "Autentikasi Masuk Akun Masyarakat (*Citizen Login*)",
        "Menginput surel dan kata sandi terdaftar pada formulir masuk masyarakat",
        "Sistem memverifikasi kredensial, menginisialisasi sesi pengguna terotentikasi, dan mengarahkan ke dashboard pemohon",
        "Pengguna berhasil diautentikasi dan dialihkan ke panel dashboard akun masyarakat",
        "Sesuai"
    ),
    (
        8,
        "Autentikasi Masuk Internal Petugas & Administrator",
        "Menginput surel kedinasan dan kata sandi pada formulir masuk domain internal",
        "Sistem memvalidasi peran wewenang dan mengarahkan pengguna ke panel petugas atau panel administrator",
        "Petugas dan administrator berhasil dialihkan ke dashboard operasional sesuai peran masing-masing",
        "Sesuai"
    ),
    (
        9,
        "Proteksi Hak Akses Rute Berbasis Peran (*RBAC*)",
        "Mengakses URL rute internal (`/admin/*` atau `/petugas/*`) menggunakan akun masyarakat",
        "Sistem memblokir akses melalui *middleware* otorisasi dan menampilkan respon 403 *Forbidden* atau mengalihkan halaman",
        "Sistem secara konsisten memblokir akses tidak sah dan mengamankan rute operasional internal",
        "Sesuai"
    ),
    (
        10,
        "Pemutusan Sesi Pengguna (*Logout*)",
        "Menekan tombol keluar akun pada bilah navigasi pengguna",
        "Sistem menghapus data sesi autentikasi pengguna dan mengarahkan kembali ke beranda utama publik",
        "Sesi autentikasi berhasil dimusnahkan dan antarmuka beralih kembali ke beranda publik",
        "Sesuai"
    ),

    # Modul 3: Pengelolaan Profil & Verifikasi Kelengkapan Identitas
    (
        11,
        "Validasi Kelengkapan Profil Pemohon (*Profile Completion Gate*)",
        "Mengakses menu pengajuan surat saat data profil kependudukan belum lengkap",
        "Sistem mencegat permohonan via *middleware* dan mengarahkan pemohon untuk melengkapi profil identitas terlebih dahulu",
        "Sistem berhasil mencegat akses formulir dan mewajibkan pengisian identitas profil pemohon secara lengkap",
        "Sesuai"
    ),
    (
        12,
        "Pembaruan Biodata Profil Kependudukan Pemohon",
        "Mengisi kelengkapan NIK, tempat/tanggal lahir, jenis kelamin, pekerjaan, dan alamat domisili",
        "Sistem memvalidasi integritas data kependudukan dan memperbarui catatan profil pemohon pada basis data",
        "Data identitas profil pemohon berhasil diperbarui dan status kelengkapan profil aktif",
        "Sesuai"
    ),
    (
        13,
        "Pembaruan Kata Sandi Akun (*Password Update*)",
        "Memasukkan kata sandi saat ini yang valid disertai kata sandi baru minimal 8 karakter",
        "Sistem memverifikasi kecocokan kata sandi lama dan memperbarui kode *hash* kata sandi baru",
        "Kata sandi akun berhasil diperbarui dan notifikasi konfirmasi keberhasilan ditampilkan",
        "Sesuai"
    ),
    (
        14,
        "Pengunggahan Foto Profil Berkas Citra Valid",
        "Mengunggah berkas pasfoto format JPG/PNG dengan kapasitas ukuran berkas $\le$ 2 MB",
        "Sistem memvalidasi tipe berkas citra, menyimpan file pada penyimpanan aman, dan memperbarui foto profil",
        "Foto avatar profil pengguna berhasil diperbarui dan tampil pada bilah navigasi antarmuka",
        "Sesuai"
    ),
    (
        15,
        "Validasi Penolakan Berkas Non-Citra pada Foto Profil",
        "Mengunggah berkas format non-citra (contoh: berkas .pdf, .docx, atau .zip) pada formulir foto",
        "Sistem menolak berkas dan menampilkan pesan bahwa file wajib berupa format citra JPG atau PNG",
        "Sistem menolak berkas non-citra dan mempertahankan foto profil pengguna sebelumnya",
        "Sesuai"
    ),

    # Modul 4: Pengajuan Permohonan Persuratan (Masyarakat)
    (
        16,
        "Pemilihan Jenis Layanan Persuratan Mandiri",
        "Memilih salah satu jenis surat pada menu buat pengajuan baru",
        "Sistem mengarahkan pemohon ke rute pengisian formulir khusus sesuai jenis surat yang dipilih",
        "Sistem berhasil memuat halaman formulir spesifik untuk layanan kepolisian yang dituju",
        "Sesuai"
    ),
    (
        17,
        "Pemuatan Formulir Dinamis Sesuai Parameter Surat",
        "Membuka formulir pengajuan SKCK, SKTLK, SIK, Bebas Narkoba, atau Pengawalan Lantas",
        "Sistem merender bidang isian dinamis yang dirancang spesifik untuk kebutuhan masing-masing jenis surat",
        "Bidang formulir dinamis berhasil ditampilkan sesuai skema parameter layanan yang dipilih",
        "Sesuai"
    ),
    (
        18,
        "Pengunggahan Dokumen Persyaratan Digital Valid",
        "Mengunggah pindaian berkas format PDF, JPG, atau PNG dengan kapasitas berkas $\le$ 5 MB",
        "Sistem memvalidasi tipe MIME, mengenkripsi nama berkas, dan menyimpannya pada direktori terisolasi",
        "Berkas digital berhasil disimpan pada direktori penyimpanan terisolasi dengan identitas acak aman",
        "Sesuai"
    ),
    (
        19,
        "Validasi Penolakan Berkas Persyaratan Ilegal",
        "Mengunggah berkas berekstensi terlarang (contoh: .exe, .sh) atau kapasitas ukuran > 5 MB",
        "Sistem menolak berkas, membatalkan penyimpanan, dan menampilkan pesan kesalahan validasi dokumen",
        "Sistem menampilkan peringatan penolakan format/ukuran dan mencegah penyimpanan berkas",
        "Sesuai"
    ),
    (
        20,
        "Validasi Pengosongan Bidang Formulir Wajib",
        "Mengirimkan formulir permohonan tanpa melengkapi kolom wajib atau tanpa melampirkan berkas utama",
        "Sistem menahan pengiriman formulir dan menandai kolom wajib yang belum terisi dengan pesan kesalahan",
        "Sistem memblokir proses pengiriman dan menampilkan tanda peringatan pada bidang yang belum lengkap",
        "Sesuai"
    ),
    (
        21,
        "Penerbitan Kode Registrasi Unik Otomatis",
        "Mengirimkan permohonan lengkap yang telah divalidasi",
        "Sistem menerbitkan nomor registrasi unik, menyimpan status *Pending*, dan menerbitkan notifikasi pengajuan",
        "Nomor registrasi unik berhasil diterbitkan secara otomatis dan permohonan tercatat dengan status *Pending*",
        "Sesuai"
    ),
    (
        22,
        "Pembatalan Pengajuan Mandiri oleh Pemohon",
        "Menekan tombol batalkan permohonan pada pengajuan yang berstatus *Pending*",
        "Sistem memperbarui status permohonan menjadi *Cancelled* dan menghentikan alur verifikasi loket",
        "Status permohonan berhasil diperbarui menjadi *Cancelled* dan arsip permohonan dinonaktifkan",
        "Sesuai"
    ),

    # Modul 5: Pelacakan Permohonan & Siklus Revisi (Masyarakat)
    (
        23,
        "Penelusuran Antrean & Riwayat Permohonan",
        "Mengakses menu daftar permohonan dengan fitur pencarian nomor registrasi dan filter status",
        "Sistem menampilkan daftar riwayat permohonan pemohon secara terstruktur dilengkapi indikator status",
        "Riwayat permohonan tersaji akurat sesuai parameter pencarian kode registrasi dan pagination",
        "Sesuai"
    ),
    (
        24,
        "Penerimaan Instruksi Catatan Perbaikan Berkas",
        "Membuka detail permohonan yang berstatus *Needs Correction*",
        "Sistem menyajikan instruksi catatan revisi dari verifikator loket beserta antarmuka perbaikan berkas",
        "Catatan perbaikan berkas dari petugas tampil transparan pada antarmuka rincian pengajuan pemohon",
        "Sesuai"
    ),
    (
        25,
        "Pengunggahan Ulang Berkas Revisi (*Resubmit*)",
        "Mengunggah dokumen pindaian perbaikan sesuai instruksi petugas dan menekan tombol kirim ulang",
        "Sistem menggantikan berkas usang dengan berkas baru dan memperbarui catatan waktu unggah ulang",
        "Berkas revisi berhasil diunggah menggantikan dokumen sebelumnya pada direktori penyimpanan",
        "Sesuai"
    ),
    (
        26,
        "Transisi Status Pasca-Revisi Kembali ke *Pending*",
        "Mengirimkan berkas perbaikan dokumen yang telah diperbarui",
        "Sistem mengubah status permohonan dari *Needs Correction* kembali menjadi status *Pending*",
        "Status permohonan berhasil bertransisi kembali ke status *Pending* pada antrean verifikasi petugas",
        "Sesuai"
    ),
    (
        27,
        "Pengunduhan Tanda Bukti Registrasi Fisik",
        "Menekan tombol cetak tanda bukti registrasi saat permohonan berstatus *Ready for Pickup*",
        "Sistem mengenerasi dokumen tanda bukti registrasi digital lengkap dengan kode verifikasi loket",
        "Dokumen tanda bukti registrasi berhasil diunduh untuk dibawa ke loket fisik polres",
        "Sesuai"
    ),

    # Modul 6: Verifikasi & Operasional Petugas Loket (Staff)
    (
        28,
        "Pemantauan Beban Kerja Dashboard Petugas",
        "Mengakses dashboard internal petugas loket pelayanan",
        "Sistem menyajikan visualisasi ringkasan metrik antrean berkas harian berdasarkan kategori status",
        "Indikator metrik berkas aktif (belum diperiksa, perbaikan, diproses, siap diambil) tampil akurat",
        "Sesuai"
    ),
    (
        29,
        "Penyaringan Antrean Berkas per Satuan Fungsi",
        "Membuka antrean verifikasi berkas permohonan petugas",
        "Sistem menyaring berkas masuk secara otomatis berdasarkan wewenang satuan fungsi kerja petugas",
        "Daftar antrean berkas tampil terisolasi sesuai unit kerja penanggung jawab layanan kepolisian",
        "Sesuai"
    ),
    (
        30,
        "Peninjauan Dokumen Digital (*Document Viewer*)",
        "Membuka detail berkas pemohon dan memilih dokumen persyaratan yang diunggah",
        "Sistem menampilkan pratinjau berkas digital secara interaktif tanpa perlu mengunduh dokumen secara manual",
        "Instrumen peninjau berkas (*viewer*) berhasil merender pindaian dokumen pemohon secara utuh dan jelas",
        "Sesuai"
    ),
    (
        31,
        "Penetapan Permintaan Perbaikan (*Needs Correction*)",
        "Memilih opsi butuh perbaikan, mengisi dialog catatan revisi, dan mengirimkan keputusan",
        "Sistem memperbarui status menjadi *Needs Correction*, mencatat riwayat perubahan, dan mengirim notifikasi",
        "Status permohonan berhasil berubah menjadi *Needs Correction* dan catatan perbaikan tersampaikan ke pemohon",
        "Sesuai"
    ),
    (
        32,
        "Penetapan Penolakan Permohonan (*Rejected*)",
        "Memilih opsi tolak berkas, mengisi alasan penolakan substantif, dan memvalidasi tindakan",
        "Sistem memperbarui status menjadi *Rejected*, mengunci berkas, dan menerbitkan alasan penolakan",
        "Permohonan berhasil ditolak secara permanen disertai rekaman riwayat alasan penolakan pada sistem",
        "Sesuai"
    ),
    (
        33,
        "Penetapan Persetujuan Berkas Daring (*Verified*)",
        "Memilih opsi setujui verifikasi setelah seluruh dokumen persyaratan dinyatakan sah dan lengkap",
        "Sistem memperbarui status permohonan menjadi *Verified* dan mengizinkan tahapan proses penerbitan surat",
        "Status permohonan berhasil diperbarui menjadi *Verified* dan antrean masuk ke tahap pencetakan",
        "Sesuai"
    ),
    (
        34,
        "Pembaruan Status Cetak (*Processing*) & Siap Ambil (*Ready*)",
        "Memperbarui status menjadi *Processing* saat pencetakan fisik dan *Ready for Pickup* saat selesai",
        "Sistem memperbarui status berkas secara berurutan dan menginformasikan kesiapan pengambilan dokumen fisik",
        "Transisi status operasional berjalan berurutan dan pemohon menerima notifikasi kehadiran ke loket fisik",
        "Sesuai"
    ),
    (
        35,
        "Pemindaian Kode Registrasi di Loket (*Barcode Scanner*)",
        "Memindai kode nomor registrasi bukti pendaftaran fisik pemohon menggunakan pemindai kamera/kode",
        "Sistem mengenali nomor registrasi dan membuka lembar kerja pencocokan fisik pemohon secara otomatis",
        "Sistem berhasil menemukan data permohonan secara instan melalui pemindaian kode registrasi",
        "Sesuai"
    ),
    (
        36,
        "Pencocokan Dokumen Fisik & Penyerahan Surat (*Picked Up*)",
        "Mencocokkan fisik asli berkas dan menekan tombol konfirmasi penyerahan surat di loket",
        "Sistem menyelesaikan alur pelayanan, memperbarui status akhir menjadi *Picked Up*, dan mencatat waktu serah terima",
        "Status permohonan berhasil diperbarui menjadi *Picked Up* dan transaksi pelayanan ditutup secara lengkap",
        "Sesuai"
    ),

    # Modul 7: Notifikasi Pengguna
    (
        37,
        "Penerimaan Notifikasi Pembaruan Status Pelayanan",
        "Mengakses menu notifikasi pada akun pengguna pemohon",
        "Sistem menyajikan daftar notifikasi kronologis terkait pembaruan status dan pesan dari petugas loket",
        "Seluruh pesan pemberitahuan transisi status permohonan tersaji lengkap secara kronologis",
        "Sesuai"
    ),
    (
        38,
        "Pembaruan Status Keterbacaan Pesan (*Mark as Read*)",
        "Menekan opsi tandai dibaca pada notifikasi tertentu atau seluruh notifikasi sekaligus",
        "Sistem memperbarui status keterbacaan pesan dan memperbarui indikator jumlah notifikasi belum terbaca",
        "Status keterbacaan pesan berhasil diperbarui dan lencana (*badge*) jumlah notifikasi berkurang dinamis",
        "Sesuai"
    ),

    # Modul 8: Tata Kelola Administrator & Sistem
    (
        39,
        "Pemantauan Statistik Performa Administrator",
        "Mengakses dashboard terpusat panel kontrol administrator",
        "Sistem menyajikan analitik distribusi volume permohonan lima layanan, performa verifikasi, dan antrean loket",
        "Visualisasi metrik statistik operasional pelayanan polres tersaji komprehensif pada panel admin",
        "Sesuai"
    ),
    (
        40,
        "Pengelolaan Akun Pengguna (*User Management*)",
        "Menambahkan data akun petugas baru atau memperbarui status akun aktif/nonaktif",
        "Sistem menyimpan data akun kedinasan, menetapkan peran wewenang, dan mengontrol hak akses masuk",
        "Konfigurasi akun petugas dan pembatasan status keaktifan pengguna berhasil dikelola oleh administrator",
        "Sesuai"
    ),
    (
        41,
        "Pengelolaan Master Layanan Persuratan (*Service Management*)",
        "Menambah, memperbarui tarif PNBP, atau mengubah deskripsi dan estimasi durasi produk layanan",
        "Sistem memperbarui data master layanan dan menyinkronkannya ke katalog publik serta formulir pemohon",
        "Pembaruan data master layanan kepolisian berhasil tersimpan dan langsung diterapkan pada antarmuka publik",
        "Sesuai"
    ),
    (
        42,
        "Pengelolaan Syarat Dokumen & Formulir Dinamis",
        "Mengonfigurasi daftar syarat dokumen wajib dan parameter isian formulir dinamis per layanan",
        "Sistem memperbarui skema persyaratan berkas digital dan bidang masukan formulir secara terpusat",
        "Perubahan syarat berkas dan skema kolom formulir dinamis berhasil diterapkan pada alur pengajuan pemohon",
        "Sesuai"
    ),
    (
        43,
        "Penyaringan & Ekspor Laporan Rekapitulasi Pelayanan",
        "Menentukan filter rentang tanggal, jenis layanan, dan status, lalu mengekspor laporan",
        "Sistem mengkalkulasi rekapitulasi data secara akurat dan mengekspor laporan transaksi dalam format tabular",
        "Laporan rekapitulasi pelayanan berhasil diunduh dengan struktur data transaksi yang valid dan rapi",
        "Sesuai"
    ),
    (
        44,
        "Konfigurasi Parameter Instansi (*System Settings*)",
        "Memperbarui nama polres, alamat kantor, jam operasional, kontak darurat, dan informasi pejabat",
        "Sistem memperbarui konfigurasi profil instansi dan menyinkronkannya ke beranda, kop surat, dan bukti pendaftaran",
        "Pengaturan profil instansi kepolisian berhasil diperbarui dan diterapkan ke seluruh modul antarmuka",
        "Sesuai"
    )
]

print(f"Total test cases defined: {len(test_cases)}")

# Check for forbidden words in each test case
forbidden = ['sipesat', 'terbukti', 'audit log']
for no, scen, inp, exp, act, stat in test_cases:
    full_str = f"{scen} {inp} {exp} {act} {stat}"
    for f in forbidden:
        if re.search(rf'\b{f}\b', full_str, re.IGNORECASE):
            print(f"Error in test case {no}: contains forbidden word '{f}'")
            sys.exit(1)

# Check sentence starters in each field of test cases
conjunctions = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

for no, scen, inp, exp, act, stat in test_cases:
    for field_name, field_val in [("Skenario", scen), ("Input", inp), ("Expected", exp), ("Actual", act)]:
        sentences = re.split(r'(?<=[.!?])\s+', field_val)
        for s in sentences:
            s_clean = s.strip()
            if not s_clean:
                continue
            first_word = s_clean.split()[0].lower().strip("*,._()")
            first_two = " ".join(s_clean.split()[:2]).lower().strip("*,._()")
            for conj in conjunctions:
                if first_word == conj or first_two == conj:
                    print(f"Error in test case {no} field {field_name}: starts with '{conj}': {s_clean}")
                    sys.exit(1)

print("All 44 test cases passed all checks successfully!")
