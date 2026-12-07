import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  blushAccent?: boolean;
}

export function Card({
  children,
  className = '',
  blushAccent = false,
}: CardProps) {
  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 transition-shadow ${
        blushAccent
          ? 'border-dusty-rose/60 bg-soft-blush/55 shadow-[0_6px_18px_rgba(57,45,48,0.05)]'
          : 'border-champagne/25 bg-white shadow-[0_14px_32px_rgba(57,45,48,0.08)]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
