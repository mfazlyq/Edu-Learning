/**
 * Utilitas migrasi non-destruktif untuk sertifikat TOEFL simulasi lama.
 * Mengisi verificationHash baru bagi record ToeflAttempt yang belum memiliki hash verifikasi
 * tanpa menghapus atau mengubah skor peserta.
 * Jalankan dari portal/: npx tsx prisma/backfill-toefl-tokens.ts
 */
import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const missing = await prisma.toeflAttempt.findMany({
    where: { verificationHash: null },
    select: { id: true, certificateCode: true },
  });

  if (missing.length === 0) {
    console.log("Seluruh record ToeflAttempt sudah memiliki verificationHash.");
    return;
  }

  for (const row of missing) {
    const rawToken = crypto.randomBytes(24).toString("base64url");
    const hash = crypto.createHash("sha256").update(rawToken).digest("hex");
    await prisma.toeflAttempt.update({
      where: { id: row.id },
      data: { verificationHash: hash },
    });
    // Jangan mencetak token plaintext ke stdout agar tidak masuk log permanen
    console.log(`Updated verificationHash untuk certificateCode=${row.certificateCode}`);
  }
}

main()
  .catch((err) => {
    console.error("Backfill error:", err instanceof Error ? err.message : "unknown");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
