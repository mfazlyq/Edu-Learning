# Roadmap Eksekusi Teknis & Marketing (7 Des 2026 – 31 Jan 2027)

## Jadwal Teknis (POV Software Engineer)
| Periode | Kegiatan Teknis | Kriteria Selesai | Status |
|---|---|---|---|
| 7–20 Des 2026 | Server, domain, instalasi Moodle 5.3 LTS, backup | Situs percobaan bisa diakses | Lulus di local Docker + backup/restore drill & `docker-compose.prod.yml` siap; VPS production & TLS live menunggu server target |
| 21 Des 2026 – 3 Jan 2027 | Isi 2+ kelas contoh, uji pendaftaran & akses belajar | Alur daftar sampai belajar lolos uji | Selesai (7 kelas contoh di Moodle + integration tests concurrency & auth lulus) |
| 4–17 Jan 2027 | Uji beban, perbaikan performa & security hardening | Peserta percobaan memberi masukan | Security remediation & PostgreSQL role separation selesai; uji beban target VPS (`load-test.mjs`) masih `NOT TESTED` |
| 18–31 Jan 2027 | Pemantauan, uji pemulihan & panduan admin | Panduan admin selesai dan situs stabil | Backup/restore & negative failure test lulus lokal; monitoring, Redis live, dan server production masih menunggu environment target |

## Jadwal Marketing (POV Ahli Marketing)
| Periode | Kegiatan Marketing | Target 8 Minggu |
|---|---|---|
| 7–20 Des 2026 | Nama usaha, harga, rekrut tim | 100 calon peserta menghubungi |
| 21 Des 2026 – 3 Jan 2027 | Mulai konten mingguan (2 tips, 1 cuplikan, 1 soal, 1 ajakan) & daftar minat | 40 peserta kelas percobaan |
| 4–17 Jan 2027 | Kelas percobaan gratis | 15 peserta berbayar |
| 18–31 Jan 2027 | Kelas berbayar dan demo lembaga, bandingkan hasil dengan target | 3 demo ke sekolah atau kampus |
