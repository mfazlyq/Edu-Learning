"use client";

import React, { useEffect, useRef, useState } from "react";
import { Cpu, GraduationCap, ShieldCheck } from "lucide-react";

/**
 * Scroll-triggered stagger container using IntersectionObserver.
 * Respects prefers-reduced-motion and renders cleanly on 60fps transforms.
 */
export function ScrollReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Stripe/Vercel-inspired card with dynamic cursor spotlight glow + lift hover.
 */
export function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(37, 99, 235, 0.12)",
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 75%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

const FOCUS_PILLARS = [
  "Web & Sistem Digital",
  "LMS Pembelajaran",
  "Sertifikasi Kompetensi",
];

/**
 * Cycles across the 3 core Digilearn Technology pillars smoothly in the Hero.
 */
export function RotatingPillarText() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const interval = setInterval(() => {
      setPhase("out");
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % FOCUS_PILLARS.length);
        setPhase("in");
      }, 240);
    }, 2900);

    return () => clearInterval(interval);
  }, []);

  return (
    <span
      className={`inline-block bg-gradient-to-r from-brand-600 via-sky-600 to-brand-700 bg-clip-text text-transparent transition-all duration-300 ease-out ${
        phase === "in"
          ? "translate-y-0 opacity-100"
          : "-translate-y-2 opacity-0"
      }`}
    >
      {FOCUS_PILLARS[index]}
    </span>
  );
}

/**
 * Subtle animated circuit-grid & ambient radial backdrop representing
 * "Digital + Learning + Technology" (matches Digilearn logo circuit motif).
 */
export function DigitalCircuitBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.38]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.16) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 25%, #000 55%, transparent 100%)",
        }}
      />

      {/* Ambient Digilearn Blue & Gold soft radial glows */}
      <div className="dl-float-slow absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
      <div
        className="dl-float-slow absolute right-0 top-12 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl"
        style={{ animationDelay: "1.8s" }}
      />

      {/* Animated SVG circuit traces connecting Digital -> Learning -> Technology */}
      <svg
        className="absolute inset-0 h-full w-full opacity-40"
        viewBox="0 0 1200 520"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M 40 120 H 260 L 310 170 H 540"
          stroke="#2563eb"
          strokeWidth="1.25"
          className="dl-circuit-line"
        />
        <path
          d="M 1160 110 H 920 L 870 160 H 670"
          stroke="#0284c7"
          strokeWidth="1.25"
          className="dl-circuit-line"
          style={{ animationDelay: "1.6s" }}
        />
        <path
          d="M 160 440 H 420 L 470 390 H 780 L 830 440 H 1080"
          stroke="#d97706"
          strokeWidth="1.1"
          className="dl-circuit-line"
          style={{ animationDelay: "2.8s" }}
        />
        <circle cx="310" cy="170" r="3.5" fill="#2563eb" />
        <circle cx="870" cy="160" r="3.5" fill="#0284c7" />
        <circle cx="470" cy="390" r="3" fill="#d97706" />
      </svg>
    </div>
  );
}

const CAPABILITIES_FULL = [
  "Next.js 15 & React 19",
  "TypeScript Full-Stack",
  "PostgreSQL 17 Terisolasi",
  "Moodle 5.3 LTS",
  "Docker & Nginx HTTPS",
  "Integrasi QRIS & REST API",
  "TOEFL ITP® Prediction Format",
  "Sertifikat Token Kriptografi",
  "Arsitektur Multi-Tenant",
];

const CAPABILITIES_TOEFL = [
  "TOEFL ITP® Prediction Format",
  "3 Seksi Lengkap (Listening · Structure · Reading)",
  "2x Kesempatan & Ambil Nilai Tertinggi",
  "Sertifikat PDF Resmi PT. Digilearn",
  "Verifikasi Sertifikat Token Kriptografi",
  "Pembayaran Praktis QRIS & Transfer BCA",
  "Konversi Skor Standar Otomatis",
];

/**
 * Infinite horizontal capability ticker pausing smoothly on hover.
 */
export function TechCapabilityMarquee({
  onlyToefl = false,
}: {
  onlyToefl?: boolean;
}) {
  const items = onlyToefl ? CAPABILITIES_TOEFL : CAPABILITIES_FULL;
  return (
    <div className="border-y border-slate-200 bg-slate-900 py-3.5 text-slate-200">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="hidden shrink-0 items-center gap-2 border-r border-slate-700 pr-4 text-xs font-bold uppercase tracking-wider text-amber-400 sm:flex">
          <Cpu className="h-4 w-4" />
          <span>{onlyToefl ? "Assessment Engine" : "Digilearn Stack"}</span>
        </div>

        <div className="dl-marquee-wrap relative flex-1 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-slate-900 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-slate-900 to-transparent" />

          <div className="dl-marquee-track gap-6">
            {[...items, ...items].map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="flex shrink-0 items-center gap-2.5 text-xs font-medium text-slate-300"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-2 border-l border-slate-700 pl-4 text-xs font-semibold text-emerald-400 lg:flex">
          <GraduationCap className="h-4 w-4" />
          <ShieldCheck className="h-4 w-4" />
          <span>Production Ready</span>
        </div>
      </div>
    </div>
  );
}
