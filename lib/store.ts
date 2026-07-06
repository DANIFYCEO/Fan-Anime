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

type Store = {
  watchlist: WatchlistEntry[];
  continueWatching: ContinueWatchingEntry[];

  addToWatchlist: (entry: Omit<WatchlistEntry, 'addedAt'>) => void;
  removeFromWatchlist: (id: number) => void;
  updateWatchlistEntry: (id: number, updates: Partial<WatchlistEntry>) => void;
  isInWatchlist: (id: number) => boolean;
  getWatchlistEntry: (id: number) => WatchlistEntry | undefined;

  updateContinueWatching: (entry: Omit<ContinueWatchingEntry, 'updatedAt'>) => void;
  removeContinueWatching: (animeId: number) => void;
};

export const useStore = create<Store>((set, get) => ({
  watchlist: [],
  continueWatching: [],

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
}));
