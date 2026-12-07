import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

interface EditorialHeroCardProps {
  height: number;
  width: number;
}

/**
 * Large fashion editorial hero frame featuring real-wardrobe AI positioning
 * without visual clutter or heavy gradients.
 */
export function EditorialHeroCard({ height, width }: EditorialHeroCardProps) {
  return (
    <View style={[styles.outerWrap, { width, height }]}>
      <View style={styles.blushBackplate} />
      <View style={styles.card}>
        <Image
          source={require('@/assets/images/editorial-hero.png')}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel="STYLECIRCLE fashion editorial lookbook portrait"
        />
        <View style={styles.editorialPill}>
          <View style={styles.pillDot} />
          <Text style={styles.pillText}>REAL WARDROBE · AI STYLED</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    alignSelf: 'center',
    position: 'relative',
  },
  blushBackplate: {
    position: 'absolute',
    top: 8,
    left: 10,
    right: -6,
    bottom: -6,
    borderRadius: Radii.xl,
    backgroundColor: Colors.softBlush,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
  },
  card: {
    flex: 1,
    borderRadius: Radii.xl,
    backgroundColor: Colors.softBlush,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    ...Shadows.card,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  editorialPill: {
    position: 'absolute',
    left: Spacing.md,
    bottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(248, 241, 237, 0.92)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    ...Shadows.soft,
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.dustyRose,
  },
  pillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: Colors.deepCharcoal,
  },
});

