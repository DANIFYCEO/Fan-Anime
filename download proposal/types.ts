export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Spark {
  id: string;
  title: string;
  description: string | null;
  creatorId: string;
  creator?: User;
  participants: SparkParticipant[];
  heat: number;
  peakHeat: number;
  status: SparkStatus;
  category: string;
  tags: string[];
  maxParticipants: number;
  duration: number;
  endsAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type SparkStatus = "live" | "ending-soon" | "expired" | "scheduled";

export interface SparkParticipant {
  id: string;
  sparkId: string;
  userId: string;
  user?: User;
  role: ParticipantRole;
  joinedAt: Date;
}

export type ParticipantRole = "host" | "speaker" | "listener";

export interface Message {
  id: string;
  sparkId: string;
  userId: string;
  user?: User;
  content: string;
  type: MessageType;
  createdAt: Date;
}

export type MessageType = "text" | "system" | "heat-burst" | "join" | "leave";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  sparkId: string | null;
  read: boolean;
  createdAt: Date;
}

export type NotificationType =
  | "spark-invite"
  | "friend-request"
  | "heat-burst"
  | "spark-reminder"
  | "mention";

export interface HeatEvent {
  id: string;
  sparkId: string;
  type: "burst" | "steady" | "join" | "message" | "reaction";
  value: number;
  timestamp: Date;
}

export interface FeedFilters {
  category?: string;
  status?: SparkStatus;
  sort?: "heat" | "newest" | "ending-soon";
  search?: string;
}

export interface CreateSparkInput {
  title: string;
  description?: string;
  category: string;
  tags?: string[];
  maxParticipants: number;
  duration: number;
}

export interface SocketEvents {
  joinSpark: (sparkId: string) => void;
  leaveSpark: (sparkId: string) => void;
  sendMessage: (data: { sparkId: string; content: string }) => void;
  heatAction: (data: { sparkId: string; type: HeatEvent["type"] }) => void;
}

export interface ServerToClientEvents {
  message: (message: Message) => void;
  heatUpdate: (data: { sparkId: string; heat: number; event: HeatEvent }) => void;
  participantJoined: (participant: SparkParticipant) => void;
  participantLeft: (data: { sparkId: string; userId: string }) => void;
  sparkEnding: (data: { sparkId: string; secondsLeft: number }) => void;
  sparkExpired: (data: { sparkId: string }) => void;
  error: (data: { message: string }) => void;
  downloadProgress: (data: DownloadProgress) => void;
  batchProgress: (data: BatchProgress) => void;
  downloadComplete: (data: { jobId: string; filePath: string }) => void;
  batchComplete: (data: { batchId: string; filePath: string }) => void;
}

// ─── Anime Types ───────────────────────────────────────────────

export interface AnimeEntry {
  id: string;
  malId: number;
  title: string;
  titleJapanese: string | null;
  titleEnglish: string | null;
  synopsis: string | null;
  imageUrl: string | null;
  bannerUrl: string | null;
  type: string | null;
  status: string | null;
  rating: string | null;
  score: number | null;
  rank: number | null;
  popularity: number | null;
  season: string | null;
  year: number | null;
  genres: string[];
  studios: string[];
  totalEpisodes: number | null;
  duration: string | null;
  airedFrom: string | null;
  airedTo: string | null;
  trailerUrl: string | null;
  seasons: SeasonEntry[];
  episodes: EpisodeEntry[];
}

export interface SeasonEntry {
  id: string;
  animeId: string;
  seasonNumber: number;
  title: string | null;
  imageUrl: string | null;
  episodeCount: number;
}

export interface EpisodeEntry {
  id: string;
  animeId: string;
  seasonId: string | null;
  episodeNumber: number;
  title: string | null;
  titleJapanese: string | null;
  titleRomanji: string | null;
  imageUrl: string | null;
  summary: string | null;
  airDate: string | null;
  duration: number | null;
  filler: boolean;
  recap: boolean;
  isDub: boolean;
  sources: VideoSourceEntry[];
}

export interface VideoSourceEntry {
  id: string;
  label: string;
  quality: string;
  url: string;
  type: "hls" | "mp4" | "dash";
  lang: "sub" | "dub";
}

export interface JikanAnime {
  mal_id: number;
  url: string;
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: string;
  status: string;
  score: number;
  rank: number;
  popularity: number;
  synopsis: string;
  season: string | null;
  year: number | null;
  images: { jpg: { large_image_url: string; image_url: string }; webp: { large_image_url: string } };
  genres: { mal_id: number; name: string }[];
  studios: { mal_id: number; name: string }[];
  episodes: number | null;
  duration: string;
  airing: boolean;
  aired: { from: string | null; to: string | null };
  rating: string;
  source: string;
  trailer: { url: string | null; embed_url: string | null };
  broadcast: { day: string | null; time: string | null; timezone: string | null };
}

export interface JikanEpisode {
  mal_id: number;
  url: string;
  title: string;
  title_japanese: string | null;
  title_romanji: string | null;
  score: number | null;
  filler: boolean;
  recap: boolean;
  aired: string | null;
  forum_url: string | null;
}

export interface DownloadJobEntry {
  id: string;
  userId: string;
  episodeId: string;
  animeId: string;
  animeTitle: string;
  episodeTitle: string | null;
  episodeNumber: number;
  seasonNumber: number | null;
  quality: string;
  status: string;
  progress: number;
  format: string;
  fileSize: number | null;
  filePath: string | null;
  error: string | null;
  createdAt: string;
}

export interface DownloadProgress {
  jobId: string;
  batchId?: string;
  animeId: string;
  episodeNumber: number;
  progress: number;
  status: string;
}

export interface BatchProgress {
  batchId: string;
  total: number;
  completed: number;
  status: string;
  progress: number;
  currentEpisode: string | null;
}
