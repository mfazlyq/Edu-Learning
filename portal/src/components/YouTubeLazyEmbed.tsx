"use client";

import { useState } from "react";
import { ExternalLink, Play, Youtube } from "lucide-react";
import type { ExcelVideoResource } from "@/lib/excel-course";

interface YouTubeLazyEmbedProps {
  video: ExcelVideoResource;
}

export default function YouTubeLazyEmbed({ video }: YouTubeLazyEmbedProps) {
  const [loaded, setLoaded] = useState(false);

  const isPlaylist = video.type === "playlist" && video.playlistId;
  const embedSrc = isPlaylist
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(
        video.playlistId!
      )}&rel=0`
    : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        video.videoId || ""
      )}?rel=0`;

  const thumbnailUrl =
    video.type === "video" && video.videoId
      ? `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`
      : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* 16:9 Responsive Player Container (Lazy Load) */}
      <div className="relative aspect-video w-full bg-slate-900">
        {loaded ? (
          <iframe
            src={embedSrc}
            title={`${video.title} — ${video.channelName}`}
            className="h-full w-full border-0"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="group relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label={`Putar video ${video.title}`}
          >
            {thumbnailUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={thumbnailUrl}
                alt={`Thumbnail ${video.title}`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-300 group-hover:scale-[1.02] group-hover:opacity-90"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900" />
            )}

            <div className="absolute inset-0 bg-slate-950/45 transition group-hover:bg-slate-950/35" />

            <div className="relative z-10 flex flex-col items-center gap-3 px-4 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg ring-4 ring-white/25 transition group-hover:scale-105 group-hover:bg-red-500">
                <Play className="ml-1 h-7 w-7 fill-current" />
              </span>
              <span className="rounded-full bg-slate-950/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                {isPlaylist
                  ? "Klik untuk Muat Playlist YouTube (No-Cookie)"
                  : "Klik untuk Memuat Video YouTube"}
              </span>
            </div>
          </button>
        )}
      </div>

      {/* Metadata + Indonesian Summary */}
      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
              <Youtube className="h-3.5 w-3.5" />
              Channel: {video.channelName}
            </span>
            <h4 className="mt-1.5 text-sm font-bold text-slate-900 sm:text-base">
              {video.title}
            </h4>
          </div>

          <a
            href={video.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          >
            Tonton di YouTube
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          {video.summaryId}
        </p>

        {video.watchPoints.length > 0 && (
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-amber-900">
              Poin Penting yang Perlu Diperhatikan
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-amber-950/90">
              {video.watchPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="text-[11px] text-slate-500">
          Catatan jujur: Video pendamping berbahasa Inggris (subtitle otomatis YouTube tersedia), ringkasan &amp; file latihan berbahasa Indonesia disusun oleh Digilearn.
        </p>
      </div>
    </div>
  );
}
