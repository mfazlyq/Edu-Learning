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
  - Response publik disaring melalui DTO (`toPublicEnrollmentDto`): email & telepon disamarkan, tautan kelas/LMS hanya diberikan setelah status `VERIFIED` atau `FREE`.
  - Verifikasi sertifikat simulasi TOEFL (`GET /api/toefl?code=...`) menyamarkan nama, menghilangkan email, dan menyertakan disclaimer bahwa skor bukan skor resmi ETS.
  - Katalog kelas publik (`GET /api/courses`) hanya menampilkan kelas aktif dan tidak mengekspos email pengajar.
- **Log Audit**: Pencatatan ke `AuditLog` dan stdout dilarang keras memuat password, session token, `lookupToken`, atau rahasia lainnya.

## 3. Kepemilikan Data Lembaga (Sewa & Instalasi LMS)
- Sekolah atau kampus pemilik layanan LMS tetap memegang kepemilikan penuh atas data akademik, materi ajar, dan nilai peserta di instansinya.
- Setiap lembaga memperoleh isolasi database dan volume penyimpanan (`moodledata`) tersendiri serta hak ekspor backup.

## 4. Jadwal Retensi & Penghapusan Data
- **Data Pendaftaran Belum Dibayar (`PENDING_PAYMENT`)**: Direkomendasikan dibersihkan/diarsipkan setelah 30 hari tidak ada pembayaran.
- **Data Peserta Aktif & Transaksi Pembayaran**: Disimpan selama masa layanan aktif dan sesuai kewajiban pembukuan, kemudian dianonimkan atau dihapus atas permintaan subjek data yang sah.
- **Backup Lokal**: Dikelola dengan retensi default 14 hari (`RETENTION_DAYS=14`), disimpan dengan izin file `600`, dan disinkronkan terenkripsi ke penyimpanan off-site.
- **Data Sintetis Development**: `prisma/seed.ts` hanya menghasilkan data sintetis untuk lingkungan non-production.

## 5. Catatan Rotasi Kredensial Historis
Commit awal repository (`7491dda` pada `main`) sempat memuat nilai password demo dan fallback secret development. Seluruh nilai tersebut telah dihapus dari konfigurasi aktif dan kode aplikasi, serta **wajib dianggap tidak lagi rahasia (wajib dirotasi penuh)** sebelum deployment ke lingkungan staging maupun production.
