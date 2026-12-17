# Kebijakan Perlindungan Data Pribadi, Privasi & Retensi Data EduCore

Dokumen ini mengatur tata kelola data pribadi di Portal EduCore dan LMS Moodle selaras dengan prinsip Pelindungan Data Pribadi (UU No. 27 Tahun 2022 tentang PDP) serta kepatuhan layanan pada [Ringkasan.pdf](../Ringkasan.pdf).

## 1. Prinsip Pengumpulan Data Minimal (Data Minimization)
Portal hanya mengumpulkan data yang diperlukan untuk penyelenggaraan pendampingan belajar, verifikasi pembayaran, penerbitan sertifikat simulasi internal, dan kemitraan lembaga:
- **Peserta**: Nama, email, nomor WhatsApp, jenjang (Siswa/Mahasiswa/Umum), pilihan kelas/konsep belajar.
- **Peserta Di Bawah Umur (< 18 tahun)**: Wajib mencantumkan nama orang tua/wali, nomor kontak wali, serta persetujuan eksplisit wali (`isMinor`, `guardianName`, `guardianPhone`, `guardianConsent`).
- **Persetujuan Layanan**: Wajib menyetujui batas layanan (*pendampingan belajar, bukan joki tugas atau ujian*) dan kebijakan pemrosesan data pribadi (`antiJokiAgreed`, `privacyAgreed`).

## 2. Pembatasan Akses & Kontrol Kebocoran Data (API Privacy)
- **Prinsip Least Privilege**: Hanya akun `ADMIN` yang dapat melihat daftar lengkap pendaftaran, catatan admin, dan data prospek lembaga.
- **Proteksi Endpoint Publik**:
  - Pengecekan status pendaftaran (`GET /api/enrollments?code=...&token=...`) mewajibkan `lookupToken` kriptografis 192-bit (disimpan sebagai hash SHA-256) atau sesi pemilik akun/admin.
  - Response publik disaring melalui DTO (`toPublicEnrollmentDto`): email & telepon disamarkan, `paymentProofNote` dan `adminNotes` tidak diekspos ke publik, serta tautan kelas/LMS hanya diberikan setelah status `VERIFIED` atau `FREE`.
  - Verifikasi sertifikat simulasi TOEFL (`GET /api/toefl?code=...&token=...`) menggunakan kode sertifikat minimal 128-bit (`TOEFL-SIM-YYYY-<32hex>`) dan token verifikasi terpisah 192-bit (disimpan sebagai `verificationHash` SHA-256, mendukung opsional masa berlaku `verificationExpiresAt`), menyamarkan nama (`participantNameMasked`), menghilangkan email/kode pendaftaran, serta selalu menyertakan disclaimer bahwa skor bukan skor resmi ETS. Untuk sertifikat lama berformat pendek sebelum pembaruan token, verifikasi hanya terbuka bila email pendaftar ikut divalidasi (`?email=...`) agar enumerasi anonim tetap tertutup.
  - Katalog kelas publik (`GET /api/courses`) hanya menampilkan kelas aktif dan tidak mengekspos email pengajar.
- **Log & Rate Limiting**: Pencatatan ke `AuditLog`, `MoodleSyncLog`, dan kunci rate limiter dilarang keras memuat password, session token, `lookupToken`, `verificationToken`, atau email plaintext (identifier akun di-hash SHA-256 sebelum menjadi key rate limiter).

## 3. Kepemilikan Data Lembaga (Sewa & Instalasi LMS)
- Sekolah atau kampus pemilik layanan LMS tetap memegang kepemilikan penuh atas data akademik, materi ajar, dan nilai peserta di instansinya.
- Setiap lembaga memperoleh isolasi database dan volume penyimpanan (`moodledata`) tersendiri serta hak ekspor backup.

## 4. Jadwal Retensi & Penghapusan Data
- **Data Pendaftaran Belum Dibayar (`PENDING_PAYMENT`)**: Direkomendasikan dibersihkan/diarsipkan setelah 30 hari tidak ada pembayaran.
- **Data Peserta Aktif & Transaksi Pembayaran**: Disimpan selama masa layanan aktif dan sesuai kewajiban pembukuan, kemudian dianonimkan atau dihapus atas permintaan subjek data yang sah.
- **Backup Lokal**: Dikelola dengan retensi default 14 hari (`RETENTION_DAYS=14`), disimpan dengan izin file `600`, dan disinkronkan terenkripsi ke penyimpanan off-site.
- **Data Sintetis Development**: `portal/prisma/seed.ts` ditolak otomatis bila `NODE_ENV=production` dan hanya menghasilkan data sintetis berdomain `.example` saat `ENABLE_DEV_SEED=true` dengan kata sandi eksplisit dari environment.

## 5. Catatan Rotasi Kredensial Historis
Commit awal repository (`7491dda` pada `main`) sempat memuat nilai password demo dan fallback secret development. Seluruh nilai tersebut telah dihapus dari kode aktif dan **wajib dianggap tidak lagi rahasia**. Ikuti prosedur lengkap pada [CREDENTIAL-ROTATION-RUNBOOK.md](./CREDENTIAL-ROTATION-RUNBOOK.md) sebelum deployment staging atau production.
