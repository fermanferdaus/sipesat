<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $logs = AuditLog::with('actor:id,name')
            ->orderByDesc('created_at')
            ->when($request->query('action'), fn ($q, $action) => $q->where('action', $action))
            ->paginate(30);

        return Inertia::render('admin/audit-logs/index', [
            'logs' => $logs,
            'filters' => ['action' => $request->query('action')],
        ]);
    }
}
