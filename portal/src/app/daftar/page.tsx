import { prisma } from "@/lib/prisma";
import RegistrationFormClient from "@/components/RegistrationFormClient";

export const dynamic = "force-dynamic";

export default async function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{
    courseId?: string;
    serviceType?: string;
    ref?: string;
  }>;
}) {
  const params = await searchParams;

  const [courses, setting] = await Promise.all([
    prisma.course.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        category: true,
        priceSingle: true,
        pricePackage: true,
        learningMode: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
  ]);

  const paymentInfo = {
    bankName: setting?.bankName || "BCA",
    bankAccountNumber: setting?.bankAccountNumber || "1234567890",
    bankAccountName: setting?.bankAccountName || "EduCore Digital Indonesia",
    qrisLabel: setting?.qrisLabel || "QRIS EduCore Nusantara",
    whatsappNumber: setting?.whatsappNumber || "6281234567890",
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Formulir Pendaftaran Peserta
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Daftar kelas percobaan gratis, kelas reguler, request materi khusus,
          atau TOEFL ITP Prediction Test. Pembayaran diverifikasi manual via
          Transfer/QRIS & WhatsApp.
        </p>
      </div>

      <RegistrationFormClient
        courses={courses}
        paymentInfo={paymentInfo}
        initialCourseId={params.courseId}
        initialServiceType={params.serviceType}
        initialRef={params.ref}
      />
    </div>
  );
}
