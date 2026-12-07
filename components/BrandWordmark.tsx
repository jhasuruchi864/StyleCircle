import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '@/constants/theme';

interface BrandWordmarkProps {
  compact?: boolean;
}

/**
 * Editorial STYLECIRCLE wordmark paired with the brand tagline.
 */
export function BrandWordmark({ compact = false }: BrandWordmarkProps) {
  return (
    <View style={styles.container} accessibilityRole="header">
      <View style={styles.wordmarkRow}>
        <View style={styles.hairline} />
        <Text
          style={[styles.wordmark, compact && styles.wordmarkCompact]}
          allowFontScaling={false}
        >
          STYLECIRCLE
        </Text>
        <View style={styles.hairline} />
      </View>
      <Text style={[styles.tagline, compact && styles.taglineCompact]}>
        Discover Your Style. Share Your World.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  hairline: {
    width: 20,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.champagne,
    opacity: 0.7,
  },
  wordmark: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: 5.5,
    color: Colors.deepCharcoal,
    textAlign: 'center',
  },
  wordmarkCompact: {
    fontSize: 19,
    letterSpacing: 4.5,
  },
  tagline: {
    marginTop: 6,
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    letterSpacing: 1.4,
    color: Colors.champagne,
    textAlign: 'center',
  },
  taglineCompact: {
    marginTop: 4,
    fontSize: 11,
    letterSpacing: 1.1,
  },
});

