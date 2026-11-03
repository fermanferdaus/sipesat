<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            'site_name' => 'SIPESAT',
            'site_description' => 'Sistem Informasi Pelayanan Surat Terpadu — Polres Tulang Bawang Barat, Polda Lampung',
            'contact' => json_encode([
                'address' => 'Jl. Poros Panaragan Jaya, Kec. Tulang Bawang Tengah, Kabupaten Tulang Bawang Barat, Lampung 34693',
                'phone' => '0821-8288-0110 (Call Center SPKT / Pelayanan Polres)',
                'email' => 'pelayanan.polrestubaba@polri.go.id',
                'hours' => 'Senin - Jumat, 08:00 - 15:00 WIB (Sabtu, Minggu & Hari Libur Nasional Tutup)',
                'emergency' => '110 (Layanan Polisi Bebas Pulsa 24 Jam)',
            ]),
            'faqs' => json_encode([
                [
                    'question' => 'Apa itu aplikasi SIPESAT Polres Tulang Bawang Barat?',
                    'answer' => 'SIPESAT (Sistem Informasi Pelayanan Surat Terpadu) adalah platform pelayanan publik digital resmi Polres Tulang Bawang Barat. Masyarakat dapat mendaftar permohonan surat secara online, mengunggah pindaian berkas persyaratan dari rumah, dan memantau status verifikasi berkas hingga siap diambil di loket fisik tanpa perlu mengantre lama.',
                ],
                [
                    'question' => 'Surat apa saja yang dapat diajukan melalui SIPESAT?',
                    'answer' => 'Terdapat 5 jenis layanan utama: 1) SKCK (Surat Keterangan Catatan Kepolisian), 2) SKTLK (Surat Keterangan Tanda Lapor Kehilangan), 3) SIK (Surat Izin Keramaian & Hajatan), 4) SKBN (Rekomendasi Bebas Narkoba / Tes Urine), dan 5) Surat Pengawalan Lalu Lintas Jalan oleh Satlantas.',
                ],
                [
                    'question' => 'Apakah pembuatan surat kepolisian dikenakan biaya?',
                    'answer' => 'Sebagian besar layanan adalah GRATIS (Rp 0), seperti SKTLK (Laporan Kehilangan), Izin Keramaian, dan Pengawalan Lalu Lintas. Khusus untuk penerbitan SKCK dikenakan tarif resmi PNBP sebesar Rp 30.000,- sesuai Peraturan Pemerintah No. 76 Tahun 2020. Seluruh personel Polres Tulang Bawang Barat berkomitmen menolak segala bentuk pungli atau gratifikasi.',
                ],
                [
                    'question' => 'Mengapa saya wajib login dengan Google OAuth dan mengisi NIK 16 digit?',
                    'answer' => 'Autentikasi Google OAuth memastikan akun Anda sah dan email aktif untuk menerima pemberitahuan. NIK 16 digit sesuai e-KTP wajib diisi untuk verifikasi identitas kependudukan legal serta pencegahan pemalsuan dokumen. NIK Anda tersimpan aman dan hanya ditampilkan sebagian kepada petugas.',
                ],
                [
                    'question' => 'Bagaimana jika berkas yang saya unggah kurang atau keliru?',
                    'answer' => 'Petugas loket akan melakukan verifikasi berkas. Apabila ada dokumen yang tidak terbaca atau kurang lengkap, status pengajuan Anda akan diperbarui menjadi "Perlu Perbaikan" disertai catatan publik dari petugas. Anda cukup mengunggah ulang dokumen revisi melalui menu pengajuan tanpa harus membuat permohonan baru dari awal.',
                ],
                [
                    'question' => 'Kapan saya harus hadir ke kantor Polres Tulang Bawang Barat?',
                    'answer' => 'Anda hanya perlu datang ke kantor Polres setelah status pengajuan di dashboard Anda telah berubah menjadi "Siap Diambil di Loket". Harap membawa bukti nomor registrasi dan dokumen fisik asli untuk pencocokan fisik sebelum surat diserahkan.',
                ],
                [
                    'question' => 'Berapa lama estimasi proses pembuatan surat selesai?',
                    'answer' => 'Untuk SKTLK (Laporan Kehilangan) berkisar 15–30 menit setelah verifikasi. Untuk SKCK, SKBN, dan Pengawalan Jalan berkisar 1 hari kerja. Untuk Surat Izin Keramaian skala besar diproses 1–2 hari kerja karena membutuhkan koordinasi lintas fungsi dan izin lingkungan.',
                ],
                [
                    'question' => 'Di mana saya dapat menyampaikan pengaduan terkait pelayanan?',
                    'answer' => 'Jika Anda menemukan kendala teknis atau perlakuan tidak profesional, Anda dapat menghubungi hotline pengaduan Siwas / Propam Polres Tulang Bawang Barat melalui WhatsApp 0821-8288-0110 atau aplikasi Dumas Presisi.',
                ],
            ]),
            'privacy_policy' => 'Seluruh data pribadi dan berkas dokumen yang Anda unggah melalui sistem SIPESAT dilindungi oleh standar keamanan data kependudukan dan Undang-Undang Perlindungan Data Pribadi (UU PDP). Dokumen disimpan pada penyimpanan privat non-publik, hanya dapat diakses oleh petugas berwenang, dan NIK Anda hanya ditampilkan sebagian kepada petugas.',
            'footer_note' => 'Hak Cipta © '.date('Y').' Kepolisian Resor Tulang Bawang Barat — Polda Lampung. Pelayanan Presisi: Prediktif, Responsibilitas, Transparansi Berkeadilan.',
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::updateOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
