#!/usr/bin/env bash
# Uji Pemulihan Bulanan Nyata (Monthly Restore Drill â€” Non-Destruktif)
# Menguji checksum, integritas arsip, restore SQL ke DB sementara, cek tabel/baris, dan ekstraksi Moodledata ke folder sementara.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
if [ -f "${INFRA_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${INFRA_DIR}/.env"
  set +a
fi

BACKUP_ROOT="${BACKUP_ROOT:-${INFRA_DIR}/backups}"
PG_CONTAINER="${PG_CONTAINER:-lms-postgres-17}"
MOODLE_DB_USER="${MOODLE_DB_USER:-moodle_admin}"

LATEST_DIR="$(find "${BACKUP_ROOT}" -maxdepth 1 -type d -name "daily_*" | sort -r | head -n 1)"
if [ -z "${LATEST_DIR}" ]; then
  echo "[ERROR] Tidak ditemukan direktori backup di ${BACKUP_ROOT}" >&2
  exit 1
fi

TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
TEST_MOODLE_DB="restore_drill_moodle_${TIMESTAMP}"
TEST_PORTAL_DB="restore_drill_portal_${TIMESTAMP}"
TMP_EXTRACT_DIR="$(mktemp -d "/tmp/educore_restore_drill_${TIMESTAMP}_XXXXXX")"

cleanup() {
  rm -rf "${TMP_EXTRACT_DIR}" || true
  if docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
    docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d postgres -c "DROP DATABASE IF EXISTS ${TEST_MOODLE_DB};" >/dev/null 2>&1 || true
    docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d postgres -c "DROP DATABASE IF EXISTS ${TEST_PORTAL_DB};" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

echo "=== [1/5] Uji Pemulihan dari: ${LATEST_DIR} ==="

if [ ! -f "${LATEST_DIR}/SHA256SUMS" ]; then
  echo "[ERROR] File SHA256SUMS tidak ditemukan di ${LATEST_DIR}." >&2
  exit 1
fi

(
  cd "${LATEST_DIR}"
  sha256sum -c SHA256SUMS
)
echo "[OK] Seluruh checksum SHA-256 valid."

if [ ! -f "${LATEST_DIR}/moodle_db.sql.gz" ]; then
  echo "[ERROR] File moodle_db.sql.gz tidak ditemukan." >&2
  exit 1
fi

gzip -t "${LATEST_DIR}/moodle_db.sql.gz"
echo "[OK] Integritas arsip gzip Moodle DB valid."

if ! docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
  echo "[ERROR] Container PostgreSQL ${PG_CONTAINER} tidak aktif." >&2
  exit 1
fi

echo "=== [2/5] Restore nyata Moodle DB ke database sementara: ${TEST_MOODLE_DB} ==="
docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d postgres -c "CREATE DATABASE ${TEST_MOODLE_DB};" >/dev/null
gunzip -c "${LATEST_DIR}/moodle_db.sql.gz" | docker exec -i "${PG_CONTAINER}" psql -v ON_ERROR_STOP=1 -U "${MOODLE_DB_USER}" -d "${TEST_MOODLE_DB}" >/dev/null

MDL_USERS="$(docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d "${TEST_MOODLE_DB}" -tAc "SELECT count(*) FROM mdl_user;")"
MDL_COURSES="$(docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d "${TEST_MOODLE_DB}" -tAc "SELECT count(*) FROM mdl_course;")"
MDL_TABLES="$(docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d "${TEST_MOODLE_DB}" -tAc "SELECT count(*) FROM information_schema.tables WHERE table_schema='public';")"
echo "[OK] Moodle DB ter-restore: tables=${MDL_TABLES}, mdl_user=${MDL_USERS}, mdl_course=${MDL_COURSES}"

if [ "${MDL_TABLES}" -lt 50 ] || [ "${MDL_USERS}" -lt 1 ] || [ "${MDL_COURSES}" -lt 1 ]; then
  echo "[ERROR] Verifikasi data Moodle hasil restore gagal!" >&2
  exit 1
fi

if [ -f "${LATEST_DIR}/portal_db.sql.gz" ]; then
  echo "=== [3/5] Restore nyata Portal DB ke database sementara: ${TEST_PORTAL_DB} ==="
  gzip -t "${LATEST_DIR}/portal_db.sql.gz"
  docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d postgres -c "CREATE DATABASE ${TEST_PORTAL_DB};" >/dev/null
  gunzip -c "${LATEST_DIR}/portal_db.sql.gz" | docker exec -i "${PG_CONTAINER}" psql -v ON_ERROR_STOP=1 -U "${MOODLE_DB_USER}" -d "${TEST_PORTAL_DB}" >/dev/null
  PORTAL_USERS="$(docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d "${TEST_PORTAL_DB}" -tAc 'SELECT count(*) FROM "User";')"
  PORTAL_COURSES="$(docker exec "${PG_CONTAINER}" psql -U "${MOODLE_DB_USER}" -d "${TEST_PORTAL_DB}" -tAc 'SELECT count(*) FROM "Course";')"
  echo "[OK] Portal DB ter-restore: User=${PORTAL_USERS}, Course=${PORTAL_COURSES}"
fi

if [ -f "${LATEST_DIR}/moodledata.tar.gz" ]; then
  echo "=== [4/5] Uji ekstraksi Moodledata ke direktori sementara ==="
  tar -tzf "${LATEST_DIR}/moodledata.tar.gz" >/dev/null
  tar -xzf "${LATEST_DIR}/moodledata.tar.gz" -C "${TMP_EXTRACT_DIR}"
  EXTRACTED_COUNT="$(find "${TMP_EXTRACT_DIR}" -mindepth 1 | wc -l)"
  echo "[OK] Ekstraksi Moodledata berhasil (${EXTRACTED_COUNT} item di ${TMP_EXTRACT_DIR})."
fi

echo "=== [5/5] Pembersihan resource uji & selesai ($(date -Iseconds)) ==="
echo "Catat tanggal uji pemulihan ini di Dashboard Admin EduCore -> Klien LMS & Backup/Restore."
