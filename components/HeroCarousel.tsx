import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  Dimensions, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../lib/theme';
import type { JikanAnime } from '../lib/jikan';

const { width: SCREEN_W } = Dimensions.get('window');

interface HeroCarouselProps {
  items: JikanAnime[];
}

export function HeroCarousel({ items }: HeroCarouselProps) {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (items.length === 0) return;
    timerRef.current = setInterval(() => {
      setCurrent((prev) => {
        const next = (prev + 1) % items.length;
        flatRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, [items.length]);

  if (items.length === 0) return null;

  const hero = items[current];
  const title = hero.title.english ?? hero.title.romaji;

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatRef}
        data={items}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => `hero-${item.id}`}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
          setCurrent(idx);
          clearInterval(timerRef.current);
        }}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item.coverImage.extraLarge }}
            style={styles.image}
            resizeMode="cover"
          />
        )}
      />

      {/* Gradient overlays */}
      <View style={styles.gradientBottom} pointerEvents="none" />
      <View style={styles.gradientTop} pointerEvents="none" />

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.meta}>
          {hero.seasonYear}{hero.format ? ` · ${hero.format}` : ''}
          {hero.episodes ? ` · ${hero.episodes} Eps` : ''}
        </Text>

        <TouchableOpacity
          onPress={() => router.push(`/anime/${hero.id}`)}
          style={styles.playBtn}
          activeOpacity={0.85}
        >
          <Ionicons name="play" size={16} color="#fff" />
          <Text style={styles.playText}>Watch Now</Text>
        </TouchableOpacity>

        {/* Dot indicators */}
        <View style={styles.dots}>
          {items.map((_, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => {
                flatRef.current?.scrollToIndex({ index: idx, animated: true });
                setCurrent(idx);
              }}
              style={[styles.dot, idx === current && styles.dotActive]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 420,
    width: SCREEN_W,
    marginTop: -72, // pull under header
    overflow: 'hidden',
    borderBottomLeftRadius: Radius.xxl,
    borderBottomRightRadius: Radius.xxl,
    backgroundColor: Colors.backgroundAlt,
  },
  image: {
    width: SCREEN_W,
    height: 420,
  },
  gradientBottom: {
    ...StyleSheet.absoluteFillObject,
    top: '30%',
    backgroundColor: 'rgba(26,29,35,0)',
    // React Native doesn't have CSS gradients natively — use Expo LinearGradient in production
    // For now we use a semi-transparent overlay
    background: undefined,
  },
  gradientTop: {
    ...StyleSheet.absoluteFillObject,
    bottom: '70%',
    backgroundColor: 'rgba(26,29,35,0.6)',
  },
  content: {
    position: 'absolute',
    bottom: Spacing.xxl,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    lineHeight: 36,
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  meta: {
    fontSize: FontSize.sm,
    color: Colors.foregroundMuted,
    marginBottom: Spacing.lg,
    fontWeight: FontWeight.medium,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
    marginBottom: Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  playText: {
    color: '#fff',
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.primary,
  },
});
