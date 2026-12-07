import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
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

export default function OutfitDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { savedOutfits, removeOutfit } = useStyleCircleStore();

  const outfit = savedOutfits.find((o) => o.id === params.id);

  if (!outfit) {
    return (
      <ResponsiveAppShell
        showBack
        eyebrow="OUTFIT DETAILS"
        title="Outfit Not Found"
        subtitle="Save an outfit combination in AI Studio to inspect its breakdown here."
      >
        <Pressable
          onPress={() => router.replace('/ai-studio')}
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>Open AI Studio</Text>
        </Pressable>
      </ResponsiveAppShell>
    );
  }

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="SAVED OUTFIT"
      title={outfit.title}
      subtitle={`${outfit.occasion} · ${outfit.season} · ${outfit.style}`}
    >
      <View style={styles.card}>
        <BadgePill label="Real Wardrobe Composition" tone="success" />
        <Text style={styles.explanation}>
          {outfit.compatibilityExplanation}
        </Text>

        <View style={styles.itemsGrid}>
          {outfit.items.map(({ slot, item }) => (
            <Pressable
              key={`${slot}-${item.id}`}
              onPress={() => router.push(`/wardrobe/${item.id}` as never)}
              style={styles.itemCard}
            >
              <Image
                source={{ uri: item.imageUris[0] }}
                style={styles.itemImg}
                resizeMode="cover"
              />
              <View style={styles.itemBody}>
                <Text style={styles.slotLabel}>{slot}</Text>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.category} · {item.color} · {item.pattern}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => {
            removeOutfit(outfit.id);
            router.replace('/ai-studio');
          }}
          style={styles.removeBtn}
        >
          <Text style={styles.removeText}>Remove Saved Outfit</Text>
        </Pressable>
      </View>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
  },
  backBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    gap: Spacing.lg,
    ...Shadows.card,
  },
  explanation: {
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.charcoalMuted,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  itemCard: {
    width: 185,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    overflow: 'hidden',
  },
  itemImg: {
    width: '100%',
    height: 165,
  },
  itemBody: {
    padding: Spacing.md,
    gap: 3,
  },
  slotLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.champagne,
    textTransform: 'uppercase',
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
  removeBtn: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    backgroundColor: Colors.errorSurface,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  removeText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.error,
  },
});
