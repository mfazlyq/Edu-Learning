# Dokumentasi Arsitektur Integrasi Portal EduCore & Moodle 5.3 LTS

## 1. Prinsip Desain
- **Pemisahan Database & Role**: Portal (`educore_portal` oleh role non-superuser `educore_portal_user`) dan Moodle (`moodle_core` oleh role non-superuser `moodle_app`) menggunakan database serta hak akses terpisah. Portal tidak pernah mengakses tabel `mdl_*` secara langsung; seluruh integrasi dilakukan melalui Moodle REST Web Services API (`webservice/rest/server.php`).
- **Idempotensi, Concurrency Guard & Audit**: `syncVerifiedEnrollmentToMoodle` menggunakan klaim atomik (`moodleEnrolStatus: "SYNCING"`) agar retry atau klik ganda admin tidak memicu panggilan WS ganda. Setiap status dicatat pada `MoodleSyncLog` dan `Enrollment.moodleEnrolStatus` (`NOT_SYNCED`, `PENDING_CONFIG`, `SYNCING`, `SYNCED`, `UNENROLLED`, `FAILED`) tanpa menyimpan password atau token sensitif ke log.
- **Konfigurasi Role ID Target**: `MOODLE_STUDENT_ROLE_ID` dibaca dari environment variable (harus integer positif dan diverifikasi terhadap instalasi Moodle target) alih-alih mengasumsikan `roleid=5` secara diam-diam.

---

## 2. Status Fitur Integrasi Saat Ini

| Komponen Integrasi | Status | Penjelasan Teknis |
|---|---|---|
| Pemetaan Kursus (`Course.moodleCourseId`) | **PASS (Siap)** | Skema, seed, API kursus, dan dashboard admin menyimpan referensi ID course Moodle (`2..8`). |
| Sinkronisasi Akun & Enrolment (`portal/src/lib/moodle.ts`) | **PARTIAL / PENDING CONFIG** | Kode klien, lock concurrency, dan fallback `PENDING_CONFIG` teruji pada integration test; panggilan REST WS ke server Moodle live berstatus **NOT TESTED** karena `MOODLE_WS_TOKEN` belum dikonfigurasi pada server target. |
| Retry & Log Sinkronisasi (`POST /api/admin/moodle-sync`) | **PASS (Lokal)** | Admin dapat memicu ulang sinkronisasi untuk enrollment berstatus `VERIFIED` / `FREE`. |
| Progress Pembelajaran (`fetchMoodleCourseCompletion`) | **NOT TESTED (Live WS)** | Implementasi memanggil `core_completion_get_activities_completion_status` dengan timeout 10 detik dan token berhak minimum; belum diuji terhadap server Moodle live bertoken. |
| Single Sign-On (SSO) | **DEFERRED** | Sengaja ditunda; tidak memakai query parameter bertanda tangan lemah atau token statis. |

---

## 3. Langkah Mengaktifkan Web Services di Server Moodle
1. Masuk ke Moodle Admin (`Site administration -> Server -> Web services -> Overview`):
   - Aktifkan **Web services** dan protokol **REST**.
2. Periksa ID role Student pada server target (`Site administration -> Users -> Permissions -> Define roles -> Student`), lalu catat ID-nya ke `MOODLE_STUDENT_ROLE_ID`.
3. Buat akun service khusus (misal `svc_educore_portal`) dengan external service terbatas hanya pada fungsi berikut:
   - `core_user_get_users`
   - `core_user_create_users`
   - `enrol_manual_enrol_users`
   - `core_completion_get_activities_completion_status`
4. Terbitkan token WS dan isi ke environment server portal (jangan simpan di Git):
   - `MOODLE_BASE_URL="https://lms.example.com"`
   - `MOODLE_WS_TOKEN="<token_dari_moodle>"`
   - `MOODLE_STUDENT_ROLE_ID="5"` (sesuaikan dengan hasil langkah 2)

---

## 4. Evaluasi Mekanisme SSO (Tahap Lanjutan)
Untuk SSO yang aman di production, gunakan salah satu dari dua opsi standar berikut:
1. **OIDC / OAuth 2 Identity Provider (Direkomendasikan)**: Jadikan Identity Provider terpusat (misal Keycloak / Auth0 / Google Workspace) sebagai sumber login bersama bagi Portal Next.js dan plugin bawaan Moodle `auth_oauth2`.
2. **Signed Short-Lived Assertion (`auth_userkey`)**: Jika Portal menjadi IdP utama, gunakan plugin resmi Moodle `auth_userkey` atau endpoint bertanda tangan HMAC/JWT berumur pendek (< 60 detik) + HTTPS wajib — **jangan pernah** mengirim password atau token permanen melalui query string URL.
