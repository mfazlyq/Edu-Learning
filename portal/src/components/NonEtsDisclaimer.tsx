import { ShieldAlert } from "lucide-react";
import { SITE_PROFILE } from "@/lib/site-profile";

interface NonEtsDisclaimerProps {
  compact?: boolean;
  className?: string;
}

export default function NonEtsDisclaimer({
  compact = false,
  className = "",
}: NonEtsDisclaimerProps) {
  return (
    <div
      role="note"
      aria-label="Disclaimer Non-ETS TOEFL Prediction"
      className={`flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50/90 text-amber-950 ${
        compact ? "px-3.5 py-2.5 text-xs" : "p-3.5 text-xs sm:text-sm"
      } ${className}`}
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
      <p className="leading-relaxed">
        <strong>Catatan Penting (Non-ETS):</strong>{" "}
        {SITE_PROFILE.nonEtsDisclaimerText}
      </p>
    </div>
  );
}
