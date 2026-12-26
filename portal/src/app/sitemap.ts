import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { resolveFeatureFlags } from "@/lib/features";
import { SITE_URL } from "@/lib/site-profile";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let enableToefl = true;
  let enableWebsiteService = false;
  let enableWebSolutions = false;
  let enableLmsServices = false;
  let enableOnlineClasses = false;
  let enableExcelCourse = false;

  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
    const flags = resolveFeatureFlags(setting);
    enableToefl = flags.enableToefl;
    enableWebsiteService = flags.enableWebsiteService;
    enableWebSolutions = flags.enableWebSolutions;
    enableLmsServices = flags.enableLmsServices;
    enableOnlineClasses = flags.enableOnlineClasses;
    enableExcelCourse = flags.enableExcelCourse;
  } catch {
    // Fallback aman saat build tanpa koneksi DB
  }

  const routes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...(enableToefl
      ? [
          {
            url: `${SITE_URL}/toefl`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.9,
          },
        ]
      : []),
    {
      url: `${SITE_URL}/kategori`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...(enableWebsiteService
      ? [
          {
            url: `${SITE_URL}/pembuatan-website`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.8,
          },
        ]
      : []),
    ...(enableWebSolutions
      ? [
          {
            url: `${SITE_URL}/solusi-it`,
            lastModified: now,
            changeFrequency: "monthly" as const,
            priority: 0.7,
          },
        ]
      : []),
    ...(enableLmsServices
      ? [
          {
            url: `${SITE_URL}/lms`,
            lastModified: now,
            changeFrequency: "monthly" as const,
            priority: 0.7,
          },
        ]
      : []),
    ...(enableOnlineClasses
      ? [
          {
            url: `${SITE_URL}/kelas`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.7,
          },
        ]
      : []),
    ...(enableExcelCourse
      ? [
          {
            url: `${SITE_URL}/kursus-excel`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.85,
          },
        ]
      : []),
    {
      url: `${SITE_URL}/cek-sertifikat`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/daftar`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/artikel`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/tentang`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/syarat-ketentuan`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/kebijakan-privasi`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  return routes;
}
