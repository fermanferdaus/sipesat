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
                    'answer' => 'Terdapat 5 jenis layanan kepolisian: 1) SKCK (Surat Keterangan Catatan Kepolisian), 2) SKTLK (Surat Keterangan Tanda Lapor Kehilangan), 3) SIK (Surat Izin Keramaian & Kegiatan Masyarakat), 4) SKBN (Rekomendasi Bebas Narkoba / Skrining Urine), dan 5) Surat Pengawalan & Pengaturan Lalu Lintas Jalan oleh Satlantas.',
                ],
                [
                    'question' => 'Apakah pembuatan surat kepolisian dikenakan biaya?',
                    'answer' => 'Sebagian besar layanan adalah GRATIS (Rp 0), seperti SKTLK (Laporan Kehilangan), Izin Keramaian, dan Pengawalan Lalu Lintas. Khusus untuk penerbitan SKCK dikenakan tarif resmi PNBP sebesar Rp 30.000,- sesuai Peraturan Pemerintah No. 76 Tahun 2020. Seluruh personel Polres Tulang Bawang Barat berkomitmen menolak segala bentuk pungli atau gratifikasi.',
                ],
                [
                    'question' => 'Mengapa pemohon wajib masuk akun dan mengisi NIK 16 digit?',
                    'answer' => 'Verifikasi akun Google dan pengisian NIK 16 digit sesuai e-KTP wajib dipenuhi guna memastikan keabsahan data kependudukan pemohon serta mencegah pemalsuan surat keterangan kepolisian. Data identitas pemohon tersimpan aman sesuai ketentuan hukum perlindungan data.',
                ],
                [
                    'question' => 'Bagaimana jika berkas yang saya unggah kurang atau keliru?',
                    'answer' => 'Petugas loket akan melakukan verifikasi berkas. Apabila ada dokumen yang tidak terbaca atau kurang lengkap, status pengajuan Anda akan diperbarui menjadi "Perlu Perbaikan" disertai catatan resmi dari petugas. Anda cukup mengunggah ulang dokumen revisi melalui menu pengajuan tanpa harus membuat permohonan baru dari awal.',
                ],
                [
                    'question' => 'Kapan saya harus hadir ke kantor Polres Tulang Bawang Barat?',
                    'answer' => 'Anda hanya perlu datang ke kantor Polres setelah status pengajuan di dashboard Anda telah berubah menjadi "Siap Diambil di Loket". Harap membawa bukti nomor registrasi dan dokumen fisik asli untuk pencocokan fisik sebelum surat diserahkan.',
                ],
                [
                    'question' => 'Berapa lama estimasi proses pembuatan surat selesai?',
                    'answer' => 'Untuk SKTLK (Laporan Kehilangan) berkisar 15–30 menit di loket SPKT. Untuk SKCK, SKBN, dan Pengawalan Jalan berkisar 1 hari kerja. Untuk Surat Izin Keramaian skala besar diproses 1–3 hari kerja karena memerlukan verifikasi teknis dan pertimbangan keamanan wilayah.',
                ],
                [
                    'question' => 'Di mana saya dapat menyampaikan pengaduan terkait pelayanan?',
                    'answer' => 'Jika Anda menemukan kendala pelayanan atau indikasi pungli, laporkan melalui Call Center Polri 110 (bebas pulsa 24 jam), WhatsApp Pelayanan Siwas Polres Tulang Bawang Barat di 0821-8288-0110, atau melalui layanan Dumas Presisi Polri.',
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
