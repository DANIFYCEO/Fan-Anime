import { create } from "zustand";
import type { AnimeEntry, EpisodeEntry, DownloadJobEntry, VideoSourceEntry } from "@/types";

interface AnimeStore {
  searchResults: any[];
  currentAnime: AnimeEntry | null;
  currentEpisodes: EpisodeEntry[];
  currentSources: VideoSourceEntry[];
  activeDownloads: DownloadJobEntry[];
  activeBatchId: string | null;
  isSearching: boolean;
  isLoading: boolean;

  setSearchResults: (results: any[]) => void;
  setCurrentAnime: (anime: AnimeEntry | null) => void;
  setCurrentEpisodes: (episodes: EpisodeEntry[]) => void;
  setCurrentSources: (sources: VideoSourceEntry[]) => void;
  addActiveDownload: (job: DownloadJobEntry) => void;
  updateDownloadProgress: (jobId: string, progress: number, status: string) => void;
  setActiveBatchId: (id: string | null) => void;
  setIsSearching: (v: boolean) => void;
  setIsLoading: (v: boolean) => void;
}

export const useAnimeStore = create<AnimeStore>((set) => ({
  searchResults: [],
  currentAnime: null,
  currentEpisodes: [],
  currentSources: [],
  activeDownloads: [],
  activeBatchId: null,
  isSearching: false,
  isLoading: false,

  setSearchResults: (results) => set({ searchResults: results }),
  setCurrentAnime: (anime) => set({ currentAnime: anime }),
  setCurrentEpisodes: (episodes) => set({ currentEpisodes: episodes }),
  setCurrentSources: (sources) => set({ currentSources: sources }),
  addActiveDownload: (job) =>
    set((state) => ({
      activeDownloads: [...state.activeDownloads.filter((d) => d.id !== job.id), job],
    })),
  updateDownloadProgress: (jobId, progress, status) =>
    set((state) => ({
      activeDownloads: state.activeDownloads.map((d) =>
        d.id === jobId ? { ...d, progress, status } : d
      ),
    })),
  setActiveBatchId: (id) => set({ activeBatchId: id }),
  setIsSearching: (v) => set({ isSearching: v }),
  setIsLoading: (v) => set({ isLoading: v }),
}));
