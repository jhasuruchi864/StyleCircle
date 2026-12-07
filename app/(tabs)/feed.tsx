import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { CommentsModal } from '@/components/social/CommentsModal';
import { PostCard } from '@/components/social/PostCard';
import { StoryViewerModal } from '@/components/social/StoryViewerModal';
import { BadgePill } from '@/components/ui/BadgePill';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import type { FashionPost } from '@/packages/shared/src/types/social';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

const TRENDING_FORMULAS = [
  {
    id: 'tf-1',
    title: 'Ivory Blazer + Silk Cami',
    subtitle: 'Workwear · 420 saves',
    mediaKey: 'ivory-blazer',
    postId: 'post-1',
  },
  {
    id: 'tf-2',
    title: 'Dusty Rose Organza',
    subtitle: 'Festive · 689 likes',
    mediaKey: 'blush-saree',
    postId: 'post-2',
  },
  {
    id: 'tf-3',
    title: 'Charcoal Jacket + Denim',
    subtitle: 'Streetwear · 312 likes',
    mediaKey: 'streetwear-denim',
    postId: 'post-3',
  },
];

export default function HomeFeedScreen() {
  const router = useRouter();
  const {
    posts,
    stories,
    mutedCreatorIds,
    reportedPostIds,
    markStoryViewed,
  } = useStyleCircleStore();

  const [activeTab, setActiveTab] = useState<'forYou' | 'following'>('forYou');
  const [occasionFilter, setOccasionFilter] = useState<string>('All');
  const [pollVote, setPollVote] = useState<'a' | 'b' | null>(null);
  const [battleVote, setBattleVote] = useState<'left' | 'right' | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [commentPost, setCommentPost] = useState<FashionPost | null>(null);

  const visiblePosts = useMemo(() => {
    const filtered = posts.filter(
      (post) =>
        !mutedCreatorIds.includes(post.creator.id) &&
        !reportedPostIds.includes(post.id) &&
        (occasionFilter === 'All' ||
          post.occasion.toLowerCase() === occasionFilter.toLowerCase()),
    );

    if (activeTab === 'following') {
      return filtered.filter(
        (post) => post.creator.isFollowing || post.creator.id === 'creator-self',
      );
    }
    return filtered;
  }, [posts, mutedCreatorIds, reportedPostIds, activeTab, occasionFilter]);

  const handleOpenStory = (idx: number) => {
    setActiveStoryIndex(idx);
    if (stories[idx]) {
      markStoryViewed(stories[idx].id);
    }
  };

  return (
    <ResponsiveAppShell
      eyebrow="STYLECIRCLE FEED"
      title="Your Fashion Feed"
      subtitle="Editorial lookbooks, real wardrobe formulas, and creator inspiration."
      headerActions={
        <Pressable
          onPress={() => router.push('/(tabs)/create')}
          style={styles.createPill}
        >
          <Text style={styles.createPillText}>+ New Post</Text>
        </Pressable>
      }
    >
      {/* For You / Following Tabs */}
      <View style={styles.tabsRow}>
        <Pressable
          onPress={() => setActiveTab('forYou')}
          style={[styles.tabBtn, activeTab === 'forYou' && styles.tabBtnActive]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'forYou' && styles.tabTextActive,
            ]}
          >
            For You
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('following')}
          style={[
            styles.tabBtn,
            activeTab === 'following' && styles.tabBtnActive,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'following' && styles.tabTextActive,
            ]}
          >
            Following
          </Text>
        </Pressable>
      </View>

      {/* Quick Occasion Filter Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.occasionRow}
      >
        {['All', 'Casual', 'Workwear', 'Festive', 'Evening'].map((occ) => {
          const active = occasionFilter === occ;
          return (
            <Pressable
              key={occ}
              onPress={() => setOccasionFilter(occ)}
              style={[styles.occChip, active && styles.occChipActive]}
            >
              <Text
                style={[styles.occText, active && styles.occTextActive]}
              >
                {occ}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Daily Teen Fit Poll */}
      <View style={styles.pollCard}>
        <BadgePill label="Daily Fit Poll" tone="champagne" />
        <Text style={styles.pollQuestion}>
          Which campus weekend vibe wins today?
        </Text>
        <View style={styles.pollOptions}>
          {(
            [
              ['a', 'Cropped Jacket + Vintage Denim + Sneakers', 62],
              ['b', 'Oversized Linen Blazer + Wide Trousers', 38],
            ] as const
          ).map(([key, label, basePct]) => {
            const selected = pollVote === key;
            const pct =
              pollVote === null
                ? basePct
                : selected
                ? Math.min(99, basePct + 2)
                : Math.max(1, basePct - 2);
            return (
              <Pressable
                key={key}
                onPress={() => setPollVote(key)}
                style={[styles.pollBtn, selected && styles.pollBtnActive]}
              >
                <Text
                  style={[
                    styles.pollBtnText,
                    selected && styles.pollBtnTextActive,
                  ]}
                >
                  {label}
                </Text>
                {pollVote !== null ? (
                  <Text
                    style={[
                      styles.pollPct,
                      selected && styles.pollBtnTextActive,
                    ]}
                  >
                    {pct}%
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Stories Row */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionTop}>
          <Text style={styles.sectionTitle}>Creator Stories</Text>
          <Text style={styles.sectionHint}>Tap any circle to view</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storiesRow}
        >
          {stories.map((story, idx) => (
            <Pressable
              key={story.id}
              onPress={() => handleOpenStory(idx)}
              style={styles.storyItem}
            >
              <View
                style={[
                  styles.storyRing,
                  story.hasUnseen && styles.storyRingUnseen,
                  story.isExpired && styles.storyRingExpired,
                ]}
              >
                <Image
                  source={resolvePostMediaSource(story.mediaKey)}
                  style={styles.storyThumb}
                  resizeMode="cover"
                />
              </View>
              <Text style={styles.storyUser} numberOfLines={1}>
                {story.username}
              </Text>
              <Text style={styles.storyLabel} numberOfLines={1}>
                {story.isExpired ? 'Expired' : story.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Trending Outfits Strip */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionTop}>
          <BadgePill label="Trending Outfits" tone="blush" />
          <Pressable onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.seeAllLink}>Explore All →</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.trendingRow}
        >
          {TRENDING_FORMULAS.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push(`/post/${item.postId}` as never)}
              style={styles.trendingCard}
            >
              <Image
                source={resolvePostMediaSource(item.mediaKey)}
                style={styles.trendingImg}
                resizeMode="cover"
              />
              <View style={styles.trendingMeta}>
                <Text style={styles.trendingTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.trendingSub}>{item.subtitle}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* This or That Outfit Battle */}
      <View style={styles.pollCard}>
        <BadgePill label="This or That · Outfit Battle" tone="blush" />
        <Text style={styles.pollQuestion}>
          Tap your favourite look for Friday night:
        </Text>
        <View style={styles.battleRow}>
          {(
            [
              ['left', 'ivory-blazer', 'Ivory Blazer Look', 58],
              ['right', 'evening-silk', 'Champagne Satin', 42],
            ] as const
          ).map(([side, mediaKey, label, basePct]) => {
            const picked = battleVote === side;
            const pct =
              battleVote === null
                ? basePct
                : picked
                ? Math.min(99, basePct + 3)
                : Math.max(1, basePct - 3);
            return (
              <Pressable
                key={side}
                onPress={() => setBattleVote(side)}
                style={[styles.battleCard, picked && styles.battleCardActive]}
              >
                <Image
                  source={resolvePostMediaSource(mediaKey)}
                  style={styles.battleImg}
                  resizeMode="cover"
                />
                <View style={styles.battleBody}>
                  <Text style={styles.battleLabel}>{label}</Text>
                  {battleVote !== null ? (
                    <Text style={styles.battlePct}>{pct}% votes</Text>
                  ) : (
                    <Text style={styles.battleHint}>Tap to vote</Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Feed Posts */}
      {visiblePosts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No posts in Following yet</Text>
          <Text style={styles.emptyBody}>
            Follow fashion creators from the For You feed or Explore to build
            your curated Following stream.
          </Text>
          <Pressable
            onPress={() => setActiveTab('forYou')}
            style={styles.emptyBtn}
          >
            <Text style={styles.emptyBtnText}>Switch to For You</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.feedStack}>
          {visiblePosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onOpenComments={(target) => setCommentPost(target)}
            />
          ))}
        </View>
      )}

      <StoryViewerModal
        stories={stories}
        activeIndex={activeStoryIndex}
        onChangeIndex={(nextIdx) => {
          setActiveStoryIndex(nextIdx);
          if (stories[nextIdx]) {
            markStoryViewed(stories[nextIdx].id);
          }
        }}
        onClose={() => setActiveStoryIndex(null)}
      />

      <CommentsModal
        post={commentPost}
        onClose={() => setCommentPost(null)}
      />
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  createPill: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
  },
  createPillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    padding: 4,
    alignSelf: 'flex-start',
  },
  tabBtn: {
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 8,
  },
  tabBtnActive: {
    backgroundColor: Colors.deepCharcoal,
  },
  tabText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.charcoalMuted,
  },
  tabTextActive: {
    color: Colors.warmIvory,
  },
  occasionRow: {
    gap: Spacing.xs + 2,
  },
  occChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 7,
  },
  occChipActive: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.champagne,
  },
  occText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.charcoalMuted,
  },
  occTextActive: {
    color: Colors.deepCharcoal,
    fontWeight: '700',
  },
  pollCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.sm + 2,
    ...Shadows.soft,
  },
  pollQuestion: {
    fontFamily: Typography.serifFamily,
    fontSize: 19,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  pollOptions: {
    gap: Spacing.xs + 2,
  },
  pollBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  pollBtnActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  pollBtnText: {
    flex: 1,
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  pollBtnTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  pollPct: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.champagne,
    marginLeft: Spacing.sm,
  },
  battleRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  battleCard: {
    flex: 1,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    overflow: 'hidden',
  },
  battleCardActive: {
    borderColor: Colors.deepCharcoal,
    backgroundColor: Colors.softBlush,
  },
  battleImg: {
    width: '100%',
    height: 150,
  },
  battleBody: {
    padding: Spacing.sm + 2,
    gap: 2,
  },
  battleLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  battlePct: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.champagne,
  },
  battleHint: {
    fontFamily: Typography.sansFamily,
    fontSize: 11,
    color: Colors.charcoalMuted,
  },
  sectionCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    ...Shadows.soft,
  },
  sectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 19,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  sectionHint: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalSubtle,
  },
  seeAllLink: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  storiesRow: {
    gap: Spacing.md,
  },
  storyItem: {
    width: 78,
    alignItems: 'center',
  },
  storyRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
    borderWidth: 2,
    borderColor: Colors.blushBorder,
  },
  storyRingUnseen: {
    borderColor: Colors.champagne,
  },
  storyRingExpired: {
    borderColor: Colors.charcoalSubtle,
    opacity: 0.65,
  },
  storyThumb: {
    width: '100%',
    height: '100%',
    borderRadius: 31,
  },
  storyUser: {
    marginTop: 5,
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  storyLabel: {
    fontFamily: Typography.sansFamily,
    fontSize: 10.5,
    color: Colors.charcoalMuted,
  },
  trendingRow: {
    gap: Spacing.md,
  },
  trendingCard: {
    width: 175,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    overflow: 'hidden',
  },
  trendingImg: {
    width: '100%',
    height: 118,
  },
  trendingMeta: {
    padding: Spacing.sm + 2,
  },
  trendingTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  trendingSub: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.champagne,
  },
  feedStack: {
    gap: Spacing.xl,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.soft,
  },
  emptyTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  emptyBody: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: Spacing.lg,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  emptyBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
});
