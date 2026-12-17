import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";
  const password = process.env.ADMIN_PASSWORD?.trim() || "";
  const name =
    process.env.ADMIN_NAME?.trim() || "Administrator PT. Digilearn Technology";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL wajib diisi dengan format email yang valid.");
  }
  if (!password || password.length < 12) {
    throw new Error(
      "ADMIN_PASSWORD wajib diisi minimal 12 karakter yang kuat."
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: "ADMIN",
    },
    create: {
      name,
      email,
      passwordHash,
      role: "ADMIN",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "PT. Digilearn Technology Indonesia",
      tagline:
        "Digital Learning • English Training • Assessment • Certification",
      supportEmail: "digilearntechnology@gmail.com",
      whatsappNumber: "6280000000000",
      bankName: "BCA",
      bankAccountNumber: "0000000000",
      bankAccountName: "PT. Digilearn Technology Indonesia",
      qrisLabel: "QRIS PT. Digilearn Technology Indonesia",
      enableToefl: true,
      enableWebSolutions: false,
      enableLmsServices: false,
      enableOnlineClasses: false,
    },
  });

  console.log("Akun Admin & SiteSetting awal siap:", admin);
}

main()
  .catch((err) => {
    console.error("Gagal membuat admin produksi:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
