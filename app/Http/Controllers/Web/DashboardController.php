<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Services\Admin\ReportService;
use App\Services\Notification\NotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function masyarakat(Request $request, NotificationService $notificationService): Response
    {
        $user = $request->user();

        $statusCounts = Application::where('user_id', $user->id)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $recentApplications = Application::where('user_id', $user->id)
            ->with('service:id,name,code')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return Inertia::render('dashboard/masyarakat', [
            'statusCounts' => $statusCounts,
            'recentApplications' => $recentApplications,
            'unreadNotifications' => $notificationService->unreadCount($user),
        ]);
    }

    public function staff(Request $request): Response
    {
        $statusCounts = Application::where('status', '!=', Application::STATUS_DRAFT)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return Inertia::render('dashboard/staff', [
            'statusCounts' => $statusCounts,
        ]);
    }

    public function admin(ReportService $reportService): Response
    {
        $stats = $reportService->getStatistics();

        return Inertia::render('dashboard/admin', [
            'stats' => $stats,
        ]);
    }
}
