import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  StatusBar, FlatList, TouchableOpacity, Image, ScrollView,
  Keyboard, Modal, TouchableWithoutFeedback
} from 'react-native';

import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSearch, useTrending } from '../../lib/hooks';
import { useStore } from '../../lib/store';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../lib/theme';
import type { JikanAnime } from '../../lib/jikan';

const FORMAT_FILTERS = ['', 'tv', 'movie', 'ova', 'special'];
const FORMAT_LABELS: Record<string, string> = {
  '': 'All', tv: 'TV Shows', movie: 'Movies', ova: 'OVAs', special: 'Specials',
};

const GENRES = [
  { id: 'action', name: 'Action', icon: 'sword-cross', family: 'material' },
  { id: 'adventure', name: 'Adventure', icon: 'compass-outline', family: 'ionicon' },
  { id: 'comedy', name: 'Comedy', icon: 'emoticon-happy-outline', family: 'material' },
  { id: 'drama', name: 'Drama', icon: 'drama-masks', family: 'material' },
  { id: 'fantasy', name: 'Fantasy', icon: 'star-four-points-outline', family: 'material' },
  { id: 'romance', name: 'Romance', icon: 'heart-outline', family: 'ionicon' },
  { id: 'science-fiction', name: 'Sci-Fi', icon: 'rocket-outline', family: 'ionicon' },
  { id: 'slice-of-life', name: 'Slice of Life', icon: 'weather-partly-cloudy', family: 'material' },
  { id: 'supernatural', name: 'Supernatural', icon: 'ghost-outline', family: 'material' },
];

const POPULAR_SEARCHES = [
  'Attack on Titan', 'Demon Slayer', 'Jujutsu Kaisen', 
  'One Piece', 'Naruto Shippuden', 'Tokyo Revengers'
];

const FILTER_OPTIONS = {
  genre: [{ label: 'All Genres', value: '' }, ...GENRES.map(g => ({ label: g.name, value: g.id }))],
  year: [{ label: 'Any Year', value: '' }, ...Array.from({length: 10}, (_, i) => ({ label: `${2026 - i}`, value: `${2026 - i}` }))],
  sort: [
    { label: 'Popularity', value: '-userCount' },
    { label: 'Highest Rated', value: '-averageRating' },
    { label: 'Newest First', value: '-startDate' },
    { label: 'Oldest First', value: 'startDate' },
  ]
};

export default function ExploreScreen() {
  const router = useRouter();
  
  // State
  const [isSearching, setIsSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [activeFormat, setActiveFormat] = useState('');
  
  // Modals state
  const [activeModal, setActiveModal] = useState<'genre' | 'year' | 'sort' | null>(null);
  
  // Filter states
  const [activeGenre, setActiveGenre] = useState('');
  const [activeYear, setActiveYear] = useState('');
  const [activeSort, setActiveSort] = useState('-userCount');

  // Store
  const recentSearches = useStore((s) => s.recentSearches);
  const addRecentSearch = useStore((s) => s.addRecentSearch);
  const removeRecentSearch = useStore((s) => s.removeRecentSearch);
  const clearRecentSearches = useStore((s) => s.clearRecentSearches);

  // Data Hooks
  const { results, isLoading } = useSearch(query, {
    type: activeFormat || undefined,
    genre: activeGenre || undefined,
    year: activeYear ? parseInt(activeYear) : undefined,
    sort: activeSort || undefined,
  });
  
  const { anime: trending } = useTrending(10);
  
  const inputRef = useRef<TextInput>(null);

  const handleSearchSubmit = () => {
    if (query.trim().length > 0) {
      addRecentSearch(query);
    }
    Keyboard.dismiss();
  };

  const handleCancelSearch = () => {
    setIsSearching(false);
    setQuery('');
    Keyboard.dismiss();
  };

  const startSearch = (text?: string) => {
    setIsSearching(true);
    if (text) {
      setQuery(text);
      addRecentSearch(text);
    }
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const renderIcon = (item: typeof GENRES[0]) => {
    const color = Colors.primary; // Or varied colors based on the design
    if (item.family === 'material') {
      return <MaterialCommunityIcons name={item.icon as any} size={32} color={color} />;
    }
    return <Ionicons name={item.icon as any} size={32} color={color} />;
  };

  const openFilter = (type: 'genre' | 'year' | 'sort') => setActiveModal(type);
  const closeFilter = () => setActiveModal(null);

  const renderFilterModal = () => {
    if (!activeModal) return null;
    let options: {label: string, value: string}[] = [];
    let selectedValue = '';
    let title = '';
    let onSelect = (val: string) => {};

    if (activeModal === 'genre') {
      options = FILTER_OPTIONS.genre;
      selectedValue = activeGenre;
      title = 'Select Genre';
      onSelect = setActiveGenre;
    } else if (activeModal === 'year') {
      options = FILTER_OPTIONS.year;
      selectedValue = activeYear;
      title = 'Select Year';
      onSelect = setActiveYear;
    } else if (activeModal === 'sort') {
      options = FILTER_OPTIONS.sort;
      selectedValue = activeSort;
      title = 'Sort By';
      onSelect = setActiveSort;
    }

    return (
      <Modal visible={true} transparent animationType="slide" onRequestClose={closeFilter}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeFilter}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{title}</Text>
                <TouchableOpacity onPress={closeFilter}>
                  <Ionicons name="close-circle" size={24} color={Colors.foregroundMuted} />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
                {options.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    style={styles.modalOption}
                    onPress={() => { onSelect(opt.value); closeFilter(); }}
                  >
                    <Text style={[styles.modalOptionText, selectedValue === opt.value && styles.modalOptionTextActive]}>
                      {opt.label}
                    </Text>
                    {selectedValue === opt.value && <Ionicons name="checkmark" size={20} color={Colors.primary} />}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>
    );
  };

  if (isSearching) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
        
        {/* Search Header */}
        <View style={styles.searchHeader}>
          <View style={styles.activeSearchBar}>
            <Ionicons name="search" size={18} color={Colors.foregroundMuted} />
            <TextInput
              ref={inputRef}
              style={styles.activeInput}
              placeholder="Search anime..."
              placeholderTextColor={Colors.foregroundMuted}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
              autoCapitalize="none"
              autoFocus
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={Colors.foregroundMuted} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={handleCancelSearch} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>

        {query.length === 0 ? (
          <ScrollView style={styles.searchScroll} showsVerticalScrollIndicator={false}>
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Recent Searches</Text>
                  <TouchableOpacity onPress={clearRecentSearches}>
                    <Text style={styles.clearText}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                {recentSearches.map((item, idx) => (
                  <View key={`recent-${idx}`} style={styles.recentItem}>
                    <TouchableOpacity style={styles.recentItemRow} onPress={() => startSearch(item)}>
                      <Text style={styles.recentItemText}>{item}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => removeRecentSearch(item)}>
                      <Ionicons name="close" size={20} color={Colors.foregroundMuted} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Popular Searches */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { marginBottom: Spacing.md }]}>Popular Searches</Text>
              <View style={styles.popularSearchesWrapper}>
                {POPULAR_SEARCHES.map((item, idx) => (
                  <TouchableOpacity key={`pop-${idx}`} style={styles.popularSearchPill} onPress={() => startSearch(item)}>
                    <Text style={styles.popularSearchText}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => `search-${item.id}`}
            numColumns={3}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>
                  {isLoading ? 'Searching...' : 'No results found'}
                </Text>
              </View>
            }
            renderItem={({ item }) => <GridCard anime={item} />}
          />
        )}
      </SafeAreaView>
    );
  }

  // default Explore Home view
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>Explore</Text>
          <TouchableOpacity onPress={() => setIsSearching(true)}>
            <Ionicons name="search" size={24} color={Colors.foreground} />
          </TouchableOpacity>
        </View>

        {/* Format Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabsContainer}>
          {FORMAT_FILTERS.map((f) => (
            <TouchableOpacity
              key={`format-${f}`}
              onPress={() => setActiveFormat(f)}
              style={[styles.tab, activeFormat === f && styles.tabActive]}
            >
              <Text style={[styles.tabText, activeFormat === f && styles.tabTextActive]}>
                {FORMAT_LABELS[f]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Filter Dropdowns Row */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll} contentContainerStyle={styles.filtersContainer}>
          <TouchableOpacity style={styles.filterBtn} onPress={() => openFilter('genre')}>
            <Text style={styles.filterBtnText}>{activeGenre ? GENRES.find(g => g.id === activeGenre)?.name : 'Genre'}</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.foregroundMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterBtn} onPress={() => openFilter('year')}>
            <Text style={styles.filterBtnText}>{activeYear || 'Year'}</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.foregroundMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterBtn} onPress={() => openFilter('sort')}>
            <Text style={styles.filterBtnText}>{FILTER_OPTIONS.sort.find(s => s.value === activeSort)?.label || 'Sort'}</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.foregroundMuted} />
          </TouchableOpacity>
        </ScrollView>

        {/* Results grid if filters are applied */}
        {(activeFormat || activeGenre || activeYear) ? (
          <View style={styles.filteredGridContainer}>
            <Text style={[styles.sectionTitle, { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm }]}>Browsing</Text>
            <FlatList
              scrollEnabled={false}
              data={results.slice(0, 9)}
              keyExtractor={(item) => `browse-${item.id}`}
              numColumns={3}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.grid}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>{isLoading ? 'Loading...' : 'No results found'}</Text>
                </View>
              }
              renderItem={({ item }) => <GridCard anime={item} />}
            />
          </View>
        ) : (
          <View style={styles.genreGrid}>
            {GENRES.map((g) => (
              <TouchableOpacity key={g.id} style={styles.genreCard} onPress={() => setActiveGenre(g.id)}>
                {renderIcon(g)}
                <Text style={styles.genreText}>{g.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Popular This Week */}
        {!activeGenre && !activeYear && !activeFormat && (
          <View style={styles.popularSection}>
            <View style={styles.popularHeader}>
              <Text style={styles.sectionTitle}>Popular This Week</Text>
              <TouchableOpacity style={styles.seeAllBtn}>
                <Text style={styles.seeAllText}>See All</Text>
                <Ionicons name="chevron-forward" size={14} color={Colors.foregroundMuted} />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.popularScrollContainer}>
              {trending.map(item => (
                <TouchableOpacity key={`pop-week-${item.id}`} style={styles.popularAnimeCard} onPress={() => router.push(`/anime/${item.id}`)}>
                  <Image source={{ uri: item.coverImage.extraLarge }} style={styles.popularAnimeImage} />
                  <Text style={styles.popularAnimeTitle} numberOfLines={2}>
                    {item.title.english ?? item.title.romaji}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
      
      {renderFilterModal()}
    </SafeAreaView>
  );
}

// Re-using GridCard from existing
function GridCard({ anime }: { anime: JikanAnime }) {
  const router = useRouter();
  const title = anime.title.english ?? anime.title.romaji;
  const cover = anime.coverImage.extraLarge;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/anime/${anime.id}`)}
      activeOpacity={0.8}
    >
      <Image source={{ uri: cover }} style={styles.cardImage} />
      <Text style={styles.cardTitle} numberOfLines={2}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 60, // Increased top padding to push content down
    paddingBottom: Spacing.md,
  },
  heading: {
    color: Colors.foreground,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
  },
  tabsScroll: {
    marginBottom: Spacing.md,
    maxHeight: 40,
  },
  tabsContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  tab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    color: Colors.foregroundMuted,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  filtersScroll: {
    marginBottom: Spacing.lg,
    maxHeight: 40,
  },
  filtersContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill, // Made it oval/pill-shaped
    gap: 4,
  },
  filterBtnText: {
    color: Colors.foregroundMuted,
    fontSize: FontSize.xs,
    fontWeight: '500',
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  genreCard: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  genreText: {
    color: Colors.foreground,
    fontSize: FontSize.xs,
    fontWeight: '500',
  },
  popularSection: {
    paddingBottom: Spacing.xl,
  },
  popularHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    color: Colors.foreground,
    fontSize: FontSize.md,
    fontWeight: 'bold',
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    color: Colors.foregroundMuted,
    fontSize: FontSize.xs,
  },
  popularScrollContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  popularAnimeCard: {
    width: 120,
  },
  popularAnimeImage: {
    width: 120,
    height: 180,
    borderRadius: Radius.md,
    marginBottom: Spacing.xs,
  },
  popularAnimeTitle: {
    color: Colors.foreground,
    fontSize: FontSize.xs,
    fontWeight: '500',
    marginTop: 4,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 60, // Increased top padding
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  activeSearchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    height: 40,
    gap: Spacing.xs,
  },
  activeInput: {
    flex: 1,
    color: Colors.foreground,
    fontSize: FontSize.sm,
    height: '100%',
  },
  cancelBtn: {},
  cancelText: {
    color: Colors.foreground,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  searchScroll: {
    flex: 1,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  clearText: {
    color: Colors.foregroundMuted,
    fontSize: FontSize.xs,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  recentItemRow: {
    flex: 1,
  },
  recentItemText: {
    color: Colors.foreground,
    fontSize: FontSize.sm,
  },
  popularSearchesWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  popularSearchPill: {
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  popularSearchText: {
    color: Colors.foregroundMuted,
    fontSize: FontSize.xs,
  },
  grid: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
  },
  filteredGridContainer: {
    marginBottom: Spacing.xl,
  },
  row: {
    gap: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  card: {
    flex: 1,
    maxWidth: '31%',
  },
  cardImage: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    marginBottom: Spacing.xs,
  },
  cardTitle: {
    color: Colors.foreground,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  empty: {
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: Colors.foregroundMuted,
    fontSize: FontSize.md,
    marginTop: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.backgroundAlt,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: {
    color: Colors.foreground,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  modalScroll: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  modalOptionText: {
    color: Colors.foreground,
    fontSize: FontSize.md,
  },
  modalOptionTextActive: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
});
