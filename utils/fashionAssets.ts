import { ImageSourcePropType } from 'react-native';

export const EDITORIAL_MEDIA_MAP: Record<string, ImageSourcePropType> = {
  'editorial-hero': require('@/assets/images/editorial-hero.png'),
  'ivory-blazer': require('@/assets/images/fashion/lookbook-ivory-blazer.jpg'),
  'blush-saree': require('@/assets/images/fashion/lookbook-blush-saree.jpg'),
  'streetwear-denim': require('@/assets/images/fashion/lookbook-streetwear-denim.jpg'),
  'evening-silk': require('@/assets/images/fashion/lookbook-evening-silk.jpg'),
};

export function resolvePostMediaSource(
  mediaKey?: string,
  customUri?: string,
): ImageSourcePropType {
  if (customUri) {
    return { uri: customUri };
  }
  if (mediaKey && EDITORIAL_MEDIA_MAP[mediaKey]) {
    return EDITORIAL_MEDIA_MAP[mediaKey];
  }
  return EDITORIAL_MEDIA_MAP['editorial-hero'];
}
