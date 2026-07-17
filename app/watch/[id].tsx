import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  TouchableOpacity, ActivityIndicator, ScrollView, Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';
import { getDownloadedEpisodeUri } from '../../lib/download';
import { useAnimeDetails, useAnimeEpisodes } from '../../lib/hooks';
import { useStore } from '../../lib/store';
import { BACKEND_URL } from '../../lib/api';

type VideoSourceType = { uri: string; headers?: Record<string, string> };

type StreamStatus = 'idle' | 'loading' | 'playing' | 'error';

export default function WatchScreen() {
  const { id, ep } = useLocalSearchParams<{ id: string; ep: string }>();
  const router = useRouter();
  const numId = Number(id);
  const epNum = Number(ep);

  const { anime } = useAnimeDetails(numId);
  const { episodes } = useAnimeEpisodes(numId);
  const updateContinueWatching = useStore(s => s.updateContinueWatching);

  const [videoSource, setVideoSource] = useState<VideoSourceType | null>(null);
  const [status, setStatus] = useState<StreamStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [provider, setProvider] = useState('');

  const animeTitle = anime?.title?.english || anime?.title?.romaji;

  // ─── Current episode index for prev/next navigation ───
  const currentEpIndex = episodes.findIndex(e => e.mal_id === epNum);
  const prevEp = currentEpIndex > 0 ? episodes[currentEpIndex - 1] : null;
  const nextEp = currentEpIndex !== -1 && currentEpIndex < episodes.length - 1
    ? episodes[currentEpIndex + 1]
    : null;

  const currentEpisode = episodes.find(e => e.mal_id === epNum);

  const fetchStream = useCallback(async () => {
    if (!animeTitle) return;

    setStatus('loading');
    setErrorMsg('');
    setVideoSource(null);

    try {
      // 1. Check local download first
      const localUri = await getDownloadedEpisodeUri(numId, epNum);
      if (localUri) {
        setVideoSource({ uri: localUri });
        setProvider('Local Download');
        setStatus('playing');
        return;
      }

      // 2. Fetch from streaming backend
      const searchTitle = anime?.title?.romaji || anime?.title?.english;
      if (!searchTitle) throw new Error('Could not determine anime title');

      const res = await fetch(
        `${BACKEND_URL}/api/stream/torrent?title=${encodeURIComponent(searchTitle)}&episode=${epNum}`,
        { signal: AbortSignal.timeout(90000) }
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Backend returned ${res.status}`);
      }

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      // Use the proxied URL so CORS/Referer headers are handled server-side.
      // Fall back to directUrl if proxy is unavailable.
      const streamUrl = data.url
        ? `${BACKEND_URL}${data.url}`
        : data.directUrl;

      if (!streamUrl) throw new Error('No stream URL returned from backend');

      // Pass any required headers directly to the player as a fallback
      const headers = data.headers ?? {};

      setVideoSource({ uri: streamUrl, headers });
      setProvider(data.provider ?? 'Stream');
      setStatus('playing');

      // Update continue watching
      if (anime) {
        updateContinueWatching({
          animeId: numId,
          title: animeTitle,
          image: anime.coverImage?.extraLarge ?? '',
          episode: epNum,
          episodeTitle: currentEpisode?.title ?? `Episode ${epNum}`,
          progress: 0,
        });
      }
    } catch (err: any) {
      console.error('Stream fetch failed:', err);
      setErrorMsg(err.message || 'Failed to load stream');
      setStatus('error');
    }
  }, [animeTitle, numId, epNum, anime]);

  // Fetch stream when anime title is available
  useEffect(() => {
    if (animeTitle) {
      fetchStream();
    }
  }, [animeTitle, epNum]);

  // Unlock orientation when leaving
  useEffect(() => {
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const navigateToEpisode = (episode: number) => {
    router.replace(`/watch/${numId}?ep=${episode}`);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden barStyle="light-content" />

      {/* Video player area */}
      <View style={styles.playerWrapper}>
        {status === 'loading' && (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Finding Stream...</Text>
            <Text style={styles.tipText}>Searching across providers</Text>
          </View>
        )}

        {status === 'error' && (
          <View style={styles.centerBox}>
            <Ionicons name="alert-circle-outline" size={52} color="#ef4444" />
            <Text style={styles.errorTitle}>Stream Unavailable</Text>
            <Text style={styles.errorText}>{errorMsg}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchStream}>
              <Ionicons name="refresh" size={18} color="#fff" />
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {status === 'idle' && !animeTitle && (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading anime info...</Text>
          </View>
        )}

        {status === 'playing' && videoSource && (
          <StreamPlayer
            videoSource={videoSource}
            onError={(msg) => { setErrorMsg(msg); setStatus('error'); }}
          />
        )}

        {/* Back button overlay */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
        >
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>

        {/* Provider badge */}
        {provider ? (
          <View style={styles.providerBadge}>
            <Text style={styles.providerText}>{provider}</Text>
          </View>
        ) : null}
      </View>

      {/* Metadata + Episode list below the player */}
      <ScrollView style={styles.info} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Title row */}
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.animeTitle} numberOfLines={2}>
              {animeTitle ?? 'Loading...'}
            </Text>
            <Text style={styles.episodeLabel}>
              Episode {ep}
              {currentEpisode?.title ? ` · ${currentEpisode.title}` : ''}
            </Text>
          </View>
        </View>

        {/* Prev / Next controls */}
        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navBtn, !prevEp && styles.navBtnDisabled]}
            onPress={() => prevEp && navigateToEpisode(prevEp.mal_id)}
            disabled={!prevEp}
          >
            <Ionicons name="play-skip-back" size={16} color={prevEp ? Colors.foreground : Colors.foregroundMuted} />
            <Text style={[styles.navBtnText, !prevEp && styles.navBtnTextDisabled]}>
              Prev{prevEp ? ` (${prevEp.mal_id})` : ''}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navBtn, !nextEp && styles.navBtnDisabled]}
            onPress={() => nextEp && navigateToEpisode(nextEp.mal_id)}
            disabled={!nextEp}
          >
            <Text style={[styles.navBtnText, !nextEp && styles.navBtnTextDisabled]}>
              Next{nextEp ? ` (${nextEp.mal_id})` : ''}
            </Text>
            <Ionicons name="play-skip-forward" size={16} color={nextEp ? Colors.foreground : Colors.foregroundMuted} />
          </TouchableOpacity>
        </View>

        {/* Episode list */}
        {episodes.length > 0 && (
          <View style={styles.epSection}>
            <Text style={styles.sectionTitle}>Episodes</Text>
            {episodes.map(episode => (
              <TouchableOpacity
                key={episode.mal_id}
                style={[styles.epRow, episode.mal_id === epNum && styles.epRowActive]}
                onPress={() => navigateToEpisode(episode.mal_id)}
              >
                <Text style={[styles.epNum, episode.mal_id === epNum && styles.epNumActive]}>
                  {episode.mal_id}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.epTitle, episode.mal_id === epNum && styles.epTitleActive]} numberOfLines={1}>
                    {episode.title ?? `Episode ${episode.mal_id}`}
                  </Text>
                  {episode.aired && (
                    <Text style={styles.epDate}>
                      {new Date(episode.aired).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </Text>
                  )}
                </View>
                {episode.mal_id === epNum && (
                  <Ionicons name="play-circle" size={20} color={Colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Stream Player ─────────────────────────────────────
function StreamPlayer({ videoSource, onError }: { videoSource: VideoSourceType; onError: (msg: string) => void }) {
  const player = useVideoPlayer(videoSource, p => {
    p.loop = false;
    p.play();
  });

  useEffect(() => {
    const sub = player.addListener('statusChange', (status) => {
      if (status.status === 'error') {
        onError(status.error?.message || 'Video player error');
      }
    });
    return () => sub.remove();
  }, [player]);

  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      allowsFullscreen
      allowsPictureInPicture
      nativeControls
      contentFit="contain"
    />
  );
}

// ─── Styles ────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  playerWrapper: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  providerBadge: {
    position: 'absolute',
    bottom: 10,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    zIndex: 20,
  },
  providerText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '600',
  },
  centerBox: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 20,
  },
  loadingText: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
    fontSize: FontSize.base,
  },
  tipText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  errorTitle: {
    color: '#ef4444',
    fontWeight: FontWeight.bold,
    fontSize: FontSize.md,
    marginTop: 8,
  },
  errorText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: FontSize.xs,
    textAlign: 'center',
    marginBottom: 8,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    marginTop: 4,
  },
  retryText: {
    color: '#fff',
    fontWeight: FontWeight.bold,
    fontSize: FontSize.sm,
  },
  info: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  animeTitle: {
    color: Colors.foreground,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    lineHeight: 24,
  },
  episodeLabel: {
    color: Colors.foregroundMuted,
    fontSize: FontSize.sm,
    marginTop: 4,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  navBtnDisabled: {
    opacity: 0.35,
  },
  navBtnText: {
    color: Colors.foreground,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  navBtnTextDisabled: {
    color: Colors.foregroundMuted,
  },
  epSection: {
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    color: Colors.foreground,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
  },
  epRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 10,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.card,
    marginBottom: 4,
  },
  epRowActive: {
    backgroundColor: Colors.primary + '18',
    borderWidth: 1,
    borderColor: Colors.primary + '40',
  },
  epNum: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.foregroundMuted,
    width: 28,
    textAlign: 'center',
  },
  epNumActive: {
    color: Colors.primary,
  },
  epTitle: {
    fontSize: FontSize.sm,
    color: Colors.foreground,
    fontWeight: FontWeight.medium,
  },
  epTitleActive: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  epDate: {
    fontSize: 10,
    color: Colors.foregroundMuted,
    marginTop: 2,
  },
});
