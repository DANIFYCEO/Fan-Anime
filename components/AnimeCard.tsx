import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, FontSize, FontWeight, Spacing } from '../lib/theme';
import { useStore } from '../lib/store';
import type { JikanAnime } from '../lib/jikan';

interface AnimeCardProps {
  anime: JikanAnime;
  size?: 'sm' | 'md' | 'lg';
  rank?: number;
  sectionKey?: string;
}

export function AnimeCard({ anime, size = 'md', rank, sectionKey }: AnimeCardProps) {
  const router = useRouter();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useStore();
  const inWatchlist = isInWatchlist(anime.id);

  const title = anime.title.english ?? anime.title.romaji;
  const coverUrl = anime.coverImage?.extraLarge ?? anime.coverImage?.large ?? '';
  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null;

  const dims = {
    sm:  { width: 96,  height: 136 },
    md:  { width: 120, height: 170 },
    lg:  { width: 150, height: 210 },
  }[size];

  const handleWatchlist = () => {
    if (inWatchlist) {
      removeFromWatchlist(anime.id);
    } else {
      addToWatchlist({
        id: anime.id,
        title,
        image: coverUrl,
        episodes: anime.episodes,
        currentEpisode: 0,
        status: 'plan_to_watch',
        progress: 0,
      });
    }
  };

  return (
    <TouchableOpacity
      onPress={() => router.push(`/anime/${anime.id}`)}
      style={[styles.container, { width: dims.width }]}
      activeOpacity={0.8}
    >
      <View style={[styles.card, { width: dims.width, height: dims.height }]}>
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, styles.placeholder]} />
        )}

        {/* Gradient overlay */}
        <View style={styles.gradient} />

        {/* Rank badge */}
        {rank !== undefined && (
          <View style={styles.rankBadge}>
            <Text style={styles.rankText}>#{rank}</Text>
          </View>
        )}

        {/* Score badge */}
        {score && (
          <View style={styles.scoreBadge}>
            <Ionicons name="star" size={9} color={Colors.secondary} />
            <Text style={styles.scoreText}>{score}</Text>
          </View>
        )}

        {/* Watchlist button */}
        <TouchableOpacity
          onPress={handleWatchlist}
          style={[styles.watchlistBtn, inWatchlist && styles.watchlistBtnActive]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={inWatchlist ? 'checkmark' : 'add'}
            size={12}
            color="#fff"
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {anime.seasonYear ? (
        <Text style={styles.meta} numberOfLines={1}>
          {anime.seasonYear}{anime.format ? ` · ${anime.format}` : ''}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

/* ── Wide card (Continue Watching / Watchlist) ───────────────────────────── */

interface AnimeCardWideProps {
  title: string;
  subtitle: string;
  image: string;
  progress?: number;
  onPress: () => void;
  meta?: string;
}

export function AnimeCardWide({ title, subtitle, image, progress, onPress, meta }: AnimeCardWideProps) {
  return (
    <TouchableOpacity onPress={onPress} style={wide.container} activeOpacity={0.8}>
      <View style={wide.thumb}>
        {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFillObject} resizeMode="cover" /> : null}
        {/* Progress bar at bottom of thumb */}
        {progress !== undefined && progress > 0 && (
          <View style={wide.progressTrack}>
            <View style={[wide.progressFill, { width: `${progress}%` as any }]} />
          </View>
        )}
      </View>
      <View style={wide.info}>
        <Text style={wide.title} numberOfLines={1}>{title}</Text>
        <Text style={wide.subtitle} numberOfLines={1}>{subtitle}</Text>
        {meta ? <Text style={wide.meta}>{meta}</Text> : null}
        {progress !== undefined && (
          <View style={wide.barRow}>
            <View style={wide.barTrack}>
              <View style={[wide.barFill, { width: `${progress}%` as any }]} />
            </View>
            <Text style={wide.barLabel}>{progress}%</Text>
          </View>
        )}
      </View>
      <Ionicons name="play-circle" size={28} color={Colors.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flexShrink: 0, marginRight: 12 },
  card: {
    borderRadius: Radius.card,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  placeholder: { backgroundColor: Colors.surfaceHover },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  rankBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: Colors.primary,
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  rankText: { color: '#fff', fontSize: 9, fontWeight: FontWeight.bold },
  scoreBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  scoreText: { color: Colors.secondary, fontSize: 9, fontWeight: FontWeight.bold },
  watchlistBtn: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchlistBtnActive: { backgroundColor: Colors.primary },
  title: {
    marginTop: 6,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
  },
  meta: {
    fontSize: 9,
    color: Colors.foregroundMuted,
    marginTop: 2,
  },
});

const wide = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  thumb: {
    width: 90,
    height: 60,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    flexShrink: 0,
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary },
  info: { flex: 1, minWidth: 0 },
  title: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.foreground },
  subtitle: { fontSize: FontSize.xs, color: Colors.foregroundMuted, marginTop: 2 },
  meta: { fontSize: 9, color: Colors.foregroundMuted, marginTop: 2 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  barTrack: { flex: 1, height: 3, borderRadius: 2, backgroundColor: Colors.surface, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  barLabel: { fontSize: 9, color: Colors.foregroundMuted, width: 24, textAlign: 'right' },
});
