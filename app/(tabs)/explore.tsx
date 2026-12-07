import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { BadgePill } from '@/components/ui/BadgePill';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import {
  CLOTHING_COLORS,
  OCCASIONS,
  SEASONS,
} from '@/packages/shared/src/theme/tokens';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

const EXPLORE_CATEGORIES = [
  'All',
  'Casual',
  'Streetwear',
  'Ethnic',
  'Formal',
  'Party',
  'Minimal',
  'Seasonal',
  'Under ₹999',
  'College Essential',
  'Thrifted',
];

const SUGGESTED_QUERIES = [
  'Ivory tailoring',
  'Dusty rose saree',
  'Streetwear denim',
  'Evening silk',
];

export default function ExploreScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const {
    posts,
    collections,
    recentSearches,
    addSearchQuery,
    clearSearchHistory,
    toggleSavePost,
  } = useStyleCircleStore();

  const [query, setQuery] = useState('');
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [colorFilter, setColorFilter] = useState('All');
  const [occasionFilter, setOccasionFilter] = useState('All');
  const [seasonFilter, setSeasonFilter] = useState('All');
  const [styleFilter, setStyleFilter] = useState('All');

  const numColumns = width >= 1024 ? 3 : 2;

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== 'All') {
        const matchCat =
          post.category.toLowerCase() === selectedCategory.toLowerCase() ||
          post.occasion.toLowerCase() === selectedCategory.toLowerCase() ||
          (selectedCategory === 'Seasonal' && post.season !== 'All Season') ||
          (selectedCategory === 'Under ₹999' && post.occasion === 'Casual') ||
          (selectedCategory === 'College Essential' &&
            (post.category === 'Streetwear' || post.category === 'Minimal')) ||
          (selectedCategory === 'Thrifted' && post.category === 'Streetwear');
        if (!matchCat) return false;
      }
      if (
        colorFilter !== 'All' &&
        post.dominantColor.toLowerCase() !== colorFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        occasionFilter !== 'All' &&
        post.occasion.toLowerCase() !== occasionFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        seasonFilter !== 'All' &&
        post.season.toLowerCase() !== seasonFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        styleFilter !== 'All' &&
        !post.style.toLowerCase().includes(styleFilter.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          post.caption,
          post.creator.username,
          post.creator.fullName,
          post.category,
          post.occasion,
          post.dominantColor,
          ...post.hashtags,
          ...post.outfitTags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    posts,
    query,
    selectedCategory,
    colorFilter,
    occasionFilter,
    seasonFilter,
    styleFilter,
  ]);

  // Split into balanced masonry columns
  const masonryColumns = useMemo(() => {
    const cols: (typeof filteredPosts)[] = Array.from(
      { length: numColumns },
      () => [],
    );
    filteredPosts.forEach((post, idx) => {
      cols[idx % numColumns].push(post);
    });
    return cols;
  }, [filteredPosts, numColumns]);

  const activeFiltersCount = [
    colorFilter,
    occasionFilter,
    seasonFilter,
    styleFilter,
  ].filter((v) => v !== 'All').length;

  const handleRunSearch = (text: string) => {
    setQuery(text);
    if (text.trim()) {
      addSearchQuery(text.trim());
    }
    setSearchOverlayOpen(false);
  };

  return (
    <ResponsiveAppShell
      eyebrow="DISCOVERY MASONRY"
      title="Explore Fashion"
      subtitle="Curated street style, seasonal palettes, creator boards, and outfit formulas."
      headerActions={
        <Pressable
          onPress={() => setFilterDrawerOpen(true)}
          style={styles.filterBtn}
        >
          <Text style={styles.filterBtnText}>
            Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
          </Text>
        </Pressable>
      }
    >
      {/* Search Field + Search Overlay */}
      <View style={styles.searchCard}>
        <View style={styles.searchRow}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onFocus={() => setSearchOverlayOpen(true)}
            onSubmitEditing={() => handleRunSearch(query)}
            placeholder="Search outfits, colours, occasions, or creators..."
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.searchInput}
          />
          {query ? (
            <Pressable
              onPress={() => setQuery('')}
              style={styles.clearInlineBtn}
            >
              <Text style={styles.clearInlineText}>Clear</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => {
              addSearchQuery(query);
              router.push({
                pathname: '/search' as never,
                params: { q: query },
              } as never);
            }}
            style={styles.searchActionBtn}
          >
            <Text style={styles.searchActionText}>Full Search</Text>
          </Pressable>
        </View>

        {searchOverlayOpen ? (
          <View style={styles.searchOverlay}>
            <View style={styles.overlayHeader}>
              <Text style={styles.overlayLabel}>RECENT SEARCHES</Text>
              <View style={styles.overlayHeaderRight}>
                <Pressable onPress={clearSearchHistory}>
                  <Text style={styles.clearHistoryText}>Clear history</Text>
                </Pressable>
                <Pressable onPress={() => setSearchOverlayOpen(false)}>
                  <Text style={styles.closeOverlayText}>Done</Text>
                </Pressable>
              </View>
            </View>
            <View style={styles.chipWrap}>
              {recentSearches.length === 0 ? (
                <Text style={styles.emptySmall}>No recent searches.</Text>
              ) : (
                recentSearches.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => handleRunSearch(item)}
                    style={styles.overlayChip}
                  >
                    <Text style={styles.overlayChipText}>{item}</Text>
                  </Pressable>
                ))
              )}
            </View>

            <Text style={[styles.overlayLabel, { marginTop: Spacing.md }]}>
              TRENDING & SUGGESTED
            </Text>
            <View style={styles.chipWrap}>
              {SUGGESTED_QUERIES.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => handleRunSearch(item)}
                  style={[styles.overlayChip, styles.overlayChipBlush]}
                >
                  <Text style={styles.overlayChipText}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryRow}
      >
        {EXPLORE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[styles.catChip, active && styles.catChipActive]}
            >
              <Text
                style={[styles.catChipText, active && styles.catChipTextActive]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Popular Collections Strip */}
      <View style={styles.collectionsBanner}>
        <View style={styles.collectionsTop}>
          <BadgePill label="Popular Collections" tone="champagne" />
          <Pressable onPress={() => router.push('/saved')}>
            <Text style={styles.linkText}>Manage Collections →</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.collectionsRow}
        >
          {collections.map((board) => (
            <Pressable
              key={board.id}
              onPress={() => router.push('/saved')}
              style={styles.boardCard}
            >
              <Image
                source={resolvePostMediaSource(board.coverMediaKey)}
                style={styles.boardImg}
                resizeMode="cover"
              />
              <View style={styles.boardMeta}>
                <Text style={styles.boardName}>{board.name}</Text>
                <Text style={styles.boardCount}>
                  {board.postIds.length} posts ·{' '}
                  {board.isPrivate ? 'Private' : 'Public'}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Pinterest-Style Masonry Grid */}
      {filteredPosts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No matching inspiration</Text>
          <Text style={styles.emptyBody}>
            No posts match your current search or filters. Clear filters to
            browse all fashion boards.
          </Text>
          <Pressable
            onPress={() => {
              setQuery('');
              setSelectedCategory('All');
              setColorFilter('All');
              setOccasionFilter('All');
              setSeasonFilter('All');
              setStyleFilter('All');
            }}
            style={styles.resetBtn}
          >
            <Text style={styles.resetBtnText}>Reset All Filters</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.masonryGrid}>
          {masonryColumns.map((col, colIdx) => (
            <View key={colIdx} style={styles.masonryCol}>
              {col.map((post, idx) => {
                const imgSource =
                  post.customImageUris && post.customImageUris.length > 0
                    ? { uri: post.customImageUris[0] }
                    : resolvePostMediaSource(post.mediaKeys[0]);
                const cardHeight =
                  post.aspectRatio === 'tall'
                    ? 290
                    : post.aspectRatio === 'square'
                    ? 210
                    : idx % 2 === 0
                    ? 250
                    : 225;

                return (
                  <View key={post.id} style={styles.masonryCard}>
                    <Pressable
                      onPress={() => router.push(`/post/${post.id}` as never)}
                    >
                      <Image
                        source={imgSource}
                        style={[styles.masonryImg, { height: cardHeight }]}
                        resizeMode="cover"
                      />
                    </Pressable>
                    <View style={styles.masonryBody}>
                      <View style={styles.masonryTop}>
                        <Text style={styles.masonryTag}>
                          {post.category} · {post.dominantColor}
                        </Text>
                        <Pressable
                          onPress={() =>
                            toggleSavePost(post.id, collections[0]?.id)
                          }
                          style={[
                            styles.saveMiniBtn,
                            post.isSaved && styles.saveMiniBtnActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.saveMiniText,
                              post.isSaved && styles.saveMiniTextActive,
                            ]}
                          >
                            {post.isSaved ? 'Saved' : 'Save'}
                          </Text>
                        </Pressable>
                      </View>
                      <Text style={styles.masonryCaption} numberOfLines={2}>
                        {post.caption}
                      </Text>
                      <Pressable
                        onPress={() =>
                          router.push(
                            `/profile/${post.creator.username}` as never,
                          )
                        }
                      >
                        <Text style={styles.masonryCreator}>
                          @{post.creator.username}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      )}

      {/* Filter Drawer Modal */}
      <Modal
        visible={filterDrawerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterDrawerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Inspiration</Text>
              <Pressable onPress={() => setFilterDrawerOpen(false)}>
                <Text style={styles.closeModalText}>Done</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.filterGroupLabel}>COLOUR</Text>
              <View style={styles.chipWrap}>
                {['All', ...CLOTHING_COLORS.slice(0, 8)].map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setColorFilter(c)}
                    style={[
                      styles.filterChip,
                      colorFilter === c && styles.filterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        colorFilter === c && styles.filterChipTextActive,
                      ]}
                    >
                      {c}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.filterGroupLabel, { marginTop: Spacing.lg }]}>
                OCCASION
              </Text>
              <View style={styles.chipWrap}>
                {['All', ...OCCASIONS].map((o) => (
                  <Pressable
                    key={o}
                    onPress={() => setOccasionFilter(o)}
                    style={[
                      styles.filterChip,
                      occasionFilter === o && styles.filterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        occasionFilter === o && styles.filterChipTextActive,
                      ]}
                    >
                      {o}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.filterGroupLabel, { marginTop: Spacing.lg }]}>
                SEASON
              </Text>
              <View style={styles.chipWrap}>
                {['All', ...SEASONS].map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => setSeasonFilter(s)}
                    style={[
                      styles.filterChip,
                      seasonFilter === s && styles.filterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        seasonFilter === s && styles.filterChipTextActive,
                      ]}
                    >
                      {s}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                onPress={() => {
                  setColorFilter('All');
                  setOccasionFilter('All');
                  setSeasonFilter('All');
                  setStyleFilter('All');
                }}
                style={styles.clearAllBtn}
              >
                <Text style={styles.clearAllText}>Reset</Text>
              </Pressable>
              <Pressable
                onPress={() => setFilterDrawerOpen(false)}
                style={styles.applyBtn}
              >
                <Text style={styles.applyBtnText}>
                  Show {filteredPosts.length} Result
                  {filteredPosts.length === 1 ? '' : 's'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  filterBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    ...Shadows.soft,
  },
  filterBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  searchCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 44,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.lg,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  clearInlineBtn: {
    paddingHorizontal: Spacing.sm,
  },
  clearInlineText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  searchActionBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 11,
  },
  searchActionText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  searchOverlay: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.blushBorder,
  },
  overlayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs + 2,
  },
  overlayHeaderRight: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  overlayLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  clearHistoryText: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.error,
  },
  closeOverlayText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
    marginTop: Spacing.xs,
  },
  overlayChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  overlayChipBlush: {
    backgroundColor: Colors.softBlush,
  },
  overlayChipText: {
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  emptySmall: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalSubtle,
  },
  categoryRow: {
    gap: Spacing.sm,
  },
  catChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },
  catChipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  catChipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  catChipTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  collectionsBanner: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    ...Shadows.soft,
  },
  collectionsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  linkText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  collectionsRow: {
    gap: Spacing.md,
  },
  boardCard: {
    width: 210,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.sm,
  },
  boardImg: {
    width: 52,
    height: 52,
    borderRadius: Radii.sm,
  },
  boardMeta: {
    flex: 1,
  },
  boardName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  boardCount: {
    fontFamily: Typography.sansFamily,
    fontSize: 11,
    color: Colors.charcoalMuted,
  },
  masonryGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  masonryCol: {
    flex: 1,
    gap: Spacing.md,
  },
  masonryCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  masonryImg: {
    width: '100%',
    backgroundColor: Colors.softBlush,
  },
  masonryBody: {
    padding: Spacing.md,
    gap: 5,
  },
  masonryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  masonryTag: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.champagne,
  },
  saveMiniBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  saveMiniBtnActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  saveMiniText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  saveMiniTextActive: {
    color: Colors.warmIvory,
  },
  masonryCaption: {
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.deepCharcoal,
  },
  masonryCreator: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    color: Colors.charcoalMuted,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  emptyBody: {
    marginTop: 6,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: Spacing.lg,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  resetBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(57, 45, 48, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 580,
    maxHeight: '80%',
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    padding: Spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.blushBorder,
  },
  modalTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  closeModalText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.champagne,
  },
  modalBody: {
    marginVertical: Spacing.md,
  },
  filterGroupLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.3,
    color: Colors.champagne,
  },
  filterChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  filterChipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  filterChipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  filterChipTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.blushBorder,
  },
  clearAllBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
  },
  clearAllText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  applyBtn: {
    flex: 1,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    alignItems: 'center',
    paddingVertical: 12,
  },
  applyBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
});
