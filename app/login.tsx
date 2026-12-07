import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AuthFooterPrompt } from '@/components/auth/AuthFooterPrompt';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import {
  AuthTextField,
  AuthTextInputRef,
} from '@/components/auth/AuthTextField';
import { CheckmarkIcon } from '@/components/auth/AuthIcons';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
import { SocialAuthButton } from '@/components/auth/SocialAuthButton';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/services/api/client';
import {
  hasValidationErrors,
  LoginFormValues,
  normalizeEmail,
  validateLoginForm,
  ValidationErrors,
} from '@/utils/authValidation';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const passwordRef = useRef<AuthTextInputRef>(null);

  const [values, setValues] = useState<LoginFormValues>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<ValidationErrors<LoginFormValues>>({});
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const updateField = <K extends keyof LoginFormValues>(
    field: K,
    value: LoginFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setFeedback(null);
  };

  const handleLogin = async () => {
    if (isSubmitting) {
      return;
    }

    const validationErrors = validateLoginForm(values);
    setErrors(validationErrors);
    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setFeedback(null);
    setIsSubmitting(true);

    try {
      await signIn({
        email: normalizeEmail(values.email),
        password: values.password,
      });
      router.replace('/home');
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.detail
          : 'Unable to sign in right now. Please try again.';
      setFeedback({
        variant: 'error',
        title: 'Sign In Failed',
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleContinue = () => {
    setFeedback({
      variant: 'error',
      title: 'Google Sign-In Not Configured',
      message:
        'Google OAuth credentials will be configured later. Please sign in with your email and password.',
    });
  };

  return (
    <AuthScreenLayout
      eyebrow="MEMBER ACCESS"
      title="Welcome Back!"
      subtitle="Your style journey continues here."
      backLabel="Welcome"
      footer={
        <AuthFooterPrompt
          prompt="Don't have an account?"
          actionLabel="Sign Up"
          onPress={() => router.push('/signup')}
        />
      }
    >
      <View style={styles.fieldsStack}>
        <AuthTextField
          label="Email Address"
          value={values.email}
          onChangeText={(text) => updateField('email', text)}
          error={errors.email}
          placeholder="you@stylecircle.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          editable={!isSubmitting}
          onSubmitEditing={() => passwordRef.current?.focus()}
        />

        <AuthTextField
          ref={passwordRef}
          label="Password"
          value={values.password}
          onChangeText={(text) => updateField('password', text)}
          error={errors.password}
          placeholder="Enter your password"
          isPassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          editable={!isSubmitting}
          onSubmitEditing={handleLogin}
          rightAccessory={
            <Pressable
              onPress={() => router.push('/forgot-password')}
              hitSlop={10}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel="Forgot Password?"
              style={({ pressed }) => [
                styles.forgotButton,
                pressed && styles.forgotPressed,
              ]}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </Pressable>
          }
        />

        <Pressable
          onPress={() => setRememberMe((prev) => !prev)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rememberMe }}
          style={styles.rememberRow}
        >
          <View
            style={[
              styles.rememberBox,
              rememberMe && styles.rememberBoxActive,
            ]}
          >
            {rememberMe ? <CheckmarkIcon color={Colors.warmIvory} /> : null}
          </View>
          <Text style={styles.rememberText}>Remember me on this device</Text>
        </Pressable>
      </View>

      {feedback ? (
        <View style={styles.bannerWrap}>
          <FormFeedbackBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
          />
        </View>
      ) : null}

      <PrimaryButton
        label={isSubmitting ? 'Signing In...' : 'Login'}
        onPress={handleLogin}
        loading={isSubmitting}
        style={styles.primaryAction}
        accessibilityHint="Authenticates your STYLECIRCLE account"
      />

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerLabel}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      <SocialAuthButton
        label="Continue with Google"
        onPress={handleGoogleContinue}
        disabled={isSubmitting}
      />
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  fieldsStack: {
    gap: Spacing.lg,
  },
  forgotButton: {
    paddingVertical: 2,
  },
  forgotPressed: {
    opacity: 0.65,
  },
  forgotText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  rememberBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.champagne,
    backgroundColor: Colors.inputSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rememberBoxActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  rememberText: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    color: Colors.charcoalMuted,
  },
  bannerWrap: {
    marginTop: Spacing.lg,
  },
  primaryAction: {
    marginTop: Spacing.xl,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.champagneBorder,
  },
  dividerLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: Colors.charcoalSubtle,
  },
});
