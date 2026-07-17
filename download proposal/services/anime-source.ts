import "server-only";
import { prisma } from "@/lib/prisma";
import type { VideoSourceEntry } from "@/types";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || "";
const RAPIDAPI_HOST = "anime-streaming.p.rapidapi.com";

export class AnimeSourceResolver {
  static async resolveSources(episodeId: string): Promise<VideoSourceEntry[]> {
    const cached = await prisma.videoSource.findMany({
      where: { episodeId },
      orderBy: { priority: "asc" },
    });
    if (cached.length > 0) {
      return cached.map((s) => ({
        id: s.id,
        label: s.label,
        quality: s.quality,
        url: s.url,
        type: s.type as "hls" | "mp4" | "dash",
        lang: s.lang as "sub" | "dub",
      }));
    }

    const episode = await prisma.episode.findUnique({
      where: { id: episodeId },
      include: { anime: true },
    });
    if (!episode) throw new Error("Episode not found");

    const sources = await this.fetchFromProvider(episode.anime.malId, episode.episodeNumber);

    if (sources.length > 0) {
      await prisma.videoSource.createMany({
        data: sources.map((s, i) => ({
          episodeId,
          label: s.label,
          quality: s.quality,
          url: s.url,
          type: s.type,
          lang: s.lang,
          priority: i,
        })),
      });
    }

    return sources;
  }

  static async refreshSources(episodeId: string): Promise<VideoSourceEntry[]> {
    await prisma.videoSource.deleteMany({ where: { episodeId } });
    return this.resolveSources(episodeId);
  }

  private static async fetchFromProvider(
    malId: number,
    episodeNumber: number
  ): Promise<VideoSourceEntry[]> {
    const provider = (process.env.ANIME_SOURCE_PROVIDER || "rapidapi").toLowerCase();

    switch (provider) {
      case "rapidapi":
        return this.fetchFromRapidAPI(malId, episodeNumber);
      case "anipub":
        return this.fetchFromAniPub(malId, episodeNumber);
      default:
        return this.fetchFromRapidAPI(malId, episodeNumber);
    }
  }

  private static async fetchFromRapidAPI(
    malId: number,
    episodeNumber: number
  ): Promise<VideoSourceEntry[]> {
    if (!RAPIDAPI_KEY) {
      console.warn("[AnimeSource] No RAPIDAPI_KEY set, returning mock sources");
      return this.getMockSources(malId, episodeNumber);
    }

    try {
      const searchRes = await fetch(
        `https://${RAPIDAPI_HOST}/search/${encodeURIComponent(String(malId))}`,
        { headers: { "x-rapidapi-key": RAPIDAPI_KEY, "x-rapidapi-host": RAPIDAPI_HOST } }
      );
      const searchData = await searchRes.json();
      const animeId = searchData?.results?.[0]?.id || searchData?.[0]?.id;
      if (!animeId) throw new Error("Anime not found on provider");

      const watchRes = await fetch(
        `https://${RAPIDAPI_HOST}/watch/${animeId}-episode-${episodeNumber}`,
        { headers: { "x-rapidapi-key": RAPIDAPI_KEY, "x-rapidapi-host": RAPIDAPI_HOST } }
      );
      const watchData = await watchRes.json();

      const sources: VideoSourceEntry[] = [];
      const rawSources = watchData?.sources || watchData?.data?.sources || [];

      for (const src of rawSources) {
        if (src.url) {
          sources.push({
            id: crypto.randomUUID(),
            label: src.quality || src.label || "Auto",
            quality: src.quality || "auto",
            url: src.url,
            type: src.url.includes(".m3u8") ? "hls" : "mp4",
            lang: "sub",
          });
        }
      }

      return sources;
    } catch (err) {
      console.error("[AnimeSource] RapidAPI error:", err);
      return this.getMockSources(malId, episodeNumber);
    }
  }

  private static async fetchFromAniPub(
    malId: number,
    episodeNumber: number
  ): Promise<VideoSourceEntry[]> {
    try {
      const infoRes = await fetch(`https://api.anipub.xyz/anime/${malId}`);
      const info = await infoRes.json();

      const epId = info?.episodes?.[episodeNumber - 1]?.id;
      if (!epId) throw new Error("Episode not found on AniPub");

      const watchRes = await fetch(`https://api.anipub.xyz/watch/${epId}`);
      const watch = await watchRes.json();

      const sources: VideoSourceEntry[] = [];
      const raw = watch?.sources || [];

      for (const src of raw) {
        if (src.url) {
          sources.push({
            id: crypto.randomUUID(),
            label: src.quality || "Auto",
            quality: src.quality || "auto",
            url: src.url,
            type: src.url.includes(".m3u8") ? "hls" : "mp4",
            lang: "sub",
          });
        }
      }

      if (watch?.dub?.url) {
        sources.push({
          id: crypto.randomUUID(),
          label: "Dub",
          quality: "auto",
          url: watch.dub.url,
          type: watch.dub.url.includes(".m3u8") ? "hls" : "mp4",
          lang: "dub",
        });
      }

      return sources;
    } catch (err) {
      console.error("[AnimeSource] AniPub error:", err);
      return this.getMockSources(malId, episodeNumber);
    }
  }

  private static getMockSources(malId: number, episodeNumber: number): VideoSourceEntry[] {
    return [
      {
        id: crypto.randomUUID(),
        label: "1080p",
        quality: "1080p",
        url: `https://example.com/stream/${malId}/${episodeNumber}/1080p.m3u8`,
        type: "hls",
        lang: "sub",
      },
      {
        id: crypto.randomUUID(),
        label: "720p",
        quality: "720p",
        url: `https://example.com/stream/${malId}/${episodeNumber}/720p.m3u8`,
        type: "hls",
        lang: "sub",
      },
      {
        id: crypto.randomUUID(),
        label: "480p",
        quality: "480p",
        url: `https://example.com/stream/${malId}/${episodeNumber}/480p.m3u8`,
        type: "hls",
        lang: "sub",
      },
    ];
  }
}
