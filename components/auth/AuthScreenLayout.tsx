import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandWordmark } from '@/components/BrandWordmark';
import { FadeSlideIn } from '@/components/FadeSlideIn';
import { BackArrowIcon } from '@/components/auth/AuthIcons';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';

interface AuthScreenLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onBackPress?: () => void;
  backLabel?: string;
}

/**
 * Shared responsive, keyboard-aware editorial layout for STYLECIRCLE auth screens.
 */
export function AuthScreenLayout({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
  onBackPress,
  backLabel = 'Back',
}: AuthScreenLayoutProps) {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const isCompactHeight = height < 700;
  const isTablet = width >= 600;
  const horizontalPadding = isTablet ? Spacing.xxxl : Spacing.xl;
  const maxContentWidth = isTablet ? 480 : Math.min(width, 460);

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPadding,
              paddingTop: isCompactHeight ? Spacing.sm : Spacing.md,
              paddingBottom: isCompactHeight ? Spacing.lg : Spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={[styles.inner, { maxWidth: maxContentWidth }]}>
            {/* Top Navigation Bar */}
            <View style={styles.topBar}>
              <Pressable
                onPress={handleBack}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={backLabel}
                style={({ pressed }) => [
                  styles.backPill,
                  pressed && styles.backPillPressed,
                ]}
              >
                <BackArrowIcon color={Colors.deepCharcoal} />
                <Text style={styles.backText}>{backLabel}</Text>
              </Pressable>
            </View>

            {/* Brand Identity */}
            <FadeSlideIn delay={30} offsetY={10} style={styles.brandWrap}>
              <BrandWordmark compact />
            </FadeSlideIn>

            {/* Editorial Form Surface */}
            <FadeSlideIn
              delay={110}
              offsetY={16}
              style={[
                styles.cardOuter,
                { marginTop: isCompactHeight ? Spacing.md : Spacing.xl },
              ]}
            >
              <View style={styles.cardBackplate} />
              <View
                style={[
                  styles.card,
                  isCompactHeight && styles.cardCompact,
                ]}
              >
                <View style={styles.headingBlock}>
                  <Text style={styles.eyebrow}>{eyebrow}</Text>
                  <Text
                    style={[
                      styles.title,
                      isCompactHeight && styles.titleCompact,
                    ]}
                  >
                    {title}
                  </Text>
                  <Text style={styles.subtitle}>{subtitle}</Text>
                </View>

                <View style={styles.formBody}>{children}</View>
              </View>
            </FadeSlideIn>

            {/* Bottom Prompt */}
            {footer ? (
              <FadeSlideIn delay={190} offsetY={12} style={styles.footerWrap}>
                {footer}
              </FadeSlideIn>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  inner: {
    flex: 1,
    width: '100%',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: Spacing.sm,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    paddingVertical: Spacing.xs + 3,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    ...Shadows.soft,
  },
  backPillPressed: {
    opacity: 0.72,
  },
  backText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  brandWrap: {
    marginTop: Spacing.xs,
    alignItems: 'center',
  },
  cardOuter: {
    position: 'relative',
    width: '100%',
  },
  cardBackplate: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: -5,
    bottom: -6,
    borderRadius: Radii.lg,
    backgroundColor: Colors.softBlush,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl + 4,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    ...Shadows.card,
  },
  cardCompact: {
    paddingHorizontal: Spacing.lg + 2,
    paddingVertical: Spacing.lg + 4,
  },
  headingBlock: {
    marginBottom: Spacing.lg + 2,
  },
  eyebrow: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.7,
    color: Colors.champagne,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.serifFamily,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: Colors.deepCharcoal,
  },
  titleCompact: {
    fontSize: 24,
    lineHeight: 30,
  },
  subtitle: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.sansFamily,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.charcoalMuted,
  },
  formBody: {
    width: '100%',
  },
  footerWrap: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
});
