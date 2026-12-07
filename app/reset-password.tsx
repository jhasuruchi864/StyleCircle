import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AuthFooterPrompt } from '@/components/auth/AuthFooterPrompt';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
import { Spacing } from '@/constants/theme';
import { apiRequest, ApiError } from '@/services/api/client';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const handleReset = async () => {
    const nextErrors: Record<string, string | undefined> = {};
    if (token.trim().length < 20) {
      nextErrors.token = 'Enter the password reset token from your email.';
    }
    if (
      newPassword.length < 8 ||
      !/[A-Za-z]/.test(newPassword) ||
      !/\d/.test(newPassword)
    ) {
      nextErrors.newPassword =
        'Password must be 8+ characters with at least one letter and one number.';
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: { token: token.trim(), new_password: newPassword },
      });
      setFeedback({
        variant: 'success',
        title: 'Password Updated',
        message: res.message,
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        title: 'Reset Failed',
        message:
          err instanceof ApiError
            ? err.detail
            : 'Could not reset password right now.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenLayout
      eyebrow="PASSWORD RECOVERY"
      title="Reset Password"
      subtitle="Paste your recovery token and choose a strong new password for your STYLECIRCLE account."
      backLabel="Login"
      footer={
        <AuthFooterPrompt
          prompt="Ready to sign in?"
          actionLabel="Back to Login"
          onPress={() => router.replace('/login')}
        />
      }
    >
      <View style={{ gap: Spacing.md + 2 }}>
        <AuthTextField
          label="Reset Token"
          value={token}
          onChangeText={(t) => {
            setToken(t);
            setErrors((p) => ({ ...p, token: undefined }));
          }}
          error={errors.token}
          placeholder="Paste reset token"
          autoCapitalize="none"
          editable={!isSubmitting}
        />

        <AuthTextField
          label="New Password"
          value={newPassword}
          onChangeText={(t) => {
            setNewPassword(t);
            setErrors((p) => ({ ...p, newPassword: undefined }));
          }}
          error={errors.newPassword}
          placeholder="At least 8 characters"
          isPassword
          editable={!isSubmitting}
        />

        <AuthTextField
          label="Confirm New Password"
          value={confirmPassword}
          onChangeText={(t) => {
            setConfirmPassword(t);
            setErrors((p) => ({ ...p, confirmPassword: undefined }));
          }}
          error={errors.confirmPassword}
          placeholder="Re-enter new password"
          isPassword
          editable={!isSubmitting}
        />
      </View>

      {feedback ? (
        <View style={{ marginTop: Spacing.lg }}>
          <FormFeedbackBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
          />
        </View>
      ) : null}

      <PrimaryButton
        label={isSubmitting ? 'Updating...' : 'Update Password'}
        onPress={handleReset}
        loading={isSubmitting}
        style={{ marginTop: Spacing.xl }}
      />
    </AuthScreenLayout>
  );
}
