import { Platform, ViewStyle } from 'react-native';
import { STYLECIRCLE_COLORS } from '@/packages/shared/src/theme/tokens';

export const Colors = {
  warmIvory: STYLECIRCLE_COLORS.ivory,
  dustyRose: STYLECIRCLE_COLORS.dustyRose,
  softBlush: STYLECIRCLE_COLORS.softBlush,
  deepCharcoal: STYLECIRCLE_COLORS.charcoal,
  champagne: STYLECIRCLE_COLORS.champagne,
  white: STYLECIRCLE_COLORS.white,
  // Derived subtle tints from the core palette for editorial hierarchy
  charcoalMuted: STYLECIRCLE_COLORS.charcoalMuted,
  charcoalSubtle: STYLECIRCLE_COLORS.charcoalSubtle,
  champagneBorder: STYLECIRCLE_COLORS.champagneBorder,
  champagneTint: STYLECIRCLE_COLORS.champagneTint,
  blushBorder: STYLECIRCLE_COLORS.blushBorder,
  inputSurface: STYLECIRCLE_COLORS.inputSurface,
  error: STYLECIRCLE_COLORS.error,
  errorSurface: STYLECIRCLE_COLORS.errorSurface,
  errorBorder: STYLECIRCLE_COLORS.errorBorder,
  success: STYLECIRCLE_COLORS.success,
  successSurface: STYLECIRCLE_COLORS.successSurface,
  successBorder: STYLECIRCLE_COLORS.successBorder,
} as const;

export const NoirColors = {
  background: '#171214',
  surface: '#231C1F',
  surfaceElevated: '#2C2327',
  text: '#F8F1ED',
  textMuted: 'rgba(248, 241, 237, 0.72)',
  accent: '#DDB9B4',
  champagne: '#CBB28E',
  border: 'rgba(203, 178, 142, 0.24)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radii = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 30,
  pill: 999,
} as const;

export const Typography = {
  serifFamily: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'serif',
  }),
  sansFamily: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'sans-serif',
  }),
  sansMediumFamily: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    default: 'sans-serif',
  }),
} as const;

export const Shadows: Record<'card' | 'soft' | 'button', ViewStyle> = {
  card: {
    shadowColor: Colors.deepCharcoal,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  soft: {
    shadowColor: Colors.deepCharcoal,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  button: {
    shadowColor: Colors.deepCharcoal,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 5,
  },
};

