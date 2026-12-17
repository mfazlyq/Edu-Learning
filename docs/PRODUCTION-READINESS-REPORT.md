# Laporan Audit, Security Remediation & Production Readiness EduCore

- **Repository**: `mfazlyq/Edu-Learning`
- **Branch Kerja**: `hardening/educore-production-readiness`
- **Tanggal Audit Lanjutan**: 13 Desember 2026
- **Kondisi Production Readiness**: **READY FOR LOCAL DEVELOPMENT (NOT READY FOR PRODUCTION)** — Seluruh perbaikan aplikasi Portal, migrasi PostgreSQL + constraint concurrency, keamanan API/TOEFL/cookie, konfigurasi HTTPS Compose, backup & restore drill lengkap, serta unit/integration testing telah lulus verifikasi lokal, **namun** masih terdapat prasyarat lingkungan live/VPS (`NOT TESTED` / `BLOCKED` / `DEFERRED`) sebelum layak menerima trafik production nyata.

---

## 1. Ringkasan Eksekutif & Arsitektur Terbaru

Pada tahap lanjutan ini, sistem diperkuat tanpa membangun ulang aplikasi maupun menghapus fitur bisnis dan UI/UX yang telah berjalan:
1. **Credential & Seed Remediation**:
   - `portal/prisma/seed.ts` kini menolak dijalankan pada `NODE_ENV=production` tanpa bypass, mewajibkan `ENABLE_DEV_SEED=true`, mewajibkan `SEED_ADMIN_PASSWORD` dan `SEED_DEMO_PASSWORD` (>= 12 karakter) tanpa fallback password acak, memakai email sintetis `.example`, dan tidak menimpa password existing.
   - Menghapus fallback/referensi `@educore.local` serta `http://localhost:8080` yang tidak semestinya di konfigurasi dan `apply-moodle-ui.php` (sekaligus memperbaiki bug nowdoc sehingga `{$safePortalUrl}` terinterpolasi benar).
   - Menambahkan [docs/CREDENTIAL-ROTATION-RUNBOOK.md](./CREDENTIAL-ROTATION-RUNBOOK.md) untuk rotasi kredensial historis commit `7491dda`.
2. **Session, Proxy & Rate Limiting**:
   - `portal/src/lib/auth.ts` memvalidasi lengkap `iat`, `exp`, `role`, `userId`, `email`, serta hanya mengenakan cookie prefix `__Host-` ketika request benar-benar `Secure`, `Path=/`, tanpa `Domain`, dan melalui HTTPS.
   - `portal/src/lib/rate-limit.ts` menambahkan abstraksi `RateLimitBackend` dengan implementasi `RedisRateLimitBackend` (jika `REDIS_URL` diset) dan `InMemoryRateLimitBackend` sebagai fallback single-instance/development dengan pembersihan bucket kedaluwarsa, menghash identifier sensitif pada key, dan menegakkan `TRUST_PROXY` + `TRUSTED_PROXY_IPS` (right-to-left parsing) agar `X-Forwarded-For` palsu tidak bisa melewati pembatasan request.
3. **API Privacy, Validasi Ketat & Concurrency Integrity**:
   - **TOEFL (`/api/toefl`, `/toefl`)**: Menggunakan `certificateCode` 128-bit (`TOEFL-SIM-YYYY-<32hex>`) + `verificationToken` 192-bit terpisah (disimpan hashed SHA-256 pada `verificationHash`), mendukung opsional masa berlaku `verificationExpiresAt` (`410 Gone` saat kedaluwarsa), pembatasan anti-brute-force per IP & per kode, pesan `404` seragam anti-enumeration, serta kompatibilitas sertifikat pendek lama via verifikasi email (`?email=`).
   - **Validasi API & RBAC**: Menambahkan helper terpusat pada `portal/src/lib/validation.ts` (`assertAllowedKeys`, `parseStrictBoolean`, `parseIntInRange`, `parseEnum`, `parseOptionalHttpUrl`) ke endpoint enrollments, courses, lms, dan admin, mencegah manipulasi harga/field terlarang, serta memastikan instruktur hanya bisa mengubah jadwal/tautan kelas miliknya sendiri.
   - **Concurrency Enrollment & Komisi**: Menambahkan migrasi PostgreSQL `20261205120000_hardening_constraints` dengan partial unique index `"Enrollment_active_unique_idx"` (termasuk layanan `courseId IS NULL` via `COALESCE`), menangani pelanggaran unique constraint sebagai HTTP `409`, serta menggunakan `commissionLedger.upsert` yang atomik dan idempotent.
4. **Pemisahan Role PostgreSQL, HTTPS Compose, Backup/Restore & CI**:
   - Memisahkan role `POSTGRES_SUPERUSER` vs role aplikasi non-superuser (`moodle_app`, `educore_portal_user`, `educore_portal_test_user`) dengan skrip `bootstrap-postgres-roles.sh` (idempotent) dan `migrate-postgres-roles.sh` (non-destruktif untuk volume existing).
   - Menambahkan `infra/docker-compose.prod.yml` untuk mode production HTTPS (`nginx.prod.conf` port `80`/`443` + penutupan port host `5432`).
   - Memperketat `backup-daily.sh` dan `test-restore.sh` agar gagal jika komponen wajib hilang, menghasilkan `manifest.json` + checksum `SHA256SUMS` untuk seluruh arsip & `config-nonsecret`, memulihkan nyata ke database sementara, dan memverifikasinya lewat `test-backup-failure.sh`.
   - Menambahkan workflow repository-wide `.github/workflows/security-scan.yml` (Gitleaks tanpa filter path), serta memperluas `portal-ci.yml` dan `infra-ci.yml`.

---

## 2. Matriks Status Verifikasi Aktual

| Area | Pemeriksaan | Status | Hasil Observasi Nyata |
|---|---|---|---|
| **Portal App** | TypeScript (`npm run typecheck`) | **PASS** | `tsc --noEmit` keluar kode `0` setelah perubahan akhir |
| **Portal App** | ESLint (`npm run lint`) | **PASS** | `No ESLint warnings or errors` |
| **Portal App** | Unit Tests (`npm test`) | **PASS** | `10/10` test pada `3` suite lulus (`security.test.ts`: auth, `__Host-` cookie, rate limit + Redis mock, IP spoofing, validasi ketat, DTO privacy, non-ETS) |
| **Portal App** | Integration Tests (`npm run test:integration`) | **PASS** | `8/8` test lulus terhadap PostgreSQL `educore_portal_test` (role non-superuser `rolsuper=false`, concurrent duplicate `201/409`, atomic commission, RBAC admin/instructor/student, TOEFL 128-bit/token/expiry/legacy/429, login X-Forwarded-For spoofing -> `429`) |
| **Portal App** | Production Build (`npm run build`) | **PASS** | `next build` sukses mengompilasi 15 route App Router & API |
| **Portal Seed** | Penolakan Production & Missing Env | **PASS** | Teruji langsung: `NODE_ENV=production` dan `SEED_ADMIN_PASSWORD=""` keduanya gagal sesuai rancangan |
| **Database** | Prisma Migrations (`migrate deploy`) | **PASS** | `20261205120000_hardening_constraints` sukses pada `educore_portal` & `educore_portal_test` tanpa menghapus data (`User=6`, `Course=7`, `Enrollment=3`, `ToeflAttempt=1`) |
| **Database** | PostgreSQL Role Separation (`pgdata` existing) | **PARTIAL** | Role portal (`educore_portal_user`, `educore_portal_test_user`) terkonfirmasi `rolsuper=false`; pada `pgdata` lokal existing, `moodle_admin` masih `rolsuper=true` (skrip migrasi non-destruktif `migrate-postgres-roles.sh` siap dijalankan saat pemeliharaan DB) |
| **Infra** | Shell Script Syntax (`bash -n`) & Line Ending | **PASS** | Seluruh `7` skrip `.sh` di `infra/scripts/` valid tanpa CRLF |
| **Infra** | Docker Compose (`dev`, `prod`, `proxy`) | **PASS** | `docker compose ... config -q` sukses untuk seluruh konfigurasi |
| **Infra** | Nginx Config (`nginx -t` Dev & Prod HTTPS) | **PASS** | `nginx -t` sukses pada `nginx.conf` maupun `nginx.prod.conf` (dengan sertifikat TLS self-signed fixture) |
| **Infra** | PHP Syntax (`php -l apply-moodle-ui.php`) | **PASS** | `No syntax errors detected` di container PHP 8.4 (`lms-php84-fpm`) |
| **Infra** | `docker build --check -f infra/Dockerfile.php` | **BLOCKED (Lokal)** | Gagal lokal karena jaringan Docker host mengalami `x509: certificate signed by unknown authority` ke `auth.docker.io`; divalidasi di CI GitHub Actions |
| **Backup/Restore** | `backup-daily.sh` + `test-restore.sh` + `test-backup-failure.sh` | **PASS** | Negative test gagal sesuai ekspektasi (`exit=1`); backup & restore drill nyata memverifikasi `SHA256SUMS` (11 file), `moodle_db` (`tables=499`, `mdl_user=3`, `mdl_course=8`), `portal_db` (`tables=13`, `User=6`, `Course=7`), dan `moodledata.tar.gz` (`39` item), lalu membersihkan DB/folder uji |
| **Runtime Lokal** | Portal (`localhost:3000`) & Moodle (`localhost:8080`) | **PASS** | `/api/health` HTTP `200` (`database: "connected"`), Moodle HTTP `200`, container `lms-nginx`, `lms-php84-fpm`, `lms-cron`, `lms-postgres-17` aktif |
| **Security Audit** | Dependency Audit (`npm audit`) | **PARTIAL** | Ditemukan `6` advisory (`deepmerge-ts` & `effect` pada dev CLI `@prisma/config`; `postcss` pada `next@15.5.29` build CSS). `npm audit fix` non-breaking tidak menaikkan versi karena batas major Prisma 6 / Next 15 (`postcss` hanya perbaikan breaking di `next@16.5.0`, berisiko rendah karena hanya memproses CSS build tepercaya) |
| **Redis** | Rate Limit Terdistribusi Live (`REDIS_URL`) | **NOT TESTED** | Abstraksi & mock test lulus; belum dijalankan terhadap server Redis live |
| **Moodle Sync** | REST WS Live (`MOODLE_WS_TOKEN`) & Progress | **NOT TESTED** | Alur `PENDING_CONFIG` & concurrency lock tersedia; panggilan live ke server Moodle menunggu penerbitan `MOODLE_WS_TOKEN` |
| **Moodle SSO** | Single Sign-On (`auth_oauth2` / `auth_userkey`) | **DEFERRED** | Evaluasi terdokumentasi di `docs/INTEGRATION-MOODLE.md`; belum diimplementasikan |
| **Multi-Tenant** | Isolasi 2 Tenant Live & Proxy TLS Routing | **PARTIAL (Prototype)** | Pembuatan `smatest02`, validasi compose (`tenant_internal` + `educore_proxy_net`), proxy vhost, dan penghapusan bersih lulus; uji jaringan/DB/routing live 2 tenant sekaligus belum dijalankan (`NOT TESTED`) |
| **Production Live** | TLS Let's Encrypt Domain Nyata & `load-test.mjs` VPS | **NOT TESTED** | Memerlukan VPS, DNS domain publik, dan sertifikat ACME live |
| **Kredensial Lama** | Rotasi Kredensial Historis Commit `7491dda` | **BLOCKED (Manual)** | Harus dilakukan operator sebelum rilis sesuai `docs/CREDENTIAL-ROTATION-RUNBOOK.md` |

---

## 3. Checklist Sebelum Deployment Production

1. **Rotasi Kredensial Penuh**: Eksekusi semua langkah pada [docs/CREDENTIAL-ROTATION-RUNBOOK.md](./CREDENTIAL-ROTATION-RUNBOOK.md) untuk database, admin, `AUTH_SECRET`, dan token Moodle; pertimbangkan pembersihan riwayat Git secara terpisah dengan persetujuan pemilik repository.
2. **Migrasi Role Moodle Non-Superuser**: Jalankan `bash infra/scripts/migrate-postgres-roles.sh` pada PostgreSQL target agar Moodle tidak memakai role superuser, dan pastikan `portal/.env` serta `infra/.env` menggunakan role masing-masing.
3. **Aktifkan Production HTTPS & Redis**: Jalankan `docker compose -f infra/docker-compose.yml -f infra/docker-compose.prod.yml up -d` dengan sertifikat TLS Let's Encrypt valid, isi `REDIS_URL`, `TRUST_PROXY="true"`, dan `TRUSTED_PROXY_IPS` pada server Portal.
4. **Aktifkan Moodle Web Services & Uji End-to-End**: Isi `MOODLE_BASE_URL`, `MOODLE_WS_TOKEN`, dan `MOODLE_STUDENT_ROLE_ID` terverifikasi, lalu uji sinkronisasi akun, enrolment, dan progress terhadap container Moodle live.
5. **Uji Beban & Off-Site Backup**: Jalankan `node infra/scripts/load-test.mjs` pada VPS target, aktifkan `OFFSITE_REMOTE` terenkripsi (`rclone`), dan jadwalkan `backup-daily.sh` + `test-restore.sh` bulanan.
