<?php

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
    Storage::fake('public');
});

test('all authenticated roles can upload and remove a profile photo', function (string $roleCode) {
    $user = User::factory()->create([
        'role_id' => Role::where('code', $roleCode)->value('id'),
    ]);

    $this->actingAs($user)
        ->from('/profil')
        ->post('/profil/foto', ['photo' => UploadedFile::fake()->image('avatar.png')])
        ->assertRedirect('/profil');

    $user->refresh();
    $oldPath = $user->profile_photo_path;
    Storage::disk('public')->assertExists($oldPath);

    $this->actingAs($user)
        ->from('/profil')
        ->post('/profil/foto', ['photo' => UploadedFile::fake()->image('replacement.png')])
        ->assertRedirect('/profil');

    $user->refresh();
    expect($user->profile_photo_path)->not->toBe($oldPath);
    Storage::disk('public')->assertMissing($oldPath);
    Storage::disk('public')->assertExists($user->profile_photo_path);

    $this->from('/profil')->delete('/profil/foto')->assertRedirect('/profil');

    $user->refresh();
    expect($user->profile_photo_path)->toBeNull();
    Storage::disk('public')->assertDirectoryEmpty('profile-photos');
})->with(['admin', 'petugas', 'masyarakat']);

test('profile photo upload rejects non-image files', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from('/profil')
        ->post('/profil/foto', ['photo' => UploadedFile::fake()->create('document.pdf', 10)])
        ->assertRedirect('/profil')
        ->assertSessionHasErrors('photo');
});
