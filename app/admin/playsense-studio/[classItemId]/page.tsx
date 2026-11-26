import { localCourseDraft } from '@/lib/courses/local-course-drafts'
import { CASCARA_RIGHT_HAND_ITEM, withWatchIntro } from '@/lib/playsense-studio/watch-intro-template';
import { RITMO_SOURCE_PATH, RITMO_SOURCE_DURATION } from '@/lib/playsense-studio/ritmo-presentation';
import { usesLocalTimbalIntro, replaceTimbalIntroItems, TIMBAL_INTRO_ORIGINAL, TIMBAL_INTRO_SOURCE, TIMBAL_RITMO_ORIGINAL, TIMBAL_RITMO_SOURCE, TIMBAL_VARIACIONES_ORIGINAL, TIMBAL_VARIACIONES_SOURCE } from '@/lib/courses/local-timbal-intro';
import {ModuleOneExperience} from '@/components/solfeo/module-one-experience'
import {CourseBookExperience} from '@/components/solfeo/course-book-experience';
import Link from 'next/link';
import { ProducedSolfeoLessonPreview } from '@/components/solfeo/produced-lesson-preview';
import { FullSolfeoLessonPreview } from '@/components/solfeo/full-lesson-preview';
import { usesLocalSolfeo, readLocalSolfeo, localItem, LOCAL_SOLFEO_COURSE_ID } from '@/lib/courses/local-solfeo-draft';
import { localStudioSections, localStudio, localMediaDefault } from '@/lib/courses/local-solfeo-studio';
import { getServerLocale } from '@/lib/i18n/server';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  getExerciseMedia,
  getScoreDocumentForClassItem,
  getStudioScoreSectionsForClassItem,
  type ExerciseMedia,
} from '@/app/actions/playsense-studio';
import { getStudioDrafts } from '@/app/actions/studio-drafts';
import { ExerciseStudio } from './exercise-studio';
import { StudioWorkspace } from './studio-workspace';
import { VideoSectionsWorkspace } from './video-sections-workspace';
import { StudioSetup } from '@/components/playsense-studio/studio/studio-setup';
import { adminStudioBackHref } from '@/lib/playsense-studio/admin-nav';
import { studioModeFor } from '@/lib/playsense-studio/studio-mode';

interface PageProps {
  params: Promise<{ classItemId: string }>;
}

export const dynamic = 'force-dynamic';

/** A graded owner (EXERCISE, JAM_SESSION) with no media authored yet. */
const DEFAULT_EXERCISE_MEDIA: ExerciseMedia = {
  videoUrl: null,
  videoStartSeconds: 0,
  videoTrimOutSeconds: null,
  metronomeAnchorSeconds: null,
  metronomeAnchorQn: null,
  timeMap: null,
  backingTracks: [],
  play: { bar1Seconds: null, countInBars: 1, preroll: true },
};

export default async function PlaysenseStudioPage({ params }: PageProps) {
  const { classItemId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single();
  if (!profile?.is_admin) redirect('/dashboard');

  if (await usesLocalSolfeo(classItemId)) {
    const item = localItem((await readLocalSolfeo()).sections, classItemId);
    const locale = await getServerLocale();
    if(item.class_id.startsWith('local-solfeo-m01-'))return <ModuleOneExperience number={Number(item.class_id.slice(-2))} exercise={item.item_type==='EXERCISE'} quiz={item.item_type==='QUIZ'} headerContext={{title:(locale==='es'?item.title_es:item.title)||item.title,module:locale==='es'?'Módulo 1: Elementos de la notación musical':'Module 1: Elements of musical notation',editorLinks:<Link href={`/solfeo-preview?class=${item.class_id}`}>{locale==='es'?'Vista del estudiante':'Student view'}</Link>}}/>;
    if(!item.class_id.startsWith('local-solfeo-m01-') && classItemId!=='local-solfeo-m02-c01-exercise'){
      const draft=await readLocalSolfeo();
      const section=draft.sections.find(s=>s.classes.some(c=>c.id===item.class_id));
      return <CourseBookExperience classId={item.class_id} exercise={item.item_type==='EXERCISE'} quiz={item.item_type==='QUIZ'} headerContext={{title:(locale==='es'?item.title_es:item.title)||item.title,module:(locale==='es'?section?.title_es:section?.title)||section?.title||'Applied Solfege',editorLinks:<><Link href={`/admin/courses/${LOCAL_SOLFEO_COURSE_ID}?class=${item.class_id}`} className="text-primary">{locale==='es'?'Editar curso':'Edit course'}</Link><Link href={`/solfeo-preview?class=${item.class_id}`} className="ml-4 text-primary">{locale==='es'?'Vista del estudiante':'Student view'}</Link></>}}/>;
    }
    const sections = await localStudioSections(classItemId);
    const media = await localStudio(classItemId, store => store.media[classItemId] ?? localMediaDefault);
    return <VideoSectionsWorkspace classItemId={classItemId} title={(locale === 'es' ? item.title_es : item.title) || item.title}
      backHref={`/admin/courses/${LOCAL_SOLFEO_COURSE_ID}?class=${item.class_id}&item=${item.id}`}
      videoUrl={item.video_url} videoDurationSeconds={item.video_duration_seconds} initialTrim={media} initialSections={sections.data}
      studentHref={`/solfeo-preview?class=${item.class_id}`}
      appBarExtra={<><span className="text-xs text-primary">{locale === 'es' ? 'Borrador local' : 'Local draft'}</span>{/^local-solfeo-m01-c(01|02|09|10)-video$/.test(classItemId) && <FullSolfeoLessonPreview lessonNumber={Number(classItemId.match(/-c(\d+)-/)?.[1]??1)} />}{classItemId.startsWith('local-solfeo-')&&!/^local-solfeo-m01-c(01|02|09|10)-video$/.test(classItemId)&&<ProducedSolfeoLessonPreview classId={classItemId.replace(/-video$/, '')}/>}</>}/>;
  }

  const { data: classItem } = await supabase
    .from('class_items')
    .select(
      'id, title, item_type, video_url, video_duration_seconds, video_trim_in_seconds, video_trim_out_seconds, score_document_id, class:classes(id, section:course_sections(course_id))'
    )
    .eq('id', classItemId)
    .single();
  if (!classItem) notFound();
  if (classItemId === CASCARA_RIGHT_HAND_ITEM && await usesLocalTimbalIntro()) Object.assign(classItem, withWatchIntro(classItem));

  if ([TIMBAL_INTRO_ORIGINAL, TIMBAL_RITMO_ORIGINAL, TIMBAL_VARIACIONES_ORIGINAL].includes(classItemId) && await usesLocalTimbalIntro()) {
    const { data: source } = await supabase.from('class_items').select('*').eq('id', classItemId === TIMBAL_VARIACIONES_ORIGINAL ? TIMBAL_VARIACIONES_SOURCE : classItemId === TIMBAL_RITMO_ORIGINAL ? TIMBAL_RITMO_SOURCE : TIMBAL_INTRO_SOURCE).single();
    if (source) Object.assign(classItem, replaceTimbalIntroItems([classItem, source])[0]);
  }

  if (classItemId === TIMBAL_RITMO_SOURCE && await usesLocalTimbalIntro()) {
    classItem.video_url = RITMO_SOURCE_PATH;
    classItem.video_duration_seconds = RITMO_SOURCE_DURATION;
  }

  // The Studio's back link returns to the owning course with this item's
  // lesson open and the item selected, so the admin lands where they left.
  const owningClass = classItem.class as
    | { id: string; section: { course_id: string } | null }
    | null;
  const localOwner = await localCourseDraft(classItemId);
  if (owningClass?.section && localOwner) owningClass.section.course_id = localOwner.course.id;
  const backHref = adminStudioBackHref({
    courseId: owningClass?.section?.course_id,
    classId: owningClass?.id,
    itemId: classItem.id,
  });

  const mode = studioModeFor(classItem.item_type);

  // VIDEO lessons support MULTIPLE scored sections (each anchored at a different
  // point in the video). They're authored in their own sections workspace, which
  // handles the empty list itself — no page-level setup screen.
  if (mode === 'videoSections') {
    const sections = await getStudioScoreSectionsForClassItem(classItemId);
    if (sections.error) notFound();
    return (
      <VideoSectionsWorkspace
        classItemId={classItemId}
        backHref={backHref}
        studentHref={owningClass?.section?.course_id ? `/dashboard/course/${owningClass.section.course_id}/class/${owningClass.id}?itemId=${classItemId}` : undefined}
        title={classItem.title}
        videoUrl={classItem.video_url}
        videoDurationSeconds={classItem.video_duration_seconds}
        initialTrim={{
          trimInSeconds: classItem.video_trim_in_seconds ?? 0,
          trimOutSeconds: classItem.video_trim_out_seconds,
        }}
        initialSections={sections.data ?? []}
      />
    );
  }

  // EXERCISE items have TWO parts: scored sections synced to the demo video
  // (the student's Watch & Learn) and a separate graded score for the rhythm
  // highway. ExerciseStudio shells both workspaces behind a part toggle.
  if (mode === 'exerciseStudio') {
    const [sections, scoreResult, mediaResult, drafts] = await Promise.all([
      getStudioScoreSectionsForClassItem(classItemId),
      classItem.score_document_id ? getScoreDocumentForClassItem(classItemId) : Promise.resolve(null),
      getExerciseMedia(classItemId),
      getStudioDrafts([{ kind: 'exercise', id: classItemId }]),
    ]);
    if (sections.error) notFound();
    const exerciseMedia = mediaResult.data ?? DEFAULT_EXERCISE_MEDIA;
    // A draft-load error must not open the Studio on live: the next edit would
    // autosave over the unseen draft, and Publish would push live-plus-edit.
    // Same handling as the sections path above.
    if (drafts.error) notFound();
    return (
      <ExerciseStudio
        // Remount when the graded score is attached/replaced, so the editor
        // reseeds from the new document instead of keeping stale state.
        key={classItem.score_document_id ?? 'no-score'}
        classItemId={classItemId}
        backHref={backHref}
        title={classItem.title}
        videoUrl={classItem.video_url}
        videoDurationSeconds={classItem.video_duration_seconds}
        initialTrim={{
          trimInSeconds: classItem.video_trim_in_seconds ?? 0,
          trimOutSeconds: classItem.video_trim_out_seconds,
        }}
        initialSections={sections.data ?? []}
        scoreDocumentId={classItem.score_document_id}
        initialScore={scoreResult?.data?.scoreDocument.parsedScore ?? null}
        activeTimeMap={scoreResult?.data?.activeTimeMap ?? null}
        initialExerciseMedia={exerciseMedia}
        initialExerciseDraft={drafts.data?.[`exercise:${classItemId}`] ?? null}
        // Bound server actions — ExerciseStudio must not import the actions
        // module itself (deadlocks the Turbopack production build; see its note).
        fetchSections={getStudioScoreSectionsForClassItem.bind(null, classItemId)}
        fetchExercise={getScoreDocumentForClassItem.bind(null, classItemId)}
        fetchExerciseMedia={getExerciseMedia.bind(null, classItemId)}
        fetchExerciseDraft={getStudioDrafts.bind(null, [{ kind: 'exercise', id: classItemId }])}
      />
    );
  }

  // JAM_SESSION: the whole score is graded, with no Watch part alongside it —
  // the same graded shell EXERCISE uses for its play part (StudioWorkspace
  // mode="exercise"), fed straight from the top instead of behind
  // ExerciseStudio's toggle. Its media is the class item's own audio_url
  // (Task 1's getExerciseMedia), authored in the course editor, not uploaded
  // here — see ExerciseMediaPanel's `jam` branch.
  if (mode === 'gradedWorkspace') {
    // No score yet → setup (import/create) lives here in the Studio.
    if (!classItem.score_document_id) {
      return (
        <StudioSetup classItemId={classItemId} classItemTitle={classItem.title} backHref={backHref} />
      );
    }
    const [scoreResult, mediaResult, drafts] = await Promise.all([
      getScoreDocumentForClassItem(classItemId),
      getExerciseMedia(classItemId),
      getStudioDrafts([{ kind: 'exercise', id: classItemId }]),
    ]);
    if (!scoreResult.data) notFound();
    const exerciseMedia = mediaResult.data ?? DEFAULT_EXERCISE_MEDIA;
    // A draft-load error must not open the Studio on live: the next edit would
    // autosave over the unseen draft, and Publish would push live-plus-edit.
    // Same handling as the exerciseStudio branch above.
    if (drafts.error) notFound();
    return (
      <StudioWorkspace
        // Remount when the attached score changes (e.g. after Replace), so the
        // editor reseeds from the new document instead of keeping stale state.
        key={classItem.score_document_id}
        owner={{ kind: 'classItem', classItemId }}
        backHref={backHref}
        mode="exercise"
        itemType="JAM_SESSION"
        title={classItem.title}
        videoUrl={classItem.video_url}
        scoreDocumentId={classItem.score_document_id}
        initialScore={scoreResult.data.scoreDocument.parsedScore}
        activeTimeMap={scoreResult.data.activeTimeMap}
        videoDurationSeconds={classItem.video_duration_seconds}
        exerciseMedia={exerciseMedia}
        studioDraft={drafts.data?.[`exercise:${classItemId}`] ?? null}
      />
    );
  }

  // No score yet → setup (import/create) lives here in the Studio.
  if (!classItem.score_document_id) {
    return (
      <StudioSetup classItemId={classItemId} classItemTitle={classItem.title} backHref={backHref} />
    );
  }

  const [result, drafts] = await Promise.all([
    getScoreDocumentForClassItem(classItemId),
    getStudioDrafts([{ kind: 'exercise', id: classItemId }]),
  ]);
  if (!result.data) notFound();
  // A draft-load error must not open the Studio on live: the next edit would
  // autosave over the unseen draft, and Publish would push live-plus-edit.
  // Same handling as the sections path.
  if (drafts.error) notFound();

  return (
    <StudioWorkspace
      // Remount when the attached score changes (e.g. after Replace), so the
      // editor reseeds from the new document instead of keeping stale state.
      key={classItem.score_document_id}
      owner={{ kind: 'classItem', classItemId }}
      backHref={backHref}
      mode="video"
      title={classItem.title}
      videoUrl={classItem.video_url}
      scoreDocumentId={classItem.score_document_id}
      initialScore={result.data.scoreDocument.parsedScore}
      activeTimeMap={result.data.activeTimeMap}
      videoDurationSeconds={classItem.video_duration_seconds}
      studioDraft={drafts.data?.[`exercise:${classItemId}`] ?? null}
    />
  );
}
