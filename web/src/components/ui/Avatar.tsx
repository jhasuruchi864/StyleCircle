'use client';

import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
}

const SIZE_MAP = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-14 w-14 text-sm',
  xl: 'h-20 w-20 text-lg',
};

export function Avatar({
  src,
  alt,
  initials,
  size = 'md',
  ring = false,
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft-blush font-serif font-semibold text-charcoal ${
        SIZE_MAP[size]
      } ${ring ? 'ring-2 ring-dusty-rose ring-offset-2 ring-offset-ivory' : ''}`}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
