import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import type { StoryItem } from '@/packages/shared/src/types/social';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

interface StoryViewerModalProps {
  stories: StoryItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function StoryViewerModal({
  stories,
  activeIndex,
  onChangeIndex,
  onClose,
}: StoryViewerModalProps) {
  const [replyText, setReplyText] = useState('');
  const [replySent, setReplySent] = useState<string | null>(null);

  if (activeIndex === null || !stories[activeIndex]) {
    return null;
  }

  const story = stories[activeIndex];

  const handleSendReply = () => {
    if (!replyText.trim()) {
      return;
    }
    setReplySent(`Reply preview noted for @${story.username}: "${replyText.trim()}"`);
    setReplyText('');
  };

  return (
    <Modal
      visible={activeIndex !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.container}>
          {/* Progress Bars */}
          <View style={styles.progressRow}>
            {stories.map((s, idx) => (
              <View key={s.id} style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    idx <= activeIndex && styles.progressFillActive,
                  ]}
                />
              </View>
            ))}
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.creatorRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{story.initials}</Text>
              </View>
              <View>
                <Text style={styles.username}>{story.username}</Text>
                <Text style={styles.time}>
                  {story.label} · {story.timestampLabel}
                </Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>

          {/* Media */}
          <View style={styles.mediaBox}>
            <Image
              source={resolvePostMediaSource(story.mediaKey)}
              style={[
                styles.image,
                story.isExpired && { opacity: 0.45 },
              ]}
              resizeMode="cover"
              accessibilityLabel={story.caption}
            />
            {story.isExpired ? (
              <View style={styles.expiredBadge}>
                <Text style={styles.expiredTitle}>Expired Story</Text>
                <Text style={styles.expiredBody}>
                  This 24-hour style story has expired.
                </Text>
              </View>
            ) : null}

            <View style={styles.navOverlay}>
              <Pressable
                onPress={() =>
                  onChangeIndex(Math.max(0, activeIndex - 1))
                }
                style={styles.navTapZone}
                accessibilityLabel="Previous story"
              />
              <Pressable
                onPress={() => {
                  if (activeIndex < stories.length - 1) {
                    onChangeIndex(activeIndex + 1);
                  } else {
                    onClose();
                  }
                }}
                style={styles.navTapZone}
                accessibilityLabel="Next story"
              />
            </View>
          </View>

          <Text style={styles.caption}>{story.caption}</Text>

          {replySent ? <Text style={styles.replySent}>{replySent}</Text> : null}

          <View style={styles.controlsRow}>
            <Pressable
              onPress={() => onChangeIndex(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              style={[styles.stepBtn, activeIndex === 0 && { opacity: 0.45 }]}
            >
              <Text style={styles.stepText}>Previous</Text>
            </Pressable>
            <TextInput
              value={replyText}
              onChangeText={(t) => {
                setReplyText(t);
                setReplySent(null);
              }}
              placeholder={`Reply to @${story.username}...`}
              placeholderTextColor="rgba(248, 241, 237, 0.55)"
              style={styles.replyInput}
              onSubmitEditing={handleSendReply}
            />
            <Pressable
              onPress={() => {
                if (activeIndex < stories.length - 1) {
                  onChangeIndex(activeIndex + 1);
                } else {
                  onClose();
                }
              }}
              style={styles.stepBtn}
            >
              <Text style={styles.stepText}>
                {activeIndex < stories.length - 1 ? 'Next' : 'Done'}
              </Text>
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
    backgroundColor: 'rgba(26, 20, 22, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: 460,
    gap: Spacing.md,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(248, 241, 237, 0.25)',
    overflow: 'hidden',
  },
  progressFill: {
    width: '0%',
    height: '100%',
    backgroundColor: Colors.warmIvory,
  },
  progressFillActive: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  creatorRow: {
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
  username: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  time: {
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.dustyRose,
  },
  closeBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(248, 241, 237, 0.35)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  closeText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.warmIvory,
  },
  mediaBox: {
    position: 'relative',
    borderRadius: Radii.lg,
    overflow: 'hidden',
    backgroundColor: Colors.deepCharcoal,
    height: 430,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  expiredBadge: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    backgroundColor: 'rgba(57, 45, 48, 0.9)',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.champagne,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  expiredTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  expiredBody: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    color: Colors.softBlush,
  },
  navOverlay: {
    position: 'absolute',
    inset: 0,
    flexDirection: 'row',
  },
  navTapZone: {
    flex: 1,
  },
  caption: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.warmIvory,
    textAlign: 'center',
  },
  replySent: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.dustyRose,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepBtn: {
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(248, 241, 237, 0.16)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
  },
  stepText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  replyInput: {
    flex: 1,
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(248, 241, 237, 0.3)',
    paddingHorizontal: Spacing.md,
    color: Colors.warmIvory,
    fontFamily: Typography.sansFamily,
    fontSize: 13,
  },
});
