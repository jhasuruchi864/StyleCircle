import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandWordmark } from '@/components/BrandWordmark';
import { BackArrowIcon } from '@/components/auth/AuthIcons';
import { BadgePill } from '@/components/ui/BadgePill';
import {
  Colors,
  NoirColors,
  Radii,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { useStyleCircleStore } from '@/context/StyleCircleStoreContext';

interface NavRouteItem {
  label: string;
  shortLabel: string;
  path: string;
  matchPrefixes: string[];
}

const SIDEBAR_ITEMS: NavRouteItem[] = [
  { label: 'Home', shortLabel: 'Home', path: '/(tabs)/feed', matchPrefixes: ['/feed'] },
  { label: 'Explore', shortLabel: 'Explore', path: '/(tabs)/explore', matchPrefixes: ['/explore', '/search'] },
  { label: 'Create', shortLabel: 'Create', path: '/(tabs)/create', matchPrefixes: ['/create', '/drafts'] },
  { label: 'My Wardrobe', shortLabel: 'Wardrobe', path: '/(tabs)/wardrobe', matchPrefixes: ['/wardrobe'] },
  { label: 'AI Studio', shortLabel: 'AI', path: '/ai-studio', matchPrefixes: ['/ai-studio', '/outfits'] },
  { label: 'Communities', shortLabel: 'Groups', path: '/communities', matchPrefixes: ['/communities', '/challenges'] },
  { label: 'Messages', shortLabel: 'Chat', path: '/messages', matchPrefixes: ['/messages'] },
  { label: 'Notifications', shortLabel: 'Alerts', path: '/notifications', matchPrefixes: ['/notifications'] },
  { label: 'Saved Collections', shortLabel: 'Saved', path: '/saved', matchPrefixes: ['/saved'] },
  { label: 'Profile', shortLabel: 'Profile', path: '/(tabs)/profile', matchPrefixes: ['/profile'] },
  { label: 'Settings', shortLabel: 'Settings', path: '/settings', matchPrefixes: ['/settings'] },
];

const TRENDING_HASHTAGS = [
  '#IvoryTailoring',
  '#SareeEdit',
  '#StreetwearDenim',
  '#EveningSilk',
  '#CapsuleWardrobe',
];

const FASHION_TOPICS = [
  'Monochrome Capsule',
  'Organza & Handloom',
  'Structured Outerwear',
  'Warm Neutrals',
];

interface ResponsiveAppShellProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  hideRightSidebar?: boolean;
  showBack?: boolean;
  customRightSidebar?: React.ReactNode;
}

export function ResponsiveAppShell({
  title,
  eyebrow,
  subtitle,
  headerActions,
  children,
  hideRightSidebar = false,
  showBack = false,
  customRightSidebar,
}: ResponsiveAppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const {
    profile,
    creators,
    notifications,
    chatThreads,
    wardrobeItems,
    savedOutfits,
    collections,
    settings,
    updateSettings,
    toggleFollowCreator,
    addSearchQuery,
  } = useStyleCircleStore();

  const isNoir = settings.themeMode === 'noir';

  const [globalQuery, setGlobalQuery] = useState('');

  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const isDesktopOrTablet = width >= 768;

  const unreadAlerts = notifications.filter((n) => !n.isRead).length;
  const unreadChats = chatThreads.reduce((acc, t) => acc + t.unreadCount, 0);

  const handleSearchSubmit = () => {
    const cleaned = globalQuery.trim();
    if (!cleaned) {
      router.push('/search' as never);
      return;
    }
    addSearchQuery(cleaned);
    router.push({ pathname: '/search' as never, params: { q: cleaned } } as never);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/feed');
    }
  };

  const isRouteActive = (item: NavRouteItem) =>
    item.matchPrefixes.some(
      (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`),
    );

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        isNoir && { backgroundColor: NoirColors.background },
      ]}
      edges={['top']}
    >
      {/* Desktop / Tablet Top Bar */}
      {isDesktopOrTablet ? (
        <View
          style={[
            styles.desktopTopBar,
            isNoir && {
              backgroundColor: NoirColors.surface,
              borderBottomColor: NoirColors.border,
            },
          ]}
        >
          <View style={styles.topBarInner}>
            <Pressable
              onPress={() => router.push('/(tabs)/feed')}
              style={styles.topBarBrand}
            >
              <BrandWordmark compact />
            </Pressable>

            <View style={styles.searchBarWrap}>
              <TextInput
                value={globalQuery}
                onChangeText={setGlobalQuery}
                onSubmitEditing={handleSearchSubmit}
                placeholder="Search outfits, creators, tags, or communities..."
                placeholderTextColor={Colors.charcoalSubtle}
                returnKeyType="search"
                accessibilityLabel="Global search"
                style={styles.searchInput}
              />
              <Pressable
                onPress={handleSearchSubmit}
                style={({ pressed }) => [
                  styles.searchGoBtn,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text style={styles.searchGoText}>Search</Text>
              </Pressable>
            </View>

            <View style={styles.topBarActions}>
              <Pressable
                onPress={() =>
                  updateSettings({
                    themeMode: isNoir ? 'ivory' : 'noir',
                  })
                }
                style={({ pressed }) => [
                  styles.iconPill,
                  isNoir && {
                    backgroundColor: NoirColors.surfaceElevated,
                    borderColor: NoirColors.border,
                  },
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text
                  style={[
                    styles.iconPillText,
                    isNoir && { color: NoirColors.text },
                  ]}
                >
                  {isNoir ? '☀️ Ivory' : '🌙 Noir'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/(tabs)/create')}
                style={({ pressed }) => [
                  styles.createShortcut,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.createShortcutText}>+ Create</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/notifications')}
                style={({ pressed }) => [
                  styles.iconPill,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text style={styles.iconPillText}>
                  Alerts{unreadAlerts > 0 ? ` (${unreadAlerts})` : ''}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/messages')}
                style={({ pressed }) => [
                  styles.iconPill,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text style={styles.iconPillText}>
                  Chat{unreadChats > 0 ? ` (${unreadChats})` : ''}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/(tabs)/profile')}
                style={({ pressed }) => [
                  styles.profilePill,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <View style={styles.avatarMini}>
                  <Text style={styles.avatarMiniText}>
                    {profile.fullName.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                {isDesktop ? (
                  <Text style={styles.profilePillText} numberOfLines={1}>
                    @{profile.username}
                  </Text>
                ) : null}
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        /* Mobile Compact Header */
        <View style={styles.mobileHeader}>
          <View style={styles.mobileHeaderTop}>
            {showBack ? (
              <Pressable
                onPress={handleBack}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.mobileBackBtn,
                  pressed && { opacity: 0.72 },
                ]}
              >
                <BackArrowIcon color={Colors.deepCharcoal} />
                <Text style={styles.mobileBackText}>Back</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => router.push('/(tabs)/feed')}>
                <Text style={styles.mobileBrandText}>STYLECIRCLE</Text>
              </Pressable>
            )}

            <View style={styles.mobileHeaderActions}>
              <Pressable
                onPress={() => router.push('/search' as never)}
                style={styles.mobileChip}
              >
                <Text style={styles.mobileChipText}>Search</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/ai-studio')}
                style={[styles.mobileChip, styles.mobileChipBlush]}
              >
                <Text style={styles.mobileChipText}>AI</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/notifications')}
                style={styles.mobileChip}
              >
                <Text style={styles.mobileChipText}>
                  {unreadAlerts > 0 ? `Alerts·${unreadAlerts}` : 'Alerts'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/messages')}
                style={styles.mobileChip}
              >
                <Text style={styles.mobileChipText}>
                  {unreadChats > 0 ? `Chat·${unreadChats}` : 'Chat'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Main Responsive Layout */}
      <View style={styles.bodyOuter}>
        <View style={[styles.bodyGrid, isDesktop && styles.bodyGridDesktop]}>
          {/* Left Sidebar (Desktop & Tablet) */}
          {isDesktopOrTablet ? (
            <View
              style={[
                styles.leftSidebar,
                isTablet && styles.leftSidebarTablet,
              ]}
            >
              <View style={styles.sidebarCard}>
                {SIDEBAR_ITEMS.map((item) => {
                  const active = isRouteActive(item);
                  const badgeCount =
                    item.path === '/notifications'
                      ? unreadAlerts
                      : item.path === '/messages'
                      ? unreadChats
                      : 0;

                  return (
                    <Pressable
                      key={item.path}
                      onPress={() => router.push(item.path as never)}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.navItem,
                        active && styles.navItemActive,
                        pressed && !active && styles.navItemPressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.navItemText,
                          active && styles.navItemTextActive,
                        ]}
                      >
                        {isTablet ? item.shortLabel : item.label}
                      </Text>
                      {badgeCount > 0 ? (
                        <View
                          style={[
                            styles.navBadge,
                            active && styles.navBadgeActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.navBadgeText,
                              active && styles.navBadgeTextActive,
                            ]}
                          >
                            {badgeCount}
                          </Text>
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Center Scrollable Content */}
          <ScrollView
            style={styles.centerColumn}
            contentContainerStyle={[
              styles.centerContent,
              !isDesktopOrTablet && styles.centerContentMobile,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.pageHeader}>
              <View style={styles.pageTitleBlock}>
                {eyebrow ? (
                  <Text style={styles.pageEyebrow}>{eyebrow}</Text>
                ) : null}
                <Text
                  style={[
                    styles.pageTitle,
                    !isDesktopOrTablet && styles.pageTitleMobile,
                    isNoir && { color: NoirColors.text },
                  ]}
                >
                  {title}
                </Text>
                {subtitle ? (
                  <Text
                    style={[
                      styles.pageSubtitle,
                      isNoir && { color: NoirColors.textMuted },
                    ]}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </View>
              {headerActions ? (
                <View style={styles.pageActions}>{headerActions}</View>
              ) : null}
            </View>

            {children}
          </ScrollView>

          {/* Desktop Right Sidebar */}
          {isDesktop && !hideRightSidebar ? (
            <ScrollView
              style={styles.rightSidebar}
              contentContainerStyle={styles.rightSidebarContent}
              showsVerticalScrollIndicator={false}
            >
              {customRightSidebar ?? (
                <>
                  <View style={styles.sideCard}>
                    <BadgePill label="Suggested Creators" tone="champagne" />
                    <View style={styles.creatorList}>
                      {creators.slice(0, 3).map((creator) => (
                        <View key={creator.id} style={styles.creatorRow}>
                          <Pressable
                            onPress={() =>
                              router.push(`/profile/${creator.username}` as never)
                            }
                            style={styles.creatorInfo}
                          >
                            <View style={styles.creatorAvatar}>
                              <Text style={styles.creatorAvatarText}>
                                {creator.initials}
                              </Text>
                            </View>
                            <View style={styles.creatorMeta}>
                              <Text
                                style={styles.creatorName}
                                numberOfLines={1}
                              >
                                {creator.fullName}
                              </Text>
                              <Text
                                style={styles.creatorHandle}
                                numberOfLines={1}
                              >
                                @{creator.username} · {creator.styleTag}
                              </Text>
                            </View>
                          </Pressable>

                          <Pressable
                            onPress={() => toggleFollowCreator(creator.id)}
                            style={[
                              styles.followBtn,
                              creator.isFollowing && styles.followingBtn,
                            ]}
                          >
                            <Text
                              style={[
                                styles.followBtnText,
                                creator.isFollowing && styles.followingBtnText,
                              ]}
                            >
                              {creator.isFollowing ? 'Following' : 'Follow'}
                            </Text>
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.sideCard}>
                    <Text style={styles.sideCardTitle}>Trending Hashtags</Text>
                    <View style={styles.hashWrap}>
                      {TRENDING_HASHTAGS.map((tag) => (
                        <Pressable
                          key={tag}
                          onPress={() => {
                            addSearchQuery(tag);
                            router.push({
                              pathname: '/search' as never,
                              params: { q: tag },
                            } as never);
                          }}
                          style={styles.hashChip}
                        >
                          <Text style={styles.hashText}>{tag}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>

                  <View style={[styles.sideCard, styles.sideCardBlush]}>
                    <Text style={styles.sideEyebrow}>YOUR STYLECIRCLE</Text>
                    <Text style={styles.sideInspirationTitle}>
                      Closet & Studio Snapshot
                    </Text>
                    <View style={styles.statsMiniGrid}>
                      <Pressable
                        onPress={() => router.push('/(tabs)/wardrobe')}
                        style={styles.statsMiniBox}
                      >
                        <Text style={styles.statsMiniNum}>{wardrobeItems.length}</Text>
                        <Text style={styles.statsMiniLabel}>Wardrobe</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => router.push('/ai-studio')}
                        style={styles.statsMiniBox}
                      >
                        <Text style={styles.statsMiniNum}>{savedOutfits.length}</Text>
                        <Text style={styles.statsMiniLabel}>Outfits</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => router.push('/saved')}
                        style={styles.statsMiniBox}
                      >
                        <Text style={styles.statsMiniNum}>{collections.length}</Text>
                        <Text style={styles.statsMiniLabel}>Boards</Text>
                      </Pressable>
                    </View>
                    <View style={styles.topicList}>
                      {FASHION_TOPICS.map((topic) => (
                        <Pressable
                          key={topic}
                          onPress={() =>
                            router.push({
                              pathname: '/search' as never,
                              params: { q: topic },
                            } as never)
                          }
                          style={styles.topicRow}
                        >
                          <Text style={styles.topicText}>{topic}</Text>
                          <Text style={styles.topicArrow}>→</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          ) : null}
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
  desktopTopBar: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm + 2,
  },
  topBarInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  topBarBrand: {
    minWidth: 190,
  },
  searchBarWrap: {
    flex: 1,
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputSurface,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    borderRadius: Radii.pill,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.xs + 2,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  searchGoBtn: {
    backgroundColor: Colors.softBlush,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  searchGoText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginLeft: 'auto',
  },
  createShortcut: {
    backgroundColor: Colors.deepCharcoal,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 8,
  },
  createShortcutText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  iconPill: {
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  iconPillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.softBlush,
    borderRadius: Radii.pill,
    paddingRight: Spacing.md,
    paddingLeft: 4,
    paddingVertical: 4,
  },
  avatarMini: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.deepCharcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMiniText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.warmIvory,
  },
  profilePillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    maxWidth: 120,
  },
  mobileHeader: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
  },
  mobileHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  mobileBrandText: {
    fontFamily: Typography.serifFamily,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 3.2,
    color: Colors.deepCharcoal,
  },
  mobileBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  mobileBackText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  mobileHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mobileChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  mobileChipBlush: {
    backgroundColor: Colors.softBlush,
  },
  mobileChipText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  bodyOuter: {
    flex: 1,
    alignItems: 'center',
  },
  bodyGrid: {
    flex: 1,
    width: '100%',
    maxWidth: 1360,
    flexDirection: 'row',
  },
  bodyGridDesktop: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  leftSidebar: {
    width: 224,
    paddingVertical: Spacing.lg,
  },
  leftSidebarTablet: {
    width: 112,
    paddingLeft: Spacing.md,
  },
  sidebarCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.sm + 2,
    gap: 4,
    ...Shadows.soft,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  navItemActive: {
    backgroundColor: Colors.deepCharcoal,
  },
  navItemPressed: {
    backgroundColor: Colors.softBlush,
  },
  navItemText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '500',
    color: Colors.charcoalMuted,
  },
  navItemTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  navBadge: {
    backgroundColor: Colors.softBlush,
    borderRadius: Radii.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  navBadgeActive: {
    backgroundColor: Colors.champagne,
  },
  navBadgeText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  navBadgeTextActive: {
    color: Colors.white,
  },
  centerColumn: {
    flex: 1,
  },
  centerContent: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  centerContentMobile: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  pageHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  pageTitleBlock: {
    flex: 1,
    minWidth: 220,
  },
  pageEyebrow: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: Colors.champagne,
    textTransform: 'uppercase',
  },
  pageTitle: {
    marginTop: 2,
    fontFamily: Typography.serifFamily,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  pageTitleMobile: {
    fontSize: 25,
    lineHeight: 31,
  },
  pageSubtitle: {
    marginTop: 4,
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  pageActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  rightSidebar: {
    width: 300,
    maxWidth: 300,
    flexGrow: 0,
  },
  rightSidebarContent: {
    paddingVertical: Spacing.lg,
    gap: Spacing.lg,
  },
  sideCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    ...Shadows.soft,
  },
  sideCardBlush: {
    backgroundColor: Colors.softBlush,
    borderColor: Colors.blushBorder,
  },
  sideCardTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 19,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  sideEyebrow: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: Colors.champagne,
  },
  sideInspirationTitle: {
    marginTop: 4,
    fontFamily: Typography.serifFamily,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  creatorList: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  creatorInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.softBlush,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorAvatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  creatorMeta: {
    flex: 1,
  },
  creatorName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  creatorHandle: {
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.charcoalMuted,
  },
  followBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  followingBtn: {
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
  },
  followBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  followingBtnText: {
    color: Colors.deepCharcoal,
  },
  hashWrap: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  hashChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  hashText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  topicList: {
    marginTop: Spacing.md,
    gap: Spacing.xs + 2,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  topicText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  topicArrow: {
    fontSize: 13,
    color: Colors.champagne,
    fontWeight: '700',
  },
  statsMiniGrid: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.xs + 2,
  },
  statsMiniBox: {
    flex: 1,
    alignItems: 'center',
    borderRadius: Radii.md,
    backgroundColor: 'rgba(255,255,255,0.78)',
    paddingVertical: Spacing.sm,
  },
  statsMiniNum: {
    fontFamily: Typography.serifFamily,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  statsMiniLabel: {
    fontFamily: Typography.sansFamily,
    fontSize: 11,
    color: Colors.charcoalMuted,
  },
});
