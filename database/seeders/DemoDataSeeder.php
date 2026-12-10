<?php

namespace Database\Seeders;

use App\Config\AppConfig;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Models\ApplicationStatusHistory;
use App\Models\AuditLog;
use App\Models\Notification;
use App\Models\OauthAccount;
use App\Models\PickupRecord;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $masyarakatRole = Role::where('code', Role::MASYARAKAT)->firstOrFail();
        $petugas = User::whereHas('role', fn ($q) => $q->where('code', Role::PETUGAS))->first();
        $services = Service::with('requirements')->get()->keyBy('code');

        if ($services->isEmpty()) {
            return;
        }

        $applicants = $this->seedApplicants($masyarakatRole->id);
        $this->seedApplications($applicants, $petugas, $services);
    }

    /**
     * @return array<string, User>
     */
    private function seedApplicants(int $masyarakatRoleId): array
    {
        $profiles = [
            'budi' => [
                'email' => 'budi.santoso@contoh.id',
                'google_sub' => 'demo-google-sub-budi',
                'full_name' => 'Budi Santoso',
                'nik' => '1812011508950001',
                'birth_place' => 'Panaragan Jaya',
                'birth_date' => '1995-08-15',
                'gender' => 'male',
                'address' => 'Jl. Jenderal Sudirman No. 14, Panaragan Jaya, Kec. Tulang Bawang Tengah, Kab. Tulang Bawang Barat',
                'phone' => '081272101001',
            ],
            'siti' => [
                'email' => 'siti.rahmawati@contoh.id',
                'google_sub' => 'demo-google-sub-siti',
                'full_name' => 'Siti Rahmawati',
                'nik' => '1812025204980002',
                'birth_place' => 'Pulung Kencana',
                'birth_date' => '1998-04-12',
                'gender' => 'female',
                'address' => 'Tiyuh Pulung Kencana RT 03 RW 02, Kec. Tulang Bawang Tengah, Kab. Tulang Bawang Barat',
                'phone' => '081369202002',
            ],
            'hendra' => [
                'email' => 'hendra.wijaya@contoh.id',
                'google_sub' => 'demo-google-sub-hendra',
                'full_name' => 'Hendra Wijaya',
                'nik' => '1812030911920003',
                'birth_place' => 'Daya Murni',
                'birth_date' => '1992-11-09',
                'gender' => 'male',
                'address' => 'Kelurahan Daya Murni Lingk. IV, Kec. Tumijajar, Kab. Tulang Bawang Barat',
                'phone' => '085279303003',
            ],
        ];

        $users = [];

        foreach ($profiles as $key => $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['full_name'],
                    'role_id' => $masyarakatRoleId,
                    'account_status' => 'active',
                    'email_verified_at' => now(),
                ],
            );

            OauthAccount::firstOrCreate(
                [
                    'provider' => 'google',
                    'provider_subject' => $data['google_sub'],
                ],
                ['user_id' => $user->id],
            );

            UserProfile::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'full_name' => $data['full_name'],
                    'nik_ciphertext' => encrypt($data['nik']),
                    'nik_hmac' => hash_hmac('sha256', $data['nik'], AppConfig::getNikHmacKey()),
                    'birth_place' => $data['birth_place'],
                    'birth_date' => $data['birth_date'],
                    'gender' => $data['gender'],
                    'address_ciphertext' => encrypt($data['address']),
                    'phone_ciphertext' => encrypt($data['phone']),
                ],
            );

            $users[$key] = $user;
        }

        $incomplete = User::firstOrCreate(
            ['email' => 'rina.kusuma@contoh.id'],
            [
                'name' => 'Rina Kusuma',
                'role_id' => $masyarakatRoleId,
                'account_status' => 'active',
                'email_verified_at' => now(),
            ],
        );

        OauthAccount::firstOrCreate(
            [
                'provider' => 'google',
                'provider_subject' => 'demo-google-sub-rina',
            ],
            ['user_id' => $incomplete->id],
        );

        return $users;
    }

    /**
     * @param  array<string, User>  $applicants
     * @param  Collection<string, Service>  $services
     */
    private function seedApplications(array $applicants, ?User $petugas, $services): void
    {
        $now = Carbon::now();

        $cases = [
            [
                'registration_number' => 'SPS-2026-0001',
                'applicant' => $applicants['budi'],
                'service_code' => 'skck',
                'status' => Application::STATUS_PENDING,
                'submitted_at' => $now->copy()->subHours(4),
                'form_data' => [
                    'keperluan' => 'Melamar Pekerjaan BUMN / Swasta',
                    'instansi_tujuan' => 'PT Bukit Asam Tbk',
                    'riwayat_pidana' => 'Tidak Pernah',
                    'nomor_bpjs' => '0001458923104',
                ],
                'history' => [
                    ['from' => Application::STATUS_DRAFT, 'to' => Application::STATUS_PENDING, 'by' => 'applicant', 'public_note' => 'Permohonan SKCK baru dikirim.', 'internal_note' => null],
                ],
                'notification' => [
                    'target' => 'petugas',
                    'type' => 'application_submitted',
                    'title' => 'Pengajuan Baru Masuk',
                    'message' => 'Permohonan SPS-2026-0001 dari Budi Santoso menunggu verifikasi berkas.',
                    'read' => false,
                ],
            ],
            [
                'registration_number' => 'SPS-2026-0002',
                'applicant' => $applicants['siti'],
                'service_code' => 'sktlk',
                'status' => Application::STATUS_NEEDS_CORRECTION,
                'submitted_at' => $now->copy()->subDays(2),
                'form_data' => [
                    'jenis_barang_hilang' => 'STNK Sepeda Motor Honda Beat',
                    'rincian_dokumen' => 'Nomor Polisi BE 4128 QA atas nama Siti Rahmawati',
                    'tempat_kejadian' => 'Jalan Poros Pasar Pulung Kencana',
                    'waktu_kejadian' => 'Selasa, 8 Desember 2026, Pukul 14.30 WIB',
                    'kronologi_singkat' => 'Dompet berisi STNK terjatuh di perjalanan pulang dari pasar.',
                ],
                'history' => [
                    ['from' => Application::STATUS_DRAFT, 'to' => Application::STATUS_PENDING, 'by' => 'applicant', 'public_note' => null, 'internal_note' => null],
                    ['from' => Application::STATUS_PENDING, 'to' => Application::STATUS_NEEDS_CORRECTION, 'by' => 'petugas', 'public_note' => 'Pindaian e-KTP terlalu buram. Silakan unggah ulang foto e-KTP yang terbaca jelas.', 'internal_note' => 'NIK pada foto tidak terbaca'],
                ],
                'notification' => [
                    'target' => 'applicant',
                    'type' => 'status_changed',
                    'title' => 'Perlu Perbaikan Berkas',
                    'message' => 'Pengajuan SPS-2026-0002 membutuhkan perbaikan: pindaian e-KTP terlalu buram.',
                    'read' => false,
                ],
            ],
            [
                'registration_number' => 'SPS-2026-0003',
                'applicant' => $applicants['hendra'],
                'service_code' => 'sik',
                'status' => Application::STATUS_VERIFIED,
                'submitted_at' => $now->copy()->subDays(3),
                'form_data' => [
                    'nama_kegiatan' => 'Turnamen Bola Voli Karang Taruna Cup',
                    'jadwal_kegiatan' => 'Sabtu, 19 Desember 2026, Pukul 08.00 - 17.00 WIB',
                    'lokasi_acara' => 'Lapangan Merdeka Daya Murni, Kec. Tumijajar',
                    'estimasi_peserta' => '100 - 300 Orang (Skala Sedang)',
                    'bentuk_hiburan' => 'Turnamen Olahraga Antar Tiyuh',
                    'penanggung_jawab_kamtibmas' => 'Hendra Wijaya (085279303003)',
                ],
                'history' => [
                    ['from' => Application::STATUS_DRAFT, 'to' => Application::STATUS_PENDING, 'by' => 'applicant', 'public_note' => null, 'internal_note' => null],
                    ['from' => Application::STATUS_PENDING, 'to' => Application::STATUS_VERIFIED, 'by' => 'petugas', 'public_note' => 'Berkas proposal dan rekomendasi desa lengkap.', 'internal_note' => 'Diteruskan ke Satintelkam'],
                ],
                'notification' => [
                    'target' => 'applicant',
                    'type' => 'status_changed',
                    'title' => 'Berkas Terverifikasi',
                    'message' => 'Berkas pengajuan SPS-2026-0003 telah diverifikasi petugas.',
                    'read' => true,
                ],
            ],
            [
                'registration_number' => 'SPS-2026-0004',
                'applicant' => $applicants['budi'],
                'service_code' => 'skbn',
                'status' => Application::STATUS_PROCESSING,
                'submitted_at' => $now->copy()->subDays(4),
                'form_data' => [
                    'tujuan_pemeriksaan' => 'Pendaftaran Seleksi CPNS / PPPK',
                    'konsumsi_obat' => 'Tidak Ada',
                    'rincian_obat' => '',
                ],
                'history' => [
                    ['from' => Application::STATUS_DRAFT, 'to' => Application::STATUS_PENDING, 'by' => 'applicant', 'public_note' => null, 'internal_note' => null],
                    ['from' => Application::STATUS_PENDING, 'to' => Application::STATUS_VERIFIED, 'by' => 'petugas', 'public_note' => 'Persyaratan awal valid.', 'internal_note' => null],
                    ['from' => Application::STATUS_VERIFIED, 'to' => Application::STATUS_PROCESSING, 'by' => 'petugas', 'public_note' => 'Permohonan sedang diproses oleh Seksi Dokkes.', 'internal_note' => 'Dijadwalkan skrining urine'],
                ],
                'notification' => [
                    'target' => 'applicant',
                    'type' => 'status_changed',
                    'title' => 'Pengajuan Sedang Diproses',
                    'message' => 'Permohonan SPS-2026-0004 sedang dalam proses penerbitan.',
                    'read' => false,
                ],
            ],
            [
                'registration_number' => 'SPS-2026-0005',
                'applicant' => $applicants['siti'],
                'service_code' => 'skck',
                'status' => Application::STATUS_READY,
                'submitted_at' => $now->copy()->subDays(5),
                'form_data' => [
                    'keperluan' => 'Pendaftaran CPNS / PPPK',
                    'instansi_tujuan' => 'BKPSDM Kab. Tulang Bawang Barat',
                    'riwayat_pidana' => 'Tidak Pernah',
                    'nomor_bpjs' => '0001987456321',
                ],
                'history' => [
                    ['from' => Application::STATUS_DRAFT, 'to' => Application::STATUS_PENDING, 'by' => 'applicant', 'public_note' => null, 'internal_note' => null],
                    ['from' => Application::STATUS_PENDING, 'to' => Application::STATUS_VERIFIED, 'by' => 'petugas', 'public_note' => 'Dokumen lengkap.', 'internal_note' => null],
                    ['from' => Application::STATUS_VERIFIED, 'to' => Application::STATUS_PROCESSING, 'by' => 'petugas', 'public_note' => 'Sedang dicetak.', 'internal_note' => null],
                    ['from' => Application::STATUS_PROCESSING, 'to' => Application::STATUS_READY, 'by' => 'petugas', 'public_note' => 'SKCK selesai dicetak. Silakan bawa bukti QR dan berkas fisik ke loket.', 'internal_note' => 'Siap diserahkan di loket 1'],
                ],
                'notification' => [
                    'target' => 'applicant',
                    'type' => 'status_changed',
                    'title' => 'Surat Siap Diambil',
                    'message' => 'Pengajuan SPS-2026-0005 telah selesai. Unduh bukti pengambilan PDF dan bawa ke loket Polres.',
                    'read' => false,
                ],
            ],
            [
                'registration_number' => 'SPS-2026-0006',
                'applicant' => $applicants['hendra'],
                'service_code' => 'sp2k',
                'status' => Application::STATUS_PICKED_UP,
                'submitted_at' => $now->copy()->subDays(8),
                'form_data' => [
                    'jenis_rombongan' => 'Rombongan Kegiatan Keagamaan / Kemasyarakatan',
                    'titik_kumpul' => 'Masjid Agung Baitus Shobur, Panaragan Jaya',
                    'titik_tujuan' => 'Lapangan Kecamatan Tulang Bawang Udik',
                    'rute_perjalanan' => 'Jl. Poros Panaragan Jaya -> Simpang PU -> Tiyuh Kagungan Ratu',
                    'jumlah_kendaraan' => '1 Mobil Patwal, 3 Bus, dan 12 Kendaraan Roda Empat',
                    'waktu_keberangkatan' => 'Minggu, 6 Desember 2026, Pukul 07.30 WIB',
                    'kontak_lapangan' => '085279303003',
                ],
                'history' => [
                    ['from' => Application::STATUS_DRAFT, 'to' => Application::STATUS_PENDING, 'by' => 'applicant', 'public_note' => null, 'internal_note' => null],
                    ['from' => Application::STATUS_PENDING, 'to' => Application::STATUS_VERIFIED, 'by' => 'petugas', 'public_note' => 'Surat permohonan dan data pengemudi valid.', 'internal_note' => null],
                    ['from' => Application::STATUS_VERIFIED, 'to' => Application::STATUS_PROCESSING, 'by' => 'petugas', 'public_note' => 'Jadwal pengawalan disusun Unit Turjawali.', 'internal_note' => null],
                    ['from' => Application::STATUS_PROCESSING, 'to' => Application::STATUS_READY, 'by' => 'petugas', 'public_note' => 'Surat tugas pengawalan siap diambil.', 'internal_note' => null],
                    ['from' => Application::STATUS_READY, 'to' => Application::STATUS_PICKED_UP, 'by' => 'petugas', 'public_note' => 'Berkas telah diserahkan kepada pemohon di loket.', 'internal_note' => 'e-KTP asli cocok'],
                ],
                'pickup' => [
                    'picked_up_at' => $now->copy()->subDays(6),
                    'verification_note' => 'Penanggung jawab hadir langsung membawa e-KTP asli dan surat permohonan basah.',
                ],
                'notification' => [
                    'target' => 'applicant',
                    'type' => 'pickup_completed',
                    'title' => 'Pengambilan Selesai',
                    'message' => 'Penyerahan surat untuk pengajuan SPS-2026-0006 telah dicatat oleh petugas loket.',
                    'read' => true,
                ],
            ],
            [
                'registration_number' => 'SPS-2026-0007',
                'applicant' => $applicants['budi'],
                'service_code' => 'sik',
                'status' => Application::STATUS_REJECTED,
                'submitted_at' => $now->copy()->subDays(10),
                'form_data' => [
                    'nama_kegiatan' => 'Konser Musik Malam Minggu',
                    'jadwal_kegiatan' => 'Sabtu, 5 Desember 2026, Pukul 21.00 - 01.00 WIB',
                    'lokasi_acara' => 'Jalan Umum Simpang Penumangan',
                    'estimasi_peserta' => 'Lebih dari 500 Orang (Skala Besar)',
                    'bentuk_hiburan' => 'Panggung Musik Terbuka',
                    'penanggung_jawab_kamtibmas' => 'Budi Santoso',
                ],
                'history' => [
                    ['from' => Application::STATUS_DRAFT, 'to' => Application::STATUS_PENDING, 'by' => 'applicant', 'public_note' => null, 'internal_note' => null],
                    ['from' => Application::STATUS_PENDING, 'to' => Application::STATUS_REJECTED, 'by' => 'petugas', 'public_note' => 'Pengajuan ditolak karena lokasi menggunakan badan jalan utama tanpa rekomendasi izin jalan dan melewati batas waktu hiburan malam.', 'internal_note' => 'Tidak memenuhi kajian lalu lintas'],
                ],
                'notification' => [
                    'target' => 'applicant',
                    'type' => 'status_changed',
                    'title' => 'Pengajuan Ditolak',
                    'message' => 'Pengajuan SPS-2026-0007 ditolak. Periksa catatan petugas untuk keterangan lengkap.',
                    'read' => true,
                ],
            ],
        ];

        $samplePdfContent = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n";

        foreach ($cases as $item) {
            /** @var Service|null $service */
            $service = $services->get($item['service_code']);
            if (! $service) {
                continue;
            }

            /** @var User $applicant */
            $applicant = $item['applicant'];

            $application = Application::where('registration_number', $item['registration_number'])->first();
            $isNew = $application === null;

            if ($isNew) {
                $application = Application::create([
                    'registration_number' => $item['registration_number'],
                    'user_id' => $applicant->id,
                    'service_id' => $service->id,
                    'status' => $item['status'],
                    'form_data' => $item['form_data'],
                    'submitted_at' => $item['submitted_at'],
                ]);
            }

            if (! $application->documents()->exists()) {
                $onlineReqs = $service->requirements->where('is_online_upload', true)->take(2);
                foreach ($onlineReqs as $req) {
                    $path = "applications/{$application->id}/documents/sample-req-{$req->id}.enc";
                    Storage::disk('private')->put($path, Crypt::encryptString($samplePdfContent));

                    ApplicationDocument::create([
                        'application_id' => $application->id,
                        'requirement_id' => $req->id,
                        'storage_path' => $path,
                        'original_filename' => str($req->label)->slug().'.pdf',
                        'mime_type' => 'application/pdf',
                        'file_size' => strlen($samplePdfContent),
                        'uploaded_at' => $item['submitted_at'],
                    ]);
                }
            }

            if (! $isNew) {
                continue;
            }

            foreach ($item['history'] as $step) {
                $actorId = $step['by'] === 'petugas' && $petugas ? $petugas->id : $applicant->id;
                ApplicationStatusHistory::create([
                    'application_id' => $application->id,
                    'from_status' => $step['from'],
                    'to_status' => $step['to'],
                    'actor_user_id' => $actorId,
                    'public_note' => $step['public_note'],
                    'internal_note' => $step['internal_note'],
                ]);
            }

            if (isset($item['pickup'])) {
                PickupRecord::create([
                    'application_id' => $application->id,
                    'handed_over_by' => $petugas?->id,
                    'picked_up_at' => $item['pickup']['picked_up_at'],
                    'verification_note' => $item['pickup']['verification_note'],
                ]);
            }

            $notifData = $item['notification'];
            $notifUserId = $notifData['target'] === 'petugas' && $petugas ? $petugas->id : $applicant->id;
            Notification::create([
                'user_id' => $notifUserId,
                'application_id' => $application->id,
                'type' => $notifData['type'],
                'title' => $notifData['title'],
                'message' => $notifData['message'],
                'read_at' => $notifData['read'] ? $now : null,
            ]);

            AuditLog::log(
                'application_seeded',
                'application',
                $application->id,
                $applicant->id,
                ['registration_number' => $application->registration_number, 'status' => $application->status],
            );
        }
    }
}
