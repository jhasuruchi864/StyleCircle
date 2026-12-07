import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  loading?: boolean;
  disabled?: boolean;
}

/**
 * Primary Deep Charcoal pill CTA with refined spring press feedback.
 */
export function PrimaryButton({
  label,
  onPress,
  style,
  accessibilityHint,
  loading = false,
  disabled = false,
}: PrimaryButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const isBlocked = disabled || loading;

  const animateScale = (toValue: number) => {
    if (isBlocked) {
      return;
    }
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 32,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        disabled={isBlocked}
        onPressIn={() => animateScale(0.975)}
        onPressOut={() => animateScale(1)}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: isBlocked, busy: loading }}
        android_ripple={
          isBlocked
            ? undefined
            : { color: 'rgba(248, 241, 237, 0.14)', borderless: false }
        }
        style={({ pressed }) => [
          styles.button,
          isBlocked && styles.buttonDisabled,
          pressed && !isBlocked && styles.buttonPressed,
        ]}
      >
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={Colors.warmIvory} />
            <Text style={styles.label}>{label}</Text>
          </View>
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.deepCharcoal,
    borderRadius: Radii.pill,
    minHeight: 54,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.button,
  },
  buttonDisabled: {
    opacity: 0.72,
  },
  buttonPressed: {
    opacity: 0.94,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  label: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 15.5,
    fontWeight: '600',
    letterSpacing: 1.1,
    color: Colors.warmIvory,
  },
});

