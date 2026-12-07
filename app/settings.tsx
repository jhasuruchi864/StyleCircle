import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import {
  Colors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';

export default function SettingsScreen() {
  const router = useRouter();
  const {
    profile,
    settings,
    blockedUsernames,
    updateSettings,
    unblockUsername,
    resetLocalPreviewState,
  } = useStyleCircleStore();

  const [infoModal, setInfoModal] = useState<{
    title: string;
    body: string;
  } | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="ACCOUNT & PRIVACY"
      title="Settings"
      subtitle="Control privacy defaults, notifications, accessibility preferences, and account actions."
    >
      {/* Account */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account</Text>
        <Pressable
          onPress={() => router.push('/profile/edit' as never)}
          style={styles.row}
        >
          <View>
            <Text style={styles.rowTitle}>Personal Details</Text>
            <Text style={styles.rowSub}>
              {profile.fullName} · @{profile.username}
            </Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/reset-password' as never)}
          style={styles.row}
        >
          <View>
            <Text style={styles.rowTitle}>Password & Recovery</Text>
            <Text style={styles.rowSub}>Update or reset your password</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/verify-email' as never)}
          style={styles.row}
        >
          <View>
            <Text style={styles.rowTitle}>Email Preferences</Text>
            <Text style={styles.rowSub}>Email verification & alerts</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      </View>

      {/* Privacy */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Privacy & Safety</Text>
        <Pressable
          onPress={() =>
            updateSettings({
              accountVisibility:
                settings.accountVisibility === 'public' ? 'private' : 'public',
            })
          }
          style={styles.row}
        >
          <View>
            <Text style={styles.rowTitle}>Account Visibility</Text>
            <Text style={styles.rowSub}>
              Personal Digital Wardrobe stays private by default
            </Text>
          </View>
          <Text style={styles.statePill}>{settings.accountVisibility}</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            updateSettings({
              profileVisibility:
                settings.profileVisibility === 'everyone'
                  ? 'community'
                  : 'everyone',
            })
          }
          style={styles.row}
        >
          <View>
            <Text style={styles.rowTitle}>Profile Visibility</Text>
            <Text style={styles.rowSub}>Who can view your public lookbooks</Text>
          </View>
          <Text style={styles.statePill}>{settings.profileVisibility}</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            updateSettings({
              messagePreference:
                settings.messagePreference === 'everyone'
                  ? 'following'
                  : settings.messagePreference === 'following'
                  ? 'requests'
                  : 'everyone',
            })
          }
          style={styles.row}
        >
          <View>
            <Text style={styles.rowTitle}>Message Preferences</Text>
            <Text style={styles.rowSub}>Control who can send direct chats</Text>
          </View>
          <Text style={styles.statePill}>{settings.messagePreference}</Text>
        </Pressable>

        <View style={styles.blockedWrap}>
          <Text style={styles.rowTitle}>
            Blocked Users ({blockedUsernames.length})
          </Text>
          {blockedUsernames.length === 0 ? (
            <Text style={styles.rowSub}>No blocked accounts.</Text>
          ) : (
            blockedUsernames.map((uname) => (
              <View key={uname} style={styles.blockedRow}>
                <Text style={styles.rowSub}>@{uname}</Text>
                <Pressable onPress={() => unblockUsername(uname)}>
                  <Text style={styles.unblockText}>Unblock</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </View>

      {/* Notifications */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        {(
          [
            ['notifyLikes', 'Likes on your looks'],
            ['notifyComments', 'Comments & replies'],
            ['notifyFollowers', 'New followers'],
            ['notifyCommunities', 'Community & challenge updates'],
          ] as const
        ).map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => updateSettings({ [key]: !settings[key] })}
            style={styles.row}
          >
            <Text style={styles.rowTitle}>{label}</Text>
            <Text style={styles.statePill}>
              {settings[key] ? 'On' : 'Off'}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Preferences */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Preferences & Accessibility</Text>
        <Pressable
          onPress={() =>
            updateSettings({
              themeMode:
                settings.themeMode === 'noir' ? 'ivory' : 'noir',
            })
          }
          style={styles.row}
        >
          <View>
            <Text style={styles.rowTitle}>App Theme</Text>
            <Text style={styles.rowSub}>
              Switch between Ivory & Blush and Midnight Noir
            </Text>
          </View>
          <Text style={styles.statePill}>
            {settings.themeMode === 'noir' ? 'Midnight Noir' : 'Ivory & Blush'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() =>
            updateSettings({
              language: settings.language === 'English' ? 'Hindi' : 'English',
            })
          }
          style={styles.row}
        >
          <Text style={styles.rowTitle}>Language</Text>
          <Text style={styles.statePill}>{settings.language}</Text>
        </Pressable>

        <Pressable
          onPress={() =>
            updateSettings({ highContrastText: !settings.highContrastText })
          }
          style={styles.row}
        >
          <Text style={styles.rowTitle}>High Contrast Typography</Text>
          <Text style={styles.statePill}>
            {settings.highContrastText ? 'Enabled' : 'Standard'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => updateSettings({ reduceMotion: !settings.reduceMotion })}
          style={styles.row}
        >
          <Text style={styles.rowTitle}>Reduce Motion</Text>
          <Text style={styles.statePill}>
            {settings.reduceMotion ? 'Enabled' : 'Off'}
          </Text>
        </Pressable>
      </View>

      {/* Support */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Support & Legal</Text>
        {(
          [
            [
              'Help Center',
              'Browse STYLECIRCLE guidance on uploading wardrobe items, privacy defaults, and Mix & Match.',
            ],
            [
              'Contact Support',
              'Support requests can be routed to your STYLECIRCLE support desk once backend ticketing is connected.',
            ],
            [
              'Report a Problem',
              'Use post More menus or chat Privacy controls to report inappropriate content.',
            ],
            [
              'Terms & Privacy Policy',
              'Your uploaded wardrobe clothing photos remain private by default and are never replaced with generated clothes.',
            ],
          ] as const
        ).map(([title, body]) => (
          <Pressable
            key={title}
            onPress={() => setInfoModal({ title, body })}
            style={styles.row}
          >
            <Text style={styles.rowTitle}>{title}</Text>
            <Text style={styles.arrow}>→</Text>
          </Pressable>
        ))}
      </View>

      {/* Account Deactivation / Reset */}
      <View style={[styles.card, styles.dangerCard]}>
        <Text style={styles.sectionTitle}>Account Actions</Text>
        <Pressable
          onPress={() => setConfirmDeactivate(true)}
          style={styles.dangerBtn}
        >
          <Text style={styles.dangerBtnText}>
            Reset Local Preview / Deactivate Account
          </Text>
        </Pressable>
      </View>

      {/* Info Modal */}
      <Modal
        visible={Boolean(infoModal)}
        transparent
        animationType="fade"
        onRequestClose={() => setInfoModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{infoModal?.title}</Text>
            <Text style={styles.modalBody}>{infoModal?.body}</Text>
            <Pressable
              onPress={() => setInfoModal(null)}
              style={styles.modalCloseBtn}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <Modal
        visible={confirmDeactivate}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmDeactivate(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Confirm Local Reset</Text>
            <Text style={styles.modalBody}>
              This clears local preview drafts, wardrobe uploads, and settings
              and returns to the Welcome Screen. Live server account deletion
              will connect to the backend account endpoint.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setConfirmDeactivate(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setConfirmDeactivate(false);
                  resetLocalPreviewState();
                  router.replace('/');
                }}
                style={styles.confirmDangerBtn}
              >
                <Text style={styles.confirmDangerText}>Confirm Reset</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.soft,
  },
  dangerCard: {
    borderColor: Colors.errorBorder,
  },
  sectionTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.blushBorder,
    paddingVertical: Spacing.sm + 3,
  },
  rowTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  rowSub: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  arrow: {
    fontSize: 15,
    color: Colors.champagne,
    fontWeight: '700',
  },
  statePill: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    textTransform: 'capitalize',
  },
  blockedWrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.blushBorder,
    paddingTop: Spacing.sm + 2,
    gap: 6,
  },
  blockedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unblockText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.champagne,
  },
  dangerBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.errorSurface,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
    paddingVertical: 12,
    alignItems: 'center',
  },
  dangerBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.error,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(57, 45, 48, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 21,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  modalBody: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  modalCloseBtn: {
    alignSelf: 'flex-end',
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  modalCloseText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  cancelBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  cancelText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  confirmDangerBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  confirmDangerText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
});
