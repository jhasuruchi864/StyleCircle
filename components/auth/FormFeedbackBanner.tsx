import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckmarkIcon } from '@/components/auth/AuthIcons';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

interface FormFeedbackBannerProps {
  variant: 'success' | 'error';
  title: string;
  message: string;
}

/**
 * Editorial feedback banner for form submission preview, success, and error states.
 */
export function FormFeedbackBanner({
  variant,
  title,
  message,
}: FormFeedbackBannerProps) {
  const isSuccess = variant === 'success';

  return (
    <View
      style={[
        styles.container,
        isSuccess ? styles.successContainer : styles.errorContainer,
      ]}
      accessibilityLiveRegion="polite"
    >
      <View
        style={[
          styles.badge,
          isSuccess ? styles.successBadge : styles.errorBadge,
        ]}
      >
        {isSuccess ? (
          <CheckmarkIcon color={Colors.white} />
        ) : (
          <Text style={styles.exclamation} allowFontScaling={false}>
            !
          </Text>
        )}
      </View>

      <View style={styles.textWrap}>
        <Text
          style={[
            styles.title,
            { color: isSuccess ? Colors.success : Colors.error },
          ]}
        >
          {title}
        </Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.md + 2,
  },
  successContainer: {
    backgroundColor: Colors.successSurface,
    borderColor: Colors.successBorder,
  },
  errorContainer: {
    backgroundColor: Colors.errorSurface,
    borderColor: Colors.errorBorder,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  successBadge: {
    backgroundColor: Colors.success,
  },
  errorBadge: {
    backgroundColor: Colors.error,
  },
  exclamation: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
  },
  message: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.charcoalMuted,
  },
});
