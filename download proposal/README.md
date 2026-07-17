# Anime Streaming & Download Feature — Handoff to Antigravity

## Overview

This proposal adds a complete anime streaming and download system to the existing Spark app (Next.js 15 + Prisma + Supabase + Socket.io + Redis). It integrates with the **Jikan API** (MyAnimeList metadata) and supports pluggable video source providers for streaming URLs.

## Files Included

```
download proposal/
├── schema.prisma              # Full Prisma schema (7 new models)
├── types.ts                   # All TypeScript types (+ anime types appended)
├── constants.ts               # Route constants (ANIME, ANIME_DETAIL, ANIME_WATCH)
│
├── services/
│   ├── index.ts               # Service barrel exports
│   ├── anime-metadata.ts      # Jikan API v4 wrapper (search, get, sync with DB)
│   ├── anime-source.ts        # Pluggable video source resolver (RapidAPI, AniPub, mock)
│   └── anime-download.ts      # Download engine (ffmpeg HLS→MP4, ZIP batching, Socket.io progress)
│
├── store/
│   └── anime-store.ts         # Zustand store (search results, current anime, downloads)
│
├── components/
│   ├── anime/
│   │   ├── video-player.tsx   # HLS player with play/pause, seek, volume, fullscreen, skip
│   │   ├── anime-card.tsx     # Grid card for browse listings
│   │   ├── episode-list.tsx   # List/grid toggle with per-episode + bulk download
│   │   └── download-progress.tsx  # Floating overlay showing active downloads
│   └── layout/
│       └── sidebar.tsx        # Added "Anime" nav item
│
├── app/
│   ├── (dashboard)/
│   │   ├── layout.tsx         # Added DownloadProgressOverlay
│   │   └── anime/
│   │       ├── page.tsx       # Browse/search page (trending on load)
│   │       ├── [id]/
│   │       │   └── page.tsx   # Anime detail with episode list + download buttons
│   │       └── watch/
│   │           └── [episodeId]/
│   │               └── page.tsx  # HLS video player with quality switching
│   └── api/
│       └── anime/
│           ├── search/route.ts
│           ├── [id]/route.ts
│           ├── [id]/episodes/route.ts
│           ├── episode/[episodeId]/route.ts
│           ├── watch/[episodeId]/route.ts
│           ├── download/route.ts
│           ├── download/[jobId]/route.ts
│           └── download/batch/route.ts
└── README.md
```

## Database Models (7 new)

See `schema.prisma` for full definitions.

| Model | Purpose |
|---|---|
| `Anime` | MAL-synced metadata: title, synopsis, genres, studios, scores, status |
| `Season` | Season grouping per anime |
| `Episode` | Episode number, title, air date, filler/recap flags, dub support |
| `VideoSource` | Cached streaming URLs (HLS/MP4) per episode |
| `UserAnimeList` | Per-user watch progress tracking |
| `DownloadJob` | Single episode download record with progress |
| `DownloadBatch` | Bulk download batch (links multiple DownloadJobs) |
| `DownloadBatchJob` | Bridge table between batch and individual jobs |

## API Endpoints

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/anime/search?q=<query>&page=<n>` | Search anime via Jikan API |
| GET | `/api/anime/<malId_or_uuid>` | Get anime details + seasons |
| GET | `/api/anime/<id>/episodes?seasonId=&page=&limit=` | Paginated episode list |
| GET | `/api/anime/episode/<episodeId>` | Single episode details |
| GET | `/api/anime/watch/<episodeId>?refresh=true` | Get streaming video sources |
| POST | `/api/anime/download` | Queue single download |
| GET | `/api/anime/download?userId=` | List user's download jobs |
| GET | `/api/anime/download/<jobId>` | Download completed file |
| POST | `/api/anime/download/batch` | Queue batch download |
| GET | `/api/anime/download/batch?batchId=` | Get batch status or download ZIP |

## Integration Steps for Antigravity

### 1. Add Prisma models
Replace your existing `prisma/schema.prisma` with the one here (or merge the new models after the existing `Notification` model). Then:
```bash
npx prisma generate
npx prisma db push
```

### 2. Add dependencies
```bash
npm install hls.js
# ffmpeg must be installed on the server for downloads:
# Windows: choco install ffmpeg
# macOS: brew install ffmpeg
# Linux: apt install ffmpeg
```

### 3. Set env vars
```env
# Video source provider (rapidapi | anipub | leave empty for mock)
ANIME_SOURCE_PROVIDER=rapidapi

# Required for RapidAPI provider
RAPIDAPI_KEY=your_rapidapi_key_here
```

### 4. Copy files
Copy all files from this proposal into matching paths in the Spark project.

### 5. Wire up auth
Currently, download calls use `userId: "anonymous"`. Replace with the actual authenticated user ID from Better Auth:
```ts
// In pages/components, import useAuthStore or useSession
const { userId } = useAuthStore();
// Pass userId to download API calls
```

### 6. Verify it works
```bash
npm run dev
# Visit http://localhost:3000/anime
# Search for an anime, click into it, browse episodes
```

## Things Antigravity Needs to Build/Decide

### High Priority
1. **Video source provider** — The `AnimeSourceResolver` supports RapidAPI and AniPub out of the box, but both require API keys. Without one, mock URLs are returned. Either:
   - Sign up for RapidAPI and use the "Anime Streaming" API (~$10/mo)
   - Self-host a scraper (like Kazumi's XPath-based approach)
   - Use the free AniPub API (`api.anipub.xyz`)

2. **ffmpeg on server** — The download engine requires ffmpeg to convert HLS streams to MP4. If the deployment doesn't have ffmpeg, switch to client-side download using `ffmpeg.wasm` (browser-based, no server needed but slower).

3. **Auth integration** — Replace `userId: "anonymous"` everywhere with real auth from Better Auth.

### Medium Priority
4. **Season auto-detection** — Jikan doesn't return season groupings. Add heuristics: episodes 1-24 = S1, 25-48 = S2, or scrape from AniList which has season data.

5. **Download directory** — The `DOWNLOAD_DIR` is hardcoded to `./downloads`. Change to a persistent volume or cloud storage (Supabase Storage, S3).

6. **Rate limiting** — Jikan API limits to 3 requests/second. The service has a 350ms delay already but add a queue for production.

7. **Cleanup** — Add a cron job to delete old download files.

### Low Priority
8. **Danmaku (弹幕)** — Real-time comment overlays during playback (like Crunchyroll comments). Can use Socket.io rooms per episode.

9. **Watch together** — Sync playback across users using Socket.io (SyncPlay protocol reference in Kazumi).

10. **User anime lists** — The `UserAnimeList` model supports watch/plan_to_watch/completed tracking but has no UI yet.

## Architecture Notes

- **Metadata** flows: Jikan API → `AnimeMetadataService` → Prisma DB (cached permanently)
- **Sources** flow: Provider API → `AnimeSourceResolver` → VideoSource table (cached, refreshable with `?refresh=true`)
- **Downloads** flow: User clicks download → `AnimeDownloadEngine.queueDownload()` → Redis queue → ffmpeg process → Socket.io progress events → file served via `/api/anime/download/[jobId]`
- **Bulk downloads** queue each episode individually, then archive to ZIP using `archiver` or PowerShell `Compress-Archive`

## Real-time Events (Socket.io)

Events emitted from server:
- `downloadProgress` — `{ jobId, progress, status, animeId, episodeNumber }`
- `downloadComplete` — `{ jobId, filePath }`
- `batchProgress` — `{ batchId, total, completed, progress, status, currentEpisode }`
- `batchComplete` — `{ batchId, filePath }`

The `DownloadProgressOverlay` component listens to these automatically.
