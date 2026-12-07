import React, { useMemo, useState } from 'react';
import {
  Image,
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
import { WARDROBE_CATEGORIES } from '@/packages/shared/src/theme/tokens';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

type SortOption = 'newest' | 'name' | 'favorites';

export default function WardrobeDashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { wardrobeItems, toggleFavoriteWardrobeItem } = useStyleCircleStore();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const isWide = width >= 900;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of WARDROBE_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const item of wardrobeItems) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [wardrobeItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = wardrobeItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (favoritesOnly && !item.isFavorite) {
        return false;
      }
      if (q) {
        const hay = [
          item.name,
          item.category,
          item.subCategory ?? '',
          item.color,
          item.pattern,
          item.occasion,
          item.season,
          item.brand ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'favorites') {
      return [...list].sort(
        (a, b) => Number(b.isFavorite) - Number(a.isFavorite),
      );
    }
    return list;
  }, [wardrobeItems, query, selectedCategory, favoritesOnly, sortBy]);

  return (
    <ResponsiveAppShell
      eyebrow="PRIVATE CLOSET"
      title={`Digital Wardrobe (${wardrobeItems.length})`}
      subtitle="Upload photos of your own real clothes, organize by category, and style complete outfits."
      headerActions={
        <View style={styles.headerBtnGroup}>
          <Pressable
            onPress={() => router.push('/ai-studio')}
            style={styles.studioBtn}
          >
            <Text style={styles.studioBtnText}>AI Studio</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/wardrobe/add' as never)}
            style={styles.addBtn}
          >
            <Text style={styles.addBtnText}>+ Add Clothing</Text>
          </Pressable>
        </View>
      }
    >
      {/* Controls & Search */}
      <View style={styles.controlsCard}>
        <View style={styles.searchRow}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by garment name, colour, pattern, or brand..."
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.searchInput}
          />
          <Pressable
            onPress={() =>
              setViewMode((m) => (m === 'grid' ? 'list' : 'grid'))
            }
            style={styles.toggleModeBtn}
          >
            <Text style={styles.toggleModeText}>
              {viewMode === 'grid' ? 'List View' : 'Grid View'}
            </Text>
          </Pressable>
        </View>

        {/* Sort + Favourites */}
        <View style={styles.sortRow}>
          <Pressable
            onPress={() => setFavoritesOnly((v) => !v)}
            style={[styles.miniPill, favoritesOnly && styles.miniPillActive]}
          >
            <Text
              style={[
                styles.miniPillText,
                favoritesOnly && styles.miniPillTextActive,
              ]}
            >
              ♥ Favourites
            </Text>
          </Pressable>
          {(['newest', 'name', 'favorites'] as const).map((opt) => (
            <Pressable
              key={opt}
              onPress={() => setSortBy(opt)}
              style={[styles.miniPill, sortBy === opt && styles.miniPillActive]}
            >
              <Text
                style={[
                  styles.miniPillText,
                  sortBy === opt && styles.miniPillTextActive,
                ]}
              >
                Sort: {opt === 'newest' ? 'Newest' : opt === 'name' ? 'A–Z' : 'Top Favourites'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Category Counts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
        >
          <Pressable
            onPress={() => setSelectedCategory('All')}
            style={[
              styles.catChip,
              selectedCategory === 'All' && styles.catChipActive,
            ]}
          >
            <Text
              style={[
                styles.catChipText,
                selectedCategory === 'All' && styles.catChipTextActive,
              ]}
            >
              All ({wardrobeItems.length})
            </Text>
          </Pressable>
          {WARDROBE_CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.catChip,
                selectedCategory === cat && styles.catChipActive,
              ]}
            >
              <Text
                style={[
                  styles.catChipText,
                  selectedCategory === cat && styles.catChipTextActive,
                ]}
              >
                {cat} ({categoryCounts[cat] ?? 0})
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Empty State or Items */}
      {wardrobeItems.length === 0 ? (
        <View style={styles.emptyCard}>
          <Image
            source={resolvePostMediaSource('editorial-hero')}
            style={styles.emptyImg}
            resizeMode="cover"
          />
          <View style={styles.emptyContent}>
            <BadgePill label="Your Real Wardrobe" tone="champagne" />
            <Text style={styles.emptyTitle}>
              Start With Your Real Garments
            </Text>
            <Text style={styles.emptyBody}>
              Upload actual photos of your tops, shirts, jeans, sarees,
              jackets, shoes, and bags from your device. STYLECIRCLE keeps your
              wardrobe private by default and never replaces your clothing with
              generated images.
            </Text>
            <Pressable
              onPress={() => router.push('/wardrobe/add' as never)}
              style={styles.emptyCta}
            >
              <Text style={styles.emptyCtaText}>Add Your First Item</Text>
            </Pressable>
          </View>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.noMatchCard}>
          <Text style={styles.noMatchTitle}>No matching wardrobe items</Text>
          <Text style={styles.noMatchBody}>
            Clear your search or category filter to view all{' '}
            {wardrobeItems.length} uploaded garments.
          </Text>
          <Pressable
            onPress={() => {
              setQuery('');
              setSelectedCategory('All');
              setFavoritesOnly(false);
            }}
            style={styles.clearBtn}
          >
            <Text style={styles.clearBtnText}>Reset Filters</Text>
          </Pressable>
        </View>
      ) : (
        <View
          style={[
            styles.itemsContainer,
            viewMode === 'grid' && styles.itemsGrid,
          ]}
        >
          {filteredItems.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push(`/wardrobe/${item.id}` as never)}
              style={[
                styles.itemCard,
                viewMode === 'grid'
                  ? isWide
                    ? styles.itemCardGridWide
                    : styles.itemCardGridMobile
                  : styles.itemCardList,
              ]}
            >
              <Image
                source={{ uri: item.imageUris[0] }}
                style={
                  viewMode === 'grid' ? styles.itemImgGrid : styles.itemImgList
                }
                resizeMode="cover"
                accessibilityLabel={item.name}
              />
              <View style={styles.itemBody}>
                <View style={styles.itemTopRow}>
                  <Text style={styles.itemCategory}>{item.category}</Text>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleFavoriteWardrobeItem(item.id);
                    }}
                    hitSlop={8}
                  >
                    <Text style={styles.favHeart}>
                      {item.isFavorite ? '♥' : '♡'}
                    </Text>
                  </Pressable>
                </View>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {item.color} · {item.pattern} · {item.occasion}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  headerBtnGroup: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  studioBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.softBlush,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
  },
  studioBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  addBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
  },
  addBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  controlsCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.md + 2,
    gap: Spacing.md,
    ...Shadows.soft,
  },
  searchRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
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
  toggleModeBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  toggleModeText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  sortRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  miniPill: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  miniPillActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  miniPillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  miniPillTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  catRow: {
    gap: Spacing.xs + 2,
  },
  catChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  catChipActive: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.champagne,
  },
  catChipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  catChipTextActive: {
    color: Colors.deepCharcoal,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.card,
  },
  emptyImg: {
    width: '100%',
    height: 220,
  },
  emptyContent: {
    padding: Spacing.xl,
    gap: Spacing.sm + 2,
  },
  emptyTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 25,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  emptyBody: {
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.charcoalMuted,
  },
  emptyCta: {
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 13,
  },
  emptyCtaText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  noMatchCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  noMatchTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  noMatchBody: {
    marginTop: 6,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  clearBtn: {
    marginTop: Spacing.lg,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  clearBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  itemsContainer: {
    gap: Spacing.md,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  itemCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  itemCardGridWide: {
    width: '31.5%',
  },
  itemCardGridMobile: {
    width: '47.5%',
  },
  itemCardList: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImgGrid: {
    width: '100%',
    height: 185,
    backgroundColor: Colors.warmIvory,
  },
  itemImgList: {
    width: 96,
    height: 96,
    backgroundColor: Colors.warmIvory,
  },
  itemBody: {
    flex: 1,
    padding: Spacing.md,
    gap: 4,
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemCategory: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.champagne,
    textTransform: 'uppercase',
  },
  favHeart: {
    fontSize: 16,
    color: Colors.deepCharcoal,
  },
  itemName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  itemMeta: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
});
