# Panduan Admin & Keamanan Infrastruktur LMS

Dokumen ini disusun berdasarkan **POV Ahli Software Engineer** dan bagian **Hal yang Perlu Dijaga** pada [Ringkasan.pdf](../../Ringkasan.pdf).

## 1. Spesifikasi Teknis Minimum LMS (Moodle 5.3 LTS)
- **Versi LMS**: Moodle 5.3.x LTS (`MOODLE_503_STABLE`, dukungan keamanan hingga 1 Oktober 2029)
- **PHP**: PHP 8.4 (64-bit), ekstensi wajib `sodium`, `pgsql`, `gd`, `intl`, `zip`, `xml`, `mbstring`, `curl`, `opcache`, `soap`, `exif`
- **Konfigurasi PHP**: `max_input_vars = 5000`, `memory_limit = 512M`, `upload_max_filesize = 256M` (lihat [php.ini](../php.ini))
- **Database**: PostgreSQL 17 dengan database dan role non-superuser terpisah antara Moodle (`moodle_core` / `moodle_app`) dan Portal (`educore_portal` / `educore_portal_user`)
- **Web Server**: Nginx 1.27 + PHP-FPM (`client_max_body_size 256M`)
- **Cron**: Wajib berjalan tiap 1 menit (`php /var/www/html/admin/cli/cron.php`)

---

## 2. Pemisahan Database & Role PostgreSQL
| Komponen | Database | Role Aplikasi | Hak Akses |
|---|---|---|---|
| Admin Bootstrap / Restore Drill | `postgres` (kontrol penuh saat bootstrap/drill) | `POSTGRES_SUPERUSER` (`pg_bootstrap`) | Superuser hanya untuk provisioning & restore sementara; **dilarang** dipakai oleh Moodle/Portal |
| Moodle 5.3 LTS | `moodle_core` | `moodle_app` | `NOSUPERUSER NOCREATEDB NOCREATEROLE`, owner penuh hanya pada `moodle_core` |
| EduCore Portal | `educore_portal` | `educore_portal_user` | `NOSUPERUSER NOCREATEDB NOCREATEROLE`, owner penuh hanya pada `educore_portal` |
| Portal Integration Test | `educore_portal_test` | `educore_portal_test_user` | `NOSUPERUSER NOCREATEDB NOCREATEROLE`, owner penuh hanya pada `educore_portal_test` |

- Untuk instalasi volume baru: jalankan `bash infra/scripts/bootstrap-postgres-roles.sh`.
- Untuk volume PostgreSQL lama yang sudah berisi data (`pgdata` dengan role awal superuser): jalankan migrasi role non-destruktif `bash infra/scripts/migrate-postgres-roles.sh`, lalu perbarui `$CFG->dbuser` pada Moodle `config.php` tanpa menghapus data.

---

## 3. Keamanan Server, HTTPS, Reverse Proxy & Rate Limiting
1. **Environment & Secret**: Salin `infra/.env.example` menjadi `infra/.env` (`chmod 600`). Pastikan seluruh kredensial historis dari commit `7491dda` telah dirotasi sesuai [CREDENTIAL-ROTATION-RUNBOOK.md](../../docs/CREDENTIAL-ROTATION-RUNBOOK.md).
2. **Mode Development vs Production Compose**:
   - Development HTTP lokal: `docker compose -f infra/docker-compose.yml up -d` (memakai `nginx.conf`, PostgreSQL hanya di-bind ke `127.0.0.1:5432`).
   - Production HTTPS: `docker compose -f infra/docker-compose.yml -f infra/docker-compose.prod.yml up -d` (memakai `nginx.prod.conf` dengan TLS 1.2/1.3 + HSTS + redirect HTTP→HTTPS pada port `80`/`443` dan menutup port host PostgreSQL `5432` sepenuhnya).
3. **Reverse Proxy & Trusted Proxy Portal**:
   - Reverse proxy production (Nginx/Caddy) wajib meneruskan `X-Real-IP` dan `X-Forwarded-For` dari alamat koneksi asli (`$remote_addr` / `$proxy_add_x_forwarded_for`) serta `X-Forwarded-Proto https`.
   - Di `portal/.env`, aktifkan `TRUST_PROXY="true"` dan isi `TRUSTED_PROXY_IPS` (contoh `127.0.0.1,::1,172.16.0.0/12`) **hanya** bila Portal benar-benar berada di belakang reverse proxy tepercaya; saat `TRUST_PROXY="false"`, header `X-Forwarded-For` dari client diabaikan total agar IP spoofing tidak dapat melewati rate limiting.
   - Untuk deployment multi-instance Portal, isi `REDIS_URL` agar rate limiter memakai backend Redis terdistribusi (`InMemoryRateLimitBackend` hanya dipakai pada development / satu instance).
4. **Firewall (UFW) & 2FA**: Hanya buka port `22`, `80`, dan `443`; aktifkan 2FA untuk seluruh akun Admin LMS & Portal.

---

## 4. Isolasi Klien Sewa (Multi-Tenant — Status: Prototype)
- Setiap sekolah/kampus mendapatkan Compose project terpisah (`educore_<slug>`), network `tenant_internal` (`internal: true`) sehingga reverse proxy pusat (`educore_proxy_net`) **tidak** dapat mengakses database PostgreSQL tenant, serta konfigurasi vhost Nginx di `infra/proxy/tenants.d/<slug>.conf`:
  ```bash
  ./infra/scripts/provision-tenant.sh create <tenant_slug> <tenant_domain>
  ./infra/scripts/provision-tenant.sh disable <tenant_slug>   # hentikan layanan, data aman
  ./infra/scripts/provision-tenant.sh remove <tenant_slug> --confirm
  ```
- **Status Prototype**: Belum dinyatakan production-ready sebelum minimal dua tenant live lolos uji isolasi jaringan/DB/file serta routing TLS end-to-end dengan domain & sertifikat valid.

---

## 5. Backup Harian & Uji Pemulihan Bulanan
- Jalankan `bash infra/scripts/backup-daily.sh` setiap hari (cron `02:00 WIB`).
- Jalankan `bash infra/scripts/test-restore.sh` minimal bulanan serta `bash infra/scripts/test-backup-failure.sh` untuk memverifikasi deteksi kegagalan komponen.
- Detail lengkap tersedia di [BACKUP-RESTORE-RUNBOOK.md](../../docs/BACKUP-RESTORE-RUNBOOK.md).

---

## 6. Live Class, Uji Beban & Kepatuhan
- Gunakan Google Meet/Zoom pada tahap awal; BigBlueButton di server terpisah pada tahap lanjut.
- Jalankan `node infra/scripts/load-test.mjs` pada server target sebelum menjanjikan kapasitas ke sekolah/kampus.
- Terapkan [PRIVACY-AND-DATA-RETENTION.md](../../docs/PRIVACY-AND-DATA-RETENTION.md), batas layanan *pendampingan belajar bukan joki*, dan disclaimer non-ETS untuk simulasi TOEFL.
