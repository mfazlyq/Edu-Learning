#!/usr/bin/env bash
set -euo pipefail

if [ ! -f /var/www/html/public/index.php ]; then
  echo "=== [0/3] Menyalin source Moodle 5.3 LTS ke volume Linux (/var/www/html) ==="
  cp -a /mnt/moodle-src/. /var/www/html/
fi

cd /var/www/html

if [ ! -f /var/www/html/vendor/autoload.php ]; then
  echo "=== [1/3] Menginstal dependensi Composer Moodle 5.3 LTS ==="
  COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --classmap-authoritative --no-interaction
fi

mkdir -p /var/www/moodledata
chown -R www-data:www-data /var/www/moodledata

if [ ! -f /var/www/html/config.php ]; then
  echo "=== [2/3] Menjalankan instalasi CLI Moodle 5.3 LTS ke PostgreSQL 17 ==="
  php /var/www/html/admin/cli/install.php \
    --lang=en \
    --wwwroot="${MOODLE_WWWROOT:-http://localhost:8080}" \
    --dataroot=/var/www/moodledata \
    --dbtype=pgsql \
    --dbhost="${MOODLE_DOCKER_DBHOST:-postgres}" \
    --dbname="${MOODLE_DOCKER_DBNAME:-moodle_core}" \
    --dbuser="${MOODLE_DOCKER_DBUSER:-moodle_admin}" \
    --dbpass="${MOODLE_DOCKER_DBPASS:-ChangeMeStrongPassword2026!}" \
    --fullname="EduCore LMS" \
    --shortname="EduCore" \
    --adminuser=admin \
    --adminpass="${MOODLE_ADMIN_PASS:-AdminMoodle2026!}" \
    --adminemail="admin@educore.id" \
    --non-interactive \
    --agree-license

  chown www-data:www-data /var/www/html/config.php || true
fi

echo "=== [3/3] Moodle 5.3 LTS siap di ${MOODLE_WWWROOT:-http://localhost:8080} ==="
