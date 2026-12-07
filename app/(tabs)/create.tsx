import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ResponsiveAppShell } from '@/components/layout/ResponsiveAppShell';
import { PrimaryButton } from '@/components/PrimaryButton';
import { BadgePill } from '@/components/ui/BadgePill';
import { FormFeedbackBanner } from '@/components/auth/FormFeedbackBanner';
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
  processDroppedFiles,
} from '@/utils/deviceImagePicker';
import { resolvePostMediaSource } from '@/utils/fashionAssets';

const STEPS = [
  '1. Media',
  '2. Editor',
  '3. Details',
  '4. Settings',
  '5. Preview',
  '6. Publish',
];

export default function CreatePostStudioScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ draftId?: string }>();
  const {
    profile,
    wardrobeItems,
    drafts,
    saveDraft,
    deleteDraft,
    publishPost,
  } = useStyleCircleStore();

  const initialDraft = params.draftId
    ? drafts.find((d) => d.id === params.draftId)
    : undefined;

  const [step, setStep] = useState(0);
  const [mediaUris, setMediaUris] = useState<string[]>(
    initialDraft?.mediaUris ?? [],
  );
  const [aspectRatio, setAspectRatio] = useState<'portrait' | 'square' | 'tall'>(
    initialDraft?.aspectRatio ?? 'portrait',
  );
  const [rotationDeg, setRotationDeg] = useState(initialDraft?.rotationDeg ?? 0);
  const [caption, setCaption] = useState(initialDraft?.caption ?? '');
  const [hashtagsRaw, setHashtagsRaw] = useState(
    initialDraft?.hashtags.join(' ') ?? '#STYLECIRCLE #OutfitOfTheDay',
  );
  const [mentionsRaw, setMentionsRaw] = useState(
    initialDraft?.mentions.join(' ') ?? '',
  );
  const [altText, setAltText] = useState(initialDraft?.altText ?? '');
  const [taggedWardrobeIds, setTaggedWardrobeIds] = useState<string[]>([]);
  const [customOutfitTag, setCustomOutfitTag] = useState('');
  const [extraOutfitTags, setExtraOutfitTags] = useState<string[]>(
    initialDraft?.outfitTags ?? [],
  );
  const [visibility, setVisibility] = useState<'public' | 'followers' | 'private'>(
    initialDraft?.visibility ?? 'public',
  );
  const [allowComments, setAllowComments] = useState(
    initialDraft?.allowComments ?? true,
  );
  const [allowSharing, setAllowSharing] = useState(
    initialDraft?.allowSharing ?? true,
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    variant: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const parsedHashtags = hashtagsRaw
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith('#') ? t : `#${t}`));

  const parsedMentions = mentionsRaw
    .split(/\s+/)
    .map((m) => m.trim())
    .filter(Boolean)
    .map((m) => (m.startsWith('@') ? m : `@${m}`));

  const allOutfitTags = [
    ...wardrobeItems
      .filter((w) => taggedWardrobeIds.includes(w.id))
      .map((w) => w.name),
    ...extraOutfitTags,
  ];

  const handleBrowseImages = async () => {
    setUploadError(null);
    const result = await pickImagesFromDevice({ multiple: true });
    if (result.error) {
      setUploadError(result.error);
      return;
    }
    if (result.images.length > 0) {
      setMediaUris((prev) => [
        ...prev,
        ...result.images.map((img) => img.uri),
      ]);
    }
  };

  const moveMedia = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= mediaUris.length) return;
    setMediaUris((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleSaveDraft = () => {
    saveDraft({
      id: initialDraft?.id,
      mediaUris,
      aspectRatio,
      rotationDeg,
      caption,
      hashtags: parsedHashtags,
      mentions: parsedMentions,
      altText,
      outfitTags: allOutfitTags,
      visibility,
      allowComments,
      allowSharing,
    });
    setStatusBanner({
      variant: 'success',
      title: 'Draft Saved Locally',
      message: 'You can reopen or edit this draft anytime from My Drafts.',
    });
  };

  const handlePublish = () => {
    if (!caption.trim()) {
      setStatusBanner({
        variant: 'error',
        title: 'Caption Required',
        message: 'Please add a caption in Step 3 before publishing.',
      });
      setStep(2);
      return;
    }

    setIsPublishing(true);
    setStatusBanner(null);

    setTimeout(() => {
      const created = publishPost({
        imageUris: mediaUris,
        aspectRatio,
        caption,
        hashtags: parsedHashtags,
        mentions: parsedMentions,
        altText,
        outfitTags: allOutfitTags,
        visibility,
        allowComments,
        allowSharing,
      });
      if (initialDraft) {
        deleteDraft(initialDraft.id);
      }
      setIsPublishing(false);
      setStatusBanner({
        variant: 'success',
        title: 'Published to Local Feed Preview',
        message:
          'Your post is live in the local feed preview. Backend post upload API will persist posts to PostgreSQL & Cloudinary when connected.',
      });
      router.push(`/post/${created.id}` as never);
    }, 400);
  };

  const webDropHandlers =
    Platform.OS === 'web'
      ? ({
          onDragOver: (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(true);
          },
          onDragLeave: () => setIsDragging(false),
          onDrop: async (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            setUploadError(null);
            if (e.dataTransfer?.files) {
              const res = await processDroppedFiles(e.dataTransfer.files);
              if (res.error) {
                setUploadError(res.error);
              } else if (res.images.length > 0) {
                setMediaUris((prev) => [
                  ...prev,
                  ...res.images.map((i) => i.uri),
                ]);
              }
            }
          },
        } as Record<string, unknown>)
      : {};

  const livePreviewPanel = (
    <View style={styles.previewSideCard}>
      <BadgePill label="Live Post Preview" tone="champagne" />
      <View style={styles.previewHeader}>
        <View style={styles.previewAvatar}>
          <Text style={styles.previewAvatarText}>
            {profile.fullName.slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View>
          <Text style={styles.previewUser}>@{profile.username}</Text>
          <Text style={styles.previewVis}>{visibility} · preview</Text>
        </View>
      </View>

      <View style={styles.previewMediaFrame}>
        <Image
          source={
            mediaUris[0]
              ? { uri: mediaUris[0] }
              : resolvePostMediaSource('editorial-hero')
          }
          style={[
            styles.previewImg,
            aspectRatio === 'square' && { height: 220 },
            aspectRatio === 'tall' && { height: 290 },
            { transform: [{ rotate: `${rotationDeg}deg` }] },
          ]}
          resizeMode="cover"
        />
      </View>

      <Text style={styles.previewCaption}>
        {caption.trim() || 'Your caption preview will appear here...'}
      </Text>
      {parsedHashtags.length > 0 ? (
        <Text style={styles.previewTags}>{parsedHashtags.join(' ')}</Text>
      ) : null}
    </View>
  );

  return (
    <ResponsiveAppShell
      eyebrow="CREATOR STUDIO"
      title="Create Fashion Post"
      subtitle="Build multi-image lookbooks, tag real wardrobe items, and preview before publishing."
      customRightSidebar={livePreviewPanel}
      headerActions={
        <Pressable
          onPress={() => router.push('/drafts')}
          style={styles.draftsBtn}
        >
          <Text style={styles.draftsBtnText}>
            My Drafts ({drafts.length})
          </Text>
        </Pressable>
      }
    >
      {/* Stepper */}
      <View style={styles.stepperRow}>
        {STEPS.map((label, idx) => (
          <Pressable
            key={label}
            onPress={() => setStep(idx)}
            style={[styles.stepPill, step === idx && styles.stepPillActive]}
          >
            <Text
              style={[
                styles.stepPillText,
                step === idx && styles.stepPillTextActive,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.editorCard}>
        {step === 0 ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>Step 1 · Media Selection</Text>
            <Text style={styles.stepSub}>
              Upload one or multiple photos from your device (JPG, PNG, WEBP up
              to 10 MB).
            </Text>

            <View
              {...webDropHandlers}
              style={[styles.dropZone, isDragging && styles.dropZoneActive]}
            >
              <Text style={styles.dropTitle}>
                {Platform.OS === 'web'
                  ? 'Drag & drop photos here or browse device'
                  : 'Select photos from your device'}
              </Text>
              <Text style={styles.dropSub}>
                Supports multi-image carousels · Real local file preview
              </Text>
              <Pressable onPress={handleBrowseImages} style={styles.browseBtn}>
                <Text style={styles.browseBtnText}>Browse Device Photos</Text>
              </Pressable>
            </View>

            {uploadError ? (
              <FormFeedbackBanner
                variant="error"
                title="File Validation Error"
                message={uploadError}
              />
            ) : null}

            {mediaUris.length === 0 ? (
              <Text style={styles.emptyMedia}>
                No custom photos added yet. You can add device photos above or
                continue to preview with default editorial layout.
              </Text>
            ) : (
              <View style={styles.thumbGrid}>
                {mediaUris.map((uri, idx) => (
                  <View key={`${uri.slice(0, 24)}-${idx}`} style={styles.thumbCard}>
                    <Image source={{ uri }} style={styles.thumbImg} />
                    <View style={styles.thumbActions}>
                      <Pressable
                        onPress={() => moveMedia(idx, -1)}
                        disabled={idx === 0}
                        style={styles.miniAction}
                      >
                        <Text style={styles.miniActionText}>←</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => moveMedia(idx, 1)}
                        disabled={idx === mediaUris.length - 1}
                        style={styles.miniAction}
                      >
                        <Text style={styles.miniActionText}>→</Text>
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setMediaUris((prev) =>
                            prev.filter((_, i) => i !== idx),
                          )
                        }
                        style={[styles.miniAction, styles.miniDelete]}
                      >
                        <Text style={styles.miniDeleteText}>Remove</Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>Step 2 · Framing & Rotation</Text>
            <Text style={styles.stepSub}>
              Adjust preview aspect ratio and orientation. (Layout transform
              preview only; original uploaded images are never altered.)
            </Text>

            <View style={styles.editorPreviewBox}>
              <Image
                source={
                  mediaUris[0]
                    ? { uri: mediaUris[0] }
                    : resolvePostMediaSource('editorial-hero')
                }
                style={[
                  styles.editorPreviewImg,
                  aspectRatio === 'square' && { height: 260 },
                  aspectRatio === 'tall' && { height: 340 },
                  { transform: [{ rotate: `${rotationDeg}deg` }] },
                ]}
                resizeMode="cover"
              />
            </View>

            <View style={styles.rowWrap}>
              {(['portrait', 'square', 'tall'] as const).map((ratio) => (
                <Pressable
                  key={ratio}
                  onPress={() => setAspectRatio(ratio)}
                  style={[
                    styles.choiceChip,
                    aspectRatio === ratio && styles.choiceChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      aspectRatio === ratio && styles.choiceTextActive,
                    ]}
                  >
                    {ratio === 'portrait'
                      ? '4:5 Portrait'
                      : ratio === 'square'
                      ? '1:1 Square'
                      : 'Tall Lookbook'}
                  </Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => setRotationDeg((d) => (d + 90) % 360)}
                style={styles.choiceChip}
              >
                <Text style={styles.choiceText}>Rotate 90° ({rotationDeg}°)</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setAspectRatio('portrait');
                  setRotationDeg(0);
                }}
                style={styles.choiceChip}
              >
                <Text style={styles.choiceText}>Reset Changes</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>Step 3 · Post Details</Text>
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>CAPTION</Text>
                <Text style={styles.charCount}>{caption.length} / 500</Text>
              </View>
              <TextInput
                value={caption}
                onChangeText={(t) => setCaption(t.slice(0, 500))}
                placeholder="Share your outfit story, fabric notes, and styling inspiration..."
                placeholderTextColor={Colors.charcoalSubtle}
                multiline
                style={styles.textArea}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>HASHTAGS</Text>
              <TextInput
                value={hashtagsRaw}
                onChangeText={setHashtagsRaw}
                placeholder="#IvoryTailoring #OOTD"
                placeholderTextColor={Colors.charcoalSubtle}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>MENTIONS</Text>
              <TextInput
                value={mentionsRaw}
                onChangeText={setMentionsRaw}
                placeholder="@meera.atelier @zoya.drapes"
                placeholderTextColor={Colors.charcoalSubtle}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>ACCESSIBILITY ALT TEXT</Text>
              <TextInput
                value={altText}
                onChangeText={setAltText}
                placeholder="Describe the outfit for screen readers"
                placeholderTextColor={Colors.charcoalSubtle}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>TAG WARDROBE ITEMS</Text>
              {wardrobeItems.length > 0 ? (
                <View style={styles.rowWrap}>
                  {wardrobeItems.map((item) => {
                    const active = taggedWardrobeIds.includes(item.id);
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() =>
                          setTaggedWardrobeIds((prev) =>
                            prev.includes(item.id)
                              ? prev.filter((id) => id !== item.id)
                              : [...prev, item.id],
                          )
                        }
                        style={[
                          styles.choiceChip,
                          active && styles.choiceChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.choiceText,
                            active && styles.choiceTextActive,
                          ]}
                        >
                          {item.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <Text style={styles.stepSub}>
                  Add items to your Digital Wardrobe to tag real closet pieces,
                  or add custom piece labels below.
                </Text>
              )}

              <View style={styles.inlineAdd}>
                <TextInput
                  value={customOutfitTag}
                  onChangeText={setCustomOutfitTag}
                  placeholder="Add garment tag (e.g. Linen Blazer)"
                  placeholderTextColor={Colors.charcoalSubtle}
                  style={[styles.input, { flex: 1 }]}
                />
                <Pressable
                  onPress={() => {
                    if (!customOutfitTag.trim()) return;
                    setExtraOutfitTags((prev) => [
                      ...prev,
                      customOutfitTag.trim(),
                    ]);
                    setCustomOutfitTag('');
                  }}
                  style={styles.addTagBtn}
                >
                  <Text style={styles.addTagText}>Add</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>Step 4 · Audience & Settings</Text>
            <Text style={styles.label}>VISIBILITY</Text>
            <View style={styles.rowWrap}>
              {(['public', 'followers', 'private'] as const).map((mode) => (
                <Pressable
                  key={mode}
                  onPress={() => setVisibility(mode)}
                  style={[
                    styles.choiceChip,
                    visibility === mode && styles.choiceChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      visibility === mode && styles.choiceTextActive,
                    ]}
                  >
                    {mode.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => setAllowComments((v) => !v)}
              style={styles.toggleRow}
            >
              <Text style={styles.toggleLabel}>Allow comments on this post</Text>
              <Text style={styles.toggleState}>
                {allowComments ? 'Enabled' : 'Disabled'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setAllowSharing((v) => !v)}
              style={styles.toggleRow}
            >
              <Text style={styles.toggleLabel}>Allow sharing link</Text>
              <Text style={styles.toggleState}>
                {allowSharing ? 'Enabled' : 'Disabled'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {step === 4 ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>Step 5 · Full Post Preview</Text>
            {livePreviewPanel}
            <View style={styles.rowWrap}>
              <Pressable onPress={() => setStep(0)} style={styles.choiceChip}>
                <Text style={styles.choiceText}>Edit Media</Text>
              </Pressable>
              <Pressable onPress={() => setStep(2)} style={styles.choiceChip}>
                <Text style={styles.choiceText}>Edit Caption & Tags</Text>
              </Pressable>
              <Pressable onPress={() => setStep(3)} style={styles.choiceChip}>
                <Text style={styles.choiceText}>Edit Settings</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {step === 5 ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>Step 6 · Save Draft or Publish</Text>
            <Text style={styles.stepSub}>
              Publishing adds this post to your local STYLECIRCLE feed preview.
              Server-side media publishing requires connecting the backend posts
              endpoint.
            </Text>

            {statusBanner ? (
              <FormFeedbackBanner
                variant={statusBanner.variant}
                title={statusBanner.title}
                message={statusBanner.message}
              />
            ) : null}

            <View style={styles.publishActions}>
              <Pressable onPress={handleSaveDraft} style={styles.draftSaveBtn}>
                <Text style={styles.draftSaveText}>Save Draft</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  label={isPublishing ? 'Publishing...' : 'Publish to Preview Feed'}
                  onPress={handlePublish}
                  loading={isPublishing}
                />
              </View>
            </View>
          </View>
        ) : null}

        {/* Step Navigation Footer */}
        <View style={styles.navFooter}>
          <Pressable
            onPress={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            style={[styles.stepNavBtn, step === 0 && { opacity: 0.4 }]}
          >
            <Text style={styles.stepNavText}>Previous</Text>
          </Pressable>
          {step < STEPS.length - 1 ? (
            <Pressable
              onPress={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              style={styles.stepNextBtn}
            >
              <Text style={styles.stepNextText}>Continue →</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </ResponsiveAppShell>
  );
}

const styles = StyleSheet.create({
  draftsBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
  },
  draftsBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  stepperRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  stepPill: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  stepPillActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  stepPillText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
  },
  stepPillTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  editorCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.xl,
    gap: Spacing.lg,
    ...Shadows.card,
  },
  stepSection: {
    gap: Spacing.md,
  },
  stepHeading: {
    fontFamily: Typography.serifFamily,
    fontSize: 23,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  stepSub: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.charcoalMuted,
  },
  dropZone: {
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.champagne,
    backgroundColor: Colors.warmIvory,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dropZoneActive: {
    backgroundColor: Colors.softBlush,
  },
  dropTitle: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14.5,
    fontWeight: '600',
    color: Colors.deepCharcoal,
    textAlign: 'center',
  },
  dropSub: {
    fontFamily: Typography.sansFamily,
    fontSize: 12,
    color: Colors.charcoalMuted,
    textAlign: 'center',
  },
  browseBtn: {
    marginTop: Spacing.xs,
    borderRadius: Radii.pill,
    backgroundColor: Colors.deepCharcoal,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 11,
  },
  browseBtnText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.warmIvory,
  },
  emptyMedia: {
    fontFamily: Typography.sansFamily,
    fontSize: 12.5,
    color: Colors.charcoalSubtle,
  },
  thumbGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  thumbCard: {
    width: 140,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    overflow: 'hidden',
    backgroundColor: Colors.inputSurface,
  },
  thumbImg: {
    width: '100%',
    height: 130,
  },
  thumbActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 6,
    gap: 4,
  },
  miniAction: {
    borderRadius: Radii.sm,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  miniActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  miniDelete: {
    backgroundColor: Colors.errorSurface,
  },
  miniDeleteText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.error,
  },
  editorPreviewBox: {
    borderRadius: Radii.md,
    overflow: 'hidden',
    backgroundColor: Colors.softBlush,
  },
  editorPreviewImg: {
    width: '100%',
    height: 300,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  choiceChip: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  choiceChipActive: {
    backgroundColor: Colors.deepCharcoal,
    borderColor: Colors.deepCharcoal,
  },
  choiceText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    color: Colors.deepCharcoal,
  },
  choiceTextActive: {
    color: Colors.warmIvory,
    fontWeight: '600',
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 1.1,
    color: Colors.deepCharcoal,
  },
  charCount: {
    fontFamily: Typography.sansFamily,
    fontSize: 11.5,
    color: Colors.charcoalSubtle,
  },
  input: {
    minHeight: 46,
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
    minHeight: 110,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    padding: Spacing.md,
    textAlignVertical: 'top',
    fontFamily: Typography.sansFamily,
    fontSize: 14,
    color: Colors.deepCharcoal,
  },
  inlineAdd: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  addTagBtn: {
    borderRadius: Radii.md,
    backgroundColor: Colors.softBlush,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
  },
  addTagText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.blushBorder,
    backgroundColor: Colors.inputSurface,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  toggleLabel: {
    fontFamily: Typography.sansFamily,
    fontSize: 13.5,
    color: Colors.deepCharcoal,
  },
  toggleState: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.champagne,
  },
  publishActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  draftSaveBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    backgroundColor: Colors.warmIvory,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 15,
  },
  draftSaveText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  navFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.blushBorder,
  },
  stepNavBtn: {
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  stepNavText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  stepNextBtn: {
    borderRadius: Radii.pill,
    backgroundColor: Colors.softBlush,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
  },
  stepNextText: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  previewSideCard: {
    backgroundColor: Colors.white,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.soft,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  previewAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewAvatarText: {
    fontFamily: Typography.serifFamily,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.deepCharcoal,
  },
  previewUser: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.deepCharcoal,
  },
  previewVis: {
    fontFamily: Typography.sansFamily,
    fontSize: 11,
    color: Colors.charcoalMuted,
    textTransform: 'capitalize',
  },
  previewMediaFrame: {
    borderRadius: Radii.md,
    overflow: 'hidden',
    backgroundColor: Colors.softBlush,
  },
  previewImg: {
    width: '100%',
    height: 250,
  },
  previewCaption: {
    fontFamily: Typography.sansFamily,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.deepCharcoal,
  },
  previewTags: {
    fontFamily: Typography.sansMediumFamily,
    fontSize: 12,
    color: Colors.champagne,
  },
});
