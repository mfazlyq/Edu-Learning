"use client";

import { useState } from "react";
import Link from "next/link";
import {
  COURSE_CATEGORIES,
  LEARNING_MODES,
  formatRupiah,
} from "@/lib/constants";
import { BookOpen, Clock, MonitorPlay, Sparkles, UserCheck } from "lucide-react";

export interface CourseItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  audience: string;
  description: string;
  syllabus: string;
  learningMode: string;
  priceSingle: number;
  pricePackage: number;
  trialAvailable: boolean;
  livePlatform: string;
  scheduleNote: string;
  instructor: { name: string } | null;
}

export default function CourseCatalogClient({
  courses,
}: {
  courses: CourseItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [selectedMode, setSelectedMode] = useState<string>("ALL");

  const filtered = courses.filter((c) => {
    const matchCat =
      selectedCategory === "Semua" || c.category === selectedCategory;
    const matchMode =
      selectedMode === "ALL" || c.learningMode === selectedMode;
    return matchCat && matchMode;
  });

  return (
    <div>
      {/* Filter Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Filter Bidang Studi
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {COURSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Filter Konsep Belajar
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedMode("ALL")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedMode === "ALL"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Semua Konsep
            </button>
            {Object.values(LEARNING_MODES).map((mode) => (
              <button
                key={mode.code}
                onClick={() => setSelectedMode(mode.code)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedMode === mode.code
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Course Cards */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((course) => {
          const mode =
            LEARNING_MODES[
              course.learningMode as keyof typeof LEARNING_MODES
            ] || LEARNING_MODES.MIX_TATAP_MAYA;
          let topics: string[] = [];
          try {
            topics = JSON.parse(course.syllabus) as string[];
          } catch {
            topics = [];
          }

          return (
            <div
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-300"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                    {course.category}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Sasaran: {course.audience}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {course.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {course.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${mode.badgeColor}`}
                  >
                    {mode.label}
                  </span>
                  {course.trialAvailable && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <Sparkles className="h-3 w-3" /> Trial Gratis
                    </span>
                  )}
                </div>

                {topics.length > 0 && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold text-slate-700">
                      Ringkasan Materi:
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
                      {topics.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{course.scheduleNote}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MonitorPlay className="h-3.5 w-3.5 text-slate-400" />
                    <span>Platform Live: {course.livePlatform}</span>
                  </div>
                  {course.instructor && (
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                      <span>Pengajar: {course.instructor.name}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <span className="block text-slate-500">Per Kelas</span>
                    <span className="font-bold text-slate-900">
                      {formatRupiah(course.priceSingle)}
                    </span>
                  </div>
                  <div className="rounded-lg bg-brand-50 p-2.5">
                    <span className="block text-brand-700">Paket Hemat</span>
                    <span className="font-bold text-brand-900">
                      {formatRupiah(course.pricePackage)}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/daftar?courseId=${course.id}&serviceType=CLASS_PACKAGE`}
                    className="flex-1 rounded-lg bg-brand-600 py-2 text-center text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    Daftar Kelas
                  </Link>
                  {course.trialAvailable && (
                    <Link
                      href={`/daftar?courseId=${course.id}&serviceType=FREE_TRIAL`}
                      className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      Trial
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Request Banner */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <BookOpen className="mt-0.5 h-6 w-6 shrink-0 text-brand-700" />
          <div>
            <h3 className="text-base font-bold text-brand-900">
              Butuh Mata Pelajaran atau Mata Kuliah Lain? (Bisa Request)
            </h3>
            <p className="mt-1 text-xs text-brand-800">
              Kami melayani permintaan pendampingan materi khusus di luar daftar
              di atas—tetap sesuai koridor bimbingan belajar, bukan joki tugas
              atau ujian.
            </p>
          </div>
        </div>
        <Link
          href="/daftar?serviceType=CUSTOM_REQUEST"
          className="shrink-0 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-800"
        >
          Request Topik Khusus
        </Link>
      </div>
    </div>
  );
}
