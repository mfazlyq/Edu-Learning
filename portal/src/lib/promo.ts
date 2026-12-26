export type PromoTarget = "ALL" | "TOEFL_PREDICTION" | "EXCEL_COURSE";
export type PromoDiscountOption = 0 | 10 | 20 | 30;

export const VALID_PROMO_DISCOUNTS = new Set<number>([0, 10, 20, 30]);
export const VALID_PROMO_TARGETS = new Set<string>([
  "ALL",
  "TOEFL_PREDICTION",
  "EXCEL_COURSE",
]);

export const PROMO_TARGET_LABELS: Record<PromoTarget, string> = {
  ALL: "Semua Program (TOEFL & Kursus Excel)",
  TOEFL_PREDICTION: "Khusus TOEFL ITP Prediction Test",
  EXCEL_COURSE: "Khusus Kursus Excel untuk Tes Kerja",
};

export interface PromoConfig {
  discountPct: PromoDiscountOption;
  theme: string;
  target: PromoTarget;
  isActive: boolean;
}

export interface ServicePromoPricing {
  basePrice: number;
  finalPrice: number;
  discountPct: number;
  promoTheme: string;
  hasPromo: boolean;
}

export function resolvePromoConfig(setting?: {
  promoDiscountPct?: number | null;
  promoTheme?: string | null;
  promoTarget?: string | null;
} | null): PromoConfig {
  const rawPct = Number(setting?.promoDiscountPct ?? 0);
  const discountPct: PromoDiscountOption = VALID_PROMO_DISCOUNTS.has(rawPct)
    ? (rawPct as PromoDiscountOption)
    : 0;
  const theme = (setting?.promoTheme || "").trim().slice(0, 60);
  const rawTarget = (setting?.promoTarget || "ALL").trim();
  const target: PromoTarget = VALID_PROMO_TARGETS.has(rawTarget)
    ? (rawTarget as PromoTarget)
    : "ALL";

  return {
    discountPct,
    theme,
    target,
    isActive: discountPct > 0,
  };
}

export function computeDiscounted999Price(
  basePrice: number,
  discountPct: number
): number {
  if (!Number.isFinite(basePrice) || basePrice <= 0) return 0;
  if (!Number.isFinite(discountPct) || discountPct <= 0) return basePrice;

  if (basePrice % 1000 === 999) {
    const discounted =
      Math.round(((basePrice + 1) * (100 - discountPct)) / 100) - 1;
    return Math.max(0, discounted);
  }

  return Math.max(0, Math.round((basePrice * (100 - discountPct)) / 100));
}

export function getServicePromoPricing(
  serviceType: string,
  basePrice: number,
  promo: PromoConfig
): ServicePromoPricing {
  if (!promo.isActive || basePrice <= 0) {
    return {
      basePrice,
      finalPrice: basePrice,
      discountPct: 0,
      promoTheme: "",
      hasPromo: false,
    };
  }

  const appliesToService =
    promo.target === "ALL" ||
    (promo.target === "TOEFL_PREDICTION" && serviceType === "TOEFL_PREDICTION") ||
    (promo.target === "EXCEL_COURSE" && serviceType === "EXCEL_COURSE");

  if (!appliesToService) {
    return {
      basePrice,
      finalPrice: basePrice,
      discountPct: 0,
      promoTheme: "",
      hasPromo: false,
    };
  }

  const finalPrice = computeDiscounted999Price(basePrice, promo.discountPct);
  return {
    basePrice,
    finalPrice,
    discountPct: promo.discountPct,
    promoTheme: promo.theme,
    hasPromo: finalPrice < basePrice,
  };
}

export function formatPromoBadgeLabel(
  theme: string,
  discountPct: number
): string {
  const cleanTheme = theme.trim();
  if (cleanTheme) {
    return `Promo ${cleanTheme} · Diskon ${discountPct}%`;
  }
  return `Promo Spesial · Diskon ${discountPct}%`;
}
