import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';
import {
  DEFAULT_USER_SETTINGS,
  SEED_CHALLENGES,
  SEED_CHAT_THREADS,
  SEED_COLLECTIONS,
  SEED_COMMUNITIES,
  SEED_CREATORS,
  SEED_NOTIFICATIONS,
  SEED_POSTS,
  SEED_STORIES,
} from '@/packages/shared/src/data/editorialSeed';
import type {
  ChatThread,
  CollectionBoard,
  CommunityGroup,
  CreatorSummary,
  FashionPost,
  NotificationItem,
  PostComment,
  PostDraft,
  StoryItem,
  StyleChallenge,
  UserSettingsState,
} from '@/packages/shared/src/types/social';
import { useAuth } from '@/context/AuthContext';
import { socialApi } from '@/services/api/social';
import { wardrobeApi } from '@/services/api/wardrobe';
import type {
  OutfitCombination,
  OutfitSlot,
  WardrobeCategory,
  WardrobeItem,
} from '@/packages/shared/src/types/wardrobe';

const STORAGE_KEY = 'stylecircle_frontend_state_v1';

export interface MemberProfileState {
  fullName: string;
  username: string;
  bio: string;
  avatarUri?: string;
  coverUri?: string;
  interests: string[];
  preferredStyles: string[];
  favouriteColors: string[];
  onboardingCompleted: boolean;
}

const DEFAULT_MEMBER_PROFILE: MemberProfileState = {
  fullName: 'STYLECIRCLE Member',
  username: 'style.member',
  bio: 'Curating real wardrobe silhouettes, warm ivory tailoring & creative lookbooks.',
  interests: ['Minimalist Editorial', 'Capsule Wardrobe'],
  preferredStyles: ['Minimalist', 'Tailored Workwear'],
  favouriteColors: ['Ivory', 'Dusty Rose', 'Charcoal', 'Champagne'],
  onboardingCompleted: false,
};

interface PersistedState {
  profile: MemberProfileState;
  creators: CreatorSummary[];
  stories: StoryItem[];
  posts: FashionPost[];
  drafts: PostDraft[];
  wardrobeItems: WardrobeItem[];
  savedOutfits: OutfitCombination[];
  collections: CollectionBoard[];
  communities: CommunityGroup[];
  challenges: StyleChallenge[];
  notifications: NotificationItem[];
  chatThreads: ChatThread[];
  settings: UserSettingsState;
  recentSearches: string[];
  mutedCreatorIds: string[];
  reportedPostIds: string[];
  blockedUsernames: string[];
}

const INITIAL_STATE: PersistedState = {
  profile: DEFAULT_MEMBER_PROFILE,
  creators: SEED_CREATORS,
  stories: SEED_STORIES,
  posts: SEED_POSTS,
  drafts: [],
  wardrobeItems: [],
  savedOutfits: [],
  collections: SEED_COLLECTIONS,
  communities: SEED_COMMUNITIES,
  challenges: SEED_CHALLENGES,
  notifications: SEED_NOTIFICATIONS,
  chatThreads: SEED_CHAT_THREADS,
  settings: DEFAULT_USER_SETTINGS,
  recentSearches: ['Ivory blazer', 'Organza saree', 'Streetwear denim'],
  mutedCreatorIds: [],
  reportedPostIds: [],
  blockedUsernames: [],
};

function readPersistedState(): PersistedState {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        return {
          ...INITIAL_STATE,
          ...parsed,
          profile: { ...DEFAULT_MEMBER_PROFILE, ...(parsed.profile ?? {}) },
          settings: { ...DEFAULT_USER_SETTINGS, ...(parsed.settings ?? {}) },
        };
      }
    } catch {
      return INITIAL_STATE;
    }
  }
  return INITIAL_STATE;
}

function writePersistedState(state: PersistedState): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
}

export interface MixMatchPreferences {
  occasion: string;
  season: string;
  preferredStyle: string;
  colorPreference: string;
}

const CATEGORY_TO_SLOT: Record<WardrobeCategory, OutfitSlot> = {
  Tops: 'top',
  Shirts: 'top',
  Jeans: 'bottom',
  Trousers: 'bottom',
  Dresses: 'dress',
  Sarees: 'dress',
  'Ethnic Wear': 'dress',
  Jackets: 'outerwear',
  Shoes: 'footwear',
  Bags: 'bag',
  Accessories: 'accessory',
};

export function getSlotForCategory(category: WardrobeCategory): OutfitSlot {
  return CATEGORY_TO_SLOT[category];
}

interface StyleCircleStoreContextValue extends PersistedState {
  updateProfile: (patch: Partial<MemberProfileState>) => void;
  addSearchQuery: (query: string) => void;
  clearSearchHistory: () => void;
  // Social Feed
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string, collectionId?: string) => void;
  addPostComment: (postId: string, text: string, replyToUsername?: string) => void;
  toggleLikeComment: (postId: string, commentId: string) => void;
  toggleFollowCreator: (creatorId: string) => void;
  muteCreator: (creatorId: string) => void;
  reportPost: (postId: string) => void;
  markStoryViewed: (storyId: string) => void;
  // Create Post & Drafts
  saveDraft: (draft: Omit<PostDraft, 'id' | 'updatedAtLabel'> & { id?: string }) => string;
  deleteDraft: (draftId: string) => void;
  publishPost: (input: {
    imageUris: string[];
    aspectRatio: 'portrait' | 'square' | 'tall';
    caption: string;
    hashtags: string[];
    mentions: string[];
    altText: string;
    outfitTags: string[];
    visibility: 'public' | 'followers' | 'private';
    allowComments: boolean;
    allowSharing: boolean;
    category?: string;
    occasion?: string;
  }) => FashionPost;
  updatePostCaption: (postId: string, caption: string, hashtags: string[]) => void;
  // Digital Wardrobe
  addWardrobeItem: (
    input: Omit<WardrobeItem, 'id' | 'createdAt' | 'isFromUserDevice'>,
  ) => WardrobeItem;
  updateWardrobeItem: (id: string, patch: Partial<WardrobeItem>) => void;
  deleteWardrobeItem: (id: string) => void;
  toggleFavoriteWardrobeItem: (id: string) => void;
  // AI Smart Mix & Match & Outfits (Local Preview using real user items)
  buildLocalOutfitPreviews: (
    startingItem: WardrobeItem,
    prefs: MixMatchPreferences,
  ) => OutfitCombination[];
  saveOutfit: (outfit: OutfitCombination) => void;
  removeOutfit: (outfitId: string) => void;
  // Collections
  createCollection: (name: string, description: string, isPrivate: boolean) => CollectionBoard;
  updateCollection: (id: string, patch: Partial<CollectionBoard>) => void;
  deleteCollection: (id: string) => void;
  // Communities & Challenges
  toggleJoinCommunity: (communityId: string) => void;
  addCommunityDiscussion: (communityId: string, title: string, body: string) => void;
  toggleReactDiscussion: (communityId: string, discussionId: string) => void;
  toggleJoinChallenge: (challengeId: string) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  // Messaging
  sendChatMessage: (
    threadId: string,
    text: string,
    attachmentUri?: string,
    attachmentPdf?: { uri: string; fileName: string },
  ) => void;
  acceptMessageRequest: (threadId: string) => void;
  toggleBlockThread: (threadId: string) => void;
  // Settings
  updateSettings: (patch: Partial<UserSettingsState>) => void;
  unblockUsername: (username: string) => void;
  resetLocalPreviewState: () => void;
}

const StyleCircleStoreContext =
  createContext<StyleCircleStoreContextValue | null>(null);

export function StyleCircleStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const [state, setState] = useState<PersistedState>(() => readPersistedState());

  useEffect(() => {
    if (user) {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          fullName: user.full_name,
          username: user.username,
          bio: user.bio ?? prev.profile.bio,
          interests:
            user.interests.length > 0 ? user.interests : prev.profile.interests,
        },
      }));
    }
  }, [user]);

  useEffect(() => {
    writePersistedState(state);
  }, [state]);

  const updateProfile = useCallback((patch: Partial<MemberProfileState>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const addSearchQuery = useCallback((query: string) => {
    const cleaned = query.trim();
    if (!cleaned) {
      return;
    }
    setState((prev) => ({
      ...prev,
      recentSearches: [
        cleaned,
        ...prev.recentSearches.filter(
          (item) => item.toLowerCase() !== cleaned.toLowerCase(),
        ),
      ].slice(0, 8),
    }));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setState((prev) => ({ ...prev, recentSearches: [] }));
  }, []);

  const toggleLikePost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likesCount: post.isLiked
                ? Math.max(0, post.likesCount - 1)
                : post.likesCount + 1,
            }
          : post,
      ),
    }));
  }, []);

  const toggleSavePost = useCallback(
    (postId: string, collectionId?: string) => {
      setState((prev) => {
        const targetColId = collectionId ?? prev.collections[0]?.id;
        const targetPost = prev.posts.find((p) => p.id === postId);
        const willSave = collectionId ? true : !targetPost?.isSaved;

        return {
          ...prev,
          posts: prev.posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  isSaved: willSave,
                  collectionId: willSave ? targetColId : undefined,
                }
              : post,
          ),
          collections: prev.collections.map((col) => {
            if (willSave && col.id === targetColId) {
              return col.postIds.includes(postId)
                ? col
                : { ...col, postIds: [postId, ...col.postIds] };
            }
            if (!willSave) {
              return {
                ...col,
                postIds: col.postIds.filter((id) => id !== postId),
              };
            }
            return col;
          }),
        };
      });
    },
    [],
  );

  const addPostComment = useCallback(
    (postId: string, text: string, replyToUsername?: string) => {
      const cleaned = text.trim();
      if (!cleaned) {
        return;
      }
      setState((prev) => {
        const initials = prev.profile.fullName
          .split(/\s+/)
          .map((part) => part[0] ?? '')
          .join('')
          .slice(0, 2)
          .toUpperCase() || 'SM';

        const newComment: PostComment = {
          id: `c-${Date.now()}`,
          postId,
          username: prev.profile.username,
          initials,
          text: cleaned,
          createdAtLabel: 'Just now',
          likesCount: 0,
          isLiked: false,
          replyToUsername,
        };

        return {
          ...prev,
          posts: prev.posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  commentsCount: post.commentsCount + 1,
                  comments: [...post.comments, newComment],
                }
              : post,
          ),
        };
      });
    },
    [],
  );

  const toggleLikeComment = useCallback((postId: string, commentId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: post.comments.map((comment) =>
                comment.id === commentId
                  ? {
                      ...comment,
                      isLiked: !comment.isLiked,
                      likesCount: comment.isLiked
                        ? Math.max(0, comment.likesCount - 1)
                        : comment.likesCount + 1,
                    }
                  : comment,
              ),
            }
          : post,
      ),
    }));
  }, []);

  const toggleFollowCreator = useCallback((creatorId: string) => {
    setState((prev) => ({
      ...prev,
      creators: prev.creators.map((creator) =>
        creator.id === creatorId
          ? {
              ...creator,
              isFollowing: !creator.isFollowing,
              followersCount: creator.isFollowing
                ? Math.max(0, creator.followersCount - 1)
                : creator.followersCount + 1,
            }
          : creator,
      ),
      posts: prev.posts.map((post) =>
        post.creator.id === creatorId
          ? {
              ...post,
              creator: {
                ...post.creator,
                isFollowing: !post.creator.isFollowing,
                followersCount: post.creator.isFollowing
                  ? Math.max(0, post.creator.followersCount - 1)
                  : post.creator.followersCount + 1,
              },
            }
          : post,
      ),
    }));
  }, []);

  const muteCreator = useCallback((creatorId: string) => {
    setState((prev) => ({
      ...prev,
      mutedCreatorIds: prev.mutedCreatorIds.includes(creatorId)
        ? prev.mutedCreatorIds
        : [...prev.mutedCreatorIds, creatorId],
    }));
  }, []);

  const reportPost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      reportedPostIds: prev.reportedPostIds.includes(postId)
        ? prev.reportedPostIds
        : [...prev.reportedPostIds, postId],
    }));
  }, []);

  const markStoryViewed = useCallback((storyId: string) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((story) =>
        story.id === storyId ? { ...story, hasUnseen: false } : story,
      ),
    }));
  }, []);

  const saveDraft = useCallback(
    (draft: Omit<PostDraft, 'id' | 'updatedAtLabel'> & { id?: string }) => {
      const id = draft.id ?? `draft-${Date.now()}`;
      const record: PostDraft = {
        ...draft,
        id,
        updatedAtLabel: 'Saved just now',
      };
      setState((prev) => ({
        ...prev,
        drafts: [record, ...prev.drafts.filter((d) => d.id !== id)],
      }));
      return id;
    },
    [],
  );

  const deleteDraft = useCallback((draftId: string) => {
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.filter((d) => d.id !== draftId),
    }));
  }, []);

  const publishPost = useCallback(
    (input: {
      imageUris: string[];
      aspectRatio: 'portrait' | 'square' | 'tall';
      caption: string;
      hashtags: string[];
      mentions: string[];
      altText: string;
      outfitTags: string[];
      visibility: 'public' | 'followers' | 'private';
      allowComments: boolean;
      allowSharing: boolean;
      category?: string;
      occasion?: string;
    }) => {
      const initials =
        state.profile.fullName
          .split(/\s+/)
          .map((p) => p[0] ?? '')
          .join('')
          .slice(0, 2)
          .toUpperCase() || 'SM';

      const created: FashionPost = {
        id: `post-${Date.now()}`,
        creator: {
          id: 'creator-self',
          fullName: state.profile.fullName,
          username: state.profile.username,
          avatarUrl: state.profile.avatarUri,
          initials,
          bio: state.profile.bio,
          styleTag: state.profile.preferredStyles[0] ?? 'Personal Style',
          interests: state.profile.interests,
          followersCount: 128,
          followingCount: state.creators.filter((c) => c.isFollowing).length,
          postsCount: 1,
          isFollowing: false,
        },
        mediaKeys: input.imageUris.length === 0 ? ['editorial-hero'] : [],
        customImageUris: input.imageUris,
        aspectRatio: input.aspectRatio,
        caption: input.caption.trim(),
        hashtags: input.hashtags,
        mentions: input.mentions,
        altText: input.altText.trim() || 'STYLECIRCLE user fashion post',
        category: input.category ?? 'Minimal',
        occasion: input.occasion ?? 'Casual',
        season: 'All Season',
        style: state.profile.preferredStyles[0] ?? 'Personal Style',
        dominantColor: 'Ivory',
        outfitTags: input.outfitTags,
        visibility: input.visibility,
        allowComments: input.allowComments,
        allowSharing: input.allowSharing,
        likesCount: 0,
        commentsCount: 0,
        isLiked: false,
        isSaved: false,
        createdAtLabel: 'Just now · Local Preview',
        comments: [],
      };

      setState((prev) => ({
        ...prev,
        posts: [created, ...prev.posts],
      }));
      if (user) {
        socialApi
          .createPost({
            caption: created.caption,
            category: created.category,
            occasion: created.occasion,
            hashtags: created.hashtags,
            visibility: created.visibility,
            allow_comments: created.allowComments,
          })
          .catch(() => {});
      }
      return created;
    },
    [state.profile, state.creators, user],
  );

  const updatePostCaption = useCallback(
    (postId: string, caption: string, hashtags: string[]) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId ? { ...p, caption, hashtags } : p,
        ),
      }));
    },
    [],
  );

  const addWardrobeItem = useCallback(
    (input: Omit<WardrobeItem, 'id' | 'createdAt' | 'isFromUserDevice'>) => {
      const item: WardrobeItem = {
        ...input,
        id: `wardrobe-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isFromUserDevice: true,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        wardrobeItems: [item, ...prev.wardrobeItems],
      }));
      if (user && item.imageUris[0] && item.imageUris[0].length < 950) {
        wardrobeApi
          .create({
            name: item.name,
            category: item.category,
            primary_color: item.color,
            pattern: item.pattern,
            season: item.season,
            occasion: item.occasion,
            original_image_url: item.imageUris[0],
            is_favorite: item.isFavorite,
          })
          .catch(() => {});
      }
      return item;
    },
    [user],
  );

  const updateWardrobeItem = useCallback(
    (id: string, patch: Partial<WardrobeItem>) => {
      setState((prev) => ({
        ...prev,
        wardrobeItems: prev.wardrobeItems.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }));
    },
    [],
  );

  const deleteWardrobeItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      wardrobeItems: prev.wardrobeItems.filter((item) => item.id !== id),
      savedOutfits: prev.savedOutfits.filter(
        (outfit) => !outfit.items.some((slotItem) => slotItem.item.id === id),
      ),
    }));
  }, []);

  const toggleFavoriteWardrobeItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      wardrobeItems: prev.wardrobeItems.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item,
      ),
    }));
  }, []);

  const buildLocalOutfitPreviews = useCallback(
    (startingItem: WardrobeItem, prefs: MixMatchPreferences) => {
      const all = state.wardrobeItems;
      const startSlot = getSlotForCategory(startingItem.category);

      const bySlot = (slot: OutfitSlot) =>
        all.filter(
          (item) =>
            item.id !== startingItem.id &&
            getSlotForCategory(item.category) === slot,
        );

      const tops = bySlot('top');
      const bottoms = bySlot('bottom');
      const outerwear = bySlot('outerwear');
      const footwear = bySlot('footwear');
      const bags = bySlot('bag');
      const accessories = bySlot('accessory');

      const combos: OutfitCombination[] = [];

      const pickAt = <T,>(arr: T[], idx: number): T | undefined =>
        arr.length > 0 ? arr[idx % arr.length] : undefined;

      const count = Math.max(
        1,
        Math.min(4, Math.max(tops.length, bottoms.length, footwear.length, 2)),
      );

      for (let i = 0; i < count; i++) {
        const items: { slot: OutfitSlot; item: WardrobeItem }[] = [
          { slot: startSlot, item: startingItem },
        ];

        if (startSlot === 'top') {
          const bottom = pickAt(bottoms, i);
          if (bottom) items.push({ slot: 'bottom', item: bottom });
        } else if (startSlot === 'bottom') {
          const top = pickAt(tops, i);
          if (top) items.push({ slot: 'top', item: top });
        } else if (startSlot !== 'dress') {
          const top = pickAt(tops, i);
          const bottom = pickAt(bottoms, i);
          if (top) items.push({ slot: 'top', item: top });
          if (bottom) items.push({ slot: 'bottom', item: bottom });
        }

        if (startSlot !== 'outerwear') {
          const layer = pickAt(outerwear, i);
          if (layer) items.push({ slot: 'outerwear', item: layer });
        }
        if (startSlot !== 'footwear') {
          const shoe = pickAt(footwear, i);
          if (shoe) items.push({ slot: 'footwear', item: shoe });
        }
        if (startSlot !== 'bag') {
          const bag = pickAt(bags, i);
          if (bag) items.push({ slot: 'bag', item: bag });
        }
        if (startSlot !== 'accessory') {
          const acc = pickAt(accessories, i);
          if (acc && items.length < 5) items.push({ slot: 'accessory', item: acc });
        }

        const uniqueSignature = items.map((x) => x.item.id).sort().join('|');
        if (
          combos.some(
            (existing) =>
              existing.items.map((x) => x.item.id).sort().join('|') ===
              uniqueSignature,
          )
        ) {
          continue;
        }

        const colorMatches = items.filter(
          (x) =>
            prefs.colorPreference === 'Any' ||
            x.item.color.toLowerCase() === prefs.colorPreference.toLowerCase(),
        ).length;

        const explanationParts = [
          `Built from ${items.length} actual wardrobe upload${items.length > 1 ? 's' : ''}`,
          `styled for ${prefs.occasion} (${prefs.season})`,
        ];
        if (colorMatches > 0) {
          explanationParts.push(`highlights ${prefs.colorPreference} tones`);
        }

        combos.push({
          id: `preview-outfit-${startingItem.id}-${i}-${Date.now()}`,
          title: `${prefs.occasion} Look ${combos.length + 1}`,
          occasion: prefs.occasion,
          season: prefs.season,
          style: prefs.preferredStyle,
          compatibilityExplanation: `${explanationParts.join(' · ')}. Local preview combination — live AI ranking will run when the Python AI service is connected.`,
          items,
          isSaved: false,
          isLocalPreview: true,
          createdAt: new Date().toISOString(),
        });
      }

      return combos;
    },
    [state.wardrobeItems],
  );

  const saveOutfit = useCallback((outfit: OutfitCombination) => {
    setState((prev) => {
      const savedCopy: OutfitCombination = { ...outfit, isSaved: true };
      const exists = prev.savedOutfits.some((o) => o.id === outfit.id);
      return {
        ...prev,
        savedOutfits: exists
          ? prev.savedOutfits.map((o) => (o.id === outfit.id ? savedCopy : o))
          : [savedCopy, ...prev.savedOutfits],
      };
    });
  }, []);

  const removeOutfit = useCallback((outfitId: string) => {
    setState((prev) => ({
      ...prev,
      savedOutfits: prev.savedOutfits.filter((o) => o.id !== outfitId),
      collections: prev.collections.map((c) => ({
        ...c,
        outfitIds: c.outfitIds.filter((id) => id !== outfitId),
      })),
    }));
  }, []);

  const createCollection = useCallback(
    (name: string, description: string, isPrivate: boolean) => {
      const board: CollectionBoard = {
        id: `col-${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        postIds: [],
        outfitIds: [],
        isPrivate,
      };
      setState((prev) => ({
        ...prev,
        collections: [board, ...prev.collections],
      }));
      return board;
    },
    [],
  );

  const updateCollection = useCallback(
    (id: string, patch: Partial<CollectionBoard>) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === id ? { ...c, ...patch } : c,
        ),
      }));
    },
    [],
  );

  const deleteCollection = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== id),
    }));
  }, []);

  const toggleJoinCommunity = useCallback((communityId: string) => {
    setState((prev) => ({
      ...prev,
      communities: prev.communities.map((comm) =>
        comm.id === communityId
          ? {
              ...comm,
              isJoined: !comm.isJoined,
              membersCount: comm.isJoined
                ? Math.max(0, comm.membersCount - 1)
                : comm.membersCount + 1,
            }
          : comm,
      ),
    }));
  }, []);

  const addCommunityDiscussion = useCallback(
    (communityId: string, title: string, body: string) => {
      if (!title.trim() || !body.trim()) {
        return;
      }
      setState((prev) => {
        const initials =
          prev.profile.fullName
            .split(/\s+/)
            .map((p) => p[0] ?? '')
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'SM';

        return {
          ...prev,
          communities: prev.communities.map((comm) =>
            comm.id === communityId
              ? {
                  ...comm,
                  postsThisWeek: comm.postsThisWeek + 1,
                  discussions: [
                    {
                      id: `disc-${Date.now()}`,
                      authorUsername: prev.profile.username,
                      authorInitials: initials,
                      title: title.trim(),
                      body: body.trim(),
                      createdAtLabel: 'Just now',
                      reactionsCount: 0,
                      isReacted: false,
                      comments: [],
                    },
                    ...comm.discussions,
                  ],
                }
              : comm,
          ),
        };
      });
    },
    [],
  );

  const toggleReactDiscussion = useCallback(
    (communityId: string, discussionId: string) => {
      setState((prev) => ({
        ...prev,
        communities: prev.communities.map((comm) =>
          comm.id === communityId
            ? {
                ...comm,
                discussions: comm.discussions.map((disc) =>
                  disc.id === discussionId
                    ? {
                        ...disc,
                        isReacted: !disc.isReacted,
                        reactionsCount: disc.isReacted
                          ? Math.max(0, disc.reactionsCount - 1)
                          : disc.reactionsCount + 1,
                      }
                    : disc,
                ),
              }
            : comm,
        ),
      }));
    },
    [],
  );

  const toggleJoinChallenge = useCallback((challengeId: string) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((ch) =>
        ch.id === challengeId
          ? {
              ...ch,
              hasJoined: !ch.hasJoined,
              entriesCount: ch.hasJoined
                ? Math.max(0, ch.entriesCount - 1)
                : ch.entriesCount + 1,
            }
          : ch,
      ),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const sendChatMessage = useCallback(
    (
      threadId: string,
      text: string,
      attachmentUri?: string,
      attachmentPdf?: { uri: string; fileName: string },
    ) => {
      const cleaned = text.trim();
      if (!cleaned && !attachmentUri && !attachmentPdf) {
        return;
      }
      setState((prev) => ({
        ...prev,
        chatThreads: prev.chatThreads.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                lastMessage:
                  cleaned ||
                  (attachmentPdf
                    ? `📄 ${attachmentPdf.fileName}`
                    : 'Sent an image'),
                lastTimeLabel: 'Now',
                unreadCount: 0,
                isRequest: false,
                messages: [
                  ...thread.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'me',
                    text: cleaned,
                    attachmentUri,
                    attachmentPdfName: attachmentPdf?.fileName,
                    attachmentPdfUri: attachmentPdf?.uri,
                    timeLabel: 'Now',
                  },
                ],
              }
            : thread,
        ),
      }));
    },
    [],
  );

  const acceptMessageRequest = useCallback((threadId: string) => {
    setState((prev) => ({
      ...prev,
      chatThreads: prev.chatThreads.map((t) =>
        t.id === threadId ? { ...t, isRequest: false, unreadCount: 0 } : t,
      ),
    }));
  }, []);

  const toggleBlockThread = useCallback((threadId: string) => {
    setState((prev) => {
      const target = prev.chatThreads.find((t) => t.id === threadId);
      const username = target?.participant.username;
      const nextBlocked = target ? !target.isBlocked : false;

      return {
        ...prev,
        chatThreads: prev.chatThreads.map((t) =>
          t.id === threadId ? { ...t, isBlocked: nextBlocked } : t,
        ),
        blockedUsernames:
          username && nextBlocked
            ? Array.from(new Set([...prev.blockedUsernames, username]))
            : prev.blockedUsernames.filter((u) => u !== username),
      };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettingsState>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const unblockUsername = useCallback((username: string) => {
    setState((prev) => ({
      ...prev,
      blockedUsernames: prev.blockedUsernames.filter((u) => u !== username),
      chatThreads: prev.chatThreads.map((t) =>
        t.participant.username === username ? { ...t, isBlocked: false } : t,
      ),
    }));
  }, []);

  const resetLocalPreviewState = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  const value = useMemo<StyleCircleStoreContextValue>(
    () => ({
      ...state,
      updateProfile,
      addSearchQuery,
      clearSearchHistory,
      toggleLikePost,
      toggleSavePost,
      addPostComment,
      toggleLikeComment,
      toggleFollowCreator,
      muteCreator,
      reportPost,
      markStoryViewed,
      saveDraft,
      deleteDraft,
      publishPost,
      updatePostCaption,
      addWardrobeItem,
      updateWardrobeItem,
      deleteWardrobeItem,
      toggleFavoriteWardrobeItem,
      buildLocalOutfitPreviews,
      saveOutfit,
      removeOutfit,
      createCollection,
      updateCollection,
      deleteCollection,
      toggleJoinCommunity,
      addCommunityDiscussion,
      toggleReactDiscussion,
      toggleJoinChallenge,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      sendChatMessage,
      acceptMessageRequest,
      toggleBlockThread,
      updateSettings,
      unblockUsername,
      resetLocalPreviewState,
    }),
    [
      state,
      updateProfile,
      addSearchQuery,
      clearSearchHistory,
      toggleLikePost,
      toggleSavePost,
      addPostComment,
      toggleLikeComment,
      toggleFollowCreator,
      muteCreator,
      reportPost,
      markStoryViewed,
      saveDraft,
      deleteDraft,
      publishPost,
      updatePostCaption,
      addWardrobeItem,
      updateWardrobeItem,
      deleteWardrobeItem,
      toggleFavoriteWardrobeItem,
      buildLocalOutfitPreviews,
      saveOutfit,
      removeOutfit,
      createCollection,
      updateCollection,
      deleteCollection,
      toggleJoinCommunity,
      addCommunityDiscussion,
      toggleReactDiscussion,
      toggleJoinChallenge,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      sendChatMessage,
      acceptMessageRequest,
      toggleBlockThread,
      updateSettings,
      unblockUsername,
      resetLocalPreviewState,
    ],
  );

  return (
    <StyleCircleStoreContext.Provider value={value}>
      {children}
    </StyleCircleStoreContext.Provider>
  );
}

export function useStyleCircleStore(): StyleCircleStoreContextValue {
  const ctx = useContext(StyleCircleStoreContext);
  if (!ctx) {
    throw new Error(
      'useStyleCircleStore must be used inside StyleCircleStoreProvider',
    );
  }
  return ctx;
}
