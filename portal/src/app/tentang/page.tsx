import type { Metadata } from "next";
import Link from "next/link";
import { Building2, FileCheck2, Mail, MapPin, MessageCircle, UserCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/constants";
import { SITE_PROFILE } from "@/lib/site-profile";
import NonEtsDisclaimer from "@/components/NonEtsDisclaimer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami | PT. Digilearn Technology Indonesia",
  description:
    "Profil perusahaan, legalitas, penanggung jawab, dan kontak resmi PT. Digilearn Technology Indonesia — penyelenggara TOEFL ITP Prediction Test dan solusi pembelajaran digital.",
};

export default async function TentangPage() {
  const setting = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });

  const businessName =
    setting?.businessName || SITE_PROFILE.brandName;
  const whatsappNumber = setting?.whatsappNumber || "6281291284040";
  const officialEmail =
    setting?.supportEmail || SITE_PROFILE.contact.officialDomainEmail;

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Halo Admin ${businessName}, saya ingin bertanya mengenai profil perusahaan dan program di digilearn.id.`
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
          <Building2 className="h-3.5 w-3.5" />
          Profil Perusahaan
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Tentang {businessName}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          {businessName} bergerak di bidang pembelajaran digital, asesmen bahasa
          Inggris berbasis TOEFL ITP® Prediction Test, penyusunan materi E-Book
          persiapan, serta pengembangan sistem dan layanan LMS untuk lembaga
          pendidikan.
        </p>

        <NonEtsDisclaimer className="mt-5" />

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {SITE_PROFILE.companyDetails.officeAddress && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <MapPin className="h-4 w-4 text-brand-600" />
                Alamat / Kota Domisili
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900">
                {SITE_PROFILE.companyDetails.officeAddress}
              </p>
            </div>
          )}

          {SITE_PROFILE.companyDetails.legalEntityNumbers && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <FileCheck2 className="h-4 w-4 text-brand-600" />
                Legalitas Usaha
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900">
                {SITE_PROFILE.companyDetails.legalEntityNumbers}
              </p>
            </div>
          )}

          {SITE_PROFILE.companyDetails.picName && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <UserCheck className="h-4 w-4 text-brand-600" />
                Penanggung Jawab Program
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900">
                {SITE_PROFILE.companyDetails.picName}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:col-span-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Mail className="h-4 w-4 text-brand-600" />
              Kontak &amp; Layanan Admin
            </div>
            <p className="mt-2 text-sm font-medium text-slate-900">
              Email: {officialEmail}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              WhatsApp Admin: +{whatsappNumber}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Jam layanan admin:{" "}
              <strong>{SITE_PROFILE.placeholders.adminServiceHours}</strong>
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Hubungi Admin via WhatsApp
          </a>
          <Link
            href="/syarat-ketentuan"
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Syarat &amp; Ketentuan
          </Link>
          <Link
            href="/kebijakan-privasi"
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Kebijakan Privasi
          </Link>
        </div>
      </div>
    </div>
  );
}
