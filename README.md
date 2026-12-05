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
    User["Peserta / Pengajar / Admin"] -->|HTTPS| Portal["EduCore Portal (Next.js 15)"]
    User -->|HTTPS| Nginx["Nginx Reverse Proxy / TLS"]
    Portal --> PortalDB[("PostgreSQL 17: educore_portal")]
    Portal -.->|"Moodle REST WS (Idempotent Sync)"| Nginx
    Nginx -->|FastCGI| PHP["PHP 8.4-FPM (Moodle 5.3 LTS)"]
    Cron["Moodle Cron (60s)"] --> PHP
    PHP --> MoodleDB[("PostgreSQL 17: moodle_core")]
    PHP --> MoodleData[("Volume moodle_data")]
    Backup["backup-daily.sh + SHA256SUMS"] --> MoodleDB
    Backup --> PortalDB
    Backup --> MoodleData
```

### Pemisahan Database & Komponen
- **Portal Database (`educore_portal`)**: Menyimpan data bisnis EduCore (pengguna portal, kelas, pendaftaran, pembayaran, komisi referral, TOEFL simulasi, prospek lembaga, log audit, dan log sinkronisasi Moodle).
- **Moodle Database (`moodle_core`)**: Terpisah sepenuhnya untuk operasional LMS Moodle 5.3 LTS.
- **Moodle Core**: Tidak disimpan di Git; di-clone ke `infra/moodle-src/` (branch `MOODLE_503_STABLE`) dan dijalankan melalui Linux named volume `moodle_html`.

---

## 3. Fitur Utama

### Fitur Portal (`portal/`)
- **Publik**: Beranda & tabel 3 konsep belajar, katalog filter kelas (`/kelas`), pendaftaran terpadu + persetujuan orang tua/wali (peserta <18 tahun) + komitmen anti-joki (`/daftar`), cek status terproteksi `lookupToken` (`/cek-pendaftaran`), simulasi TOEFL ITP internal + verifikasi sertifikat (`/toefl`), serta halaman B2B sekolah/kampus (`/lms`).
- **Autentikasi & RBAC**: Login session HMAC-SHA256 (`HttpOnly`, `SameSite=Lax`, `Secure` di production), rate limiting anti-brute-force, serta dashboard untuk `ADMIN`, `INSTRUCTOR`, `PROMOTER`, dan `STUDENT` (`/admin`, `/portal-saya`).
- **Operasional Admin**: KPI target 8 minggu pertama, verifikasi Transfer/QRIS manual, buku besar komisi referral otomatis, pelacakan backup/restore klien LMS, rencana konten mingguan, roadmap, dan sinkronisasi Moodle Web Services.

### Fitur Infrastruktur Moodle (`infra/`)
- Stack Moodle 5.3 LTS (`PHP 8.4-FPM`, `PostgreSQL 17`, `Nginx 1.27`, `Cron` 1 menit).
- Konfigurasi HTTPS production (`infra/nginx.prod.conf`) dengan redirect HTTP → HTTPS dan header keamanan.
- Skrip kustomisasi UI/UX EduCore (`infra/scripts/apply-moodle-ui.php`) berbasis environment variable `PORTAL_URL`.
- Backup konsisten dengan maintenance mode, SHA-256 checksum (`backup-daily.sh`), dan uji pemulihan nyata (`test-restore.sh`).
- Prototype provisioning tenant terisolasi per lembaga (`provision-tenant.sh`).

---

## 4. Teknologi & Struktur Folder

- **Portal**: Next.js 15, React 19, TypeScript, Tailwind CSS, Prisma ORM 6, PostgreSQL 17, `bcryptjs`, `tsx` + `node:test`.
- **LMS Infra**: Moodle 5.3.2 LTS (`MOODLE_503_STABLE`), PHP 8.4-FPM, PostgreSQL 17, Nginx 1.27, Docker Compose, Bash.

```text
Project-EduLearning/
├── .github/workflows/        # CI Portal & Infra + Gitleaks secret scan
├── docs/                     # Kebijakan privasi, integrasi Moodle, runbook & laporan readiness
├── infra/
│   ├── docs/                 # ADMIN-GUIDE.md & ROADMAP.md
│   ├── scripts/              # init-moodle.sh, apply-moodle-ui.php, backup-daily.sh, test-restore.sh, provision-tenant.sh, load-test.mjs
│   ├── .env.example          # Template variabel infrastruktur
│   ├── docker-compose.yml    # Stack PostgreSQL 17, PHP-FPM, Nginx, Cron
│   ├── Dockerfile.php        # PHP 8.4-FPM + ekstensi wajib Moodle 5.3 + Composer
│   ├── nginx.conf            # Config Nginx development (HTTP)
│   ├── nginx.prod.conf       # Config Nginx production (HTTPS + redirect)
│   └── php.ini               # max_input_vars=5000, opcache, limit upload 256M
└── portal/
    ├── prisma/               # schema.prisma (PostgreSQL), migrations/, seed.ts, migrate-sqlite-to-pg.ts
    ├── src/                  # App Router pages, API routes, DTO, auth, rate-limit, validation, moodle client
    ├── tests/                # Unit tests (security.test.ts) & HTTP integration tests (api-integration.test.ts)
    └── .env.example          # Template variabel portal
```

---

## 5. Persyaratan Instalasi & Environment Variables

### Prasyarat
- Node.js 22+ & npm
- Docker & Docker Compose v2
- PostgreSQL 17 (dapat memakai container `lms-postgres-17` dengan database & user terpisah `educore_portal` atau server PostgreSQL khusus)
- Git & OpenSSL

### Konfigurasi Environment Variables
1. Salin `portal/.env.example` menjadi `portal/.env` dan isi seluruh nilai placeholder:
   - `DATABASE_URL`: koneksi PostgreSQL khusus portal (misal database `educore_portal`, **jangan** pakai database Moodle).
   - `AUTH_SECRET`: string acak minimal 32 karakter (`openssl rand -base64 32`). Aplikasi menolak berjalan jika kosong/lemah.
   - `NEXT_PUBLIC_MOODLE_URL` & `MOODLE_BASE_URL`: domain LMS (contoh `https://lms.example.com`).
   - `MOODLE_WS_TOKEN`: token Moodle Web Services (opsional hingga REST WS aktif).
   - `ENABLE_DEV_SEED`: set `true` **hanya** di development lokal saat menjalankan seed data sintetis; jangan aktifkan di production.
2. Salin `infra/.env.example` menjadi `infra/.env` dan isi `MOODLE_DB_PASSWORD`, `MOODLE_ADMIN_PASS`, `MOODLE_WWWROOT`, dan `PORTAL_URL`.

> **Peringatan Rotasi Kredensial**: Jangan pernah memasukkan password, API token, nomor rekening asli, atau `.env` ke Git. Seluruh kredensial demo/default dari iterasi awal sebelum hardening wajib dirotasi sebelum deployment production.

---

## 6. Menjalankan Development Environment

### A. Menjalankan Infrastruktur Moodle (`infra/`)
```bash
git clone --depth 1 --branch MOODLE_503_STABLE https://github.com/moodle/moodle.git infra/moodle-src
cd infra
cp .env.example .env
# Edit infra/.env dengan password kuat yang unik
docker compose up -d --build
docker exec lms-php84-fpm bash /usr/local/bin/init-moodle.sh
```
Untuk menerapkan UI/UX EduCore dan 7 kelas contoh di Moodle:
```bash
docker cp scripts/apply-moodle-ui.php lms-php84-fpm:/tmp/apply-moodle-ui.php
docker exec -e PORTAL_URL=http://localhost:3000 lms-php84-fpm php /tmp/apply-moodle-ui.php
```

### B. Database, Migrations & Menjalankan Portal (`portal/`)
Pastikan database PostgreSQL `educore_portal` sudah dibuat dengan role terpisah dari Moodle:
```bash
cd portal
cp .env.example .env
# Edit portal/.env (DATABASE_URL, AUTH_SECRET >= 32 karakter)
npm ci
npx prisma generate
npx prisma migrate deploy
```
*(Opsional di development lokal)* Isi data sintetis:
```bash
# Set ENABLE_DEV_SEED=true, SEED_ADMIN_PASSWORD, SEED_DEMO_PASSWORD di .env
npm run db:seed
```
Migrasi non-destruktif jika sebelumnya memakai SQLite `prisma/dev.db`:
```bash
npx tsx prisma/migrate-sqlite-to-pg.ts
```
Jalankan portal:
```bash
npm run dev
```

---

## 7. Dokumentasi API Portal Ringkas

| Endpoint | Metode | Akses | Ringkasan |
|---|---|---|---|
| `/api/health` | `GET` | Publik | Status kesehatan portal & koneksi PostgreSQL |
| `/api/auth/login` | `POST` | Publik (Rate Limited) | Autentikasi bcrypt + cookie sesi `HttpOnly` |
| `/api/auth/logout` | `POST` | Autentikasi | Menghapus session cookie |
| `/api/auth/me` | `GET` | Autentikasi | Mengambil profil pengguna aktif |
| `/api/courses` | `GET` | Publik (`?all=true` khusus `ADMIN`) | Katalog kelas aktif tanpa email pengajar |
| `/api/courses` / `[id]` | `POST` / `PATCH` | `ADMIN` / `INSTRUCTOR` pemilik | Tambah atau ubah kelas |
| `/api/enrollments` | `POST` | Publik (Rate Limited) | Daftar kelas, validasi persetujuan, terbitkan `lookupToken` |
| `/api/enrollments?code=&token=` | `GET` | Pemilik token / `ADMIN` | Status pendaftaran (DTO disamarkan) |
| `/api/enrollments/[id]` | `PATCH` | Pemilik token (bukti bayar) / `ADMIN` | Kirim bukti bayar atau verifikasi admin + komisi + sync Moodle |
| `/api/toefl` | `GET` / `POST` | Publik (Rate Limited) | Simulasi TOEFL internal & verifikasi hasil (non-ETS) |
| `/api/lms` / `[id]` | `GET` / `POST` / `PATCH` | Publik (`POST`), `ADMIN` (`PATCH`) | Pengajuan demo/sewa LMS & pelacakan backup/restore |
| `/api/admin/*` | `GET` / `POST` / `PATCH` | `ADMIN` | Overview KPI, settings, content, roadmap, commissions, `moodle-sync` |

---

## 8. Backup, Restore & Multi-Tenant
- **Backup harian**: `./infra/scripts/backup-daily.sh` (snapshot konsisten DB Moodle, DB Portal, volume `infra_moodle_data`, checksum `SHA256SUMS`, retensi & opsional `rclone`). Lihat [docs/BACKUP-RESTORE-RUNBOOK.md](./docs/BACKUP-RESTORE-RUNBOOK.md).
- **Uji pemulihan (non-destruktif)**: `./infra/scripts/test-restore.sh` (validasi SHA-256, restore SQL nyata ke database sementara, verifikasi tabel/baris, ekstraksi arsip Moodledata sementara, lalu pembersihan).
- **Multi-Tenant (Status: Prototype)**: `./infra/scripts/provision-tenant.sh create <slug> <domain>` menyiapkan direktori Compose, PostgreSQL, Moodledata, dan vhost HTTPS terisolasi di `infra/tenants/<slug>/`. Memerlukan sertifikat TLS dan DNS valid sebelum dipakai di production.

---

## 9. Integrasi Portal–Moodle
Detail status aktif, konfigurasi `MOODLE_WS_TOKEN`, evaluasi SSO, dan batasan integrasi tersedia di [docs/INTEGRATION-MOODLE.md](./docs/INTEGRATION-MOODLE.md).

---

## 10. Testing & CI/CD
```bash
cd portal
npm run typecheck
npm run lint
npm test
npm run build
npm run test:integration   # Memerlukan database test PostgreSQL pada .env.test
```
Workflow CI otomatis tersedia di `.github/workflows/portal-ci.yml` dan `.github/workflows/infra-ci.yml`.

---

## 11. Deployment & Security Considerations
1. Gunakan `infra/nginx.prod.conf` dengan sertifikat TLS valid (Let's Encrypt / reverse proxy TLS) dan blokir port `5432` dari jaringan publik.
2. Pastikan `NODE_ENV=production`, `AUTH_SECRET` unik (>= 32 karakter acak), `NEXT_PUBLIC_ENABLE_DEMO_LOGIN="false"`, dan `ENABLE_DEV_SEED="false"`.
3. Jalankan `npx prisma migrate deploy` (bukan `prisma db push`) saat rilis production.
4. Aktifkan 2FA pada akun Admin Moodle dan ikuti kebijakan merek dagang Moodle serta UU Pelindungan Data Pribadi ([docs/PRIVACY-AND-DATA-RETENTION.md](./docs/PRIVACY-AND-DATA-RETENTION.md)).
5. Tinjau status kesiapan terkini di [docs/PRODUCTION-READINESS-REPORT.md](./docs/PRODUCTION-READINESS-REPORT.md).
