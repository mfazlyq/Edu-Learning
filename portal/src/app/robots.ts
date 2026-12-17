import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-profile";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/toefl",
          "/toefl/materi",
          "/daftar",
          "/tentang",
          "/syarat-ketentuan",
          "/kebijakan-privasi",
          "/artikel",
        ],
        disallow: [
          "/admin",
          "/api/",
          "/portal-saya",
          "/cek-pendaftaran",
          "/login",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
