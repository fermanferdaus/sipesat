<?php

use App\Exceptions\ApiException;
use App\Http\Middleware\EnsurePortalChannel;
use App\Http\Middleware\EnsureProfileComplete;
use App\Http\Middleware\ForceJsonResponse;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RoleMiddleware;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->api(prepend: [
            ForceJsonResponse::class,
        ]);

        $middleware->alias([
            'role' => RoleMiddleware::class,
            'profile.complete' => EnsureProfileComplete::class,
            'portal' => EnsurePortalChannel::class,
        ]);

        $middleware->prependToPriorityList(AuthenticatesRequests::class, EnsurePortalChannel::class);

        $middleware->redirectGuestsTo(
            fn (): string => route('login', absolute: false),
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $envelope = fn (string $message, int $status, mixed $errors = null): Response => response()->json([
            'success' => false,
            'message' => $message,
            'data' => null,
            'errors' => $errors,
        ], $status);

        $exceptions->renderable(function (ApiException $e, Request $request) use ($envelope): Response {
            if ($request->is('api/*') || $request->expectsJson()) {
                return $envelope($e->getMessage(), $e->getStatusCode());
            }

            if (in_array($e->getStatusCode(), [401, 403, 404], true)) {
                abort($e->getStatusCode(), $e->getMessage());
            }

            return back()->with('flash', [
                'type' => 'error',
                'message' => $e->getMessage(),
            ]);
        });

        $exceptions->renderable(function (ValidationException $e, Request $request) use ($envelope): ?Response {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            return $envelope(
                'Validation failed. Please check the errors field for details.',
                422,
                $e->errors(),
            );
        });

        $exceptions->renderable(function (AuthenticationException $e, Request $request) use ($envelope): ?Response {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            return $envelope(
                'Authentication required. Please sign in or provide a valid authorization token.',
                401,
            );
        });

        $exceptions->renderable(function (ModelNotFoundException $e, Request $request) use ($envelope): ?Response {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }

            return $envelope(
                'The requested resource was not found.',
                404,
            );
        });
    })->create();
