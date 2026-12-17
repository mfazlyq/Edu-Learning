# Runbook Backup, Uji Pemulihan & Rollback EduCore

## 1. Sasaran RPO, RTO & Keamanan Backup
- **RPO (Recovery Point Objective)**: Maksimal **24 jam** (snapshot harian terotomatisasi pukul `02:00 WIB`). Untuk lalu lintas tinggi, kombinasikan dengan WAL archiving PostgreSQL.
- **RTO (Recovery Time Objective)**: Estimasi **30–60 menit** untuk pemulihan DB Moodle, DB Portal, dan volume `moodledata` ke host pengganti yang bersih.
- **Keamanan Arsip**: Seluruh file backup dibuat dengan `umask 077` dan `chmod 600` (direktori `700`), tidak menyalin file `.env` atau private key TLS, serta disarankan disinkronkan via `rclone` ke remote storage terenkripsi (`crypt` / server-side KMS).

---

## 2. Backup Harian (`infra/scripts/backup-daily.sh`)
Skrip melakukan snapshot konsisten dengan validasi komponen wajib:
1. Memastikan container `lms-postgres-17`, database `moodle_core`, database `educore_portal`, dan Docker named volume `infra_moodle_data` tersedia (gagal non-zero bila salah satu hilang).
2. Mengaktifkan Moodle maintenance mode sementara (`php admin/cli/maintenance.php --enable`); otomatis dinonaktifkan kembali melalui `trap EXIT` termasuk saat terjadi error.
3. Dump PostgreSQL Moodle (`moodle_core` -> `moodle_db.sql.gz`) menggunakan role Moodle dan PostgreSQL Portal (`educore_portal` -> `portal_db.sql.gz`) menggunakan role/operator terpisah tanpa menaruh password di argumen CLI.
4. Mengarsipkan Docker named volume `infra_moodle_data` (`moodledata.tar.gz`) tanpa cache/session sementara, lalu segera menguji integritas `gzip -t` / `tar -tzf`.
5. Menyalin konfigurasi non-secret (`docker-compose.yml`, `docker-compose.prod.yml`, `Dockerfile.php`, `nginx.conf`, `nginx.prod.conf`, `php.ini`, `schema.prisma`) ke `config-nonsecret/`.
6. Menghasilkan `manifest.json` (timestamp, komponen, ukuran byte, status) serta `SHA256SUMS` yang mencakup **seluruh file arsip, manifest, dan konfigurasi non-secret**.
7. Opsional mengirim ke off-site storage (`OFFSITE_REMOTE` via `rclone`) dan menjalankan retensi lokal (`RETENTION_DAYS`, default 14 hari) hanya setelah backup baru sukses tanpa menimpa snapshot lama.

> **Catatan Batasan Konsistensi Snapshot**: Mode maintenance menunda penulisan web Moodle selama dump Moodle & Moodledata, sedangkan dump `educore_portal` dieksekusi sekuensial melalui snapshot transaksional `pg_dump`. Jika terjadi penulisan transaksi Portal tepat di antara kedua dump tersebut, sinkronisasi ulang `MoodleSyncLog` disarankan setelah pemulihan.

Jalankan manual:
```bash
bash infra/scripts/backup-daily.sh
```

---

## 3. Uji Pemulihan & Uji Kegagalan (`test-restore.sh` & `test-backup-failure.sh`)
Skrip non-destruktif ini wajib dijalankan minimal 1x/bulan:
1. Memilih folder `daily_*` terbaru.
2. Memastikan seluruh file wajib ada (`SHA256SUMS`, `manifest.json`, `moodle_db.sql.gz`, `portal_db.sql.gz`, `moodledata.tar.gz`, dan `config-nonsecret/`).
3. Memverifikasi `sha256sum -c SHA256SUMS` pada seluruh file serta integritas `gzip -t` / `tar -tzf`.
4. Membuat database sementara terisolasi (`restore_drill_moodle_*` dan `restore_drill_portal_*`).
5. Melakukan `psql` restore nyata dan memverifikasi jumlah tabel serta baris (`mdl_user`, `mdl_course`, `"User"`, `"Course"`).
6. Mengekstrak `moodledata.tar.gz` ke direktori `/tmp/...` sementara dan memastikan file terekstrak.
7. Membersihkan database dan folder sementara melalui `trap EXIT` tanpa pernah menyentuh database atau volume production.

Jalankan manual:
```bash
bash infra/scripts/test-restore.sh
bash infra/scripts/test-backup-failure.sh
```

---

## 4. Prosedur Restore Production Manual (Darurat)
> **PERINGATAN**: Lakukan hanya saat terjadi kegagalan sistem yang mengharuskan pemulihan penuh, dan pastikan layanan aplikasi dihentikan sementara.

1. Verifikasi checksum seluruh komponen backup target:
   ```bash
   cd /path/to/backup/daily_YYYYMMDD_HHMMSS
   sha256sum -c SHA256SUMS
   ```
2. Hentikan container `php-fpm`, `nginx`, `cron`, dan aplikasi Portal agar tidak ada penulisan baru ke database.
3. Restore database Moodle ke database target yang baru/bersih:
   ```bash
   gunzip -c moodle_db.sql.gz | docker exec -i -e PGPASSWORD="${POSTGRES_SUPERUSER_PASSWORD}" lms-postgres-17 psql -v ON_ERROR_STOP=1 -U "${POSTGRES_SUPERUSER}" -d "${MOODLE_DB_NAME}"
   ```
4. Restore database Portal:
   ```bash
   gunzip -c portal_db.sql.gz | docker exec -i -e PGPASSWORD="${POSTGRES_SUPERUSER_PASSWORD}" lms-postgres-17 psql -v ON_ERROR_STOP=1 -U "${POSTGRES_SUPERUSER}" -d "${PORTAL_DB_NAME}"
   ```
5. Restore volume `infra_moodle_data`:
   ```bash
   docker run --rm -v infra_moodle_data:/target -v "$(pwd):/backup:ro" alpine:3.20 sh -c "rm -rf /target/* && tar -xzf /backup/moodledata.tar.gz -C /target"
   ```
6. Jalankan kembali `bash infra/scripts/bootstrap-postgres-roles.sh` bila role baru dibuat, nyalakan container, lalu jalankan `php /var/www/html/admin/cli/purge_caches.php` dan `npx prisma migrate status` di `portal/`.

---

## 5. Prosedur Rollback Migrasi Database Portal (SQLite <-> PostgreSQL)
1. File SQLite sebelum migrasi tetap disimpan utuh sebagai cadangan lokal di `portal/prisma/dev.db` dan `portal/prisma/dev.db.bak`.
2. Jika migrasi Prisma pada PostgreSQL gagal sebelum rilis:
   - Jangan jalankan perintah destruktif pada database aktif.
   - Pulihkan snapshot `portal_db.sql.gz` terbaru sebelum migrasi, lalu kembalikan kode ke commit sebelumnya (`git checkout <tag/commit>`).
