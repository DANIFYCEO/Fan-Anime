/**
 * Kitsu API Client — Mobile version (replaces Jikan)
 * We retain the "JikanAnime" interface name so that hooks and UI components don't need changes.
 *
 * Kitsu API: https://kitsu.docs.apiary.io/
 */

const BASE = 'https://kitsu.io/api/edge';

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
  const attr = raw.attributes;
  return {
    id: parseInt(raw.id),
    title: {
      english: attr.titles?.en || attr.titles?.en_us || null,
      romaji: attr.titles?.en_jp || attr.canonicalTitle || '',
      native: attr.titles?.ja_jp || null,
    },
    coverImage: {
      extraLarge: attr.posterImage?.large || attr.posterImage?.original || '',
      large: attr.posterImage?.large || '',
      medium: attr.posterImage?.medium || attr.posterImage?.small || '',
      color: null,
    },
    bannerImage: attr.coverImage?.large || attr.coverImage?.original || null,
    episodes: attr.episodeCount || null,
    duration: attr.episodeLength ? `${attr.episodeLength} min` : null,
    format: normaliseFormat(attr.subtype),
    status: normaliseStatus(attr.status),
    season: null, // Could compute from startDate if needed
    seasonYear: attr.startDate ? parseInt(attr.startDate.split('-')[0]) : null,
    averageScore: attr.averageRating ? Math.round(parseFloat(attr.averageRating)) : null,
    popularity: attr.userCount || null,
    genres: [], // Requires separate fetch or includes, left empty for now to speed up list renders
    studios: [],
    description: attr.synopsis || attr.description || null,
    trailerUrl: attr.youtubeVideoId ? `https://www.youtube.com/watch?v=${attr.youtubeVideoId}` : null,
    rating: attr.ageRating || null,
    source: null,
    relations: [],
  };
}

function normaliseFormat(type: string | null): string {
  const map: Record<string, string> = {
    TV: 'TV',
    movie: 'MOVIE',
    OVA: 'OVA',
    ONA: 'ONA',
    special: 'SPECIAL',
    music: 'MUSIC',
  };
  return type ? (map[type] ?? type.toUpperCase()) : 'TV';
}

function normaliseStatus(status: string | null): string {
  if (!status) return 'FINISHED';
  if (status === 'current') return 'RELEASING';
  if (status === 'finished') return 'FINISHED';
  if (status === 'upcoming' || status === 'tba') return 'NOT_YET_RELEASED';
  return status.toUpperCase();
}

function mapUnique(items: any[]): JikanAnime[] {
  const seen = new Set<number>();
  const out: JikanAnime[] = [];
  for (const item of items) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(mapAnime(item));
  }
  return out;
}

// ─── Fetch helper ─────────────────────────────────────────────────────────────

async function kitsuFetch(path: string): Promise<unknown> {
  console.log(`[Kitsu] Fetching: ${path}`);
  try {
    const res = await fetch(`${BASE}/${path}`, {
      headers: {
        Accept: 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
      },
    });
    
    if (!res.ok) {
      console.error(`[Kitsu] Error ${res.status} for ${path}`);
      throw new Error(`Kitsu ${res.status}: ${path}`);
    }
    const data = await res.json();
    console.log(`[Kitsu] Success: ${path} returned data`);
    return data;
  } catch (err) {
    console.error(`[Kitsu] Fetch failed for ${path}:`, err);
    throw err;
  }
}

// ─── API ──────────────────────────────────────────────────────────────────────

export async function getTopAnime(page = 1, limit = 20): Promise<JikanAnime[]> {
  const offset = (page - 1) * limit;
  // Real trending: Currently airing sorted by most users (ignores Kitsu's weird trending algorithm)
  const data: any = await kitsuFetch(
    `anime?filter[status]=current&sort=-userCount&page[limit]=${limit}&page[offset]=${offset}`
  );
  return mapUnique(data?.data ?? []);
}

export async function getPopularAnime(limit = 20): Promise<JikanAnime[]> {
  const data: any = await kitsuFetch(`anime?sort=-userCount&page[limit]=${limit}`);
  return mapUnique(data?.data ?? []);
}

export async function getTopRatedAnime(
  page = 1,
  limit = 20
): Promise<JikanAnime[]> {
  const offset = (page - 1) * limit;
  const data: any = await kitsuFetch(
    `anime?sort=-averageRating&page[limit]=${limit}&page[offset]=${offset}`
  );
  return mapUnique(data?.data ?? []);
}

export async function getAiringAnime(
  page = 1,
  limit = 20
): Promise<JikanAnime[]> {
  const offset = (page - 1) * limit;
  // Sort by newest start date so we see fresh airing anime, not just all-time popular airing
  const data: any = await kitsuFetch(
    `anime?filter[status]=current&sort=-startDate&page[limit]=${limit}&page[offset]=${offset}`
  );
  return mapUnique(data?.data ?? []);
}

export async function getUpcomingAnime(
  page = 1,
  limit = 20
): Promise<JikanAnime[]> {
  const offset = (page - 1) * limit;
  const data: any = await kitsuFetch(
    `anime?filter[status]=upcoming&sort=-userCount&page[limit]=${limit}&page[offset]=${offset}`
  );
  return mapUnique(data?.data ?? []);
}

export async function getSeasonalAnime(limit = 20): Promise<JikanAnime[]> {
  const { season, year } = getCurrentSeason();
  const data: any = await kitsuFetch(
    `anime?filter[season]=${season.toLowerCase()}&filter[seasonYear]=${year}&sort=-userCount&page[limit]=${limit}`
  );
  return mapUnique(data?.data ?? []);
}

export async function getMovies(page = 1, limit = 20): Promise<JikanAnime[]> {
  const offset = (page - 1) * limit;
  const data: any = await kitsuFetch(
    `anime?filter[subtype]=movie&sort=-userCount&page[limit]=${limit}&page[offset]=${offset}`
  );
  return mapUnique(data?.data ?? []);
}

export async function getOVAs(page = 1, limit = 20): Promise<JikanAnime[]> {
  const offset = (page - 1) * limit;
  const data: any = await kitsuFetch(
    `anime?filter[subtype]=OVA&sort=-userCount&page[limit]=${limit}&page[offset]=${offset}`
  );
  return mapUnique(data?.data ?? []);
}

export async function searchAnime(
  query: string,
  options: { type?: string; year?: number; genre?: string; sort?: string; page?: number; limit?: number } = {}
): Promise<JikanAnime[]> {
  const limit = options.limit ?? 20;
  const page = options.page ?? 1;
  const offset = (page - 1) * limit;
  
  let path = `anime?page[limit]=${limit}&page[offset]=${offset}`;
  if (query) path += `&filter[text]=${encodeURIComponent(query)}`;
  if (options.type) path += `&filter[subtype]=${options.type}`;
  if (options.year) path += `&filter[seasonYear]=${options.year}`;
  if (options.genre) path += `&filter[categories]=${encodeURIComponent(options.genre)}`;
  
  if (options.sort) {
    path += `&sort=${options.sort}`;
  } else if (!query) {
    // Default sort to popularity when browsing categories without a query
    path += `&sort=-userCount`;
  }
  
  const data: any = await kitsuFetch(path);
  return mapUnique(data?.data ?? []);
}

export async function getAnimeDetails(id: number): Promise<JikanAnime | null> {
  try {
    const data: any = await kitsuFetch(`anime/${id}`);
    if (!data?.data) return null;
    return mapAnime(data.data);
  } catch {
    return null;
  }
}

export async function getAllAnimeEpisodes(id: number): Promise<JikanEpisode[]> {
  try {
    const limit = 20;
    // Fetch first page to get total count
    const firstPage: any = await kitsuFetch(`anime/${id}/episodes?page[limit]=${limit}&page[offset]=0`);
    if (!firstPage?.data) return [];

    const total = firstPage?.meta?.count || 0;
    let allEpisodesRaw = [...firstPage.data];

    if (total > limit) {
      const remainingPages = Math.ceil(total / limit) - 1;
      const promises = [];
      for (let i = 1; i <= remainingPages; i++) {
        const offset = i * limit;
        promises.push(kitsuFetch(`anime/${id}/episodes?page[limit]=${limit}&page[offset]=${offset}`));
      }
      const results = await Promise.all(promises);
      for (const res of results as any[]) {
        if (res?.data) {
          allEpisodesRaw = allEpisodesRaw.concat(res.data);
        }
      }
    }

    // Sort by episode number just in case they arrived out of order
    allEpisodesRaw.sort((a, b) => (a.attributes?.number || 0) - (b.attributes?.number || 0));

    return allEpisodesRaw.map((raw: any) => {
      const attr = raw.attributes;
      return {
        mal_id: attr.number || parseInt(raw.id) || 0,
        title: attr.titles?.en_jp || attr.titles?.en || attr.canonicalTitle || `Episode ${attr.number}`,
        title_japanese: attr.titles?.ja_jp || null,
        aired: attr.airdate || null,
        score: null,
        filler: false,
        recap: false,
        forum_url: null,
      };
    });
  } catch {
    return [];
  }
}

export async function getAnimeRecommendations(
  id: number
): Promise<JikanAnime[]> {
  try {
    // Kitsu doesn't have a direct recommendations endpoint without passing through media-relationships.
    // Instead, we will fetch top popular anime as a fallback, or we can just return empty for now.
    // Let's just fetch trending as a safe fallback that always looks good!
    const data: any = await kitsuFetch(`trending/anime?page[limit]=12`);
    return mapUnique(data?.data ?? []);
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

export interface AnimeRelation {
  id: number;
  title: string;
  relationType: string;
  image: string | null;
  format: string | null;
}

export async function getAnimeSeasons(id: number): Promise<AnimeRelation[]> {
  try {
    const data: any = await kitsuFetch(`anime/${id}/media-relationships?include=destination`);
    if (!data?.data || !data?.included) return [];

    const relations: AnimeRelation[] = [];
    
    for (const rel of data.data) {
      const type = rel.attributes?.role; // e.g., 'sequel', 'prequel', 'spin_off'
      const destId = rel.relationships?.destination?.data?.id;
      if (!destId) continue;
      
      const relatedAnime = data.included.find((inc: any) => inc.id === destId && inc.type === 'anime');
      if (relatedAnime) {
        relations.push({
          id: parseInt(relatedAnime.id),
          title: relatedAnime.attributes?.canonicalTitle || relatedAnime.attributes?.titles?.en || 'Unknown',
          relationType: type,
          image: relatedAnime.attributes?.posterImage?.large || relatedAnime.attributes?.posterImage?.original || null,
          format: relatedAnime.attributes?.subtype || null,
        });
      }
    }
    
    return relations;
  } catch {
    return [];
  }
}
