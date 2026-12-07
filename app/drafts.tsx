import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';

export default function DraftsScreen() {
  const router = useRouter();
  const { drafts, deleteDraft } = useStyleCircleStore();

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="CREATOR WORKSPACE"
      title="My Drafts"
      subtitle="Resume unpublished outfit posts or clean up older drafts."
      headerActions={
        <Pressable
          onPress={() => router.push('/(tabs)/create')}
          style={styles.newBtn}
        >
          <Text style={styles.newBtnText}>+ Create Post</Text>
        </Pressable>
      }
    >
      {drafts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No saved drafts yet</Text>
          <Text style={styles.emptyBody}>
            Use "Save Draft" inside Create Post Studio to store looks before
            publishing.
          </Text>
        </View>
      ) : (
        <View style={{ gap: Spacing.md }}>
          {drafts.map((draft) => (
            <View key={draft.id} style={styles.draftCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.draftTitle} numberOfLines={2}>
                  {draft.caption.trim() || 'Untitled Fashion Draft'}
                </Text>
                <Text style={styles.draftMeta}>
                  {draft.mediaUris.length} photo(s) · {draft.visibility} ·{' '}
                  {draft.updatedAtLabel}
                </Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/(tabs)/create',
                      params: { draftId: draft.id },
                    } as never)
                  }
                  style={styles.openBtn}
                >
                  <Text style={styles.openBtnText}>Edit</Text>
                </Pressable>
                <Pressable
                  onPress={() => deleteDraft(draft.id)}
                  style={styles.delBtn}
                >
                  <Text style={styles.delBtnText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  newBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  newBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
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
    marginTop: 6,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  draftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    ...Shadows.soft,
  },
  draftTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  draftMeta: {
    marginTop: 3,
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  openBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.softBlush,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  openBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  delBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.errorSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  delBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.error,
  },
});
