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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { PrimaryButton } from '@/components/PrimaryButton';
import { BadgePill } from '@/components/ui/BadgePill';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import {
  getSlotForCategory,
  useStyleCircleStore,
} from '@/context/StyleCircleStoreContext';
import {
  CLOTHING_COLORS,
  OCCASIONS,
  SEASONS,
  WARDROBE_CATEGORIES,
} from '@/packages/shared/src/theme/tokens';
import type {
  OutfitCombination,
  OutfitSlot,
  WardrobeItem,
} from '@/packages/shared/src/types/wardrobe';

const STYLES_LIST = ['Minimalist', 'Streetwear', 'Editorial', 'Festive', 'Casual'];

export default function AiStudioScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ itemId?: string }>();
  const {
    wardrobeItems,
    savedOutfits,
    buildLocalOutfitPreviews,
    saveOutfit,
    removeOutfit,
  } = useStyleCircleStore();

  const [itemSearch, setItemSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    params.itemId ?? wardrobeItems[0]?.id ?? null,
  );
  const [occasion, setOccasion] = useState<string>('Casual');
  const [season, setSeason] = useState<string>('All Season');
  const [preferredStyle, setPreferredStyle] = useState<string>('Minimalist');
  const [colorPref, setColorPref] = useState<string>('Any');

  const [generatedOutfits, setGeneratedOutfits] = useState<OutfitCombination[]>(
    [],
  );
  const [replaceTarget, setReplaceTarget] = useState<{
    outfitId: string;
    slot: OutfitSlot;
  } | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const isDesktop = width >= 900;

  const filteredWardrobe = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return wardrobeItems.filter((w) => {
      if (catFilter !== 'All' && w.category !== catFilter) return false;
      if (q && !`${w.name} ${w.color} ${w.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [wardrobeItems, itemSearch, catFilter]);

  const startingItem =
    wardrobeItems.find((w) => w.id === selectedItemId) ?? wardrobeItems[0];

  const handleStartStyling = () => {
    if (!startingItem) return;
    const combos = buildLocalOutfitPreviews(startingItem, {
      occasion,
      season,
      preferredStyle,
      colorPreference: colorPref,
    });
    setGeneratedOutfits(combos);
    setCompareIds([]);
  };

  const handleSwapSlot = (replacement: WardrobeItem) => {
    if (!replaceTarget) return;
    setGeneratedOutfits((prev) =>
      prev.map((outfit) => {
        if (outfit.id !== replaceTarget.outfitId) return outfit;
        return {
          ...outfit,
          items: outfit.items.map((entry) =>
            entry.slot === replaceTarget.slot
              ? { ...entry, item: replacement }
              : entry,
          ),
        };
      }),
    );
    setReplaceTarget(null);
  };

  const toggleCompare = (outfitId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(outfitId)) {
        return prev.filter((id) => id !== outfitId);
      }
      if (prev.length >= 2) {
        return [prev[1], outfitId];
      }
      return [...prev, outfitId];
    });
  };

  const comparedOutfits = compareIds
    .map((id) => generatedOutfits.find((o) => o.id === id))
    .filter((o): o is OutfitCombination => Boolean(o));

  const replacementCandidates = replaceTarget
    ? wardrobeItems.filter(
        (w) => getSlotForCategory(w.category) === replaceTarget.slot,
      )
    : [];

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="AI SMART MIX & MATCH STUDIO"
      title="Outfit Styling Studio"
      subtitle="Build complete combinations using your actual uploaded clothing photos."
    >
      {/* Honest AI Backend Notice */}
      <View style={styles.noticeCard}>
        <BadgePill
          label="Local Preview Mode · AI Backend Not Connected"
          tone="champagne"
        />
        <Text style={styles.noticeText}>
          Combinations below pair your real uploaded wardrobe items locally so
          you can swap pieces, compare outfits, and save looks. Live PyTorch /
          Scikit-learn compatibility ranking will run once the AI service is
          connected.
        </Text>
      </View>

      {/* Virtual Dress Try-On Model */}
      <View style={styles.tryOnCard}>
        <View style={styles.tryOnHeader}>
          <View style={styles.tryOnHeaderText}>
            <Text style={styles.sectionTitle}>Virtual Dress Try-On Model</Text>
            <Text style={styles.noticeText}>
              Default 3D Style Avatar ready for outfit layering & lookbook previews.
            </Text>
          </View>
          <BadgePill label="Avatar Ready" tone="champagne" />
        </View>
        <View style={styles.tryOnBody}>
          <Image
            source={require('@/assets/images/tryon-avatar.jpg')}
            style={styles.tryOnAvatarImg}
            resizeMode="contain"
          />
          {startingItem ? (
            <View style={styles.tryOnGarmentBox}>
              <Text style={styles.tryOnGarmentLabel}>Selected Piece</Text>
              <Image
                source={{ uri: startingItem.imageUris[0] }}
                style={styles.tryOnGarmentImg}
                resizeMode="cover"
              />
              <Text style={styles.tryOnGarmentName} numberOfLines={1}>
                {startingItem.name}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {wardrobeItems.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Your Wardrobe Is Empty</Text>
          <Text style={styles.emptyBody}>
            Upload at least 2–3 real clothing photos (e.g. a top/shirt, jeans or
            trousers, and shoes) so AI Studio can arrange your actual garments
            together.
          </Text>
          <Pressable
            onPress={() => router.push('/wardrobe/add' as never)}
            style={styles.emptyBtn}
          >
            <Text style={styles.emptyBtnText}>Upload Wardrobe Items</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* Step 1: Select Starting Item */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>
              1. Select a Starting Wardrobe Item
            </Text>
            <TextInput
              value={itemSearch}
              onChangeText={setItemSearch}
              placeholder="Search your uploaded clothes..."
              placeholderTextColor={Colors.charcoalSubtle}
              style={styles.searchInput}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {['All', ...WARDROBE_CATEGORIES].map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setCatFilter(cat)}
                  style={[
                    styles.chip,
                    catFilter === cat && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      catFilter === cat && styles.chipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.wardrobePickRow}
            >
              {filteredWardrobe.map((item) => {
                const selected = startingItem?.id === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedItemId(item.id)}
                    style={[
                      styles.pickCard,
                      selected && styles.pickCardActive,
                    ]}
                  >
                    <Image
                      source={{ uri: item.imageUris[0] }}
                      style={styles.pickImg}
                      resizeMode="cover"
                    />
                    <View style={styles.pickMeta}>
                      <Text style={styles.pickName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.pickCat}>
                        {item.category} · {item.color}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Step 2: Style Preferences */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>2. Style Preferences</Text>
            <Text style={styles.prefLabel}>OCCASION</Text>
            <View style={styles.chipWrap}>
              {OCCASIONS.map((o) => (
                <Pressable
                  key={o}
                  onPress={() => setOccasion(o)}
                  style={[styles.chip, occasion === o && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      occasion === o && styles.chipTextActive,
                    ]}
                  >
                    {o}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.prefLabel}>SEASON & STYLE</Text>
            <View style={styles.chipWrap}>
              {SEASONS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setSeason(s)}
                  style={[styles.chip, season === s && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      season === s && styles.chipTextActive,
                    ]}
                  >
                    {s}
                  </Text>
                </Pressable>
              ))}
              {STYLES_LIST.map((st) => (
                <Pressable
                  key={st}
                  onPress={() => setPreferredStyle(st)}
                  style={[
                    styles.chip,
                    preferredStyle === st && styles.chipBlushActive,
                  ]}
                >
                  <Text style={styles.chipText}>{st}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.prefLabel}>COLOUR PREFERENCE</Text>
            <View style={styles.chipWrap}>
              {['Any', ...CLOTHING_COLORS.slice(0, 7)].map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColorPref(c)}
                  style={[styles.chip, colorPref === c && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      colorPref === c && styles.chipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            <PrimaryButton
              label="Generate Wardrobe Combinations"
              onPress={handleStartStyling}
              style={{ marginTop: Spacing.sm }}
            />
          </View>

          {/* Outfit Results */}
          {generatedOutfits.length > 0 ? (
            <View style={{ gap: Spacing.lg }}>
              <Text style={styles.resultsHeading}>
                Outfit Combinations ({generatedOutfits.length})
              </Text>
              {generatedOutfits.map((outfit) => {
                const isSaved = savedOutfits.some((s) => s.id === outfit.id);
                const isCompared = compareIds.includes(outfit.id);

                return (
                  <View key={outfit.id} style={styles.outfitCard}>
                    <View style={styles.outfitHeader}>
                      <View>
                        <Text style={styles.outfitTitle}>{outfit.title}</Text>
                        <Text style={styles.outfitSub}>
                          {outfit.occasion} · {outfit.season} · {outfit.style}
                        </Text>
                      </View>
                      <BadgePill label="Local Preview" tone="blush" />
                    </View>

                    {/* Original Uploaded Clothing Photos Together */}
                    <View style={styles.slotsGrid}>
                      {outfit.items.map(({ slot, item }) => (
                        <View key={`${outfit.id}-${slot}-${item.id}`} style={styles.slotCard}>
                          <Image
                            source={{ uri: item.imageUris[0] }}
                            style={styles.slotImg}
                            resizeMode="cover"
                          />
                          <View style={styles.slotBody}>
                            <Text style={styles.slotTag}>{slot}</Text>
                            <Text style={styles.slotName} numberOfLines={1}>
                              {item.name}
                            </Text>
                            <Pressable
                              onPress={() =>
                                setReplaceTarget({ outfitId: outfit.id, slot })
                              }
                              style={styles.replaceBtn}
                            >
                              <Text style={styles.replaceBtnText}>
                                Replace Item
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      ))}
                    </View>

                    <Text style={styles.explanation}>
                      {outfit.compatibilityExplanation}
                    </Text>

                    <View style={styles.outfitActions}>
                      <Pressable
                        onPress={() => saveOutfit(outfit)}
                        style={[
                          styles.actionPill,
                          isSaved && styles.actionPillDark,
                        ]}
                      >
                        <Text
                          style={[
                            styles.actionPillText,
                            isSaved && styles.actionPillTextLight,
                          ]}
                        >
                          {isSaved ? 'Saved Outfit ✓' : 'Save Outfit'}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => toggleCompare(outfit.id)}
                        style={[
                          styles.actionPill,
                          isCompared && styles.actionPillDark,
                        ]}
                      >
                        <Text
                          style={[
                            styles.actionPillText,
                            isCompared && styles.actionPillTextLight,
                          ]}
                        >
                          {isCompared ? 'Selected for Compare' : 'Compare'}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => {
                          if (!isSaved) saveOutfit(outfit);
                          router.push(`/outfits/${outfit.id}` as never);
                        }}
                        style={styles.actionPill}
                      >
                        <Text style={styles.actionPillText}>View Details</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Two-Outfit Comparison */}
          {comparedOutfits.length === 2 ? (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Side-by-Side Comparison</Text>
              <View
                style={[
                  styles.compareGrid,
                  isDesktop && styles.compareGridRow,
                ]}
              >
                {comparedOutfits.map((co) => (
                  <View key={co.id} style={styles.compareCol}>
                    <Text style={styles.compareTitle}>{co.title}</Text>
                    <Text style={styles.outfitSub}>
                      {co.items.length} wardrobe pieces · {co.occasion}
                    </Text>
                    <View style={styles.compareThumbs}>
                      {co.items.map((x) => (
                        <Image
                          key={x.item.id}
                          source={{ uri: x.item.imageUris[0] }}
                          style={styles.compareThumb}
                        />
                      ))}
                    </View>
                    <Text style={styles.explanation}>
                      {co.compatibilityExplanation}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Saved Outfits */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>
              Saved Outfits ({savedOutfits.length})
            </Text>
            {savedOutfits.length === 0 ? (
              <Text style={styles.outfitSub}>
                Save any generated outfit combination above to view it here.
              </Text>
            ) : (
              <View style={{ gap: Spacing.md }}>
                {savedOutfits.map((saved) => (
                  <View key={saved.id} style={styles.savedRow}>
                    <Pressable
                      onPress={() => router.push(`/outfits/${saved.id}` as never)}
                      style={{ flex: 1 }}
                    >
                      <Text style={styles.slotName}>{saved.title}</Text>
                      <Text style={styles.outfitSub}>
                        {saved.items.map((x) => x.item.name).join(' + ')}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => removeOutfit(saved.id)}
                      style={styles.removeSavedBtn}
                    >
                      <Text style={styles.removeSavedText}>Remove</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        </>
      )}

      {/* Replace Item Drawer Modal */}
      <Modal
        visible={Boolean(replaceTarget)}
        transparent
        animationType="slide"
        onRequestClose={() => setReplaceTarget(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Replace {replaceTarget?.slot}
              </Text>
              <Pressable onPress={() => setReplaceTarget(null)}>
                <Text style={styles.modalClose}>Close</Text>
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 340 }}>
              {replacementCandidates.length === 0 ? (
                <Text style={styles.outfitSub}>
                  No other uploaded items match the "{replaceTarget?.slot}"
                  category. Upload more items in Digital Wardrobe.
                </Text>
              ) : (
                <View style={{ gap: Spacing.sm }}>
                  {replacementCandidates.map((cand) => (
                    <Pressable
                      key={cand.id}
                      onPress={() => handleSwapSlot(cand)}
                      style={styles.candRow}
                    >
                      <Image
                        source={{ uri: cand.imageUris[0] }}
                        style={styles.candImg}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.slotName}>{cand.name}</Text>
                        <Text style={styles.outfitSub}>
                          {cand.category} · {cand.color} · {cand.pattern}
                        </Text>
                      </View>
                      <Text style={styles.selectLabel}>Use</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  noticeCard: {
    backgroundColor: Colors.softBlush,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  noticeText: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.deepCharcoal,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 23,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  emptyBody: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
  },
  emptyBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  sectionCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.soft,
  },
  sectionTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 21,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  searchInput: {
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
  chipRow: {
    gap: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  chipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  chipBlushActive: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.champagne,
  },
  chipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  chipTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  wardrobePickRow: {
    gap: Spacing.md,
  },
  pickCard: {
    width: 145,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    overflow: 'hidden',
  },
  pickCardActive: {
    borderColor: Colors.deepCharcoal,
    backgroundColor: Colors.softBlush,
  },
  pickImg: {
    width: '100%',
    height: 120,
  },
  pickMeta: {
    padding: Spacing.sm,
  },
  pickName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  pickCat: {
    fontFamily: Typography.sansFamily,
    fontSize: 11,
    color: Colors.charcoalMuted,
  },
  prefLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  resultsHeading: {
    fontFamily: Typography.serifFamily,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  outfitCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.card,
  },
  outfitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  outfitTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 21,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  outfitSub: {
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    color: Colors.charcoalMuted,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  slotCard: {
    width: 150,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    overflow: 'hidden',
  },
  slotImg: {
    width: '100%',
    height: 120,
  },
  slotBody: {
    padding: Spacing.sm,
    gap: 4,
  },
  slotTag: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.champagne,
    textTransform: 'uppercase',
  },
  slotName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  replaceBtn: {
    marginTop: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    paddingVertical: 5,
    alignItems: 'center',
  },
  replaceBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  explanation: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.charcoalMuted,
  },
  outfitActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  actionPill: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 8,
  },
  actionPillDark: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  actionPillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  actionPillTextLight: {
    color: Colors.warmIvory,
  },
  compareGrid: {
    gap: Spacing.md,
  },
  compareGridRow: {
    flexDirection: 'row',
  },
  compareCol: {
    flex: 1,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  compareTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  compareThumbs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  compareThumb: {
    width: 64,
    height: 64,
    borderRadius: Radii.sm,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.blushBorder,
    paddingBottom: Spacing.sm,
  },
  removeSavedBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.errorSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  removeSavedText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(57, 45, 48, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 560,
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    textTransform: 'capitalize',
  },
  modalClose: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.champagne,
  },
  candRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    padding: Spacing.sm,
  },
  candImg: {
    width: 56,
    height: 56,
    borderRadius: Radii.sm,
  },
  selectLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.champagne,
    paddingHorizontal: Spacing.sm,
  },
  tryOnCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  tryOnHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tryOnHeaderText: {
    flex: 1,
  },
  tryOnBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.warmIvory,
    borderRadius: Radii.lg,
    padding: Spacing.sm,
  },
  tryOnAvatarImg: {
    width: 140,
    height: 190,
    borderRadius: Radii.md,
    backgroundColor: Colors.white,
  },
  tryOnGarmentBox: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  tryOnGarmentLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.charcoalMuted,
  },
  tryOnGarmentImg: {
    width: 96,
    height: 96,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
  },
  tryOnGarmentName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
});
