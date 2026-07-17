import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../lib/store';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';

export default function ProfileScreen() {
  const { watchlist, continueWatching } = useStore();
  const watching = watchlist.filter((w) => w.status === 'watching').length;
  const completed = watchlist.filter((w) => w.status === 'completed').length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <Text style={styles.avatarEmoji}>👦</Text>
          </View>
          <Text style={styles.name}>Anime Fan</Text>
          <Text style={styles.handle}>@fananime_user</Text>

        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Watchlist', value: watchlist.length },
            { label: 'Watching', value: watching },
            { label: 'Completed', value: completed },
          ].map((stat) => (
            <View key={stat.label} style={styles.statCell}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Settings rows */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Settings</Text>
          {[
            { icon: 'person-outline' as const, label: 'Edit Profile' },
            { icon: 'notifications-outline' as const, label: 'Notifications' },
            { icon: 'shield-outline' as const, label: 'Privacy' },
            { icon: 'help-circle-outline' as const, label: 'Help & Support' },
            { icon: 'information-circle-outline' as const, label: 'About FAN ANIME' },

          ].map((item) => (
            <TouchableOpacity key={item.label} style={styles.settingsRow} activeOpacity={0.7}>
              <View style={styles.settingsIcon}>
                <Ionicons name={item.icon} size={20} color={Colors.primary} />
              </View>
              <Text style={styles.settingsLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.foregroundMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 100 },
  avatarSection: { alignItems: 'center', paddingTop: 40, paddingBottom: 24 },
  avatarRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarEmoji: { fontSize: 44 },
  name: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.foreground },
  handle: { fontSize: FontSize.sm, color: Colors.foregroundMuted, marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  statCell: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.foreground },
  statLabel: { fontSize: FontSize.xs, color: Colors.foregroundMuted, marginTop: 2 },
  settingsSection: { paddingHorizontal: Spacing.lg },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.foregroundMuted, marginBottom: Spacing.md, textTransform: 'uppercase', letterSpacing: 0.8 },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsLabel: { flex: 1, fontSize: FontSize.base, color: Colors.foreground },
});
