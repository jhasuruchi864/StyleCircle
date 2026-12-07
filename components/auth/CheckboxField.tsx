import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckmarkIcon } from '@/components/auth/AuthIcons';
import { Colors, Spacing, Typography } from '@/constants/theme';

interface CheckboxFieldProps {
  checked: boolean;
  onToggle: () => void;
  error?: string;
  onPressTerms?: () => void;
}

/**
 * Editorial Terms & Conditions checkbox with inline validation error support.
 */
export function CheckboxField({
  checked,
  onToggle,
  error,
  onPressTerms,
}: CheckboxFieldProps) {
  const hasError = Boolean(error);

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={onToggle}
        hitSlop={8}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel="Accept Terms and Conditions"
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <View
          style={[
            styles.box,
            checked && styles.boxChecked,
            hasError && !checked && styles.boxError,
          ]}
        >
          {checked ? <CheckmarkIcon color={Colors.warmIvory} /> : null}
        </View>

        <Text style={styles.text}>
          I agree to the{' '}
          <Text
            style={styles.linkText}
            onPress={(event) => {
              if (onPressTerms) {
                event.stopPropagation();
                onPressTerms();
              } else {
                onToggle();
              }
            }}
          >
            Terms & Conditions
          </Text>{' '}
          and <Text style={styles.linkText}>Privacy Policy</Text>.
        </Text>
      </Pressable>

      {hasError ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  rowPressed: {
    opacity: 0.8,
  },
  box: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.champagne,
    backgroundColor: Colors.inputSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  boxError: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorSurface,
  },
  text: {
    flex: 1,
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  linkText: {
    fontFamily: Typography.sansMediumFamily,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    textDecorationLine: 'underline',
  },
  errorText: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    lineHeight: 17,
    color: Colors.error,
  },
});
