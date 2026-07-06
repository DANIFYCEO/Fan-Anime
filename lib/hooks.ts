import useSWR from 'swr';
import {
  getTopAnime, getPopularAnime, getTopRatedAnime, getAiringAnime,
  getUpcomingAnime, getSeasonalAnime, getMovies, getOVAs,
  searchAnime, getAnimeDetails, getAnimeEpisodes, getAnimeRecommendations,
  getCurrentSeason,
  type JikanAnime, type JikanEpisode,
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

export function useSearch(query: string, format?: string) {
  const { data, error, isLoading } = useSWR(
    query.length >= 2 ? ['search', query, format] : null,
    () => searchAnime(query, { type: format }),
    { ...SWR_OPTS, dedupingInterval: 0 }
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

export function useAnimeEpisodes(id: number | null, page = 1) {
  const { data, error, isLoading } = useSWR(
    id ? ['episodes', id, page] : null,
    () => getAnimeEpisodes(id!, page),
    { ...SWR_OPTS, dedupingInterval: 600000 }
  );
  return {
    episodes: data?.episodes ?? [],
    hasNextPage: data?.hasNextPage ?? false,
    total: data?.total ?? null,
    isLoading,
    error,
  };
}

export function useAnimeRecommendations(id: number | null) {
  const { data, error, isLoading } = useSWR(
    id ? ['recommendations', id] : null,
    () => getAnimeRecommendations(id!),
    { ...SWR_OPTS, dedupingInterval: 600000 }
  );
  return { recommendations: (data ?? []) as JikanAnime[], isLoading, error };
}
