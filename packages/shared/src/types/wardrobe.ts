import type {
  CLOTHING_COLORS,
  CLOTHING_PATTERNS,
  OCCASIONS,
  SEASONS,
  WARDROBE_CATEGORIES,
} from '../theme/tokens';

export type WardrobeCategory = (typeof WARDROBE_CATEGORIES)[number];
export type ClothingColor = (typeof CLOTHING_COLORS)[number];
export type ClothingPattern = (typeof CLOTHING_PATTERNS)[number];
export type Season = (typeof SEASONS)[number];
export type Occasion = (typeof OCCASIONS)[number];

export interface WardrobeItem {
  id: string;
  name: string;
  category: WardrobeCategory;
  subCategory?: string;
  color: ClothingColor | string;
  secondaryColor?: ClothingColor | string;
  pattern: ClothingPattern | string;
  season: Season | string;
  occasion: Occasion | string;
  brand?: string;
  notes?: string;
  /** Actual user-uploaded image URIs (never replaced with generated images). */
  imageUris: string[];
  isFavorite: boolean;
  isFromUserDevice: true;
  createdAt: string;
}

export type OutfitSlot =
  | 'top'
  | 'bottom'
  | 'outerwear'
  | 'footwear'
  | 'bag'
  | 'accessory'
  | 'dress';

export interface OutfitCombination {
  id: string;
  title: string;
  occasion: string;
  season: string;
  style: string;
  compatibilityExplanation: string;
  items: {
    slot: OutfitSlot;
    item: WardrobeItem;
  }[];
  isSaved: boolean;
  isLocalPreview: true;
  createdAt: string;
}
