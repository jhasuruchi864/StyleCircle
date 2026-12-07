import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Shirt,
  Sparkles,
  Users,
} from 'lucide-react';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const PLATFORM_PILLARS = [
  {
    icon: Compass,
    title: 'Social Fashion Feed & Explore',
    description:
      'Share daily outfits, save lookbooks into curated collections, and discover creators in a Pinterest-inspired masonry grid.',
    href: '/explore',
  },
  {
    icon: Shirt,
    title: 'Real Digital Wardrobe',
    description:
      'Upload photos of your actual garments across 11 categories, organize by colour and occasion, and never lose track of your closet.',
    href: '/wardrobe',
  },
  {
    icon: Sparkles,
    title: 'AI Smart Mix & Match',
    description:
      'Combine your real uploaded clothes into ranked complete outfits, swap individual pieces, and compare two looks side-by-side.',
    href: '/mix-match',
  },
  {
    icon: Users,
    title: 'Communities & Challenges',
    description:
      'Join niche fashion circles, participate in weekly styling challenges, and connect with style-minded creators.',
    href: '/communities',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <header className="sticky top-0 z-20 border-b border-champagne/20 bg-ivory/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-6">
          <BrandWordmark compact align="left" />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-charcoal/80">
            <Link href="/feed" className="hover:text-charcoal">
              Feed
            </Link>
            <Link href="/explore" className="hover:text-charcoal">
              Explore
            </Link>
            <Link href="/wardrobe" className="hover:text-charcoal">
              Wardrobe
            </Link>
            <Link href="/mix-match" className="hover:text-charcoal">
              Mix & Match
            </Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log In
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <Badge tone="blush">
              <Sparkles className="h-3 w-3" />
              Social Trendy Fashion Platform
            </Badge>
            <h1 className="font-serif text-4xl leading-[1.12] font-semibold tracking-tight text-charcoal sm:text-5xl lg:text-6xl">
              Your Fashion, Your Community.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-charcoal/75 sm:text-lg">
              Discover outfits, organize your real digital wardrobe, connect
              with fashion creators, and preview smart Mix & Match looks styled
              from your own closet.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/signup">
                <Button size="lg">
                  Create Your Account
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/feed">
                <Button variant="outline" size="lg">
                  Browse Social Feed
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-dusty-rose/50 bg-soft-blush" />
              <Card className="relative overflow-hidden p-3 sm:p-4">
                <div className="relative overflow-hidden rounded-2xl bg-soft-blush">
                  <img
                    src="/images/editorial-hero.png"
                    alt="STYLECIRCLE editorial fashion lookbook"
                    className="h-[440px] w-full object-cover"
                  />
                  <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-ivory/95 px-4 py-2 text-[11px] font-semibold tracking-widest text-charcoal uppercase shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-dusty-rose" />
                    Real Wardrobe · AI Styled
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        <section className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link key={pillar.title} href={pillar.href} className="group">
                <Card className="h-full transition-transform duration-200 group-hover:-translate-y-1">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-soft-blush text-charcoal">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-serif text-xl font-semibold text-charcoal">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                    {pillar.description}
                  </p>
                </Card>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}
