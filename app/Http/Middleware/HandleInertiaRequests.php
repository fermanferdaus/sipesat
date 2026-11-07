<?php

namespace App\Http\Middleware;

use App\Models\Notification;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role->code,
                    'has_complete_profile' => $user->hasCompleteProfile(),
                    'profile_photo' => (bool) $user->profile_photo_path,
                    'avatar' => $user->profile_photo_path
                        ? '/storage/'.$user->profile_photo_path
                        : 'https://ui-avatars.com/api/?name='.urlencode($user->name ?: 'User').'&background=1d4ed8&color=ffffff&bold=true',
                ] : null,
            ],
            'flash' => $request->session()->get('flash'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'unreadNotifications' => $user
                ? Notification::where('user_id', $user->id)->whereNull('read_at')->count()
                : 0,
        ];
    }
}
