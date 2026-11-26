'use client';
import { ExerciseWatchScope } from '@/components/playsense-studio/shared/watch-demonstration-banner';
import { useStudioText } from '@/components/playsense-studio/studio/use-studio-text';


// PlaySense Studio — two-part EXERCISE authoring.
//
// An exercise lesson has two independent artifacts:
//   • WATCH — the teacher's demo video with scored sections synced to it,
//     authored in the same sections workspace VIDEO lessons use
//     (class_item_score_sections; publishes never touch the class item's own
//     score/map columns).
//   • EXERCISE — the separate graded score (class_items.score_document_id),
//     edited at fixed BPM and played by students as the rhythm highway.
//
// This thin shell owns which part is showing and injects a segmented toggle
// into whichever workspace's app bar is mounted. Switching parts refetches the
// target part's data first — both workspaces autosave to drafts but seed from
// props on mount, so a stale `initial*` would otherwise resurrect old state.
//
// It's also the ROOT StudioDraftsProvider for the whole class item: both parts'
// owners (the exercise score + every Watch section) are seeded here, once, so
// the unpublished count/leave-page warning cover both parts even while only one
// is mounted.
//
// NOTE: the refetchers arrive as BOUND SERVER ACTIONS (props from page.tsx)
// instead of being imported here — importing the actions module directly from
// this client file deadlocks the Turbopack production build (Next 16.0.10;
// reproduced deterministically: ~45s of compile, then a permanent idle hang).
// Type-only imports (erased at compile time) are fine, and so is importing a
// plain `lib/` module (queueStudioSave below) — the deadlock is specific to
// the 'use server' actions module itself.

import { Loader2, MonitorPlay, Target } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import type { MediaTrim } from '@/lib/playsense-studio/clip-model';
import type {
  ClassItemScorePayload,
  ClassItemScoreSection,
  ExerciseMedia,
} from '@/app/actions/playsense-studio';
import type { StudioDraft } from '@/app/actions/studio-drafts';
import { queueStudioSave } from '@/lib/playsense-studio/save-queue';
import type { PlaysenseStudioPlayerTimeMap } from '@/components/playsense-studio/player/playsense-studio-player';
import { StudioSetup } from '@/components/playsense-studio/studio/studio-setup';
import { WatchVideoSetup } from '@/components/playsense-studio/studio/watch-video-setup';
import { StudioDraftsProvider, useStudioDrafts } from '@/components/playsense-studio/studio/drafts/drafts-context';
import { UnpublishedDot } from '@/components/playsense-studio/studio/drafts/unpublished-dot';
import type { ScoreDocument } from '@/components/playsense-studio/shared/score-model/types';
import { StudioWorkspace } from './studio-workspace';
import { VideoSectionsWorkspace } from './video-sections-workspace';
import { studentHrefFromAdmin } from '@/lib/playsense-studio/admin-nav';

type Part = 'watch' | 'exercise';

interface ExercisePayload {
  scoreDocumentId: string;
  initialScore: ScoreDocument;
  activeTimeMap: PlaysenseStudioPlayerTimeMap | null;
}

export interface ExerciseStudioProps {
  classItemId: string;
  /** Where the app-bar back link lands (the owning course's overview). */
  backHref?: string;
  title: string;
  videoUrl: string | null;
  videoDurationSeconds: number | null;
  /** Usable region of the Watch-part demo video (class_items.video_url). */
  initialTrim?: MediaTrim;
  /** Watch part: scored sections synced to the demo video. */
  initialSections: ClassItemScoreSection[];
  /** Exercise part: the single graded score; null when not yet created. */
  scoreDocumentId: string | null;
  initialScore: ScoreDocument | null;
  activeTimeMap: PlaysenseStudioPlayerTimeMap | null;
  /** Exercise play-part media (optional cropped video + backing tracks). */
  initialExerciseMedia: ExerciseMedia | null;
  /** The exercise score's unpublished draft, or null when there is none. */
  initialExerciseDraft: StudioDraft | null;
  /** Bound server actions (see module note) used to refresh a part on switch. */
  fetchSections: () => Promise<{ data?: ClassItemScoreSection[]; error?: string }>;
  fetchExercise: () => Promise<{ data?: ClassItemScorePayload; error?: string }>;
  fetchExerciseMedia: () => Promise<{ data?: ExerciseMedia; error?: string }>;
  fetchExerciseDraft: () => Promise<{ data?: Record<string, StudioDraft>; error?: string }>;
}

export function ExerciseStudio({
  classItemId,
  backHref,
  title,
  videoUrl,
  videoDurationSeconds,
  initialTrim,
  initialSections,
  scoreDocumentId,
  initialScore,
  activeTimeMap,
  initialExerciseMedia,
  initialExerciseDraft,
  fetchSections,
  fetchExercise,
  fetchExerciseMedia,
  fetchExerciseDraft,
}: ExerciseStudioProps) {
  const st = useStudioText();
  // Default to the graded score — it's the item's reason to exist, and the
  // setup/replace flows (which remount this component) land there too.
  const [part, setPart] = useState<Part>('exercise');
  const [isSwitching, startSwitch] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [sections, setSections] = useState(initialSections);
  const [exercisePayload, setExercisePayload] = useState<ExercisePayload | null>(
    scoreDocumentId && initialScore ? { scoreDocumentId, initialScore, activeTimeMap } : null
  );
  const [exerciseMedia, setExerciseMedia] = useState(initialExerciseMedia);
  const [exerciseDraft, setExerciseDraft] = useState<StudioDraft | null>(initialExerciseDraft);
  // Bump on every refetch so the remounting workspace reseeds from fresh data.
  const [switchCount, setSwitchCount] = useState(0);

  // "Copy notes from a Watch section" (Studio rework P5, Task 7): each Watch
  // section's score, preferring its own unpublished draft when there is one —
  // copying should hand over what the admin is currently authoring, not a
  // stale published version.
  const copySources = useMemo(
    () =>
      sections.map((s) => ({
        id: s.sectionId,
        title: s.studioDraft?.score.title ?? s.scoreDocument.title,
        score: s.studioDraft?.score ?? s.scoreDocument.parsedScore,
      })),
    [sections]
  );

  const switchPart = (next: Part) => {
    if (next === part || isSwitching) return;
    setError(null);
    startSwitch(async () => {
      if (next === 'watch') {
        // No video yet → the Watch part renders the upload screen; nothing to fetch.
        if (videoUrl) {
          const res = await fetchSections();
          if (res.error || !res.data) {
            setError(res.error ?? 'Failed to load the watch sections.');
            return;
          }
          setSections(res.data);
        }
      } else {
        // "No score document attached" just means StudioSetup should render.
        // The media panel seeds from props on mount, so refresh it alongside.
        // The draft fetch runs on the same queue key useStudioDraft's autosave
        // and the drafts-context's publish/discard use for this owner, so it
        // resolves after any of those still in flight instead of racing them.
        const [res, mediaRes, draftRes] = await Promise.all([
          fetchExercise(),
          fetchExerciseMedia(),
          queueStudioSave(`draft:exercise:${classItemId}`, () => fetchExerciseDraft()),
        ]);
        if (draftRes.error) {
          // Abort the switch — same as the fetchSections error path above:
          // show the error, don't change part, and keep the cached draft.
          setError(draftRes.error);
          return;
        }
        setExercisePayload(
          res.data
            ? {
                scoreDocumentId: res.data.scoreDocument.id,
                initialScore: res.data.scoreDocument.parsedScore,
                activeTimeMap: res.data.activeTimeMap,
              }
            : null
        );
        if (mediaRes.data) setExerciseMedia(mediaRes.data);
        setExerciseDraft(draftRes.data?.['exercise:' + classItemId] ?? null);
      }
      setSwitchCount((c) => c + 1);
      setPart(next);
    });
  };

  const toggle = (
    <PartToggle
      classItemId={classItemId}
      videoUrl={videoUrl}
      part={part}
      switchPart={switchPart}
      isSwitching={isSwitching}
      error={error}
    />
  );

  let content: React.ReactNode;
  if (part === 'watch') {
    content = !videoUrl ? (
      // No demo video yet — upload it here; router.refresh() re-enters with it.
      <WatchVideoSetup classItemId={classItemId} classItemTitle={title} appBarExtra={toggle} />
    ) : (
      <VideoSectionsWorkspace
        studentHref={studentHrefFromAdmin(backHref, 'watch')}
        key={`watch-${switchCount}`}
        classItemId={classItemId}
        backHref={backHref}
        title={st(title)}
        videoUrl={videoUrl}
        videoDurationSeconds={videoDurationSeconds}
        initialTrim={initialTrim}
        initialSections={sections}
        appBarExtra={toggle}
      />
    );
  } else if (!exercisePayload) {
    content = (
      <StudioSetup
        classItemId={classItemId}
        classItemTitle={title}
        backHref={backHref}
        appBarExtra={toggle}
      />
    );
  } else {
    content = (
      <StudioWorkspace
        key={`exercise-${switchCount}-${exercisePayload.scoreDocumentId}`}
        owner={{ kind: 'classItem', classItemId }}
        backHref={backHref}
        mode="exercise"
        title={st(title)}
        videoUrl={videoUrl}
        scoreDocumentId={exercisePayload.scoreDocumentId}
        initialScore={exercisePayload.initialScore}
        activeTimeMap={exercisePayload.activeTimeMap}
        videoDurationSeconds={videoDurationSeconds}
        appBarExtra={toggle}
        exerciseMedia={exerciseMedia}
        studioDraft={exerciseDraft}
        onDraftContent={(c) => setExerciseDraft({ ...c, updatedAt: new Date().toISOString() })}
        copySources={copySources}
      />
    );
  }

  const clearExerciseDraft = useCallback(() => setExerciseDraft(null), []);

  const initialSectionOwners = initialSections.map((s) => ({
    owner: { kind: 'section' as const, id: s.sectionId },
    label: s.studioDraft?.score.title ?? s.scoreDocument.title,
    unpublished: s.studioDraft != null,
  }));

  return (
    <StudioDraftsProvider
      owners={[
        { owner: { kind: 'exercise' as const, id: classItemId }, label: 'Exercise', unpublished: !!initialExerciseDraft },
        ...initialSectionOwners,
      ]}
    >
      {/* Stale-seed guard: a publish or discard on the exercise owner may land
          while this part isn't mounted (e.g. from a global Publish popover
          while Watch is showing) — clear the cached draft so switching back
          to Exercise doesn't resurrect it ahead of the switch's own refetch. */}
      <ExerciseDraftChangedWatcher classItemId={classItemId} onChanged={clearExerciseDraft} />
      <ExerciseWatchScope.Provider value={part === 'watch'}>{content}</ExerciseWatchScope.Provider>
    </StudioDraftsProvider>
  );
}

/** The Watch/Exercise segmented toggle, injected into whichever workspace's
 *  app bar is mounted. Reads the shared drafts context (both parts' owners
 *  are seeded at the root, above) to show a gold dot on a part with an
 *  unpublished draft — even the one not currently on screen. */
function PartToggle({
  classItemId,
  videoUrl,
  part,
  switchPart,
  isSwitching,
  error,
}: {
  classItemId: string;
  videoUrl: string | null;
  part: Part;
  switchPart: (next: Part) => void;
  isSwitching: boolean;
  error: string | null;
}) {
  const st = useStudioText();
  const { statuses } = useStudioDrafts();
  const watchUnpublished = Object.values(statuses).some((s) => s.owner.kind === 'section' && s.unpublished);
  const exerciseUnpublished = !!statuses[`exercise:${classItemId}`]?.unpublished;
  return (
    <div className="flex items-center gap-2">
      <div className="st-seg" role="radiogroup" aria-label={st("Exercise part")}>
        <button
          type="button"
          className={part === 'watch' ? 'is-on' : ''}
          role="radio"
          aria-checked={part === 'watch'}
          onClick={() => switchPart('watch')}
          title={
            st(videoUrl
              ? 'Watch part — sync scored sections to the demo video'
              : 'Watch part — upload the demo video, then sync scored sections to it')
          }
        >
          <MonitorPlay className="h-3.5 w-3.5" />
          {st("Watch")}{watchUnpublished && <UnpublishedDot />}
        </button>
        <button
          type="button"
          className={part === 'exercise' ? 'is-on' : ''}
          role="radio"
          aria-checked={part === 'exercise'}
          onClick={() => switchPart('exercise')}
          title={st("Exercise part — the graded score students play on the rhythm highway")}
        >
          <Target className="h-3.5 w-3.5" />
          {st("Exercise")}{exerciseUnpublished && <UnpublishedDot />}
        </button>
      </div>
      {isSwitching && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      {error && <span className="text-xs text-destructive">{error}</span>}
    </div>
  );
}

/** Reaches the (now-root) drafts context to clear the cached exercise draft
 *  whenever that owner is published or discarded, from anywhere. */
function ExerciseDraftChangedWatcher({
  classItemId,
  onChanged,
}: {
  classItemId: string;
  onChanged: () => void;
}) {
  const { register } = useStudioDrafts();
  useEffect(
    () => register(`exercise:${classItemId}`, { changed: onChanged }),
    [classItemId, onChanged, register]
  );
  return null;
}
