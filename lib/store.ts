import { create } from 'zustand';

export type WatchStatus = 'watching' | 'completed' | 'plan_to_watch' | 'dropped' | 'on_hold';

export type WatchlistEntry = {
  id: number;
  title: string;
  image: string;
  episodes: number | null;
  currentEpisode: number;
  status: WatchStatus;
  progress: number; // 0-100
  addedAt: number;
};

export type ContinueWatchingEntry = {
  animeId: number;
  title: string;
  episode: number;
  episodeTitle?: string;
  progress: number;
  timestamp: number;
  image: string;
  updatedAt: number;
};

export type DownloadEntry = {
  animeId: number;
  animeTitle: string;
  episodeNumber: number;
  episodeTitle: string;
  status: 'fetching_url' | 'downloading' | 'completed' | 'failed';
  progress: number; // 0-100
  downloadUri: string;
  error?: string;
};

type Store = {
  watchlist: WatchlistEntry[];
  continueWatching: ContinueWatchingEntry[];
  recentSearches: string[];

  addRecentSearch: (query: string) => void;
  removeRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;

  addToWatchlist: (entry: Omit<WatchlistEntry, 'addedAt'>) => void;
  removeFromWatchlist: (id: number) => void;
  updateWatchlistEntry: (id: number, updates: Partial<WatchlistEntry>) => void;
  isInWatchlist: (id: number) => boolean;
  getWatchlistEntry: (id: number) => WatchlistEntry | undefined;

  updateContinueWatching: (entry: Omit<ContinueWatchingEntry, 'updatedAt'>) => void;
  removeContinueWatching: (animeId: number) => void;

  downloads: DownloadEntry[];
  addDownload: (entry: DownloadEntry) => void;
  updateDownload: (animeId: number, episodeNumber: number, updates: Partial<DownloadEntry>) => void;
  removeDownload: (animeId: number, episodeNumber: number) => void;
};

export const useStore = create<Store>((set, get) => ({
  watchlist: [],
  continueWatching: [],
  recentSearches: [],
  downloads: [],

  addRecentSearch: (query) => {
    const q = query.trim();
    if (!q) return;
    set((s) => {
      const filtered = s.recentSearches.filter((item) => item.toLowerCase() !== q.toLowerCase());
      return { recentSearches: [q, ...filtered].slice(0, 10) };
    });
  },

  removeRecentSearch: (query) =>
    set((s) => ({
      recentSearches: s.recentSearches.filter((item) => item.toLowerCase() !== query.toLowerCase()),
    })),

  clearRecentSearches: () => set({ recentSearches: [] }),

  addToWatchlist: (entry) =>
    set((s) => ({
      watchlist: s.watchlist.some((w) => w.id === entry.id)
        ? s.watchlist
        : [{ ...entry, addedAt: Date.now() }, ...s.watchlist],
    })),

  removeFromWatchlist: (id) =>
    set((s) => ({ watchlist: s.watchlist.filter((w) => w.id !== id) })),

  updateWatchlistEntry: (id, updates) =>
    set((s) => ({
      watchlist: s.watchlist.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    })),

  isInWatchlist: (id) => get().watchlist.some((w) => w.id === id),
  getWatchlistEntry: (id) => get().watchlist.find((w) => w.id === id),

  updateContinueWatching: (entry) =>
    set((s) => ({
      continueWatching: [
        { ...entry, updatedAt: Date.now() },
        ...s.continueWatching.filter((c) => c.animeId !== entry.animeId),
      ].slice(0, 20),
    })),

  removeContinueWatching: (animeId) =>
    set((s) => ({
      continueWatching: s.continueWatching.filter((c) => c.animeId !== animeId),
    })),

  addDownload: (entry) =>
    set((s) => {
      const exists = s.downloads.some(d => d.animeId === entry.animeId && d.episodeNumber === entry.episodeNumber);
      if (exists) return s;
      return { downloads: [entry, ...s.downloads] };
    }),

  updateDownload: (animeId, episodeNumber, updates) =>
    set((s) => ({
      downloads: s.downloads.map(d => 
        (d.animeId === animeId && d.episodeNumber === episodeNumber) ? { ...d, ...updates } : d
      ),
    })),

  removeDownload: (animeId, episodeNumber) =>
    set((s) => ({
      downloads: s.downloads.filter(d => !(d.animeId === animeId && d.episodeNumber === episodeNumber)),
    })),
}));
