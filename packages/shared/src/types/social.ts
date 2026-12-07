export interface CreatorSummary {
  id: string;
  fullName: string;
  username: string;
  avatarUrl?: string;
  coverUrl?: string;
  initials: string;
  bio: string;
  styleTag: string;
  interests: string[];
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isFollowing: boolean;
  isVerifiedCreator?: boolean;
}

export interface StoryItem {
  id: string;
  creatorId: string;
  username: string;
  avatarUrl?: string;
  mediaKey: string;
  initials: string;
  label: string;
  caption: string;
  hasUnseen: boolean;
  isExpired?: boolean;
  timestampLabel: string;
}

export interface PostComment {
  id: string;
  postId: string;
  username: string;
  initials: string;
  text: string;
  createdAtLabel: string;
  likesCount: number;
  isLiked: boolean;
  replyToUsername?: string;
}

export interface FashionPost {
  id: string;
  creator: CreatorSummary;
  mediaKeys: string[];
  customImageUris?: string[];
  aspectRatio: 'portrait' | 'square' | 'tall';
  caption: string;
  hashtags: string[];
  mentions: string[];
  altText: string;
  category: string;
  occasion: string;
  season: string;
  style: string;
  dominantColor: string;
  outfitTags: string[];
  visibility: 'public' | 'followers' | 'private';
  allowComments: boolean;
  allowSharing: boolean;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  isSaved: boolean;
  collectionId?: string;
  createdAtLabel: string;
  comments: PostComment[];
}

export interface PostDraft {
  id: string;
  mediaUris: string[];
  aspectRatio: 'portrait' | 'square' | 'tall';
  rotationDeg: number;
  caption: string;
  hashtags: string[];
  mentions: string[];
  altText: string;
  outfitTags: string[];
  visibility: 'public' | 'followers' | 'private';
  allowComments: boolean;
  allowSharing: boolean;
  updatedAtLabel: string;
}

export interface CollectionBoard {
  id: string;
  name: string;
  description: string;
  postIds: string[];
  outfitIds: string[];
  isPrivate: boolean;
  coverMediaKey?: string;
}

export interface CommunityDiscussion {
  id: string;
  authorUsername: string;
  authorInitials: string;
  title: string;
  body: string;
  createdAtLabel: string;
  reactionsCount: number;
  isReacted: boolean;
  comments: { id: string; username: string; text: string; timeLabel: string }[];
}

export interface CommunityGroup {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  coverMediaKey: string;
  rules: string[];
  membersCount: number;
  postsThisWeek: number;
  isJoined: boolean;
  discussions: CommunityDiscussion[];
}

export interface StyleChallenge {
  id: string;
  title: string;
  theme: string;
  rules: string[];
  deadlineLabel: string;
  entriesCount: number;
  hasJoined: boolean;
  instructions: string;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'community';
  actorUsername: string;
  actorInitials: string;
  message: string;
  timeLabel: string;
  isRead: boolean;
  relatedMediaKey?: string;
  targetRoute?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  attachmentUri?: string;
  attachmentPdfName?: string;
  attachmentPdfUri?: string;
  sharedPostTitle?: string;
  timeLabel: string;
}

export interface ChatThread {
  id: string;
  participant: CreatorSummary;
  lastMessage: string;
  lastTimeLabel: string;
  unreadCount: number;
  isRequest?: boolean;
  isBlocked?: boolean;
  messages: ChatMessage[];
}

export interface UserSettingsState {
  accountVisibility: 'public' | 'private';
  profileVisibility: 'everyone' | 'community';
  messagePreference: 'everyone' | 'following' | 'requests';
  notifyLikes: boolean;
  notifyComments: boolean;
  notifyFollowers: boolean;
  notifyCommunities: boolean;
  highContrastText: boolean;
  reduceMotion: boolean;
  language: 'English' | 'Hindi';
  themeMode?: 'ivory' | 'noir';
}
