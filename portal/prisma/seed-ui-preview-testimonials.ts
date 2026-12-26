/**
 * Script khusus pengujian tampilan UI di database LOKAL.
 * Seluruh entri memakai prefix enrollmentCode "TEST-UI-" dan label "[Contoh UI]"
 * agar tidak pernah disalahartikan sebagai testimoni peserta nyata.
 *
 * Jalankan:
 *   npx tsx prisma/seed-ui-preview-testimonials.ts
 * Hapus bersih data uji UI:
 *   npx tsx prisma/seed-ui-preview-testimonials.ts --clean
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const UI_PREVIEW_ITEMS = [
  { idx: 1, rating: 5, score: 540, role: "Mahasiswa" },
  { idx: 2, rating: 5, score: 515, role: "Pelamar Kerja" },
  { idx: 3, rating: 5, score: 560, role: "Mahasiswa" },
  { idx: 4, rating: 4, score: 485, role: "Umum" },
  { idx: 5, rating: 5, score: 525, role: "Pelamar Kerja" },
  { idx: 6, rating: 5, score: 550, role: "Mahasiswa" },
  { idx: 7, rating: 5, score: 510, role: "Umum" },
  { idx: 8, rating: 4, score: 470, role: "Mahasiswa" },
  { idx: 9, rating: 5, score: 575, role: "Pelamar Kerja" },
  { idx: 10, rating: 5, score: 530, role: "Mahasiswa" },
];

async function main() {
  const isClean = process.argv.includes("--clean");
  if (isClean) {
    const deleted = await prisma.toeflTestimonial.deleteMany({
      where: { enrollmentCode: { startsWith: "TEST-UI-" } },
    });
    console.log(`Dihapus ${deleted.count} data uji UI lokal.`);
    return;
  }

  for (const item of UI_PREVIEW_ITEMS) {
    const code = `TEST-UI-${String(item.idx).padStart(2, "0")}`;
    await prisma.toeflTestimonial.upsert({
      where: { enrollmentCode: code },
      update: {
        participantName: `Peserta Uji UI #${item.idx}`,
        displayName: `Peserta Uji UI #${item.idx}`,
        participantRole: item.role,
        rating: item.rating,
        comment: `[Contoh UI #${item.idx}] Simulasi tampilan kartu ulasan peserta dengan rating ${item.rating} bintang sebelum data asli terkumpul.`,
        totalScoreSnapshot: item.score,
        isApproved: true,
        approvedAt: new Date(),
      },
      create: {
        enrollmentCode: code,
        participantName: `Peserta Uji UI #${item.idx}`,
        displayName: `Peserta Uji UI #${item.idx}`,
        participantRole: item.role,
        rating: item.rating,
        comment: `[Contoh UI #${item.idx}] Simulasi tampilan kartu ulasan peserta dengan rating ${item.rating} bintang sebelum data asli terkumpul.`,
        totalScoreSnapshot: item.score,
        packId: "final-test-1",
        isApproved: true,
        approvedAt: new Date(),
      },
    });
  }

  console.log("Selesai mengisi 10 data [Contoh UI] (8x ★5, 2x ★4) di DB lokal.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
