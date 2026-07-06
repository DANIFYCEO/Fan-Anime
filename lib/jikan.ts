/**
 * Jikan v4 API Client — Mobile version
 * Calls Jikan DIRECTLY (no proxy needed — no CORS in React Native)
 *
 * Jikan API: https://docs.api.jikan.moe/
 */

const BASE = 'https://api.jikan.moe/v4';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface JikanImage {
  image_url: string;
  small_image_url: string;
  large_image_url: string;
}

export interface JikanGenre {
  mal_id: number;
  name: string;
}

export interface JikanStudio {
  mal_id: number;
  name: string;
}

export interface JikanRelation {
  relation: string;
  entry: { mal_id: number; type: string; name: string; url: string }[];
}

export interface JikanRecommendation {
  entry: {
    mal_id: number;
    title: string;
    images: { jpg: JikanImage };
    url: string;
  };
  votes: number;
}

/** Normalised anime type used across the entire app */
export interface JikanAnime {
  id: number;
  title: {
    english: string | null;
    romaji: string;
    native: string | null;
  };
  coverImage: {
    extraLarge: string;
    large: string;
    medium: string;
    color: string | null;
  };
  bannerImage: string | null;
  episodes: number | null;
  duration: string | null;
  format: string;
  status: string;
  season: string | null;
  seasonYear: number | null;
  averageScore: number | null;
  popularity: number | null;
  genres: string[];
  studios: string[];
  description: string | null;
  trailerUrl: string | null;
  rating: string | null;
  source: string | null;
  relations?: JikanRelation[];
}

export interface JikanEpisode {
  mal_id: number;
  title: string | null;
  title_japanese: string | null;
  aired: string | null;
  score: number | null;
  filler: boolean;
  recap: boolean;
  forum_url: string | null;
}

// ─── Mapper ──────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapAnime(raw: any): JikanAnime {
  return {
    id: raw.mal_id,
    title: {
      english: raw.title_english ?? null,
      romaji: raw.title ?? '',
      native: raw.title_japanese ?? null,
    },
    coverImage: {
      extraLarge:
        raw.images?.jpg?.large_image_url ?? raw.images?.jpg?.image_url ?? '',
      large: raw.images?.jpg?.large_image_url ?? raw.images?.jpg?.image_url ?? '',
      medium: raw.images?.jpg?.image_url ?? '',
      color: null,
    },
    bannerImage: null,
    episodes: raw.episodes ?? null,
    duration: raw.duration ?? null,
    format: normaliseFormat(raw.type),
    status: normaliseStatus(raw.status),
    season: raw.season ? raw.season.toUpperCase() : null,
    seasonYear: raw.year ?? null,
    averageScore: raw.score != null ? Math.round(raw.score * 10) : null,
    popularity: raw.popularity ?? null,
    genres: (raw.genres ?? []).map((g: JikanGenre) => g.name),
    studios: (raw.studios ?? []).map((s: JikanStudio) => s.name),
    description: raw.synopsis ?? null,
    trailerUrl: raw.trailer?.url ?? null,
    rating: raw.rating ?? null,
    source: raw.source ?? null,
    relations: raw.relations ?? [],
  };
}

function normaliseFormat(type: string | null): string {
  const map: Record<string, string> = {
    TV: 'TV',
    Movie: 'MOVIE',
    OVA: 'OVA',
    ONA: 'ONA',
    Special: 'SPECIAL',
    Music: 'MUSIC',
    'TV Special': 'SPECIAL',
    Unknown: 'TV',
  };
  return type ? (map[type] ?? type.toUpperCase()) : 'TV';
}

function normaliseStatus(status: string | null): string {
  if (!status) return 'FINISHED';
  if (status.includes('Airing')) return 'RELEASING';
  if (status.includes('Finished')) return 'FINISHED';
  if (status.includes('Upcoming') || status.includes('Not yet'))
    return 'NOT_YET_RELEASED';
  return status.toUpperCase();
}

function mapUnique(items: any[]): JikanAnime[] {
  const seen = new Set<number>();
  const out: JikanAnime[] = [];
  for (const item of items) {
    if (!item?.mal_id || seen.has(item.mal_id)) continue;
    seen.add(item.mal_id);
    out.push(mapAnime(item));
  }
  return out;
}

// ─── Fetch helper ─────────────────────────────────────────────────────────────

async function jikanFetch(path: string): Promise<unknown> {
  const res = await fetch(`${BASE}/${path}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Jikan ${res.status}: ${path}`);
  return res.json();
}

// ─── API ──────────────────────────────────────────────────────────────────────

export async function getTopAnime(page = 1, limit = 20): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(
    `top/anime?page=${page}&limit=${limit}&filter=bypopularity`
  );
  return mapUnique(data?.data ?? []);
}

export async function getPopularAnime(limit = 20): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(`seasons/now?limit=${limit}`);
  const items: any[] = data?.data ?? [];
  items.sort((a, b) => (b.members ?? 0) - (a.members ?? 0));
  return mapUnique(items);
}

export async function getTopRatedAnime(
  page = 1,
  limit = 20
): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(
    `top/anime?page=${page}&limit=${limit}`
  );
  return mapUnique(data?.data ?? []);
}

export async function getAiringAnime(
  page = 1,
  limit = 20
): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(
    `top/anime?page=${page}&limit=${limit}&filter=airing`
  );
  return mapUnique(data?.data ?? []);
}

export async function getUpcomingAnime(
  page = 1,
  limit = 20
): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(
    `top/anime?page=${page}&limit=${limit}&filter=upcoming`
  );
  return mapUnique(data?.data ?? []);
}

export async function getSeasonalAnime(limit = 20): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(`seasons/now?limit=${limit}`);
  return mapUnique(data?.data ?? []);
}

export async function getMovies(page = 1, limit = 20): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(
    `anime?type=movie&order_by=score&sort=desc&page=${page}&limit=${limit}&sfw`
  );
  return mapUnique(data?.data ?? []);
}

export async function getOVAs(page = 1, limit = 20): Promise<JikanAnime[]> {
  const data: any = await jikanFetch(
    `anime?type=ova&order_by=score&sort=desc&page=${page}&limit=${limit}&sfw`
  );
  return mapUnique(data?.data ?? []);
}

export async function searchAnime(
  query: string,
  options: { type?: string; year?: number; page?: number; limit?: number } = {}
): Promise<JikanAnime[]> {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (options.type) params.set('type', options.type);
  params.set('page', String(options.page ?? 1));
  params.set('limit', String(options.limit ?? 20));
  params.set('order_by', 'popularity');
  const data: any = await jikanFetch(`anime?${params.toString()}`);
  return mapUnique(data?.data ?? []);
}

export async function getAnimeDetails(id: number): Promise<JikanAnime | null> {
  try {
    const data: any = await jikanFetch(`anime/${id}/full`);
    if (!data?.data) return null;
    return mapAnime(data.data);
  } catch {
    return null;
  }
}

export async function getAnimeEpisodes(
  id: number,
  page = 1
): Promise<{ episodes: JikanEpisode[]; hasNextPage: boolean; total: number | null }> {
  try {
    const data: any = await jikanFetch(`anime/${id}/episodes?page=${page}`);
    return {
      episodes: data?.data ?? [],
      hasNextPage: data?.pagination?.has_next_page ?? false,
      total: data?.pagination?.items?.total ?? null,
    };
  } catch {
    return { episodes: [], hasNextPage: false, total: null };
  }
}

export async function getAnimeRecommendations(
  id: number
): Promise<JikanAnime[]> {
  try {
    const data: any = await jikanFetch(`anime/${id}/recommendations`);
    return (data?.data ?? [])
      .slice(0, 12)
      .map((r: JikanRecommendation) => ({
        id: r.entry.mal_id,
        title: { english: r.entry.title, romaji: r.entry.title, native: null },
        coverImage: {
          extraLarge:
            r.entry.images?.jpg?.large_image_url ??
            r.entry.images?.jpg?.image_url ??
            '',
          large: r.entry.images?.jpg?.image_url ?? '',
          medium: r.entry.images?.jpg?.image_url ?? '',
          color: null,
        },
        bannerImage: null,
        episodes: null,
        duration: null,
        format: 'TV',
        status: 'FINISHED',
        season: null,
        seasonYear: null,
        averageScore: null,
        popularity: null,
        genres: [],
        studios: [],
        description: null,
        trailerUrl: null,
        rating: null,
        source: null,
      }));
  } catch {
    return [];
  }
}

export function getCurrentSeason(): { season: string; year: number } {
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();
  let season = 'WINTER';
  if (month >= 4 && month <= 6) season = 'SPRING';
  else if (month >= 7 && month <= 9) season = 'SUMMER';
  else if (month >= 10 && month <= 12) season = 'FALL';
  return { season, year };
}
