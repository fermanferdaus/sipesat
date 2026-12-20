<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Services\Admin\PaymentReportService;
use App\Services\Admin\ReportService;
use App\Services\Notification\NotificationService;
use App\Support\PortalContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly ReportService $reportService,
        private readonly PaymentReportService $paymentReportService,
        private readonly NotificationService $notificationService,
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return PortalContext::isInternal($request)
                ? redirect()->route('admin.dashboard')
                : redirect()->away(PortalContext::internalUrl($request, '/admin/dashboard'));
        }

        if ($user->isPetugas()) {
            return PortalContext::isInternal($request)
                ? redirect()->route('staff.dashboard')
                : redirect()->away(PortalContext::internalUrl($request, '/petugas/dashboard'));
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
        $monthStart = now()->startOfMonth();
        $monthEnd = now()->endOfMonth();

        return Inertia::render('dashboard/staff', [
            'statusCounts' => $this->reportService->getStaffStatusCounts(),
            'paymentSummary' => $this->paymentReportService->getSummary($monthStart, $monthEnd),
            'dailyTrend' => $this->reportService->getDailyApplicationTrend(7),
            'recentApplications' => $this->reportService->getRecentApplicationsForStaff(5),
        ]);
    }

    public function admin(): Response
    {
        $monthStart = now()->startOfMonth();
        $monthEnd = now()->endOfMonth();

        return Inertia::render('dashboard/admin', [
            'stats' => $this->reportService->getDashboardStatistics(),
            'paymentSummary' => $this->paymentReportService->getSummary($monthStart, $monthEnd),
            'dailyTrend' => $this->reportService->getDailyApplicationTrend(7),
            'recentApplications' => $this->reportService->getRecentApplicationsForStaff(5),
        ]);
    }
}
