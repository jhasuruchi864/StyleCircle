import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { CommentsModal } from '@/components/social/CommentsModal';
import { PostCard } from '@/components/social/PostCard';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import type { FashionPost } from '@/packages/shared/src/types/social';

export default function PostDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { posts, updatePostCaption } = useStyleCircleStore();
  const post = posts.find((p) => p.id === params.id);

  const [commentPost, setCommentPost] = useState<FashionPost | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post?.caption ?? '');
  const [editTags, setEditTags] = useState(post?.hashtags.join(' ') ?? '');

  if (!post) {
    return (
      <ResponsiveAppShell
        showBack
        eyebrow="POST"
        title="Post Not Found"
        subtitle="This post may have been removed."
      >
        <View />
      </ResponsiveAppShell>
    );
  }

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="LOOKBOOK DETAILS"
      title={`Look by @${post.creator.username}`}
      subtitle={`${post.category} · ${post.occasion} · ${post.createdAtLabel}`}
      headerActions={
        post.creator.id === 'creator-self' ? (
          <Pressable
            onPress={() => {
              setEditCaption(post.caption);
              setEditTags(post.hashtags.join(' '));
              setIsEditing((v) => !v);
            }}
            style={styles.editBtn}
          >
            <Text style={styles.editBtnText}>
              {isEditing ? 'Cancel Edit' : 'Edit Post'}
            </Text>
          </Pressable>
        ) : undefined
      }
    >
      {isEditing ? (
        <View style={styles.editBox}>
          <Text style={styles.editLabel}>EDIT CAPTION</Text>
          <TextInput
            value={editCaption}
            onChangeText={setEditCaption}
            multiline
            style={styles.textArea}
          />
          <Text style={styles.editLabel}>HASHTAGS</Text>
          <TextInput
            value={editTags}
            onChangeText={setEditTags}
            style={styles.input}
          />
          <Pressable
            onPress={() => {
              const tags = editTags
                .split(/\s+/)
                .filter(Boolean)
                .map((t) => (t.startsWith('#') ? t : `#${t}`));
              updatePostCaption(post.id, editCaption.trim(), tags);
              setIsEditing(false);
            }}
            style={styles.saveBtn}
          >
            <Text style={styles.saveBtnText}>Save Post Changes</Text>
          </Pressable>
        </View>
      ) : null}

      <PostCard post={post} onOpenComments={(p) => setCommentPost(p)} />

      <CommentsModal post={commentPost} onClose={() => setCommentPost(null)} />
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  editBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  editBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  editBox: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  editLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  textArea: {
    minHeight: 88,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  input: {
    height: 44,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  saveBtn: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 10,
  },
  saveBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
});
