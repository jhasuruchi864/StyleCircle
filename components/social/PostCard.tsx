import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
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

interface PostCardProps {
  post: FashionPost;
  onOpenComments: (post: FashionPost) => void;
}

export function PostCard({ post, onOpenComments }: PostCardProps) {
  const router = useRouter();
  const {
    collections,
    toggleLikePost,
    toggleSavePost,
    toggleFollowCreator,
    muteCreator,
    reportPost,
    addSearchQuery,
  } = useStyleCircleStore();

  const [mediaIndex, setMediaIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [savePickerOpen, setSavePickerOpen] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [vibeCounts, setVibeCounts] = useState({
    fire: 18,
    aesthetic: 24,
    clean: 11,
  });
  const [myVibe, setMyVibe] = useState<'fire' | 'aesthetic' | 'clean' | null>(
    null,
  );
  const [myRating, setMyRating] = useState<number | null>(null);
  const [ratingSum, setRatingSum] = useState(48);
  const [ratingCount, setRatingCount] = useState(10);

  const handleRate = (stars: number) => {
    if (myRating === stars) {
      setRatingSum((s) => s - stars);
      setRatingCount((c) => Math.max(1, c - 1));
      setMyRating(null);
      return;
    }
    if (myRating !== null) {
      setRatingSum((s) => s - myRating + stars);
    } else {
      setRatingSum((s) => s + stars);
      setRatingCount((c) => c + 1);
    }
    setMyRating(stars);
  };

  const avgRating = (ratingSum / Math.max(1, ratingCount)).toFixed(1);

  const toggleVibe = (key: 'fire' | 'aesthetic' | 'clean') => {
    setVibeCounts((prev) => {
      const next = { ...prev };
      if (myVibe === key) {
        next[key] = Math.max(0, next[key] - 1);
      } else {
        if (myVibe) next[myVibe] = Math.max(0, next[myVibe] - 1);
        next[key] = next[key] + 1;
      }
      return next;
    });
    setMyVibe((prev) => (prev === key ? null : key));
  };

  const mediaList =
    post.customImageUris && post.customImageUris.length > 0
      ? post.customImageUris.map((uri) => ({ uri }))
      : post.mediaKeys.map((key) => resolvePostMediaSource(key));

  const safeIndex = Math.min(mediaIndex, Math.max(0, mediaList.length - 1));
  const totalMedia = mediaList.length;

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 2400);
  };

  const handleCopyLink = () => {
    const link = `https://stylecircle.app/post/${post.id}`;
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard
    ) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    setMenuOpen(false);
    showToast('Post link copied to clipboard.');
  };

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() =>
            router.push(`/profile/${post.creator.username}` as never)
          }
          style={styles.creatorRow}
        >
          <View style={styles.avatar}>
            {post.creator.avatarUrl ? (
              <Image
                source={{ uri: post.creator.avatarUrl }}
                style={styles.avatarImg}
              />
            ) : (
              <Text style={styles.avatarText}>{post.creator.initials}</Text>
            )}
          </View>
          <View style={styles.creatorMeta}>
            <View style={styles.nameRow}>
              <Text style={styles.username}>{post.creator.username}</Text>
              {post.creator.isVerifiedCreator ? (
                <View style={styles.verifiedDot}>
                  <Text style={styles.verifiedCheck}>✓</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.subMeta}>
              {post.creator.styleTag} · {post.createdAtLabel}
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerRight}>
          {post.creator.id !== 'creator-self' ? (
            <Pressable
              onPress={() => toggleFollowCreator(post.creator.id)}
              style={[
                styles.followBtn,
                post.creator.isFollowing && styles.followingBtn,
              ]}
            >
              <Text
                style={[
                  styles.followBtnText,
                  post.creator.isFollowing && styles.followingBtnText,
                ]}
              >
                {post.creator.isFollowing ? 'Following' : 'Follow'}
              </Text>
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => setMenuOpen((prev) => !prev)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="More options"
            style={styles.moreBtn}
          >
            <Text style={styles.moreDots}>•••</Text>
          </Pressable>
        </View>
      </View>

      {/* More Menu Dropdown */}
      {menuOpen ? (
        <View style={styles.menuDrawer}>
          <Pressable
            onPress={() => {
              toggleSavePost(post.id);
              setMenuOpen(false);
              showToast(
                post.isSaved ? 'Removed from Saved' : 'Saved to Collection',
              );
            }}
            style={styles.menuItem}
          >
            <Text style={styles.menuItemText}>
              {post.isSaved ? 'Remove from Saved' : 'Save Post'}
            </Text>
          </Pressable>
          <Pressable onPress={handleCopyLink} style={styles.menuItem}>
            <Text style={styles.menuItemText}>Copy Link</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              muteCreator(post.creator.id);
              setMenuOpen(false);
            }}
            style={styles.menuItem}
          >
            <Text style={styles.menuItemText}>
              Mute @{post.creator.username}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              reportPost(post.id);
              setMenuOpen(false);
            }}
            style={styles.menuItem}
          >
            <Text style={[styles.menuItemText, { color: Colors.error }]}>
              Report Post
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Media Carousel */}
      <Pressable
        onPress={() => router.push(`/post/${post.id}` as never)}
        style={styles.mediaWrap}
        accessibilityLabel={post.altText}
      >
        <Image
          source={mediaList[safeIndex]}
          style={[
            styles.mediaImage,
            post.aspectRatio === 'square' && styles.mediaSquare,
            post.aspectRatio === 'tall' && styles.mediaTall,
          ]}
          resizeMode="cover"
          accessibilityLabel={post.altText}
        />

        {totalMedia > 1 ? (
          <>
            <View style={styles.mediaCounter}>
              <Text style={styles.mediaCounterText}>
                {safeIndex + 1} / {totalMedia}
              </Text>
            </View>
            {safeIndex > 0 ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  setMediaIndex((i) => Math.max(0, i - 1));
                }}
                style={[styles.carouselArrow, styles.arrowLeft]}
                accessibilityLabel="Previous image"
              >
                <Text style={styles.arrowChar}>‹</Text>
              </Pressable>
            ) : null}
            {safeIndex < totalMedia - 1 ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  setMediaIndex((i) => Math.min(totalMedia - 1, i + 1));
                }}
                style={[styles.carouselArrow, styles.arrowRight]}
                accessibilityLabel="Next image"
              >
                <Text style={styles.arrowChar}>›</Text>
              </Pressable>
            ) : null}
            <View style={styles.dotsRow}>
              {mediaList.map((_, idx) => (
                <View
                  key={idx}
                  style={[styles.dot, idx === safeIndex && styles.dotActive]}
                />
              ))}
            </View>
          </>
        ) : null}
      </Pressable>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <View style={styles.actionsLeft}>
          <Pressable
            onPress={() => toggleLikePost(post.id)}
            style={[styles.actionBtn, post.isLiked && styles.actionBtnActive]}
          >
            <Text style={styles.actionText}>
              {post.isLiked ? '♥ Liked' : '♡ Like'} ({post.likesCount})
            </Text>
          </Pressable>

          {post.allowComments ? (
            <Pressable
              onPress={() => onOpenComments(post)}
              style={styles.actionBtn}
            >
              <Text style={styles.actionText}>
                Comment ({post.commentsCount})
              </Text>
            </Pressable>
          ) : null}

          {post.allowSharing ? (
            <Pressable onPress={handleCopyLink} style={styles.actionBtn}>
              <Text style={styles.actionText}>Share</Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={() => {
            if (post.isSaved) {
              toggleSavePost(post.id);
              showToast('Removed from Saved');
            } else {
              setSavePickerOpen((v) => !v);
            }
          }}
          style={[styles.saveBtn, post.isSaved && styles.saveBtnActive]}
        >
          <Text
            style={[
              styles.saveBtnText,
              post.isSaved && styles.saveBtnTextActive,
            ]}
          >
            {post.isSaved ? 'Saved' : 'Save'}
          </Text>
        </Pressable>
      </View>

      {savePickerOpen ? (
        <View style={styles.savePickerBox}>
          <Text style={styles.savePickerTitle}>Save to Collection:</Text>
          <View style={styles.savePickerList}>
            {collections.map((board) => (
              <Pressable
                key={board.id}
                onPress={() => {
                  toggleSavePost(post.id, board.id);
                  setSavePickerOpen(false);
                  showToast(`Saved to "${board.name}"`);
                }}
                style={styles.savePickerChip}
              >
                <Text style={styles.savePickerChipText}>{board.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {actionToast ? (
        <Text style={styles.toastText}>{actionToast}</Text>
      ) : null}

      {/* Teen Fit-Check Vibe Reactions */}
      <View style={styles.vibeRow}>
        {(
          [
            ['fire', '🔥 Fire'],
            ['aesthetic', '✨ Aesthetic'],
            ['clean', '💯 Clean'],
          ] as const
        ).map(([key, label]) => {
          const active = myVibe === key;
          return (
            <Pressable
              key={key}
              onPress={() => toggleVibe(key)}
              style={[styles.vibeChip, active && styles.vibeChipActive]}
            >
              <Text
                style={[styles.vibeText, active && styles.vibeTextActive]}
              >
                {label} · {vibeCounts[key]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 5-Star Outfit Rating */}
      <View style={styles.ratingRow}>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = myRating !== null && star <= myRating;
            return (
              <Pressable
                key={star}
                onPress={() => handleRate(star)}
                hitSlop={4}
                accessibilityLabel={`Rate ${star} stars`}
              >
                <Text
                  style={[styles.starIcon, filled && styles.starIconFilled]}
                >
                  {filled ? '★' : '☆'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.ratingMeta}>
          ★ {avgRating} ({ratingCount})
          {myRating !== null ? ` · Your rating: ${myRating}/5` : ''}
        </Text>
      </View>

      {/* Caption, Hashtags & Tagged Items */}
      <View style={styles.details}>
        <Text style={styles.caption}>
          <Text style={styles.captionAuthor}>{post.creator.username} </Text>
          {post.caption}
        </Text>

        {post.hashtags.length > 0 ? (
          <View style={styles.tagRow}>
            {post.hashtags.map((tag) => (
              <Pressable
                key={tag}
                onPress={() => {
                  addSearchQuery(tag);
                  router.push({
                    pathname: '/search' as never,
                    params: { q: tag },
                  } as never);
                }}
              >
                <Text style={styles.hashtagText}>{tag}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {post.outfitTags.length > 0 ? (
          <View style={styles.outfitTagsWrap}>
            {post.outfitTags.map((item) => (
              <View key={item} style={styles.outfitTagChip}>
                <Text style={styles.outfitTagText}>{item}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {post.commentsCount > 0 ? (
          <Pressable onPress={() => onOpenComments(post)}>
            <Text style={styles.viewComments}>
              View all {post.commentsCount} comment
              {post.commentsCount === 1 ? '' : 's'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  creatorRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.softBlush,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  creatorMeta: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  username: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  verifiedDot: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: Colors.champagne,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedCheck: {
    fontSize: 9,
    color: Colors.white,
    fontWeight: '700',
  },
  subMeta: {
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.charcoalMuted,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  followBtn: {
    backgroundColor: Colors.deepCharcoal,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  followingBtn: {
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
  },
  followBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  followingBtnText: {
    color: Colors.deepCharcoal,
  },
  moreBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  moreDots: {
    fontSize: 13,
    letterSpacing: 1,
    color: Colors.charcoalMuted,
  },
  menuDrawer: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    overflow: 'hidden',
  },
  menuItem: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.blushBorder,
  },
  menuItemText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  mediaWrap: {
    position: 'relative',
    backgroundColor: Colors.softBlush,
  },
  mediaImage: {
    width: '100%',
    height: 400,
  },
  mediaSquare: {
    height: 360,
  },
  mediaTall: {
    height: 440,
  },
  mediaCounter: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(57, 45, 48, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  mediaCounterText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.white,
  },
  carouselArrow: {
    position: 'absolute',
    top: '46%',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(248, 241, 237, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLeft: {
    left: Spacing.md,
  },
  arrowRight: {
    right: Spacing.md,
  },
  arrowChar: {
    fontSize: 20,
    lineHeight: 22,
    color: Colors.deepCharcoal,
    fontWeight: '700',
  },
  dotsRow: {
    position: 'absolute',
    bottom: Spacing.md,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  dotActive: {
    width: 16,
    backgroundColor: Colors.white,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  actionsLeft: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  actionBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  actionBtnActive: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.dustyRose,
  },
  actionText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  saveBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 6,
  },
  saveBtnActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  saveBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  saveBtnTextActive: {
    color: Colors.warmIvory,
  },
  toastText: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs + 2,
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.success,
  },
  savePickerBox: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.md,
    gap: Spacing.xs + 2,
  },
  savePickerTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  savePickerList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  savePickerChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  savePickerChipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  vibeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  vibeChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  vibeChipActive: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.champagne,
  },
  vibeText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    color: Colors.charcoalMuted,
  },
  vibeTextActive: {
    color: Colors.deepCharcoal,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs + 2,
    gap: Spacing.sm,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  starIcon: {
    fontSize: 18,
    color: Colors.charcoalSubtle,
  },
  starIconFilled: {
    color: Colors.champagne,
  },
  ratingMeta: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  details: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm + 2,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  caption: {
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.deepCharcoal,
  },
  captionAuthor: {
    fontFamily: Typography.sansMediumFamily,
    fontWeight: '700',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  hashtagText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  outfitTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  outfitTagChip: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  outfitTagText: {
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.charcoalMuted,
  },
  viewComments: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.charcoalMuted,
    textDecorationLine: 'underline',
  },
});
