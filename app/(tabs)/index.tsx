import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, Image,
  TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroCarousel } from '../../components/HeroCarousel';
import { AnimeCard, AnimeCardWide } from '../../components/AnimeCard';
import { HorizontalScroll } from '../../components/HorizontalScroll';
import { CardSkeleton, HeroSkeleton } from '../../components/Skeleton';
import {
  useTrending, usePopular, useTopRated, useAiring,
  useUpcoming, useMovies, useOVA, useSeasonal, useCustomBanner
} from '../../lib/hooks';
import { useStore } from '../../lib/store';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();
  const { anime: trending, isLoading: loadingTrending } = useTrending(15);
  // Custom Banner override (Saga of Tanya, Yoroi Shinden, Grand Blue, AOT, JJK)
  const { anime: customBanner, isLoading: loadingCustom } = useCustomBanner([11794, 50622, 14190, 7442, 42765]);
  const { anime: popular } = usePopular(15);
  const { anime: topRated } = useTopRated(15);
  const { anime: airing } = useAiring(20);
  const { anime: upcoming } = useUpcoming(15);
  const { anime: movies } = useMovies(15);
  const { anime: ovas } = useOVA(15);
  const { anime: seasonal, season, year } = useSeasonal(15);
  const continueWatching = useStore((s) => s.continueWatching);

  if ((loadingTrending && trending.length === 0) || loadingCustom) {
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

  // Hero Banner: Pick 5 currently airing anime, changing daily
  // The new LinearGradient ensures text is readable on all images, bright or dark!
  const pool = airing.length >= 5 ? airing : trending;
  
  // Deterministic daily shuffle
  const todayStr = new Date().toDateString();
  const seed = todayStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const shuffledPool = [...pool].sort((a, b) => {
    // Robust pseudo-random sort based on the daily seed and anime ID
    const hashA = Math.sin(a.id + seed) * 10000;
    const hashB = Math.sin(b.id + seed) * 10000;
    return (hashA - Math.floor(hashA)) - (hashB - Math.floor(hashB));
  });
  
  // Custom override for today's specific selection, fallback to daily shuffle
  const heroItems = customBanner.length > 0 ? customBanner : shuffledPool.slice(0, 5);

  const seasonLabel =
    season ? season.charAt(0) + season.slice(1).toLowerCase() : '';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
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

          {/* All-Time Popular */}
          <HorizontalScroll title="All-Time Popular">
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
  const insets = useSafeAreaInsets();
  return (
    <View style={[header.bar, { paddingTop: Math.max(insets.top - 5, 10) }]}>
      <View style={header.side}>
        <TouchableOpacity style={header.menuBtn}>
          <Ionicons name="menu" size={24} color={Colors.foreground} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => router.push('/')}>
        <Image 
          source={require('../../assets/logo-wide.png')} 
          style={header.logoImage} 
          resizeMode="contain" 
        />
      </TouchableOpacity>

      <View style={[header.side, header.right]}>
        <TouchableOpacity onPress={() => router.push('/explore')}>
          <Ionicons name="search" size={24} color="rgba(255,255,255,0.9)" />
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
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  menuBtn: { padding: 4 },
  logo: { height: 40, width: 120 },
  logoImage: { height: 56, width: 240 },
  side: { flex: 1, alignItems: 'flex-start' },
  right: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: Spacing.lg },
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
