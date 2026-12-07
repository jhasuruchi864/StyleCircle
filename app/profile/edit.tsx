import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { PrimaryButton } from '@/components/PrimaryButton';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';
import { pickImagesFromDevice } from '@/utils/deviceImagePicker';

const INTEREST_OPTIONS = [
  'Minimalist Editorial',
  'Capsule Wardrobe',
  'Old Money',
  'Streetwear',
  'Ethnic Fusion',
  'Monochrome',
  'Evening Luxury',
  'Sustainable',
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useStyleCircleStore();

  const [fullName, setFullName] = useState(profile.fullName);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUri, setAvatarUri] = useState(profile.avatarUri);
  const [coverUri, setCoverUri] = useState(profile.coverUri);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const pickPhoto = async (target: 'avatar' | 'cover') => {
    const res = await pickImagesFromDevice({ multiple: false });
    if (res.error) {
      setFeedback({ variant: 'error', title: 'Upload Error', message: res.error });
      return;
    }
    if (res.images[0]) {
      if (target === 'avatar') setAvatarUri(res.images[0].uri);
      else setCoverUri(res.images[0].uri);
    }
  };

  const handleSave = () => {
    const cleanedUsername = username.trim().replace(/^@+/, '').toLowerCase();
    if (fullName.trim().length < 2) {
      setFeedback({
        variant: 'error',
        title: 'Invalid Name',
        message: 'Display name must be at least 2 characters.',
      });
      return;
    }
    if (cleanedUsername.length < 3) {
      setFeedback({
        variant: 'error',
        title: 'Invalid Username',
        message: 'Username must be at least 3 characters.',
      });
      return;
    }

    updateProfile({
      fullName: fullName.trim(),
      username: cleanedUsername,
      bio: bio.trim(),
      avatarUri,
      coverUri,
      interests,
    });
    router.replace('/(tabs)/profile');
  };

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="CREATOR SETTINGS"
      title="Edit Profile"
      subtitle="Update your profile photo, cover, bio, and fashion interests."
    >
      <View style={styles.card}>
        <View style={styles.photoControls}>
          <Pressable
            onPress={() => pickPhoto('avatar')}
            style={styles.photoBtn}
          >
            <Text style={styles.photoBtnText}>Upload Profile Photo</Text>
          </Pressable>
          <Pressable
            onPress={() => pickPhoto('cover')}
            style={styles.photoBtn}
          >
            <Text style={styles.photoBtnText}>Upload Cover Image</Text>
          </Pressable>
        </View>

        {avatarUri || coverUri ? (
          <View style={styles.previewRow}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarPreview} />
            ) : null}
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={styles.coverPreview} />
            ) : null}
          </View>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>DISPLAY NAME</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>USERNAME</Text>
          <TextInput
            value={username}
            onChangeText={(t) => setUsername(t.replace(/\s+/g, ''))}
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>BIO</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            multiline
            style={styles.textArea}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>FASHION INTERESTS</Text>
          <View style={styles.chipWrap}>
            {INTEREST_OPTIONS.map((tag) => {
              const active = interests.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() =>
                    setInterests((prev) =>
                      prev.includes(tag)
                        ? prev.filter((x) => x !== tag)
                        : [...prev, tag],
                    )
                  }
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {tag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {feedback ? (
          <FormFeedbackBanner
            variant={feedback.variant}
            title={feedback.title}
            message={feedback.message}
          />
        ) : null}

        <PrimaryButton label="Save Profile Changes" onPress={handleSave} />
      </View>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    gap: Spacing.lg,
    ...Shadows.card,
  },
  photoControls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  photoBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  photoBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  previewRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  avatarPreview: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  coverPreview: {
    flex: 1,
    height: 64,
    borderRadius: Radii.md,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  input: {
    height: 46,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  textArea: {
    minHeight: 90,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  chipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  chipTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
});
