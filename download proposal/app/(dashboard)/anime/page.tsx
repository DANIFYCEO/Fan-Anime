"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimeCard } from "@/components/anime/anime-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { JikanAnime } from "@/types";

export default function AnimeBrowsePage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<JikanAnime[]>([]);
  const [trending, setTrending] = useState<JikanAnime[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    fetch("/api/anime/search?q=trending&page=1")
      .then((r) => r.json())
      .then((d) => {
        if (d.results) setTrending(d.results.slice(0, 12));
      })
      .catch(() => {});
  }, []);

  const handleSearch = useCallback(async (q: string) => {
    if (q.length < 2) return;
    setIsSearching(true);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/anime/search?q=${encodeURIComponent(q)}&page=1`);
      const data = await res.json();
      setResults(data.results || []);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const displayAnime = hasSearched ? results : trending;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Anime</h1>
        <p className="text-surface-400 mt-1">Browse, stream, and download your favorite anime</p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 max-w-xl">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search anime by title..."
          className="flex-1"
        />
        <Button type="submit" disabled={isSearching}>
          {isSearching ? "Searching..." : "Search"}
        </Button>
      </form>

      <div>
        <h2 className="text-lg font-semibold text-white mb-4">
          {hasSearched ? "Search Results" : "Trending Now"}
        </h2>

        {isSearching ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-glass-border bg-glass animate-pulse">
                <div className="aspect-[3/4] bg-surface-800" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-surface-800 rounded w-3/4" />
                  <div className="h-3 bg-surface-800 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayAnime.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {displayAnime.map((anime) => (
              <AnimeCard key={anime.mal_id} anime={anime} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-surface-400">
              {hasSearched ? "No results found. Try a different search." : "No trending anime available."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
