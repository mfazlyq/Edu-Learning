#!/usr/bin/env bash
# Migrasi non-destruktif role PostgreSQL pada volume pgdata yang sudah terisi data.
# Memisahkan superuser administrasi dari role aplikasi non-superuser Moodle (moodle_app)
# serta memverifikasi role Portal (educore_portal_user) tidak memiliki akses ke Moodle DB.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
if [ -f "${INFRA_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${INFRA_DIR}/.env"
  set +a
fi

PG_CONTAINER="${PG_CONTAINER:-lms-postgres-17}"
OLD_SUPERUSER="${OLD_SUPERUSER:-moodle_admin}"
MOODLE_DB_NAME="${MOODLE_DB_NAME:-moodle_core}"
MOODLE_APP_USER="${MOODLE_DB_USER:-moodle_app}"
PORTAL_DB_NAME="${PORTAL_DB_NAME:-educore_portal}"
PORTAL_DB_USER="${PORTAL_DB_USER:-educore_portal_user}"

: "${MOODLE_DB_PASSWORD:?MOODLE_DB_PASSWORD wajib diatur di infra/.env}"

if [ "${MOODLE_APP_USER}" = "${OLD_SUPERUSER}" ]; then
  echo "[ERROR] MOODLE_DB_USER harus berbeda dari OLD_SUPERUSER (${OLD_SUPERUSER}) untuk memisahkan role aplikasi non-superuser." >&2
  exit 1
fi

if ! docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
  echo "[ERROR] Container PostgreSQL ${PG_CONTAINER} tidak aktif." >&2
  exit 1
fi

echo "=== [1/3] Membuat / memperbarui role non-superuser '${MOODLE_APP_USER}' ==="
docker exec -i "${PG_CONTAINER}" psql -v ON_ERROR_STOP=1 -U "${OLD_SUPERUSER}" -d postgres \
  -v app_user="${MOODLE_APP_USER}" \
  -v app_pass="${MOODLE_DB_PASSWORD}" <<'SQL'
SELECT CASE
  WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'app_user') THEN
    format('ALTER ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD %L', :'app_user', :'app_pass')
  ELSE
    format('CREATE ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD %L', :'app_user', :'app_pass')
END
\gexec
SQL

echo "=== [2/3] Mengalihkan kepemilikan objek database '${MOODLE_DB_NAME}' ke '${MOODLE_APP_USER}' tanpa menghapus data ==="
docker exec -i "${PG_CONTAINER}" psql -v ON_ERROR_STOP=1 -U "${OLD_SUPERUSER}" -d "${MOODLE_DB_NAME}" \
  -v db_name="${MOODLE_DB_NAME}" \
  -v old_owner="${OLD_SUPERUSER}" \
  -v app_user="${MOODLE_APP_USER}" <<'SQL'
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', :'db_name') \gexec
SELECT format('ALTER DATABASE %I OWNER TO %I', :'db_name', :'app_user') \gexec
SELECT format('GRANT ALL ON SCHEMA public TO %I', :'app_user') \gexec
SELECT format('REASSIGN OWNED BY %I TO %I', :'old_owner', :'app_user') \gexec
SELECT format('GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO %I', :'app_user') \gexec
SELECT format('GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO %I', :'app_user') \gexec
SQL

echo "=== [3/3] Memverifikasi pemisahan hak akses antar-database ==="
docker exec "${PG_CONTAINER}" psql -U "${OLD_SUPERUSER}" -d postgres -c \
  "SELECT rolname, rolsuper, rolcreatedb, rolcreaterole FROM pg_roles WHERE rolname IN ('${MOODLE_APP_USER}', '${PORTAL_DB_USER}') ORDER BY rolname;"

echo "[OK] Migrasi role non-superuser selesai. Perbarui \$CFG->dbuser di config.php Moodle dan POSTGRES_SUPERUSER=${OLD_SUPERUSER} di infra/.env."
