"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { EpisodeEntry } from "@/types";

interface EpisodeListProps {
  episodes: EpisodeEntry[];
  animeId: string;
  animeTitle: string;
  currentEpisode?: string;
  onSelect: (episode: EpisodeEntry) => void;
  onDownload: (episode: EpisodeEntry) => void;
  onBatchDownload: () => void;
  downloading?: string[];
  className?: string;
}

export function EpisodeList({
  episodes,
  currentEpisode,
  onSelect,
  onDownload,
  onBatchDownload,
  downloading,
  className,
}: EpisodeListProps) {
  const [view, setView] = useState<"list" | "grid">("list");

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">
          Episodes <span className="text-surface-400 text-sm">({episodes.length})</span>
        </h3>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onBatchDownload}
            disabled={downloading && downloading.length > 0}
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download All
          </Button>
          <div className="flex rounded-lg border border-glass-border overflow-hidden">
            <button
              onClick={() => setView("list")}
              className={cn(
                "p-2 transition-colors",
                view === "list" ? "bg-brand-600 text-white" : "bg-glass text-surface-400 hover:text-white"
              )}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 4h18v2H3V4zm0 7h18v2H3v-2zm0 7h18v2H3v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setView("grid")}
              className={cn(
                "p-2 transition-colors",
                view === "grid" ? "bg-brand-600 text-white" : "bg-glass text-surface-400 hover:text-white"
              )}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        className={cn(
          view === "grid"
            ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2"
            : "space-y-1"
        )}
      >
        {episodes.map((ep) => {
          const isActive = currentEpisode === ep.id;
          const isDownloading = downloading?.includes(ep.id);

          return (
            <div
              key={ep.id}
              className={cn(
                "group flex items-center rounded-xl transition-all duration-200",
                view === "list"
                  ? "p-3 hover:bg-glass-light cursor-pointer border border-transparent hover:border-glass-border"
                  : "flex-col p-3 hover:bg-glass-light cursor-pointer rounded-xl border border-transparent hover:border-glass-border",
                isActive && "border-brand-500/30 bg-brand-500/5"
              )}
              onClick={() => onSelect(ep)}
            >
              <div
                className={cn(
                  "flex items-center gap-3 flex-1 min-w-0",
                  view === "grid" && "flex-col text-center gap-1"
                )}
              >
                <div
                  className={cn(
                    "flex-shrink-0 flex items-center justify-center rounded-lg font-mono text-sm",
                    view === "list"
                      ? "w-10 h-10 bg-surface-800 text-surface-300"
                      : "w-12 h-12 bg-surface-800 text-surface-300 text-lg"
                  )}
                >
                  {ep.episodeNumber}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm font-medium truncate",
                      isActive ? "text-brand-400" : "text-white"
                    )}
                  >
                    {ep.title || `Episode ${ep.episodeNumber}`}
                  </p>
                  {view === "list" && (
                    <div className="flex items-center gap-2 text-xs text-surface-500 mt-0.5">
                      {ep.duration && <span>{Math.round(ep.duration / 60)} min</span>}
                      {ep.filler && <span className="text-yellow-500">Filler</span>}
                      {ep.recap && <span className="text-orange-500">Recap</span>}
                    </div>
                  )}
                </div>
              </div>

              <div className={cn("flex items-center gap-1", view === "grid" && "mt-2")}>
                {isDownloading ? (
                  <span className="text-xs text-brand-400 animate-pulse">
                    Downloading...
                  </span>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownload(ep);
                    }}
                    title="Download single episode"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
