import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

type SearchTab = 'All' | 'Posts' | 'People' | 'Collections' | 'Communities';

const TABS: SearchTab[] = ['All', 'Posts', 'People', 'Collections', 'Communities'];

export default function SearchResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const {
    posts,
    creators,
    collections,
    communities,
    toggleFollowCreator,
    toggleJoinCommunity,
    addSearchQuery,
  } = useStyleCircleStore();

  const [query, setQuery] = useState(
    typeof params.q === 'string' ? params.q : '',
  );
  const [activeTab, setActiveTab] = useState<SearchTab>('All');

  const q = query.trim().toLowerCase();

  const matchingPosts = useMemo(
    () =>
      posts.filter((p) => {
        if (!q) return true;
        return [p.caption, p.category, p.occasion, p.creator.username, ...p.hashtags]
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [posts, q],
  );

  const matchingCreators = useMemo(
    () =>
      creators.filter((c) => {
        if (!q) return true;
        return [c.fullName, c.username, c.styleTag, c.bio]
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [creators, q],
  );

  const matchingCollections = useMemo(
    () =>
      collections.filter((b) => {
        if (!q) return true;
        return [b.name, b.description].join(' ').toLowerCase().includes(q);
      }),
    [collections, q],
  );

  const matchingCommunities = useMemo(
    () =>
      communities.filter((g) => {
        if (!q) return true;
        return [g.name, g.description, g.category].join(' ').toLowerCase().includes(q);
      }),
    [communities, q],
  );

  const showPosts = activeTab === 'All' || activeTab === 'Posts';
  const showPeople = activeTab === 'All' || activeTab === 'People';
  const showCollections = activeTab === 'All' || activeTab === 'Collections';
  const showCommunities = activeTab === 'All' || activeTab === 'Communities';

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="SEARCH RESULTS"
      title={query ? `Results for "${query}"` : 'Search STYLECIRCLE'}
      subtitle="Explore matching fashion posts, creators, collections, and communities."
    >
      <View style={styles.searchCard}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => addSearchQuery(query)}
          placeholder="Search posts, #hashtags, creators, or groups..."
          placeholderTextColor={Colors.charcoalSubtle}
          style={styles.searchInput}
        />
      </View>

      <View style={styles.tabsRow}>
        {TABS.map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabChip, activeTab === tab && styles.tabChipActive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.tabTextActive,
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      {showPeople && matchingCreators.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            People ({matchingCreators.length})
          </Text>
          <View style={styles.listGap}>
            {matchingCreators.map((c) => (
              <View key={c.id} style={styles.rowBetween}>
                <Pressable
                  onPress={() => router.push(`/profile/${c.username}` as never)}
                  style={styles.rowLeft}
                >
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{c.initials}</Text>
                  </View>
                  <View>
                    <Text style={styles.itemTitle}>{c.fullName}</Text>
                    <Text style={styles.itemSub}>
                      @{c.username} · {c.styleTag}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => toggleFollowCreator(c.id)}
                  style={[styles.pillBtn, c.isFollowing && styles.pillBtnMuted]}
                >
                  <Text
                    style={[
                      styles.pillBtnText,
                      c.isFollowing && styles.pillBtnTextDark,
                    ]}
                  >
                    {c.isFollowing ? 'Following' : 'Follow'}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {showPosts && matchingPosts.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Posts ({matchingPosts.length})</Text>
          <View style={styles.listGap}>
            {matchingPosts.map((post) => (
              <Pressable
                key={post.id}
                onPress={() => router.push(`/post/${post.id}` as never)}
                style={styles.postRow}
              >
                <Image
                  source={
                    post.customImageUris?.[0]
                      ? { uri: post.customImageUris[0] }
                      : resolvePostMediaSource(post.mediaKeys[0])
                  }
                  style={styles.postThumb}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle} numberOfLines={2}>
                    {post.caption}
                  </Text>
                  <Text style={styles.itemSub}>
                    @{post.creator.username} · {post.category} ·{' '}
                    {post.likesCount} likes
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {showCollections && matchingCollections.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            Collections ({matchingCollections.length})
          </Text>
          <View style={styles.listGap}>
            {matchingCollections.map((board) => (
              <Pressable
                key={board.id}
                onPress={() => router.push('/saved')}
                style={styles.rowBetween}
              >
                <View>
                  <Text style={styles.itemTitle}>{board.name}</Text>
                  <Text style={styles.itemSub}>{board.description}</Text>
                </View>
                <Text style={styles.itemSub}>{board.postIds.length} items</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {showCommunities && matchingCommunities.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            Communities ({matchingCommunities.length})
          </Text>
          <View style={styles.listGap}>
            {matchingCommunities.map((comm) => (
              <View key={comm.id} style={styles.rowBetween}>
                <Pressable
                  onPress={() => router.push('/communities')}
                  style={{ flex: 1 }}
                >
                  <Text style={styles.itemTitle}>{comm.name}</Text>
                  <Text style={styles.itemSub}>
                    {comm.membersCount.toLocaleString()} members · {comm.category}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => toggleJoinCommunity(comm.id)}
                  style={[styles.pillBtn, comm.isJoined && styles.pillBtnMuted]}
                >
                  <Text
                    style={[
                      styles.pillBtnText,
                      comm.isJoined && styles.pillBtnTextDark,
                    ]}
                  >
                    {comm.isJoined ? 'Joined' : 'Join'}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {matchingPosts.length === 0 &&
      matchingCreators.length === 0 &&
      matchingCollections.length === 0 &&
      matchingCommunities.length === 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.itemTitle}>No results found</Text>
          <Text style={styles.itemSub}>
            Try another keyword like Ivory, Saree, Minimalist, or Denim.
          </Text>
        </View>
      ) : null}
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  searchCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.md,
  },
  searchInput: {
    height: 44,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.lg,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  tabChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 7,
  },
  tabChipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  tabText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  tabTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.soft,
  },
  sectionTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  listGap: {
    gap: Spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  postRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  postThumb: {
    width: 60,
    height: 60,
    borderRadius: Radii.sm,
    backgroundColor: Colors.softBlush,
  },
  itemTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  itemSub: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  pillBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  pillBtnMuted: {
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
  },
  pillBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  pillBtnTextDark: {
    color: Colors.deepCharcoal,
  },
});
