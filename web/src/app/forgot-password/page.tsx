'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { AuthCardLayout } from '@/components/auth/AuthCardLayout';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function WebForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(undefined);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSentTo(email.trim().toLowerCase());
    }, 450);
  };

  return (
    <AuthCardLayout
      eyebrow="Account Recovery"
      title="Forgot Password?"
      subtitle="Enter the email address linked to your STYLECIRCLE account and we'll prepare password reset instructions."
      backHref="/login"
      backLabel="Back to Login"
      footer={
        <p className="text-sm text-charcoal/70">
          Remembered your password?{' '}
          <Link
            href="/login"
            className="font-semibold text-charcoal underline underline-offset-4 hover:text-champagne"
          >
            Back to Login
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
            setError(undefined);
            setSentTo(null);
          }}
          placeholder="you@stylecircle.com"
          error={error}
        />

        {sentTo ? (
          <div className="space-y-2 rounded-2xl border border-emerald-900/25 bg-emerald-900/5 p-3.5 text-xs text-emerald-950">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
              <span>
                Frontend preview confirmed for <strong>{sentTo}</strong>.
                Connect your password recovery email service in backend integration.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('');
                setSentTo(null);
              }}
              className="font-semibold text-champagne underline cursor-pointer"
            >
              Try a different email
            </button>
          </div>
        ) : null}

        <Button type="submit" fullWidth size="lg" loading={isLoading}>
          {isLoading ? 'Preparing Link...' : 'Send Reset Link'}
        </Button>
      </form>
    </AuthCardLayout>
  );
}
