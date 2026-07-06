import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  StatusBar, FlatList, TouchableOpacity,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSearch } from '../../lib/hooks';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';
import type { JikanAnime } from '../../lib/jikan';

const FORMAT_FILTERS = ['', 'tv', 'movie', 'ova', 'ona', 'special'];
const FORMAT_LABELS: Record<string, string> = {
  '': 'All', tv: 'TV', movie: 'Movie', ova: 'OVA', ona: 'ONA', special: 'Special',
};

export default function ExploreScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [format, setFormat] = useState('');

  const { results, isLoading } = useSearch(query, format || undefined);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <Text style={styles.heading}>Explore</Text>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={Colors.foregroundMuted} />
          <TextInput
            style={styles.input}
            placeholder="Search anime..."
            placeholderTextColor={Colors.foregroundMuted}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.foregroundMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Format filter chips */}
        <View style={styles.chips}>
          {FORMAT_FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFormat(f)}
              style={[styles.chip, format === f && styles.chipActive]}
            >
              <Text style={[styles.chipText, format === f && styles.chipTextActive]}>
                {FORMAT_LABELS[f]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => `explore-${item.id}`}
        numColumns={3}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          query.length >= 2 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {isLoading ? 'Searching...' : 'No results found'}
              </Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <Ionicons name="search" size={40} color={Colors.foregroundMuted} />
              <Text style={styles.emptyText}>Start typing to search</Text>
            </View>
          )
        }
        renderItem={({ item }) => <GridCard anime={item} />}
      />
    </SafeAreaView>
  );
}

function GridCard({ anime }: { anime: JikanAnime }) {
  const router = useRouter();
  const title = anime.title.english ?? anime.title.romaji;
  const cover = anime.coverImage.extraLarge;

  return (
    <TouchableOpacity
      onPress={() => router.push(`/anime/${anime.id}`)}
      style={grid.card}
      activeOpacity={0.8}
    >
      <Image source={{ uri: cover }} style={grid.image} contentFit="cover" />
      <View style={grid.overlay} />
      {anime.averageScore && (
        <View style={grid.score}>
          <Ionicons name="star" size={8} color={Colors.secondary} />
          <Text style={grid.scoreText}>{(anime.averageScore / 10).toFixed(1)}</Text>
        </View>
      )}
      <Text style={grid.title} numberOfLines={2}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.lg, paddingBottom: Spacing.md },
  heading: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: Spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  input: {
    flex: 1,
    color: Colors.foreground,
    fontSize: FontSize.base,
  },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: FontSize.xs,
    color: Colors.foregroundMuted,
    fontWeight: FontWeight.semibold,
  },
  chipTextActive: { color: '#fff' },
  row: { justifyContent: 'flex-start', gap: 6 },
  grid: { paddingHorizontal: Spacing.lg, paddingBottom: 100 },
  empty: { alignItems: 'center', justifyContent: 'center', padding: 60, gap: 12 },
  emptyText: { color: Colors.foregroundMuted, fontSize: FontSize.base },
});

const grid = StyleSheet.create({
  card: {
    width: '31%',
    aspectRatio: 0.7,
    borderRadius: Radius.card,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    marginBottom: 8,
  },
  image: { ...StyleSheet.absoluteFillObject },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  score: {
    position: 'absolute',
    top: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  scoreText: { fontSize: 8, color: Colors.secondary, fontWeight: FontWeight.bold },
  title: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    right: 6,
    fontSize: 9,
    fontWeight: FontWeight.semibold,
    color: '#fff',
  },
});
