import React, { ComponentRef, forwardRef, useState } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { EyeToggleIcon } from '@/components/auth/AuthIcons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

export type AuthTextInputRef = ComponentRef<typeof TextInput>;

export interface AuthTextFieldProps
  extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  helperText?: string;
  prefixText?: string;
  isPassword?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  rightAccessory?: React.ReactNode;
}

/**
 * Reusable luxury form input with rounded surface, focus elevation,
 * optional password visibility toggle, and inline validation feedback.
 */
export const AuthTextField = forwardRef<AuthTextInputRef, AuthTextFieldProps>(
  function AuthTextField(
    {
      label,
      value,
      onChangeText,
      error,
      helperText,
      prefixText,
      isPassword = false,
      containerStyle,
      rightAccessory,
      editable = true,
      onFocus,
      onBlur,
      ...rest
    },
    ref,
  ) {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const hasError = Boolean(error);

    return (
      <View style={[styles.wrapper, containerStyle]}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {rightAccessory}
        </View>

        <View
          style={[
            styles.inputContainer,
            isFocused && styles.inputFocused,
            hasError && styles.inputError,
            !editable && styles.inputDisabled,
          ]}
        >
          {prefixText ? (
            <Text style={styles.prefixText}>{prefixText}</Text>
          ) : null}

          <TextInput
            ref={ref}
            value={value}
            onChangeText={onChangeText}
            editable={editable}
            secureTextEntry={isPassword && !isPasswordVisible}
            placeholderTextColor={Colors.charcoalSubtle}
            selectionColor={Colors.champagne}
            cursorColor={Colors.deepCharcoal}
            onFocus={(event) => {
              setIsFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            accessibilityLabel={label}
            style={[styles.input, prefixText ? styles.inputWithPrefix : null]}
            {...rest}
          />

          {isPassword ? (
            <Pressable
              onPress={() => setIsPasswordVisible((prev) => !prev)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                isPasswordVisible ? 'Hide password' : 'Show password'
              }
              style={({ pressed }) => [
                styles.toggleButton,
                pressed && styles.togglePressed,
              ]}
            >
              <EyeToggleIcon
                visible={isPasswordVisible}
                color={
                  isFocused ? Colors.deepCharcoal : Colors.charcoalMuted
                }
              />
            </Pressable>
          ) : null}
        </View>

        {hasError ? (
          <Text style={styles.errorText} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : helperText ? (
          <Text style={styles.helperText}>{helperText}</Text>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs + 2,
  },
  label: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: Colors.deepCharcoal,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderRadius: Radii.md,
    backgroundColor: Colors.inputSurface,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    paddingHorizontal: Spacing.lg,
  },
  inputFocused: {
    backgroundColor: Colors.white,
    borderColor: Colors.champagne,
    ...Shadows.soft,
  },
  inputError: {
    backgroundColor: Colors.errorSurface,
    borderColor: Colors.errorBorder,
  },
  inputDisabled: {
    opacity: 0.65,
  },
  prefixText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 15,
    color: Colors.champagne,
    marginRight: Spacing.xs,
  },
  input: {
    flex: 1,
    fontFamily: Typography.sansFamily,
    fontSize: 15,
    color: Colors.deepCharcoal,
    paddingVertical: Spacing.md,
  },
  inputWithPrefix: {
    paddingLeft: 0,
  },
  toggleButton: {
    marginLeft: Spacing.sm,
    padding: Spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  togglePressed: {
    opacity: 0.6,
  },
  errorText: {
    marginTop: Spacing.xs + 1,
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    lineHeight: 17,
    color: Colors.error,
  },
  helperText: {
    marginTop: Spacing.xs + 1,
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.charcoalSubtle,
  },
});
