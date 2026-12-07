import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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
import { resolvePostMediaSource } from '@/utils/fashionAssets';

const CATEGORIES = ['All', 'Minimal', 'Ethnic', 'Streetwear'];

export default function CommunitiesScreen() {
  const router = useRouter();
  const {
    communities,
    creators,
    toggleJoinCommunity,
    addCommunityDiscussion,
    toggleReactDiscussion,
  } = useStyleCircleStore();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedId, setSelectedId] = useState<string>(communities[0]?.id ?? '');
  const [detailTab, setDetailTab] = useState<'discussions' | 'rules' | 'members'>(
    'discussions',
  );
  const [discTitle, setDiscTitle] = useState('');
  const [discBody, setDiscBody] = useState('');

  const filtered = useMemo(
    () =>
      communities.filter((c) => {
        if (category !== 'All' && c.category !== category) return false;
        const q = query.trim().toLowerCase();
        if (q && !`${c.name} ${c.description} ${c.category}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      }),
    [communities, category, query],
  );

  const selectedCommunity =
    communities.find((c) => c.id === selectedId) ?? filtered[0] ?? communities[0];

  const handleCreateDiscussion = () => {
    if (!selectedCommunity || !discTitle.trim() || !discBody.trim()) {
      return;
    }
    addCommunityDiscussion(selectedCommunity.id, discTitle, discBody);
    setDiscTitle('');
    setDiscBody('');
  };

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="STYLE CIRCLES"
      title="Fashion Communities"
      subtitle="Join niche style groups, explore discussions, and participate in weekly challenges."
      headerActions={
        <Pressable
          onPress={() => router.push('/challenges' as never)}
          style={styles.challengesBtn}
        >
          <Text style={styles.challengesBtnText}>Weekly Challenges</Text>
        </Pressable>
      }
    >
      <View style={styles.searchCard}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search fashion communities..."
          placeholderTextColor={Colors.charcoalSubtle}
          style={styles.searchInput}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[styles.chip, category === cat && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  category === cat && styles.chipTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Featured Groups List */}
      <View style={{ gap: Spacing.md }}>
        {filtered.map((group) => {
          const active = selectedCommunity?.id === group.id;
          return (
            <Pressable
              key={group.id}
              onPress={() => setSelectedId(group.id)}
              style={[styles.groupCard, active && styles.groupCardActive]}
            >
              <Image
                source={resolvePostMediaSource(group.coverMediaKey)}
                style={styles.groupImg}
                resizeMode="cover"
              />
              <View style={styles.groupBody}>
                <View style={styles.groupTop}>
                  <BadgePill label={group.category} tone="blush" />
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleJoinCommunity(group.id);
                    }}
                    style={[
                      styles.joinBtn,
                      group.isJoined && styles.joinedBtn,
                    ]}
                  >
                    <Text
                      style={[
                        styles.joinText,
                        group.isJoined && styles.joinedText,
                      ]}
                    >
                      {group.isJoined ? 'Joined ✓' : 'Join'}
                    </Text>
                  </Pressable>
                </View>
                <Text style={styles.groupName}>{group.name}</Text>
                <Text style={styles.groupDesc}>{group.description}</Text>
                <Text style={styles.groupStats}>
                  {group.membersCount.toLocaleString()} members ·{' '}
                  {group.postsThisWeek} posts this week
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Selected Community Details */}
      {selectedCommunity ? (
        <View style={styles.detailCard}>
          <Text style={styles.eyebrow}>COMMUNITY DETAILS</Text>
          <Text style={styles.detailTitle}>{selectedCommunity.name}</Text>

          <View style={styles.tabsRow}>
            {(['discussions', 'rules', 'members'] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => setDetailTab(t)}
                style={[styles.tabPill, detailTab === t && styles.tabPillActive]}
              >
                <Text
                  style={[
                    styles.tabPillText,
                    detailTab === t && styles.tabPillTextActive,
                  ]}
                >
                  {t === 'discussions'
                    ? `Discussions (${selectedCommunity.discussions.length})`
                    : t === 'rules'
                    ? 'Rules'
                    : 'Members'}
                </Text>
              </Pressable>
            ))}
          </View>

          {detailTab === 'discussions' ? (
            <View style={{ gap: Spacing.md }}>
              <View style={styles.newDiscBox}>
                <Text style={styles.subLabel}>START A DISCUSSION</Text>
                <TextInput
                  value={discTitle}
                  onChangeText={setDiscTitle}
                  placeholder="Discussion topic..."
                  placeholderTextColor={Colors.charcoalSubtle}
                  style={styles.input}
                />
                <TextInput
                  value={discBody}
                  onChangeText={setDiscBody}
                  placeholder="Share tips, styling questions, or fabric notes..."
                  placeholderTextColor={Colors.charcoalSubtle}
                  multiline
                  style={styles.textArea}
                />
                <Pressable
                  onPress={handleCreateDiscussion}
                  style={styles.postDiscBtn}
                >
                  <Text style={styles.postDiscText}>Post Discussion</Text>
                </Pressable>
              </View>

              {selectedCommunity.discussions.length === 0 ? (
                <Text style={styles.emptyText}>
                  No discussions yet. Start the first thread above.
                </Text>
              ) : (
                selectedCommunity.discussions.map((disc) => (
                  <View key={disc.id} style={styles.discCard}>
                    <View style={styles.discHeader}>
                      <Text style={styles.discAuthor}>
                        @{disc.authorUsername}
                      </Text>
                      <Text style={styles.discTime}>{disc.createdAtLabel}</Text>
                    </View>
                    <Text style={styles.discTitle}>{disc.title}</Text>
                    <Text style={styles.discBody}>{disc.body}</Text>
                    <Pressable
                      onPress={() =>
                        toggleReactDiscussion(selectedCommunity.id, disc.id)
                      }
                      style={styles.reactBtn}
                    >
                      <Text style={styles.reactText}>
                        {disc.isReacted ? '♥' : '♡'} {disc.reactionsCount}{' '}
                        Helpful
                      </Text>
                    </Pressable>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {detailTab === 'rules' ? (
            <View style={{ gap: Spacing.sm }}>
              {selectedCommunity.rules.map((rule, i) => (
                <Text key={rule} style={styles.ruleText}>
                  {i + 1}. {rule}
                </Text>
              ))}
            </View>
          ) : null}

          {detailTab === 'members' ? (
            <View style={{ gap: Spacing.sm }}>
              {creators.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push(`/profile/${c.username}` as never)}
                  style={styles.memberRow}
                >
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberInitials}>{c.initials}</Text>
                  </View>
                  <View>
                    <Text style={styles.discTitle}>{c.fullName}</Text>
                    <Text style={styles.discTime}>
                      @{c.username} · {c.styleTag}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  challengesBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  challengesBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  searchCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    height: 44,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.lg,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  chipRow: {
    gap: 6,
  },
  chip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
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
  groupCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  groupCardActive: {
    borderColor: Colors.deepCharcoal,
    borderWidth: 1.5,
  },
  groupImg: {
    width: 112,
    height: '100%',
    minHeight: 130,
    backgroundColor: Colors.softBlush,
  },
  groupBody: {
    flex: 1,
    padding: Spacing.md,
    gap: 5,
  },
  groupTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  joinBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  joinedBtn: {
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
  },
  joinText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  joinedText: {
    color: Colors.deepCharcoal,
  },
  groupName: {
    fontFamily: Typography.serifFamily,
    fontSize: 19,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  groupDesc: {
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.charcoalMuted,
  },
  groupStats: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    color: Colors.champagne,
  },
  detailCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
    ...Shadows.card,
  },
  eyebrow: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: Colors.champagne,
  },
  detailTitle: {
    fontFamily: Typography.serifFamily,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  tabPill: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  tabPillActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  tabPillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  tabPillTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  newDiscBox: {
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  subLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: Colors.champagne,
  },
  input: {
    height: 42,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  textArea: {
    minHeight: 74,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  postDiscBtn: {
    alignSelf: 'flex-end',
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  postDiscText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  emptyText: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    color: Colors.charcoalMuted,
  },
  discCard: {
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
    gap: 5,
  },
  discHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  discAuthor: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  discTime: {
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.charcoalSubtle,
  },
  discTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  discBody: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.charcoalMuted,
  },
  reactBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  reactText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  ruleText: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.deepCharcoal,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    paddingVertical: 4,
  },
  memberAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInitials: {
    fontFamily: Typography.serifFamily,
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
});
