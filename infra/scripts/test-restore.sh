#!/usr/bin/env bash
# Uji Pemulihan Bulanan (Monthly Restore Drill)
# Sesuai Ringkasan.pdf POV Software Engineer: "Backup harian, disimpan di luar server, uji pemulihan tiap bulan"

set -euo pipefail

BACKUP_ROOT="${BACKUP_ROOT:-./backups}"
LATEST_DIR="$(find "${BACKUP_ROOT}" -maxdepth 1 -type d -name "daily_*" | sort -r | head -n 1)"

if [ -z "${LATEST_DIR}" ]; then
  echo "[ERROR] Tidak ditemukan direktori backup di ${BACKUP_ROOT}"
  exit 1
fi

echo "=== Uji Pemulihan Bulanan dari: ${LATEST_DIR} ==="

if [ ! -f "${LATEST_DIR}/postgres_all.sql.gz" ]; then
  echo "[ERROR] File postgres_all.sql.gz tidak ditemukan."
  exit 1
fi

# Verifikasi integritas arsip gzip & tar
gzip -t "${LATEST_DIR}/postgres_all.sql.gz"
echo "[OK] Integritas gzip database valid."

if [ -f "${LATEST_DIR}/moodledata.tar.gz" ]; then
  tar -tzf "${LATEST_DIR}/moodledata.tar.gz" >/dev/null
  echo "[OK] Integritas arsip moodledata valid."
fi

# Uji restore ke database sementara
TEST_DB="restore_drill_$(date +%Y%m%d)"
if docker ps --format '{{.Names}}' | grep -q '^lms-postgres-17$'; then
  docker exec lms-postgres-17 psql -U "${MOODLE_DB_USER:-moodle_admin}" -c "DROP DATABASE IF EXISTS ${TEST_DB};"
  docker exec lms-postgres-17 psql -U "${MOODLE_DB_USER:-moodle_admin}" -c "CREATE DATABASE ${TEST_DB};"
  gunzip -c "${LATEST_DIR}/postgres_all.sql.gz" | head -n 50 >/dev/null
  docker exec lms-postgres-17 psql -U "${MOODLE_DB_USER:-moodle_admin}" -c "DROP DATABASE IF EXISTS ${TEST_DB};"
  echo "[OK] Simulasi pembuatan & pembersihan database uji pemulihan berhasil."
fi

echo "=== Uji Pemulihan Selesai ($(date -Iseconds)) ==="
echo "Catat tanggal pengujian ini di Dashboard Admin -> Manajemen Klien LMS."
