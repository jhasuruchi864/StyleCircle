import React, { useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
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
import {
  pickImagesFromDevice,
  pickPdfFromDevice,
} from '@/utils/deviceImagePicker';

export default function MessagesScreen() {
  const { width } = useWindowDimensions();
  const {
    chatThreads,
    sendChatMessage,
    acceptMessageRequest,
    toggleBlockThread,
  } = useStyleCircleStore();

  const [query, setQuery] = useState('');
  const [activeThreadId, setActiveThreadId] = useState<string>(
    chatThreads[0]?.id ?? '',
  );
  const [draftText, setDraftText] = useState('');
  const [attachmentUri, setAttachmentUri] = useState<string | undefined>();
  const [attachmentPdf, setAttachmentPdf] = useState<{
    uri: string;
    fileName: string;
  } | null>(null);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  const isWide = width >= 900;

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chatThreads;
    return chatThreads.filter((t) =>
      `${t.participant.fullName} ${t.participant.username} ${t.lastMessage}`
        .toLowerCase()
        .includes(q),
    );
  }, [chatThreads, query]);

  const activeThread =
    chatThreads.find((t) => t.id === activeThreadId) ?? filteredThreads[0];

  const handleAttachImage = async () => {
    const res = await pickImagesFromDevice({ multiple: false });
    if (res.images[0]) {
      setAttachmentUri(res.images[0].uri);
    }
  };

  const handleAttachPdf = async () => {
    const res = await pickPdfFromDevice();
    if (res.error) {
      setReportNotice(res.error);
      return;
    }
    if (res.pdf) {
      setAttachmentPdf({ uri: res.pdf.uri, fileName: res.pdf.fileName });
      setReportNotice(null);
    }
  };

  const handleExportPdf = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.print();
    } else {
      setReportNotice('Print / Save as PDF is available on Web browser.');
    }
  };

  const handleSend = () => {
    if (!activeThread || activeThread.isBlocked) return;
    if (!draftText.trim() && !attachmentUri && !attachmentPdf) return;
    sendChatMessage(
      activeThread.id,
      draftText,
      attachmentUri,
      attachmentPdf ?? undefined,
    );
    setDraftText('');
    setAttachmentUri(undefined);
    setAttachmentPdf(null);
  };

  return (
    <ResponsiveAppShell
      showBack
      eyebrow="DIRECT MESSAGING"
      title="Messages"
      subtitle="Connect with creators, review message requests, and manage chat privacy."
    >
      <View style={[styles.layout, isWide && styles.layoutWide]}>
        {/* Inbox Column */}
        <View style={[styles.inboxCard, isWide && styles.inboxWide]}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search conversations..."
            placeholderTextColor={Colors.charcoalSubtle}
            style={styles.searchInput}
          />

          {filteredThreads.length === 0 ? (
            <Text style={styles.emptyText}>No conversations match.</Text>
          ) : (
            <View style={{ gap: Spacing.xs + 2 }}>
              {filteredThreads.map((thread) => {
                const selected = activeThread?.id === thread.id;
                return (
                  <Pressable
                    key={thread.id}
                    onPress={() => {
                      setActiveThreadId(thread.id);
                      setReportNotice(null);
                    }}
                    style={[
                      styles.threadRow,
                      selected && styles.threadRowActive,
                    ]}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {thread.participant.initials}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.threadTop}>
                        <Text style={styles.threadName} numberOfLines={1}>
                          {thread.participant.fullName}
                        </Text>
                        <Text style={styles.threadTime}>
                          {thread.lastTimeLabel}
                        </Text>
                      </View>
                      <Text style={styles.threadPreview} numberOfLines={1}>
                        {thread.isBlocked
                          ? 'Blocked conversation'
                          : thread.lastMessage}
                      </Text>
                    </View>
                    {thread.unreadCount > 0 ? (
                      <View style={styles.unreadDot} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Active Chat Column */}
        <View style={styles.chatCard}>
          {activeThread ? (
            <>
              <View style={styles.chatHeader}>
                <View style={styles.chatUser}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {activeThread.participant.initials}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.threadName}>
                      {activeThread.participant.fullName}
                    </Text>
                    <View style={styles.statusRow}>
                      <View style={styles.onlineDot} />
                      <Text style={styles.threadTime}>
                        @{activeThread.participant.username} · Active now
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.privacyRow}>
                  <Pressable
                    onPress={handleExportPdf}
                    style={styles.privacyBtn}
                  >
                    <Text style={styles.privacyBtnText}>Export PDF</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => toggleBlockThread(activeThread.id)}
                    style={styles.privacyBtn}
                  >
                    <Text style={styles.privacyBtnText}>
                      {activeThread.isBlocked ? 'Unblock' : 'Block'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setReportNotice(
                        `Report submitted locally for @${activeThread.participant.username}.`,
                      )
                    }
                    style={styles.privacyBtn}
                  >
                    <Text style={[styles.privacyBtnText, { color: Colors.error }]}>
                      Report
                    </Text>
                  </Pressable>
                </View>
              </View>

              {activeThread.isRequest ? (
                <View style={styles.requestBanner}>
                  <BadgePill label="Message Request" tone="blush" />
                  <Text style={styles.requestBody}>
                    @{activeThread.participant.username} wants to message you.
                  </Text>
                  <Pressable
                    onPress={() => acceptMessageRequest(activeThread.id)}
                    style={styles.acceptBtn}
                  >
                    <Text style={styles.acceptText}>Accept Request</Text>
                  </Pressable>
                </View>
              ) : null}

              {reportNotice ? (
                <Text style={styles.reportNotice}>{reportNotice}</Text>
              ) : null}

              <ScrollView
                style={styles.messagesScroll}
                contentContainerStyle={styles.messagesContent}
              >
                {activeThread.messages.length === 0 ? (
                  <Text style={styles.emptyText}>
                    Start the conversation below.
                  </Text>
                ) : (
                  activeThread.messages.map((msg) => (
                    <View
                      key={msg.id}
                      style={[
                        styles.bubble,
                        msg.sender === 'me'
                          ? styles.bubbleMe
                          : styles.bubbleThem,
                      ]}
                    >
                      {msg.sharedPostTitle ? (
                        <View style={styles.sharedBox}>
                          <Text style={styles.sharedLabel}>SHARED LOOK</Text>
                          <Text style={styles.sharedTitle}>
                            {msg.sharedPostTitle}
                          </Text>
                        </View>
                      ) : null}
                      {msg.attachmentUri ? (
                        <Image
                          source={{ uri: msg.attachmentUri }}
                          style={styles.attachImg}
                          resizeMode="cover"
                        />
                      ) : null}
                      {msg.attachmentPdfName ? (
                        <Pressable
                          onPress={() => {
                            if (
                              Platform.OS === 'web' &&
                              msg.attachmentPdfUri &&
                              typeof window !== 'undefined'
                            ) {
                              const a = document.createElement('a');
                              a.href = msg.attachmentPdfUri;
                              a.download = msg.attachmentPdfName ?? 'document.pdf';
                              a.click();
                            }
                          }}
                          style={styles.pdfBubbleCard}
                        >
                          <Text style={styles.pdfBubbleIcon}>📄</Text>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.pdfBubbleName} numberOfLines={1}>
                              {msg.attachmentPdfName}
                            </Text>
                            <Text style={styles.pdfBubbleHint}>
                              PDF Document · Tap to download
                            </Text>
                          </View>
                        </Pressable>
                      ) : null}
                      {msg.text ? (
                        <Text
                          style={[
                            styles.bubbleText,
                            msg.sender === 'me' && styles.bubbleTextMe,
                          ]}
                        >
                          {msg.text}
                        </Text>
                      ) : null}
                      <Text
                        style={[
                          styles.bubbleTime,
                          msg.sender === 'me' && styles.bubbleTimeMe,
                        ]}
                      >
                        {msg.timeLabel}
                        {msg.sender === 'me' ? ' · ✓✓' : ''}
                      </Text>
                    </View>
                  ))
                )}
              </ScrollView>

              {attachmentUri ? (
                <View style={styles.attachPreviewRow}>
                  <Image
                    source={{ uri: attachmentUri }}
                    style={styles.attachThumb}
                  />
                  <Pressable onPress={() => setAttachmentUri(undefined)}>
                    <Text style={styles.removeAttach}>Remove attachment</Text>
                  </Pressable>
                </View>
              ) : null}

              {attachmentPdf ? (
                <View style={styles.attachPreviewRow}>
                  <Text style={styles.pdfPreviewText}>
                    📄 {attachmentPdf.fileName}
                  </Text>
                  <Pressable onPress={() => setAttachmentPdf(null)}>
                    <Text style={styles.removeAttach}>Remove PDF</Text>
                  </Pressable>
                </View>
              ) : null}

              <View style={styles.composerRow}>
                <Pressable
                  onPress={handleAttachImage}
                  disabled={activeThread.isBlocked}
                  style={styles.attachBtn}
                >
                  <Text style={styles.attachBtnText}>📷 Photo</Text>
                </Pressable>
                <Pressable
                  onPress={handleAttachPdf}
                  disabled={activeThread.isBlocked}
                  style={styles.attachBtn}
                >
                  <Text style={styles.attachBtnText}>📄 PDF</Text>
                </Pressable>
                <TextInput
                  value={draftText}
                  onChangeText={setDraftText}
                  editable={!activeThread.isBlocked}
                  placeholder={
                    activeThread.isBlocked
                      ? 'Unblock to send messages'
                      : 'Write a message...'
                  }
                  placeholderTextColor={Colors.charcoalSubtle}
                  style={styles.composerInput}
                  onSubmitEditing={handleSend}
                />
                <Pressable
                  onPress={handleSend}
                  disabled={activeThread.isBlocked}
                  style={[
                    styles.sendBtn,
                    activeThread.isBlocked && { opacity: 0.45 },
                  ]}
                >
                  <Text style={styles.sendText}>Send</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Text style={styles.emptyText}>Select a conversation.</Text>
          )}
        </View>
      </View>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  layout: {
    gap: Spacing.lg,
  },
  layoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  inboxCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.soft,
  },
  inboxWide: {
    width: 280,
  },
  searchInput: {
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    borderRadius: Radii.md,
    padding: Spacing.sm + 2,
  },
  threadRowActive: {
    backgroundColor: Colors.softBlush,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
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
  threadTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  threadName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  threadTime: {
    fontFamily: Typography.sansFamily,
    fontSize: 11,
    color: Colors.charcoalSubtle,
  },
  threadPreview: {
    marginTop: 2,
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.champagne,
  },
  chatCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.md,
    minHeight: 420,
    ...Shadows.card,
  },
  chatHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.blushBorder,
  },
  chatUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.success,
  },
  privacyRow: {
    flexDirection: 'row',
    gap: Spacing.xs + 2,
  },
  privacyBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  privacyBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  requestBanner: {
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.md,
    gap: Spacing.xs + 2,
  },
  requestBody: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    color: Colors.deepCharcoal,
  },
  acceptBtn: {
    alignSelf: 'flex-start',
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 7,
  },
  acceptText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  reportNotice: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.error,
  },
  messagesScroll: {
    minHeight: 320,
    maxHeight: 420,
  },
  messagesContent: {
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 4,
    gap: 4,
    ...Shadows.soft,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.deepCharcoal,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    borderBottomLeftRadius: 4,
  },
  sharedBox: {
    borderRadius: Radii.sm,
    backgroundColor: 'rgba(255,255,255,0.75)',
    padding: Spacing.xs + 2,
    marginBottom: 4,
  },
  sharedLabel: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 9.5,
    fontWeight: '700',
    color: Colors.champagne,
  },
  sharedTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.deepCharcoal,
  },
  attachImg: {
    width: 180,
    height: 150,
    borderRadius: Radii.sm,
  },
  pdfBubbleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: 'rgba(248, 241, 237, 0.92)',
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.sm + 2,
    marginBottom: 4,
  },
  pdfBubbleIcon: {
    fontSize: 20,
  },
  pdfBubbleName: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  pdfBubbleHint: {
    fontFamily: Typography.sansFamily,
    fontSize: 10.5,
    color: Colors.champagne,
  },
  pdfPreviewText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  bubbleText: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 19,
    color: Colors.deepCharcoal,
  },
  bubbleTextMe: {
    color: Colors.warmIvory,
  },
  bubbleTime: {
    fontFamily: Typography.sansFamily,
    fontSize: 10.5,
    color: Colors.charcoalSubtle,
  },
  bubbleTimeMe: {
    color: Colors.dustyRose,
  },
  attachPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  attachThumb: {
    width: 48,
    height: 48,
    borderRadius: Radii.sm,
  },
  removeAttach: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.error,
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.blushBorder,
  },
  attachBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  attachBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  composerInput: {
    flex: 1,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  sendBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
  },
  sendText: {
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
});
