"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

const SHOW_DEV_HINT = process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === "true";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForgotHelp, setShowForgotHelp] = useState(false);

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
    <div className="mx-auto max-w-md px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5 text-brand-700">
          <Lock className="h-6 w-6" />
          <h1 className="text-2xl font-extrabold text-slate-900">
            Masuk Portal
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Masuk menggunakan akun Admin, Pengajar, Tim Promosi, atau Peserta
          yang terdaftar.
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
              autoComplete="email"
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
              autoComplete="current-password"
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

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <button
              type="button"
              onClick={() => setShowForgotHelp((prev) => !prev)}
              className="font-semibold text-slate-600 underline hover:text-brand-700"
            >
              Lupa kata sandi?
            </button>
            <Link
              href="/daftar?serviceType=TOEFL_PREDICTION"
              className="font-semibold text-brand-700 hover:underline"
            >
              Belum punya akun? Daftar
            </Link>
          </div>

          {showForgotHelp && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
              Untuk reset kata sandi akun portal, silakan hubungi Admin melalui
              tombol <strong>Chat Admin / WhatsApp</strong> dengan menyertakan
              alamat email dan kode pendaftaran Anda. Jika hanya ingin mengecek
              status atau mengikuti tes TOEFL menggunakan kode pendaftaran, Anda
              juga dapat membuka{" "}
              <Link
                href="/cek-pendaftaran"
                className="font-semibold underline hover:text-brand-800"
              >
                Cek Status Pendaftaran
              </Link>
              .
            </div>
          )}
        </form>

        {SHOW_DEV_HINT && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            Mode development aktif: gunakan akun hasil seed lokal dan kata
            sandi yang dikonfigurasi pada environment Anda.
          </div>
        )}
      </div>
    </div>
  );
}
