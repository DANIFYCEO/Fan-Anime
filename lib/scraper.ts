// Anime Scraper Engine
// Fetches episode streaming links and download links from Consumet API / public clones.

const PROVIDERS = [
  'https://consumet-api-clone.vercel.app/anime/gogoanime',
  'https://api.consumet.org/anime/gogoanime',
];

export interface StreamingSource {
  url: string;
  quality: string;
  isM3U8: boolean;
}

export interface EpisodeDetails {
  id: string;
  number: number;
  sources: StreamingSource[];
  download?: string;
}

/**
 * Normalizes an anime title to create a valid Gogoanime slug.
 */
function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Fetches the streaming sources for a specific episode.
 * Requires the anime's romaji title and the episode number.
 */
export async function getEpisodeStreamingLinks(
  animeTitle: string,
  episodeNumber: number
): Promise<EpisodeDetails | null> {
  const slug = toSlug(animeTitle);
  const episodeId = `${slug}-episode-${episodeNumber}`;

  for (const baseUrl of PROVIDERS) {
    try {
      // 1. Fetch episode watch data
      const watchUrl = `${baseUrl}/watch/${episodeId}`;
      const res = await fetch(watchUrl);
      
      if (!res.ok) continue;
      
      const data = await res.json();
      if (!data?.sources || data.sources.length === 0) continue;

      const sources: StreamingSource[] = data.sources.map((s: any) => ({
        url: s.url,
        quality: s.quality,
        isM3U8: s.isM3U8,
      }));

      return {
        id: episodeId,
        number: episodeNumber,
        sources,
        download: data.download,
      };
    } catch (e) {
      console.warn(`Scraper failed for ${baseUrl}:`, e);
      continue;
    }
  }

  // If Gogoanime format fails, try searching for the anime ID first
  try {
    const searchRes = await fetch(`${PROVIDERS[0]}/${encodeURIComponent(animeTitle)}`);
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      if (searchData?.results?.length > 0) {
        const bestMatch = searchData.results[0].id;
        const fallbackEpisodeId = `${bestMatch}-episode-${episodeNumber}`;
        
        const watchRes = await fetch(`${PROVIDERS[0]}/watch/${fallbackEpisodeId}`);
        if (watchRes.ok) {
          const watchData = await watchRes.json();
          if (watchData?.sources?.length > 0) {
            return {
              id: fallbackEpisodeId,
              number: episodeNumber,
              sources: watchData.sources.map((s: any) => ({
                url: s.url,
                quality: s.quality,
                isM3U8: s.isM3U8,
              })),
              download: watchData.download,
            };
          }
        }
      }
    }
  } catch (e) {
    console.warn(`Fallback search failed:`, e);
  }

  return null;
}
