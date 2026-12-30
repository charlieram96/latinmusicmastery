'use client'
import {useSolfeoResume} from './local-course-resume'
import {CourseDetailView,type CourseDetailViewProps} from '@/app/dashboard/course/[courseId]/course-detail-view'
import {useLearningMode} from '@/components/learning-mode/store'
import {useTranslation} from '@/components/language-provider'
import {solfeoPresentation,visibleSolfeoSections} from '@/lib/solfeo/hybrid'

export function SolfeoCourseDetails({sections,description,descriptionKids,hasAccess}: {hasAccess:boolean;sections:CourseDetailViewProps['sections'];description:string;descriptionKids:string}){
 const kids=useLearningMode()==='kids',es=useTranslation().locale==='es'
 sections=visibleSolfeoSections(sections,kids)
 const presentation=solfeoPresentation(kids,es)
 const {syllabus,overview,remaining}=useSolfeoResume(sections)
 const locked = !hasAccess && !!overview.target && !syllabus.some(s=>s.classes.some(c=>c.id===overview.target?.id && c.is_free))
 const items=sections.flatMap(s=>s.classes.flatMap(c=>c.items))
 const minutes=Math.round(items.reduce((sum,i)=>sum+(i.video_duration_seconds??0),0)/60)
 return <CourseDetailView coverFit="contain" learningOutcomes={es?['Leer notas, figuras y silencios en el pentagrama.','Comprender el pulso, los compases y las subdivisiones.','Reconocer intervalos, escalas y tonalidades.','Practicar lectura rítmica, entonación y dictado.']:['Read notes, note values and rests on the staff.','Understand pulse, meter and subdivisions.','Recognize intervals, scales and keys.','Practice rhythm reading, singing and dictation.']} prerequisites={es?['No se requieren conocimientos previos de lectura musical.','Activa el sonido para escuchar los ejemplos.','Usa mouse o pantalla táctil para las prácticas de escritura.']:['No prior music-reading knowledge is required.','Enable sound to hear the examples.','Use a mouse or touch screen for writing practice.']} localOnly course={{id:'12468ffa-f23f-4e89-b2a2-ac28ffec3540',title:presentation.title,description:kids?descriptionKids:description,thumbnail_url:presentation.thumbnailUrl,preview_video_url:null,instrument:'Theoretical',difficulty:'beginner',is_fundamentals:true}}
 courseId="solfeo-aplicado" style={null} country={null} teacher={{id:'local-raffy',name:'Raffy Pérez',instrument:null,image_url:null,bio:null}}
 difficultyKey="beginner" difficultyColor="text-success" totalItems={overview.total} completedItems={overview.done} totalDurationMinutes={minutes} remainingDuration={remaining} progressPercentage={overview.percent}
 nextClassId={overview.target?.id??null} startHref={overview.started?overview.href:sections[0]?.href} sections={syllabus} hasStarted={overview.started} isStudent={hasAccess} locked={locked}/>
}
