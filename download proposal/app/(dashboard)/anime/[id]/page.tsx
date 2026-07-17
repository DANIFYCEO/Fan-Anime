"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { EpisodeList } from "@/components/anime/episode-list";
import { cn } from "@/lib/utils";
import type { AnimeEntry, EpisodeEntry } from "@/types";

export default function AnimeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [anime, setAnime] = useState<AnimeEntry | null>(null);
  const [episodes, setEpisodes] = useState<EpisodeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSeason, setActiveSeason] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/anime/${id}`);
        const data = await res.json();
        setAnime(data);

        const epRes = await fetch(`/api/anime/${data.id}/episodes?limit=200`);
        const epData = await epRes.json();
        setEpisodes(epData.episodes || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleSelect = useCallback(
    (ep: EpisodeEntry) => {
      router.push(`/anime/watch/${ep.id}`);
    },
    [router]
  );

  const handleDownloadSingle = useCallback(async (ep: EpisodeEntry) => {
    setDownloading((prev) => [...prev, ep.id]);
    try {
      const res = await fetch("/api/anime/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "anonymous",
          episodeId: ep.id,
          quality: "720p",
        }),
      });
      const data = await res.json();
      if (data.job) {
        const { addActiveDownload } = await import("@/store/anime-store");
        addActiveDownload(data.job);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleBatchDownload = useCallback(async () => {
    if (!anime) return;
    setDownloading(episodes.map((e) => e.id));
    try {
      const res = await fetch("/api/anime/download/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "anonymous",
          animeId: anime.id,
          quality: "720p",
        }),
      });
      const data = await res.json();
      if (data.batch) {
        const { setActiveBatchId } = await import("@/store/anime-store");
        setActiveBatchId(data.batch.id);
      }
    } catch (err) {
      console.error(err);
    }
  }, [anime, episodes]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-64 rounded-2xl bg-surface-800" />
        <div className="h-8 w-64 bg-surface-800 rounded" />
        <div className="h-4 w-full bg-surface-800 rounded" />
        <div className="h-4 w-3/4 bg-surface-800 rounded" />
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="text-center py-12">
        <p className="text-surface-400">Anime not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/anime")}>
          Back to browse
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="relative rounded-2xl overflow-hidden min-h-[200px] lg:min-h-[300px]">
        {anime.bannerUrl ? (
          <div className="absolute inset-0">
            <Image
              src={anime.bannerUrl}
              alt={anime.title}
              fill
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-950 via-surface-950/60 to-transparent" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-brand-900/20 to-surface-900" />
        )}

        <div className="relative flex flex-col sm:flex-row gap-6 p-6 pt-20 lg:pt-24">
          <div className="flex-shrink-0">
            {anime.imageUrl ? (
              <Image
                src={anime.imageUrl}
                alt={anime.title}
                width={180}
                height={252}
                className="rounded-xl shadow-xl w-[120px] sm:w-[180px]"
              />
            ) : (
              <div className="w-[120px] sm:w-[180px] aspect-[3/4] rounded-xl bg-surface-800 flex items-center justify-center">
                <span className="text-surface-500 text-3xl">?</span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-end gap-3 flex-1">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-white">{anime.title}</h1>
              {anime.titleJapanese && (
                <p className="text-surface-400 text-sm mt-1">{anime.titleJapanese}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              {anime.score && (
                <span className="px-2 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 text-xs font-semibold">
                  ★ {anime.score.toFixed(1)}
                </span>
              )}
              {anime.type && <span className="text-surface-400">{anime.type}</span>}
              {anime.year && <span className="text-surface-400">{anime.year}</span>}
              {anime.totalEpisodes && (
                <span className="text-surface-400">{anime.totalEpisodes} episodes</span>
              )}
              {anime.status && (
                <span
                  className={cn(
                    "text-xs",
                    anime.status === "Currently Airing" || anime.status === "Airing"
                      ? "text-green-400"
                      : "text-surface-400"
                  )}
                >
                  {anime.status}
                </span>
              )}
              {anime.rating && <span className="text-surface-400">{anime.rating}</span>}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {anime.genres?.map((g) => (
                <span
                  key={g}
                  className="px-2 py-1 rounded-lg bg-surface-800 text-surface-300 text-xs"
                >
                  {g}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {anime.studios?.map((s) => (
                <span key={s} className="text-xs text-surface-500">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {anime.synopsis && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">Synopsis</h3>
          <p className="text-surface-300 leading-relaxed text-sm whitespace-pre-line line-clamp-6">
            {anime.synopsis}
          </p>
        </div>
      )}

      <EpisodeList
        episodes={episodes}
        animeId={anime.id}
        animeTitle={anime.title}
        onSelect={handleSelect}
        onDownload={handleDownloadSingle}
        onBatchDownload={handleBatchDownload}
        downloading={downloading}
      />
    </div>
  );
}
