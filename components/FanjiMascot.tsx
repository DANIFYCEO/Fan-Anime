import React, { useEffect, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../lib/theme';

type MascotState = 'loading' | 'empty' | 'error' | 'idle';

interface FanjiStateProps {
  type: MascotState;
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  onRetry?: () => void;
}

const MASCOT = require('../assets/mascot.png');

const SIZES = { sm: 64, md: 100, lg: 140 };

export function FanjiState({ type, size = 'md', message, onRetry }: FanjiStateProps) {
  const bobAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (type === 'loading' || type === 'idle') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bobAnim, { toValue: -8, duration: 700, useNativeDriver: true }),
          Animated.timing(bobAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else if (type === 'error') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 8, duration: 80, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -8, duration: 80, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
          Animated.delay(2000),
        ])
      ).start();
    }
  }, [type]);

  const config: Record<MascotState, { title: string; desc: string }> = {
    loading: { title: 'Loading...', desc: message ?? 'Fanji is fetching your anime!' },
    empty: { title: 'Nothing Here!', desc: message ?? 'Fanji searched everywhere but found nothing.' },
    error: { title: 'Oh no!', desc: message ?? 'Something broke. Fanji is on it!' },
    idle: { title: '', desc: message ?? '' },
  };

  const { title, desc } = config[type];
  const dim = SIZES[size];

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ translateY: bobAnim }, { translateX: shakeAnim }] }}>
        <Image source={MASCOT} style={{ width: dim, height: dim }} resizeMode="contain" />
      </Animated.View>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {desc ? <Text style={styles.desc}>{desc}</Text> : null}
      {type === 'error' && onRetry && (
        <TouchableOpacity onPress={onRetry} style={styles.retryBtn}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export function FanjiInline({ message }: { message: string }) {
  return (
    <View style={inline.container}>
      <Image source={MASCOT} style={inline.image} resizeMode="contain" />
      <Text style={inline.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: Spacing.xxl, gap: Spacing.md },
  title: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.foreground },
  desc: { fontSize: FontSize.sm, color: Colors.foregroundMuted, textAlign: 'center', maxWidth: 200 },
  retryBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    marginTop: 4,
  },
  retryText: { color: '#fff', fontWeight: FontWeight.bold, fontSize: FontSize.base },
});

const inline = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    alignSelf: 'flex-start',
  },
  image: { width: 32, height: 32 },
  text: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)', fontWeight: FontWeight.medium },
});
