# Runbook Backup, Uji Pemulihan & Rollback EduCore

## 1. Backup Harian (`infra/scripts/backup-daily.sh`)
Skrip melakukan snapshot konsisten:
1. Mengaktifkan Moodle maintenance mode sementara (`php admin/cli/maintenance.php --enable`), otomatis dinonaktifkan kembali melalui `trap EXIT`.
2. Dump PostgreSQL Moodle (`moodle_core` -> `moodle_db.sql.gz`) dan PostgreSQL Portal (`educore_portal` -> `portal_db.sql.gz`).
3. Mengarsipkan Docker named volume `infra_moodle_data` (`moodledata.tar.gz`) tanpa cache sementara.
4. Menyalin konfigurasi non-secret (`docker-compose.yml`, `nginx*.conf`, `php.ini`, `schema.prisma`).
5. Menghasilkan `SHA256SUMS` dan menerapkan permission `600` pada seluruh file backup.
6. Opsional: mengirim ke off-site storage (`OFFSITE_REMOTE` via `rclone`) dan menghapus backup lokal lebih tua dari `RETENTION_DAYS` (default 14 hari).

Jalankan manual:
```bash
bash infra/scripts/backup-daily.sh
```

## 2. Uji Pemulihan Bulanan (`infra/scripts/test-restore.sh`)
Skrip non-destruktif ini wajib dijalankan minimal 1x/bulan:
1. Memilih folder `daily_*` terbaru.
2. Memverifikasi `sha256sum -c SHA256SUMS` dan integritas arsip `.gz` / `.tar.gz`.
3. Membuat database sementara (`restore_drill_moodle_*` dan `restore_drill_portal_*`).
4. Melakukan `psql` restore nyata dan memverifikasi tabel serta jumlah baris (`mdl_user`, `mdl_course`, `User`, `Course`).
5. Mengekstrak `moodledata.tar.gz` ke folder `/tmp/...` dan memastikan file terekstrak.
6. Membersihkan database dan folder sementara melalui `trap EXIT`.

Jalankan manual:
```bash
bash infra/scripts/test-restore.sh
```

## 3. Prosedur Restore Production Manual (Darurat)
> **PERINGATAN**: Lakukan hanya saat terjadi kegagalan sistem yang mengharuskan pemulihan penuh, dan pastikan layanan aplikasi dihentikan sementara.

1. Verifikasi checksum arsip backup target:
   ```bash
   cd /path/to/backup/daily_YYYYMMDD_HHMMSS
   sha256sum -c SHA256SUMS
   ```
2. Hentikan container `php-fpm`, `nginx`, `cron`, dan aplikasi Portal agar tidak ada penulisan baru ke database.
3. Restore database Moodle ke database target yang baru/bersih:
   ```bash
   gunzip -c moodle_db.sql.gz | docker exec -i lms-postgres-17 psql -v ON_ERROR_STOP=1 -U "$MOODLE_DB_USER" -d "$MOODLE_DB_NAME"
   ```
4. Restore database Portal:
   ```bash
   gunzip -c portal_db.sql.gz | docker exec -i lms-postgres-17 psql -v ON_ERROR_STOP=1 -U "$PORTAL_DB_USER" -d "$PORTAL_DB_NAME"
   ```
5. Restore volume `infra_moodle_data`:
   ```bash
   docker run --rm -v infra_moodle_data:/target -v "$(pwd):/backup:ro" alpine:3.20 sh -c "rm -rf /target/* && tar -xzf /backup/moodledata.tar.gz -C /target"
   ```
6. Nyalakan kembali container dan jalankan `php /var/www/html/admin/cli/purge_caches.php` serta `npx prisma migrate status` di `portal/`.

## 4. Prosedur Rollback Migrasi Database Portal (SQLite <-> PostgreSQL)
1. File SQLite sebelum migrasi tetap disimpan utuh sebagai cadangan lokal di `portal/prisma/dev.db` dan `portal/prisma/dev.db.bak`.
2. Jika migrasi Prisma pada PostgreSQL gagal sebelum rilis:
   - Jangan jalankan perintah destruktif pada database aktif.
   - Pulihkan snapshot `portal_db.sql.gz` terbaru sebelum migrasi, lalu kembalikan kode ke commit sebelumnya (`git checkout <tag/commit>`).
