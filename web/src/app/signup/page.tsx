'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { AuthCardLayout } from '@/components/auth/AuthCardLayout';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._]{3,24}$/;

export default function WebSignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string | undefined> = {};
    const cleanedUsername = username.trim().replace(/^@+/, '');

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (min 2 chars).';
    }
    if (!USERNAME_REGEX.test(cleanedUsername)) {
      nextErrors.username =
        'Use 3–24 letters, numbers, dots, or underscores.';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      nextErrors.password =
        'Password needs 8+ characters with at least one letter and one number.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      nextErrors.acceptedTerms =
        'Please accept the Terms & Conditions to continue.';
    }

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccessMsg(
        `Preview profile validated for @${cleanedUsername.toLowerCase()}. Launching Fashion Onboarding...`,
      );
      setTimeout(() => {
        router.push('/onboarding');
      }, 650);
    }, 450);
  };

  return (
    <AuthCardLayout
      eyebrow="New Membership"
      title="Create Your Account"
      subtitle="Join the STYLECIRCLE fashion community."
      footer={
        <p className="text-sm text-charcoal/70">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-charcoal underline underline-offset-4 hover:text-champagne"
          >
            Login
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <InputField
          label="Full Name"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            setErrors((p) => ({ ...p, fullName: undefined }));
          }}
          placeholder="Aanya Sharma"
          error={errors.fullName}
        />

        <InputField
          label="Username"
          prefixText="@"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value.replace(/\s+/g, ''));
            setErrors((p) => ({ ...p, username: undefined }));
          }}
          placeholder="aanya.styles"
          error={errors.username}
        />

        <InputField
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((p) => ({ ...p, email: undefined }));
          }}
          placeholder="you@stylecircle.com"
          error={errors.email}
        />

        <InputField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((p) => ({ ...p, password: undefined }));
          }}
          placeholder="Create a password"
          helperText="At least 8 characters with a letter and a number."
          error={errors.password}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-medium text-charcoal/70 hover:text-charcoal cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              {showPassword ? 'Hide' : 'Show'}
            </button>
          }
        />

        <InputField
          label="Confirm Password"
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setErrors((p) => ({ ...p, confirmPassword: undefined }));
          }}
          placeholder="Re-enter your password"
          error={errors.confirmPassword}
        />

        <div>
          <button
            type="button"
            onClick={() => {
              setAcceptedTerms((prev) => !prev);
              setErrors((p) => ({ ...p, acceptedTerms: undefined }));
            }}
            className="flex items-start gap-3 text-left cursor-pointer"
            role="checkbox"
            aria-checked={acceptedTerms}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                acceptedTerms
                  ? 'border-charcoal bg-charcoal text-ivory'
                  : errors.acceptedTerms
                  ? 'border-error bg-error/10'
                  : 'border-champagne bg-input-surface'
              }`}
            >
              {acceptedTerms ? <Check className="h-3.5 w-3.5" /> : null}
            </span>
            <span className="text-xs leading-relaxed text-charcoal/75">
              I agree to the{' '}
              <span className="font-semibold text-charcoal underline">
                Terms & Conditions
              </span>{' '}
              and{' '}
              <span className="font-semibold text-charcoal underline">
                Privacy Policy
              </span>
              .
            </span>
          </button>
          {errors.acceptedTerms ? (
            <p className="mt-1.5 text-xs text-error">{errors.acceptedTerms}</p>
          ) : null}
        </div>

        {successMsg ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-900/25 bg-emerald-900/5 p-3.5 text-xs text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
            <span>{successMsg}</span>
          </div>
        ) : null}

        <Button type="submit" fullWidth size="lg" loading={isLoading}>
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>
    </AuthCardLayout>
  );
}
