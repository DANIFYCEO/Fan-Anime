"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { VideoPlayer } from "@/components/anime/video-player";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VideoSourceEntry, EpisodeEntry } from "@/types";

export default function WatchPage() {
  const { episodeId } = useParams<{ episodeId: string }>();
  const router = useRouter();
  const [sources, setSources] = useState<VideoSourceEntry[]>([]);
  const [activeSource, setActiveSource] = useState<VideoSourceEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [episode, setEpisode] = useState<EpisodeEntry | null>(null);
  const [animeTitle, setAnimeTitle] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [watchRes, epRes] = await Promise.all([
          fetch(`/api/anime/watch/${episodeId}`),
          fetch(`/api/anime/episode/${episodeId}`),
        ]);

        const watchData = await watchRes.json();
        const epData = await epRes.json();

        setSources(watchData.sources || []);
        setEpisode(epData);

        const preferred = watchData.sources?.find((s: VideoSourceEntry) => s.quality === "1080p")
          || watchData.sources?.find((s: VideoSourceEntry) => s.quality === "720p")
          || watchData.sources?.[0];

        if (preferred) setActiveSource(preferred);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [episodeId]);

  const handleDownload = useCallback(async () => {
    try {
      const res = await fetch("/api/anime/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "anonymous",
          episodeId,
          quality: activeSource?.quality || "720p",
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
  }, [episodeId, activeSource]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="aspect-video rounded-2xl bg-surface-800" />
        <div className="h-6 w-64 bg-surface-800 rounded" />
        <div className="h-4 w-96 bg-surface-800 rounded" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="aspect-video rounded-2xl overflow-hidden bg-black">
        {activeSource ? (
          <VideoPlayer
            src={activeSource.url}
            className="w-full h-full"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-surface-400">No video source available</p>
              {sources.length > 0 && (
                <p className="text-surface-500 text-sm mt-2">
                  Sources found but unable to play. Try a different quality.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">
            {episode?.title || `Episode ${episode?.episodeNumber || ""}`}
          </h1>
          <p className="text-surface-400 text-sm">{animeTitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
          >
            Back
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleDownload}
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </Button>
        </div>
      </div>

      {sources.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-surface-400 mb-2">Quality</h3>
          <div className="flex flex-wrap gap-2">
            {sources.map((src) => (
              <button
                key={src.id}
                onClick={() => setActiveSource(src)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                  activeSource?.id === src.id
                    ? "bg-brand-600 text-white"
                    : "bg-surface-800 text-surface-300 hover:bg-surface-700"
                )}
              >
                {src.label}
                {src.lang === "dub" && " (Dub)"}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
