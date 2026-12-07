'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { AuthCardLayout } from '@/components/auth/AuthCardLayout';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function WebLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'success' | 'info';
    text: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setNotice(null);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setNotice({
        type: 'success',
        text: 'Frontend validation passed (Local Preview Mode). Continuing to STYLECIRCLE feed...',
      });
      setTimeout(() => {
        router.push('/feed');
      }, 650);
    }, 450);
  };

  return (
    <AuthCardLayout
      eyebrow="Member Access"
      title="Welcome Back!"
      subtitle="Your style journey continues here."
      footer={
        <p className="text-sm text-charcoal/70">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="font-semibold text-charcoal underline underline-offset-4 hover:text-champagne"
          >
            Sign Up
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <InputField
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((prev) => ({ ...prev, email: undefined }));
            setNotice(null);
          }}
          placeholder="you@stylecircle.com"
          error={errors.email}
          autoComplete="email"
        />

        <InputField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((prev) => ({ ...prev, password: undefined }));
            setNotice(null);
          }}
          placeholder="Enter your password"
          error={errors.password}
          autoComplete="current-password"
          rightSlot={
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-charcoal/70 hover:text-charcoal cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                {showPassword ? 'Hide' : 'Show'}
              </button>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-champagne hover:text-charcoal"
              >
                Forgot Password?
              </Link>
            </div>
          }
        />

        {notice ? (
          <div
            className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs ${
              notice.type === 'success'
                ? 'border-emerald-900/25 bg-emerald-900/5 text-emerald-950'
                : 'border-champagne/40 bg-ivory text-charcoal'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
            )}
            <span>{notice.text}</span>
          </div>
        ) : null}

        <Button type="submit" fullWidth size="lg" loading={isLoading}>
          {isLoading ? 'Validating...' : 'Login'}
        </Button>

        <div className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-champagne/25" />
          <span className="text-[11px] font-semibold tracking-widest text-charcoal/45 uppercase">
            OR
          </span>
          <span className="h-px flex-1 bg-champagne/25" />
        </div>

        <Button
          type="button"
          variant="outline"
          fullWidth
          size="lg"
          onClick={() =>
            setNotice({
              type: 'info',
              text: 'Google OAuth UI is ready. Connect backend OAuth credentials in the API integration step.',
            })
          }
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-champagne/40 bg-ivory font-serif text-xs font-bold text-charcoal">
            G
          </span>
          Continue with Google
        </Button>
      </form>
    </AuthCardLayout>
  );
}
