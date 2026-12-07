import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { Card } from '@/components/ui/Card';

interface AuthCardLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCardLayout({
  eyebrow,
  title,
  subtitle,
  backHref = '/',
  backLabel = 'Back to Home',
  children,
  footer,
}: AuthCardLayoutProps) {
  return (
    <div className="min-h-screen bg-ivory px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-md flex-col">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-full border border-dusty-rose/55 bg-white px-4 py-2 text-xs font-semibold text-charcoal shadow-[0_6px_18px_rgba(57,45,48,0.05)] transition-opacity hover:opacity-80"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {backLabel}
          </Link>
        </div>

        <div className="mb-7 flex justify-center">
          <BrandWordmark compact />
        </div>

        <div className="relative">
          <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border border-dusty-rose/45 bg-soft-blush/80" />
          <Card className="relative">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-champagne uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold text-charcoal">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">
              {subtitle}
            </p>

            <div className="mt-6">{children}</div>
          </Card>
        </div>

        {footer ? <div className="mt-6 text-center">{footer}</div> : null}
      </div>
    </div>
  );
}
