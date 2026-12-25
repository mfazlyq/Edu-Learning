"use client";

import Link from "next/link";
import { Sparkles, Tag } from "lucide-react";
import { formatRupiah } from "@/lib/constants";
import {
  PROMO_TARGET_LABELS,
  type PromoConfig,
  type ServicePromoPricing,
} from "@/lib/promo";

export function PromoBanner({ promo }: { promo: PromoConfig }) {
  if (!promo.isActive) return null;

  const targetHref =
    promo.target === "TOEFL_PREDICTION"
      ? "/toefl"
      : promo.target === "EXCEL_COURSE"
        ? "/kursus-excel"
        : "/kategori";

  const themeDisplay = promo.theme.trim()
    ? `Promo ${promo.theme.trim()}`
    : "Promo Spesial";

  return (
    <div className="no-print dl-promo-shimmer relative border-b border-rose-500/30 bg-gradient-to-r from-rose-700 via-amber-600 to-rose-700 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-xs font-semibold sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide backdrop-blur-xs">
          <Sparkles className="h-3 w-3 animate-pulse text-amber-200" />
          {themeDisplay}
        </span>
        <span>
          Diskon otomatis{" "}
          <strong className="font-black text-amber-200">
            {promo.discountPct}%
          </strong>{" "}
          untuk {PROMO_TARGET_LABELS[promo.target]}
        </span>
        <Link
          href={targetHref}
          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-rose-800 shadow-xs transition hover:bg-amber-100"
        >
          Lihat Harga Promo &rarr;
        </Link>
      </div>
    </div>
  );
}

interface AnimatedPromoPriceProps {
  pricing: ServicePromoPricing;
  dark?: boolean;
  size?: "sm" | "md" | "lg";
}

export function AnimatedPromoPrice({
  pricing,
  dark = false,
  size = "md",
}: AnimatedPromoPriceProps) {
  if (!pricing.hasPromo) {
    const plainCls =
      size === "lg"
        ? "text-4xl font-black tracking-tight"
        : size === "sm"
          ? "text-sm font-extrabold"
          : "text-xl font-extrabold";
    return (
      <span className={`${plainCls} ${dark ? "text-white" : "text-slate-950"}`}>
        {formatRupiah(pricing.basePrice)}
      </span>
    );
  }

  const finalCls =
    size === "lg"
      ? "text-3xl font-black tracking-tight sm:text-4xl"
      : size === "sm"
        ? "text-base font-extrabold"
        : "text-2xl font-black tracking-tight";

  const strikeCls =
    size === "lg"
      ? "text-base font-bold sm:text-lg"
      : size === "sm"
        ? "text-xs font-semibold"
        : "text-sm font-bold";

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <span
        className={`relative line-through decoration-rose-500 decoration-2 ${strikeCls} ${
          dark ? "text-slate-300/80" : "text-slate-400"
        }`}
      >
        {formatRupiah(pricing.basePrice)}
      </span>

      <span
        className={`${finalCls} ${
          dark ? "text-amber-300" : "text-rose-700"
        }`}
      >
        {formatRupiah(pricing.finalPrice)}
      </span>

      <span className="dl-promo-shimmer inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-600 to-amber-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-xs">
        <Tag className="h-3 w-3 animate-pulse" />
        {pricing.promoTheme
          ? `${pricing.promoTheme} -${pricing.discountPct}%`
          : `-${pricing.discountPct}%`}
      </span>
    </div>
  );
}
