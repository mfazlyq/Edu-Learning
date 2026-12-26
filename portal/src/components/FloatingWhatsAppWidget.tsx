"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/constants";
import type { FeatureFlags } from "@/lib/features";

interface FloatingWhatsAppWidgetProps {
  businessName: string;
  whatsappNumber: string;
  features: FeatureFlags;
}

const TOPIC_MAP = {
  website: "Jasa Pembuatan Website & Pilih Template",
  web: "Sistem Informasi & Solusi IT",
  lms: "Layanan LMS Sekolah/Kampus",
  toefl: "TOEFL ITP Prediction Test & Token",
  kelas: "Kelas Online / Program Lain",
  general: "Informasi Layanan Perusahaan",
} as const;

const GREETING_DISMISSED_KEY = "dl_wa_greeting_dismissed";

function inferTopicFromPath(pathname: string, availableTopics: string[]): string {
  if (
    pathname.startsWith("/pembuatan-website") &&
    availableTopics.includes(TOPIC_MAP.website)
  ) {
    return TOPIC_MAP.website;
  }
  if (pathname.startsWith("/solusi-it") && availableTopics.includes(TOPIC_MAP.web)) {
    return TOPIC_MAP.web;
  }
  if (pathname.startsWith("/lms") && availableTopics.includes(TOPIC_MAP.lms)) {
    return TOPIC_MAP.lms;
  }
  if (pathname.startsWith("/toefl") && availableTopics.includes(TOPIC_MAP.toefl)) {
    return TOPIC_MAP.toefl;
  }
  if (
    (pathname.startsWith("/kelas") || pathname.startsWith("/daftar")) &&
    availableTopics.includes(TOPIC_MAP.kelas)
  ) {
    return TOPIC_MAP.kelas;
  }
  return availableTopics[0] || TOPIC_MAP.general;
}

export default function FloatingWhatsAppWidget({
  businessName,
  whatsappNumber,
  features,
}: FloatingWhatsAppWidgetProps) {
  const pathname = usePathname() || "/";

  const availableTopics: string[] = [
    ...(features.enableWebsiteService ? [TOPIC_MAP.website] : []),
    ...(features.enableWebSolutions ? [TOPIC_MAP.web] : []),
    ...(features.enableLmsServices ? [TOPIC_MAP.lms] : []),
    ...(features.enableToefl ? [TOPIC_MAP.toefl] : []),
    ...(features.enableOnlineClasses ? [TOPIC_MAP.kelas] : []),
    TOPIC_MAP.general,
  ];

  const [isOpen, setIsOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>(() =>
    inferTopicFromPath(pathname, availableTopics)
  );
  const [customMessage, setCustomMessage] = useState("");

  useEffect(() => {
    setSelectedTopic(inferTopicFromPath(pathname, availableTopics));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pathname,
    features.enableWebsiteService,
    features.enableWebSolutions,
    features.enableLmsServices,
    features.enableToefl,
    features.enableOnlineClasses,
  ]);

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
      return;
    }

    try {
      if (window.sessionStorage.getItem(GREETING_DISMISSED_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore storage access restriction
    }

    const timer = window.setTimeout(() => {
      setShowGreeting(true);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Sembunyikan pada halaman admin/login agar fokus pada manajemen operasional
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
    return null;
  }

  function dismissGreeting() {
    setShowGreeting(false);
    try {
      window.sessionStorage.setItem(GREETING_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage restriction
    }
  }

  function togglePopover() {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        dismissGreeting();
      }
      return next;
    });
  }

  const composedMessage = [
    `Halo Admin ${businessName}, saya ingin bertanya mengenai: *${selectedTopic}*.`,
    customMessage.trim() ? `Pesan: ${customMessage.trim()}` : null,
    `(Halaman: ${pathname})`,
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappUrl = buildWhatsAppUrl(whatsappNumber, composedMessage);

  return (
    <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Popover Chat Card (Intercom / Crisp Corporate Style) */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={`Chat WhatsApp ${businessName}`}
          className="dl-fade-up w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20"
        >
          {/* Corporate Navy Header */}
          <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-slate-900 via-brand-900 to-slate-900 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                <MessageCircle className="h-5 w-5 text-emerald-400" />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
                </span>
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">
                  Admin {businessName}
                </p>
                <p className="mt-0.5 text-[11px] text-emerald-300">
                  Online · Respon cepat via WhatsApp
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup jendela WhatsApp"
              className="rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Popover Body */}
          <div className="space-y-4 p-4 sm:p-5">
            <div className="rounded-xl rounded-tl-sm border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
              <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                Halo! Ada yang bisa kami bantu hari ini?
              </p>
              <p className="mt-1 text-slate-600">
                Pilih topik layanan atau tulis pesan singkat untuk langsung
                terhubung dengan admin resmi kami.
              </p>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Topik Cepat
              </p>
              <div className="flex flex-wrap gap-1.5">
                {availableTopics.map((topic) => {
                  const active = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition ${
                        active
                          ? "border-brand-600 bg-brand-50 text-brand-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="wa-widget-message"
                className="sr-only"
              >
                Pesan tambahan untuk admin
              </label>
              <textarea
                id="wa-widget-message"
                rows={2}
                maxLength={300}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Tulis pertanyaan singkat Anda (opsional)..."
                className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Send className="h-3.5 w-3.5" />
              Mulai Chat di WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Delayed Greeting Bubble + Floating Launcher Row */}
      <div className="flex max-w-[calc(100vw-2rem)] items-center gap-2">
        {!isOpen && showGreeting && (
          <div className="dl-fade-up hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white py-2 pl-3.5 pr-2 text-xs shadow-lg shadow-slate-900/10 sm:flex">
            <button
              type="button"
              onClick={togglePopover}
              className="text-left text-slate-700 transition hover:text-brand-700"
            >
              <span className="block font-bold text-slate-900">
                Butuh bantuan cepat?
              </span>
              <span className="text-[11px] text-slate-500">
                {features.enableToefl &&
                !features.enableWebSolutions &&
                !features.enableLmsServices &&
                !features.enableOnlineClasses
                  ? "Tanya pendaftaran & token TOEFL →"
                  : "Klik untuk chat Admin resmi →"}
              </span>
            </button>
            <button
              type="button"
              onClick={dismissGreeting}
              aria-label="Tutup sapaan"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={togglePopover}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Tutup Chat WhatsApp" : "Hubungi Admin WhatsApp"}
          className="group relative flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xl shadow-slate-900/25 transition duration-300 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-2xl sm:gap-2.5 sm:px-4 sm:py-3 sm:text-sm"
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            {!isOpen && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />
            )}
            <MessageCircle className="relative h-4 w-4 transition group-hover:scale-110" />
          </span>
          <span className="hidden text-xs font-bold tracking-wide sm:inline">
            {isOpen ? "Tutup" : "Chat Admin"}
          </span>
        </button>
      </div>
    </div>
  );
}
