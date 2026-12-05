# Project EduLearning — Sistem Layanan Edukasi & Sewa LMS (EduCore)

Proyek ini dibangun berdasarkan [Ringkasan.pdf](./Ringkasan.pdf) (*Konsep Bisnis Layanan Edukasi dan Moodle*).

## Struktur Proyek
- `portal/` — Aplikasi web portal **EduCore** (Next.js 15, Tailwind CSS, Prisma + SQLite)
- `infra/` — Konfigurasi infrastruktur **Moodle 5.3 LTS** (Docker Compose, PHP 8.4-FPM, PostgreSQL 17, Nginx, Cron 1 menit), skrip isolasi tenant & backup/restore, skrip UI/UX EduCore (`apply-moodle-ui.php`), serta panduan admin dan roadmap.

---

## 1. Menjalankan Portal EduCore (`portal/`)
```bash
cd portal
cp .env.example .env
npm install
npx prisma db push
npm run db:seed
npm run dev
```
Buka **http://localhost:3000**.

### Akun Demo Portal (hasil `seed.ts`)
- **Admin**: `admin@educore.id` / `AdminEduCore2026!` (Dashboard `/admin`)
- **Tim Promosi (Referral `ALYA10`)**: `promo.alya@educore.id` / `DemoEduCore2026!`
- **Pengajar TI**: `pengajar.ti@educore.id` / `DemoEduCore2026!`
- **Peserta**: `peserta@educore.id` / `DemoEduCore2026!`

---

## 2. Menjalankan Infrastruktur LMS Moodle 5.3 LTS (`infra/`)
1. Kloning source code Moodle 5.3 LTS (`MOODLE_503_STABLE`):
   ```bash
   git clone --depth 1 --branch MOODLE_503_STABLE https://github.com/moodle/moodle.git infra/moodle-src
   ```
2. Jalankan container Docker dari folder `infra/`:
   ```bash
   cd infra
   docker compose up -d --build
   docker exec lms-php84-fpm bash /usr/local/bin/init-moodle.sh
   ```
3. (Opsional) Terapkan tema UI/UX EduCore & 7 kelas contoh di Moodle:
   ```bash
   docker cp scripts/apply-moodle-ui.php lms-php84-fpm:/tmp/apply-moodle-ui.php
   docker exec lms-php84-fpm php /tmp/apply-moodle-ui.php
   ```
Buka **http://localhost:8080** (login admin Moodle: `admin` / `AdminMoodle2026!`).
