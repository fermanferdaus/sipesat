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

echo "Bootstrapping initial database data..."
php artisan app:bootstrap-data --no-interaction

echo "Caching Laravel config, routes, and views..."
php artisan optimize --no-interaction

chown -R www-data:www-data storage bootstrap/cache

exec "$@"
