import React from 'react';
import {
  View, Text, FlatList, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../lib/store';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';

const STATUS_LABELS: Record<string, string> = {
  watching: 'Watching',
  completed: 'Completed',
  plan_to_watch: 'Plan to Watch',
  dropped: 'Dropped',
  on_hold: 'On Hold',
};

export default function WatchlistScreen() {
  const router = useRouter();
  const { watchlist, removeFromWatchlist } = useStore();

  if (watchlist.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.empty}>
          <Ionicons name="bookmark-outline" size={60} color={Colors.foregroundMuted} />
          <Text style={styles.emptyTitle}>No anime saved yet</Text>
          <Text style={styles.emptyDesc}>Browse and add anime to your watchlist</Text>
          <TouchableOpacity onPress={() => router.push('/explore')} style={styles.exploreBtn}>
            <Text style={styles.exploreBtnText}>Explore Anime</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.heading}>My Watchlist</Text>
        <Text style={styles.count}>{watchlist.length} anime</Text>
      </View>

      <FlatList
        data={watchlist}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/anime/${item.id}`)}
            style={styles.card}
            activeOpacity={0.8}
          >
            <Image source={{ uri: item.image }} style={styles.thumb} contentFit="cover" />

            <View style={styles.info}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <View style={styles.statusRow}>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{STATUS_LABELS[item.status] ?? item.status}</Text>
                </View>
                {item.episodes && (
                  <Text style={styles.epText}>
                    {item.currentEpisode}/{item.episodes} eps
                  </Text>
                )}
              </View>
              {item.progress > 0 && (
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${item.progress}%` as any }]} />
                </View>
              )}
            </View>

            <TouchableOpacity
              onPress={() => removeFromWatchlist(item.id)}
              style={styles.removeBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={16} color={Colors.foregroundMuted} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  heading: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.foreground },
  count: { fontSize: FontSize.sm, color: Colors.foregroundMuted },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: 10,
  },
  thumb: {
    width: 70,
    height: 95,
    borderRadius: 8,
    backgroundColor: Colors.surfaceHover,
    flexShrink: 0,
  },
  info: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.foreground, lineHeight: 20 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  statusBadge: {
    backgroundColor: Colors.primary + '20',
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: Colors.primary + '40',
  },
  statusText: { fontSize: 9, color: Colors.primary, fontWeight: FontWeight.bold },
  epText: { fontSize: FontSize.xs, color: Colors.foregroundMuted },
  progressBar: {
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.surfaceHover,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceHover,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 40 },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.foreground },
  emptyDesc: { fontSize: FontSize.sm, color: Colors.foregroundMuted, textAlign: 'center' },
  exploreBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.pill,
    marginTop: 8,
  },
  exploreBtnText: { color: '#fff', fontWeight: FontWeight.bold, fontSize: FontSize.base },
});
