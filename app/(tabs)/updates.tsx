import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity, ScrollView } from 'react-native';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';
import { Ionicons } from '@expo/vector-icons';

export default function UpdatesScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.heading}>Updates</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.empty}>
          <Ionicons name="notifications-outline" size={60} color={Colors.foregroundMuted} />
          <Text style={styles.emptyTitle}>No updates yet</Text>
          <Text style={styles.emptyDesc}>Add anime to your watchlist to get notified when new episodes drop</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.lg, paddingBottom: Spacing.sm },
  heading: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.foreground },
  content: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 60, gap: 12, marginTop: 80 },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.foreground },
  emptyDesc: { fontSize: FontSize.sm, color: Colors.foregroundMuted, textAlign: 'center' },
});
