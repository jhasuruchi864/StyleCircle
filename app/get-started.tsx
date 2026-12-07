import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandWordmark } from '@/components/BrandWordmark';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

export default function GetStartedScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <BrandWordmark compact />
        <View style={styles.card}>
          <Text style={styles.eyebrow}>ONBOARDING</Text>
          <Text style={styles.title}>Build Your Digital Wardrobe</Text>
          <Text style={styles.body}>
            Upload photos of your real pieces and let STYLECIRCLE curate
            personal mix-and-match looks tailored to your closet.
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.75 }]}
            accessibilityRole="button"
          >
            <Text style={styles.backText}>Back to Welcome</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.warmIvory,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    justifyContent: 'space-between',
  },
  card: {
    marginVertical: 'auto',
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
  },
  eyebrow: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    letterSpacing: 1.6,
    color: Colors.champagne,
  },
  title: {
    marginTop: Spacing.sm,
    fontFamily: Typography.serifFamily,
    fontSize: 26,
    lineHeight: 32,
    color: Colors.deepCharcoal,
  },
  body: {
    marginTop: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 14.5,
    lineHeight: 22,
    color: Colors.charcoalMuted,
  },
  backBtn: {
    marginTop: Spacing.xl,
    alignSelf: 'flex-start',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radii.pill,
    backgroundColor: Colors.softBlush,
  },
  backText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
    fontWeight: '600',
  },
});

