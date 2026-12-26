"use client";

import React, { useEffect, useRef, useState } from "react";
import { Cpu, GraduationCap, Plus, ShieldCheck } from "lucide-react";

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
      className={`transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Reusable accessible accordion item with smooth grid-template-rows height
 * animation and "+" rotating 45deg to "x".
 */
export function SmoothAccordionItem({
  question,
  answer,
  isOpen,
  onToggle,
  variant = "brand",
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
  variant?: "brand" | "website";
}) {
  const containerCls =
    variant === "website"
      ? isOpen
        ? "border-[#0F172A] bg-white ring-2 ring-amber-300/70 shadow-sm"
        : "border-slate-200 bg-white hover:border-brand-300 hover:shadow-xs"
      : isOpen
        ? "border-brand-500 bg-brand-50/25 ring-1 ring-brand-500/25 shadow-sm"
        : "border-slate-200 bg-white hover:border-brand-300 hover:shadow-xs";

  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-all duration-200 ${containerCls}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-xs font-bold text-slate-900 transition-colors hover:text-brand-700 sm:text-sm"
      >
        <span>{question}</span>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors duration-200 ${
            isOpen
              ? variant === "website"
                ? "bg-[#0F172A] text-amber-300"
                : "bg-brand-100 text-brand-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          <Plus
            className={`h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none ${
              isOpen ? "rotate-45" : "rotate-0"
            }`}
          />
        </span>
      </button>
      <div className="dl-accordion-panel" data-open={isOpen ? "true" : "false"}>
        <div className="dl-accordion-inner">
          <div className="border-t border-slate-100 px-5 py-3.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {answer}
          </div>
        </div>
      </div>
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

const CIRCUIT_TRACES = [
  {
    d: "M 20 85 H 250 L 300 135 H 520",
    stroke: "#2563eb",
    width: 1.25,
    delay: "0s",
    node: { cx: 300, cy: 135, r: 3.5 },
  },
  {
    d: "M 1180 90 H 940 L 890 140 H 680",
    stroke: "#0284c7",
    width: 1.25,
    delay: "1.1s",
    node: { cx: 890, cy: 140, r: 3.5 },
  },
  {
    d: "M 0 245 H 190 L 245 300 H 410",
    stroke: "#0ea5e9",
    width: 1.15,
    delay: "2s",
    node: { cx: 245, cy: 300, r: 3 },
  },
  {
    d: "M 1200 265 H 990 L 935 215 H 770",
    stroke: "#d97706",
    width: 1.1,
    delay: "0.7s",
    node: { cx: 935, cy: 215, r: 3 },
  },
  {
    d: "M 55 430 H 295 L 345 380 H 515",
    stroke: "#2563eb",
    width: 1.15,
    delay: "3.1s",
    node: { cx: 345, cy: 380, r: 3 },
  },
  {
    d: "M 1150 455 H 885 L 830 505 H 640",
    stroke: "#0284c7",
    width: 1.2,
    delay: "1.8s",
    node: { cx: 830, cy: 505, r: 3.5 },
  },
  {
    d: "M 140 595 H 415 L 465 545 H 750 L 800 595 H 1060",
    stroke: "#d97706",
    width: 1.1,
    delay: "2.6s",
    node: { cx: 465, cy: 545, r: 3 },
  },
  {
    d: "M 85 565 V 355 L 130 310 H 225",
    stroke: "#0ea5e9",
    width: 1.05,
    delay: "3.7s",
    node: { cx: 130, cy: 310, r: 2.8 },
  },
];

/**
 * Subtle animated circuit-grid & ambient radial backdrop representing
 * "Digital + Learning + Technology" (matches Digilearn logo circuit motif).
 */
export function DigitalCircuitBackdrop({
  fixed = false,
}: {
  fixed?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none inset-0 overflow-hidden ${
        fixed ? "fixed z-0" : "absolute"
      }`}
    >
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.42]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.16) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(ellipse 95% 90% at 50% 35%, #000 62%, transparent 100%)",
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
        className="absolute inset-0 h-full w-full opacity-45"
        viewBox="0 0 1200 680"
        fill="none"
        preserveAspectRatio="none"
      >
        {CIRCUIT_TRACES.map((trace) => (
          <g key={trace.d}>
            <path
              d={trace.d}
              stroke={trace.stroke}
              strokeWidth={trace.width}
              className="dl-circuit-line"
              style={{ animationDelay: trace.delay }}
            />
            <circle
              cx={trace.node.cx}
              cy={trace.node.cy}
              r={trace.node.r}
              fill={trace.stroke}
            />
          </g>
        ))}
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
  "Sertifikat PDF PT. Digilearn",
  "Verifikasi Sertifikat Token Kriptografi",
  "Pembayaran Transfer BCA & Konfirmasi Admin",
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
            {items.map((item) => (
              <div
                key={item}
                className="flex shrink-0 items-center gap-2.5 text-xs font-medium text-slate-300"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                <span>{item}</span>
              </div>
            ))}
            <div aria-hidden="true" className="flex shrink-0 items-center gap-6">
              {items.map((item) => (
                <div
                  key={`dup-${item}`}
                  className="flex shrink-0 items-center gap-2.5 text-xs font-medium text-slate-300"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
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
