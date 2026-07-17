import "server-only";
import { prisma } from "@/lib/prisma";
import type { JikanAnime, JikanEpisode } from "@/types";

const JIKAN_BASE = "https://api.jikan.moe/v4";
const REQUEST_DELAY = 350;
let lastRequest = 0;

async function jikanFetch<T>(path: string): Promise<T> {
  const now = Date.now();
  const elapsed = now - lastRequest;
  if (elapsed < REQUEST_DELAY) {
    await new Promise((r) => setTimeout(r, REQUEST_DELAY - elapsed));
  }
  lastRequest = Date.now();
  const res = await fetch(`${JIKAN_BASE}${path}`);
  if (!res.ok) {
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 2000));
      return jikanFetch(path);
    }
    throw new Error(`Jikan API error: ${res.status}`);
  }
  const data = await res.json();
  return data as T;
}

export class AnimeMetadataService {
  static async search(query: string, page = 1) {
    const data = await jikanFetch<{ data: JikanAnime[] }>(
      `/anime?q=${encodeURIComponent(query)}&page=${page}&sfw=true`
    );
    return data.data;
  }

  static async getByMalId(malId: number) {
    const data = await jikanFetch<{ data: JikanAnime }>(`/anime/${malId}/full`);
    return data.data;
  }

  static async getEpisodes(malId: number, page = 1) {
    const data = await jikanFetch<{ data: JikanEpisode[] }>(
      `/anime/${malId}/episodes?page=${page}`
    );
    return data.data;
  }

  static async getAllEpisodes(malId: number): Promise<JikanEpisode[]> {
    const first = await jikanFetch<{ data: JikanEpisode[]; pagination: { last_visible_page: number } }>(
      `/anime/${malId}/episodes?page=1`
    );
    const all = [...first.data];
    for (let p = 2; p <= first.pagination.last_visible_page; p++) {
      const page = await jikanFetch<{ data: JikanEpisode[] }>(
        `/anime/${malId}/episodes?page=${p}`
      );
      all.push(...page.data);
    }
    return all;
  }

  static async syncAnime(malId: number) {
    const existing = await prisma.anime.findUnique({ where: { malId } });
    if (existing) return existing;

    const anime = await this.getByMalId(malId);
    const jikanEps = await this.getAllEpisodes(malId);

    const created = await prisma.anime.create({
      data: {
        malId: anime.mal_id,
        title: anime.title,
        titleJapanese: anime.title_japanese,
        titleEnglish: anime.title_english,
        synopsis: anime.synopsis,
        imageUrl: anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url || null,
        bannerUrl: anime.images?.webp?.large_image_url || null,
        type: anime.type,
        status: anime.status,
        rating: anime.rating,
        score: anime.score || null,
        rank: anime.rank || null,
        popularity: anime.popularity || null,
        season: anime.season || null,
        year: anime.year || null,
        genres: anime.genres?.map((g) => g.name) || [],
        studios: anime.studios?.map((s) => s.name) || [],
        totalEpisodes: anime.episodes || null,
        duration: anime.duration || null,
        source: anime.source || null,
        airedFrom: anime.aired?.from ? new Date(anime.aired.from) : null,
        airedTo: anime.aired?.to ? new Date(anime.aired.to) : null,
        trailerUrl: anime.trailer?.url || null,
      },
    });

    if (jikanEps.length > 0) {
      await prisma.episode.createMany({
        data: jikanEps.map((ep) => ({
          animeId: created.id,
          episodeNumber: ep.mal_id,
          title: ep.title || null,
          titleJapanese: ep.title_japanese || null,
          titleRomanji: ep.title_romanji || null,
          summary: null,
          airDate: ep.aired ? new Date(ep.aired) : null,
          filler: ep.filler || false,
          recap: ep.recap || false,
          malId: ep.mal_id,
        })),
        skipDuplicates: true,
      });
    }

    return created;
  }
}
