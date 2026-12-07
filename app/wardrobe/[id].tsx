import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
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
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import {
  CLOTHING_COLORS,
  CLOTHING_PATTERNS,
  OCCASIONS,
  SEASONS,
  WARDROBE_CATEGORIES,
} from '@/packages/shared/src/theme/tokens';
import type { WardrobeCategory } from '@/packages/shared/src/types/wardrobe';
import { pickImagesFromDevice } from '@/utils/deviceImagePicker';

export default function ClothingDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const {
    wardrobeItems,
    updateWardrobeItem,
    deleteWardrobeItem,
    toggleFavoriteWardrobeItem,
  } = useStyleCircleStore();

  const item = wardrobeItems.find((w) => w.id === params.id);

  const [isEditing, setIsEditing] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState<WardrobeCategory>(
    item?.category ?? 'Tops',
  );
  const [color, setColor] = useState(item?.color ?? 'Ivory');
  const [pattern, setPattern] = useState(item?.pattern ?? 'Solid');
  const [occasion, setOccasion] = useState(item?.occasion ?? 'Casual');
  const [season, setSeason] = useState(item?.season ?? 'All Season');
  const [brand, setBrand] = useState(item?.brand ?? '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [imageUris, setImageUris] = useState<string[]>(item?.imageUris ?? []);

  if (!item) {
    return (
      <ResponsiveAppShell
        showBack
        eyebrow="WARDROBE ITEM"
        title="Item Not Found"
        subtitle="This clothing item may have been deleted."
      >
        <Pressable
          onPress={() => router.replace('/(tabs)/wardrobe')}
          style={styles.backWardrobeBtn}
        >
          <Text style={styles.backWardrobeText}>Return to Wardrobe</Text>
        </Pressable>
      </ResponsiveAppShell>
    );
  }

  const startEdit = () => {
    setName(item.name);
    setCategory(item.category);
    setColor(item.color);
    setPattern(item.pattern);
    setOccasion(item.occasion);
    setSeason(item.season);
    setBrand(item.brand ?? '');
    setNotes(item.notes ?? '');
    setImageUris(item.imageUris);
    setIsEditing(true);
  };

  const handleReplacePhoto = async () => {
    const res = await pickImagesFromDevice({ multiple: false });
    if (res.images[0]) {
      setImageUris([res.images[0].uri]);
    }
  };

  const handleSaveEdit = () => {
    if (!name.trim() || imageUris.length === 0) {
      return;
    }
    updateWardrobeItem(item.id, {
      name: name.trim(),
      category,
      color,
      pattern,
      occasion,
      season,
      brand: brand.trim() || undefined,
      notes: notes.trim() || undefined,
      imageUris,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    setConfirmDeleteOpen(false);
    deleteWardrobeItem(item.id);
    router.replace('/(tabs)/wardrobe');
  };

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="CLOTHING DETAILS"
      title={item.name}
      subtitle={`${item.category}${item.subCategory ? ` · ${item.subCategory}` : ''}`}
      headerActions={
        <View style={styles.headerActions}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/ai-studio',
                params: { itemId: item.id },
              } as never)
            }
            style={styles.aiBtn}
          >
            <Text style={styles.aiBtnText}>Use in AI Studio</Text>
          </Pressable>
          <Pressable
            onPress={isEditing ? () => setIsEditing(false) : startEdit}
            style={styles.editBtn}
          >
            <Text style={styles.editBtnText}>
              {isEditing ? 'Cancel' : 'Edit'}
            </Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.card}>
        <Image
          source={{
            uri: (isEditing ? imageUris : item.imageUris)[activePhotoIndex] ?? item.imageUris[0],
          }}
          style={styles.heroImg}
          resizeMode="cover"
        />

        {item.imageUris.length > 1 && !isEditing ? (
          <View style={styles.thumbRow}>
            {item.imageUris.map((uri, idx) => (
              <Pressable
                key={idx}
                onPress={() => setActivePhotoIndex(idx)}
                style={[
                  styles.thumbBtn,
                  idx === activePhotoIndex && styles.thumbBtnActive,
                ]}
              >
                <Image source={{ uri }} style={styles.thumbImg} />
              </Pressable>
            ))}
          </View>
        ) : null}

        {isEditing ? (
          <View style={styles.editStack}>
            <Pressable
              onPress={handleReplacePhoto}
              style={styles.replacePhotoBtn}
            >
              <Text style={styles.replacePhotoText}>Replace Photo from Device</Text>
            </Pressable>

            <Text style={styles.label}>ITEM NAME</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
            />

            <Text style={styles.label}>CATEGORY</Text>
            <View style={styles.chipWrap}>
              {WARDROBE_CATEGORIES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[styles.chip, category === c && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      category === c && styles.chipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>COLOUR</Text>
            <View style={styles.chipWrap}>
              {CLOTHING_COLORS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  style={[styles.chip, color === c && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      color === c && styles.chipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>PATTERN</Text>
            <View style={styles.chipWrap}>
              {CLOTHING_PATTERNS.map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setPattern(p)}
                  style={[styles.chip, pattern === p && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      pattern === p && styles.chipTextActive,
                    ]}
                  >
                    {p}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>OCCASION & SEASON</Text>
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
            </View>

            <Text style={styles.label}>BRAND</Text>
            <TextInput
              value={brand}
              onChangeText={setBrand}
              style={styles.input}
            />

            <Text style={styles.label}>NOTES</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              style={styles.textArea}
            />

            <PrimaryButton label="Save Changes" onPress={handleSaveEdit} />
          </View>
        ) : (
          <View style={styles.detailsBody}>
            <View style={styles.badgesRow}>
              <BadgePill label="User Uploaded Photo" tone="success" />
              <Pressable onPress={() => toggleFavoriteWardrobeItem(item.id)}>
                <BadgePill
                  label={item.isFavorite ? '♥ Favourite' : '♡ Add Favourite'}
                  tone={item.isFavorite ? 'blush' : 'ivory'}
                />
              </Pressable>
            </View>

            <View style={styles.metaGrid}>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>CATEGORY</Text>
                <Text style={styles.metaValue}>{item.category}</Text>
              </View>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>COLOURS</Text>
                <Text style={styles.metaValue}>
                  {item.color}
                  {item.secondaryColor ? ` / ${item.secondaryColor}` : ''}
                </Text>
              </View>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>PATTERN</Text>
                <Text style={styles.metaValue}>{item.pattern}</Text>
              </View>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>OCCASION</Text>
                <Text style={styles.metaValue}>{item.occasion}</Text>
              </View>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>SEASON</Text>
                <Text style={styles.metaValue}>{item.season}</Text>
              </View>
              <View style={styles.metaBox}>
                <Text style={styles.metaLabel}>ADDED</Text>
                <Text style={styles.metaValue}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>

            {item.brand ? (
              <Text style={styles.notesText}>Brand: {item.brand}</Text>
            ) : null}
            {item.notes ? (
              <Text style={styles.notesText}>Notes: {item.notes}</Text>
            ) : null}

            <View style={styles.bottomActions}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/ai-studio',
                    params: { itemId: item.id },
                  } as never)
                }
                style={styles.studioCta}
              >
                <Text style={styles.studioCtaText}>Style in AI Studio</Text>
              </Pressable>

              <Pressable
                onPress={() => setConfirmDeleteOpen(true)}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteBtnText}>Delete Item</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={confirmDeleteOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmDeleteOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete Clothing Item?</Text>
            <Text style={styles.modalBody}>
              Removing "{item.name}" from your Digital Wardrobe cannot be
              undone.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setConfirmDeleteOpen(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleDelete} style={styles.confirmBtn}>
                <Text style={styles.confirmText}>Confirm Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  backWardrobeBtn: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
  },
  backWardrobeText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  aiBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  aiBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  editBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  editBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.card,
  },
  heroImg: {
    width: '100%',
    height: 360,
    backgroundColor: Colors.warmIvory,
  },
  thumbRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  thumbBtn: {
    width: 60,
    height: 60,
    borderRadius: Radii.sm,
    borderWidth: 1.5,
    borderColor: Colors.blushBorder,
    overflow: 'hidden',
  },
  thumbBtnActive: {
    borderColor: Colors.deepCharcoal,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  detailsBody: {
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metaBox: {
    width: '47%',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
  },
  metaLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.1,
    color: Colors.champagne,
  },
  metaValue: {
    marginTop: 3,
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  notesText: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  bottomActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  studioCta: {
    flex: 1,
    minWidth: 170,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    alignItems: 'center',
    paddingVertical: 13,
  },
  studioCtaText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  deleteBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    backgroundColor: Colors.errorSurface,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 13,
  },
  deleteBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.error,
  },
  editStack: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  replacePhotoBtn: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  replacePhotoText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  label: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  input: {
    height: 46,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  textArea: {
    minHeight: 80,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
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
  chipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  chipTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(57, 45, 48, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    gap: Spacing.md,
    ...Shadows.card,
  },
  modalTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  modalBody: {
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  cancelBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  cancelText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  confirmBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  confirmText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
});
