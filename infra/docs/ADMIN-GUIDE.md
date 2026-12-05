# Panduan Admin & Keamanan Infrastruktur LMS

Dokumen ini disusun berdasarkan **POV Ahli Software Engineer** dan bagian **Hal yang Perlu Dijaga** pada [Ringkasan.pdf](../../Ringkasan.pdf).

## 1. Spesifikasi Teknis Minimum LMS (Moodle 5.3 LTS)
- **Versi LMS**: Moodle 5.3.x LTS (`MOODLE_503_STABLE`, dukungan keamanan hingga 1 Oktober 2029)
- **PHP**: PHP 8.3 atau 8.4 (64-bit), ekstensi wajib `sodium`, `pgsql`, `gd`, `intl`, `zip`, `xml`, `mbstring`, `curl`, `opcache`, `soap`, `exif`
- **Konfigurasi PHP**: `max_input_vars = 5000`, `memory_limit = 512M`, `upload_max_filesize = 256M` (lihat [php.ini](../php.ini))
- **Database**: PostgreSQL 17 terpisah dari database Portal (`educore_portal` vs `moodle_core`)
- **Web Server**: Nginx + PHP-FPM (`client_max_body_size 256M`)
- **Cron**: Wajib berjalan tiap 1 menit (`php /var/www/html/admin/cli/cron.php`)

## 2. Keamanan Server, Environment & HTTPS
1. **Environment & Secret**: Salin `infra/.env.example` menjadi `infra/.env` (`chmod 600`), isi password database & admin yang unik dan kuat. Jangan pernah menggunakan password default atau menaruh `.env` ke Git.
2. **HTTPS Wajib (Production)**: Gunakan [nginx.prod.conf](../nginx.prod.conf) dengan sertifikat TLS valid (Certbot / Let's Encrypt) untuk mengaktifkan TLS 1.2/1.3, HSTS, dan redirect HTTP → HTTPS.
3. **Firewall (UFW)**: Hanya buka port `22` (SSH berbasis key/IP terbatas), `80` (ACME & redirect HTTPS), dan `443` (HTTPS). Port `5432` PostgreSQL wajib di-bind ke `127.0.0.1` / jaringan internal Docker saja.
4. **Autentikasi Dua Langkah (2FA)**: Aktifkan MFA/2FA untuk seluruh akun Admin LMS dan Admin Portal.
5. **Integrasi Moodle Web Services**: Buat role dan token service khusus dengan privilege minimum (`core_user_get_users`, `core_user_create_users`, `enrol_manual_enrol_users`, `core_completion_get_activities_completion_status`).

## 3. Isolasi Klien Sewa (Multi-Tenant Prototype)
- Setiap sekolah/kampus wajib memiliki **stack terisolasi** (container PostgreSQL, Moodledata, Moodle HTML, Nginx vhost, domain, backup, dan kredensial terpisah) menggunakan [provision-tenant.sh](../scripts/provision-tenant.sh):
  ```bash
  ./infra/scripts/provision-tenant.sh create <tenant_slug> <tenant_domain>
  ```
- **Catatan**: Skrip provisioning berstatus **prototype** yang memvalidasi slug/domain dan menyusun Docker Compose terpisah per tenant; uji TLS Let's Encrypt & DNS pada VPS target tetap wajib dilakukan sebelum menjual layanan sewa.

## 4. Backup Harian & Uji Pemulihan Bulanan
- Jalankan [backup-daily.sh](../scripts/backup-daily.sh) setiap hari (cron `02:00 WIB`). Skrip ini mengaktifkan maintenance mode sementara, melakukan dump PostgreSQL Moodle & Portal, mengarsipkan Docker named volume `infra_moodle_data`, membuat checksum `SHA256SUMS`, dan dapat mengirim ke storage luar server via `OFFSITE_REMOTE` (`rclone`).
- Jalankan uji pemulihan bulanan non-destruktif dengan [test-restore.sh](../scripts/test-restore.sh) untuk memverifikasi SHA-256, restore SQL nyata ke database sementara, pengecekan jumlah tabel/baris, serta ekstraksi Moodledata sementara. Catat hasilnya di Dashboard Admin Portal.
- Lihat prosedur detail di [BACKUP-RESTORE-RUNBOOK.md](../../docs/BACKUP-RESTORE-RUNBOOK.md).

## 5. Live Class & Uji Beban
- **Tahap Awal**: Gunakan Google Meet atau Zoom untuk sesi *Mix Tatap Maya* dan *Full Tatap Maya*.
- **Tahap Lanjutan**: BigBlueButton dipasang di server terpisah.
- **Uji Beban**: Jalankan `node infra/scripts/load-test.mjs` atau k6 sebelum menjanjikan kapasitas pengguna ke sekolah/kampus.

## 6. Kepatuhan Merek Dagang, Data Peserta & Batas Layanan
- **Merek Dagang**: Promosikan sebagai **"Layanan Instalasi dan Sewa LMS"**. Ajukan izin tertulis atau kemitraan resmi sebelum memakai merek dagang Moodle dalam materi komersial.
- **Data Peserta & PDP**: Terapkan [PRIVACY-AND-DATA-RETENTION.md](../../docs/PRIVACY-AND-DATA-RETENTION.md). Untuk peserta di bawah umur, wajib ada persetujuan orang tua/wali dan pengumpulan data minimal.
- **Batas Layanan**: Tegaskan bahwa seluruh kelas adalah pendampingan belajar, **bukan joki tugas atau ujian**, dan hasil simulasi TOEFL adalah prediksi internal, **bukan skor resmi ETS**.
