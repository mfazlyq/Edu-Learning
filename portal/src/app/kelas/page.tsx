import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import CourseCatalogClient from "@/components/CourseCatalogClient";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";

export const dynamic = "force-dynamic";

export default async function KelasPage() {
  const [courses, setting, user] = await Promise.all([
    prisma.course.findMany({
      where: { isActive: true },
      include: { instructor: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const features = resolveFeatureFlags(setting);
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableOnlineClasses && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="Katalog Kelas Online"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={features.enableToefl}
      />
    );
  }

  return (
    <>
      {!features.enableOnlineClasses && isAdmin && (
        <AdminPreviewBanner featureLabel="Kelas Online (/kelas)" />
      )}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Katalog Kelas Online
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Tersedia untuk siswa dan mahasiswa pada bidang Akuntansi, Manajemen,
            Sistem Informasi, Teknik Informatika, Matematika, Bahasa Inggris, IPA,
            serta request topik khusus.
          </p>
        </div>

        <div className="mt-8">
          <CourseCatalogClient courses={courses} />
        </div>
      </div>
    </>
  );
}
