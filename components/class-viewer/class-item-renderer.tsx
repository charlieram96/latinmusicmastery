import {publishedContentEnabled} from '@/lib/release/content'
import {publishedScoreDrafts} from '@/lib/release/studio'
import {timingToTimeMap} from '@/lib/playsense-studio/drafts/timing'
import { TheaterVideoSlot } from '@/components/learning-mode/theater/timbal-theater'
import { ExerciseWatchProvider } from '@/components/playsense-studio/shared/watch-demonstration-banner'
import { EffectsPlayer } from '@/components/playsense-studio/studio/video-effects-preview'
import { SOBAO_EFFECTS_ITEM_ID, SOBAO_EFFECTS_TITLE } from '@/lib/playsense-studio/video-preview-cues'
import { Card, CardContent } from '@/components/ui/card'
import { VideoWatermark } from '@/components/playsense-studio/shared/video-watermark';
import { Badge } from '@/components/ui/badge'
import { VideoOff, Music, Hourglass, CirclePlay, AudioLines } from 'lucide-react'
import { LessonWrittenContent } from './lesson-written-content'
import { PlaysenseStudioPlayer } from '@/components/playsense-studio/player/playsense-studio-player'
import {
  getExerciseMedia,
  getScoreDocumentForClassItem,
  getScoreSectionsForClassItem,
  logPlaysenseStudioEvent,
} from '@/app/actions/playsense-studio'
import { jamRendersGradedGame, resolveLegacyAudioUrl, toExerciseVideo } from '@/lib/play-sense/exercise-media'
import { getQuizQuestions } from '@/app/actions/quiz'
import { readQuizSettings } from '@/lib/quiz/quiz-settings'
import { getServerTranslator } from '@/lib/i18n/server'
import { localizeRows, QUIZ_FIELDS } from '@/lib/i18n/localize'
import { QuizRunner } from '@/components/class-viewer/lesson-viewer/quiz-runner'
import { ExerciseOpening } from './lesson-viewer/exercise-opening'
import { ExerciseView } from '@/components/class-viewer/lesson-viewer/exercise-view'
import { ScoreExerciseGame } from '@/components/class-viewer/lesson-viewer/score-exercise-game'
import { LessonVideoPlayer } from '@/components/class-viewer/lesson-viewer/lesson-video-player'
import { scoreToExerciseDefinition } from '@/lib/play-sense/score-to-exercise'
import { parseSubtitles } from '@/lib/subtitles/tracks'
import { LessonActivityBoundary } from './lesson-viewer/lesson-progress-context'
import { LessonMediaEmbed } from './lesson-viewer/lesson-media-embed'
import { completionRequirements } from '@/lib/courses/lesson-completion'
import { headers } from 'next/headers'
import { getStudioDrafts } from '@/app/actions/studio-drafts'
import { previewPayload, previewSection } from '@/lib/playsense-studio/drafts/preview-payload'
import { TIMBAL_RITMO_ORIGINAL } from '@/lib/courses/local-timbal-intro'

// Feature flag — set PLAYSENSE_STUDIO_ENABLED=false in env to roll back to the legacy
// iframe path even when a class item has a score attached. Default true so
// production lights up automatically once admins start attaching scores.
const playsenseStudioEnabled = process.env.PLAYSENSE_STUDIO_ENABLED !== 'false'

interface ClassItemRendererProps {
  separateNotes?: boolean
  fallbackText?: string | null
  item: {
    id: string
    title: string
    item_type: string
    soundslice_embed_url: string | null
    video_url: string | null
    video_trim_in_seconds?: number | null
    video_trim_out_seconds?: number | null
    subtitles: unknown
    score_document_id: string | null
    active_time_map_id: string | null
    question: string | null
    question_type: string | null
    options: unknown
    correct_answer: string | null
    explanation: string | null
    audio_url: string | null
    metronome_anchor_seconds?: number | null
    bpm: number | null
    key_signature: string | null
    rich_content: Record<string, unknown> | null
    video_duration_seconds: number | null
    description: string | null
    quiz_settings?: unknown
  }
  initialExercisePart?: 'watch' | 'exercise'
  userId: string
  /** 'split' renders the PlaySense media player as a resizable video|notation workspace. */
  playerLayout?: 'stack' | 'split'
  /** Where "Continue to next part" goes at the end of a quiz/exercise; omitted when this is the last part. */
  nextHref?: string | null
  /** Development-only lesson showcase using existing authorized lesson content. */
  previewExercise?: boolean
  /** Development-only video/score review without writing playback progress. */
  previewLesson?: boolean
  /** The course teacher, named in the exercise's Watch message. */
  teacherName?: string | null
}

/** Non-interactive poster for an empty part. The following heading describes its state. */
function PendingMedia({ exercise = false }: { exercise?: boolean }) {
  return <div aria-hidden="true" className="cf-pending-media">
    {exercise ? <AudioLines size={44} strokeWidth={1.25}/> : <CirclePlay size={42} strokeWidth={1.25}/>}
    <Hourglass size={30}/>
  </div>
}

export async function ClassItemRenderer({ item, separateNotes, fallbackText, playerLayout = 'stack', nextHref = null, previewExercise = false, previewLesson = false, initialExercisePart = 'watch', teacherName = null }: ClassItemRendererProps) {
  const { t, locale } = await getServerTranslator()

  // Subtitle tracks for the demo video. Every language is passed to the
  // players (the student can switch independently of the UI locale); the
  // locale only picks which one starts showing.
  const subtitleTracks = parseSubtitles(item.subtitles)

  // PlaySense Studio takes priority over the legacy Soundslice iframe whenever a
  // score_document is attached AND we have a media URL to drive the cursor
  // (video for VIDEO items, audio for JAM_SESSION).
  const playsenseStudioMediaUrl =
    item.item_type === 'VIDEO'
      ? item.video_url
      : item.item_type === 'JAM_SESSION'
        ? item.audio_url ?? item.video_url
        : item.item_type === 'QUIZ' || item.item_type === 'EXERCISE'
          ? item.video_url
          : null

  // Exercises and jam sessions can be score-only (the graded highway needs no
  // reference media), so they fetch the score whenever one is attached; other
  // types need a media URL to drive the cursor.
  const needsScore =
    item.score_document_id &&
    (playsenseStudioMediaUrl || item.item_type === 'EXERCISE' || item.item_type === 'JAM_SESSION')

  // Both lookups are independent: do not make a tab wait for two serial requests.
  const [scoreResult, sectionsResult] = await Promise.all([
    playsenseStudioEnabled && needsScore ? getScoreDocumentForClassItem(item.id) : Promise.resolve(null),
    (item.item_type === 'VIDEO' || item.item_type === 'EXERCISE') && playsenseStudioEnabled && !!item.video_url
      ? getScoreSectionsForClassItem(item.id) : Promise.resolve(null),
  ])
  let playsenseStudioData = scoreResult?.data ?? null
  let videoSections = sectionsResult?.data ?? []
  // Local admin review follows the current draft. Production and non-admin
  // sessions keep the published version; getStudioDrafts enforces admin access.
  const host = process.env.NODE_ENV === 'development' ? (await headers()).get('host')?.split(':')[0] : null
  // This source replacement already projects the reference clock onto the
  // uploaded video. Like Studio, never overlay old reference-clock drafts.
  const owners = [...(playsenseStudioData ? [{kind:'exercise' as const,id:item.id}] : []),...videoSections.map(section=>({kind:'section' as const,id:section.sectionId}))]
  const localDrafts = publishedContentEnabled() && item.id !== TIMBAL_RITMO_ORIGINAL ? await publishedScoreDrafts(owners) : item.id !== TIMBAL_RITMO_ORIGINAL && (host === 'localhost' || host === '127.0.0.1')
    ? (await getStudioDrafts([
      ...(playsenseStudioData ? [{ kind: 'exercise' as const, id: item.id }] : []),
      ...videoSections.map(section => ({ kind: 'section' as const, id: section.sectionId })),
    ])).data : undefined
  const exerciseDraft = localDrafts?.[`exercise:${item.id}`]
  if (playsenseStudioData) playsenseStudioData = previewPayload(playsenseStudioData, exerciseDraft)
  videoSections = videoSections.map(section => previewSection(section, localDrafts?.[`section:${section.sectionId}`]))
  const playerSections = videoSections
    .filter((s) => s.videoStartSeconds != null && s.activeTimeMap != null)
    .map((s) => ({
      id: s.sectionId,
      continuousProject: s.continuousProject,
      label: s.label,
      videoStartSeconds: s.videoStartSeconds,
      videoEndSeconds: s.videoEndSeconds,
      score: s.scoreDocument.parsedScore,
      tracks: s.tracks,
      activeTimeMap: s.activeTimeMap,
      metronomeAnchorSeconds: s.metronomeAnchorSeconds,
    }))
  const firstSection = playerSections[0] ?? null
  const hasVideoSections = playerSections.length > 0

  // Notation that exists but was never placed/sync-mapped (no video start time +
  // no time map). We still show it on the right: the player synthesizes a
  // tempo-based cursor from the score so the staff is visible immediately. The
  // accurate cursor appears once the lesson is sync-authored in PlaySense Studio.
  const firstUnplacedSection = !hasVideoSections ? videoSections[0] ?? null : null

  if (process.env.NODE_ENV === 'development' && previewExercise && item.video_url && firstSection) {
    return <ScoreExerciseGame
      key={`preview-${item.id}`}
      preview
      exercise={{ ...scoreToExerciseDefinition(firstSection.score, { id: `preview-${item.id}`, title: firstSection.label ?? item.title }), loopCount: 4 }}
      score={firstSection.score}
      exerciseVideo={{ url: item.video_url, startSeconds: firstSection.videoStartSeconds ?? 0, timeMap: firstSection.activeTimeMap }}
    />
  }

  // Graded play-part media: an EXERCISE's optional cropped video + instrument
  // backing tracks the student selects before playing, or (Studio rework P5,
  // Task 8) a JAM_SESSION's own audio_url carried the same way.
  const exerciseMedia =
    item.item_type === 'EXERCISE' || item.item_type === 'JAM_SESSION'
      ? (await getExerciseMedia(item.id)).data ?? null
      : null
  const backingTracks = exerciseMedia?.backingTracks ?? []
  const publishedExerciseVideo = toExerciseVideo(exerciseMedia)
  const exerciseVideo = publishedExerciseVideo && exerciseDraft ? {...publishedExerciseVideo, timeMap:timingToTimeMap(exerciseDraft.timing), metronomeAnchorSeconds: exerciseDraft.timing.anchor?.seconds ?? null} : publishedExerciseVideo

  // Quizzes (and legacy quiz-style exercises) are a series of questions stored
  // in quiz_questions. Fetch them server-side so the runner renders immediately.
  const quizQuestions =
    item.item_type === 'QUIZ' || item.item_type === 'EXERCISE'
      ? localizeRows(
          (await getQuizQuestions(item.id)).data as unknown as Record<string, unknown>[],
          locale,
          QUIZ_FIELDS
        ) as unknown as Awaited<ReturnType<typeof getQuizQuestions>>['data']
      : []

  // M9 cutover analytics — log when the legacy iframe is shown so we know
  // when zero traffic has migrated. Fire-and-forget; logPlaysenseStudioEvent
  // swallows errors.
  const renderingLegacyIframe =
    !playsenseStudioData && !hasVideoSections && item.soundslice_embed_url !== null
  if (renderingLegacyIframe) {
    void logPlaysenseStudioEvent({
      eventType: 'playsense_studio_legacy_iframe_shown',
      classItemId: item.id,
      metadata: {
        item_type: item.item_type,
        playsense_studio_enabled: playsenseStudioEnabled,
        has_score_attached: item.score_document_id !== null,
      },
    })
  }

  const textLesson = item.item_type === 'VIDEO' && !item.video_url && !item.soundslice_embed_url &&
    !!(item.description?.trim() || fallbackText?.trim() || item.rich_content?.content && JSON.stringify(item.rich_content.content).includes('"text"'))
  const written = <LessonWrittenContent description={item.description} richContent={item.rich_content} locale={locale}/>
  const showExerciseIntro=item.item_type==='EXERCISE' && !item.video_url && !playsenseStudioMediaUrl &&
    (playsenseStudioData ? initialExercisePart!=='exercise' : !exerciseVideo && quizQuestions.length>0)
  return (
    <LessonActivityBoundary key={item.id} classItemId={item.id}
      required={completionRequirements(item.item_type, !!playsenseStudioData, quizQuestions.length > 0)}
      disabled={process.env.NODE_ENV === 'development' && (previewLesson || previewExercise)}>
      {/* VIDEO */}
      {item.item_type === 'VIDEO' && <TheaterVideoSlot workspace={!!(item.video_url && playerLayout === 'split' && ((hasVideoSections && firstSection) || firstUnplacedSection))}>
        { (hasVideoSections && firstSection && item.video_url && playerLayout === 'split' ? (
          // Placed + sync-mapped notation → split workspace with an accurate cursor.
          <PlaysenseStudioPlayer
            readOnly={process.env.NODE_ENV === 'development' && previewLesson}
            classItemId={item.id}
            classItemTitle={item.title}
            lessonMetronome={{bpm:item.bpm??120,anchorSeconds:item.metronome_anchor_seconds??null}}
            videoUrl={item.video_url}
            score={firstSection.score}
            tracks={firstSection.tracks}
            activeTimeMap={firstSection.activeTimeMap}
            sections={playerSections}
            layout="split"
            subtitles={subtitleTracks}
            defaultSubtitleLang={locale}
            trimInSeconds={item.video_trim_in_seconds ?? 0}
            trimOutSeconds={item.video_trim_out_seconds ?? null}
          />
        ) : firstUnplacedSection && item.video_url && playerLayout === 'split' ? (
          // Notation exists but isn't sync-mapped yet → still show it on the right.
          // No sections/timeMap: the player synthesizes a tempo-based cursor.
          <PlaysenseStudioPlayer
            readOnly={process.env.NODE_ENV === 'development' && previewLesson}
            classItemId={item.id}
            classItemTitle={item.title}
            lessonMetronome={{bpm:item.bpm??120,anchorSeconds:item.metronome_anchor_seconds??null}}
            videoUrl={item.video_url}
            score={firstUnplacedSection.scoreDocument.parsedScore}
            tracks={firstUnplacedSection.tracks}
            activeTimeMap={null}
            layout="split"
            subtitles={subtitleTracks}
            defaultSubtitleLang={locale}
            trimInSeconds={item.video_trim_in_seconds ?? 0}
            trimOutSeconds={item.video_trim_out_seconds ?? null}
          />
        ) : item.video_url && !item.soundslice_embed_url ? (
          // No notation → polished full-width player. Description + notes render
          // below the workspace (page body + rich-content card), not on the side.
          <LessonVideoPlayer audioSourceItemId={item.id}
            metronome={{bpm:item.bpm??120,anchorSeconds:item.metronome_anchor_seconds??null}}
            src={item.video_url}
            subtitles={subtitleTracks}
            defaultSubtitleLang={locale}
            trimInSeconds={item.video_trim_in_seconds ?? 0}
            trimOutSeconds={item.video_trim_out_seconds ?? null}
          />
        ) : (
          item.soundslice_embed_url ? (
            <section className="cf-soundslice">
              <span className="lx-eyebrow">{t('dashboard.classViewer.states.embed')}</span>
              <h2>{item.title}</h2>
              <LessonMediaEmbed src={item.soundslice_embed_url} className="w-full aspect-video rounded-2xl"/>
            </section>
          ) : textLesson ? (
            <article className="cf-text-lesson">
              <div>
                <span className="lx-eyebrow" data-narration-ignore>{t('dashboard.classViewer.itemTypes.lesson')}</span>
                <h2>{item.title}</h2>
                {teacherName && <small data-narration-ignore>{teacherName}</small>}
                {written}
              </div>
              <div className="cf-course-state" data-narration-ignore>
                <VideoOff aria-hidden size={32}/>
                <h3>{t('dashboard.classViewer.states.video')}</h3>
                <p>{t('dashboard.classViewer.states.read')}</p>
              </div>
            </article>
          ) : (
            <div className="cf-course-state" data-narration-ignore>
              <PendingMedia/>
              <h2>{t('dashboard.classViewer.states.lesson')}</h2>
              <p>{t('dashboard.classViewer.states.lessonHint')}</p>
            </div>
          )
        ))}</TheaterVideoSlot>}

      {/* QUIZ — optional intro video/notation above a multi-question runner */}
      {item.item_type === 'QUIZ' && (
        <>
          {playsenseStudioData && playsenseStudioMediaUrl ? (
            <Card>
              <CardContent className="p-0">
                <PlaysenseStudioPlayer
                  classItemId={item.id}
                  videoUrl={playsenseStudioMediaUrl}
                  score={playsenseStudioData.scoreDocument.parsedScore}
                  tracks={playsenseStudioData.tracks}
                  activeTimeMap={playsenseStudioData.activeTimeMap}
                  subtitles={subtitleTracks}
                  defaultSubtitleLang={locale}
                />
              </CardContent>
            </Card>
          ) : item.video_url ? (
            <Card className="overflow-hidden rounded-2xl border-border shadow-warm">
              <CardContent className="p-0">
                <div className="relative aspect-video overflow-hidden bg-black">
                  <video controlsList="nodownload noremoteplayback" disablePictureInPicture disableRemotePlayback onContextMenu={event => event.preventDefault()}
                    src={item.video_url}
                    controls
                    crossOrigin={subtitleTracks.length > 0 ? 'anonymous' : undefined}
                    className="w-full h-full"
                  >
                    {subtitleTracks.map((t) => (
                      <track
                        key={t.src}
                        kind="subtitles"
                        src={t.src}
                        srcLang={t.lang}
                        label={t.label}
                        default={t.lang === locale}
                      />
                    ))}
                  </video><VideoWatermark nativeControls />
                </div>
              </CardContent>
            </Card>
          ) : null}
          <QuizRunner key={item.id} classItemId={item.id} questions={quizQuestions} kind="Quiz" title={item.title} nextHref={nextHref} settings={readQuizSettings(item.quiz_settings)} />
        </>
      )}

      {/* EXERCISE — score-driven (video + staff + rhythm highway), with optional
          comprehension questions. Keep the video available even without a score. */}
      {item.item_type === 'EXERCISE' && (
        <ExerciseOpening enabled={showExerciseIntro} title={item.title} detail={item.description}>
        <ExerciseWatchProvider value={!playsenseStudioData && !!item.video_url}>
          {playsenseStudioData ? (
            <ExerciseView
              initialPart={initialExercisePart}
              classItemId={item.id}
              videoUrl={playsenseStudioMediaUrl}
              score={playsenseStudioData.scoreDocument.parsedScore}
              tracks={playsenseStudioData.tracks}
              activeTimeMap={playsenseStudioData.activeTimeMap}
              exercise={scoreToExerciseDefinition(playsenseStudioData.scoreDocument.parsedScore, {
                id: item.id,
                title: item.title,
                description: item.description ?? undefined,
                // Legacy play-along (demo-video audio as backing) only until
                // explicit backing tracks / an exercise video are authored.
                audioUrl: resolveLegacyAudioUrl({
                  legacyMediaUrl: playsenseStudioMediaUrl,
                  hasBackingTracks: backingTracks.length > 0,
                  hasExerciseVideo: !!exerciseVideo,
                }),
              })}
              sections={playerSections}
              playerLayout={playerLayout}
              backingTracks={backingTracks}
              exerciseVideo={exerciseVideo}
              play={exerciseDraft?.timing.play ?? exerciseMedia?.play ?? null}
              teacherName={teacherName}
            />
          ) : item.video_url && (firstSection || firstUnplacedSection) ? (
            <PlaysenseStudioPlayer
              classItemId={item.id}
              classItemTitle={item.title}
              videoUrl={item.video_url}
              score={firstSection?.score ?? firstUnplacedSection!.scoreDocument.parsedScore}
              tracks={firstSection?.tracks ?? firstUnplacedSection!.tracks}
              activeTimeMap={firstSection?.activeTimeMap ?? null}
              sections={hasVideoSections ? playerSections : undefined}
              layout={playerLayout}
              subtitles={subtitleTracks}
              defaultSubtitleLang={locale}
              trimInSeconds={item.video_trim_in_seconds ?? 0}
              trimOutSeconds={item.video_trim_out_seconds ?? null}
            />
          ) : item.id === SOBAO_EFFECTS_ITEM_ID && (item.video_url || exerciseVideo?.url) ? (
            <TheaterVideoSlot><div className="mx-auto flex w-full flex-col gap-4">
              <EffectsPlayer
                key={item.id}
                videoUrl={(item.video_url || exerciseVideo?.url)!}
                es={locale === 'es'}
                showSobao
                title={SOBAO_EFFECTS_TITLE}
                bpm={item.bpm ?? 120}
                anchorSeconds={item.metronome_anchor_seconds ?? 0}
                preview={false}
              />
            </div></TheaterVideoSlot>
          ) : item.video_url ? (
            <TheaterVideoSlot><LessonVideoPlayer audioSourceItemId={item.id}
            metronome={{bpm:item.bpm??120,anchorSeconds:item.metronome_anchor_seconds??null}}
              src={item.video_url}
              subtitles={subtitleTracks}
              defaultSubtitleLang={locale}
              trimInSeconds={item.video_trim_in_seconds ?? 0}
              trimOutSeconds={item.video_trim_out_seconds ?? null}
            /></TheaterVideoSlot>
          ) : exerciseVideo ? (
            <TheaterVideoSlot><LessonVideoPlayer audioSourceItemId={item.id}
            metronome={{bpm:item.bpm??120,anchorSeconds:item.metronome_anchor_seconds??null}}
              src={exerciseVideo.url}
              trimInSeconds={exerciseVideo.startSeconds ?? 0}
              trimOutSeconds={exerciseVideo.trimOutSeconds ?? null}
            /></TheaterVideoSlot>
          ) : quizQuestions.length ? null : (
            <div className="cf-course-state">
              <PendingMedia exercise/>
              <h2>{t('dashboard.classViewer.states.exercise')}</h2>
              <p>{t('dashboard.classViewer.states.exerciseHint')}</p>
            </div>
          )}

          {/* Optional comprehension questions authored for the exercise. */}
          {quizQuestions.length > 0 && (
            <QuizRunner key={item.id} classItemId={item.id} questions={quizQuestions} kind="Exercise" title={item.title} nextHref={nextHref} />
          )}
        </ExerciseWatchProvider>
        </ExerciseOpening>
      )}

      {/* JAM_SESSION */}
      {item.item_type === 'JAM_SESSION' && (
        <section className="cf-jam" data-scored={!!playsenseStudioData}>
          <header>
            <span className="lx-eyebrow"><Music aria-hidden size={16}/> {t('dashboard.classViewer.itemTypes.jamSession')}</span>
            <h2>{item.title}</h2>
            <div className="flex items-center gap-2 flex-wrap">
              {item.bpm && (
                <Badge variant="outline" className="gap-1">
                  BPM: {item.bpm}
                </Badge>
              )}
              {item.key_signature && (
                <Badge variant="outline" className="gap-1">
                  {t('dashboard.classViewer.renderer.key', { key: item.key_signature })}
                </Badge>
              )}
            </div>
            <LessonWrittenContent description={item.description} richContent={item.rich_content} locale={locale}/>
          </header>
          <div className="min-w-0 space-y-4">
            {/* A jam session's whole score is graded (Studio rework P5, Task 8):
                the same ScoreExerciseGame an EXERCISE's play part uses, with
                the jam's own audio_url as its media — played AUDIBLY
                (mediaAudible, fix round 1), unlike an exercise's silent
                reference video, since it's the track the student plays along
                with. Without a score, this keeps the legacy audio/video/embed
                path. */}
            {jamRendersGradedGame(item.item_type, !!playsenseStudioData) && playsenseStudioData ? (
              <ScoreExerciseGame
                exercise={scoreToExerciseDefinition(playsenseStudioData.scoreDocument.parsedScore, {
                  id: item.id,
                  title: item.title,
                  description: item.description ?? undefined,
                })}
                score={playsenseStudioData.scoreDocument.parsedScore}
                backingTracks={backingTracks}
                exerciseVideo={exerciseVideo}
                play={exerciseMedia?.play ?? null}
                mediaAudible
              />
            ) : (
              <>
                {item.audio_url ? (
                  <div className="cf-jam-track">
                    <Music aria-hidden size={36}/>
                    <strong>{t('dashboard.classViewer.performance.track')}</strong>
                    <p>{t('dashboard.classViewer.performance.along')}</p>
                    <audio controls className="w-full" src={item.audio_url} />
                  </div>
                ) : item.video_url ? (
                  <LessonVideoPlayer audioSourceItemId={item.id} src={item.video_url} subtitles={subtitleTracks} defaultSubtitleLang={locale} />
                ) : !item.soundslice_embed_url ? (
                  <div className="cf-jam-track"><Music aria-hidden size={42}/><p>{t('dashboard.classViewer.performance.missing')}</p></div>
                ) : null}
                {item.soundslice_embed_url && (
                  <div className="aspect-video bg-black rounded-lg overflow-hidden">
                    <LessonMediaEmbed
                      src={item.soundslice_embed_url}
                      className="w-full h-full"
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {!separateNotes && !textLesson && item.item_type !== 'JAM_SESSION' && written}

    </LessonActivityBoundary>
  )
}
