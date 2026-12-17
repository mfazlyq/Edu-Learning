# Panduan Deploy Produksi — Portal PT. Digilearn Technology Indonesia (TOEFL Prediction)

Dokumen ini menjelaskan langkah deploy **EduCore Portal** ke VPS Linux (Ubuntu 22.04/24.04) dengan arsitektur Docker aman: database terisolasi, soal & audio ujian tidak disimpan di GitHub maupun image Docker, dan publikasi melalui HTTPS reverse proxy.

---

## 1. Prasyarat Server (VPS)
- VPS Ubuntu 22.04 / 24.04 (disarankan min. 2 vCPU, 2 GB RAM, 25 GB SSD).
- Docker & Docker Compose v2 terpasang.
- Domain publik aktif (misal `digilearntechnology.id` atau `toefl.domainanda.id`) yang DNS `A` record-nya diarahkan ke IP publik VPS.

---

## 2. Clone Repository & Siapkan File Soal di Luar GitHub
```bash
git clone -b hardening/educore-production-readiness https://github.com/mfazlyq/Edu-Learning.git
cd Edu-Learning/infra
mkdir -p portal-secrets/toefl-audio
```

Dari laptop lokal Anda (Windows PowerShell), unggah file soal dan audio secara terpisah ke VPS menggunakan `scp` (karena file tersebut di-`.gitignore` agar tidak bocor):
```powershell
scp portal\data\toefl-exams.json user@IP_VPS:~/Edu-Learning/infra/portal-secrets/toefl-exams.json
scp -r portal\public\media\toefl-audio\* user@IP_VPS:~/Edu-Learning/infra/portal-secrets/toefl-audio/
```

---

## 3. Buat File Environment Produksi (`infra/.env.portal`)
Jangan gunakan secret lokal atau contoh dari dokumentasi. Buat secret acak baru di VPS (`openssl rand -hex 32`):

```env
PORTAL_POSTGRES_SUPERUSER=educore_pg_super
PORTAL_POSTGRES_SUPERUSER_PASSWORD=<PASSWORD_SUPERUSER_KUAT>
PORTAL_DB_NAME=educore_portal

# Buat user PostgreSQL non-superuser (lihat langkah 4) sebelum menjalankan portal-app
DATABASE_URL=postgresql://educore_portal_user:<PASSWORD_APP_USER_KUAT>@portal-postgres:5432/educore_portal?schema=public
AUTH_SECRET=<HASIL_openssl_rand_hex_32>
COOKIE_SECURE=true
TRUST_PROXY=true
TRUSTED_PROXY_IPS=127.0.0.1,::1,172.16.0.0/12
NEXT_PUBLIC_APP_NAME="PT. Digilearn Technology Indonesia"
PORTAL_TOEFL_DATA_FILE=./portal-secrets/toefl-exams.json
PORTAL_TOEFL_AUDIO_DIR=./portal-secrets/toefl-audio
```

---

## 4. Nyalakan Database, Role Non-Superuser & Migrasi Prisma
1. Jalankan container database dulu:
   ```bash
   docker compose --env-file .env.portal -f docker-compose.portal.yml up -d portal-postgres
   ```
2. Buat role non-superuser `educore_portal_user`:
   ```bash
   docker exec -i digilearn-portal-db psql -U educore_pg_super -d educore_portal <<'SQL'
   CREATE ROLE educore_portal_user WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD '<PASSWORD_APP_USER_KUAT>';
   GRANT ALL PRIVILEGES ON DATABASE educore_portal TO educore_portal_user;
   GRANT ALL ON SCHEMA public TO educore_portal_user;
   SQL
   ```
3. Build & jalankan aplikasi Portal:
   ```bash
   docker compose --env-file .env.portal -f docker-compose.portal.yml up -d --build portal-app
   ```
4. Jalankan migrasi Prisma ke database produksi:
   ```bash
   docker compose --env-file .env.portal -f docker-compose.portal.yml --profile tools run --rm portal-migrate npx prisma migrate deploy
   ```

---

## 5. Buat Akun Admin Pertama & Pengaturan Awal
Buat akun admin langsung ke PostgreSQL produksi memakai skrip `create-admin.ts` (jangan menjalankan `prisma/seed.ts` di produksi):
```bash
docker compose --env-file .env.portal -f docker-compose.portal.yml --profile tools run --rm \
  -e ADMIN_EMAIL="emailadmin@digilearn.id" \
  -e ADMIN_PASSWORD="<PASSWORD_ADMIN_MIN_12_KARAKTER>" \
  portal-migrate npx tsx prisma/create-admin.ts
```
- Login di `https://digilearn.id/login`.
- Masuk ke `https://digilearn.id/admin` -> isi:
  - **WhatsApp Admin** (`628...`), **Bank BCA**, **Nama Pemilik Rekening**, dan **String QRIS** (bila Merchant BCA sudah terbit).
  - Pastikan saklar **Visibilitas Menu Website** mengaktifkan **TOEFL Prediction**, dan menonaktifkan menu lain yang masih dikembangkan.

---

## 6. Pasang HTTPS (Nginx + Certbot Let's Encrypt)
Arahkan Nginx host VPS ke `http://127.0.0.1:3000` dengan header `X-Forwarded-Proto https` dan `X-Forwarded-For`, lalu pasang sertifikat TLS menggunakan `certbot --nginx -d domainanda.id`:
- Port `3000` tidak diekspos langsung ke publik (`127.0.0.1:3000:3000`).
- Cookie `__Host-` aktif otomatis melalui HTTPS dan `Verification Link` sertifikat otomatis memakai `https://domainanda.id/toefl?...`.
