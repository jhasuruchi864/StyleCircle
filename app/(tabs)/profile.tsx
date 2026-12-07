import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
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

type ProfileTab = 'Posts' | 'Collections' | 'Wardrobe' | 'Tagged';

export default function MyProfileScreen() {
  const router = useRouter();
  const {
    profile,
    posts,
    creators,
    collections,
    wardrobeItems,
    toggleFollowCreator,
  } = useStyleCircleStore();

  const [activeTab, setActiveTab] = useState<ProfileTab>('Posts');
  const [followModalMode, setFollowModalMode] = useState<
    'followers' | 'following' | null
  >(null);
  const [followSearch, setFollowSearch] = useState('');

  const myPosts = useMemo(
    () => posts.filter((p) => p.creator.id === 'creator-self'),
    [posts],
  );
  const taggedPosts = useMemo(
    () =>
      posts.filter((p) =>
        p.mentions.some((m) =>
          m.toLowerCase().includes(profile.username.toLowerCase()),
        ),
      ),
    [posts, profile.username],
  );
  const followingCreators = useMemo(
    () => creators.filter((c) => c.isFollowing),
    [creators],
  );

  const modalUsers = useMemo(() => {
    const base =
      followModalMode === 'following' ? followingCreators : creators;
    const q = followSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((c) =>
      `${c.fullName} ${c.username}`.toLowerCase().includes(q),
    );
  }, [followModalMode, followingCreators, creators, followSearch]);

  return (
    <ResponsiveAppShell
      eyebrow="CREATOR PROFILE"
      title={profile.fullName}
      subtitle={`@${profile.username}`}
      headerActions={
        <Pressable
          onPress={() => router.push('/profile/edit' as never)}
          style={styles.editProfileBtn}
        >
          <Text style={styles.editProfileText}>Edit Profile</Text>
        </Pressable>
      }
    >
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <Image
          source={
            profile.coverUri
              ? { uri: profile.coverUri }
              : resolvePostMediaSource('ivory-blazer')
          }
          style={styles.coverImg}
          resizeMode="cover"
        />

        <View style={styles.profileBody}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarCircle}>
              {profile.avatarUri ? (
                <Image
                  source={{ uri: profile.avatarUri }}
                  style={styles.avatarImg}
                />
              ) : (
                <Text style={styles.avatarInitials}>
                  {profile.fullName.slice(0, 2).toUpperCase()}
                </Text>
              )}
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>{myPosts.length}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              <Pressable
                onPress={() => {
                  setFollowSearch('');
                  setFollowModalMode('followers');
                }}
                style={styles.statBox}
              >
                <Text style={styles.statNum}>{creators.length}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setFollowSearch('');
                  setFollowModalMode('following');
                }}
                style={styles.statBox}
              >
                <Text style={styles.statNum}>{followingCreators.length}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.displayName}>{profile.fullName}</Text>
          <Text style={styles.handle}>@{profile.username}</Text>
          <Text style={styles.bio}>{profile.bio}</Text>

          <View style={styles.interestsWrap}>
            <BadgePill label="🔥 3-Day Fit Streak" tone="champagne" />
            <BadgePill label="Campus Stylist" tone="charcoal" />
            {profile.interests.map((tag) => (
              <BadgePill key={tag} label={tag} tone="blush" />
            ))}
          </View>

          <View style={styles.quickButtons}>
            <Pressable
              onPress={() => router.push('/profile/edit' as never)}
              style={styles.secondaryAction}
            >
              <Text style={styles.secondaryActionText}>Edit Profile</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/saved')}
              style={styles.secondaryAction}
            >
              <Text style={styles.secondaryActionText}>Saved Collections</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/settings')}
              style={styles.secondaryAction}
            >
              <Text style={styles.secondaryActionText}>Settings</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Profile Tabs */}
      <View style={styles.tabsRow}>
        {(['Posts', 'Collections', 'Wardrobe', 'Tagged'] as const).map(
          (tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabBtn,
                activeTab === tab && styles.tabBtnActive,
              ]}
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
          ),
        )}
      </View>

      {activeTab === 'Posts' ? (
        myPosts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No posts published yet</Text>
            <Text style={styles.emptyBody}>
              Share your first fashion lookbook from Create Post Studio.
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/create')}
              style={styles.ctaBtn}
            >
              <Text style={styles.ctaBtnText}>Create Your First Post</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.gridWrap}>
            {myPosts.map((post) => (
              <Pressable
                key={post.id}
                onPress={() => router.push(`/post/${post.id}` as never)}
                style={styles.gridItem}
              >
                <Image
                  source={
                    post.customImageUris?.[0]
                      ? { uri: post.customImageUris[0] }
                      : resolvePostMediaSource(post.mediaKeys[0])
                  }
                  style={styles.gridImg}
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </View>
        )
      ) : null}

      {activeTab === 'Collections' ? (
        <View style={{ gap: Spacing.md }}>
          {collections.map((board) => (
            <Pressable
              key={board.id}
              onPress={() => router.push('/saved')}
              style={styles.listCard}
            >
              <View>
                <Text style={styles.listTitle}>{board.name}</Text>
                <Text style={styles.listSub}>
                  {board.postIds.length} saved posts ·{' '}
                  {board.isPrivate ? 'Private' : 'Public'}
                </Text>
              </View>
              <Text style={styles.linkText}>Open →</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {activeTab === 'Wardrobe' ? (
        wardrobeItems.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Wardrobe Showcase Empty</Text>
            <Text style={styles.emptyBody}>
              Items you upload to Digital Wardrobe can be showcased here.
            </Text>
            <Pressable
              onPress={() => router.push('/wardrobe/add' as never)}
              style={styles.ctaBtn}
            >
              <Text style={styles.ctaBtnText}>Add Clothing Item</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.gridWrap}>
            {wardrobeItems.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/wardrobe/${item.id}` as never)}
                style={styles.gridItem}
              >
                <Image
                  source={{ uri: item.imageUris[0] }}
                  style={styles.gridImg}
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </View>
        )
      ) : null}

      {activeTab === 'Tagged' ? (
        taggedPosts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No tagged posts</Text>
            <Text style={styles.emptyBody}>
              Looks where creators mention @{profile.username} will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.gridWrap}>
            {taggedPosts.map((post) => (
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
        )
      ) : null}

      {/* Followers / Following Modal */}
      <Modal
        visible={followModalMode !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setFollowModalMode(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {followModalMode === 'following' ? 'Following' : 'Followers'}
              </Text>
              <Pressable onPress={() => setFollowModalMode(null)}>
                <Text style={styles.linkText}>Close</Text>
              </Pressable>
            </View>

            <TextInput
              value={followSearch}
              onChangeText={setFollowSearch}
              placeholder="Search people..."
              placeholderTextColor={Colors.charcoalSubtle}
              style={styles.searchInput}
            />

            <ScrollView style={{ maxHeight: 340 }}>
              {modalUsers.length === 0 ? (
                <Text style={styles.emptyBody}>No matching accounts.</Text>
              ) : (
                <View style={{ gap: Spacing.md }}>
                  {modalUsers.map((creator) => (
                    <View key={creator.id} style={styles.userRow}>
                      <Pressable
                        onPress={() => {
                          setFollowModalMode(null);
                          router.push(`/profile/${creator.username}` as never);
                        }}
                        style={styles.userLeft}
                      >
                        <View style={styles.miniAvatar}>
                          <Text style={styles.miniAvatarText}>
                            {creator.initials}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.listTitle}>
                            {creator.fullName}
                          </Text>
                          <Text style={styles.listSub}>
                            @{creator.username}
                          </Text>
                        </View>
                      </Pressable>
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
                          {creator.isFollowing ? 'Following' : 'Follow'}
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  editProfileBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  editProfileText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  profileCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.card,
  },
  coverImg: {
    width: '100%',
    height: 150,
    backgroundColor: Colors.softBlush,
  },
  profileBody: {
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -48,
    marginBottom: Spacing.xs,
  },
  avatarCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 3,
    borderColor: Colors.white,
    backgroundColor: Colors.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...Shadows.soft,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarInitials: {
    fontFamily: Typography.serifFamily,
    fontSize: 24,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    backgroundColor: Colors.warmIvory,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
  },
  statBox: {
    alignItems: 'center',
  },
  statNum: {
    fontFamily: Typography.serifFamily,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  statLabel: {
    fontFamily: Typography.sansFamily,
    fontSize: 11,
    color: Colors.charcoalMuted,
  },
  displayName: {
    fontFamily: Typography.serifFamily,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  handle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.champagne,
  },
  bio: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  interestsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  quickButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  secondaryAction: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 8,
  },
  secondaryActionText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  tabBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },
  tabBtnActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  tabText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  tabTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 21,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  emptyBody: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  ctaBtn: {
    marginTop: Spacing.xs,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  ctaBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  gridItem: {
    width: '31.5%',
    height: 155,
    borderRadius: Radii.md,
    overflow: 'hidden',
    backgroundColor: Colors.softBlush,
  },
  gridImg: {
    width: '100%',
    height: '100%',
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
  },
  listTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  listSub: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  linkText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.champagne,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(57, 45, 48, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  searchInput: {
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.lg,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  userLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  miniAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAvatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  followBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  followingBtn: {
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
  },
  followText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  followingText: {
    color: Colors.deepCharcoal,
  },
});
