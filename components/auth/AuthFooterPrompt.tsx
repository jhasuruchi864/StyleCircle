import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Colors, Spacing, Typography } from '@/constants/theme';

interface AuthFooterPromptProps {
  prompt: string;
  actionLabel: string;
  onPress: () => void;
}

/**
 * Shared editorial footer link prompt (e.g., Sign Up / Login navigation).
 */
export function AuthFooterPrompt({
  prompt,
  actionLabel,
  onPress,
}: AuthFooterPromptProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={`${prompt} ${actionLabel}`}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
    >
      <Text style={styles.promptText}>
        {prompt}{' '}
        <Text style={styles.actionText}>{actionLabel}</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.65,
  },
  promptText: {
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  actionText: {
    fontFamily: Typography.sansMediumFamily,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    textDecorationLine: 'underline',
  },
});
