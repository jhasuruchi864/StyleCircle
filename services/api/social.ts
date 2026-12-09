import { apiRequest } from '@/services/api/client';

export interface BackendPost {
  id: string;
  user_id: string;
  author_username: string;
  author_full_name: string;
  caption: string;
  image_url?: string | null;
  category: string;
  occasion: string;
  hashtags: string[];
  visibility: string;
  allow_comments: boolean;
  like_count: number;
  comment_count: number;
  is_liked: boolean;
  is_saved: boolean;
  created_at: string;
}

export const socialApi = {
  getFeed(): Promise<BackendPost[]> {
    return apiRequest<BackendPost[]>('/feed', {
      method: 'GET',
      authenticated: true,
    });
  },

  createPost(payload: {
    caption: string;
    image_url?: string;
    category?: string;
    occasion?: string;
    hashtags?: string[];
    visibility?: string;
    allow_comments?: boolean;
  }): Promise<BackendPost> {
    return apiRequest<BackendPost>('/posts', {
      method: 'POST',
      body: payload,
      authenticated: true,
    });
  },

  likePost(postId: string): Promise<{ liked: boolean; like_count: number }> {
    return apiRequest(`/posts/${postId}/like`, {
      method: 'POST',
      authenticated: true,
    });
  },

  unlikePost(postId: string): Promise<{ liked: boolean; like_count: number }> {
    return apiRequest(`/posts/${postId}/like`, {
      method: 'DELETE',
      authenticated: true,
    });
  },

  addComment(postId: string, body: string): Promise<unknown> {
    return apiRequest(`/posts/${postId}/comments`, {
      method: 'POST',
      body: { body },
      authenticated: true,
    });
  },

  listNotifications(): Promise<unknown[]> {
    return apiRequest('/notifications', {
      method: 'GET',
      authenticated: true,
    });
  },

  listCommunities(): Promise<unknown[]> {
    return apiRequest('/communities', {
      method: 'GET',
      authenticated: true,
    });
  },
};
