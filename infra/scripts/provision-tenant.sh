#!/usr/bin/env bash
# Provisioning Klien Sewa LMS Terpisah per Lembaga (Isolated Installation + Database)
# Penggunaan: ./provision-tenant.sh <kode_lembaga> <domain_lembaga>
# Contoh: ./provision-tenant.sh sman1jakarta lms.sman1jakarta.sch.id

set -euo pipefail

TENANT_SLUG="${1:-}"
TENANT_DOMAIN="${2:-}"

if [[ -z "$TENANT_SLUG" || -z "$TENANT_DOMAIN" ]]; then
  echo "Usage: $0 <tenant_slug> <tenant_domain>"
  exit 1
fi

DB_NAME="moodle_${TENANT_SLUG}"
DB_USER="usr_${TENANT_SLUG}"
DB_PASS="$(openssl rand -hex 16 2>/dev/null || echo "TenantPass2026_${TENANT_SLUG}")"
TENANT_DIR="./tenants/${TENANT_SLUG}"

echo "=== [1/4] Membuat direktori terisolasi: ${TENANT_DIR} ==="
mkdir -p "${TENANT_DIR}/moodledata" "${TENANT_DIR}/backups"

echo "=== [2/4] Membuat database & role PostgreSQL 17 terpisah (${DB_NAME}) ==="
cat <<SQL > "${TENANT_DIR}/init-db.sql"
CREATE ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASS}';
CREATE DATABASE ${DB_NAME} OWNER ${DB_USER} ENCODING 'UTF8' LC_COLLATE 'C.UTF-8' LC_CTYPE 'C.UTF-8' TEMPLATE template0;
GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};
SQL

if docker ps --format '{{.Names}}' | grep -q '^lms-postgres-17$'; then
  docker exec -i lms-postgres-17 psql -U "${MOODLE_DB_USER:-moodle_admin}" < "${TENANT_DIR}/init-db.sql"
  echo "Database ${DB_NAME} berhasil dibuat di container lms-postgres-17."
else
  echo "Container lms-postgres-17 belum berjalan. SQL tersimpan di ${TENANT_DIR}/init-db.sql."
fi

echo "=== [3/4] Membuat file konfigurasi tenant (.env & nginx vhost) ==="
cat <<ENV > "${TENANT_DIR}/.env"
TENANT_SLUG=${TENANT_SLUG}
TENANT_DOMAIN=${TENANT_DOMAIN}
MOODLE_DB_NAME=${DB_NAME}
MOODLE_DB_USER=${DB_USER}
MOODLE_DB_PASSWORD=${DB_PASS}
LMS_VERSION=5.3.2
ENV

cat <<NGINX > "${TENANT_DIR}/nginx-vhost.conf"
server {
    listen 443 ssl http2;
    server_name ${TENANT_DOMAIN};

    ssl_certificate /etc/letsencrypt/live/${TENANT_DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${TENANT_DOMAIN}/privkey.pem;

    root /var/www/tenants/${TENANT_SLUG}/public;
    index index.php index.html;
    client_max_body_size 256M;

    location / {
        try_files \$uri \$uri/ /r.php?\$query_string;
    }

    location ~ [^/]\.php(/|\$) {
        fastcgi_split_path_info ^(.+\.php)(/.+)\$;
        fastcgi_pass unix:/run/php/php8.4-fpm.sock;
        include fastcgi_params;
        fastcgi_param PATH_INFO \$fastcgi_path_info;
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
    }
}
NGINX

echo "=== [4/4] Selesai! Ringkasan Tenant ==="
echo "- Slug       : ${TENANT_SLUG}"
echo "- Domain     : https://${TENANT_DOMAIN}"
echo "- Database   : ${DB_NAME} (Terpisah)"
echo "- Backup Dir : ${TENANT_DIR}/backups"
echo "- Catatan    : Wajib aktifkan HTTPS (Certbot), firewall UFW, dan 2FA akun admin."
