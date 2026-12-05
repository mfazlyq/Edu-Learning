# Laporan Audit, Hardening & Kesiapan Production EduCore

- **Repository**: `mfazlyq/Edu-Learning`
- **Branch Kerja**: `hardening/educore-production-readiness`
- **Tanggal Audit**: 5 Desember 2026
- **Status Umum**: **TIDAK SIAP DEPLOYMENT PRODUCTION LANGSUNG** — Seluruh lapisan kode aplikasi, database PostgreSQL + Prisma migrations, backup/restore drill, pengujian otomatis, dan CI/CD telah lulus verifikasi lokal, **namun** masih terdapat prasyarat infrastruktur VPS/production yang bersifat `NOT TESTED` / `DEFERRED` (TLS certificate live, `MOODLE_WS_TOKEN` live, rotasi kredensial historis commit `7491dda`, dan load testing kapasitas VPS target).

---

## 1. Ringkasan Perubahan Utama

1. **Security Hardening & Penghapusan Hardcoded Credentials**:
   - Menghapus fallback `AUTH_SECRET` dan password demo dari `portal/src/lib/auth.ts`, `portal/src/app/login/page.tsx`, `portal/prisma/seed.ts`, `README.md`, `infra/docker-compose.yml`, `infra/scripts/init-moodle.sh`, dan `infra/scripts/provision-tenant.sh`.
   - Memaksa `AUTH_SECRET` minimal 32 karakter acak dan menolak nilai placeholder (termasuk mendeteksi hash SHA-256 placeholder lama).
   - Menambahkan rate limiting anti-brute-force/spam (`portal/src/lib/rate-limit.ts`), validasi input & batas payload JSON (`portal/src/lib/validation.ts`), serta pencatatan `AuditLog`.
2. **Privasi API & Perlindungan Data Pribadi**:
   - Menambahkan `lookupToken` kriptografis 192-bit (disimpan sebagai hash SHA-256 `lookupTokenHash`) untuk akses `GET /api/enrollments` & `PATCH /api/enrollments/[id]`.
   - Memblokir `?all=true` di `GET /api/courses` untuk non-admin dan menghapus `instructor.email` dari response publik (`toPublicCourseDto`).
   - Menyamarkan email, telepon, dan nama pada DTO publik (`toPublicEnrollmentDto`, `toPublicToeflVerificationDto`) serta menyembunyikan `liveLink`/`lmsCourseUrl` sebelum status `VERIFIED`/`FREE`.
   - Menegaskan disclaimer non-ETS pada endpoint dan tampilan `/toefl`.
3. **Database PostgreSQL & Transaksi**:
   - Memigrasikan schema Prisma portal dari SQLite ke **PostgreSQL** terpisah (`educore_portal` & `educore_portal_test`, terpisah dari `moodle_core`) dengan Prisma migration resmi (`portal/prisma/migrations/20261205000000_init_postgresql/`).
   - Menyiapkan migrasi data non-destruktif (`portal/prisma/migrate-sqlite-to-pg.ts`) dan menjaga cadangan `dev.db` / `dev.db.bak`.
   - Menerapkan kalkulasi harga server-side, pencegahan duplicate active enrollment (`409 Conflict`), serta transaksi atomik `prisma.$transaction` untuk pendaftaran, verifikasi pembayaran, dan pencatatan `CommissionLedger`.
4. **Moodle Infrastructure, HTTPS, Backup & Restore**:
   - Memperbaiki `infra/docker-compose.yml` (mewajibkan env vars via `infra/.env`, binding PostgreSQL ke `127.0.0.1`, healthcheck).
   - Menambahkan `infra/nginx.prod.conf` (TLS 1.2/1.3, HSTS, redirect HTTP → HTTPS) dan memblokir akses publik ke `/vendor/`, `composer.*`, `config.php`, dan `/dataroot/`.
   - Mengubah `infra/scripts/apply-moodle-ui.php` agar memakai `PORTAL_URL` dari environment variable (bukan `localhost:3000`).
   - Memperbaiki `infra/scripts/backup-daily.sh` (maintenance mode sementara, dump Moodle DB + Portal DB, arsip Docker named volume `infra_moodle_data`, checksum `SHA256SUMS`, permission `600`, retensi).
   - Mengimplementasikan pemulihan nyata pada `infra/scripts/test-restore.sh` (cek SHA-256, restore SQL nyata ke DB sementara, cek tabel/baris, ekstraksi Moodledata sementara, cleanup).
5. **Multi-Tenant & Integrasi Portal–Moodle**:
   - Memperketat `infra/scripts/provision-tenant.sh` dengan validasi regex slug/domain, arsitektur Compose project terpisah per tenant, `chmod 600` `.env`, dan rollback otomatis — tetap berstatus **Prototype** hingga diuji dengan DNS & sertifikat TLS live.
   - Membangun fondasi integrasi Moodle REST Web Services (`portal/src/lib/moodle.ts`, `MoodleSyncLog`, `/api/admin/moodle-sync`, `/api/health`).
6. **Git Hygiene, Testing & CI/CD**:
   - Memperbarui `.gitignore` dan `.gitattributes` (`*.sh` `LF`).
   - Menambahkan 8 unit test (`portal/tests/security.test.ts`) dan 9 integration test HTTP + PostgreSQL (`portal/tests/api-integration.test.ts`).
   - Menambahkan GitHub Actions workflows (`.github/workflows/portal-ci.yml`, `.github/workflows/infra-ci.yml`).

---

## 2. Matriks Verifikasi & Status Kesiapan

| Area | Pemeriksaan | Status | Bukti / Catatan Observasi |
|---|---|---|---|
| **Application** | TypeScript (`npm run typecheck`) | **PASS** | `tsc --noEmit` keluar kode `0` setelah edit terakhir |
| **Application** | ESLint (`npm run lint`) | **PASS** | `No ESLint warnings or errors` setelah edit terakhir |
| **Application** | Production Build (`npm run build`) | **PASS** | 15/15 route App Router & API terkompilasi |
| **Testing** | Unit Tests (`tests/security.test.ts`) | **PASS** | 8/8 lulus (auth, rate limit, validation, DTO privacy, non-ETS) |
| **Testing** | Integration Tests (`tests/api-integration.test.ts`) | **PASS** | 9/9 lulus terhadap PostgreSQL `educore_portal_test` |
| **Database** | Prisma PostgreSQL Migration & Data Migration | **PASS** | `prisma migrate deploy` sukses; `migrate-sqlite-to-pg.ts` menyalin Users=6, Courses=7, Enrollments=3, Leads=2, TOEFL=1 |
| **Moodle Infra** | `docker compose config -q` & `nginx -t` | **PASS** | Validasi sintaks compose & Nginx development (`nginx.conf`) sukses |
| **Moodle Infra** | `bash -n` & `php -l` pada skrip | **PASS** | Seluruh 4 skrip `.sh` dan `apply-moodle-ui.php` bebas syntax error |
| **Backup/Restore** | `backup-daily.sh` & `test-restore.sh` nyata | **PASS** | Backup DB Moodle + Portal + volume `infra_moodle_data` + SHA-256 valid; restore uji memverifikasi `tables=499`, `mdl_user=3`, `mdl_course=8`, `User=6`, `Course=7`, dan 48 item Moodledata |
| **Security** | Secret Scan File Terlacak (terbaru) | **PASS** | Pemindaian pola password/secret lama di seluruh file source aktif mengembalikan 0 temuan |
| **Security** | Kredensial Historis Commit `7491dda` (`main`) | **ACTION REQUIRED** | Pernah ter-commit di `main`; wajib rotasi seluruh kredensial/secret sebelum deployment |
| **HTTPS Production** | `infra/nginx.prod.conf` dengan TLS Live | **NOT TESTED** | Konfigurasi tersedia, namun belum diuji terhadap domain & sertifikat Let's Encrypt live |
| **Moodle Integration** | REST WS Sync dengan Token Live (`MOODLE_WS_TOKEN`) | **NOT TESTED** | Alur `PENDING_CONFIG` teruji di integration test; panggilan REST WS ke server Moodle live menunggu konfigurasi token WS |
| **Moodle Integration** | Single Sign-On (SSO) | **DEFERRED** | Evaluasi didokumentasikan (`auth_oauth2` / `auth_userkey`); belum diaktifkan |
| **Multi-Tenant** | `provision-tenant.sh` generate & validasi Compose | **PASS (Prototype)** | Pembuatan & penghapusan tenant uji `smatest01` + `docker compose config -q` lulus; provisioning domain/TLS di VPS production **NOT TESTED** |
| **Performance** | Load Test Kapasitas VPS Production (`load-test.mjs`) | **NOT TESTED** | Belum dijalankan terhadap server VPS target |

---

## 3. Daftar File yang Diubah / Ditambahkan
- **Root & CI**: `.gitignore`, `.gitattributes`, `README.md`, `.github/workflows/portal-ci.yml`, `.github/workflows/infra-ci.yml`
- **Docs**: `docs/PRIVACY-AND-DATA-RETENTION.md`, `docs/INTEGRATION-MOODLE.md`, `docs/BACKUP-RESTORE-RUNBOOK.md`, `docs/PRODUCTION-READINESS-REPORT.md`, `infra/docs/ADMIN-GUIDE.md`, `infra/docs/ROADMAP.md`
- **Portal DB & Tests**: `portal/prisma/schema.prisma`, `portal/prisma/migrations/migration_lock.toml`, `portal/prisma/migrations/20261205000000_init_postgresql/migration.sql`, `portal/prisma/seed.ts`, `portal/prisma/migrate-sqlite-to-pg.ts`, `portal/.env.example`, `portal/.eslintrc.json`, `portal/package.json`, `portal/package-lock.json`, `portal/tests/security.test.ts`, `portal/tests/api-integration.test.ts`
- **Portal App & Lib**: `portal/src/lib/{auth.ts,rate-limit.ts,validation.ts,dto.ts,moodle.ts}`, `portal/src/app/api/{health/route.ts,auth/login/route.ts,auth/logout/route.ts,courses/route.ts,courses/[id]/route.ts,enrollments/route.ts,enrollments/[id]/route.ts,lms/route.ts,lms/[id]/route.ts,toefl/route.ts,admin/overview/route.ts,admin/settings/route.ts,admin/content/route.ts,admin/roadmap/route.ts,admin/commissions/route.ts,admin/moodle-sync/route.ts}`, `portal/src/app/{login/page.tsx,cek-pendaftaran/page.tsx,toefl/page.tsx,daftar/page.tsx,layout.tsx,lms/page.tsx}`, `portal/src/components/{RegistrationFormClient.tsx,AdminDashboardClient.tsx}`
- **Infra**: `infra/.env.example`, `infra/docker-compose.yml`, `infra/nginx.conf`, `infra/nginx.prod.conf`, `infra/scripts/{init-moodle.sh,apply-moodle-ui.php,backup-daily.sh,test-restore.sh,provision-tenant.sh}`

---

## 4. Risiko Tersisa & Rekomendasi Wajib Sebelum Go-Live
1. **Rotasi Kredensial (KRITIS)**: Ganti seluruh password DB (`moodle_core`, `educore_portal`), password admin Moodle/Portal, dan `AUTH_SECRET` sebelum deployment production karena nilai awal pernah tercatat di riwayat commit `7491dda` pada `main`.
2. **Rate Limiter Terdistribusi**: `portal/src/lib/rate-limit.ts` berbasis memori proses tunggal. Jika menjalankan >1 replica Next.js di production, pindahkan penyimpanan bucket ke Redis atau WAF/reverse proxy.
3. **Sertifikat TLS & Domain Nyata**: Pasang sertifikat Let's Encrypt dan uji `infra/nginx.prod.conf` pada domain production sebenarnya.
4. **Aktifkan Moodle Web Services & Uji End-to-End**: Terbitkan `MOODLE_WS_TOKEN` dengan hak akses minimum dan uji sinkronisasi akun + enrolment + progress terhadap container Moodle live.
5. **Uji Beban & Monitoring**: Jalankan `infra/scripts/load-test.mjs` atau k6 pada VPS target, aktifkan off-site backup `rclone`, serta pasang pemantauan uptime/alerting.
