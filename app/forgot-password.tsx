import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AuthFooterPrompt } from '@/components/auth/AuthFooterPrompt';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { authApi } from '@/services/api/auth';
import { ApiError } from '@/services/api/client';
import {
  ForgotPasswordFormValues,
  hasValidationErrors,
  normalizeEmail,
  validateForgotPasswordForm,
  ValidationErrors,
} from '@/utils/authValidation';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<
    ValidationErrors<ForgotPasswordFormValues>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const handleBackToLogin = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/login');
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (errors.email) {
      setErrors({});
    }
    setFeedback(null);
  };

  const handleSendReset = async () => {
    if (isSubmitting) {
      return;
    }

    const validationErrors = validateForgotPasswordForm({ email });
    setErrors(validationErrors);
    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setFeedback(null);
    setIsSubmitting(true);

    try {
      const response = await authApi.forgotPassword({
        email: normalizeEmail(email),
      });
      setFeedback({
        variant: 'success',
        title: 'Request Processed',
        message: response.message,
      });
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.detail
          : 'Unable to send reset request right now.';
      setFeedback({
        variant: 'error',
        title: 'Request Failed',
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenLayout
      eyebrow="ACCOUNT RECOVERY"
      title="Forgot Password?"
      subtitle="Enter the email address linked to your STYLECIRCLE account and we'll send instructions to reset your password."
      backLabel="Login"
      onBackPress={handleBackToLogin}
      footer={
        <AuthFooterPrompt
          prompt="Remembered your password?"
          actionLabel="Back to Login"
          onPress={handleBackToLogin}
        />
      }
    >
      <AuthTextField
        label="Email Address"
        value={email}
        onChangeText={handleEmailChange}
        error={errors.email}
        placeholder="you@stylecircle.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="done"
        editable={!isSubmitting}
        onSubmitEditing={handleSendReset}
      />

      {feedback ? (
        <View style={styles.bannerWrap}>
          <FormFeedbackBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
          />
          {feedback.variant === 'success' ? (
            <Pressable
              onPress={() => {
                setEmail('');
                setErrors({});
                setFeedback(null);
              }}
              hitSlop={8}
              style={({ pressed }) => [
                styles.resetAction,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Text style={styles.resetActionText}>Try a different email</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <PrimaryButton
        label={isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
        onPress={handleSendReset}
        loading={isSubmitting}
        style={styles.submitAction}
        accessibilityHint="Requests a password reset for your STYLECIRCLE account"
      />
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  bannerWrap: {
    marginTop: Spacing.lg,
  },
  resetAction: {
    marginTop: Spacing.sm + 2,
    alignSelf: 'flex-start',
    paddingVertical: Spacing.xs,
  },
  resetActionText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.champagne,
    textDecorationLine: 'underline',
  },
  submitAction: {
    marginTop: Spacing.xl,
  },
});
