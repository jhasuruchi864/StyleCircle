import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AuthFooterPrompt } from '@/components/auth/AuthFooterPrompt';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const handleVerify = () => {
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    setError(undefined);
    setFeedback({
      variant: 'success',
      title: 'Verification Code Validated (Preview)',
      message:
        'Email verification code format is valid. Connect the backend verification endpoint when email delivery is enabled.',
    });
  };

  return (
    <AuthScreenLayout
      eyebrow="ACCOUNT SECURITY"
      title="Verify Your Email"
      subtitle="Enter the 6-digit verification code sent to your email address to confirm your STYLECIRCLE membership."
      backLabel="Back"
      footer={
        <AuthFooterPrompt
          prompt="Continue setup?"
          actionLabel="Open Onboarding"
          onPress={() => router.push('/onboarding')}
        />
      }
    >
      <AuthTextField
        label="6-Digit Code"
        value={code}
        onChangeText={(text) => {
          setCode(text.replace(/\D+/g, '').slice(0, 6));
          setError(undefined);
          setFeedback(null);
        }}
        error={error}
        placeholder="000000"
        keyboardType="number-pad"
        maxLength={6}
      />

      <Text style={styles.hint}>
        Local preview mode: live email delivery requires SMTP/email provider
        configuration on the backend.
      </Text>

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
        label="Verify Email"
        onPress={handleVerify}
        style={{ marginTop: Spacing.xl }}
      />
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  hint: {
    marginTop: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.charcoalMuted,
  },
});
