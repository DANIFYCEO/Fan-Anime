import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAnimeDetails, useAnimeEpisodes, useAnimeSeasons, useAnimeRecommendations } from '../../lib/hooks';
import { useStore } from '../../lib/store';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';
import { downloadEpisodeWithUrl } from '../../lib/download';
import { AnimeCard } from '../../components/AnimeCard';
import { HorizontalScroll } from '../../components/HorizontalScroll';
import { EpisodeSkeleton } from '../../components/Skeleton';
import type { JikanEpisode } from '../../lib/jikan';
import { BACKEND_URL } from '../../lib/api';

export default function AnimeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const numId = Number(id);

  const { anime, isLoading } = useAnimeDetails(numId);
  const { recommendations } = useAnimeRecommendations(numId);
  const { isInWatchlist, addToWatchlist, removeFromWatchlist, downloads, addDownload, updateDownload } = useStore();

  const [expandedDesc, setExpandedDesc] = useState(false);
  const [downloadQueue, setDownloadQueue] = useState<{ep: number, title: string, quality: string}[]>([]);
  const { episodes, isLoading: loadingEps } = useAnimeEpisodes(numId);
  const { seasons, isLoading: loadingSeasons } = useAnimeSeasons(numId);

  // Process Downloads via Torrent Backend API
  useEffect(() => {
    if (downloadQueue.length === 0 || !anime) return;
    
    let isMounted = true;
    const processQueue = async () => {
      const currentItem = downloadQueue[0];
      try {
        const animeTitle = anime.title.english || anime.title.romaji || '';
        
        const searchRes = await fetch(`${BACKEND_URL}/api/download-links?title=${encodeURIComponent(animeTitle)}&episode=${currentItem.ep}`);
        if (!searchRes.ok) throw new Error("Failed to reach backend API. Is the server running?");
        
        const streamData = await searchRes.json();
        if (streamData.error) throw new Error(streamData.error);
        if (!streamData.sources || streamData.sources.length === 0) throw new Error("No download links found");
        
        // Find preferred quality link
        let selectedSource = streamData.sources.find((s: any) => s.quality === currentItem.quality);
        if (!selectedSource) {
          // Fallback to closest or first
          selectedSource = streamData.sources[0];
        }
        
        const fullUrl = selectedSource.url;
        
        if (isMounted) {
          downloadEpisodeWithUrl(numId, anime.title.romaji ?? anime.title.english, currentItem.ep, currentItem.title ?? '', fullUrl);
          setDownloadQueue(prev => prev.slice(1));
        }
      } catch (err: any) {
        if (isMounted) {
          updateDownload(numId, currentItem.ep, { status: 'failed', error: err.message });
          setDownloadQueue(prev => prev.slice(1));
        }
      }
    };
    
    processQueue();
    
    return () => { isMounted = false; };
  }, [downloadQueue, anime, numId]);

  if (isLoading || !anime) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const title = anime.title.english ?? anime.title.romaji;
  const inWatchlist = isInWatchlist(anime.id);
  const episodeCount = anime.episodes ?? episodes.length;

  let relatedSeriesNormalized = [];
  if (seasons.length > 0) {
    relatedSeriesNormalized = seasons.map(s => ({
      id: s.id,
      relation: s.relationType.replace('_', ' '),
      title: s.title,
    }));
  } else if (anime.relations) {
    anime.relations
      .filter((r) => r.relation === 'Sequel' || r.relation === 'Prequel' || r.relation === 'Alternative version')
      .forEach((r) => {
        r.entry.forEach((entry) => {
          relatedSeriesNormalized.push({
            id: entry.mal_id,
            relation: r.relation,
            title: entry.name,
          });
        });
      });
  }

  const handleWatchlist = () => {
    if (inWatchlist) removeFromWatchlist(anime.id);
    else
      addToWatchlist({
        id: anime.id,
        title,
        image: anime.coverImage.extraLarge,
        episodes: anime.episodes,
        currentEpisode: 0,
        status: 'plan_to_watch',
        progress: 0,
      });
  };

  const statusColor = {
    RELEASING: '#4ade80',
    NOT_YET_RELEASED: '#fbbf24',
    FINISHED: Colors.foregroundMuted,
  }[anime.status] ?? Colors.foregroundMuted;

  const statusLabel = {
    RELEASING: 'Airing',
    NOT_YET_RELEASED: 'Upcoming',
    FINISHED: 'Finished',
  }[anime.status] ?? anime.status;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Banner */}
        <View style={styles.banner}>
          <Image
            source={{ uri: anime.coverImage.extraLarge }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
          <View style={styles.bannerGradient} />

          {/* Top buttons */}
          <View style={styles.bannerButtons}>
            <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
              <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleWatchlist} style={[styles.iconBtn, inWatchlist && styles.iconBtnActive]}>
              <Ionicons name={inWatchlist ? 'bookmark' : 'bookmark-outline'} size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>
          {anime.title.native && (
            <Text style={styles.nativeTitle}>{anime.title.native}</Text>
          )}

          {/* Badges */}
          <View style={styles.badges}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{anime.format ?? 'TV'}</Text>
            </View>
            <View style={[styles.badge, { borderColor: statusColor + '40', backgroundColor: statusColor + '20' }]}>
              <Text style={[styles.badgeText, { color: statusColor }]}>{statusLabel}</Text>
            </View>
            {anime.seasonYear && (
              <Text style={styles.metaText}>
                {anime.season ? anime.season.charAt(0) + anime.season.slice(1).toLowerCase() + ' ' : ''}
                {anime.seasonYear}
              </Text>
            )}
            {anime.episodes && (
              <Text style={styles.metaText}>· {anime.episodes} Eps</Text>
            )}
          </View>

          {/* Score + Genres */}
          <View style={styles.scoreRow}>
            {anime.averageScore && (
              <View style={styles.scoreBox}>
                <Ionicons name="star" size={18} color={Colors.secondary} />
                <Text style={styles.scoreText}>{(anime.averageScore / 10).toFixed(1)}</Text>
                <Text style={styles.scoreMax}>/10</Text>
              </View>
            )}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.genres}>
                {anime.genres.map((g) => (
                  <View key={g} style={styles.genreChip}>
                    <Text style={styles.genreText}>{g}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Studios */}
          {anime.studios.length > 0 && (
            <View style={styles.studiosRow}>
              <Ionicons name="tv" size={13} color={Colors.foregroundMuted} />
              <Text style={styles.studiosText}>{anime.studios.join(', ')}</Text>
            </View>
          )}

          {/* Action buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => router.push(`/watch/${anime.id}?ep=1`)}
              style={styles.playBtn}
            >
              <Ionicons name="play" size={18} color="#fff" />
              <Text style={styles.playText}>Play Episode 1</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleWatchlist} style={styles.watchlistBtn}>
              <Ionicons name={inWatchlist ? 'checkmark' : 'add'} size={18} color="#fff" />
              <Text style={styles.watchlistText}>Watchlist</Text>
            </TouchableOpacity>
          </View>

          {/* Synopsis */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Synopsis</Text>
            <Text
              style={styles.synopsis}
              numberOfLines={expandedDesc ? undefined : 4}
            >
              {anime.description ?? 'No synopsis available.'}
            </Text>
            {anime.description && anime.description.length > 200 && (
              <TouchableOpacity onPress={() => setExpandedDesc((v) => !v)} style={styles.readMore}>
                <Text style={styles.readMoreText}>
                  {expandedDesc ? 'Show Less' : 'Read More'}
                </Text>
                <Ionicons
                  name={expandedDesc ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color={Colors.primary}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Details Grid */}
          <View style={styles.detailGrid}>
            {[
              { label: 'Type', value: anime.format },
              { label: 'Episodes', value: String(anime.episodes ?? '?') },
              { label: 'Status', value: statusLabel },
              { label: 'Season', value: anime.seasonYear ? `${anime.season ? anime.season.charAt(0) + anime.season.slice(1).toLowerCase() + ' ' : ''}${anime.seasonYear}` : '?' },
              { label: 'Source', value: anime.source ?? '?' },
              { label: 'Rating', value: anime.rating ?? '?' },
            ].map(({ label, value }) => (
              <View key={label} style={styles.detailCell}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            ))}
          </View>

          {/* Related Series */}
          {relatedSeriesNormalized.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Related Series</Text>
              {relatedSeriesNormalized.map((rel) => (
                <TouchableOpacity
                  key={rel.id}
                  onPress={() => router.push(`/anime/${rel.id}`)}
                  style={styles.relatedRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.relatedRelation}>{rel.relation}</Text>
                    <Text style={styles.relatedTitle} numberOfLines={1}>{rel.title}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={Colors.foregroundMuted} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Episodes */}
          <View style={styles.section}>
            <View style={styles.epHeader}>
              <View>
                <Text style={styles.sectionTitle}>Episodes</Text>
                {episodeCount > 0 && (
                  <Text style={styles.epCount}>{episodeCount} Episodes</Text>
                )}
              </View>
              {episodes.length > 0 && (
                <TouchableOpacity 
                  style={styles.downloadSeasonBtn}
                  onPress={() => { 
                    const newQueue = episodes.map(ep => ({ ep: ep.mal_id, title: ep.title ?? `Episode ${ep.mal_id}`, quality: '720' }));
                    setDownloadQueue(prev => [...prev, ...newQueue]);
                    // Mark them all as fetching
                    newQueue.forEach(item => {
                      addDownload({
                        animeId: numId,
                        animeTitle: anime.title.romaji ?? anime.title.english,
                        episodeNumber: item.ep,
                        episodeTitle: item.title,
                        status: 'fetching_url',
                        progress: 0,
                        downloadUri: '',
                      });
                    });
                  }}
                >
                  <Ionicons name="download-outline" size={18} color={Colors.primary} />
                  <Text style={styles.downloadSeasonText}>Download All</Text>
                </TouchableOpacity>
              )}
            </View>

            {loadingEps && episodes.length === 0 ? (
              <View>
                {[...Array(5)].map((_, i) => <EpisodeSkeleton key={i} />)}
              </View>
            ) : episodes.length > 0 ? (
              <>
                {episodes.map((ep) => (
                  <TouchableOpacity
                    key={ep.mal_id}
                    onPress={() => router.push(`/watch/${anime.id}?ep=${ep.mal_id}`)}
                    style={styles.epRow}
                  >
                    <Text style={styles.epNum}>{ep.mal_id}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.epTitle} numberOfLines={1}>
                        {ep.title ?? `Episode ${ep.mal_id}`}
                      </Text>
                      <View style={styles.epMeta}>
                        {ep.aired && (
                          <Text style={styles.epDate}>
                            {new Date(ep.aired).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </Text>
                        )}
                        {ep.filler && (
                          <View style={styles.fillerBadge}>
                            <Text style={styles.fillerText}>FILLER</Text>
                          </View>
                        )}
                        {ep.recap && (
                          <View style={styles.recapBadge}>
                            <Text style={styles.recapText}>RECAP</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    
                    <TouchableOpacity 
                      style={styles.epDownloadBtn}
                      onPress={(e) => { 
                        e.stopPropagation(); 
                        const isDownloading = downloads.find(d => d.animeId === numId && d.episodeNumber === ep.mal_id);
                        if (!isDownloading) {
                          const epTitle = ep.title ?? `Episode ${ep.mal_id}`;
                          
                          const enqueueDownload = (quality: string) => {
                            setDownloadQueue(prev => [...prev, { ep: ep.mal_id, title: epTitle, quality }]);
                            addDownload({
                              animeId: numId,
                              animeTitle: title,
                              episodeNumber: ep.mal_id,
                              episodeTitle: epTitle,
                              status: 'fetching_url',
                              progress: 0,
                              downloadUri: '',
                            });
                          };

                          Alert.alert(
                            "Select Quality",
                            "Choose download resolution",
                            [
                              { text: "360p", onPress: () => enqueueDownload("360") },
                              { text: "480p", onPress: () => enqueueDownload("480") },
                              { text: "720p", onPress: () => enqueueDownload("720") }
                            ],
                            { cancelable: true }
                          );
                        }
                      }}
                    >
                      {(() => {
                        const dl = downloads.find(d => d.animeId === numId && d.episodeNumber === ep.mal_id);
                        if (dl?.status === 'fetching_url' || dl?.status === 'downloading') {
                          return <ActivityIndicator size="small" color={Colors.primary} />;
                        } else if (dl?.status === 'completed') {
                          return <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />;
                        } else {
                          return <Ionicons name="download-outline" size={20} color={Colors.foregroundMuted} />;
                        }
                      })()}
                    </TouchableOpacity>
                    
                  </TouchableOpacity>
                ))}
              </>
            ) : (
              <View style={styles.epEmpty}>
                <Text style={styles.epEmptyText}>Episode list not available yet.</Text>
              </View>
            )}
          </View>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <HorizontalScroll title="You Might Also Like">
              {recommendations.map((rec) => (
                <AnimeCard key={`rec-${rec.id}`} anime={rec} />
              ))}
            </HorizontalScroll>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { color: Colors.foregroundMuted, fontSize: FontSize.base },
  banner: { height: 320, position: 'relative', backgroundColor: Colors.backgroundAlt },
  bannerGradient: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(26,29,35,0.45)',
    top: '50%',
  },
  bannerButtons: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: { backgroundColor: Colors.primary },
  content: { padding: Spacing.lg, marginTop: -64 },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    lineHeight: 38,
  },
  nativeTitle: { fontSize: FontSize.sm, color: Colors.foregroundMuted, marginTop: 2, marginBottom: 10 },
  badges: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  badgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, color: Colors.foreground },
  metaText: { fontSize: FontSize.xs, color: Colors.foregroundMuted, fontWeight: FontWeight.medium },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: 10 },
  scoreBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  scoreText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.foreground },
  scoreMax: { fontSize: FontSize.xs, color: Colors.foregroundMuted },
  genres: { flexDirection: 'row', gap: 8 },
  genreChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  genreText: { fontSize: FontSize.xs, color: Colors.foregroundMuted },
  studiosRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.lg },
  studiosText: { fontSize: FontSize.xs, color: Colors.foregroundMuted },
  actions: { flexDirection: 'row', gap: 12, marginBottom: Spacing.xl },
  playBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: Radius.card,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  playText: { color: '#fff', fontWeight: FontWeight.bold, fontSize: FontSize.base },
  watchlistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  watchlistText: { color: '#fff', fontWeight: FontWeight.semibold, fontSize: FontSize.sm },
  section: { marginBottom: Spacing.xl },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: Spacing.md,
  },
  synopsis: { fontSize: FontSize.sm, color: Colors.foregroundMuted, lineHeight: 22 },
  readMore: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  readMoreText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: 0,
    marginBottom: Spacing.xl,
  },
  detailCell: { width: '50%', paddingBottom: Spacing.lg },
  detailLabel: { fontSize: 9, color: Colors.foregroundMuted, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: FontWeight.medium },
  detailValue: { fontSize: FontSize.sm, color: Colors.foreground, fontWeight: FontWeight.semibold, marginTop: 3 },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  relatedRelation: { fontSize: 9, color: Colors.primary, fontWeight: FontWeight.bold, textTransform: 'uppercase', letterSpacing: 0.5 },
  relatedTitle: { fontSize: FontSize.sm, color: Colors.foreground, fontWeight: FontWeight.medium, marginTop: 2 },
  epHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  epCount: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium, marginTop: 2 },
  downloadSeasonBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  downloadSeasonText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, color: Colors.primary },
  epRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  epNum: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary, width: 32, textAlign: 'center' },
  epTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.foreground },
  epMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  epDate: { fontSize: 9, color: Colors.foregroundMuted },
  fillerBadge: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, backgroundColor: 'rgba(251,191,36,0.2)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.3)' },
  fillerText: { fontSize: 7, fontWeight: FontWeight.bold, color: '#fbbf24' },
  recapBadge: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, backgroundColor: 'rgba(96,165,250,0.2)', borderWidth: 1, borderColor: 'rgba(96,165,250,0.3)' },
  recapText: { fontSize: 7, fontWeight: FontWeight.bold, color: '#60a5fa' },
  epScore: { flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 0 },
  epScoreText: { fontSize: 10, fontWeight: FontWeight.bold, color: Colors.secondary },
  epDownloadBtn: { padding: 8, alignItems: 'center', justifyContent: 'center' },
  loadMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: Spacing.md,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    marginTop: 4,
  },
  loadMoreText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.foregroundMuted },
  epEmpty: { padding: 40, alignItems: 'center' },
  epEmptyText: { color: Colors.foregroundMuted, fontSize: FontSize.base },
});




