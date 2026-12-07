import React from 'react';
import { STYLECIRCLE_BRAND } from '@stylecircle/shared';

interface BrandWordmarkProps {
  compact?: boolean;
  align?: 'center' | 'left';
}

export function BrandWordmark({
  compact = false,
  align = 'center',
}: BrandWordmarkProps) {
  const isLeft = align === 'left';

  return (
    <div
      className={`flex flex-col ${
        isLeft ? 'items-start text-left' : 'items-center text-center'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {!isLeft && <span className="h-px w-5 bg-champagne/70" />}
        <span
          className={`font-serif font-semibold tracking-[0.26em] text-charcoal ${
            compact ? 'text-lg' : 'text-2xl'
          }`}
        >
          {STYLECIRCLE_BRAND.name}
        </span>
        {!isLeft && <span className="h-px w-5 bg-champagne/70" />}
      </div>
      <span
        className={`mt-1 tracking-[0.12em] text-champagne ${
          compact ? 'text-[10px]' : 'text-xs'
        }`}
      >
        {STYLECIRCLE_BRAND.tagline}
      </span>
    </div>
  );
}
