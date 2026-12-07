import React, { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { BadgePill } from '@/components/ui/BadgePill';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

export default function CreatorProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ username?: string }>();
  const { creators, posts, toggleFollowCreator } = useStyleCircleStore();

  const creator = creators.find(
    (c) =>
      c.username.toLowerCase() ===
      String(params.username ?? '').toLowerCase(),
  );

  const creatorPosts = useMemo(
    () =>
      creator ? posts.filter((p) => p.creator.id === creator.id) : [],
    [creator, posts],
  );

  if (!creator) {
    return (
      <ResponsiveAppShell
        showBack
        eyebrow="CREATOR PROFILE"
        title="Creator Not Found"
        subtitle="Return to Explore to discover active STYLECIRCLE creators."
      >
        <View />
      </ResponsiveAppShell>
    );
  }

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="CREATOR PROFILE"
      title={creator.fullName}
      subtitle={`@${creator.username} · ${creator.styleTag}`}
    >
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{creator.initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{creator.fullName}</Text>
            <Text style={styles.handle}>@{creator.username}</Text>
            <Text style={styles.stats}>
              {creator.followersCount.toLocaleString()} followers ·{' '}
              {creator.followingCount} following · {creatorPosts.length} posts
            </Text>
          </View>
        </View>

        <Text style={styles.bio}>{creator.bio}</Text>

        <View style={styles.tagsRow}>
          {creator.interests.map((tag) => (
            <BadgePill key={tag} label={tag} tone="blush" />
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => toggleFollowCreator(creator.id)}
            style={[
              styles.followBtn,
              creator.isFollowing && styles.followingBtn,
            ]}
          >
            <Text
              style={[
                styles.followText,
                creator.isFollowing && styles.followingText,
              ]}
            >
              {creator.isFollowing ? 'Following' : 'Follow Creator'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/messages')}
            style={styles.msgBtn}
          >
            <Text style={styles.msgText}>Message</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.grid}>
        {creatorPosts.map((post) => (
          <Pressable
            key={post.id}
            onPress={() => router.push(`/post/${post.id}` as never)}
            style={styles.gridItem}
          >
            <Image
              source={resolvePostMediaSource(post.mediaKeys[0])}
              style={styles.gridImg}
              resizeMode="cover"
            />
          </Pressable>
        ))}
      </View>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
    ...Shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.softBlush,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  name: {
    fontFamily: Typography.serifFamily,
    fontSize: 23,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  handle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.champagne,
  },
  stats: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  bio: {
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.deepCharcoal,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  followBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  followingBtn: {
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
  },
  followText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  followingText: {
    color: Colors.deepCharcoal,
  },
  msgBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  msgText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  gridItem: {
    width: '31.5%',
    height: 170,
    borderRadius: Radii.md,
    overflow: 'hidden',
    backgroundColor: Colors.softBlush,
  },
  gridImg: {
    width: '100%',
    height: '100%',
  },
});
