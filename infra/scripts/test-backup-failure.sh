#!/usr/bin/env bash
# Pengujian negatif non-destruktif untuk memastikan backup-daily.sh dan test-restore.sh
# GAGAL (exit code != 0) apabila komponen wajib tidak tersedia atau checksum rusak.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TMP_DIR="$(mktemp -d "/tmp/educore_backup_neg_test_XXXXXX")"
trap 'rm -rf "${TMP_DIR}"' EXIT

echo "=== [NegTest 1/2] backup-daily.sh wajib gagal jika volume/container wajib tidak ada ==="
set +e
BACKUP_ROOT="${TMP_DIR}/backups" \
PG_CONTAINER="nonexistent_pg_container_test" \
MOODLE_DATA_VOLUME="nonexistent_volume_test" \
bash "${SCRIPT_DIR}/backup-daily.sh" >/dev/null 2>&1
RC=$?
set -e
if [ "${RC}" -eq 0 ]; then
  echo "[FAIL] backup-daily.sh seharusnya gagal saat PostgreSQL container tidak ada!" >&2
  exit 1
fi
echo "[OK] backup-daily.sh gagal sebagaimana diharapkan (exit=${RC})."

echo "=== [NegTest 2/2] test-restore.sh wajib gagal jika komponen wajib hilang ==="
mkdir -p "${TMP_DIR}/incomplete/daily_20260101_000000"
echo '{"status":"SUCCESS"}' > "${TMP_DIR}/incomplete/daily_20260101_000000/manifest.json"
touch "${TMP_DIR}/incomplete/daily_20260101_000000/SHA256SUMS"
set +e
BACKUP_ROOT="${TMP_DIR}/incomplete" \
bash "${SCRIPT_DIR}/test-restore.sh" "${TMP_DIR}/incomplete/daily_20260101_000000" >/dev/null 2>&1
RC2=$?
set -e
if [ "${RC2}" -eq 0 ]; then
  echo "[FAIL] test-restore.sh seharusnya gagal saat file wajib tidak lengkap!" >&2
  exit 1
fi
echo "[OK] test-restore.sh gagal sebagaimana diharapkan (exit=${RC2})."
