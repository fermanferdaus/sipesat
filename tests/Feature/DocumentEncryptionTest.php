<?php

use App\Models\Application;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Services\Application\DocumentService;
use Database\Seeders\RoleSeeder;
use Database\Seeders\ServiceSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed([RoleSeeder::class, ServiceSeeder::class]);
    Storage::fake('private');

    $role = Role::where('code', 'masyarakat')->firstOrFail();
    $this->citizen = User::create([
        'role_id' => $role->id,
        'name' => 'Warga Uji',
        'email' => 'dokumen@sipesat.test',
        'is_active' => true,
    ]);
    $this->application = Application::create([
        'registration_number' => 'SKCK-TEST-DOC',
        'user_id' => $this->citizen->id,
        'service_id' => Service::firstOrFail()->id,
        'status' => Application::STATUS_PENDING,
        'form_data' => [],
    ]);
});

test('uploaded document is renamed and encrypted at rest', function () {
    $file = UploadedFile::fake()->create('rahasia-warga.pdf', 100, 'application/pdf');

    $document = app(DocumentService::class)->upload($this->application, $file, null, $this->citizen);

    expect($document->original_filename)->toBe('rahasia-warga.pdf')
        ->and($document->storage_path)->not->toContain('rahasia-warga')
        ->and($document->storage_path)->toEndWith('.enc');

    $raw = Storage::disk('private')->get($document->storage_path);
    $this->assertStringNotContainsStringIgnoringCase('%PDF', $raw);

    $decrypted = app(DocumentService::class)->getFileContent($document);
    expect($decrypted)->toBe($file->getContent());
});

test('encrypted document downloads with original filename', function () {
    $file = UploadedFile::fake()->create('bukti-saya.png', 50, 'image/png');

    $document = app(DocumentService::class)->upload($this->application, $file, null, $this->citizen);

    $response = $this->actingAs($this->citizen)
        ->get("/dokumen/{$document->id}")
        ->assertOk();

    $response->assertHeader('content-type', 'image/png');
});

test('re-uploading document for same requirement replaces previous file', function () {
    $requirement = $this->application->service->requirements()->firstOrFail();
    $firstFile = UploadedFile::fake()->create('lama.pdf', 50, 'application/pdf');
    $secondFile = UploadedFile::fake()->create('baru.pdf', 60, 'application/pdf');

    $firstDoc = app(DocumentService::class)->upload($this->application, $firstFile, $requirement->id, $this->citizen);
    $secondDoc = app(DocumentService::class)->upload($this->application, $secondFile, $requirement->id, $this->citizen);

    expect($this->application->documents()->where('requirement_id', $requirement->id)->count())->toBe(1)
        ->and(Storage::disk('private')->exists($firstDoc->storage_path))->toBeFalse()
        ->and(Storage::disk('private')->exists($secondDoc->storage_path))->toBeTrue();
});
