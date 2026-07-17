"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { JikanAnime } from "@/types";

interface AnimeCardProps {
  anime: JikanAnime;
  className?: string;
}

export function AnimeCard({ anime, className }: AnimeCardProps) {
  const imageUrl = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url;

  return (
    <Link
      href={`/anime/${anime.mal_id}`}
      className={cn(
        "group relative rounded-2xl overflow-hidden border border-glass-border bg-glass backdrop-blur-xl",
        "hover:border-brand-500/30 hover:shadow-xl hover:shadow-brand-500/5 transition-all duration-300",
        "flex flex-col",
        className
      )}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={anime.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
          />
        ) : (
          <div className="w-full h-full bg-surface-800 flex items-center justify-center">
            <span className="text-surface-500 text-4xl">?</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        <div className="absolute top-2 right-2">
          {anime.score && (
            <span className="px-2 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 text-xs font-semibold backdrop-blur-sm">
              ★ {anime.score.toFixed(1)}
            </span>
          )}
        </div>

        {anime.type && (
          <div className="absolute top-2 left-2">
            <span className="px-2 py-1 rounded-lg bg-brand-500/20 text-brand-400 text-xs font-semibold backdrop-blur-sm">
              {anime.type}
            </span>
          </div>
        )}
      </div>

      <div className="p-3 flex-1 flex flex-col gap-1.5">
        <h3 className="text-sm font-semibold text-white leading-tight line-clamp-2 group-hover:text-brand-400 transition-colors">
          {anime.title}
        </h3>

        <div className="flex items-center gap-2 text-xs text-surface-400">
          {anime.year && <span>{anime.year}</span>}
          {anime.episodes && (
            <>
              <span>•</span>
              <span>{anime.episodes} eps</span>
            </>
          )}
          {anime.status && (
            <>
              <span>•</span>
              <span className={anime.airing ? "text-green-400" : ""}>
                {anime.airing ? "Airing" : "Finished"}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-1 mt-auto">
          {anime.genres?.slice(0, 3).map((g) => (
            <span
              key={g.mal_id}
              className="px-1.5 py-0.5 rounded-md bg-surface-800 text-surface-400 text-[10px]"
            >
              {g.name}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
