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
import { GoogleMark } from '@/components/auth/AuthIcons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

interface SocialAuthButtonProps {
  label?: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Refined secondary button for Google authentication preview / integration.
 */
export function SocialAuthButton({
  label = 'Continue with Google',
  onPress,
  loading = false,
  disabled = false,
  style,
}: SocialAuthButtonProps) {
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
        onPressIn={() => animateScale(0.98)}
        onPressOut={() => animateScale(1)}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isBlocked, busy: loading }}
        android_ripple={
          isBlocked
            ? undefined
            : { color: 'rgba(221, 185, 180, 0.25)', borderless: false }
        }
        style={({ pressed }) => [
          styles.button,
          isBlocked && styles.buttonDisabled,
          pressed && !isBlocked && styles.buttonPressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={Colors.deepCharcoal} />
        ) : (
          <View style={styles.contentRow}>
            <GoogleMark />
            <Text style={styles.label}>{label}</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: Radii.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonPressed: {
    backgroundColor: Colors.warmIvory,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  label: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: 0.3,
    color: Colors.deepCharcoal,
  },
});
