# SIPESAT (Sistem Informasi Pelayanan Surat Terpadu)

Sistem Informasi Pelayanan Surat Terpadu (SIPESAT) adalah aplikasi web pelayanan permohonan surat kepolisian terpadu. Sistem ini menangani alur pendaftaran permohonan secara mandiri oleh masyarakat, verifikasi dokumen oleh petugas loket, pelacakan status berkas, pemindaian barcode bukti pengambilan, hingga pencatatan serah terima fisik dokumen.

---

## Layanan Utama

Aplikasi melayani permohonan surat kepolisian dengan konfigurasi persyaratan berkas dan formulir dinamis:

1. **SKCK (Surat Keterangan Catatan Kepolisian)** — Satintelkam
2. **SKTLK (Surat Keterangan Tanda Lapor Kehilangan)** — SPKT
3. **SIK (Surat Izin Keramaian)** — Satintelkam
4. **SKBN (Rekomendasi Bebas Narkoba)** — Seksi Dokkes & Satresnarkoba
5. **Surat Izin Pengawalan & Pengaturan Jalan** — Satlantas

---

## Fitur & Alur Pengguna

### 1. Masyarakat (Pemohon)

- **Katalog Layanan & Informasi**: Pengecekan persyaratan dokumen, estimasi biaya PNBP, dan alur pelayanan.
- **Autentikasi & Profil**: Registrasi/login menggunakan akun Google OAuth, verifikasi NIK 16 digit, dan unggah pasfoto identitas.
- **Pengajuan Permohonan**: Pengisian formulir dinamis per layanan dan pengunggahan berkas persyaratan online.
- **Pelacakan Berkas**: Pemantauan progres verifikasi permohonan secara berkala.
- **Perbaikan Dokumen**: Pengunggahan ulang berkas jika ada catatan perbaikan dari petugas tanpa membuat permohonan baru.
- **Tanda Bukti Pengambilan (PDF)**: Penerbitan dokumen bukti pengambilan resmi berformat kop kepolisian yang dilengkapi kode QR / barcode registrasi untuk permohonan berstatus siap diambil.

### 2. Petugas Pelayanan Loket

- **Antrean Verifikasi**: Penyaringan berkas masuk, verifikasi kelengkapan dokumen pindaian, dan pemberian catatan perbaikan jika data belum sesuai.
- **Pemindai Barcode / QR Code**: Pencarian berkas instan di loket menggunakan barcode scanner fisik (USB/Bluetooth) atau pemindai kamera perangkat.
- **Pencocokan Dokumen Fisik**: Validasi berkas asli saat pemohon hadir di loket.
- **Pencatatan Pengambilan**: Konfirmasi serah terima dokumen fisik dan pencatatan riwayat pengambilan berkas.

### 3. Administrator

- **Manajemen Layanan**: Pengelolaan daftar layanan kepolisian, deskripsi, dasar hukum, unit kerja pelaksana, dan durasi pelayanan.
- **Manajemen Persyaratan & Formulir**: Konfigurasi dinamis untuk kolom formulir tambahan dan jenis berkas yang wajib diunggah.
- **Manajemen Pengguna Internal**: Pengelolaan data akun petugas loket dan hak akses sistem.
- **Rekapitulasi Laporan (PDF)**: Ekspor laporan data permohonan berdasarkan rentang tanggal dan status berkas dengan format kop dinas resmi.
- **Pengaturan Instansi**: Konfigurasi identitas kantor kepolisian, alamat, nomor kontak, jam pelayanan loket, dan daftar tanya-jawab (FAQ).

---

## Arsitektur & Teknologi

- **Backend**: Laravel 13, PHP 8.3
- **Frontend Architecture**: Inertia.js v3, React 19, TypeScript
- **Bundler & Build Tool**: Vite (`@voidzero-dev/vite-plus-core`)
- **Routing Generator**: Laravel Wayfinder (Type-safe routing)
- **Styling & UI**: Tailwind CSS v4, shadcn/ui (Radix UI primitives), Lucide Icons
- **State Management**: TanStack React Query v5 (server-state), Zustand (client/auth/UI state)
- **Form & Validation**: React Hook Form, Zod resolver
- **Dokumen & Barcode**: jsPDF, jspdf-autotable, qrcode
- **Testing & Kualitas Kode**: Pest PHP, PHPStan (Larastan), Laravel Pint, Prettier

---

## Prasyarat Sistem

Pastikan environment lokal telah terpasang perangkat lunak berikut:

- **PHP** >= 8.3 (dengan ekstensi: `pdo`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `curl`, `fileinfo`, `gd`)
- **Composer** >= 2.x
- **Node.js** >= 20.x & **npm** >= 10.x
- **Basis Data**: SQLite (default), MySQL 8.0+, atau PostgreSQL 15+

---

## Panduan Instalasi Lokal

### 1. Kloning Repositori

```bash
git clone https://github.com/fermanferdaus/sipesat.git
cd sipesat
```

### 2. Instal Dependensi

```bash
composer install
npm install
```

### 3. Konfigurasi Environment

Salin berkas konfigurasi template:

```bash
cp .env.example .env
```

Buka berkas `.env` dan sesuaikan pengaturan dasar berikut:

```env
APP_NAME=SIPESAT
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Konfigurasi Domain Internal (Opsional untuk login Petugas / Admin)
INTERNAL_DOMAIN=internal.localhost

# Konfigurasi Basis Data (Gunakan sqlite atau mysql sesuai kebutuhan)
DB_CONNECTION=sqlite

# Konfigurasi Autentikasi Google OAuth (Dibutuhkan untuk login masyarakat)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI="${APP_URL}/auth/google/callback"
```

> **Catatan Domain Internal:**
> Rute petugas dan administrator diatur menggunakan subgrup domain internal. Jika menggunakan `INTERNAL_DOMAIN=internal.localhost`, tambahkan entri berikut pada berkas hosts sistem operasi Anda:
> `127.0.0.1 internal.localhost`

### 4. Inisialisasi Database & Storage

```bash
# Generate application key
php artisan key:generate

# Jalankan migrasi tabel dan seeding data awal (roles, layanan default, pengaturan)
php artisan migrate --seed

# Hubungkan direktori storage publik untuk berkas berkas yang diunggah
php artisan storage:link
```

### 5. Jalankan Server Pengembangan

Jalankan backend Laravel dan Vite server frontend secara terpisah:

Terminal 1 (Backend):

```bash
php artisan serve
```

Terminal 2 (Frontend):

```bash
npm run dev
```

Buka peramban di `http://localhost:8000` untuk portal masyarakat atau `http://internal.localhost:8000/login` untuk portal petugas dan admin.

---

## Menjalankan Pengujian & Pengecekan Kualitas

Proyek ini menerapkan standar static analysis dan automated testing:

```bash
# Pengecekan tipe data TypeScript
npm run types:check

# Pengecekan format dan linter frontend
npm run check

# Otomatisasi perbaikan format kode frontend
npm run format

# Pengecekan gaya kode backend (Laravel Pint)
vendor/bin/pint --test

# Analisis statis backend (PHPStan / Larastan)
composer run types:check

# Menjalankan seluruh rangkaian automated tests (Pest)
php artisan test --compact
```

---

## Build untuk Lingkungan Produksi

Untuk mengompilasi aset antarmuka sebelum deployment:

```bash
npm run build
```

Pastikan konfigurasi caching Laravel diaktifkan pada lingkungan produksi:

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## Struktur Direktori Utama

```
sipesat/
├── app/
│   ├── Config/              # Abstraksi konfigurasi aplikasi
│   ├── Http/
│   │   ├── Controllers/Web/ # Controller Web (Admin, Staff, Masyarakat)
│   │   ├── Middleware/      # Middleware otentikasi, role, dan profil
│   │   └── Requests/        # FormRequest validasi input
│   ├── Models/              # Model Eloquent
│   ├── Services/            # Service layer bisnis logika
│   └── Traits/              # Reusable traits (ApiResponse, dsb.)
├── database/
│   ├── factories/           # Factory testing
│   ├── migrations/          # Migrasi skema database
│   └── seeders/             # Seeder data layanan, hak akses, dan pengaturan
├── resources/
│   ├── css/                 # Styling Tailwind CSS v4
│   └── js/
│       ├── components/      # UI primitives (shadcn/ui), layout, & feedback
│       ├── features/        # Modul fitur terisolasi (admin, staff, applications)
│       ├── pages/           # Komposisi halaman Inertia
│       ├── services/        # Axios centralized instance
│       └── stores/          # Zustand client store
├── routes/
│   ├── web.php              # Rute web masyarakat, petugas, dan admin
│   └── api.php              # Entry point rute API
└── tests/                   # Automated feature & unit tests (Pest)
```

---

## Lisensi

Aplikasi ini dilisensikan di bawah lisensi [MIT](LICENSE).
