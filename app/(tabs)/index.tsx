import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  TouchableOpacity, StatusBar, Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { HeroCarousel } from '../../components/HeroCarousel';
import { AnimeCard, AnimeCardWide } from '../../components/AnimeCard';
import { HorizontalScroll } from '../../components/HorizontalScroll';
import { CardSkeleton, HeroSkeleton } from '../../components/Skeleton';
import {
  useTrending, usePopular, useTopRated, useAiring,
  useUpcoming, useMovies, useOVA, useSeasonal,
} from '../../lib/hooks';
import { useStore } from '../../lib/store';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();
  const { anime: trending, isLoading: loadingTrending } = useTrending(15);
  const { anime: popular } = usePopular(15);
  const { anime: topRated } = useTopRated(15);
  const { anime: airing } = useAiring(15);
  const { anime: upcoming } = useUpcoming(15);
  const { anime: movies } = useMovies(15);
  const { anime: ovas } = useOVA(15);
  const { anime: seasonal, season, year } = useSeasonal(15);
  const continueWatching = useStore((s) => s.continueWatching);

  if (loadingTrending && trending.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
        <Header />
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <HeroSkeleton />
          <View style={{ padding: Spacing.lg, gap: 32 }}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {[...Array(4)].map((_, i) => <CardSkeleton key={i} size="lg" />)}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const heroItems = trending.slice(0, 5);
  const seasonLabel =
    season ? season.charAt(0) + season.slice(1).toLowerCase() : '';

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header overlaid on top of hero */}
        <View style={styles.headerAbsolute}>
          <Header />
        </View>

        {/* Hero Carousel */}
        {heroItems.length > 0 && <HeroCarousel items={heroItems} />}

        <View style={{ marginTop: Spacing.xl, gap: 0 }}>

          {/* Continue Watching */}
          {continueWatching.length > 0 && (
            <View style={styles.cwSection}>
              <Text style={styles.sectionTitle}>Continue Watching</Text>
              {continueWatching.slice(0, 3).map((item) => (
                <AnimeCardWide
                  key={item.animeId}
                  title={item.title}
                  subtitle={item.episodeTitle ?? `Episode ${item.episode}`}
                  image={item.image}
                  progress={item.progress}
                  onPress={() => router.push(`/anime/${item.animeId}`)}
                />
              ))}
            </View>
          )}

          {/* Trending Now */}
          <HorizontalScroll title="Trending Now" href="/explore">
            {trending.map((a, idx) => (
              <AnimeCard key={`trending-${a.id}`} anime={a} rank={idx + 1} />
            ))}
          </HorizontalScroll>

          {/* Popular This Season */}
          <HorizontalScroll title="Popular This Season">
            {popular.map((a) => (
              <AnimeCard key={`popular-${a.id}`} anime={a} size="lg" />
            ))}
          </HorizontalScroll>

          {/* Seasonal */}
          <HorizontalScroll title={`${seasonLabel} ${year} Anime`}>
            {seasonal.map((a) => (
              <AnimeCard key={`seasonal-${a.id}`} anime={a} />
            ))}
          </HorizontalScroll>

          {/* Currently Airing */}
          <HorizontalScroll title="Currently Airing">
            {airing.map((a) => (
              <AnimeCard key={`airing-${a.id}`} anime={a} />
            ))}
          </HorizontalScroll>

          {/* Top Rated */}
          <HorizontalScroll title="Top Rated All Time">
            {topRated.map((a) => (
              <AnimeCard key={`toprated-${a.id}`} anime={a} />
            ))}
          </HorizontalScroll>

          {/* Upcoming */}
          <HorizontalScroll title="Upcoming Anime">
            {upcoming.map((a) => (
              <AnimeCard key={`upcoming-${a.id}`} anime={a} />
            ))}
          </HorizontalScroll>

          {/* Movies */}
          <HorizontalScroll title="Anime Movies">
            {movies.map((a) => (
              <AnimeCard key={`movie-${a.id}`} anime={a} />
            ))}
          </HorizontalScroll>

          {/* OVAs */}
          <HorizontalScroll title="OVAs & Specials">
            {ovas.map((a) => (
              <AnimeCard key={`ova-${a.id}`} anime={a} />
            ))}
          </HorizontalScroll>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Header() {
  const router = useRouter();
  return (
    <View style={header.bar}>
      <TouchableOpacity style={header.menuBtn}>
        <Ionicons name="menu" size={24} color={Colors.foreground} />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/')}>
        <Image
          source={require('../../assets/logo-full.png')}
          style={header.logo}
          contentFit="contain"
        />
      </TouchableOpacity>

      <View style={header.right}>
        <TouchableOpacity onPress={() => router.push('/explore')}>
          <Ionicons name="search" size={20} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/profile')} style={header.avatar}>
          <Text style={header.avatarText}>👦</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  headerAbsolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  cwSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: Spacing.md,
  },
});

const header = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingTop: Spacing.xl,
    backgroundColor: 'rgba(26,29,35,0.9)',
  },
  menuBtn: { padding: 4 },
  logo: { height: 40, width: 120 },
  right: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarText: { fontSize: 18 },
});
