#!/usr/bin/env bash
# Backup Harian Konsisten (Moodle DB + Portal DB + Docker Volume Moodledata + Config Non-Secret + Manifest + SHA-256)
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
MOODLE_DB_USER="${MOODLE_DB_USER:-moodle_app}"
PORTAL_DB_NAME="${PORTAL_DB_NAME:-educore_portal}"
PORTAL_DB_USER="${PORTAL_DB_USER:-educore_portal_user}"
PG_BACKUP_FALLBACK_USER="${POSTGRES_SUPERUSER:-}"
MOODLE_DATA_VOLUME="${MOODLE_DATA_VOLUME:-infra_moodle_data}"
USE_MAINTENANCE_MODE="${USE_MAINTENANCE_MODE:-true}"

umask 077
mkdir -p "${BACKUP_ROOT}"
if [ -e "${DAILY_DIR}" ]; then
  DAILY_DIR="${BACKUP_ROOT}/daily_${TIMESTAMP}_$$"
fi
mkdir -p "${DAILY_DIR}"
chmod 700 "${BACKUP_ROOT}" "${DAILY_DIR}"

MAINTENANCE_ENABLED="false"
BACKUP_COMPLETED="false"

cleanup() {
  local exit_code=$?
  if [ "${MAINTENANCE_ENABLED}" = "true" ]; then
    docker exec "${PHP_CONTAINER}" php /var/www/html/admin/cli/maintenance.php --disable >/dev/null 2>&1 || true
    echo "[$(date -Iseconds)] [OK] Moodle maintenance mode dinonaktifkan."
  fi
  if [ "${BACKUP_COMPLETED}" != "true" ] && [ -d "${DAILY_DIR}" ]; then
    rm -rf "${DAILY_DIR}"
    echo "[$(date -Iseconds)] [CLEANUP] Direktori backup gagal (${DAILY_DIR}) dibersihkan tanpa menimpa backup sebelumnya." >&2
  fi
  exit "${exit_code}"
}
trap cleanup EXIT

echo "[$(date -Iseconds)] Memulai backup harian EduCore -> ${DAILY_DIR}"

# 0. Validasi seluruh komponen wajib tersedia sebelum menulis snapshot
if ! docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
  echo "[ERROR] Container PostgreSQL ${PG_CONTAINER} tidak aktif." >&2
  exit 1
fi

if ! docker volume inspect "${MOODLE_DATA_VOLUME}" >/dev/null 2>&1; then
  echo "[ERROR] Volume Docker wajib ${MOODLE_DATA_VOLUME} tidak ditemukan." >&2
  exit 1
fi

# Pilih kredensial role masing-masing (atau superuser/backup operator jika password terpisah tidak di-env)
run_pg_dump() {
  local db_name="$1"
  local db_user="$2"
  local db_pass="$3"
  local out_file="$4"

  local effective_user="${db_user}"
  local effective_pass="${db_pass}"
  if [ -z "${effective_pass}" ] && [ -n "${PG_BACKUP_FALLBACK_USER}" ]; then
    effective_user="${PG_BACKUP_FALLBACK_USER}"
    effective_pass="${POSTGRES_SUPERUSER_PASSWORD:-${MOODLE_DB_PASSWORD:-}}"
  fi

  if [ -n "${effective_pass}" ]; then
    docker exec -e "PGPASSWORD=${effective_pass}" "${PG_CONTAINER}" \
      pg_dump -U "${effective_user}" --no-owner --no-acl "${db_name}" | gzip > "${out_file}"
  else
    docker exec "${PG_CONTAINER}" \
      pg_dump -U "${effective_user}" --no-owner --no-acl "${db_name}" | gzip > "${out_file}"
  fi

  if [ ! -s "${out_file}" ]; then
    echo "[ERROR] File hasil dump ${out_file} kosong." >&2
    return 1
  fi
  if ! gzip -t "${out_file}"; then
    echo "[ERROR] Integritas arsip gzip ${out_file} gagal." >&2
    return 1
  fi
}

check_db_exists() {
  local db_name="$1"
  local check_user="${PG_BACKUP_FALLBACK_USER:-${MOODLE_DB_USER}}"
  local check_pass="${POSTGRES_SUPERUSER_PASSWORD:-${MOODLE_DB_PASSWORD:-}}"
  if [ -n "${check_pass}" ]; then
    docker exec -e "PGPASSWORD=${check_pass}" "${PG_CONTAINER}" \
      psql -U "${check_user}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${db_name}'" | grep -q 1
  else
    docker exec "${PG_CONTAINER}" \
      psql -U "${check_user}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${db_name}'" | grep -q 1
  fi
}

if ! check_db_exists "${MOODLE_DB_NAME}"; then
  echo "[ERROR] Database wajib Moodle (${MOODLE_DB_NAME}) tidak ditemukan di ${PG_CONTAINER}." >&2
  exit 1
fi

if ! check_db_exists "${PORTAL_DB_NAME}"; then
  echo "[ERROR] Database wajib Portal (${PORTAL_DB_NAME}) tidak ditemukan di ${PG_CONTAINER}." >&2
  exit 1
fi

# 1. Aktifkan Moodle maintenance mode sementara agar DB & Moodledata konsisten
if [ "${USE_MAINTENANCE_MODE}" = "true" ] && docker ps --format '{{.Names}}' | grep -q "^${PHP_CONTAINER}$"; then
  if docker exec "${PHP_CONTAINER}" test -f /var/www/html/config.php; then
    docker exec "${PHP_CONTAINER}" php /var/www/html/admin/cli/maintenance.php --enable >/dev/null
    MAINTENANCE_ENABLED="true"
    echo "[$(date -Iseconds)] [OK] Moodle maintenance mode aktif selama snapshot."
  fi
fi

# 2. Backup Database Moodle & Database Portal secara terpisah dengan role masing-masing
run_pg_dump "${MOODLE_DB_NAME}" "${MOODLE_DB_USER}" "${MOODLE_DB_PASSWORD:-}" "${DAILY_DIR}/moodle_db.sql.gz"
chmod 600 "${DAILY_DIR}/moodle_db.sql.gz"
echo "[$(date -Iseconds)] [OK] Database Moodle (${MOODLE_DB_NAME}) ter-backup."

run_pg_dump "${PORTAL_DB_NAME}" "${PORTAL_DB_USER}" "${PORTAL_DB_PASSWORD:-}" "${DAILY_DIR}/portal_db.sql.gz"
chmod 600 "${DAILY_DIR}/portal_db.sql.gz"
echo "[$(date -Iseconds)] [OK] Database Portal (${PORTAL_DB_NAME}) ter-backup."

# 3. Backup Moodledata dari Docker named volume
ABS_DAILY_DIR="$(cd "${DAILY_DIR}" && pwd)"
docker run --rm \
  -v "${MOODLE_DATA_VOLUME}:/source:ro" \
  -v "${ABS_DAILY_DIR}:/backup" \
  alpine:3.20 \
  tar -czf /backup/moodledata.tar.gz --exclude='cache/*' --exclude='localcache/*' --exclude='sessions/*' --exclude='temp/*' -C /source .

if [ ! -s "${DAILY_DIR}/moodledata.tar.gz" ] || ! tar -tzf "${DAILY_DIR}/moodledata.tar.gz" >/dev/null 2>&1; then
  echo "[ERROR] Arsip moodledata.tar.gz tidak valid atau kosong." >&2
  exit 1
fi
chmod 600 "${DAILY_DIR}/moodledata.tar.gz"
echo "[$(date -Iseconds)] [OK] Volume ${MOODLE_DATA_VOLUME} terkompresi ke moodledata.tar.gz."

# 4. Nonaktifkan maintenance mode segera setelah snapshot Moodle selesai
if [ "${MAINTENANCE_ENABLED}" = "true" ]; then
  docker exec "${PHP_CONTAINER}" php /var/www/html/admin/cli/maintenance.php --disable >/dev/null
  MAINTENANCE_ENABLED="false"
  echo "[$(date -Iseconds)] [OK] Moodle maintenance mode dinonaktifkan."
fi

# 5. Salin konfigurasi non-secret yang diperlukan untuk pemulihan
mkdir -p "${DAILY_DIR}/config-nonsecret"
for cfg in docker-compose.yml docker-compose.prod.yml Dockerfile.php nginx.conf nginx.prod.conf php.ini; do
  if [ -f "${INFRA_DIR}/${cfg}" ]; then
    cp -f "${INFRA_DIR}/${cfg}" "${DAILY_DIR}/config-nonsecret/"
  fi
done
if [ -f "${INFRA_DIR}/../portal/prisma/schema.prisma" ]; then
  cp -f "${INFRA_DIR}/../portal/prisma/schema.prisma" "${DAILY_DIR}/config-nonsecret/"
fi
chmod 600 "${DAILY_DIR}/config-nonsecret/"*

# 6. Buat manifest backup terstruktur
MOODLE_SIZE="$(wc -c < "${DAILY_DIR}/moodle_db.sql.gz" | tr -d ' ')"
PORTAL_SIZE="$(wc -c < "${DAILY_DIR}/portal_db.sql.gz" | tr -d ' ')"
DATA_SIZE="$(wc -c < "${DAILY_DIR}/moodledata.tar.gz" | tr -d ' ')"
CONFIG_COUNT="$(find "${DAILY_DIR}/config-nonsecret" -maxdepth 1 -type f | wc -l | tr -d ' ')"

cat <<EOF > "${DAILY_DIR}/manifest.json"
{
  "timestamp": "$(date -Iseconds)",
  "status": "SUCCESS",
  "consistencyNote": "Moodle maintenance mode enabled during Moodle snapshot; Portal DB dumped via consistent pg_dump snapshot sequentially.",
  "components": {
    "moodleDatabase": {
      "database": "${MOODLE_DB_NAME}",
      "file": "moodle_db.sql.gz",
      "sizeBytes": ${MOODLE_SIZE}
    },
    "portalDatabase": {
      "database": "${PORTAL_DB_NAME}",
      "file": "portal_db.sql.gz",
      "sizeBytes": ${PORTAL_SIZE}
    },
    "moodleDataVolume": {
      "volume": "${MOODLE_DATA_VOLUME}",
      "file": "moodledata.tar.gz",
      "sizeBytes": ${DATA_SIZE}
    },
    "nonSecretConfig": {
      "directory": "config-nonsecret",
      "fileCount": ${CONFIG_COUNT}
    }
  }
}
EOF
chmod 600 "${DAILY_DIR}/manifest.json"

# 7. Buat checksum SHA-256 untuk SELURUH file backup penting (arsip, manifest, dan konfigurasi non-secret)
(
  cd "${DAILY_DIR}"
  find . -type f ! -name "SHA256SUMS" | sed 's|^\./||' | sort | xargs sha256sum > SHA256SUMS
  chmod 600 SHA256SUMS
)
echo "[$(date -Iseconds)] [OK] Manifest & checksum SHA256SUMS dibuat."

# 8. Sinkronisasi off-site (opsional via rclone)
if command -v rclone >/dev/null 2>&1 && [ -n "${OFFSITE_REMOTE:-}" ]; then
  rclone copy "${DAILY_DIR}" "${OFFSITE_REMOTE}/educore-backups/daily_${TIMESTAMP}"
  echo "[$(date -Iseconds)] [OK] Backup dikirim ke penyimpanan off-site."
else
  echo "[$(date -Iseconds)] [INFO] Set OFFSITE_REMOTE dan install rclone untuk sinkronisasi off-site otomatis."
fi

BACKUP_COMPLETED="true"

# 9. Retensi backup lokal (tidak dijalankan kecuali backup baru sukses)
find "${BACKUP_ROOT}" -maxdepth 1 -type d -name "daily_*" -mtime +"${RETENTION_DAYS}" -exec rm -rf {} +
echo "[$(date -Iseconds)] Backup harian selesai dengan status PASS."
