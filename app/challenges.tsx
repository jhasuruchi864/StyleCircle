import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { BadgePill } from '@/components/ui/BadgePill';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';

export default function ChallengesScreen() {
  const router = useRouter();
  const { challenges, toggleJoinChallenge } = useStyleCircleStore();

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="WEEKLY STYLING"
      title="Fashion Challenges"
      subtitle="Join themed styling prompts using your real wardrobe and share entries with the community."
    >
      <View style={{ gap: Spacing.lg }}>
        {challenges.map((ch) => (
          <View key={ch.id} style={styles.card}>
            <View style={styles.topRow}>
              <BadgePill label={ch.theme} tone="champagne" />
              <Text style={styles.deadline}>{ch.deadlineLabel}</Text>
            </View>
            <Text style={styles.title}>{ch.title}</Text>
            <Text style={styles.instructions}>{ch.instructions}</Text>

            <View style={styles.rulesBox}>
              <Text style={styles.rulesLabel}>CHALLENGE RULES</Text>
              {ch.rules.map((r, i) => (
                <Text key={r} style={styles.ruleLine}>
                  {i + 1}. {r}
                </Text>
              ))}
            </View>

            <View style={styles.footer}>
              <Text style={styles.entries}>
                {ch.entriesCount} creator entries
              </Text>
              <View style={styles.actions}>
                <Pressable
                  onPress={() => toggleJoinChallenge(ch.id)}
                  style={[styles.joinBtn, ch.hasJoined && styles.joinedBtn]}
                >
                  <Text
                    style={[
                      styles.joinText,
                      ch.hasJoined && styles.joinedText,
                    ]}
                  >
                    {ch.hasJoined ? 'Participating ✓' : 'Join Challenge'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(tabs)/create')}
                  style={styles.submitBtn}
                >
                  <Text style={styles.submitText}>Submit Entry</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}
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
    gap: Spacing.md,
    ...Shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deadline: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
  },
  title: {
    fontFamily: Typography.serifFamily,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  instructions: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  rulesBox: {
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.md,
    gap: 4,
  },
  rulesLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
    marginBottom: 2,
  },
  ruleLine: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  entries: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.charcoalMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  joinBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  joinedBtn: {
    backgroundColor: Colors.softBlush,
  },
  joinText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  joinedText: {
    color: Colors.deepCharcoal,
  },
  submitBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  submitText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
});
