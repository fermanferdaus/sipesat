<?php

use App\Http\Controllers\Web\Admin\PaymentReportController;
use App\Http\Controllers\Web\Admin\ReportController;
use App\Http\Controllers\Web\Admin\RequirementController;
use App\Http\Controllers\Web\Admin\ServiceController;
use App\Http\Controllers\Web\Admin\SettingController;
use App\Http\Controllers\Web\Admin\UserController;
use App\Http\Controllers\Web\ApplicationController;
use App\Http\Controllers\Web\Auth\GoogleAuthController;
use App\Http\Controllers\Web\Auth\LoginController;
use App\Http\Controllers\Web\DashboardController;
use App\Http\Controllers\Web\DocumentController;
use App\Http\Controllers\Web\LandingController;
use App\Http\Controllers\Web\NotificationController;
use App\Http\Controllers\Web\PaymentController;
use App\Http\Controllers\Web\ProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/', [LandingController::class, 'index'])->name('home');
Route::get('/layanan', [LandingController::class, 'services'])->name('public.services');
Route::get('/layanan/{service:code}', [LandingController::class, 'serviceDetail'])->name('public.service.detail');

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'show'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->middleware('portal:internal');

    Route::middleware('portal:public')->group(function () {
        Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google');
        Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
    });
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [LoginController::class, 'destroy'])->name('logout');

    Route::get('/profil', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profil', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profil/password', [ProfileController::class, 'updatePassword'])->name('profile.password.update');
    Route::post('/profil/foto', [ProfileController::class, 'updatePhoto'])->name('profile.photo.update');
    Route::delete('/profil/foto', [ProfileController::class, 'deletePhoto'])->name('profile.photo.delete');

    Route::get('/dashboard', [DashboardController::class, 'index'])->middleware('role:masyarakat,petugas,admin')->name('dashboard');
    Route::get('/pengajuan/scan/{registrationNumber?}', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'scan'])->name('applications.public-scan');

    Route::middleware(['portal:public', 'role:masyarakat'])->group(function () {
        Route::get('/pengajuan', [ApplicationController::class, 'index'])->name('applications.index');
        Route::get('/pengajuan/buat', [ApplicationController::class, 'selectService'])->name('applications.select-service');
        Route::get('/pengajuan/{application}', [ApplicationController::class, 'show'])->name('applications.show')->whereNumber('application');
        Route::get('/pengajuan/{application}/dokumen-siap', [ApplicationController::class, 'serveReadyDocument'])->name('applications.ready-document')->whereNumber('application');
        Route::post('/pengajuan/{application}/batalkan', [ApplicationController::class, 'cancel'])->name('applications.cancel')->whereNumber('application');

        Route::middleware('profile.complete')->group(function () {
            Route::get('/pengajuan/buat/{service:code}', [ApplicationController::class, 'create'])->name('applications.create');
            Route::post('/pengajuan', [ApplicationController::class, 'store'])->name('applications.store');
            Route::post('/pengajuan/{application}/dokumen', [ApplicationController::class, 'uploadDocument'])->name('applications.upload')->whereNumber('application');
            Route::post('/pengajuan/{application}/kirim-ulang', [ApplicationController::class, 'resubmit'])->name('applications.resubmit')->whereNumber('application');
            Route::get('/pengajuan/{application}/pembayaran', [PaymentController::class, 'show'])->name('applications.payment')->whereNumber('application');
            Route::post('/pengajuan/{application}/bayar', [PaymentController::class, 'pay'])->name('applications.pay')->whereNumber('application');
            Route::post('/pengajuan/{application}/cek-pembayaran', [PaymentController::class, 'sync'])->name('applications.sync-payment')->whereNumber('application');
        });
    });
});

Route::middleware(['portal:internal'])->group(function () {
    Route::middleware(['auth', 'role:petugas,admin'])->prefix('petugas')->name('staff.')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'staff'])->name('dashboard');
        Route::get('/pengajuan', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'index'])->name('applications.index');
        Route::get('/pengambilan', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'pickups'])->name('pickups.index');
        Route::get('/pengajuan/scan/{registrationNumber?}', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'scan'])->name('applications.scan');
        Route::get('/pengajuan/{application}', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'show'])->name('applications.show');
        Route::get('/pengajuan/{application}/dokumen-siap', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'serveReadyDocument'])->name('applications.ready-document');
        Route::get('/pengajuan/{application}/bukti-penyerahan', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'serveHandoverProof'])->name('applications.handover-proof');
        Route::post('/pengajuan/{application}/verifikasi', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'verify'])->name('applications.verify');
        Route::post('/pengajuan/{application}/perbaikan', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'requestCorrection'])->name('applications.request-correction');
        Route::post('/pengajuan/{application}/tolak', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'reject'])->name('applications.reject');
        Route::post('/pengajuan/{application}/proses', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'startProcessing'])->name('applications.start-processing');
        Route::post('/pengajuan/{application}/siap-ambil', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'readyForPickup'])->name('applications.ready-for-pickup');
        Route::post('/pengajuan/{application}/serahkan', [App\Http\Controllers\Web\Staff\ApplicationController::class, 'recordPickup'])->name('applications.record-pickup');
        Route::get('/laporan', [ReportController::class, 'index'])->name('reports.index');
        Route::get('/pembayaran', [PaymentReportController::class, 'index'])->name('payments.index');
        Route::post('/pembayaran/{payment}/cek-status', [PaymentReportController::class, 'sync'])->name('payments.sync')->whereNumber('payment');
    });

    Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'admin'])->name('dashboard');
        Route::resource('/pengguna', UserController::class)->names('users')->only(['index', 'create', 'store', 'edit', 'update', 'destroy']);
        Route::resource('/layanan', ServiceController::class)->names('services')->parameters(['layanan' => 'service']);
        Route::get('/layanan/{service}/persyaratan', [RequirementController::class, 'index'])->name('requirements.index');
        Route::get('/layanan/{service}/persyaratan/create', [RequirementController::class, 'create'])->name('requirements.create');
        Route::post('/layanan/{service}/persyaratan', [RequirementController::class, 'store'])->name('requirements.store');
        Route::get('/persyaratan/{requirement}/edit', [RequirementController::class, 'edit'])->name('requirements.edit');
        Route::put('/persyaratan/{requirement}', [RequirementController::class, 'update'])->name('requirements.update');
        Route::delete('/persyaratan/{requirement}', [RequirementController::class, 'destroy'])->name('requirements.destroy');
        Route::get('/layanan/{service}/form-fields/create', [RequirementController::class, 'createFormField'])->name('form-fields.create');
        Route::post('/layanan/{service}/form-fields', [RequirementController::class, 'storeFormField'])->name('form-fields.store');
        Route::get('/form-fields/{formField}/edit', [RequirementController::class, 'editFormField'])->name('form-fields.edit');
        Route::put('/form-fields/{formField}', [RequirementController::class, 'updateFormField'])->name('form-fields.update');
        Route::delete('/form-fields/{formField}', [RequirementController::class, 'destroyFormField'])->name('form-fields.destroy');
        Route::get('/laporan', [ReportController::class, 'index'])->name('reports.index');
        Route::get('/pembayaran', [PaymentReportController::class, 'index'])->name('payments.index');
        Route::post('/pembayaran/{payment}/cek-status', [PaymentReportController::class, 'sync'])->name('payments.sync')->whereNumber('payment');
        Route::get('/pengaturan', [SettingController::class, 'index'])->name('settings.index');
        Route::put('/pengaturan', [SettingController::class, 'update'])->name('settings.update');
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/dokumen/{document}', [DocumentController::class, 'show'])->name('documents.show');
    Route::get('/notifikasi', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifikasi/{notification}/baca', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifikasi/baca-semua', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
});
