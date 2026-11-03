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
                'description' => 'Penerbitan surat keterangan resmi catatan kejahatan untuk keperluan melamar pekerjaan, pendaftaran CPNS/TNI/Polri, pendidikan lanjutan, dan kelengkapan administrasi instansi.',
                'publication_status' => 'active',
                'estimated_duration' => '1 Hari Kerja (30 Menit di Loket)',
                'estimated_cost' => 'Rp 30.000 (PNBP PP No. 76/2020)',
                'pickup_instructions' => 'Hadir ke Loket Pelayanan SKCK Satintelkam Polres Tulang Bawang Barat dengan membawa bukti nomor registrasi dan dokumen berkas asli.',
                'sort_order' => 1,
                'requirements' => [
                    ['label' => 'Pindaian KTP Asli / e-KTP', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Pindaian Kartu Keluarga (KK)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Pindaian Akta Kelahiran / Ijazah Terakhir', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'Pas Foto 4x6 Latar Merah (Format Gambar)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 4],
                    ['label' => 'KTP & Kartu Keluarga Asli', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 5],
                    ['label' => 'Pas Foto 4x6 Fisik Latar Merah (4 Lembar)', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 6],
                    ['label' => 'Rumus Sidik Jari (Dapat diambil langsung di Polres)', 'requirement_type' => 'physical', 'is_required' => false, 'is_physical_document' => true, 'sort_order' => 7],
                ],
                'form_fields' => [
                    ['field_key' => 'keperluan', 'label' => 'Keperluan Pembuatan SKCK', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 1, 'options' => ['Melamar Pekerjaan Swasta', 'Seleksi CPNS / BUMN', 'Pendaftaran TNI / Polri', 'Pendidikan Dalam Negeri / Luar Negeri', 'Pencalonan Pejabat Publik / Kepala Desa', 'Keperluan Administratif Lainnya']],
                    ['field_key' => 'instansi_tujuan', 'label' => 'Instansi / Perusahaan Tujuan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Contoh: PT Telkom Indonesia / BKPSDM'],
                    ['field_key' => 'riwayat_pidana', 'label' => 'Pernah Menjalani Proses Hukum Pidana?', 'field_type' => 'select', 'is_required' => true, 'sort_order' => 3, 'options' => ['Tidak Pernah', 'Pernah (Selesai Menjalani Masa Hukuman)']],
                ],
            ],
            [
                'code' => 'sktlk',
                'name' => 'Surat Keterangan Tanda Lapor Kehilangan (SKTLK)',
                'unit' => 'SPKT',
                'description' => 'Pelayanan pelaporan resmi kehilangan dokumen dan surat berharga (KTP, SIM, STNK, BPKB, Ijazah, Buku Tabungan, Kartu ATM, Sertifikat Tanah) di Sentra Pelayanan Kepolisian Terpadu (SPKT).',
                'publication_status' => 'active',
                'estimated_duration' => '15 - 30 Menit',
                'estimated_cost' => 'Gratis (Rp 0 / Bebas Pungutan)',
                'pickup_instructions' => 'Hadir ke Loket SPKT Polres Tulang Bawang Barat dengan membawa nomor registrasi dan KTP asli pelapor.',
                'sort_order' => 2,
                'requirements' => [
                    ['label' => 'Pindaian Identitas KTP Pelapor', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Fotokopi / Bukti Dokumen yang Hilang (Jika Ada)', 'requirement_type' => 'document', 'is_required' => false, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'KTP Asli Pelapor', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 3],
                ],
                'form_fields' => [
                    ['field_key' => 'jenis_barang_hilang', 'label' => 'Jenis Dokumen / Barang yang Hilang', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 1, 'placeholder' => 'Contoh: KTP Asli dan Kartu ATM BRI'],
                    ['field_key' => 'rincian_dokumen', 'label' => 'Nomor Seri / Atas Nama Dokumen', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Nomor KTP, nomor rekening, atau identitas kepemilikan barang'],
                    ['field_key' => 'tempat_kejadian', 'label' => 'Perkiraan Lokasi Kehilangan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 3, 'placeholder' => 'Contoh: Sekitar Pasar Pulung Kencana, Tulang Bawang Tengah'],
                    ['field_key' => 'waktu_kejadian', 'label' => 'Perkiraan Tanggal & Waktu Kejadian', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 4, 'placeholder' => 'Contoh: Senin, 20 Oktober 2026 pukul 10.00 WIB'],
                    ['field_key' => 'kronologi_singkat', 'label' => 'Kronologi Singkat Hilangnya Barang', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 5, 'placeholder' => 'Uraikan secara singkat bagaimana barang/dokumen tersebut hilang'],
                ],
            ],
            [
                'code' => 'sik',
                'name' => 'Surat Izin Keramaian (SIK)',
                'unit' => 'Satintelkam',
                'description' => 'Penerbitan izin kepolisian untuk penyelenggaraan kegiatan masyarakat yang berpotensi menghadirkan keramaian massa (hajatan hiburan musik, konser seni, festival budaya, perlombaan umum, dan kegiatan olahraga).',
                'publication_status' => 'active',
                'estimated_duration' => '1 - 2 Hari Kerja',
                'estimated_cost' => 'Gratis (Rp 0)',
                'pickup_instructions' => 'Ketua panitia atau penanggung jawab acara hadir ke Satintelkam Polres Tulang Bawang Barat membawa berkas proposal dan surat rekomendasi asli.',
                'sort_order' => 3,
                'requirements' => [
                    ['label' => 'Surat Permohonan Izin Keramaian dari Penyelenggara', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 5120, 'sort_order' => 1],
                    ['label' => 'Pindaian KTP Penanggung Jawab / Ketua Panitia', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Surat Rekomendasi Kepala Desa / Lurah Setempat', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'Surat Pernyataan Kesanggupan Menjaga Ketertiban (Bermaterai)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 4],
                    ['label' => 'Berkas Asli Surat Permohonan & Rekomendasi', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 5],
                    ['label' => 'KTP Asli Penanggung Jawab Acara', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 6],
                ],
                'form_fields' => [
                    ['field_key' => 'nama_kegiatan', 'label' => 'Nama / Jenis Acara', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 1, 'placeholder' => 'Contoh: Resepsi Pernikahan dengan Hiburan Musik Akustik'],
                    ['field_key' => 'jadwal_kegiatan', 'label' => 'Tanggal & Waktu Penyelenggaraan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Contoh: Sabtu, 15 November 2026, Pukul 09.00 - 17.00 WIB'],
                    ['field_key' => 'lokasi_acara', 'label' => 'Lokasi Penyelenggaraan Acara', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 3, 'placeholder' => 'Alamat lengkap tempat pelaksanaan acara'],
                    ['field_key' => 'estimasi_peserta', 'label' => 'Estimasi Jumlah Undangan / Massa', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 4, 'placeholder' => 'Contoh: 300 Orang'],
                    ['field_key' => 'bentuk_hiburan', 'label' => 'Jenis Hiburan yang Digunakan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 5, 'placeholder' => 'Contoh: Organ Tunggal / Hadrah / Pertandingan Sepak Bola'],
                ],
            ],
            [
                'code' => 'skbn',
                'name' => 'Surat Keterangan Rekomendasi Bebas Narkoba',
                'unit' => 'Dokkes & Satresnarkoba',
                'description' => 'Penerbitan surat rekomendasi kepolisian dan pengantar uji skrining narkotika melalui koordinasi Seksi Dokkes (Kedokteran & Kesehatan) dan Satresnarkoba untuk syarat kerja, kedinasan, atau pendidikan.',
                'publication_status' => 'active',
                'estimated_duration' => '1 Hari Kerja',
                'estimated_cost' => 'Gratis Administrasi (Uji Laboratorium Mengikuti Tarif Klinik Dokkes)',
                'pickup_instructions' => 'Hadir ke Klinik Dokkes Polres Tulang Bawang Barat untuk pengambilan sampel skrining urine langsung dan verifikasi fisik berkas.',
                'sort_order' => 4,
                'requirements' => [
                    ['label' => 'Pindaian KTP Pemohon Asli', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Pindaian Kartu Keluarga (KK)', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Pas Foto 4x6 Latar Kuning atau Merah', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'KTP Asli Pemohon', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 4],
                ],
                'form_fields' => [
                    ['field_key' => 'tujuan_pemeriksaan', 'label' => 'Keperluan Surat Keterangan Bebas Narkoba', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 1, 'placeholder' => 'Contoh: Seleksi Calon Anggota Legislatif / Pendaftaran Kedinasan'],
                    ['field_key' => 'konsumsi_obat', 'label' => 'Riwayat Obat Resep Dokter (7 Hari Terakhir)', 'field_type' => 'textarea', 'is_required' => false, 'sort_order' => 2, 'placeholder' => 'Sebutkan jenis obat medis resep dokter jika sedang menjalani terapi obat'],
                ],
            ],
            [
                'code' => 'sp2k',
                'name' => 'Surat Pengawalan & Pengaturan Lalu Lintas',
                'unit' => 'Satlantas',
                'description' => 'Pelayanan permohonan bantuan pengawalan jalan raya bagi rombongan masyarakat (iring-iringan jenazah, konvoi kemanusiaan, wisata pelajar, tamu kedinasan) oleh Satuan Lalu Lintas (Satlantas).',
                'publication_status' => 'active',
                'estimated_duration' => '1 Hari Kerja',
                'estimated_cost' => 'Gratis (Rp 0 / Pelayanan Presisi)',
                'pickup_instructions' => 'Penanggung jawab rombongan berkoordinasi langsung dengan Unit Turjawali Satlantas Polres Tulang Bawang Barat sebelum jadwal pelaksanaan pengawalan.',
                'sort_order' => 5,
                'requirements' => [
                    ['label' => 'Surat Permohonan Pengawalan dari Instansi / Penyelenggara', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 1],
                    ['label' => 'Pindaian KTP Penanggung Jawab Rombongan', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 2],
                    ['label' => 'Pindaian SIM Pengemudi Utama Rombongan', 'requirement_type' => 'document', 'is_required' => true, 'is_online_upload' => true, 'allowed_file_types' => '.pdf,.jpg,.jpeg,.png', 'max_file_size_kb' => 2048, 'sort_order' => 3],
                    ['label' => 'Surat Permohonan Asli & KTP Asli Penanggung Jawab', 'requirement_type' => 'physical', 'is_required' => true, 'is_physical_document' => true, 'sort_order' => 4],
                ],
                'form_fields' => [
                    ['field_key' => 'jenis_rombongan', 'label' => 'Jenis / Kategori Rombongan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 1, 'placeholder' => 'Contoh: Iring-iringan Jenazah / Rombongan Bus Study Tour'],
                    ['field_key' => 'rute_perjalanan', 'label' => 'Rute Perjalanan (Titik Awal s/d Titik Akhir)', 'field_type' => 'textarea', 'is_required' => true, 'sort_order' => 2, 'placeholder' => 'Uraikan rute jalan yang akan dilalui rombongan'],
                    ['field_key' => 'jumlah_kendaraan', 'label' => 'Jumlah & Jenis Kendaraan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 3, 'placeholder' => 'Contoh: 3 Unit Bus Besar dan 2 Minibus'],
                    ['field_key' => 'waktu_keberangkatan', 'label' => 'Hari, Tanggal & Jam Keberangkatan', 'field_type' => 'text', 'is_required' => true, 'sort_order' => 4, 'placeholder' => 'Contoh: Rabu, 5 November 2026, Pukul 07.30 WIB'],
                ],
            ],
        ];

        foreach ($services as $serviceData) {
            /** @var list<array<string, mixed>> $requirements */
            $requirements = is_array($serviceData['requirements'] ?? null) ? $serviceData['requirements'] : [];
            /** @var list<array<string, mixed>> $formFields */
            $formFields = is_array($serviceData['form_fields'] ?? null) ? $serviceData['form_fields'] : [];

            unset($serviceData['requirements'], $serviceData['form_fields']);

            $svc = Service::updateOrCreate(['code' => $serviceData['code']], $serviceData);

            $svc->requirements()->delete();
            foreach ($requirements as $requirement) {
                $svc->requirements()->create($requirement);
            }

            $svc->formFields()->delete();
            foreach ($formFields as $formField) {
                $svc->formFields()->create($formField);
            }
        }
    }
}
