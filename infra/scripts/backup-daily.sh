#!/usr/bin/env bash
# Backup Harian Off-Site (PostgreSQL 17 + Moodledata)
# Jalankan via cron host setiap pukul 02:00 WIB:
# 0 2 * * * /opt/educore/infra/scripts/backup-daily.sh >> /var/log/educore-backup.log 2>&1

set -euo pipefail

TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_ROOT="${BACKUP_ROOT:-./backups}"
DAILY_DIR="${BACKUP_ROOT}/daily_${TIMESTAMP}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

mkdir -p "${DAILY_DIR}"

echo "[$(date -Iseconds)] Memulai backup harian..."

if docker ps --format '{{.Names}}' | grep -q '^lms-postgres-17$'; then
  docker exec lms-postgres-17 pg_dumpall -U "${MOODLE_DB_USER:-moodle_admin}" | gzip > "${DAILY_DIR}/postgres_all.sql.gz"
  echo "[OK] Database PostgreSQL 17 ter-dump ke ${DAILY_DIR}/postgres_all.sql.gz"
else
  echo "[WARN] Container lms-postgres-17 tidak aktif. Melewati pg_dumpall."
fi

if [ -d "./moodledata" ]; then
  tar -czf "${DAILY_DIR}/moodledata.tar.gz" -C . moodledata
  echo "[OK] Moodledata terkompresi ke ${DAILY_DIR}/moodledata.tar.gz"
fi

# Off-site sync (contoh menggunakan rclone ke Object Storage / S3 / Google Drive / Backblaze B2)
if command -v rclone >/dev/null 2>&1 && [ -n "${OFFSITE_REMOTE:-}" ]; then
  rclone copy "${DAILY_DIR}" "${OFFSITE_REMOTE}/educore-backups/daily_${TIMESTAMP}"
  echo "[OK] Backup dikirim ke penyimpanan luar server (${OFFSITE_REMOTE})."
else
  echo "[INFO] Set OFFSITE_REMOTE dan install rclone untuk sinkronisasi otomatis ke luar server."
fi

# Hapus backup lokal lebih lama dari RETENTION_DAYS
find "${BACKUP_ROOT}" -maxdepth 1 -type d -name "daily_*" -mtime +"${RETENTION_DAYS}" -exec rm -rf {} +
echo "[$(date -Iseconds)] Backup harian selesai."
