import React from 'react';

type BadgeTone = 'champagne' | 'blush' | 'charcoal' | 'success' | 'ivory';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  champagne: 'bg-champagne/15 text-charcoal border-champagne/30',
  blush: 'bg-soft-blush text-charcoal border-dusty-rose/50',
  charcoal: 'bg-charcoal text-ivory border-charcoal',
  success: 'bg-emerald-900/10 text-emerald-900 border-emerald-900/20',
  ivory: 'bg-ivory text-charcoal/80 border-champagne/25',
};

export function Badge({
  children,
  tone = 'ivory',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
