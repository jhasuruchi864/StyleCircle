git remote add origin https://github.com/jhasuruchi864/StyleCircle.gitimport React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { resolvePostMediaSource } from '@/utils/fashionAssets';

type NotifTab = 'All' | 'Likes' | 'Comments' | 'Followers' | 'Mentions' | 'Communities';

const TABS: NotifTab[] = [
  'All',
  'Likes',
  'Comments',
  'Followers',
  'Mentions',
  'Communities',
];

const TAB_TO_TYPE: Record<Exclude<NotifTab, 'All'>, string> = {
  Likes: 'like',
  Comments: 'comment',
  Followers: 'follow',
  Mentions: 'mention',
  Communities: 'community',
};

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useStyleCircleStore();

  const [activeTab, setActiveTab] = useState<NotifTab>('All');

  const filtered = useMemo(() => {
    if (activeTab === 'All') return notifications;
    const typeKey = TAB_TO_TYPE[activeTab];
    return notifications.filter((n) => n.type === typeKey);
  }, [notifications, activeTab]);

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="ACTIVITY"
      title="Notifications"
      subtitle="Likes, comments, new followers, mentions, and community updates."
      headerActions={
        <View style={styles.headerActions}>
          <Pressable
            onPress={markAllNotificationsRead}
            style={styles.actionBtn}
          >
            <Text style={styles.actionText}>Mark All Read</Text>
          </Pressable>
          <Pressable onPress={clearNotifications} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        </View>
      }
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {TABS.map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabChip, activeTab === tab && styles.tabChipActive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.tabTextActive,
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>All Caught Up</Text>
          <Text style={styles.emptyBody}>
            No notifications in "{activeTab}" right now.
          </Text>
        </View>
      ) : (
        <View style={{ gap: Spacing.sm + 2 }}>
          {filtered.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                markNotificationRead(item.id);
                if (item.targetRoute) {
                  router.push(item.targetRoute as never);
                }
              }}
              style={[styles.rowCard, !item.isRead && styles.rowCardUnread]}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.actorInitials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.msgText}>
                  <Text style={styles.actorText}>{item.actorUsername} </Text>
                  {item.message}
                </Text>
                <Text style={styles.timeText}>
                  {item.timeLabel} · {item.isRead ? 'Read' : 'Unread'}
                </Text>
              </View>
              {item.relatedMediaKey ? (
                <Image
                  source={resolvePostMediaSource(item.relatedMediaKey)}
                  style={styles.thumb}
                  resizeMode="cover"
                />
              ) : null}
            </Pressable>
          ))}
        </View>
      )}
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 8,
  },
  actionText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  clearBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.errorSurface,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 8,
  },
  clearText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
  },
  tabsRow: {
    gap: Spacing.xs + 2,
  },
  tabChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 7,
  },
  tabChipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  tabText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  tabTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.soft,
  },
  emptyTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 21,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  emptyBody: {
    marginTop: 4,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.charcoalMuted,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.md + 2,
    ...Shadows.soft,
  },
  rowCardUnread: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.champagne,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  msgText: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 19,
    color: Colors.deepCharcoal,
  },
  actorText: {
    fontFamily: Typography.sansMediumFamily,
    fontWeight: '700',
  },
  timeText: {
    marginTop: 3,
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.charcoalMuted,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: Radii.sm,
  },
});
