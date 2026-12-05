#!/usr/bin/env bash
# Provisioning Klien Sewa LMS Terisolasi per Lembaga (Prototype Compose Stack Terpisah)
# Setiap lembaga mendapat:
#   - Compose project terpisah (educore_<slug>)
#   - Container PostgreSQL 17, PHP-FPM, Nginx, dan Cron terpisah
#   - Volume Moodle Core (moodle_html) & Moodledata (moodle_data) terpisah
#   - File .env (chmod 600) dengan password acak kuat (tidak ditulis ke file SQL)
#
# Penggunaan:
#   ./provision-tenant.sh create <tenant_slug> <tenant_domain>
#   ./provision-tenant.sh disable <tenant_slug>
#   ./provision-tenant.sh remove <tenant_slug> --confirm

set -euo pipefail

ACTION="${1:-}"
TENANT_SLUG="${2:-}"
TENANT_DOMAIN="${3:-}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
TENANTS_ROOT="${INFRA_DIR}/tenants"

validate_slug() {
  local s="$1"
  if [[ ! "$s" =~ ^[a-z][a-z0-9]{2,20}$ ]]; then
    echo "[ERROR] tenant_slug tidak valid. Gunakan huruf kecil & angka (3-21 karakter, diawali huruf), misal: sman1jakarta" >&2
    exit 1
  fi
}

validate_domain() {
  local d="$1"
  if [[ ! "$d" =~ ^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$ ]]; then
    echo "[ERROR] tenant_domain tidak valid (contoh: lms.sman1jakarta.sch.id)" >&2
    exit 1
  fi
}

gen_secret() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex 20
  else
    head -c 20 /dev/urandom | od -An -tx1 | tr -d ' \n'
  fi
}

case "${ACTION}" in
  create)
    validate_slug "${TENANT_SLUG}"
    validate_domain "${TENANT_DOMAIN}"

    TENANT_DIR="${TENANTS_ROOT}/${TENANT_SLUG}"
    if [ -d "${TENANT_DIR}" ]; then
      echo "[ERROR] Tenant '${TENANT_SLUG}' sudah ada di ${TENANT_DIR}. Batalkan agar tidak terjadi duplikasi." >&2
      exit 1
    fi

    CREATED_DIR="false"
    rollback_create() {
      if [ "${CREATED_DIR}" = "true" ] && [ -d "${TENANT_DIR}" ]; then
        echo "[ROLLBACK] Menghapus direktori parsial ${TENANT_DIR}..." >&2
        rm -rf "${TENANT_DIR}"
      fi
    }
    trap rollback_create ERR

    umask 077
    mkdir -p "${TENANT_DIR}/backups" "${TENANT_DIR}/certs"
    CREATED_DIR="true"

    DB_NAME="moodle_${TENANT_SLUG}"
    DB_USER="usr_${TENANT_SLUG}"
    DB_PASS="$(gen_secret)"
    ADMIN_PASS="$(gen_secret)"

    cat <<ENV > "${TENANT_DIR}/.env"
COMPOSE_PROJECT_NAME=educore_${TENANT_SLUG}
TENANT_SLUG=${TENANT_SLUG}
TENANT_DOMAIN=${TENANT_DOMAIN}
MOODLE_DB_NAME=${DB_NAME}
MOODLE_DB_USER=${DB_USER}
MOODLE_DB_PASSWORD=${DB_PASS}
MOODLE_WWWROOT=https://${TENANT_DOMAIN}
MOODLE_ADMIN_USER=admin_${TENANT_SLUG}
MOODLE_ADMIN_PASS=${ADMIN_PASS}
LMS_VERSION=5.3.2
ENV
    chmod 600 "${TENANT_DIR}/.env"

    cat <<NGINX > "${TENANT_DIR}/nginx-vhost.conf"
server {
    listen 80;
    server_name ${TENANT_DOMAIN};
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 301 https://\$host\$request_uri; }
}

server {
    listen 443 ssl;
    http2 on;
    server_name ${TENANT_DOMAIN};

    ssl_certificate /etc/nginx/certs/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/html/public;
    index index.php index.html;
    client_max_body_size 256M;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location / {
        try_files \$uri \$uri/ /r.php?\$query_string;
    }

    location ~ [^/]\.php(/|\$) {
        fastcgi_split_path_info ^(.+\.php)(/.+)\$;
        fastcgi_pass php-fpm:9000;
        include fastcgi_params;
        fastcgi_param HTTPS on;
        fastcgi_param SERVER_PORT 443;
        fastcgi_param PATH_INFO \$fastcgi_path_info;
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
    }

    location ~ /\.(?!well-known).* { deny all; }
    location /dataroot/ { internal; alias /var/www/moodledata/; }
}
NGINX

    cat <<COMPOSE > "${TENANT_DIR}/docker-compose.yml"
services:
  postgres:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: \${MOODLE_DB_NAME}
      POSTGRES_USER: \${MOODLE_DB_USER}
      POSTGRES_PASSWORD: \${MOODLE_DB_PASSWORD}
    volumes:
      - tenant_pgdata:/var/lib/postgresql/data
      - ./backups:/backups
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${MOODLE_DB_USER} -d \${MOODLE_DB_NAME}"]
      interval: 10s
      timeout: 5s
      retries: 5

  php-fpm:
    build:
      context: ../../
      dockerfile: Dockerfile.php
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - tenant_moodle_html:/var/www/html
      - tenant_moodle_data:/var/www/moodledata
      - ../../moodle-src:/mnt/moodle-src:ro
      - ../../php.ini:/usr/local/etc/php/conf.d/99-moodle53.ini:ro
      - ../../scripts/init-moodle.sh:/usr/local/bin/init-moodle.sh:ro
    environment:
      MOODLE_DOCKER_DBTYPE: pgsql
      MOODLE_DOCKER_DBHOST: postgres
      MOODLE_DOCKER_DBNAME: \${MOODLE_DB_NAME}
      MOODLE_DOCKER_DBUSER: \${MOODLE_DB_USER}
      MOODLE_DOCKER_DBPASS: \${MOODLE_DB_PASSWORD}
      MOODLE_WWWROOT: \${MOODLE_WWWROOT}
      MOODLE_ADMIN_USER: \${MOODLE_ADMIN_USER}
      MOODLE_ADMIN_PASS: \${MOODLE_ADMIN_PASS}

  nginx:
    image: nginx:1.27-alpine
    restart: unless-stopped
    depends_on:
      - php-fpm
    volumes:
      - tenant_moodle_html:/var/www/html:ro
      - ./nginx-vhost.conf:/etc/nginx/conf.d/default.conf:ro
      - ./certs:/etc/nginx/certs:ro

  cron:
    build:
      context: ../../
      dockerfile: Dockerfile.php
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - tenant_moodle_html:/var/www/html
      - tenant_moodle_data:/var/www/moodledata
      - ../../php.ini:/usr/local/etc/php/conf.d/99-moodle53.ini:ro
    entrypoint: ["/bin/sh", "-c"]
    command:
      - |
        while true; do
          if [ -f /var/www/html/admin/cli/cron.php ] && [ -f /var/www/html/config.php ]; then
            php /var/www/html/admin/cli/cron.php || true
          fi
          sleep 60
        done

volumes:
  tenant_pgdata:
  tenant_moodle_html:
  tenant_moodle_data:
COMPOSE

    trap - ERR
    echo "=== Tenant Terisolasi Siap Dijalankan (Prototype) ==="
    echo "- Direktori   : ${TENANT_DIR}"
    echo "- Compose     : educore_${TENANT_SLUG}"
    echo "- Domain      : https://${TENANT_DOMAIN}"
    echo "- Database    : ${DB_NAME} (container PostgreSQL terpisah)"
    echo "- Moodledata  : volume tenant_moodle_data terpisah"
    echo "- Langkah lanjut: pasang sertifikat TLS di ${TENANT_DIR}/certs/ lalu jalankan:"
    echo "    cd ${TENANT_DIR} && docker compose up -d --build && docker compose exec php-fpm bash /usr/local/bin/init-moodle.sh"
    ;;

  disable)
    validate_slug "${TENANT_SLUG}"
    TENANT_DIR="${TENANTS_ROOT}/${TENANT_SLUG}"
    if [ ! -f "${TENANT_DIR}/docker-compose.yml" ]; then
      echo "[ERROR] Tenant '${TENANT_SLUG}' tidak ditemukan." >&2
      exit 1
    fi
    (cd "${TENANT_DIR}" && docker compose stop)
    echo "[OK] Tenant '${TENANT_SLUG}' dinonaktifkan (data tetap aman)."
    ;;

  remove)
    validate_slug "${TENANT_SLUG}"
    if [ "${TENANT_DOMAIN}" != "--confirm" ]; then
      echo "[ERROR] Tambahkan --confirm untuk menghapus tenant secara permanen." >&2
      exit 1
    fi
    TENANT_DIR="${TENANTS_ROOT}/${TENANT_SLUG}"
    if [ ! -d "${TENANT_DIR}" ]; then
      echo "[ERROR] Tenant '${TENANT_SLUG}' tidak ditemukan." >&2
      exit 1
    fi
    (cd "${TENANT_DIR}" && docker compose down -v) || true
    rm -rf "${TENANT_DIR}"
    echo "[OK] Tenant '${TENANT_SLUG}' dihapus."
    ;;

  *)
    echo "Usage:"
    echo "  $0 create <tenant_slug> <tenant_domain>"
    echo "  $0 disable <tenant_slug>"
    echo "  $0 remove <tenant_slug> --confirm"
    exit 1
    ;;
esac
