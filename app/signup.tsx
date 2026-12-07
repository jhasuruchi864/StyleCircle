import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AuthFooterPrompt } from '@/components/auth/AuthFooterPrompt';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import {
  AuthTextField,
  AuthTextInputRef,
} from '@/components/auth/AuthTextField';
import { CheckboxField } from '@/components/auth/CheckboxField';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/services/api/client';
import {
  hasValidationErrors,
  normalizeEmail,
  normalizeUsername,
  SignUpFormValues,
  validateSignUpForm,
  ValidationErrors,
} from '@/utils/authValidation';

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();

  const usernameRef = useRef<AuthTextInputRef>(null);
  const emailRef = useRef<AuthTextInputRef>(null);
  const passwordRef = useRef<AuthTextInputRef>(null);
  const confirmPasswordRef = useRef<AuthTextInputRef>(null);

  const [values, setValues] = useState<SignUpFormValues>({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });
  const [errors, setErrors] = useState<ValidationErrors<SignUpFormValues>>({});
  const [showTermsNote, setShowTermsNote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const updateField = <K extends keyof SignUpFormValues>(
    field: K,
    value: SignUpFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setFeedback(null);
  };

  const handleSignUp = async () => {
    if (isSubmitting) {
      return;
    }

    const validationErrors = validateSignUpForm(values);
    setErrors(validationErrors);
    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setFeedback(null);
    setIsSubmitting(true);

    try {
      await signUp({
        full_name: values.fullName.trim(),
        username: normalizeUsername(values.username),
        email: normalizeEmail(values.email),
        password: values.password,
        accepted_terms: values.acceptedTerms,
      });
      router.replace('/home');
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.detail
          : 'Unable to create your account right now. Please try again.';
      setFeedback({
        variant: 'error',
        title: 'Registration Failed',
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenLayout
      eyebrow="NEW MEMBERSHIP"
      title="Create Your Account"
      subtitle="Join the STYLECIRCLE fashion community."
      backLabel="Back"
      footer={
        <AuthFooterPrompt
          prompt="Already have an account?"
          actionLabel="Login"
          onPress={() => router.push('/login')}
        />
      }
    >
      <View style={styles.fieldsStack}>
        <AuthTextField
          label="Full Name"
          value={values.fullName}
          onChangeText={(text) => updateField('fullName', text)}
          error={errors.fullName}
          placeholder="Aanya Sharma"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          editable={!isSubmitting}
          onSubmitEditing={() => usernameRef.current?.focus()}
        />

        <AuthTextField
          ref={usernameRef}
          label="Username"
          prefixText="@"
          value={values.username}
          onChangeText={(text) =>
            updateField('username', text.replace(/\s+/g, ''))
          }
          error={errors.username}
          placeholder="aanya.styles"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          returnKeyType="next"
          editable={!isSubmitting}
          onSubmitEditing={() => emailRef.current?.focus()}
        />

        <AuthTextField
          ref={emailRef}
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
          helperText="At least 8 characters with a letter and a number."
          placeholder="Create a password"
          isPassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          editable={!isSubmitting}
          onSubmitEditing={() => confirmPasswordRef.current?.focus()}
        />

        <AuthTextField
          ref={confirmPasswordRef}
          label="Confirm Password"
          value={values.confirmPassword}
          onChangeText={(text) => updateField('confirmPassword', text)}
          error={errors.confirmPassword}
          placeholder="Re-enter your password"
          isPassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          editable={!isSubmitting}
          onSubmitEditing={handleSignUp}
        />

        <CheckboxField
          checked={values.acceptedTerms}
          onToggle={() =>
            updateField('acceptedTerms', !values.acceptedTerms)
          }
          error={errors.acceptedTerms}
          onPressTerms={() => setShowTermsNote((prev) => !prev)}
        />

        {showTermsNote ? (
          <View style={styles.termsNote}>
            <Text style={styles.termsNoteText}>
              STYLECIRCLE keeps your digital wardrobe private by default. You
              control which outfits or posts you share with the community.
            </Text>
          </View>
        ) : null}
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
        label={isSubmitting ? 'Creating Account...' : 'Create Account'}
        onPress={handleSignUp}
        loading={isSubmitting}
        style={styles.submitAction}
        accessibilityHint="Creates your STYLECIRCLE account"
      />
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  fieldsStack: {
    gap: Spacing.md + 2,
  },
  termsNote: {
    backgroundColor: Colors.warmIvory,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    padding: Spacing.md,
  },
  termsNoteText: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.charcoalMuted,
  },
  bannerWrap: {
    marginTop: Spacing.lg,
  },
  submitAction: {
    marginTop: Spacing.xl,
  },
});
