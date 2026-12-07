'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Bookmark,
  Compass,
  Home,
  MessageCircle,
  PlusSquare,
  Search,
  Settings,
  Shirt,
  Sparkles,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const PRIMARY_NAV = [
  { href: '/feed', label: 'Home Feed', shortLabel: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', shortLabel: 'Explore', icon: Compass },
  { href: '/search', label: 'Search', shortLabel: 'Search', icon: Search },
  { href: '/create', label: 'Create Post', shortLabel: 'Create', icon: PlusSquare },
  { href: '/wardrobe', label: 'Digital Wardrobe', shortLabel: 'Wardrobe', icon: Shirt },
  { href: '/mix-match', label: 'AI Mix & Match', shortLabel: 'AI Studio', icon: Sparkles },
  { href: '/communities', label: 'Communities', shortLabel: 'Groups', icon: Users },
  { href: '/challenges', label: 'Challenges', shortLabel: 'Challenges', icon: Trophy },
  { href: '/saved', label: 'Saved Collections', shortLabel: 'Saved', icon: Bookmark },
  { href: '/messages', label: 'Messages', shortLabel: 'Messages', icon: MessageCircle },
  { href: '/notifications', label: 'Notifications', shortLabel: 'Alerts', icon: Bell },
  { href: '/profile', label: 'Profile', shortLabel: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_BOTTOM_NAV = [
  { href: '/feed', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/create', label: 'Create', icon: PlusSquare },
  { href: '/wardrobe', label: 'Wardrobe', icon: Shirt },
  { href: '/profile', label: 'Profile', icon: User },
];

interface AppShellProps {
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
}

export function AppShell({ children, rightPanel }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Mobile / Tablet Compact Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-champagne/25 bg-ivory/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/feed" aria-label="STYLECIRCLE Home">
          <BrandWordmark compact align="left" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search"
            className="rounded-full border border-champagne/25 bg-white p-2 text-charcoal hover:bg-soft-blush/50"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="rounded-full border border-champagne/25 bg-white p-2 text-charcoal hover:bg-soft-blush/50"
          >
            <Bell className="h-4 w-4" />
          </Link>
          <Link
            href="/messages"
            aria-label="Messages"
            className="rounded-full border border-champagne/25 bg-white p-2 text-charcoal hover:bg-soft-blush/50"
          >
            <MessageCircle className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-24 pt-4 sm:px-6 lg:pb-10 lg:pt-6">
        {/* Tablet Compact Rail / Desktop Full Left Sidebar */}
        <aside className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col">
          <div className="sticky top-6 flex flex-col gap-5 rounded-3xl border border-champagne/25 bg-white p-3 lg:p-5 shadow-[0_14px_32px_rgba(57,45,48,0.06)]">
            <Link href="/feed" className="hidden lg:block pb-2 border-b border-blush-border/40">
              <BrandWordmark compact align="left" />
            </Link>
            <Link
              href="/feed"
              className="flex lg:hidden items-center justify-center rounded-2xl bg-soft-blush py-2.5 font-serif text-lg font-semibold text-charcoal"
              aria-label="STYLECIRCLE"
            >
              SC
            </Link>

            <nav aria-label="Primary Navigation" className="flex flex-col gap-1">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/' && pathname?.startsWith(`${item.href}/`));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    className={`flex items-center justify-center lg:justify-start gap-3 rounded-2xl px-3 py-2.5 text-sm transition-all ${
                      isActive
                        ? 'bg-charcoal text-ivory font-semibold shadow-[0_6px_16px_rgba(57,45,48,0.14)]'
                        : 'text-charcoal/80 hover:bg-soft-blush/60 hover:text-charcoal'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Center Workspace */}
        <main className="min-w-0 flex-1">{children}</main>

        {/* Desktop Right Recommendation Panel */}
        <aside className="hidden xl:block w-80 shrink-0">
          <div className="sticky top-6 space-y-5">
            {rightPanel ?? (
              <>
                <Card>
                  <Badge tone="champagne">Trending This Week</Badge>
                  <h2 className="mt-3 font-serif text-xl font-semibold text-charcoal">
                    Ivory Tailoring & Blush Accents
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                    Curated style boards, capsule wardrobe formulas, and creator
                    lookbooks are ready to explore in Phase 4.
                  </p>
                  <Link
                    href="/mix-match"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-champagne hover:text-charcoal"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Open AI Mix & Match
                  </Link>
                </Card>

                <Card blushAccent>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-champagne">
                    Real Wardrobe Rule
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                    STYLECIRCLE styles your actual uploaded garments together —
                    never replacing your clothes with generated items.
                  </p>
                </Card>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Browser Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-champagne/25 bg-white/95 px-2 py-2 backdrop-blur-md md:hidden"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/' && pathname?.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1 text-[11px] font-medium transition-colors ${
                isActive ? 'text-charcoal font-semibold' : 'text-charcoal/55'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
