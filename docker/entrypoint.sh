#!/bin/sh
set -e

cd /var/www/html

mkdir -p \
    storage/app/private \
    storage/app/public/profile-photos \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/testing \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

if [ -L public/storage ] || [ ! -e public/storage ]; then
    php artisan storage:link --force || true
fi

php artisan config:clear --no-interaction

echo "Running database migrations..."
php artisan migrate --force --no-interaction

ROLE_COUNT=$(php -r "require 'vendor/autoload.php'; \$app = require 'bootstrap/app.php'; \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo App\Models\Role::count();" 2>/dev/null || echo "0")
if [ "$ROLE_COUNT" = "0" ]; then
    echo "Empty database detected. Running initial seeders..."
    php artisan db:seed --class=RoleSeeder --force --no-interaction
    php artisan db:seed --class=ServiceSeeder --force --no-interaction
    php artisan db:seed --class=SiteSettingSeeder --force --no-interaction

    if [ -n "${ADMIN_SEED_EMAIL:-}" ] && [ -n "${ADMIN_SEED_PASSWORD:-}" ]; then
        echo "Seeding initial administrator account..."
        php -r "
            require 'vendor/autoload.php';
            \$app = require 'bootstrap/app.php';
            \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
            \$role = App\Models\Role::where('code', App\Models\Role::ADMIN)->firstOrFail();
            App\Models\User::firstOrCreate(
                ['email' => getenv('ADMIN_SEED_EMAIL')],
                [
                    'name' => getenv('ADMIN_SEED_NAME') ?: 'Administrator',
                    'password' => Illuminate\Support\Facades\Hash::make(getenv('ADMIN_SEED_PASSWORD')),
                    'role_id' => \$role->id,
                    'account_status' => 'active',
                    'email_verified_at' => now(),
                ]
            );
        "
    fi
fi

echo "Caching Laravel config, routes, and views..."
php artisan optimize --no-interaction

chown -R www-data:www-data storage bootstrap/cache

exec "$@"
