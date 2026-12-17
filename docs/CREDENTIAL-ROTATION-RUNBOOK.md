# Runbook Rotasi Kredensial Historis EduCore

Dokumen ini merupakan prosedur wajib untuk merotasi seluruh kredensial dan secret yang pernah tercatat dalam riwayat Git commit awal (`7491dda` pada branch `main`), sekaligus prosedur rotasi berkala di lingkungan staging maupun production.

> **PERINGATAN KEAMANAN**: Menghapus kredensial dari commit terbaru **tidak** menghapus nilai tersebut dari riwayat Git sebelumnya. Seluruh nilai kredensial/secret dari commit `7491dda` (`README.md`, `portal/prisma/seed.ts`, `portal/src/lib/auth.ts`, `infra/docker-compose.yml`, `infra/scripts/init-moodle.sh`) harus dianggap sudah terekspos publik dan **wajib dirotasi penuh** sebelum layanan terhubung ke internet atau dipakai oleh pengguna nyata.

---

## 1. Daftar Kredensial Historis yang Wajib Dirotasi

| Komponen | Lokasi Eksposur Awal (`7491dda`) | Status di Source Code Aktif | Tindakan Wajib |
|---|---|---|---|
| **Password DB Moodle (`moodle_core`)** | `infra/docker-compose.yml`, `infra/scripts/init-moodle.sh`, `README.md` | Dihapus; wajib via env var | Rotasi password role DB Moodle & migrasi ke role non-superuser |
| **Password DB Portal (`educore_portal` & test)** | `portal/.env.example`, environment lokal | Dihapus; wajib via `DATABASE_URL` | Rotasi password `educore_portal_user` & `educore_portal_test_user` |
| **Password Admin Moodle** | `infra/scripts/init-moodle.sh`, `README.md` | Dihapus; wajib via `MOODLE_ADMIN_PASS` | Ganti password akun admin Moodle + aktifkan 2FA |
| **Password Akun Demo / Admin Portal** | `portal/prisma/seed.ts`, `README.md` | Dihapus; seed butuh `ENABLE_DEV_SEED=true` + env | Reset `passwordHash` seluruh akun lama di tabel `"User"` |
| **`AUTH_SECRET` Portal** | `portal/src/lib/auth.ts` (fallback lama) | Fallback dihapus; minimal 32 karakter acak | Generate `AUTH_SECRET` baru (`openssl rand -base64 32`) |
| **Moodle Web Services Token (`MOODLE_WS_TOKEN`)** | Jika pernah diterbitkan di environment uji | Hanya dari env var | Revoke token lama di Moodle & terbitkan token baru berhak minimum |

---

## 2. Urutan Rotasi Tanpa Memutus Layanan

### A. Rotasi Password Database PostgreSQL (Moodle & Portal)
Pastikan backup terbaru sudah tersedia (`bash infra/scripts/backup-daily.sh`) sebelum mengubah kredensial database.

1. Buat password kuat baru yang berbeda untuk setiap role:
   ```bash
   openssl rand -base64 24
   ```
2. Ubah password role PostgreSQL **tanpa** menulis password di riwayat shell atau file SQL Git:
   ```bash
   docker exec -it lms-postgres-17 psql -U "${POSTGRES_SUPERUSER}" -d postgres -c "\password moodle_app"
   docker exec -it lms-postgres-17 psql -U "${POSTGRES_SUPERUSER}" -d postgres -c "\password educore_portal_user"
   docker exec -it lms-postgres-17 psql -U "${POSTGRES_SUPERUSER}" -d postgres -c "\password educore_portal_test_user"
   ```
3. Perbarui file environment secara aman (`chmod 600`):
   - `infra/.env`: perbarui `MOODLE_DB_PASSWORD` (serta `POSTGRES_SUPERUSER_PASSWORD` bila digunakan).
   - `portal/.env` (dan secret manager production): perbarui `DATABASE_URL` dengan password baru `educore_portal_user`.
   - `portal/.env.test`: perbarui `DATABASE_URL` dengan password baru `educore_portal_test_user`.
4. Untuk instance Moodle yang sudah terpasang (`config.php` di volume `moodle_html`), perbarui `$CFG->dbpass` agar selaras dengan `MOODLE_DB_PASSWORD` baru (atau via env/config reload), lalu restart `php-fpm` & `cron`:
   ```bash
   docker compose -f infra/docker-compose.yml restart php-fpm cron
   ```

### B. Rotasi Password Admin & Pengguna Portal
1. Untuk akun Admin/Pengajar/Promoter/Peserta yang sudah ada di PostgreSQL `educore_portal`:
   - Buat hash `bcryptjs` (cost >= 12) secara lokal tanpa mencetak password plaintext ke log permanen, lalu update kolom `"passwordHash"` untuk setiap user lama yang berasal dari data awal, **atau** minta pengguna mengganti sandi segera.
2. Pastikan akun administrator memiliki kata sandi unik (>= 16 karakter) dan tidak memakai email `.local` pada environment production.

### C. Rotasi Password Admin Moodle
1. Gunakan CLI resmi Moodle di dalam container `php-fpm` (jangan lewat query SQL langsung):
   ```bash
   docker exec -it lms-php84-fpm php /var/www/html/admin/cli/reset_password.php
   ```
   Masukkan username admin dan password acak baru yang berbeda dari password Portal dan password DB.
2. Perbarui `MOODLE_ADMIN_PASS` di `infra/.env` (atau hapus setelah instalasi awal selesai jika tidak lagi diperlukan untuk provisioning).
3. Pastikan **2FA (Multi-Factor Authentication)** aktif di Moodle (`Site administration -> Plugins -> Admin tools -> Multi-factor authentication`).

### D. Rotasi `AUTH_SECRET` Portal
1. Hasilkan secret baru minimal 32 karakter acak:
   ```bash
   openssl rand -base64 32
   ```
2. Simpan ke `AUTH_SECRET` di `portal/.env` / secret manager server production.
3. Restart server Next.js Portal.
4. **Efek yang diharapkan**: Seluruh cookie sesi HMAC-SHA256 yang diterbitkan dengan secret lama **otomatis menjadi tidak valid** (pengguna harus login ulang dengan kredensial yang baru).

### E. Rotasi `MOODLE_WS_TOKEN`
1. Buka Moodle (`Site administration -> Server -> Web services -> Manage tokens`).
2. Hapus/revoke seluruh token lama yang dipakai Portal.
3. Buat token baru hanya untuk akun service berhak minimum (`svc_educore_portal`).
4. Perbarui `MOODLE_WS_TOKEN` pada environment server Portal dan restart Portal.

---

## 3. Verifikasi Pasca-Rotasi

Jalankan pemeriksaan berikut setelah rotasi selesai:
1. **Kesehatan Portal & DB**:
   ```bash
   curl -sS http://127.0.0.1:3000/api/health
   ```
   Pastikan `status: "ok"` dan `database: "connected"`.
2. **Validasi Penolakan Sesi Lama**: Pastikan cookie sesi sebelum rotasi `AUTH_SECRET` mendapat respons `401` / diarahkan ke `/login`, sedangkan login ulang dengan password baru berhasil.
3. **Kesehatan Moodle & Cron**:
   ```bash
   docker exec lms-php84-fpm php /var/www/html/admin/cli/cron.php
   ```
   Pastikan tidak ada error koneksi database PostgreSQL.
4. **Backup dengan Kredensial Baru**:
   ```bash
   bash infra/scripts/backup-daily.sh
   bash infra/scripts/test-restore.sh
   ```
   Pastikan backup dan restore drill selesai dengan status lulus.

---

## 4. Opsi Pembersihan Riwayat Git (Hanya Dengan Persetujuan Eksplisit)

> **Catatan**: Pekerjaan hardening di branch `hardening/educore-production-readiness` **tidak** melakukan rewrite riwayat Git atau `git push --force` secara otomatis.

Apabila repository `mfazlyq/Edu-Learning` tetap bersifat publik dan pemilik repository menginginkan penghapusan string historis dari commit `7491dda` setelah seluruh kredensial di atas dirotasi:
1. Koordinasikan pemeliharaan dengan seluruh kontributor karena rewrite history mengubah SHA seluruh commit.
2. Gunakan `git filter-repo` (lebih direkomendasikan daripada `git filter-branch`) dengan file `--replace-text` pada clone mirror terpisah setelah mendapat persetujuan pemilik repo.
3. Lakukan `git push --force` hanya setelah mendapat persetujuan eksplisit pemilik repository, dan segera minta seluruh kolaborator melakukan re-clone.
4. Setelah bersih, aktifkan/pertahankan workflow Gitleaks pada `.github/workflows/security-scan.yml` agar tidak ada secret baru yang masuk ke riwayat Git.
