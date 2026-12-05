#!/usr/bin/env bash
# Backup Harian Konsisten (Moodle DB + Portal DB + Docker Volume Moodledata + Config Non-Secret)
# Jadwal cron host (02:00 WIB):
# 0 2 * * * /opt/educore/infra/scripts/backup-daily.sh >> /var/log/educore-backup.log 2>&1

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
if [ -f "${INFRA_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${INFRA_DIR}/.env"
  set +a
fi

TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_ROOT="${BACKUP_ROOT:-${INFRA_DIR}/backups}"
DAILY_DIR="${BACKUP_ROOT}/daily_${TIMESTAMP}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
PG_CONTAINER="${PG_CONTAINER:-lms-postgres-17}"
PHP_CONTAINER="${PHP_CONTAINER:-lms-php84-fpm}"
MOODLE_DB_NAME="${MOODLE_DB_NAME:-moodle_core}"
MOODLE_DB_USER="${MOODLE_DB_USER:-moodle_admin}"
PORTAL_DB_NAME="${PORTAL_DB_NAME:-educore_portal}"
MOODLE_DATA_VOLUME="${MOODLE_DATA_VOLUME:-infra_moodle_data}"
USE_MAINTENANCE_MODE="${USE_MAINTENANCE_MODE:-true}"

umask 077
mkdir -p "${DAILY_DIR}"
chmod 700 "${BACKUP_ROOT}" "${DAILY_DIR}"

MAINTENANCE_ENABLED="false"
cleanup() {
  if [ "${MAINTENANCE_ENABLED}" = "true" ]; then
    docker exec "${PHP_CONTAINER}" php /var/www/html/admin/cli/maintenance.php --disable >/dev/null 2>&1 || true
    echo "[$(date -Iseconds)] [OK] Moodle maintenance mode dinonaktifkan."
  fi
}
trap cleanup EXIT

echo "[$(date -Iseconds)] Memulai backup harian EduCore -> ${DAILY_DIR}"

# 1. Aktifkan Moodle maintenance mode sementara agar DB & Moodledata konsisten
if [ "${USE_MAINTENANCE_MODE}" = "true" ] && docker ps --format '{{.Names}}' | grep -q "^${PHP_CONTAINER}$"; then
  if docker exec "${PHP_CONTAINER}" test -f /var/www/html/config.php; then
    docker exec "${PHP_CONTAINER}" php /var/www/html/admin/cli/maintenance.php --enable >/dev/null
    MAINTENANCE_ENABLED="true"
    echo "[$(date -Iseconds)] [OK] Moodle maintenance mode aktif selama snapshot."
  fi
fi

# 2. Backup Database Moodle & Database Portal secara terpisah
if docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
  docker exec "${PG_CONTAINER}" pg_dump -U "${MOODLE_DB_USER}" --no-owner --no-acl "${MOODLE_DB_NAME}" | gzip > "${DAILY_DIR}/moodle_db.sql.gz"
  chmod 600 "${DAILY_DIR}/moodle_db.sql.gz"
  echo "[$(date -Iseconds)] [OK] Database Moodle (${MOODLE_DB_NAME}) ter-backup."

  if docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${PORTAL_DB_NAME}'" | grep -q 1; then
    docker exec "${PG_CONTAINER}" pg_dump -U "${MOODLE_DB_USER}" --no-owner --no-acl "${PORTAL_DB_NAME}" | gzip > "${DAILY_DIR}/portal_db.sql.gz"
    chmod 600 "${DAILY_DIR}/portal_db.sql.gz"
    echo "[$(date -Iseconds)] [OK] Database Portal (${PORTAL_DB_NAME}) ter-backup."
  else
    echo "[$(date -Iseconds)] [INFO] Database Portal ${PORTAL_DB_NAME} tidak ditemukan di ${PG_CONTAINER}."
  fi
else
  echo "[$(date -Iseconds)] [ERROR] Container PostgreSQL ${PG_CONTAINER} tidak aktif." >&2
  exit 1
fi

# 3. Backup Moodledata dari Docker named volume (bukan ./moodledata kosong)
if docker volume inspect "${MOODLE_DATA_VOLUME}" >/dev/null 2>&1; then
  ABS_DAILY_DIR="$(cd "${DAILY_DIR}" && pwd)"
  docker run --rm \
    -v "${MOODLE_DATA_VOLUME}:/source:ro" \
    -v "${ABS_DAILY_DIR}:/backup" \
    alpine:3.20 \
    tar -czf /backup/moodledata.tar.gz --exclude='cache/*' --exclude='localcache/*' --exclude='sessions/*' --exclude='temp/*' -C /source .
  chmod 600 "${DAILY_DIR}/moodledata.tar.gz"
  echo "[$(date -Iseconds)] [OK] Volume ${MOODLE_DATA_VOLUME} terkompresi ke moodledata.tar.gz."
else
  echo "[$(date -Iseconds)] [WARN] Volume Docker ${MOODLE_DATA_VOLUME} tidak ditemukan."
fi

# 4. Nonaktifkan maintenance mode segera setelah snapshot selesai
if [ "${MAINTENANCE_ENABLED}" = "true" ]; then
  docker exec "${PHP_CONTAINER}" php /var/www/html/admin/cli/maintenance.php --disable >/dev/null
  MAINTENANCE_ENABLED="false"
  echo "[$(date -Iseconds)] [OK] Moodle maintenance mode dinonaktifkan."
fi

# 5. Salin konfigurasi non-secret yang diperlukan untuk pemulihan
mkdir -p "${DAILY_DIR}/config-nonsecret"
cp -f "${INFRA_DIR}/docker-compose.yml" "${INFRA_DIR}/Dockerfile.php" "${INFRA_DIR}/nginx.conf" "${INFRA_DIR}/nginx.prod.conf" "${INFRA_DIR}/php.ini" "${DAILY_DIR}/config-nonsecret/" 2>/dev/null || true
if [ -f "${INFRA_DIR}/../portal/prisma/schema.prisma" ]; then
  cp -f "${INFRA_DIR}/../portal/prisma/schema.prisma" "${DAILY_DIR}/config-nonsecret/"
fi

# 6. Buat checksum SHA-256 untuk seluruh arsip backup
(
  cd "${DAILY_DIR}"
  sha256sum *.gz > SHA256SUMS
  chmod 600 SHA256SUMS
)
echo "[$(date -Iseconds)] [OK] Checksum SHA256SUMS dibuat."

# 7. Sinkronisasi off-site (opsional via rclone)
if command -v rclone >/dev/null 2>&1 && [ -n "${OFFSITE_REMOTE:-}" ]; then
  rclone copy "${DAILY_DIR}" "${OFFSITE_REMOTE}/educore-backups/daily_${TIMESTAMP}"
  echo "[$(date -Iseconds)] [OK] Backup dikirim ke penyimpanan off-site."
else
  echo "[$(date -Iseconds)] [INFO] Set OFFSITE_REMOTE dan install rclone untuk sinkronisasi off-site otomatis."
fi

# 8. Retensi backup lokal
find "${BACKUP_ROOT}" -maxdepth 1 -type d -name "daily_*" -mtime +"${RETENTION_DAYS}" -exec rm -rf {} +
echo "[$(date -Iseconds)] Backup harian selesai dengan aman."
