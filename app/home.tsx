import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { PrimaryButton } from '@/components/PrimaryButton';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import { ApiError } from '@/services/api/client';

const STYLE_TAGS = [
  'minimalist',
  'old money',
  'streetwear',
  'editorial',
  'ethnic fusion',
  'monochrome',
  'sustainable',
  'resort wear',
];

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user, isHydrating, signOut, updateInterests } = useAuth();
  const { updateProfile } = useStyleCircleStore();

  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSavingTags, setIsSavingTags] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isHydrating && !user) {
      router.replace('/login');
    }
  }, [isHydrating, user, router]);

  useEffect(() => {
    if (user) {
      setSelectedTags(user.interests);
    }
  }, [user]);

  const isTablet = width >= 600;
  const maxWidth = isTablet ? 520 : Math.min(width, 480);

  const toggleTag = (tag: string) => {
    setFeedback(null);
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleSaveInterests = async () => {
    if (isSavingTags) {
      return;
    }
    setIsSavingTags(true);
    setFeedback(null);

    try {
      await updateInterests(selectedTags);
      updateProfile({ interests: selectedTags });
      setFeedback({
        variant: 'success',
        title: 'Style Profile Saved',
        message: 'Your fashion interests are saved in PostgreSQL.',
      });
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.detail
          : 'Could not update your fashion interests.';
      setFeedback({
        variant: 'error',
        title: 'Save Failed',
        message,
      });
    } finally {
      setIsSavingTags(false);
    }
  };

  const handleSignOut = async () => {
    if (isSigningOut) {
      return;
    }
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
    router.replace('/');
  };

  if (isHydrating || !user) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <BrandWordmark compact />
        <ActivityIndicator
          size="large"
          color={Colors.deepCharcoal}
          style={styles.loader}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, { maxWidth }]}>
          <View style={styles.headerRow}>
            <BrandWordmark compact />
          </View>

          <FadeSlideIn delay={40} offsetY={14}>
            <View style={styles.profileCard}>
              <Text style={styles.eyebrow}>AUTHENTICATED MEMBER</Text>
              <Text style={styles.welcomeTitle}>
                Welcome, {user.full_name}
              </Text>
              <Text style={styles.metaText}>
                @{user.username} · {user.email}
              </Text>
              <View style={styles.divider} />
              <Text style={styles.sectionLabel}>YOUR FASHION INTERESTS</Text>
              <Text style={styles.sectionHint}>
                Select aesthetics that define your wardrobe. Saved directly to
                your account.
              </Text>

              <View style={styles.tagsWrap}>
                {STYLE_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => toggleTag(tag)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={({ pressed }) => [
                        styles.tagChip,
                        active && styles.tagChipActive,
                        pressed && { opacity: 0.75 },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tagLabel,
                          active && styles.tagLabelActive,
                        ]}
                      >
                        {tag}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {feedback ? (
                <View style={styles.feedbackWrap}>
                  <FormFeedbackBanner
                    variant={feedback.variant}
                    title={feedback.title}
                    message={feedback.message}
                  />
                </View>
              ) : null}

              <PrimaryButton
                label={isSavingTags ? 'Saving...' : 'Save Fashion Interests'}
                onPress={handleSaveInterests}
                loading={isSavingTags}
                style={styles.saveBtn}
              />

              <Pressable
                onPress={() => router.push('/(tabs)/feed')}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.openAppBtn,
                  pressed && { opacity: 0.78 },
                ]}
              >
                <Text style={styles.openAppText}>Open STYLECIRCLE App</Text>
              </Pressable>
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={120} offsetY={14}>
            <View style={styles.roadmapCard}>
              <Text style={styles.eyebrow}>NEXT PHASES</Text>
              <Text style={styles.roadmapTitle}>
                Wardrobe & AI Mix & Match
              </Text>
              <Text style={styles.roadmapBody}>
                Your account session is live. Next, we will enable Camera &
                Gallery clothing uploads (Cloudinary) and AI outfit combination
                ranking using your real uploaded items.
              </Text>
            </View>
          </FadeSlideIn>

          <Pressable
            onPress={handleSignOut}
            disabled={isSigningOut}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.logoutBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={styles.logoutText}>
              {isSigningOut ? 'Signing Out...' : 'Sign Out'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  loader: {
    marginTop: Spacing.sm,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
  container: {
    width: '100%',
    gap: Spacing.xl,
  },
  headerRow: {
    alignItems: 'center',
  },
  profileCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    ...Shadows.card,
  },
  eyebrow: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
    color: Colors.champagne,
  },
  welcomeTitle: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.serifFamily,
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  metaText: {
    marginTop: Spacing.xs,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.blushBorder,
    marginVertical: Spacing.lg,
  },
  sectionLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 1.3,
    color: Colors.deepCharcoal,
  },
  sectionHint: {
    marginTop: Spacing.xs,
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.charcoalMuted,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  tagChip: {
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
  },
  tagChipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  tagLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
    textTransform: 'capitalize',
  },
  tagLabelActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  feedbackWrap: {
    marginTop: Spacing.lg,
  },
  saveBtn: {
    marginTop: Spacing.lg,
  },
  openAppBtn: {
    marginTop: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
  },
  openAppText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  roadmapCard: {
    backgroundColor: Colors.softBlush,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
  },
  roadmapTitle: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.serifFamily,
    fontSize: 21,
    lineHeight: 27,
    color: Colors.deepCharcoal,
  },
  roadmapBody: {
    marginTop: Spacing.sm,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  logoutBtn: {
    alignSelf: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
  },
  logoutText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
});
