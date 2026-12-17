#!/usr/bin/env bash
# Bootstrap idempotent database & role PostgreSQL non-superuser terpisah untuk Moodle dan Portal
# Password diambil dari environment variable (infra/.env atau env CI) dan TIDAK pernah ditulis ke file SQL atau log.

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
POSTGRES_SUPERUSER="${POSTGRES_SUPERUSER:-pg_bootstrap}"
MOODLE_DB_NAME="${MOODLE_DB_NAME:-moodle_core}"
MOODLE_DB_USER="${MOODLE_DB_USER:-moodle_app}"
PORTAL_DB_NAME="${PORTAL_DB_NAME:-educore_portal}"
PORTAL_DB_USER="${PORTAL_DB_USER:-educore_portal_user}"
PORTAL_TEST_DB_NAME="${PORTAL_TEST_DB_NAME:-educore_portal_test}"
PORTAL_TEST_DB_USER="${PORTAL_TEST_DB_USER:-educore_portal_test_user}"

: "${MOODLE_DB_PASSWORD:?MOODLE_DB_PASSWORD wajib diatur sebelum menjalankan bootstrap}"
: "${PORTAL_DB_PASSWORD:?PORTAL_DB_PASSWORD wajib diatur sebelum menjalankan bootstrap}"

if ! docker ps --format '{{.Names}}' | grep -q "^${PG_CONTAINER}$"; then
  echo "[ERROR] Container PostgreSQL ${PG_CONTAINER} tidak aktif." >&2
  exit 1
fi

run_psql_var() {
  local db="$1"
  shift
  docker exec -i "${PG_CONTAINER}" psql -v ON_ERROR_STOP=1 -U "${POSTGRES_SUPERUSER}" -d "${db}" "$@"
}

ensure_role_and_db() {
  local role_name="$1"
  local role_pass="$2"
  local db_name="$3"

  echo "[BOOTSTRAP] Memastikan role non-superuser '${role_name}' dan database '${db_name}'..."

  run_psql_var postgres \
    -v role_name="${role_name}" \
    -v role_pass="${role_pass}" <<'SQL'
SELECT CASE
  WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'role_name') THEN
    format('ALTER ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD %L', :'role_name', :'role_pass')
  ELSE
    format('CREATE ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD %L', :'role_name', :'role_pass')
END
\gexec
SQL

  local db_exists
  db_exists="$(docker exec "${PG_CONTAINER}" psql -U "${POSTGRES_SUPERUSER}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${db_name}'")"
  if [ "${db_exists}" != "1" ]; then
    run_psql_var postgres -v db_name="${db_name}" -v role_name="${role_name}" <<'SQL'
SELECT format('CREATE DATABASE %I OWNER %I', :'db_name', :'role_name')
\gexec
SQL
  fi

  run_psql_var "${db_name}" -v db_name="${db_name}" -v role_name="${role_name}" <<'SQL'
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', :'db_name') \gexec
SELECT format('ALTER DATABASE %I OWNER TO %I', :'db_name', :'role_name') \gexec
SELECT format('GRANT CONNECT, TEMPORARY ON DATABASE %I TO %I', :'db_name', :'role_name') \gexec
SELECT format('GRANT ALL ON SCHEMA public TO %I', :'role_name') \gexec
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
SQL
}

ensure_role_and_db "${MOODLE_DB_USER}" "${MOODLE_DB_PASSWORD}" "${MOODLE_DB_NAME}"
ensure_role_and_db "${PORTAL_DB_USER}" "${PORTAL_DB_PASSWORD}" "${PORTAL_DB_NAME}"

if [ -n "${PORTAL_TEST_DB_PASSWORD:-}" ]; then
  ensure_role_and_db "${PORTAL_TEST_DB_USER}" "${PORTAL_TEST_DB_PASSWORD}" "${PORTAL_TEST_DB_NAME}"
fi

echo "[OK] Bootstrap role terpisah PostgreSQL selesai tanpa superuser aplikasi."
