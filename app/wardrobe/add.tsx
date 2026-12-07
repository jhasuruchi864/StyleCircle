import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { PrimaryButton } from '@/components/PrimaryButton';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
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

export default function AddClothingScreen() {
  const router = useRouter();
  const { addWardrobeItem } = useStyleCircleStore();

  const [imageUris, setImageUris] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<WardrobeCategory>('Tops');
  const [subCategory, setSubCategory] = useState('');
  const [color, setColor] = useState<string>('Ivory');
  const [secondaryColor, setSecondaryColor] = useState<string>('None');
  const [pattern, setPattern] = useState<string>('Solid');
  const [occasion, setOccasion] = useState<string>('Casual');
  const [season, setSeason] = useState<string>('All Season');
  const [brand, setBrand] = useState('');
  const [notes, setNotes] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUploadPhotos = async () => {
    setErrorMsg(null);
    const res = await pickImagesFromDevice({ multiple: true });
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    if (res.images.length > 0) {
      setImageUris((prev) => [...prev, ...res.images.map((i) => i.uri)]);
    }
  };

  const handleSave = () => {
    if (imageUris.length === 0) {
      setErrorMsg('Please upload at least one real photo of your clothing item.');
      return;
    }
    if (name.trim().length < 2) {
      setErrorMsg('Please enter a clothing name (e.g., Ivory Linen Shirt).');
      return;
    }

    const created = addWardrobeItem({
      name: name.trim(),
      category,
      subCategory: subCategory.trim() || undefined,
      color,
      secondaryColor: secondaryColor === 'None' ? undefined : secondaryColor,
      pattern,
      occasion,
      season,
      brand: brand.trim() || undefined,
      notes: notes.trim() || undefined,
      imageUris,
      isFavorite,
    });

    router.replace(`/wardrobe/${created.id}` as never);
  };

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="DIGITAL WARDROBE"
      title="Add Clothing Item"
      subtitle="Upload actual photos from your device. STYLECIRCLE keeps your personal items private by default."
    >
      <View style={styles.card}>
        {/* Upload Real Photos */}
        <Text style={styles.label}>1. CLOTHING PHOTOS (FROM YOUR DEVICE)</Text>
        <Pressable onPress={handleUploadPhotos} style={styles.uploadBox}>
          <Text style={styles.uploadTitle}>
            + Upload Real Clothing Photo(s)
          </Text>
          <Text style={styles.uploadSub}>
            Supports JPG, PNG, WEBP up to 10 MB · Multiple angles allowed
          </Text>
        </Pressable>

        {imageUris.length > 0 ? (
          <View style={styles.previewRow}>
            {imageUris.map((uri, idx) => (
              <View key={`${uri.slice(0, 20)}-${idx}`} style={styles.previewCard}>
                <Image source={{ uri }} style={styles.previewImg} />
                <Pressable
                  onPress={() =>
                    setImageUris((prev) => prev.filter((_, i) => i !== idx))
                  }
                  style={styles.removeChip}
                >
                  <Text style={styles.removeChipText}>Remove</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        {/* Name & Subcategory */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>2. CLOTHING NAME</Text>
          <TextInput
            value={name}
            onChangeText={(t) => {
              setName(t);
              setErrorMsg(null);
            }}
            placeholder="e.g. Crisp White Linen Shirt"
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>3. CATEGORY</Text>
          <View style={styles.chipWrap}>
            {WARDROBE_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.chip, category === cat && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    category === cat && styles.chipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>SUBCATEGORY (OPTIONAL)</Text>
          <TextInput
            value={subCategory}
            onChangeText={setSubCategory}
            placeholder="e.g. Button-down, Oversized, High-rise"
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>4. PRIMARY COLOUR</Text>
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
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>SECONDARY COLOUR (OPTIONAL)</Text>
          <View style={styles.chipWrap}>
            {['None', ...CLOTHING_COLORS.slice(0, 8)].map((c) => (
              <Pressable
                key={c}
                onPress={() => setSecondaryColor(c)}
                style={[
                  styles.chip,
                  secondaryColor === c && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    secondaryColor === c && styles.chipTextActive,
                  ]}
                >
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>5. PATTERN</Text>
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
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>6. OCCASION</Text>
          <View style={styles.chipWrap}>
            {OCCASIONS.map((occ) => (
              <Pressable
                key={occ}
                onPress={() => setOccasion(occ)}
                style={[styles.chip, occasion === occ && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    occasion === occ && styles.chipTextActive,
                  ]}
                >
                  {occ}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>7. SEASON</Text>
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
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>BRAND (OPTIONAL)</Text>
          <TextInput
            value={brand}
            onChangeText={setBrand}
            placeholder="e.g. Fabindia, Zara, Local Tailor"
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>NOTES (OPTIONAL)</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Fabric, fit notes, care instructions..."
            placeholderTextColor={Colors.charcoalSubtle}
            multiline
            style={styles.textArea}
          />
        </View>

        <Pressable
          onPress={() => setIsFavorite((v) => !v)}
          style={styles.favToggleRow}
        >
          <Text style={styles.favToggleText}>
            {isFavorite ? '♥ Marked as Favourite Item' : '♡ Mark as Favourite Item'}
          </Text>
        </Pressable>

        {errorMsg ? (
          <FormFeedbackBanner
            variant="error"
            title="Check Item Details"
            message={errorMsg}
          />
        ) : null}

        <PrimaryButton label="Save to My Wardrobe" onPress={handleSave} />
      </View>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    gap: Spacing.lg,
    ...Shadows.card,
  },
  label: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  uploadBox: {
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.champagne,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: 4,
  },
  uploadTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  uploadSub: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  previewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  previewCard: {
    width: 120,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    overflow: 'hidden',
  },
  previewImg: {
    width: '100%',
    height: 120,
  },
  removeChip: {
    backgroundColor: Colors.errorSurface,
    paddingVertical: 5,
    alignItems: 'center',
  },
  removeChipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.error,
  },
  fieldGroup: {
    gap: Spacing.xs + 2,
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
    minHeight: 84,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
    textAlignVertical: 'top',
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  chip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  chipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  chipTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  favToggleRow: {
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.md,
    alignItems: 'center',
  },
  favToggleText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
});
