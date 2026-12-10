# SIPESAT (Sistem Informasi Pelayanan Surat Terpadu)

SIPESAT adalah aplikasi web untuk mengelola permohonan surat kepolisian secara terstruktur dari pendaftaran online hingga penyerahan berkas fisik di loket. Masyarakat mendaftar permohonan dan mengunggah persyaratan dari rumah, lalu datang ke loket hanya untuk pencocokan berkas asli dan pengambilan surat setelah berkas dinyatakan siap.

Aplikasi memisahkan akses pengguna ke dalam dua kanal portal:

- **Portal Publik**: landing page katalog layanan, login pemohon via Google OAuth, pengisian profil kependudukan, pengajuan surat, pelacakan status, dan unduh tanda bukti PDF.
- **Portal Internal**: login akun dinas (email & kata sandi) untuk petugas loket dan administrator dalam memverifikasi berkas, memindai QR/barcode tanda bukti, mengelola layanan, serta mencetak rekap laporan.

---

## Layanan Default

Database seeder (`ServiceSeeder`) menyediakan 5 layanan kepolisian siap pakai beserta daftar syarat digital, syarat fisik, dan kolom formulir dinamisnya:

| Kode    | Nama Layanan                                    | Satuan Pelaksana       | Kegunaan Utama                                                                   |
| :------ | :---------------------------------------------- | :--------------------- | :------------------------------------------------------------------------------- |
| `skck`  | Surat Keterangan Catatan Kepolisian (SKCK)      | Satintelkam            | Melamar kerja, CPNS/TNI/Polri, pencalonan pejabat publik, dan administrasi resmi |
| `sktlk` | Surat Keterangan Tanda Lapor Kehilangan (SKTLK) | SPKT                   | Pelaporan kehilangan dokumen identitas dan surat berharga                        |
| `sik`   | Surat Izin Keramaian (SIK)                      | Satintelkam            | Penyelenggaraan acara kemasyarakatan yang mengumpulkan massa                     |
| `skbn`  | Surat Keterangan Rekomendasi Bebas Narkoba      | Dokkes & Satresnarkoba | Skrining urine klinis untuk melamar kerja, kedinasan, dan pendidikan             |
| `sp2k`  | Surat Pengawalan & Pengaturan Lalu Lintas       | Satlantas              | Bantuan pengawalan jalan raya dan pengaturan arus lalu lintas rombongan          |

Administrator dapat menambah layanan baru atau mengubah status publikasi (`draft`, `active`, `inactive`) langsung dari panel admin.

---

## Alur Permohonan & Fitur per Peran

### Alur Status Berkas

```text
draft ─▶ pending_verification ─┬─▶ verified ─▶ processing ─┬─▶ ready_for_pickup ─▶ picked_up
                               ├─▶ needs_correction ───────┘
                               └─▶ rejected
```

1. **Masyarakat (Pemohon)**
    - Membaca katalog layanan, dasar hukum, estimasi waktu, biaya, serta persyaratan unggahan/fisik di halaman publik atau modal detail layanan.
    - Masuk menggunakan Google OAuth lalu melengkapi profil identitas kependudukan (NIK, tempat/tanggal lahir, jenis kelamin, alamat, nomor telepon) serta mengunggah dan memotong foto profil (`ProfilePhotoCropDialog`).
    - Mengajukan permohonan baru melalui formulir dinamis sesuai jenis surat dan mengunggah dokumen persyaratan.
    - Memantau status berkas, mencari pengajuan secara instan (auto-search dengan debounce), membatalkan pengajuan melalui modal konfirmasi (`ConfirmModal`), serta mengunggah ulang dokumen jika petugas meminta perbaikan (`needs_correction`).
    - Mengunduh **Tanda Bukti Pengambilan (PDF)** ringkas dalam 1 halaman berformat kop dinas lengkap dengan QR code verifikasi saat berkas berstatus `ready_for_pickup`.

2. **Petugas Pelayanan Loket**
    - Melihat ringkasan antrean di dashboard petugas.
    - Mencari pengajuan di antrean berdasarkan nomor registrasi, status, atau jenis layanan secara real-time dengan debounce.
    - Memindai QR/barcode tanda bukti lewat **Barcode Scanner** (`BarcodeScannerDialog`) menggunakan kamera perangkat (via API browser `BarcodeDetector` atau fallback `jsqr` untuk browser desktop) maupun scanner fisik USB/Bluetooth untuk langsung membuka detail berkas.
    - Memeriksa dokumen terlampir melalui modal pratinjau gambar/PDF (`DocumentPreviewList`), memverifikasi berkas, meminta perbaikan, menolak dengan alasan, memproses, menandai siap ambil, dan mencatat serah terima fisik (`PickupRecord`).
    - Mencetak laporan rekapitulasi permohonan dalam format PDF berdasarkan rentang tanggal, status, dan layanan.

3. **Administrator**
    - Memiliki seluruh akses pemeriksaan berkas petugas ditambah pengelolaan master data.
    - Mengelola daftar layanan kepolisian (buat, ubah, detail) pada halaman terpisah.
    - Mengelola daftar persyaratan berkas dan kolom formulir dinamis per layanan (masing-masing pada halaman tambah/edit terpisah dengan konfirmasi hapus via `ConfirmModal`).
    - Mengelola akun pengguna: membuat akun personel internal (`petugas` / `admin`), mengubah peran dan status akun, mereset kata sandi akun internal, serta menghapus akun `petugas` atau `pemohon` beserta pembersihan berkas storage dan relasi database secara aman (akun sendiri dan sesama `admin` dilindungi dari penghapusan).
    - Mengatur identitas instansi, alamat loket, kontak, jam operasional, dan batasan unggahan (`SiteSetting`).

---

## Arsitektur Keamanan & Struktur Data

- **Pemisahan Portal (`PortalContext` & `EnsurePortalChannel`)**: middleware `portal:public` dan `portal:internal` memisahkan rute berdasarkan variabel server `SIPESAT_PORTAL`, port `INTERNAL_PORT`, atau host `INTERNAL_DOMAIN`. Rute `/auth/google` hanya aktif di portal publik, sedangkan login formulir `/login` (`POST`), `/petugas/*`, dan `/admin/*` hanya aktif di portal internal.
- **Perlindungan Data Sensitif & Dokumen**:
    - Data identitas pemohon pada `user_profiles` (`nik_ciphertext`, `nik_hmac`, `address_ciphertext`, `phone_ciphertext`) disimpan dalam bentuk terenkripsi.
    - Dokumen persyaratan yang diunggah pemohon dienkripsi menggunakan `Crypt::encryptString` dan disimpan di disk `private` (`storage/app/private`), hanya dapat dibuka melalui kontrol otorisasi di `DocumentController`.
- **Validasi & Konsistensi UI**:
    - Seluruh input backend divalidasi melalui kelas `FormRequest` di `app/Http/Requests/` dengan pesan error bahasa Indonesia penuh (`lang/id/`), termasuk pemetaan label kolom dinamis (`ServiceFormField`) dan berkas persyaratan (`ServiceRequirement`).
    - Aksi destruktif di antarmuka menggunakan `ConfirmModal`, dialog memakai wrapper `AppModal`, navigasi kembali memakai `BackLink`, judul halaman memakai `PageHeader`, dan form tambah/edit dipisahkan ke halaman masing-masing dengan tata letak responsif mobile/desktop.

---

## Tech Stack

| Lapisan                    | Teknologi                                                     | Versi / Catatan                             |
| :------------------------- | :------------------------------------------------------------ | :------------------------------------------ |
| Bahasa & Runtime           | PHP & Node.js                                                 | PHP `^8.3`, Node.js `>= 20`                 |
| Framework Backend          | Laravel Framework                                             | `^13.17`                                    |
| Bridge SPA                 | Inertia.js (`inertiajs/inertia-laravel` & `@inertiajs/react`) | `^3.0`                                      |
| UI Library                 | React & TypeScript                                            | React `^19.2`, TypeScript `^5.7`            |
| Styling & Komponen         | Tailwind CSS & shadcn/ui (Radix UI + Lucide)                  | Tailwind CSS `^4.0`                         |
| Bundler & Type-safe Routes | Vite (`@voidzero-dev/vite-plus-core`) & Laravel Wayfinder     | Wayfinder `^0.1.14`                         |
| State & HTTP               | Zustand, TanStack React Query, Axios                          | React Query `^5.105`, Zustand `^5.0`        |
| Form & Validasi            | React Hook Form & Zod                                         | RHF `^7.91`, Zod `^4.6`                     |
| Auth OAuth                 | Laravel Socialite (Google)                                    | Google OAuth 2.0                            |
| PDF & QR Scanner           | jsPDF, jspdf-autotable, qrcode, jsQR                          | Barcode/QR generate & decode lintas browser |
| Kualitas Kode & Test       | Pest PHP, PHPStan/Larastan, Laravel Pint, Prettier            | Pest `^4.7`, Larastan `^3.9`, Pint `^1.27`  |

---

## Struktur Direktori

```text
sipesat/
├── app/
│   ├── Config/                        # AppConfig (abstraksi konfigurasi runtime)
│   ├── Console/Commands/              # BootstrapProductionDataCommand (app:bootstrap-data)
│   ├── Exceptions/                    # ApiException beserta subclass HTTP error
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/V1/                # HealthController & BaseController API
│   │   │   └── Web/
│   │   │       ├── Admin/             # Report, Requirement, Service, Setting, UserController
│   │   │       ├── Auth/              # GoogleAuthController & LoginController
│   │   │       ├── Staff/             # ApplicationController (antrean & scan barcode)
│   │   │       └── ...                # Application, Dashboard, Document, Landing, Notification, Profile
│   │   ├── Middleware/                # EnsurePortalChannel, EnsureProfileComplete, RoleMiddleware, Inertia
│   │   └── Requests/                  # FormRequest per domain (Admin, Application, Auth, Profile, Staff)
│   ├── Models/                        # Application, Service, User, UserProfile, PickupRecord, AuditLog, dll.
│   ├── Providers/                     # AppServiceProvider (dual-port local dev, URL scheme, defaults)
│   ├── Services/                      # Business logic terpisah per domain (Admin, Application, Auth, Notification, Profile)
│   ├── Support/                       # PortalContext (deteksi kanal public/internal)
│   └── Traits/                        # ApiResponse trait
├── config/                            # Konfigurasi Laravel & sipesat.php (termasuk pembacaan env)
├── database/
│   ├── migrations/                    # Skema 14 tabel inti aplikasi + tabel sessions (tabel cache/jobs/reset dibersihkan)
│   └── seeders/                       # RoleSeeder, ServiceSeeder, SiteSettingSeeder, AdminUserSeeder, DemoDataSeeder
├── lang/
│   └── id/                            # Paket translasi bahasa Indonesia (validation, auth, passwords, pagination)
├── resources/
│   ├── css/                           # Entry styling Tailwind CSS v4 (tema light institusional)
│   └── js/
│       ├── components/
│       │   ├── common/                # AppModal, BackLink, Breadcrumbs, ConfirmModal, DocumentPreviewList, PageHeader, Pagination, SearchInput
│       │   ├── feedback/              # FlashAlert, InputError
│       │   ├── layout/                # AppContent, AppLogo, AppShell, AppSidebar, AppSidebarHeader, NavMain, PublicChrome, SidebarUserMenu
│       │   └── ui/                    # Primitif komponen shadcn/ui yang aktif digunakan
│       ├── config/                    # Validasi env Zod (env.ts) & queryClient.ts
│       ├── features/
│       │   ├── admin/                 # Form service, requirement, form-field, user, report summary & PDF laporan
│       │   ├── applications/          # Timeline status, resubmit form, modal syarat, PDF tanda bukti 1 halaman + QR
│       │   ├── landing/               # Hero, katalog layanan, detail syarat, workflow & FAQ
│       │   ├── profile/               # Form identitas, ubah password, kartu & crop foto profil
│       │   └── staff/                 # Identitas pemohon, action panel, riwayat status, BarcodeScannerDialog
│       ├── hooks/                     # useAppearance (tema light), useCurrentUrl, useDebouncedValue, useFlashToast, useInertiaSearch, useMobile
│       ├── layouts/                   # AppLayout (app-sidebar-layout)
│       ├── pages/
│       │   ├── admin/                 # dashboard, reports, requirements (index/create/edit), form-fields (create/edit), services, settings, users
│       │   ├── applications/          # index, select-service, create, show
│       │   ├── auth/                  # login (publik) & internal-login (petugas/admin)
│       │   ├── dashboard/             # admin, staff, masyarakat
│       │   ├── notifications/         # daftar notifikasi pengguna
│       │   ├── profile/               # halaman edit profil & foto
│       │   ├── public/                # daftar & detail layanan publik
│       │   ├── staff/applications/    # index antrean & show pemeriksaan berkas
│       │   └── welcome.tsx            # landing page utama
│       ├── services/                  # axiosClient.ts
│       ├── stores/                    # Zustand stores (auth, UI, toast)
│       └── types/                     # Definisi TypeScript model, auth, API, dan navigasi
├── routes/
│   ├── api.php & api/v1/health.php    # Endpoint API v1
│   └── web.php                        # Rute web terpisah portal publik & internal
└── tests/                             # Feature & unit tests (Pest PHP)
```

---

## Prasyarat Sistem (Local)

- **PHP** `>= 8.3` dengan ekstensi `pdo` (`pdo_sqlite` / `pdo_mysql`), `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `curl`, `fileinfo`, `gd`
- **Composer** `>= 2.x`
- **Node.js** `>= 20.x` dan **npm** `>= 10.x`
- **Database**: SQLite (default Laravel lokal) atau MySQL / MariaDB

---

## Mengatur Google Client ID & OAuth

Login masyarakat menggunakan **Google OAuth 2.0** melalui Laravel Socialite (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URL`).

1. Buka [Google Cloud Console](https://console.cloud.google.com/), pilih atau buat project baru, lalu masuk ke **Google Auth Platform** (atau **APIs & Services → OAuth consent screen**).
2. Lengkapi menu **Branding**:
    - **App name**: isi nama aplikasi (misalnya `SIPESAT`).
    - **User support email**: pilih email pengelola.
    - **App domain**: isi **Application home page** dan **Application privacy policy link** dengan `http://localhost:8000` untuk kebutuhan pengujian lokal (atau URL kebijakan privasi yang valid).
    - **Authorized domains**: isi domain tanpa `http://` atau `https://` bila Anda memakai domain publik. Untuk `http://localhost:8000`, kolom ini boleh dikosongkan.
    - **Developer contact information**: masukkan email aktif, lalu klik **Save**.
3. Atur menu **Audience**:
    - Pastikan **User type** adalah **External**.
    - Selama status masih **Testing**, hanya email yang ditambahkan di bagian **Test users → + Add users** yang bisa login.
    - Jika ingin semua akun Google langsung bisa login tanpa didaftarkan satu per satu, klik **Publish app** agar status berubah ke **In production** (untuk scope dasar `openid`, `email`, `profile`, tidak perlu menunggu review verifikasi tambahan).
4. Buat OAuth Client di menu **Clients → + Create client** (atau **Credentials → Create Credentials → OAuth client ID**):
    - **Application type**: pilih **Web application**.
    - **Authorized JavaScript origins**:
        ```text
        http://localhost:8000
        ```
    - **Authorized redirect URIs**:
        ```text
        http://localhost:8000/auth/google/callback
        ```
    - Klik **Create / Save**, lalu salin **Client ID** dan **Client Secret** yang muncul.
5. Masukkan nilai tersebut ke berkas `.env` lokal Anda:
    ```env
    GOOGLE_CLIENT_ID=isi-client-id-dari-google-console
    GOOGLE_CLIENT_SECRET=isi-client-secret-dari-google-console
    GOOGLE_REDIRECT_URL="${APP_URL}/auth/google/callback"
    ```

> **Catatan:**
>
> - Pada `config/services.php`, placeholder `${APP_URL}` di `GOOGLE_REDIRECT_URL` otomatis diganti dengan nilai `APP_URL` saat runtime (atau gunakan path relatif `/auth/google/callback` seperti bawaan `.env.example`), sehingga tidak akan terkirim mentah ke Google.
> - Gunakan `http://localhost:8000` (bukan `127.0.0.1`) saat mengakses portal publik bila Authorized redirect URI hanya didaftarkan untuk `localhost:8000`.
> - Jangan pernah menyimpan `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` asli ke repositori Git.

---

## Cara Menjalankan Website di Local

### 1. Kloning Repositori & Instal Dependensi

```bash
git clone https://github.com/fermanferdaus/sipesat.git
cd sipesat
composer install
npm install
```

### 2. Konfigurasi `.env`

Salin template konfigurasi ke `.env`:

```bash
cp .env.example .env
```

Sesuaikan bagian penting berikut di `.env`:

```env
APP_NAME=SIPESAT
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000
INTERNAL_PORT=8001

APP_LOCALE=id
APP_FALLBACK_LOCALE=id

DB_CONNECTION=sqlite
# Atau jika memakai MySQL / MariaDB lokal:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=sipesat
# DB_USERNAME=root
# DB_PASSWORD=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URL=/auth/google/callback
```

### 3. Inisialisasi Key, Database, Seeder, dan Storage

```bash
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
```

Perintah `php artisan migrate --seed` akan membuat tabel database sekaligus mengisi data awal (`RoleSeeder`, `ServiceSeeder`, `SiteSettingSeeder`, `AdminUserSeeder`) dan data sampel lengkap lokal (`DemoDataSeeder`: akun pemohon contoh, profil kependudukan terenkripsi, pengajuan lintas status, berkas PDF terenkripsi, riwayat status, notifikasi, serta catatan penyerahan). Untuk menyiapkan akun admin awal sesuai kebutuhan lingkungan lokal Anda tanpa menaruh kredensial di repository, atur variabel `ADMIN_SEED_NAME`, `ADMIN_SEED_EMAIL`, dan `ADMIN_SEED_PASSWORD` di `.env` lalu jalankan:

```bash
php artisan app:bootstrap-data
```

### 4. Menjalankan Server Pengembangan

Jalankan seluruh proses lokal cukup dengan satu perintah:

```bash
composer run dev
```

Di environment `local`, `AppServiceProvider` otomatis mendaftarkan server portal internal pada port `INTERNAL_PORT` (`DevCommands`), sehingga `composer run dev` menyalakan empat proses sekaligus:

1. `server`: `php artisan serve` → portal publik (`http://localhost:8000`)
2. `internal`: `php artisan serve --port=8001` → portal internal (`http://admin.localhost:8001`)
3. `queue`: `php artisan queue:listen --tries=1 --timeout=0`
4. `vite`: `npm run dev` (HMR aset frontend)

### 5. Cara Mengakses Portal Pemohon, Petugas, dan Admin di Local

SIPESAT memisahkan akses rute berdasarkan kanal portal melalui `PortalContext` (`EnsurePortalChannel`), sehingga portal pemohon dan portal admin/petugas diakses lewat alamat berbeda:

| Peran                | URL Akses Local                    | Port Default             | Metode Login                         | Halaman Utama Setelah Login                               |
| :------------------- | :--------------------------------- | :----------------------- | :----------------------------------- | :-------------------------------------------------------- |
| Masyarakat (Pemohon) | `http://localhost:8000`            | `8000`                   | Google OAuth (`Masuk dengan Google`) | `/dashboard`, `/pengajuan`, `/profil`                     |
| Petugas Pelayanan    | `http://admin.localhost:8001`      | `8001` (`INTERNAL_PORT`) | Email & Kata Sandi Internal          | `/petugas/dashboard`, `/petugas/pengajuan`                |
| Administrator        | `http://admin.localhost:8001`      | `8001` (`INTERNAL_PORT`) | Email & Kata Sandi Internal          | `/admin/dashboard`, `/admin/layanan`, `/admin/pengguna`   |

Hal yang perlu diperhatikan saat mengakses di local:

1. **Halaman login masing-masing**:
    - Pemohon membuka `http://localhost:8000` (atau langsung `http://localhost:8000/login`).
    - Petugas dan Admin membuka `http://admin.localhost:8001` (atau langsung `http://admin.localhost:8001/login`).
2. **Pemisahan rute antar kanal**:
    - Mengakses `/admin/*` atau `/petugas/*` melalui `http://localhost:8000` akan mengembalikan `404` karena bukan kanal internal.
    - Mengakses `/auth/google` atau `/pengajuan/buat` melalui `http://admin.localhost:8001` akan mengembalikan `404` karena rute tersebut khusus kanal publik pemohon.
3. **Sesi terpisah otomatis**: mengakses pemohon di `localhost:8000` dan admin/petugas di `admin.localhost:8001` memisahkan cookie session berdasarkan hostname, sehingga Anda dapat login keduanya secara bersamaan di satu browser tanpa saling menimpa.
4. **Jangan gunakan IP `127.0.0.1` langsung**: selalu akses melalui `localhost:8000` dan `admin.localhost:8001`.
5. **Akun login internal**: atur melalui `ADMIN_SEED_*` + `php artisan app:bootstrap-data`, menu **Kelola Pengguna** di dashboard admin, atau akun bawaan hasil seeder di `database/seeders/AdminUserSeeder.php`.

> **Catatan Database Sesi:** `SESSION_DRIVER=database` aktif secara default. Jika menjalankan `php artisan db:wipe`, segera jalankan ulang `php artisan migrate --seed`.

---

## Pengecekan Kualitas Kode & Testing

Jalankan rangkaian pengecekan lengkap (format frontend, lint frontend, TypeScript, Pint, PHPStan, dan Pest):

```bash
composer run ci:check
```

Atau jalankan masing-masing perintah secara terpisah:

```bash
# Frontend
npm run format          # Rapikan kode resources/ dengan Prettier
npm run format:check    # Cek format Prettier
npm run check           # Cek lint & format via Vite+
npm run types:check     # Cek tipe TypeScript (tsc --noEmit)
npm run build           # Kompilasi aset frontend via Vite

# Backend
composer run format         # Rapikan kode PHP dengan Laravel Pint
composer run lint:check     # Cek gaya kode Pint tanpa mengubah file
composer run types:check    # Static analysis PHPStan / Larastan
php artisan test --compact  # Jalankan seluruh automated test Pest
```

---

## Lisensi

Aplikasi ini dirilis di bawah lisensi [MIT](LICENSE).
