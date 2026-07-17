import useSWR from 'swr';
import {
  getTopAnime, getPopularAnime, getTopRatedAnime, getAiringAnime,
  getUpcomingAnime, getSeasonalAnime, getMovies, getOVAs,
  searchAnime, getAnimeDetails, getAllAnimeEpisodes, getAnimeSeasons, getAnimeRecommendations,
  getCurrentSeason,
  type JikanAnime, type JikanEpisode, type AnimeRelation,
} from './jikan';

const SWR_OPTS = {
  revalidateOnFocus: false,
  dedupingInterval: 300000,
  errorRetryCount: 2,
  errorRetryInterval: 15000,
};

export type { JikanAnime, JikanEpisode };

export function useTrending(perPage = 15) {
  const { data, error, isLoading } = useSWR(
    ['trending', perPage],
    () => getTopAnime(1, perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useCustomBanner(ids: number[]) {
  const { data, error, isLoading } = useSWR(
    ['customBanner', ids.join(',')],
    async () => {
      const promises = ids.map(id => getAnimeDetails(id).catch(e => {
        console.error(`Failed to fetch custom banner item ${id}:`, e);
        return null;
      }));
      const results = await Promise.all(promises);
      return results.filter(Boolean);
    },
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function usePopular(perPage = 15) {
  const { data, error, isLoading } = useSWR(
    ['popular-seasonal', perPage],
    () => getPopularAnime(perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useTopRated(perPage = 15) {
  const { data, error, isLoading } = useSWR(
    ['topRated', perPage],
    () => getTopRatedAnime(1, perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useSeasonal(perPage = 15) {
  const { season, year } = getCurrentSeason();
  const { data, error, isLoading } = useSWR(
    ['seasonal', season, year, perPage],
    () => getSeasonalAnime(perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error, season, year };
}

export function useMovies(perPage = 15) {
  const { data, error, isLoading } = useSWR(
    ['movies', perPage],
    () => getMovies(1, perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useOVA(perPage = 15) {
  const { data, error, isLoading } = useSWR(
    ['ova', perPage],
    () => getOVAs(1, perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useAiring(perPage = 15) {
  const { data, error, isLoading } = useSWR(
    ['airing', perPage],
    () => getAiringAnime(1, perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useUpcoming(perPage = 15) {
  const { data, error, isLoading } = useSWR(
    ['upcoming', perPage],
    () => getUpcomingAnime(1, perPage),
    SWR_OPTS
  );
  return { anime: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useSearch(
  query: string, 
  options: { type?: string; year?: number; genre?: string; sort?: string; limit?: number } = {}
) {
  const { data, error, isLoading } = useSWR(
    ['search', query, options.type, options.year, options.genre, options.sort, options.limit],
    async () => {
      // Allow searching by categories/genres even if query is empty
      if (!query && !options.type && !options.genre && !options.year) return [];
      return searchAnime(query, options);
    },
    SWR_OPTS
  );
  return { results: (data ?? []) as JikanAnime[], isLoading, error };
}

export function useAnimeDetails(id: number | null) {
  const { data, error, isLoading } = useSWR(
    id ? ['details', id] : null,
    () => getAnimeDetails(id!),
    { ...SWR_OPTS, dedupingInterval: 600000 }
  );
  return { anime: data ?? null, isLoading, error };
}

export function useAnimeEpisodes(id: number | null) {
  const { data, error, isLoading } = useSWR(
    id ? ['episodes', id] : null,
    () => getAllAnimeEpisodes(id!),
    { ...SWR_OPTS, dedupingInterval: 600000 }
  );
  return {
    episodes: data ?? [],
    isLoading,
    error,
  };
}

export function useAnimeSeasons(id: number | null) {
  const { data, error, isLoading } = useSWR(
    id ? ['seasons', id] : null,
    () => getAnimeSeasons(id!),
    { ...SWR_OPTS, dedupingInterval: 600000 }
  );
  return { seasons: (data ?? []) as AnimeRelation[], isLoading, error };
}

export function useAnimeRecommendations(id: number | null) {
  const { data, error, isLoading } = useSWR(
    id ? ['recommendations', id] : null,
    () => getAnimeRecommendations(id!),
    { ...SWR_OPTS, dedupingInterval: 600000 }
  );
  return { recommendations: (data ?? []) as JikanAnime[], isLoading, error };
}
