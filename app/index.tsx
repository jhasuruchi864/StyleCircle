import React from 'react';
import {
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
import { EditorialHeroCard } from '@/components/EditorialHeroCard';
import { FadeSlideIn } from '@/components/FadeSlideIn';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const isCompactHeight = height < 700;
  const isTablet = width >= 600;
  const horizontalPadding = isTablet ? Spacing.xxxl : Spacing.xl;
  const maxContentWidth = isTablet ? 480 : width;

  // Responsive hero card dimensions tuned across Android screen sizes
  const cardWidth = Math.min(
    maxContentWidth - horizontalPadding * 2 - 6,
    isTablet ? 400 : 380,
  );
  const heroRatio = isCompactHeight ? 0.39 : 0.45;
  const cardHeight = Math.round(
    Math.min(Math.max(height * heroRatio, 235), 420),
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View
          style={[
            styles.innerContainer,
            {
              maxWidth: maxContentWidth,
              paddingTop: isCompactHeight ? Spacing.md : Spacing.lg,
              paddingBottom: isCompactHeight ? Spacing.md : Spacing.xl,
            },
          ]}
        >
          {/* Top Brand Identity */}
          <FadeSlideIn delay={40} offsetY={12}>
            <BrandWordmark compact={isCompactHeight} />
          </FadeSlideIn>

          {/* Editorial Hero Showcase */}
          <FadeSlideIn
            delay={140}
            offsetY={18}
            style={[
              styles.heroSection,
              { marginVertical: isCompactHeight ? Spacing.md : Spacing.xl },
            ]}
          >
            <EditorialHeroCard width={cardWidth} height={cardHeight} />
          </FadeSlideIn>

          {/* Editorial Copy & Actions */}
          <View style={styles.bottomSection}>
            <FadeSlideIn delay={240} offsetY={16}>
              <Text
                style={[
                  styles.headline,
                  isCompactHeight && styles.headlineCompact,
                ]}
              >
                Your Fashion, Your Community.
              </Text>
              <Text
                style={[
                  styles.description,
                  isCompactHeight && styles.descriptionCompact,
                ]}
              >
                Discover outfits, organize your wardrobe and find your perfect
                style with AI.
              </Text>
            </FadeSlideIn>

            <FadeSlideIn
              delay={340}
              offsetY={14}
              style={[
                styles.actionsWrap,
                { marginTop: isCompactHeight ? Spacing.lg : Spacing.xl },
              ]}
            >
              <PrimaryButton
                label="Get Started"
                onPress={() => router.push('/signup')}
                accessibilityHint="Create your STYLECIRCLE account"
              />

              <Pressable
                onPress={() => router.push('/login')}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Already have an account? Log In"
                style={({ pressed }) => [
                  styles.loginButton,
                  pressed && styles.loginButtonPressed,
                ]}
              >
                <Text style={styles.loginPrompt}>
                  Already have an account?{' '}
                  <Text style={styles.loginLink}>Log In</Text>
                </Text>
              </Pressable>
            </FadeSlideIn>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  innerContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between',
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSection: {
    width: '100%',
  },
  headline: {
    fontFamily: Typography.serifFamily,
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '600',
    letterSpacing: -0.3,
    color: Colors.deepCharcoal,
    textAlign: 'center',
  },
  headlineCompact: {
    fontSize: 25,
    lineHeight: 31,
  },
  description: {
    marginTop: Spacing.sm + 2,
    fontFamily: Typography.sansFamily,
    fontSize: 14.5,
    lineHeight: 22,
    color: Colors.charcoalMuted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
  descriptionCompact: {
    marginTop: Spacing.xs + 2,
    fontSize: 13.5,
    lineHeight: 20,
  },
  actionsWrap: {
    width: '100%',
  },
  loginButton: {
    marginTop: Spacing.md + 2,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
  },
  loginButtonPressed: {
    opacity: 0.65,
  },
  loginPrompt: {
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.charcoalMuted,
  },
  loginLink: {
    fontFamily: Typography.sansMediumFamily,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    textDecorationLine: 'underline',
  },
});

