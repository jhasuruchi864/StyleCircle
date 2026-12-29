import { apiRequest } from '@/services/api/client';

export interface BackendWardrobeItem {
  id: string;
  user_id: string;
  name: string;
  category: string;
  sub_category?: string | null;
  primary_color: string;
  secondary_color?: string | null;
  pattern: string;
  season: string;
  occasion: string;
  brand?: string | null;
  notes?: string | null;
  original_image_url: string;
  cloudinary_public_id?: string | null;
  is_favorite: boolean;
  is_private: boolean;
  created_at: string;
  updated_at: string;
}

export interface MixMatchApiRequest {
  starting_item_id: string;
  occasion: string;
  season: string;
  style: string;
  color_preference: string;
  limit?: number;
}

export interface MixMatchApiRecommendation {
  title: string;
  occasion: string;
  season: string;
  style: string;
  compatibility_score: number;
  is_best_match: boolean;
  compatibility_explanation: string;
  items: { slot: string; item: BackendWardrobeItem }[];
}

export const wardrobeApi = {
  list(category?: string, search?: string): Promise<BackendWardrobeItem[]> {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search?.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest<BackendWardrobeItem[]>(`/wardrobe${qs ? `?${qs}` : ''}`, {
      method: 'GET',
      authenticated: true,
    });
  },

  create(payload: {
    name: string;
    category: string;
    primary_color: string;
    pattern: string;
    season: string;
    occasion: string;
    original_image_url: string;
    is_favorite?: boolean;
  }): Promise<BackendWardrobeItem> {
    return apiRequest<BackendWardrobeItem>('/wardrobe', {
      method: 'POST',
      body: payload,
      authenticated: true,
    });
  },

  remove(itemId: string): Promise<void> {
    return apiRequest<void>(`/wardrobe/${itemId}`, {
      method: 'DELETE',
      authenticated: true,
    });
  },

  mixMatch(payload: MixMatchApiRequest): Promise<MixMatchApiRecommendation[]> {
    return apiRequest<MixMatchApiRecommendation[]>('/ai/mix-match', {
      method: 'POST',
      body: payload,
      authenticated: true,
    });
  },

  listOutfits(): Promise<unknown[]> {
    return apiRequest<unknown[]>('/outfits', {
      method: 'GET',
      authenticated: true,
    });
  },

  saveOutfit(payload: {
    title: string;
    occasion: string;
    season: string;
    style: string;
    compatibility_score: number;
    compatibility_explanation: string;
    items: { slot: string; wardrobe_item_id: string }[];
  }): Promise<unknown> {
    return apiRequest<unknown>('/outfits', {
      method: 'POST',
      body: payload,
      authenticated: true,
    });
  },

  deleteOutfit(outfitId: string): Promise<void> {
    return apiRequest<void>(`/outfits/${outfitId}`, {
      method: 'DELETE',
      authenticated: true,
    });
  },
};
