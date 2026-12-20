<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'code' => 'skck',
                'name' => 'Surat Keterangan Catatan Kepolisian (SKCK)',
                'unit' => 'Satintelkam',
                'description' => 'Penerbitan surat keterangan resmi catatan riwayat kejahatan seseorang untuk keperluan melamar pekerjaan BUMN/swasta, pendaftaran CPNS/TNI/Polri, pendidikan lanjutan, pencalonan pejabat publik, dan kelengkapan administrasi instansi resmi.',
                'publication_status' => 'active',
                'estimated_duration' => '1 Hari Kerja (15 - 30 Menit di Loket)',
                'estimated_cost' => 'Rp 30.000 (Tarif Resmi PNBP sesuai PP No. 76/2020)',
                'fee_amount' => 30000,
                'source_reference' => 'Peraturan Kepolisian Negara Republik Indonesia (Perpol) No. 6 Tahun 2023 tentang Penerbitan SKCK jo. PP No. 76 Tahun 2020 tentang PNBP Polri',
                'pickup_instructions' => 'Hadir langsung ke Loket Pelayanan SKCK Satintelkam Polres Tulang Bawang Barat dengan membawa bukti nomor registrasi, dokumen berkas asli (KTP, KK, Akta/Ijazah), bukti kepesertaan aktif BPJS Kesehatan, dan pasfoto fisik 4x6 latar belakang merah.',
                'sort_order' => 1,
                'requirements' => [
                    ['label' => 'Pindaian e-KTP Asli Pemohon', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Pindaian Kartu Keluarga (KK) Asli', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Pindaian Akta Kelahiran / Surat Kenal Lahir / Ijazah Terakhir / Buku Nikah', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'Pas Foto Berwarna 4x6 Latar Merah (Pakaian sopan berkerah, tampak muka utuh tanpa kacamata)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 4],
                    ['label' => 'Bukti Kepesertaan Aktif BPJS Kesehatan / JKN (Sesuai Perpol No. 6 Tahun 2023)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 5],
                    ['label' => 'Rumus Sidik Jari dari Unit Inafis / Satreskrim (Dapat diambil saat hadir di Polres jika belum memiliki)', 'requirement_type' => 'physical', 'is_required' => false, 'is_physical_document' => true, 'sort_order' => 6],
                    ['label' => 'Dokumen Asli e-KTP, KK, dan Akta Kelahiran/Ijazah untuk Pencocokan Fisik', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 7],
                    ['label' => 'Pas Foto Fisik 4x6 Latar Merah Sebanyak 4 Lembar', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 8],
                ],
                'form_fields' => [
                    ['field_key' => 'keperluan', 'label' => 'Keperluan Pembuatan SKCK', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 1, 'options' => ['Melamar Pekerjaan BUMN / Swasta', 'Pendaftaran CPNS / PPPK', 'Pendaftaran Calon Anggota TNI / Polri', 'Pencalonan Kepala Desa / Perangkat Desa', 'Pencalonan Anggota Legislatif / Pejabat Publik', 'Pendidikan Dalam Negeri / Luar Negeri', 'Keperluan Perjalanan Luar Negeri / Visa', 'Keperluan Administratif Lainnya']],
                    ['field_key' => 'instansi_tujuan', 'label' => 'Instansi / Lembaga / Perusahaan Tujuan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Contoh: PT Telkom Indonesia / BKPSDM Tulang Bawang Barat'],
                    ['field_key' => 'riwayat_pidana', 'label' => 'Pernah Menjalani Proses Hukum Pidana?', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 3, 'options' => ['Tidak Pernah', 'Pernah (Selesai Menjalani Masa Pidana)']],
                    ['field_key' => 'nomor_bpjs', 'label' => 'Nomor Kartu BPJS Kesehatan / KIS Aktif', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 4, 'placeholder' => 'Contoh: 0001234567890'],
                ],
            ],
            [
                'code' => 'sktlk',
                'name' => 'Surat Keterangan Tanda Lapor Kehilangan (SKTLK)',
                'unit' => 'SPKT',
                'description' => 'Pelayanan resmi penerbitan tanda bukti pelaporan kehilangan dokumen identitas dan surat-surat berharga (KTP, SIM, STNK, BPKB, Ijazah, Buku Tabungan, Kartu ATM, Sertifikat Tanah) di Sentra Pelayanan Kepolisian Terpadu (SPKT).',
                'publication_status' => 'active',
                'estimated_duration' => '15 - 30 Menit',
                'estimated_cost' => 'Gratis (Rp 0 / Bebas Pungutan)',
                'source_reference' => 'Peraturan Kapolri (Perkap) No. 2 Tahun 2023 tentang Pelayanan Kepolisian Terpadu jo. Standar Pelayanan Minimal SPKT Polri',
                'pickup_instructions' => 'Pelapor hadir langsung (tanpa perantara/kuasa) ke Loket SPKT Polres Tulang Bawang Barat membawa identitas e-KTP asli dan bukti pendukung kepemilikan dokumen yang hilang.',
                'sort_order' => 2,
                'requirements' => [
                    ['label' => 'Pindaian Identitas e-KTP Asli Pelapor', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Salinan / Fotokopi Dokumen yang Hilang (bila ada, misal fotokopi SIM/STNK/Ijazah/Buku Tabungan)', 'requirement_type' => 'document', 'is_required' => false, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Surat Keterangan Kehilangan dari Desa / Kelurahan Setempat (khusus sertifikat tanah / ijazah)', 'requirement_type' => 'document', 'is_required' => false, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'Bukti Pengumuman Media Cetak Koran (khusus kehilangan BPKB kendaraan bermotor atau sertifikat tanah)', 'requirement_type' => 'document', 'is_required' => false, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 4],
                    ['label' => 'e-KTP Asli Pelapor untuk Verifikasi Fisik Langsung di Loket SPKT', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 5],
                    ['label' => 'Surat Keterangan Pengantar Desa Asli (khusus kehilangan ijazah atau sertifikat tanah)', 'requirement_type' => 'physical', 'is_required' => false, 'is_physical_document' => true, 'sort_order' => 6],
                ],
                'form_fields' => [
                    ['field_key' => 'jenis_barang_hilang', 'label' => 'Jenis Dokumen / Surat Berharga yang Hilang', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 1, 'placeholder' => 'Contoh: e-KTP Asli dan Kartu ATM BRI'],
                    ['field_key' => 'rincian_dokumen', 'label' => 'Nomor Seri / Atas Nama Kepemilikan Dokumen', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Sebutkan nomor identitas dokumen, atas nama pemilik, atau nomor rekening bank'],
                    ['field_key' => 'tempat_kejadian', 'label' => 'Perkiraan Lokasi Terjadinya Kehilangan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 3, 'placeholder' => 'Contoh: Di sekitar Pasar Pulung Kencana, Kec. Tulang Bawang Tengah'],
                    ['field_key' => 'waktu_kejadian', 'label' => 'Perkiraan Tanggal & Jam Kejadian', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 4, 'placeholder' => 'Contoh: Senin, 20 Oktober 2026, Sekitar pukul 10.00 WIB'],
                    ['field_key' => 'kronologi_singkat', 'label' => 'Kronologi Singkat Terjadinya Kehilangan', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 5, 'placeholder' => 'Uraikan secara ringkas bagaimana dokumen/surat berharga tersebut hilang atau tercecer'],
                ],
            ],
            [
                'code' => 'sik',
                'name' => 'Surat Izin Keramaian (SIK)',
                'unit' => 'Satintelkam',
                'description' => 'Penerbitan izin kepolisian untuk penyelenggaraan kegiatan kemasyarakatan, resepsi hajatan dengan hiburan umum, pentas seni budaya, tabligh akbar, festival, perlombaan, dan kegiatan umum yang mengumpulkan massa sesuai ketentuan hukum.',
                'publication_status' => 'active',
                'estimated_duration' => '1 - 3 Hari Kerja',
                'estimated_cost' => 'Gratis (Rp 0 / Bebas Pungutan)',
                'source_reference' => 'Petunjuk Lapangan Kapolri No. Pol: Juklap/02/XII/1995 jo. Pasal 15 ayat (2) UU No. 2 Tahun 2002 tentang Polri',
                'pickup_instructions' => 'Ketua panitia atau penanggung jawab acara wajib hadir ke Satintelkam Polres Tulang Bawang Barat membawa berkas proposal fisik asli, surat rekomendasi lingkungan, dan surat pernyataan kesanggupan bermeterai.',
                'sort_order' => 3,
                'requirements' => [
                    ['label' => 'Surat Permohonan Resmi Izin Keramaian bertanda tangan Penanggung Jawab', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 5120, 'sort_order' => 1],
                    ['label' => 'Pindaian e-KTP Penanggung Jawab / Ketua Panitia Acara', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Proposal Rincian Kegiatan (Susunan Panitia, Rundown Acara, Denah Lokasi)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf', 'max_file_size_kb' => 5120, 'sort_order' => 3],
                    ['label' => 'Surat Rekomendasi / Persetujuan dari Kepala Desa atau Lurah Setempat', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 4],
                    ['label' => 'Surat Rekomendasi dari Camat Setempat', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 5],
                    ['label' => 'Surat Pernyataan Kesanggupan Menjaga Keamanan dan Ketertiban (Bermeterai Rp 10.000)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 6],
                    ['label' => 'Surat Izin Penggunaan Lokasi / Tempat Kegiatan dari Pemilik Gedung atau Lahan', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 7],
                    ['label' => 'Proposal Fisik dan Surat Rekomendasi Asli Bertanda Tangan Basah', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 8],
                    ['label' => 'e-KTP Asli Penanggung Jawab Acara untuk Verifikasi di Satintelkam', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 9],
                ],
                'form_fields' => [
                    ['field_key' => 'nama_kegiatan', 'label' => 'Nama / Jenis Acara Kegiatan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 1, 'placeholder' => 'Contoh: Resepsi Pernikahan dengan Hiburan Musik Akustik / Turnamen Voli'],
                    ['field_key' => 'jadwal_kegiatan', 'label' => 'Tanggal & Waktu Penyelenggaraan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Contoh: Sabtu, 15 November 2026, Pukul 09.00 - 17.00 WIB'],
                    ['field_key' => 'lokasi_acara', 'label' => 'Lokasi Penyelenggaraan Acara', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 3, 'placeholder' => 'Alamat lengkap tempat pelaksanaan acara (desa, kecamatan, nomor gedung/lapangan)'],
                    ['field_key' => 'estimasi_peserta', 'label' => 'Perkiraan Jumlah Undangan / Massa Hadir', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 4, 'options' => ['Kurang dari 100 Orang (Skala Kecil)', '100 - 300 Orang (Skala Sedang)', '300 - 500 Orang (Skala Menengah)', 'Lebih dari 500 Orang (Skala Besar)']],
                    ['field_key' => 'bentuk_hiburan', 'label' => 'Jenis Hiburan / Kegiatan yang Digelar', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 5, 'placeholder' => 'Contoh: Organ Tunggal / Hadrah / Wayang Kulit / Lomba Olahraga'],
                    ['field_key' => 'penanggung_jawab_kamtibmas', 'label' => 'Koordinator Keamanan Internal Acara', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 6, 'placeholder' => 'Nama penanggung jawab keamanan internal & nomor kontak'],
                ],
            ],
            [
                'code' => 'skbn',
                'name' => 'Surat Keterangan Rekomendasi Bebas Narkoba',
                'unit' => 'Dokkes & Satresnarkoba',
                'description' => 'Pelayanan resmi pemeriksaan skrining narkotika melalui uji urine klinis di Seksi Dokkes (Kedokteran & Kesehatan) berkoordinasi dengan Satresnarkoba untuk keperluan melamar kerja, pendaftaran TNI/Polri/Kedinasan, dan persyaratan administrasi resmi.',
                'publication_status' => 'active',
                'estimated_duration' => '1 Hari Kerja (Hasil Tes Urine 15 - 30 Menit)',
                'estimated_cost' => 'Gratis Administrasi (Rapid Test Kit Urine sesuai Tarif Resmi Faskes Dokkes)',
                'source_reference' => 'Peraturan Kapolri (Perkap) No. 11 Tahun 2011 tentang Pelayanan Kesehatan Polri jo. Standar Operasional Prosedur Skrining Narkotika Seksi Dokkes Polri',
                'pickup_instructions' => 'Pemohon wajib hadir langsung secara fisik ke Poliklinik Seksi Dokkes Polres Tulang Bawang Barat untuk pengambilan sampel urine langsung di bawah pengawasan petugas medis dan verifikasi fisik berkas.',
                'sort_order' => 4,
                'requirements' => [
                    ['label' => 'Pindaian e-KTP Asli Pemohon', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Pindaian Kartu Keluarga (KK) Asli Pemohon', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Pas Foto Berwarna 4x6 Latar Merah atau Kuning (Pakaian berkerah, tampak muka utuh)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'Surat Keterangan / Resep Dokter Resmi (khusus jika sedang menjalani pengobatan obat medis resep dokter)', 'requirement_type' => 'document', 'is_required' => false, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 4],
                    ['label' => 'e-KTP Asli Pemohon untuk Pencocokan Identitas di Klinik Dokkes', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 5],
                    ['label' => 'Pas Foto Fisik 4x6 Sebanyak 2 Lembar', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 6],
                    ['label' => 'Kehadiran Fisik Pemohon untuk Pengambilan Sampel Urine Langsung (Tidak Boleh Diwakilkan)', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 7],
                ],
                'form_fields' => [
                    ['field_key' => 'tujuan_pemeriksaan', 'label' => 'Keperluan Surat Keterangan Bebas Narkoba', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 1, 'options' => ['Melamar Pekerjaan Swasta / BUMN', 'Pendaftaran Seleksi CPNS / PPPK', 'Pendaftaran Calon Anggota TNI / Polri', 'Pendaftaran Perguruan Tinggi / Sekolah Kedinasan', 'Pencalonan Pejabat Publik / Anggota Legislatif / Pilkades', 'Persyaratan Administrasi Instansi Lainnya']],
                    ['field_key' => 'konsumsi_obat', 'label' => 'Apakah Sedang Mengonsumsi Obat Resep Dokter dalam 7 Hari Terakhir?', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 2, 'options' => ['Tidak Ada', 'Ada Mengonsumsi Obat Resep Dokter']],
                    ['field_key' => 'rincian_obat', 'label' => 'Rincian Nama Obat Resep Dokter (Jika Ada)', 'field_type' => 'textarea', 'is_required' => false, 'sort_order' => 3, 'placeholder' => 'Sebutkan nama obat dan indikasi medis jika memilih ada riwayat konsumsi obat'],
                ],
            ],
            [
                'code' => 'sp2k',
                'name' => 'Surat Pengawalan & Pengaturan Lalu Lintas',
                'unit' => 'Satlantas',
                'description' => 'Pelayanan permohonan bantuan pengawalan jalan raya dan rekayasa arus lalu lintas oleh Unit Turjawali Satuan Lalu Lintas (Satlantas) untuk iring-iringan jenazah, rombongan darurat kemanusiaan, kunjungan kerja kedinasan, kegiatan kemasyarakatan, atau konvoi kendaraan umum.',
                'publication_status' => 'active',
                'estimated_duration' => '1 Hari Kerja (Koordinasi Pra-Pelaksanaan)',
                'estimated_cost' => 'Gratis (Rp 0 / Pelayanan Presisi Bebas Biaya)',
                'source_reference' => 'Pasal 134 & 135 UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan (LLAJ) jo. Peraturan Kapolri No. 10 Tahun 2012 tentang Pengawalan Kendaraan Bermotor',
                'pickup_instructions' => 'Penanggung jawab rombongan wajib berkoordinasi langsung dengan Unit Turjawali Satlantas Polres Tulang Bawang Barat untuk teknis lintasan rute sebelum jadwal pelaksanaan pengawalan jalan raya.',
                'sort_order' => 5,
                'requirements' => [
                    ['label' => 'Surat Permohonan Resmi Pengawalan dari Instansi / Penyelenggara / Perwakilan Keluarga', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Pindaian e-KTP Penanggung Jawab Rombongan', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Pindaian Surat Izin Mengemudi (SIM) Pengemudi Utama Rombongan', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'Pindaian STNK Kendaraan Utama Iring-iringan', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 4],
                    ['label' => 'Surat Permohonan Asli & e-KTP Asli Penanggung Jawab untuk Koordinasi Teknis', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 5],
                    ['label' => 'Kendaraan Rombongan Memenuhi Standar Kelaikan Jalan dan Kelengkapan Dokumen Sah', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 6],
                ],
                'form_fields' => [
                    ['field_key' => 'jenis_rombongan', 'label' => 'Kategori / Jenis Iring-iringan Rombongan', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 1, 'options' => ['Iring-iringan Jenazah / Pemakaman', 'Rombongan Kemanusiaan / Bencana Alam', 'Rombongan Wisata / Study Tour Pelajar', 'Rombongan Tamu Kedinasan / Instansi Pemerintah', 'Rombongan Kegiatan Keagamaan / Kemasyarakatan']],
                    ['field_key' => 'titik_kumpul', 'label' => 'Titik Awal Keberangkatan (Lokasi Kumpul)', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Contoh: Halaman Masjid Al-Ikhlas Panaragan Jaya'],
                    ['field_key' => 'titik_tujuan', 'label' => 'Titik Akhir Tujuan Perjalanan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 3, 'placeholder' => 'Contoh: TPU Tirta Makmur, Tulang Bawang Tengah'],
                    ['field_key' => 'rute_perjalanan', 'label' => 'Rute Jalan yang Direncanakan Dilalui', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 4, 'placeholder' => 'Uraikan nama-nama jalan poros atau titik persimpangan yang akan dilewati'],
                    ['field_key' => 'jumlah_kendaraan', 'label' => 'Jumlah dan Jenis Kendaraan dalam Iring-iringan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 5, 'placeholder' => 'Contoh: 1 Mobil Jenazah, 2 Minibus, dan 15 Sepeda Motor'],
                    ['field_key' => 'waktu_keberangkatan', 'label' => 'Hari, Tanggal, dan Jam Keberangkatan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 6, 'placeholder' => 'Contoh: Rabu, 5 November 2026, Pukul 08.00 WIB'],
                    ['field_key' => 'kontak_lapangan', 'label' => 'Nomor HP/WhatsApp Penanggung Jawab di Lapangan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 7, 'placeholder' => 'Nomor yang aktif dan dapat dihubungi selama perjalanan'],
                ],
            ],
        ];

        foreach ($services as $serviceData) {
            $requirements = $serviceData['requirements'];
            $formFields = $serviceData['form_fields'];
            unset($serviceData['requirements'], $serviceData['form_fields']);

            $svc = Service::updateOrCreate(['code' => $serviceData['code']], $serviceData);
            $this->seedRequirements($svc, $requirements);
            $this->seedFormFields($svc, $formFields);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $requirements
     */
    private function seedRequirements(Service $service, array $requirements): void
    {
        foreach ($requirements as $requirement) {
            $service->requirements()->updateOrCreate(
                ['label' => $requirement['label']],
                array_merge([
                    'description' => null,
                    'is_required' => true,
                    'is_online_upload' => false,
                    'is_physical_document' => false,
                    'allowed_file_types' => null,
                    'max_file_size_kb' => null,
                ], $requirement),
            );
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $formFields
     */
    private function seedFormFields(Service $service, array $formFields): void
    {
        foreach ($formFields as $formField) {
            $service->formFields()->updateOrCreate(
                ['field_key' => $formField['field_key']],
                array_merge([
                    'options' => null,
                    'placeholder' => null,
                    'help_text' => null,
                    'is_required' => true,
                ], $formField),
            );
        }
    }
}
