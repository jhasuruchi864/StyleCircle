import React, { useState } from 'react';
import {
  Image,
  Pressable,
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

export default function SavedCollectionsScreen() {
  const router = useRouter();
  const {
    collections,
    posts,
    savedOutfits,
    createCollection,
    updateCollection,
    deleteCollection,
    toggleSavePost,
  } = useStyleCircleStore();

  const [selectedId, setSelectedId] = useState<string>(collections[0]?.id ?? '');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrivate, setNewPrivate] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const selectedCollection =
    collections.find((c) => c.id === selectedId) ?? collections[0];

  const handleCreate = () => {
    if (!newName.trim()) return;
    const created = createCollection(newName, newDesc, newPrivate);
    setSelectedId(created.id);
    setNewName('');
    setNewDesc('');
    setShowCreate(false);
  };

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="SAVED BOARDS"
      title="Saved Collections"
      subtitle="Organize your inspiration posts and saved outfits into private or public lookboards."
      headerActions={
        <Pressable
          onPress={() => setShowCreate((v) => !v)}
          style={styles.createBtn}
        >
          <Text style={styles.createBtnText}>
            {showCreate ? 'Cancel' : '+ New Collection'}
          </Text>
        </Pressable>
      }
    >
      {showCreate ? (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Create Collection Board</Text>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Collection name (e.g. Monsoon Neutrals)"
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.input}
          />
          <TextInput
            value={newDesc}
            onChangeText={setNewDesc}
            placeholder="Short description..."
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.input}
          />
          <Pressable
            onPress={() => setNewPrivate((v) => !v)}
            style={styles.privacyToggle}
          >
            <Text style={styles.privacyToggleText}>
              Visibility: {newPrivate ? 'Private Board' : 'Public Board'}
            </Text>
          </Pressable>
          <Pressable onPress={handleCreate} style={styles.saveNewBtn}>
            <Text style={styles.saveNewText}>Create Collection</Text>
          </Pressable>
        </View>
      ) : null}

      {collections.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No Saved Collections</Text>
          <Text style={styles.emptyBody}>
            Create your first collection board or save posts from Feed and
            Explore.
          </Text>
        </View>
      ) : (
        <View style={{ gap: Spacing.md }}>
          {collections.map((board) => {
            const active = selectedCollection?.id === board.id;
            return (
              <Pressable
                key={board.id}
                onPress={() => setSelectedId(board.id)}
                style={[styles.boardCard, active && styles.boardCardActive]}
              >
                <Image
                  source={resolvePostMediaSource(board.coverMediaKey)}
                  style={styles.boardImg}
                  resizeMode="cover"
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.boardTop}>
                    <Text style={styles.boardName}>{board.name}</Text>
                    <BadgePill
                      label={board.isPrivate ? 'Private' : 'Public'}
                      tone={board.isPrivate ? 'blush' : 'ivory'}
                    />
                  </View>
                  <Text style={styles.boardDesc}>{board.description}</Text>
                  <Text style={styles.boardCount}>
                    {board.postIds.length} saved posts
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {selectedCollection ? (
        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailTitle}>{selectedCollection.name}</Text>
              <Text style={styles.boardDesc}>
                {selectedCollection.description}
              </Text>
            </View>
            <View style={styles.detailActions}>
              <Pressable
                onPress={() =>
                  updateCollection(selectedCollection.id, {
                    isPrivate: !selectedCollection.isPrivate,
                  })
                }
                style={styles.miniBtn}
              >
                <Text style={styles.miniBtnText}>
                  {selectedCollection.isPrivate ? 'Make Public' : 'Make Private'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => deleteCollection(selectedCollection.id)}
                style={styles.delBtn}
              >
                <Text style={styles.delText}>Delete</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.subLabel}>
            SAVED POSTS ({selectedCollection.postIds.length})
          </Text>
          {selectedCollection.postIds.length === 0 ? (
            <Text style={styles.boardDesc}>
              No posts in this collection yet. Tap Save on any post in Feed or
              Explore.
            </Text>
          ) : (
            <View style={styles.postsGrid}>
              {selectedCollection.postIds.map((pid) => {
                const post = posts.find((p) => p.id === pid);
                if (!post) return null;
                return (
                  <View key={pid} style={styles.savedPostCard}>
                    <Pressable
                      onPress={() => router.push(`/post/${post.id}` as never)}
                    >
                      <Image
                        source={
                          post.customImageUris?.[0]
                            ? { uri: post.customImageUris[0] }
                            : resolvePostMediaSource(post.mediaKeys[0])
                        }
                        style={styles.savedPostImg}
                        resizeMode="cover"
                      />
                    </Pressable>
                    <View style={styles.savedPostBody}>
                      <Text style={styles.savedPostAuthor}>
                        @{post.creator.username}
                      </Text>
                      <Pressable onPress={() => toggleSavePost(post.id)}>
                        <Text style={styles.removeLink}>Remove</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          <Text style={[styles.subLabel, { marginTop: Spacing.md }]}>
            SAVED WARDROBE OUTFITS ({savedOutfits.length})
          </Text>
          {savedOutfits.length === 0 ? (
            <Text style={styles.boardDesc}>
              Save combinations from AI Studio to view them here.
            </Text>
          ) : (
            <View style={{ gap: Spacing.sm }}>
              {savedOutfits.map((outfit) => (
                <Pressable
                  key={outfit.id}
                  onPress={() => router.push(`/outfits/${outfit.id}` as never)}
                  style={styles.outfitRow}
                >
                  <Text style={styles.boardName}>{outfit.title}</Text>
                  <Text style={styles.boardDesc}>
                    {outfit.items.map((x) => x.item.name).join(' + ')}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      ) : null}
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  createBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  createBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.sm + 2,
    ...Shadows.soft,
  },
  formTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 20,
    fontWeight: '600',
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
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  privacyToggle: {
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.md,
  },
  privacyToggleText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  saveNewBtn: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  saveNewText: {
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
  },
  emptyTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 21,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  emptyBody: {
    marginTop: 4,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  boardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  boardCardActive: {
    borderColor: Colors.deepCharcoal,
    borderWidth: 1.5,
  },
  boardImg: {
    width: 72,
    height: 72,
    borderRadius: Radii.md,
    backgroundColor: Colors.softBlush,
  },
  boardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  boardName: {
    fontFamily: Typography.serifFamily,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  boardDesc: {
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    color: Colors.charcoalMuted,
  },
  boardCount: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    color: Colors.champagne,
  },
  detailCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
    ...Shadows.card,
  },
  detailHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  detailTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 23,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  detailActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  miniBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  miniBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  delBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.errorSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  delText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
  },
  subLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  postsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  savedPostCard: {
    width: 155,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    overflow: 'hidden',
    backgroundColor: Colors.inputSurface,
  },
  savedPostImg: {
    width: '100%',
    height: 150,
  },
  savedPostBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.sm,
  },
  savedPostAuthor: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    color: Colors.deepCharcoal,
  },
  removeLink: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    color: Colors.error,
  },
  outfitRow: {
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
  },
});
