import React, { useState } from 'react';
import {
  Image,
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
import { PrimaryButton } from '@/components/PrimaryButton';
import { BackArrowIcon } from '@/components/auth/AuthIcons';
import { AuthTextField } from '@/components/auth/AuthTextField';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import { pickImagesFromDevice } from '@/utils/deviceImagePicker';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

const INTERESTS = [
  'Minimalist Editorial',
  'Old Money',
  'Streetwear',
  'Ethnic Fusion',
  'Monochrome',
  'Tailored Workwear',
  'Sustainable Capsule',
  'Evening Luxury',
];

const STYLE_CARDS = [
  {
    id: 'Minimalist Editorial',
    title: 'Ivory Tailoring',
    subtitle: 'Relaxed blazers, silk basics & structured trousers',
    mediaKey: 'ivory-blazer',
  },
  {
    id: 'Modern Ethnic',
    title: 'Contemporary Craft',
    subtitle: 'Organza sarees, handloom drapes & subtle gold accents',
    mediaKey: 'blush-saree',
  },
  {
    id: 'Streetwear & Denim',
    title: 'Urban Layers',
    subtitle: 'Cropped outerwear, washed denim & clean sneakers',
    mediaKey: 'streetwear-denim',
  },
  {
    id: 'Evening Luxury',
    title: 'After-Hours Satin',
    subtitle: 'Liquid champagne silhouettes & wool overcoats',
    mediaKey: 'evening-silk',
  },
];

const COLOR_SWATCHES = [
  { name: 'Ivory', hex: '#F8F1ED' },
  { name: 'Dusty Rose', hex: '#DDB9B4' },
  { name: 'Soft Blush', hex: '#E8D4D0' },
  { name: 'Charcoal', hex: '#392D30' },
  { name: 'Champagne', hex: '#B49A78' },
  { name: 'Black', hex: '#1B1718' },
  { name: 'Navy', hex: '#24324A' },
  { name: 'Olive', hex: '#636B4E' },
  { name: 'Burgundy', hex: '#6D2C3B' },
  { name: 'Emerald', hex: '#2B5B4B' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { profile, updateProfile } = useStyleCircleStore();

  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [stylesPicked, setStylesPicked] = useState<string[]>(
    profile.preferredStyles,
  );
  const [colorsPicked, setColorsPicked] = useState<string[]>(
    profile.favouriteColors,
  );
  const [fullName, setFullName] = useState(profile.fullName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUri, setAvatarUri] = useState<string | undefined>(
    profile.avatarUri,
  );
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  const isWide = width >= 720;

  const toggle = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) => {
    setter((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  };

  const handlePickAvatar = async () => {
    const result = await pickImagesFromDevice({ multiple: false });
    if (result.error) {
      setUploadNote(result.error);
      return;
    }
    if (result.images[0]) {
      setAvatarUri(result.images[0].uri);
      setUploadNote(null);
    }
  };

  const handleFinish = () => {
    updateProfile({
      fullName: fullName.trim() || profile.fullName,
      bio: bio.trim() || profile.bio,
      avatarUri,
      interests,
      preferredStyles: stylesPicked,
      favouriteColors: colorsPicked,
      onboardingCompleted: true,
    });
    router.replace('/(tabs)/feed');
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isWide && { maxWidth: 680 }]}>
          <View style={styles.topRow}>
            <Pressable
              onPress={handleBack}
              hitSlop={10}
              style={({ pressed }) => [
                styles.backPill,
                pressed && { opacity: 0.72 },
              ]}
            >
              <BackArrowIcon color={Colors.deepCharcoal} />
              <Text style={styles.backText}>Back</Text>
            </Pressable>

            <Pressable
              onPress={() => router.replace('/(tabs)/feed')}
              hitSlop={10}
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          </View>

          <BrandWordmark compact />

          {/* Progress Bar */}
          <View style={styles.progressWrap}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressStep}>STEP {step} OF 4</Text>
              <Text style={styles.progressPct}>{step * 25}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${step * 25}%` }]}
              />
            </View>
          </View>

          <View style={styles.card}>
            {step === 1 ? (
              <>
                <Text style={styles.eyebrow}>FASHION INTERESTS</Text>
                <Text style={styles.title}>What Inspires Your Closet?</Text>
                <Text style={styles.subtitle}>
                  Choose the fashion worlds you want prioritized in your feed
                  and Explore discovery.
                </Text>
                <View style={styles.chipGrid}>
                  {INTERESTS.map((item) => {
                    const active = interests.includes(item);
                    return (
                      <Pressable
                        key={item}
                        onPress={() => toggle(setInterests, item)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <Text style={styles.eyebrow}>PERSONAL STYLE SELECTION</Text>
                <Text style={styles.title}>Select Your Signature Looks</Text>
                <Text style={styles.subtitle}>
                  Pick one or more editorial silhouettes that match how you
                  dress.
                </Text>
                <View style={styles.styleCardsGrid}>
                  {STYLE_CARDS.map((card) => {
                    const active = stylesPicked.includes(card.id);
                    return (
                      <Pressable
                        key={card.id}
                        onPress={() => toggle(setStylesPicked, card.id)}
                        style={[
                          styles.styleCard,
                          isWide && styles.styleCardWide,
                          active && styles.styleCardActive,
                        ]}
                      >
                        <Image
                          source={resolvePostMediaSource(card.mediaKey)}
                          style={styles.styleCardImg}
                          resizeMode="cover"
                        />
                        <View style={styles.styleCardBody}>
                          <Text style={styles.styleCardTitle}>{card.title}</Text>
                          <Text style={styles.styleCardSub}>
                            {card.subtitle}
                          </Text>
                          <Text style={styles.styleCardBadge}>
                            {active ? 'Selected' : 'Tap to select'}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <Text style={styles.eyebrow}>FAVOURITE COLOURS</Text>
                <Text style={styles.title}>Build Your Colour Palette</Text>
                <Text style={styles.subtitle}>
                  Select shades you wear most often for smarter outfit sorting.
                </Text>
                <View style={styles.swatchGrid}>
                  {COLOR_SWATCHES.map((swatch) => {
                    const active = colorsPicked.includes(swatch.name);
                    return (
                      <Pressable
                        key={swatch.name}
                        onPress={() => toggle(setColorsPicked, swatch.name)}
                        style={[
                          styles.swatchCard,
                          active && styles.swatchCardActive,
                        ]}
                      >
                        <View
                          style={[
                            styles.swatchDot,
                            { backgroundColor: swatch.hex },
                          ]}
                        />
                        <Text style={styles.swatchLabel}>{swatch.name}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            {step === 4 ? (
              <>
                <Text style={styles.eyebrow}>PROFILE SETUP</Text>
                <Text style={styles.title}>Introduce Yourself</Text>
                <Text style={styles.subtitle}>
                  Add a real photo from your device and a short style bio.
                </Text>

                <View style={styles.avatarRow}>
                  <View style={styles.avatarCircle}>
                    {avatarUri ? (
                      <Image
                        source={{ uri: avatarUri }}
                        style={styles.avatarImg}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.avatarInitials}>
                        {(fullName || 'SM').slice(0, 2).toUpperCase()}
                      </Text>
                    )}
                  </View>
                  <View style={styles.avatarActions}>
                    <Pressable
                      onPress={handlePickAvatar}
                      style={styles.uploadPhotoBtn}
                    >
                      <Text style={styles.uploadPhotoText}>
                        {avatarUri ? 'Change Profile Photo' : 'Upload Profile Photo'}
                      </Text>
                    </Pressable>
                    {uploadNote ? (
                      <Text style={styles.uploadNote}>{uploadNote}</Text>
                    ) : null}
                  </View>
                </View>

                <View style={{ gap: Spacing.md, marginTop: Spacing.lg }}>
                  <AuthTextField
                    label="Display Name"
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Your full name"
                  />
                  <AuthTextField
                    label="Style Bio"
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Describe your wardrobe aesthetic..."
                    multiline
                  />
                </View>
              </>
            ) : null}

            <PrimaryButton
              label={step < 4 ? 'Continue' : 'Enter STYLECIRCLE'}
              onPress={() => {
                if (step < 4) {
                  setStep((s) => s + 1);
                } else {
                  handleFinish();
                }
              }}
              style={styles.continueBtn}
            />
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
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    gap: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  backText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  skipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.champagne,
    textDecorationLine: 'underline',
  },
  progressWrap: {
    gap: Spacing.xs,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStep: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.3,
    color: Colors.champagne,
  },
  progressPct: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.charcoalMuted,
  },
  progressTrack: {
    height: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.softBlush,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.deepCharcoal,
    borderRadius: Radii.pill,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  eyebrow: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
    color: Colors.champagne,
  },
  title: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.serifFamily,
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  subtitle: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.charcoalMuted,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  chip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm,
  },
  chipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  chipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  chipTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  styleCardsGrid: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  styleCard: {
    width: '100%',
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    overflow: 'hidden',
  },
  styleCardWide: {
    width: '48%',
  },
  styleCardActive: {
    borderColor: Colors.deepCharcoal,
    backgroundColor: Colors.softBlush,
  },
  styleCardImg: {
    width: '100%',
    height: 150,
  },
  styleCardBody: {
    padding: Spacing.md,
  },
  styleCardTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  styleCardSub: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    color: Colors.charcoalMuted,
  },
  styleCardBadge: {
    marginTop: Spacing.sm,
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  swatchGrid: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  swatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  swatchCardActive: {
    borderColor: Colors.deepCharcoal,
    backgroundColor: Colors.softBlush,
  },
  swatchDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
  },
  swatchLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  avatarRow: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.softBlush,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarInitials: {
    fontFamily: Typography.serifFamily,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  avatarActions: {
    flex: 1,
    gap: Spacing.xs,
  },
  uploadPhotoBtn: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
  },
  uploadPhotoText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  uploadNote: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.error,
  },
  continueBtn: {
    marginTop: Spacing.xl,
  },
});
