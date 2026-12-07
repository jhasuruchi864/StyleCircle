import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandWordmark } from '@/components/BrandWordmark';
import { BackArrowIcon } from '@/components/auth/AuthIcons';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';

interface MobileScreenShellProps {
  title: string;
  eyebrow: string;
  subtitle: string;
  children?: React.ReactNode;
  showQuickLinks?: boolean;
  showBack?: boolean;
}

const SECONDARY_LINKS = [
  { label: 'AI Studio', route: '/ai-studio' as const },
  { label: 'Alerts', route: '/notifications' as const },
  { label: 'Messages', route: '/messages' as const },
  { label: 'Groups', route: '/communities' as const },
  { label: 'Settings', route: '/settings' as const },
];

export function MobileScreenShell({
  title,
  eyebrow,
  subtitle,
  children,
  showQuickLinks = true,
  showBack = false,
}: MobileScreenShellProps) {
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/feed');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {showBack ? (
          <Pressable
            onPress={handleBack}
            hitSlop={10}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backPill,
              pressed && { opacity: 0.72 },
            ]}
          >
            <BackArrowIcon color={Colors.deepCharcoal} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        ) : null}

        <View style={styles.header}>
          <BrandWordmark compact />
        </View>

        {showQuickLinks ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickLinksRow}
          >
            {SECONDARY_LINKS.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => router.push(item.route)}
                style={({ pressed }) => [
                  styles.quickPill,
                  pressed && { opacity: 0.72 },
                ]}
              >
                <Text style={styles.quickPillText}>{item.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {children ? <View style={styles.body}>{children}</View> : null}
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
    gap: Spacing.lg,
  },
  header: {
    alignItems: 'center',
  },
  backPill: {
    alignSelf: 'flex-start',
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
  quickLinksRow: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  quickPill: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.xs + 3,
    ...Shadows.soft,
  },
  quickPillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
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
    textTransform: 'uppercase',
  },
  title: {
    marginTop: Spacing.xs + 2,
    fontFamily: Typography.serifFamily,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.charcoalMuted,
  },
  body: {
    marginTop: Spacing.lg,
  },
});
