import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  Dimensions, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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

      {/* Smooth bottom gradient for text readability */}
      <LinearGradient
        colors={['transparent', 'rgba(26,29,35,0.8)', 'rgba(26,29,35,1)']}
        locations={[0, 0.7, 1]}
        style={styles.gradientBottom}
        pointerEvents="none"
      />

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
    backgroundColor: Colors.backgroundAlt,
  },
  image: {
    width: SCREEN_W,
    height: 420,
  },
  gradientBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: '30%',
  },

  content: {
    position: 'absolute',
    bottom: 8,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    lineHeight: 28,
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  meta: {
    fontSize: 12,
    color: Colors.foregroundMuted,
    marginBottom: Spacing.md,
    fontWeight: FontWeight.medium,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  playText: {
    color: '#fff',
    fontSize: FontSize.sm,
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
