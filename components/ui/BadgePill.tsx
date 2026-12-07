import React from 'react';
import { StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type PillTone = 'champagne' | 'blush' | 'charcoal' | 'ivory' | 'success';

interface BadgePillProps {
  label: string;
  tone?: PillTone;
  style?: StyleProp<ViewStyle>;
}

export function BadgePill({
  label,
  tone = 'ivory',
  style,
}: BadgePillProps) {
  return (
    <View
      style={[
        styles.pill,
        tone === 'champagne' && styles.champagne,
        tone === 'blush' && styles.blush,
        tone === 'charcoal' && styles.charcoal,
        tone === 'success' && styles.success,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          tone === 'charcoal' && styles.textLight,
          tone === 'success' && styles.textSuccess,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  champagne: {
    backgroundColor: Colors.champagneTint,
    borderColor: Colors.champagneBorder,
  },
  blush: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.blushBorder,
  },
  charcoal: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  success: {
    backgroundColor: Colors.successSurface,
    borderColor: Colors.successBorder,
  },
  text: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.9,
    color: Colors.deepCharcoal,
    textTransform: 'uppercase',
  },
  textLight: {
    color: Colors.warmIvory,
  },
  textSuccess: {
    color: Colors.success,
  },
});
