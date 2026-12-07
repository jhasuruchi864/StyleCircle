'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Sparkles } from 'lucide-react';
import { WARDROBE_CATEGORIES } from '@stylecircle/shared';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';

const AESTHETICS = [
  'Minimalist Editorial',
  'Old Money',
  'Streetwear',
  'Ethnic Fusion',
  'Monochrome',
  'Soft Blush Romance',
  'Tailored Workwear',
  'Sustainable Capsule',
];

const SUGGESTED_CREATORS = [
  { id: 'c1', name: 'Meera Kapoor', handle: 'meera.atelier', initials: 'MK', tag: 'Ivory Tailoring' },
  { id: 'c2', name: 'Rohan Malhotra', handle: 'rohan.archival', initials: 'RM', tag: 'Streetwear & Denim' },
  { id: 'c3', name: 'Zoya Merchant', handle: 'zoya.drapes', initials: 'ZM', tag: 'Modern Ethnic' },
];

export default function WebOnboardingPage() {
  const router = useRouter();
  const [selectedAesthetics, setSelectedAesthetics] = useState<string[]>([
    'Minimalist Editorial',
  ]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Tops',
    'Jeans',
    'Jackets',
  ]);
  const [followedIds, setFollowedIds] = useState<string[]>(['c1']);

  const toggleItem = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) => {
    setList((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  };

  return (
    <div className="min-h-screen bg-ivory px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandWordmark compact />
          <Badge tone="champagne" className="mt-5">
            <Sparkles className="h-3 w-3" />
            Fashion Onboarding
          </Badge>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
            Curate Your Style Profile
          </h1>
          <p className="mt-2 max-w-lg text-sm text-charcoal/70">
            Personalize your STYLECIRCLE feed, wardrobe categories, and creator
            circles. (Preferences are stored locally in preview mode.)
          </p>
        </div>

        <Card className="space-y-7">
          <div>
            <h2 className="text-xs font-semibold tracking-widest text-champagne uppercase">
              1. Aesthetics You Love
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {AESTHETICS.map((item) => {
                const active = selectedAesthetics.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      toggleItem(
                        selectedAesthetics,
                        setSelectedAesthetics,
                        item,
                      )
                    }
                    className={`rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-charcoal bg-charcoal text-ivory'
                        : 'border-dusty-rose/60 bg-input-surface text-charcoal hover:bg-soft-blush/60'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-dusty-rose/40 pt-6">
            <h2 className="text-xs font-semibold tracking-widest text-champagne uppercase">
              2. Focus Wardrobe Categories
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {WARDROBE_CATEGORIES.map((category) => {
                const active = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      toggleItem(
                        selectedCategories,
                        setSelectedCategories,
                        category,
                      )
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-champagne bg-soft-blush text-charcoal font-semibold'
                        : 'border-champagne/25 bg-white text-charcoal/75 hover:bg-ivory'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-dusty-rose/40 pt-6">
            <h2 className="text-xs font-semibold tracking-widest text-champagne uppercase">
              3. Follow Style Creators
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {SUGGESTED_CREATORS.map((creator) => {
                const following = followedIds.includes(creator.id);
                return (
                  <div
                    key={creator.id}
                    className="flex flex-col justify-between rounded-2xl border border-champagne/25 bg-ivory/60 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        alt={creator.name}
                        initials={creator.initials}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-charcoal">
                          {creator.name}
                        </p>
                        <p className="truncate text-xs text-charcoal/60">
                          @{creator.handle}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2.5 text-xs text-champagne font-medium">
                      {creator.tag}
                    </p>
                    <Button
                      type="button"
                      variant={following ? 'secondary' : 'outline'}
                      size="sm"
                      className="mt-3"
                      onClick={() =>
                        toggleItem(followedIds, setFollowedIds, creator.id)
                      }
                    >
                      {following ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Following
                        </>
                      ) : (
                        'Follow'
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-dusty-rose/40 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push('/feed')}
            >
              Skip for now
            </Button>
            <Button
              type="button"
              size="lg"
              onClick={() => router.push('/feed')}
            >
              Enter STYLECIRCLE Feed
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
