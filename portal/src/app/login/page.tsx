"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Admin EduCore",
    email: "admin@educore.id",
    pass: "AdminEduCore2026!",
  },
  {
    label: "Tim Promosi (ALYA10)",
    email: "promo.alya@educore.id",
    pass: "DemoEduCore2026!",
  },
  {
    label: "Pengajar (TI)",
    email: "pengajar.ti@educore.id",
    pass: "DemoEduCore2026!",
  },
  {
    label: "Peserta",
    email: "peserta@educore.id",
    pass: "DemoEduCore2026!",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal.");
      } else {
        if (data.user.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/portal-saya");
        }
        router.refresh();
      }
    } catch {
      setError("Koneksi bermasalah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5 text-brand-700">
          <Lock className="h-6 w-6" />
          <h1 className="text-2xl font-extrabold text-slate-900">
            Masuk Portal
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Masuk sebagai Admin, Pengajar, Tim Promosi, atau Peserta.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Kata Sandi
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Memverifikasi..." : "Masuk"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <KeyRound className="h-3.5 w-3.5" /> Akun Demo Cepat (Klik untuk
            isi):
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-[11px] font-medium text-slate-700 hover:border-brand-400 hover:bg-brand-50"
              >
                <span className="block font-bold text-slate-900">
                  {acc.label}
                </span>
                <span className="truncate text-[10px] text-slate-500">
                  {acc.email}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
