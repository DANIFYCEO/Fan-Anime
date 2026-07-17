export const APP_NAME = "Spark";
export const APP_SLOGAN = "The Global Pulse";
export const APP_DESCRIPTION = "Real-time conversation platform. Join live Sparks instead of following people.";

export const BRAND = {
  primary: "#3b82f6",
  heat: "#f97316",
  accent: "#fbbf24",
  background: "#020617",
  surface: "#0f172a",
  card: "rgba(255, 255, 255, 0.05)",
  border: "rgba(255, 255, 255, 0.1)",
} as const;

export const CATEGORIES = [
  { value: "general", label: "General", icon: "Globe" },
  { value: "tech", label: "Technology", icon: "Cpu" },
  { value: "music", label: "Music", icon: "Music" },
  { value: "art", label: "Art & Design", icon: "Palette" },
  { value: "gaming", label: "Gaming", icon: "Gamepad2" },
  { value: "sports", label: "Sports", icon: "Trophy" },
  { value: "news", label: "News & Politics", icon: "Newspaper" },
  { value: "education", label: "Education", icon: "GraduationCap" },
] as const;

export const SPARK_DURATIONS = [
  { value: 60, label: "1 minute" },
  { value: 300, label: "5 minutes" },
  { value: 600, label: "10 minutes" },
  { value: 1800, label: "30 minutes" },
  { value: 3600, label: "1 hour" },
] as const;

export const MAX_PARTICIPANTS = [10, 25, 50, 100, 250] as const;

export const HEAT_CONFIG = {
  MESSAGE_HEAT: 1,
  JOIN_HEAT: 5,
  REACTION_HEAT: 2,
  BURST_MULTIPLIER: 3,
  DECAY_INTERVAL: 30000,
  DECAY_AMOUNT: 1,
  BURST_THRESHOLD: 100,
  MIN_HEAT_FOR_FEED: 1,
} as const;

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  DASHBOARD: "/dashboard",
  CREATE: "/create",
  SPARK: (id: string) => `/spark/${id}`,
  PROFILE: (id: string) => `/profile/${id}`,
  NOTIFICATIONS: "/notifications",
  SETTINGS: "/settings",
  ANIME: "/anime",
  ANIME_DETAIL: (id: string) => `/anime/${id}`,
  ANIME_WATCH: (episodeId: string) => `/anime/watch/${episodeId}`,
} as const;
