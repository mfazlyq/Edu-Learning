# EduCore — Platform Layanan Edukasi & Infrastruktur Sewa LMS

EduCore adalah platform pembelajaran digital dan manajemen layanan Learning Management System (LMS) yang dibangun berdasarkan konsep bisnis pada [Ringkasan.pdf](./Ringkasan.pdf).

---

## 1. Apa Itu EduCore & Tujuan Sistem
EduCore melayani dua lini utama:
1. **Lini Perorangan (Siswa, Mahasiswa & Umum)**: Pendampingan belajar online dengan 3 konsep belajar (*Full Self Study*, *Mix Tatap Maya & Self Study*, dan *Full Tatap Maya*) serta simulasi **TOEFL ITP Prediction Test** internal bersertifikat (bukan skor resmi ETS).
2. **Lini Lembaga (Sekolah, Kampus & Lembaga Kursus)**: **Layanan Instalasi dan Sewa LMS** berbasis Moodle 5.3 LTS dengan isolasi infrastruktur per lembaga tanpa harus membangun tim teknis internal (fokus pada LMS pembelajaran, bukan SIAKAD penuh).

---

## 2. Arsitektur Sistem

```mermaid
flowchart LR
    User["Peserta / Pengajar / Admin"] -->|HTTPS| Proxy["Reverse Proxy TLS (Nginx Prod / Trust Proxy)"]
    Proxy --> Portal["EduCore Portal (Next.js 15)"]
    Proxy -->|HTTPS -> FastCGI| PHP["PHP 8.4-FPM (Moodle 5.3 LTS)"]
    Portal --> PortalDB[("PostgreSQL 17: educore_portal\n(role: educore_portal_user)")]
    Portal -.->|"Rate Limit (Redis / Memory Fallback)"| Redis[("Redis (REDIS_URL)")]
    Portal -.->|"Moodle REST WS (Idempotent Sync)"| Proxy
    Cron["Moodle Cron (60s)"] --> PHP
    PHP --> MoodleDB[("PostgreSQL 17: moodle_core\n(role: moodle_app)")]
    PHP --> MoodleData[("Volume moodle_data")]
    Backup["backup-daily.sh + manifest.json + SHA256SUMS"] --> MoodleDB
    Backup --> PortalDB
    Backup --> MoodleData
```

### Pemisahan Database & Role PostgreSQL
- **Portal Database (`educore_portal`, owner `educore_portal_user`, non-superuser)**: Menyimpan data bisnis EduCore (pengguna, kelas, pendaftaran dengan partial unique index anti-duplikasi, pembayaran, komisi referral, TOEFL simulasi, prospek lembaga, `AuditLog`, dan `MoodleSyncLog`).
- **Moodle Database (`moodle_core`, owner `moodle_app`, non-superuser)**: Terpisah sepenuhnya untuk operasional LMS Moodle 5.3 LTS.
- **Test Database (`educore_portal_test`, owner `educore_portal_test_user`, non-superuser)**: Terisolasi khusus untuk integration test & CI.
- **Moodle Core**: Tidak disimpan di Git; di-clone ke `infra/moodle-src/` (branch `MOODLE_503_STABLE`) dan dijalankan melalui Linux named volume `moodle_html`.

---

## 3. Fitur Utama

### Fitur Portal (`portal/`)
- **Publik**: Beranda & tabel 3 konsep belajar, katalog filter kelas (`/kelas`), pendaftaran terpadu + persetujuan orang tua/wali (peserta <18 tahun) + komitmen anti-joki (`/daftar`), cek status terproteksi `lookupToken` 192-bit (`/cek-pendaftaran`), simulasi TOEFL ITP internal dengan kode sertifikat 128-bit + `verificationToken` terpisah (`/toefl`), serta halaman B2B sekolah/kampus (`/lms`).
- **Autentikasi & RBAC**: Login session HMAC-SHA256 (`iat`/`exp`/`role` tervalidasi penuh, `HttpOnly`, `SameSite=Lax`, cookie `__Host-` otomatis saat HTTPS/`Secure`), rate limiting (`RedisRateLimitBackend` dengan fallback memori single-instance + trusted proxy right-to-left `X-Forwarded-For`), serta dashboard `ADMIN`, `INSTRUCTOR`, `PROMOTER`, dan `STUDENT` (`/admin`, `/portal-saya`).
- **Operasional Admin**: KPI target 8 minggu pertama, verifikasi Transfer/QRIS manual + buku besar komisi referral atomik, pelacakan backup/restore klien LMS, rencana konten mingguan, roadmap, dan sinkronisasi Moodle Web Services yang idempotent.

### Fitur Infrastruktur Moodle (`infra/`)
- Stack Moodle 5.3 LTS (`PHP 8.4-FPM`, `PostgreSQL 17`, `Nginx 1.27`, `Cron` 1 menit).
- Konfigurasi development (`infra/docker-compose.yml` + `nginx.conf`) dan production HTTPS (`infra/docker-compose.prod.yml` + `nginx.prod.conf` dengan TLS 1.2/1.3, HSTS, redirect HTTP→HTTPS, penutupan port host `5432`).
- Bootstrap & migrasi non-destruktif role PostgreSQL (`bootstrap-postgres-roles.sh`, `migrate-postgres-roles.sh`).
- Skrip kustomisasi UI/UX EduCore (`infra/scripts/apply-moodle-ui.php`) berbasis `PORTAL_URL`.
- Backup konsisten (`backup-daily.sh` + `manifest.json` + `SHA256SUMS`), uji pemulihan nyata (`test-restore.sh`), serta uji negatif deteksi kegagalan (`test-backup-failure.sh`).
- Prototype multi-tenant terisolasi (`provision-tenant.sh` + `infra/proxy/docker-compose.proxy.yml`) dengan network database `internal: true`.

---

## 4. Struktur Folder Penting

```text
Project-EduLearning/
├── .github/workflows/        # portal-ci.yml, infra-ci.yml, security-scan.yml (Gitleaks repo-wide)
├── docs/                     # CREDENTIAL-ROTATION-RUNBOOK.md, BACKUP-RESTORE-RUNBOOK.md, INTEGRATION-MOODLE.md, PRIVACY-AND-DATA-RETENTION.md, PRODUCTION-READINESS-REPORT.md
├── infra/
│   ├── docs/                 # ADMIN-GUIDE.md & ROADMAP.md
│   ├── proxy/                # docker-compose.proxy.yml (reverse proxy multi-tenant prototype)
│   ├── scripts/              # init-moodle.sh, apply-moodle-ui.php, bootstrap-postgres-roles.sh, migrate-postgres-roles.sh, backup-daily.sh, test-restore.sh, test-backup-failure.sh, provision-tenant.sh, load-test.mjs
│   ├── .env.example          # Template variabel infrastruktur
│   ├── docker-compose.yml    # Stack dasar / development
│   ├── docker-compose.prod.yml # Override production HTTPS & tutup port 5432
│   ├── Dockerfile.php        # PHP 8.4-FPM + ekstensi wajib Moodle 5.3 + Composer
│   ├── nginx.conf            # Config Nginx development (HTTP)
│   ├── nginx.prod.conf       # Config Nginx production (HTTPS + redirect)
│   └── php.ini               # max_input_vars=5000, opcache, limit upload 256M
└── portal/
    ├── prisma/               # schema.prisma, migrations/, seed.ts, migrate-sqlite-to-pg.ts, backfill-toefl-tokens.ts
    ├── src/                  # App Router pages, API routes, DTO, auth, rate-limit, validation, moodle client
    ├── tests/                # Unit tests (security.test.ts) & HTTP integration tests (api-integration.test.ts)
    └── .env.example          # Template variabel portal
```

---

## 5. Persyaratan Instalasi & Environment Variables

### Prasyarat
- Node.js 22+ & npm
- Docker & Docker Compose v2
- PostgreSQL 17 & Redis 7 (opsional Redis untuk deployment Portal multi-instance)
- Git & OpenSSL

### Konfigurasi Environment Variables
1. Salin `infra/.env.example` menjadi `infra/.env` dan isi `POSTGRES_SUPERUSER_PASSWORD`, `MOODLE_DB_PASSWORD`, `PORTAL_DB_PASSWORD`, `MOODLE_ADMIN_PASS`, `MOODLE_WWWROOT`, dan `PORTAL_URL`.
2. Salin `portal/.env.example` menjadi `portal/.env`:
   - `DATABASE_URL`: koneksi role `educore_portal_user` pada database `educore_portal`.
   - `AUTH_SECRET`: string acak minimal 32 karakter (`openssl rand -base64 32`), tanpa placeholder/nilai berulang.
   - `REDIS_URL`, `TRUST_PROXY`, `TRUSTED_PROXY_IPS`, `COOKIE_SECURE`: pengaturan rate limiting terdistribusi & reverse proxy tepercaya.
   - `NEXT_PUBLIC_MOODLE_URL`, `MOODLE_BASE_URL`, `MOODLE_WS_TOKEN`, `MOODLE_STUDENT_ROLE_ID`: integrasi Moodle REST Web Services.
   - `ENABLE_DEV_SEED`, `SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD`: khusus development lokal (seed ditolak otomatis bila `NODE_ENV=production`).

> **Peringatan Rotasi Kredensial**: Jangan pernah memasukkan password, API token, atau `.env` ke Git. Seluruh nilai kredensial awal dari commit `7491dda` (`main`) wajib dirotasi penuh mengikuti [docs/CREDENTIAL-ROTATION-RUNBOOK.md](./docs/CREDENTIAL-ROTATION-RUNBOOK.md).

---

## 6. Menjalankan Development Environment

### A. Menjalankan Infrastruktur Moodle (`infra/`)
```bash
git clone --depth 1 --branch MOODLE_503_STABLE https://github.com/moodle/moodle.git infra/moodle-src
cd infra
cp .env.example .env
docker compose up -d --build
bash scripts/bootstrap-postgres-roles.sh
docker exec lms-php84-fpm bash /usr/local/bin/init-moodle.sh
```
Untuk menerapkan UI/UX EduCore dan 7 kelas contoh di Moodle:
```bash
docker cp scripts/apply-moodle-ui.php lms-php84-fpm:/tmp/apply-moodle-ui.php
docker exec -e PORTAL_URL=http://localhost:3000 lms-php84-fpm php /tmp/apply-moodle-ui.php
```

### B. Database, Migrations & Menjalankan Portal (`portal/`)
```bash
cd portal
cp .env.example .env
npm ci
npx prisma generate
npx prisma migrate deploy
npm run dev
```
*(Opsional di development lokal)* Seed data sintetis `.example`:
```bash
# Pastikan ENABLE_DEV_SEED=true, SEED_ADMIN_PASSWORD, dan SEED_DEMO_PASSWORD terisi (>= 12 karakter)
npm run db:seed
```

---

## 7. Dokumentasi API Portal Ringkas

| Endpoint | Metode | Akses | Ringkasan |
|---|---|---|---|
| `/api/health` | `GET` | Publik | Status kesehatan portal, PostgreSQL & backend rate limiter |
| `/api/auth/login` | `POST` | Publik (Rate Limited) | Autentikasi bcrypt + cookie sesi `HttpOnly` (`__Host-` bila HTTPS) |
| `/api/auth/logout` | `POST` | Autentikasi | Menghapus cookie sesi |
| `/api/auth/me` | `GET` | Autentikasi | Profil pengguna aktif |
| `/api/courses` | `GET` | Publik (`?all=true` khusus `ADMIN`) | Katalog kelas aktif tanpa email pengajar |
| `/api/courses` / `[id]` | `POST` / `PATCH` | `ADMIN` / `INSTRUCTOR` pemilik | Tambah atau ubah kelas (whitelist field ketat sesuai peran) |
| `/api/enrollments` | `POST` | Publik (Rate Limited) | Daftar kelas, anti-duplikasi concurrent (`409`), terbitkan `lookupToken` |
| `/api/enrollments?code=&token=` | `GET` | Pemilik token / Akun / `ADMIN` | Status pendaftaran (DTO disamarkan) |
| `/api/enrollments/[id]` | `PATCH` | Pemilik token (bukti bayar) / `ADMIN` | Kirim bukti bayar (`403` untuk perubahan status oleh peserta) atau verifikasi admin + komisi atomik + sync Moodle |
| `/api/toefl` | `GET` / `POST` | Publik (Rate Limited) | Simulasi TOEFL internal: kode 128-bit + `verificationToken` (non-ETS) |
| `/api/lms` / `[id]` | `GET` / `POST` / `PATCH` | Publik (`POST`), `ADMIN` (`PATCH`) | Pengajuan demo/sewa LMS & pembaruan status tervalidasi whitelist/strict boolean |
| `/api/admin/*` | `GET` / `POST` / `PATCH` | `ADMIN` | Overview KPI, settings, content, roadmap, commissions, `moodle-sync` |

---

## 8. Backup, Restore & Multi-Tenant
- **Backup harian**: `bash infra/scripts/backup-daily.sh` (snapshot konsisten DB Moodle, DB Portal, `infra_moodle_data`, `manifest.json`, `SHA256SUMS` lengkap, retensi, opsional `rclone`).
- **Uji pemulihan & kegagalan**: `bash infra/scripts/test-restore.sh` & `bash infra/scripts/test-backup-failure.sh`. Lihat [docs/BACKUP-RESTORE-RUNBOOK.md](./docs/BACKUP-RESTORE-RUNBOOK.md).
- **Multi-Tenant (Status: Prototype)**: `bash infra/scripts/provision-tenant.sh create <slug> <domain>`. Wajib uji 2 tenant live + TLS sebelum production.

---

## 9. Testing, CI/CD & Kesiapan Production
```bash
cd portal
npm run typecheck
npm run lint
npm test
npm run build
npm run test:integration   # Memerlukan database test PostgreSQL pada .env.test
```
- **CI Workflows**: `.github/workflows/portal-ci.yml` (dengan PostgreSQL 17 & Redis 7), `.github/workflows/infra-ci.yml` (validasi Compose dev/prod, `nginx -t` dev/prod, PHP lint, Dockerfile check, dan negative backup test), serta `.github/workflows/security-scan.yml` (Gitleaks repo-wide seluruh riwayat Git).
- **Status Kesiapan & Audit Terkini**: Lihat [docs/PRODUCTION-READINESS-REPORT.md](./docs/PRODUCTION-READINESS-REPORT.md) dan kebijakan PDP di [docs/PRIVACY-AND-DATA-RETENTION.md](./docs/PRIVACY-AND-DATA-RETENTION.md).
