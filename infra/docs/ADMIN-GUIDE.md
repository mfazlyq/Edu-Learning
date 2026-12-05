# Panduan Admin & Keamanan Infrastruktur LMS

Dokumen ini disusun berdasarkan **POV Ahli Software Engineer** dan bagian **Hal yang Perlu Dijaga** pada `Ringkasan.pdf`.

## 1. Spesifikasi Teknis Minimum LMS (Moodle 5.3 LTS)
- **Versi LMS**: Moodle 5.3.x LTS (target 5.3.2+, dukungan keamanan hingga 1 Oktober 2029)
- **PHP**: PHP 8.3 atau 8.4 (64-bit), ekstensi wajib `sodium`, `pgsql`, `gd`, `intl`, `zip`, `xml`, `mbstring`, `curl`, `opcache`, `soap`
- **Konfigurasi PHP**: `max_input_vars = 5000` (lihat `infra/php.ini`)
- **Database**: PostgreSQL 17 (atau MariaDB 11.4 / MySQL 8.4)
- **Web Server**: Nginx + PHP-FPM
- **Cron**: Wajib berjalan tiap 1 menit (`php admin/cli/cron.php`)

## 2. Keamanan Server & Aplikasi
1. **HTTPS Wajib**: Gunakan Certbot / Let's Encrypt di Nginx sebelum membuka akses publik.
2. **Firewall (UFW)**: Hanya buka port `22` (SSH dibatasi IP/Key), `80` (redirect HTTPS), dan `443` (HTTPS). Tutup port `5432` (PostgreSQL) dari publik.
3. **Autentikasi Dua Langkah (2FA)**: Aktifkan MFA/2FA untuk seluruh akun Admin LMS dan Admin Portal EduCore.
4. **Isolasi Klien Sewa**: Setiap sekolah/kampus wajib memiliki direktori instalasi, `moodledata`, dan database PostgreSQL 17 terpisah (gunakan `./scripts/provision-tenant.sh`).

## 3. Backup Harian & Uji Pemulihan Bulanan
- Jalankan `./scripts/backup-daily.sh` tiap hari dan kirim salinan ke storage luar server (`OFFSITE_REMOTE` via `rclone`).
- Lakukan uji pemulihan setiap bulan dengan `./scripts/test-restore.sh` dan catat tanggalnya di Dashboard Admin Portal.

## 4. Live Class & Uji Beban
- **Tahap Awal**: Gunakan Google Meet atau Zoom untuk sesi *Mix Tatap Maya* dan *Full Tatap Maya*.
- **Tahap Lanjutan**: BigBlueButton dipasang di server terpisah.
- **Uji Beban**: Jalankan `node infra/scripts/load-test.mjs` atau k6 sebelum menjanjikan kapasitas pengguna ke sekolah/kampus.

## 5. Kepatuhan Merek Dagang, Data Peserta & Batas Layanan
- **Merek Dagang**: Promosikan sebagai **"Layanan Instalasi dan Sewa LMS"**. Ajukan izin tertulis atau kemitraan resmi sebelum memakai merek dagang Moodle dalam materi komersial.
- **Data Peserta & PDP**: Siapkan perjanjian layanan kepemilikan data, backup, dan perlindungan data pribadi. Untuk peserta di bawah umur, wajib ada persetujuan orang tua/wali dan hanya kumpulkan data seperlunya.
- **Batas Layanan**: Tegaskan bahwa seluruh kelas adalah pendampingan belajar, **bukan joki tugas atau ujian**.
