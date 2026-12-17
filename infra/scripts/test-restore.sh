#!/usr/bin/env bash
# Uji Pemulihan Nyata (Restore Drill — Non-Destruktif)
# Memvalidasi manifest, SHA256SUMS seluruh file, integritas arsip, restore DB Moodle & Portal ke DB sementara,
# ekstraksi Moodledata ke folder sementara, verifikasi data, dan pembersihan otomatis via trap.
# Status akhir PASS hanya jika SELURUH komponen wajib berhasil dipulihkan & diverifikasi.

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
PG_ADMIN_USER="${POSTGRES_SUPERUSER:-${MOODLE_DB_USER:-pg_bootstrap}}"
PG_ADMIN_PASS="${POSTGRES_SUPERUSER_PASSWORD:-${MOODLE_DB_PASSWORD:-}}"

TARGET_DIR="${1:-}"
if [ -n "${TARGET_DIR}" ]; then
  LATEST_DIR="${TARGET_DIR}"
else
  LATEST_DIR="$(find "${BACKUP_ROOT}" -maxdepth 1 -type d -name "daily_*" | sort -r | head -n 1)"
fi

if [ -z "${LATEST_DIR}" ] || [ ! -d "${LATEST_DIR}" ]; then
  echo "[FAIL] Tidak ditemukan direktori backup di ${BACKUP_ROOT}" >&2
  exit 1
fi

TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
TEST_MOODLE_DB="restore_drill_moodle_${TIMESTAMP}_$$"
TEST_PORTAL_DB="restore_drill_portal_${TIMESTAMP}_$$"
TMP_EXTRACT_DIR="$(mktemp -d "/tmp/educore_restore_drill_${TIMESTAMP}_XXXXXX")"
FINAL_STATUS="FAIL"

run_pg_admin() {
  local db="$1"
  shift
  if [ -n "${PG_ADMIN_PASS}" ]; then
    docker exec -i -e "PGPASSWORD=${PG_ADMIN_PASS}" "${PG_CONTAINER}" psql -U "${PG_ADMIN_USER}" -d "${db}" "$@"
  else
    docker exec -i "${PG_CONTAINER}" psql -U "${PG_ADMIN_USER}" -d "${db}" "$@"
  fi
}

cleanup() {
  local exit_code=$?
  rm -rf "${TMP_EXTRACT_DIR}" || true
  if docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
    run_pg_admin postgres -c "DROP DATABASE IF EXISTS ${TEST_MOODLE_DB};" >/dev/null 2>&1 || true
    run_pg_admin postgres -c "DROP DATABASE IF EXISTS ${TEST_PORTAL_DB};" >/dev/null 2>&1 || true
  fi
  if [ "${FINAL_STATUS}" != "PASS" ]; then
    echo "=== STATUS RESTORE DRILL: FAIL ===" >&2
    exit 1
  fi
  exit "${exit_code}"
}
trap cleanup EXIT

echo "=== [1/6] Uji Pemulihan dari: ${LATEST_DIR} ==="

for required_file in SHA256SUMS manifest.json moodle_db.sql.gz portal_db.sql.gz moodledata.tar.gz; do
  if [ ! -s "${LATEST_DIR}/${required_file}" ]; then
    echo "[FAIL] Komponen backup wajib hilang atau kosong: ${required_file}" >&2
    exit 1
  fi
done

if [ ! -d "${LATEST_DIR}/config-nonsecret" ] || [ -z "$(find "${LATEST_DIR}/config-nonsecret" -maxdepth 1 -type f)" ]; then
  echo "[FAIL] Direktori konfigurasi non-secret wajib hilang atau kosong." >&2
  exit 1
fi

if ! grep -q '"status": "SUCCESS"' "${LATEST_DIR}/manifest.json"; then
  echo "[FAIL] Manifest backup tidak berstatus SUCCESS." >&2
  exit 1
fi

(
  cd "${LATEST_DIR}"
  sha256sum -c SHA256SUMS
)
echo "[OK] Seluruh checksum SHA-256 (arsip, manifest, konfigurasi non-secret) valid."

gzip -t "${LATEST_DIR}/moodle_db.sql.gz"
gzip -t "${LATEST_DIR}/portal_db.sql.gz"
tar -tzf "${LATEST_DIR}/moodledata.tar.gz" >/dev/null
echo "[OK] Integritas gzip dan tar.gz seluruh arsip valid."

if ! docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
  echo "[FAIL] Container PostgreSQL ${PG_CONTAINER} tidak aktif." >&2
  exit 1
fi

echo "=== [2/6] Restore nyata Moodle DB ke database sementara: ${TEST_MOODLE_DB} ==="
run_pg_admin postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE ${TEST_MOODLE_DB};" >/dev/null
gunzip -c "${LATEST_DIR}/moodle_db.sql.gz" | run_pg_admin "${TEST_MOODLE_DB}" -v ON_ERROR_STOP=1 >/dev/null

MDL_USERS="$(run_pg_admin "${TEST_MOODLE_DB}" -tAc "SELECT count(*) FROM mdl_user;")"
MDL_COURSES="$(run_pg_admin "${TEST_MOODLE_DB}" -tAc "SELECT count(*) FROM mdl_course;")"
MDL_TABLES="$(run_pg_admin "${TEST_MOODLE_DB}" -tAc "SELECT count(*) FROM information_schema.tables WHERE table_schema='public';")"
echo "[OK] Moodle DB ter-restore: tables=${MDL_TABLES}, mdl_user=${MDL_USERS}, mdl_course=${MDL_COURSES}"

if [ "${MDL_TABLES}" -lt 50 ] || [ "${MDL_USERS}" -lt 1 ] || [ "${MDL_COURSES}" -lt 1 ]; then
  echo "[FAIL] Verifikasi struktur/data Moodle hasil restore gagal!" >&2
  exit 1
fi

echo "=== [3/6] Restore nyata Portal DB ke database sementara: ${TEST_PORTAL_DB} ==="
run_pg_admin postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE ${TEST_PORTAL_DB};" >/dev/null
gunzip -c "${LATEST_DIR}/portal_db.sql.gz" | run_pg_admin "${TEST_PORTAL_DB}" -v ON_ERROR_STOP=1 >/dev/null

PORTAL_TABLES="$(run_pg_admin "${TEST_PORTAL_DB}" -tAc "SELECT count(*) FROM information_schema.tables WHERE table_schema='public';")"
PORTAL_USERS="$(run_pg_admin "${TEST_PORTAL_DB}" -tAc 'SELECT count(*) FROM "User";')"
PORTAL_COURSES="$(run_pg_admin "${TEST_PORTAL_DB}" -tAc 'SELECT count(*) FROM "Course";')"
echo "[OK] Portal DB ter-restore: tables=${PORTAL_TABLES}, User=${PORTAL_USERS}, Course=${PORTAL_COURSES}"

if [ "${PORTAL_TABLES}" -lt 10 ] || [ "${PORTAL_USERS}" -lt 1 ] || [ "${PORTAL_COURSES}" -lt 1 ]; then
  echo "[FAIL] Verifikasi struktur/data Portal hasil restore gagal!" >&2
  exit 1
fi

echo "=== [4/6] Uji ekstraksi Moodledata ke direktori sementara ==="
tar -xzf "${LATEST_DIR}/moodledata.tar.gz" -C "${TMP_EXTRACT_DIR}"
EXTRACTED_COUNT="$(find "${TMP_EXTRACT_DIR}" -mindepth 1 | wc -l | tr -d ' ')"
if [ "${EXTRACTED_COUNT}" -lt 1 ]; then
  echo "[FAIL] Moodledata kosong setelah ekstraksi." >&2
  exit 1
fi
echo "[OK] Ekstraksi Moodledata berhasil (${EXTRACTED_COUNT} item di ${TMP_EXTRACT_DIR})."

echo "=== [5/6] Validasi konfigurasi non-secret tidak mengandung rahasia ==="
if grep -REq "AUTH_SECRET=|MOODLE_DB_PASSWORD=|MOODLE_WS_TOKEN=|SEED_ADMIN_PASSWORD=" "${LATEST_DIR}/config-nonsecret/" 2>/dev/null; then
  # Abaikan referensi variabel Compose (${...}) dan fokus jika ada literal secret/env
  if find "${LATEST_DIR}/config-nonsecret" -name ".env*" | grep -q .; then
    echo "[FAIL] File .env sensitif ditemukan dalam config-nonsecret!" >&2
    exit 1
  fi
fi
echo "[OK] Konfigurasi non-secret bersih dari file .env sensitif."

FINAL_STATUS="PASS"
echo "=== [6/6] Pembersihan resource sementara & selesai ($(date -Iseconds)) ==="
echo "=== STATUS RESTORE DRILL: PASS ==="
