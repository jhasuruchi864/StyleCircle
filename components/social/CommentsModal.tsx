import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import type { FashionPost } from '@/packages/shared/src/types/social';

interface CommentsModalProps {
  post: FashionPost | null;
  onClose: () => void;
}

export function CommentsModal({ post, onClose }: CommentsModalProps) {
  const { posts, addPostComment, toggleLikeComment } = useStyleCircleStore();
  const [draftText, setDraftText] = useState('');
  const [replyTo, setReplyTo] = useState<string | undefined>();

  if (!post) {
    return null;
  }

  const livePost = posts.find((p) => p.id === post.id) ?? post;

  const handleSubmit = () => {
    if (!draftText.trim()) {
      return;
    }
    addPostComment(livePost.id, draftText, replyTo);
    setDraftText('');
    setReplyTo(undefined);
  };

  return (
    <Modal
      visible={Boolean(post)}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              Comments ({livePost.comments.length})
            </Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
          >
            {livePost.comments.length === 0 ? (
              <Text style={styles.empty}>
                No comments yet. Start the style conversation below.
              </Text>
            ) : (
              livePost.comments.map((comment) => (
                <View key={comment.id} style={styles.commentRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{comment.initials}</Text>
                  </View>
                  <View style={styles.commentBody}>
                    <View style={styles.commentMeta}>
                      <Text style={styles.commentUser}>{comment.username}</Text>
                      <Text style={styles.commentTime}>
                        {comment.createdAtLabel}
                      </Text>
                    </View>
                    <Text style={styles.commentText}>
                      {comment.replyToUsername ? (
                        <Text style={styles.replyTag}>
                          @{comment.replyToUsername}{' '}
                        </Text>
                      ) : null}
                      {comment.text}
                    </Text>
                    <View style={styles.commentActions}>
                      <Pressable
                        onPress={() =>
                          toggleLikeComment(livePost.id, comment.id)
                        }
                      >
                        <Text style={styles.commentActionText}>
                          {comment.isLiked ? '♥' : '♡'} {comment.likesCount}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          setReplyTo(comment.username);
                        }}
                      >
                        <Text style={styles.commentActionText}>Reply</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          {replyTo ? (
            <View style={styles.replyBanner}>
              <Text style={styles.replyBannerText}>
                Replying to @{replyTo}
              </Text>
              <Pressable onPress={() => setReplyTo(undefined)}>
                <Text style={styles.cancelReply}>Cancel</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.inputBar}>
            <TextInput
              value={draftText}
              onChangeText={setDraftText}
              placeholder="Add a comment on this look..."
              placeholderTextColor={Colors.charcoalSubtle}
              style={styles.input}
              onSubmitEditing={handleSubmit}
            />
            <Pressable onPress={handleSubmit} style={styles.sendBtn}>
              <Text style={styles.sendText}>Post</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(57, 45, 48, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 620,
    maxHeight: '82%',
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.blushBorder,
  },
  title: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  closeBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  closeText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  list: {
    marginVertical: Spacing.md,
  },
  listContent: {
    gap: Spacing.md,
  },
  empty: {
    paddingVertical: Spacing.xl,
    textAlign: 'center',
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
  },
  commentRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  commentBody: {
    flex: 1,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  commentUser: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  commentTime: {
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.charcoalSubtle,
  },
  commentText: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 19,
    color: Colors.deepCharcoal,
  },
  replyTag: {
    color: Colors.champagne,
    fontWeight: '600',
  },
  commentActions: {
    marginTop: 4,
    flexDirection: 'row',
    gap: Spacing.md,
  },
  commentActionText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    color: Colors.charcoalMuted,
  },
  replyBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.softBlush,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    marginBottom: Spacing.sm,
  },
  replyBannerText: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  cancelReply: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.blushBorder,
    paddingTop: Spacing.md,
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.lg,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  sendBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 11,
  },
  sendText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
});
