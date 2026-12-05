# Dokumentasi Arsitektur Integrasi Portal EduCore & Moodle 5.3 LTS

## 1. Prinsip Desain
- **Pemisahan Database**: Portal (`educore_portal`) dan Moodle (`moodle_core`) menggunakan database terpisah. Portal tidak pernah menulis langsung ke tabel internal `mdl_*` Moodle; seluruh sinkronisasi dilakukan melalui Moodle REST Web Services API (`webservice/rest/server.php`).
- **Idempotensi & Audit**: Setiap percobaan sinkronisasi dicatat pada tabel `MoodleSyncLog` dan status `Enrollment.moodleEnrolStatus` (`NOT_SYNCED`, `PENDING_CONFIG`, `SYNCED`, `UNENROLLED`, `FAILED`).

## 2. Status Fitur Integrasi Saat Ini

| Komponen Integrasi | Status | Penjelasan Teknis |
|---|---|---|
| Pemetaan Kursus (`Course.moodleCourseId`) | **Aktif (Siap)** | Skema, seed, dan admin API menyimpan referensi ID course Moodle (`2..8`). |
| Sinkronisasi Akun & Enrolment (`portal/src/lib/moodle.ts`) | **Siap secara kode, `PENDING_CONFIG` bila token belum diisi** | Dipicu otomatis saat admin memverifikasi pembayaran (`PATCH /api/enrollments/[id]`) atau manual via `POST /api/admin/moodle-sync`. Menggunakan `createpassword=1` pada `core_user_create_users` sehingga password plaintext tidak pernah dikirim/disimpan. |
| Retry & Log Sinkronisasi (`MoodleSyncLog`) | **Aktif** | Admin Dashboard menampilkan status `moodleEnrolStatus` dan tombol `Sync Moodle`. |
| Progress Pembelajaran (`fetchMoodleCourseCompletion`) | **Implementasi Client Tersedia (`NOT TESTED` terhadap WS token live)** | Memanggil `core_completion_get_activities_completion_status` dengan token service privilege minimum. |
| Single Sign-On (SSO) | **Belum Aktif (`DEFERRED`)** | Sengaja tidak memakai parameter URL tidak bertanda tangan / token statis. Opsi produksi yang direkomendasikan dijelaskan di bawah. |

## 3. Langkah Mengaktifkan Web Services di Server Moodle
1. Masuk ke Moodle Admin (`Site administration -> Server -> Web services -> Overview`):
   - Aktifkan **Web services** dan protokol **REST**.
2. Buat akun service khusus (misal `svc_educore_portal`) dengan role terbatas hanya pada fungsi berikut:
   - `core_user_get_users`
   - `core_user_create_users`
   - `enrol_manual_enrol_users`
   - `core_completion_get_activities_completion_status`
3. Terbitkan token WS dan isi ke environment server portal (jangan ke Git):
   - `MOODLE_BASE_URL="https://lms.example.com"`
   - `MOODLE_WS_TOKEN="<token_dari_moodle>"`

## 4. Evaluasi Mekanisme SSO (Tahap Lanjutan)
Untuk SSO yang aman di production, gunakan salah satu dari dua opsi standar berikut:
1. **OIDC / OAuth 2 Identity Provider (Direkomendasikan)**: Jadikan Identity Provider terpusat (misal Keycloak / Auth0 / Google Workspace) sebagai sumber login bersama bagi Portal Next.js dan plugin bawaan Moodle `auth_oauth2`.
2. **Signed Short-Lived Assertion (`auth_userkey`)**: Jika Portal menjadi IdP utama, gunakan plugin resmi Moodle `auth_userkey` atau endpoint bertanda tangan HMAC/JWT berumur pendek (< 60 detik) + HTTPS wajib — **jangan pernah** mengirim password atau token permanen melalui query string URL.
