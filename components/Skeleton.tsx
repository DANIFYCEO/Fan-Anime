import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors, Radius, Spacing } from '../lib/theme';

const { width: SCREEN_W } = Dimensions.get('window');

/* ── Card skeletons ─────────────────────────────────────────────────────── */

interface SkeletonProps { width?: number; height?: number; borderRadius?: number; style?: object }

export function Skeleton({ width, height, borderRadius = Radius.sm, style }: SkeletonProps) {
  return (
    <View
      style={[
        styles.skeleton,
        { width, height, borderRadius },
        style,
      ]}
    />
  );
}

export function CardSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims = { sm: { w: 96, h: 136 }, md: { w: 120, h: 170 }, lg: { w: 150, h: 210 } }[size];
  return (
    <View style={{ width: dims.w, marginRight: 12 }}>
      <Skeleton width={dims.w} height={dims.h} borderRadius={Radius.card} />
      <Skeleton width={dims.w * 0.9} height={10} style={{ marginTop: 6 }} />
      <Skeleton width={dims.w * 0.6} height={8} style={{ marginTop: 4 }} />
    </View>
  );
}

export function HeroSkeleton() {
  return (
    <Skeleton width={SCREEN_W} height={420} borderRadius={0} />
  );
}

export function WideCardSkeleton() {
  return (
    <View style={{ flexDirection: 'row', gap: Spacing.md, paddingVertical: Spacing.sm }}>
      <Skeleton width={90} height={60} borderRadius={Radius.md} />
      <View style={{ flex: 1, gap: 6 }}>
        <Skeleton height={14} borderRadius={4} />
        <Skeleton height={10} borderRadius={4} style={{ width: '60%' }} />
      </View>
    </View>
  );
}

/* ── Episode row skeleton ────────────────────────────────────────────────── */

export function EpisodeSkeleton() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: 10 }}>
      <Skeleton width={32} height={32} borderRadius={16} />
      <View style={{ flex: 1, gap: 6 }}>
        <Skeleton height={13} borderRadius={4} />
        <Skeleton height={9} borderRadius={4} style={{ width: '50%' }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
});
