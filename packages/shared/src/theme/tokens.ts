export const STYLECIRCLE_BRAND = {
  name: 'STYLECIRCLE',
  tagline: 'Discover Your Style. Share Your World.',
} as const;

export const STYLECIRCLE_COLORS = {
  ivory: '#F8F1ED',
  dustyRose: '#DDB9B4',
  softBlush: '#E8D4D0',
  charcoal: '#392D30',
  champagne: '#B49A78',
  white: '#FFFFFF',
  // Derived hierarchy tokens
  charcoalMuted: 'rgba(57, 45, 48, 0.72)',
  charcoalSubtle: 'rgba(57, 45, 48, 0.48)',
  champagneBorder: 'rgba(180, 154, 120, 0.28)',
  champagneTint: 'rgba(180, 154, 120, 0.12)',
  blushBorder: 'rgba(221, 185, 180, 0.45)',
  inputSurface: '#FCF9F7',
  error: '#9E3F4B',
  errorSurface: 'rgba(158, 63, 75, 0.08)',
  errorBorder: 'rgba(158, 63, 75, 0.34)',
  success: '#3B6650',
  successSurface: 'rgba(59, 102, 80, 0.09)',
  successBorder: 'rgba(59, 102, 80, 0.30)',
} as const;

export const WARDROBE_CATEGORIES = [
  'Tops',
  'Shirts',
  'Jeans',
  'Trousers',
  'Dresses',
  'Sarees',
  'Ethnic Wear',
  'Jackets',
  'Shoes',
  'Bags',
  'Accessories',
] as const;

export const CLOTHING_COLORS = [
  'Ivory',
  'White',
  'Black',
  'Charcoal',
  'Beige',
  'Champagne',
  'Dusty Rose',
  'Blush',
  'Navy',
  'Denim Blue',
  'Olive',
  'Burgundy',
  'Emerald',
  'Terracotta',
] as const;

export const CLOTHING_PATTERNS = [
  'Solid',
  'Striped',
  'Floral',
  'Plaid',
  'Checkered',
  'Polka Dot',
  'Denim',
  'Knit',
  'Embroidered',
  'Printed',
] as const;

export const SEASONS = [
  'All Season',
  'Spring',
  'Summer',
  'Autumn',
  'Winter',
] as const;

export const OCCASIONS = [
  'Casual',
  'Workwear',
  'Brunch',
  'Evening',
  'Festive',
  'Wedding',
  'Travel',
  'Streetwear',
] as const;
