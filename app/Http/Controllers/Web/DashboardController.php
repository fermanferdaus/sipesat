<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Services\Admin\ReportService;
use App\Services\Notification\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly ReportService $reportService,
        private readonly NotificationService $notificationService,
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        if ($user->isPetugas()) {
            return redirect()->route('staff.dashboard');
        }

        return $this->masyarakat($request);
    }

    public function masyarakat(Request $request): Response
    {
        $user = $request->user();
        $dashboardData = $this->reportService->getMasyarakatDashboardData($user);

        return Inertia::render('dashboard/masyarakat', [
            'statusCounts' => $dashboardData['statusCounts'],
            'recentApplications' => $dashboardData['recentApplications'],
            'unreadNotifications' => $this->notificationService->unreadCount($user),
        ]);
    }

    public function staff(): Response
    {
        return Inertia::render('dashboard/staff', [
            'statusCounts' => $this->reportService->getStaffStatusCounts(),
        ]);
    }

    public function admin(): Response
    {
        return Inertia::render('dashboard/admin', [
            'stats' => $this->reportService->getStatistics(),
        ]);
    }
}
