'use client'

import {VoyageScene} from '@/components/solfeo-kids/voyage-scene'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import {ArrowRight,AudioLines,LayoutGrid,ChartNoAxesColumn,Check,ChevronLeft,ChevronRight,Compass,Ear,Layers,Mic,Music2,Piano,Sparkles,Trophy,Waves} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {useLearningMode} from '@/components/learning-mode/store'
import {SoundStage,SkillMark,WorkshopGallery,familyStyle} from './ear-stage'
import stage from './ear-stage.module.css'
import {Button} from '@/components/ui/button'
import {earLessons,earName,chromatic} from '@/lib/solfeo/ear-training'
import {earRoutines} from '@/lib/solfeo/ear-routines'
import {buildRoundPool,defaults,families,noteSet,path,skillIds,skills,stages,type Options,type Skill} from '@/lib/solfeo/ear-path'
import {earTimbres} from '@/lib/solfeo/ear-timbres'
import {lessonNote} from '@/lib/solfeo/notes'
import {LessonHeader,type LessonHeaderContext} from './lesson-header'
import {CourseSequenceNavigation} from './course-sequence-navigation'
import {ActivitySound} from './aurielle-provider'
import {LessonSoundSettings} from './use-live-sound'
import {EarProgress,load,workshops,duePitches} from './ear-progress'
import {Workshop} from './ear-training'
import s from './ear-studio.module.css'

const icons=[Ear,Piano,Music2,Waves,Mic,AudioLines,Layers,Trophy]
const tabs=[['Recorrido','Course map'],['Talleres','Workshops'],['Mi progreso','My progress']]
const modes=[Compass,LayoutGrid,ChartNoAxesColumn]

export function EarStudio({moduleNumber,startHref,headerContext}:{moduleNumber:number;startHref:string;headerContext:LessonHeaderContext}){
  const es=useTranslation().locale==='es',lang=es?0:1,kids=useLearningMode()==='kids'
  const [tab,setTab]=useState(1),[focus,setFocus]=useState<number>()
  const [skill,pick]=useState<Skill>('name')
  const [config,configure]=useState<Options>(defaults)
  const [run,setRun]=useState<'choose'|'setup'|'play'|'done'>('choose')
  const [volume,changeVolume]=useState(.65)
  const [log,setLog]=useState<ReturnType<typeof workshops>>([])
  const [grades,setGrades]=useState<ReturnType<typeof load>>([])
  const panel=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const refresh=()=>{setLog(workshops());setGrades(load().filter(r=>r.lesson>0))}
    refresh()
    window.addEventListener('lmm-ear-progress',refresh)
    return()=>window.removeEventListener('lmm-ear-progress',refresh)
  },[])
  const steps=log.filter(r=>r.lesson)
  const count=(n:number)=>steps.filter(r=>r.lesson===n).length
  const next=path.findIndex((_,i)=>count(i+1)<3)
  const num=next===-1?32:next+1
  const active=focus??stages.findIndex(g=>num<=g.end)
  const group=stages[active]
  const href=(n:number)=>startHref.replace(/-c01$/,'-c'+String(n).padStart(2,'0'))
  const courseTitle=es?'Entrena tu oído':'Train your ear'
  const navigate=(value:number)=>{
    setTab(value);setRun('choose')
    panel.current?.scrollIntoView({block:'nearest'})
  }
  function launch(id:Skill,notes:string[]=[]){
    pick(id);configure({...defaults,notes});setTab(1);setRun('setup')
  }
  const gallery=tab===1&&run==='choose'
  const shell=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(gallery && shell.current && shell.current.getBoundingClientRect().top>130)
      shell.current.scrollIntoView({block:'start'})
  },[gallery])
  const workspace=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(run==='choose')return
    workspace.current?.focus({preventScroll:true})
    panel.current?.scrollIntoView({block:'start'})
  },[run])
  const practice=skills[skill]
  const update=(change:Partial<Options>)=>configure(prev=>({...prev,...change}))
  const special=skill==='field'||skill==='rhythm'||skill==='pulse'
  const pitches=skill==='name'||skill==='recall'
  const chosen=config.notes.length?config.notes:noteSet(config.level)
  const pool=buildRoundPool(skill,config)
  const midis=pool.flatMap(c=>[...c.pitches,...(c.relative??[])].map(p=>lessonNote(p).midi))
  const instruments=earTimbres.filter(t=>midis.every(m=>m>=t.min&&m<=t.max))
  const settings={...config,timbre:config.timbre==='random'||instruments.some(t=>t.id===config.timbre)?config.timbre:'grand'}
  const controls=<div className={s.controls}>
    {skill!=='field'&&<label>{es?'Velocidad':'Tempo'} <b>{config.bpm} BPM</b>
      <input type="range" min={45} max={180} step={5} value={config.bpm} onChange={e=>update({bpm:+e.target.value})}/></label>}
    <label>{es?'Volumen':'Volume'} <b>{Math.round(volume*100)}%</b><input type="range" min={0} max={1} step={.05} value={volume} onChange={e=>changeVolume(+e.target.value)}/></label>
  </div>
  return <div>
    <LessonHeader context={{...headerContext,title:courseTitle}} title={courseTitle} tabs={null}/>
    <main className={s.home} data-kids={kids} data-expedition-activity={kids?"exercise":undefined}>
      {kids && <VoyageScene stop="exercise"/>}
      <div ref={shell} className={[s.shell,gallery?stage.room:''].join(' ')} data-gallery={gallery}>
      {run==='choose'&&<section className={[s.hero,!gallery?stage.room:''].join(' ')}>
        <div className={s.intro}>
          <small>{es?'MÓDULO':'MODULE'} {moduleNumber} · {es?'ENTRENAMIENTO AUDITIVO':'EAR TRAINING'}</small>
          <h2>{kids?(es?'Detectives del sonido':'Sound detectives'):(es?'Entrena tu oído':'Train your ear')}</h2>
          <p>{gallery?(es?'Elige un taller o sigue el recorrido de tu clase.':'Choose a workshop or follow your class path.'):tab===2?(es?'Consulta tus prácticas y los resultados de tus quizzes.':'See your practice history and quiz results.'):group.goal[lang]}</p>
          <Link href={href(num)} prefetch={false}>{steps.length?(es?'Continuar':'Continue'):(es?'Comenzar':'Start')} · {moduleNumber}.{num}<ArrowRight size={17}/></Link>
        </div>
        <SoundStage kids={kids}/>
      </section>}
      <div ref={panel} className={s.panel}>
        <nav className={s.tabs} aria-label={courseTitle}>{[1,0,2].map(i=>{
          const Icon=modes[i]
          return <button key={i} aria-pressed={tab===i} onClick={()=>navigate(i)}><Icon size={18}/>{tabs[i][lang]}{i!==2&&<small>{i===1?skillIds.length:stages.length}</small>}</button>
        })}</nav>
        {gallery&&<WorkshopGallery es={es} launch={launch} completed={new Set(log.map(r=>r.skill))}/>}
        <div ref={workspace} tabIndex={-1} className={s.workspace}>
        {tab===0&&<div className={s.layout}>
          <div className={s.tree}>
            <h3>{es?'Etapas':'Stages'} <small>{steps.length} / {path.length*3} {es?'prácticas':'practices'}</small></h3>
            {stages.map((stage,i)=>{
              const Icon=icons[i]
              const current=steps.filter(r=>r.lesson>=stage.start&&r.lesson<=stage.end).length
              return <button key={i} aria-pressed={active===i} onClick={()=>setFocus(i)}>
                <span><Icon size={20}/></span><b><small>{String(i+1).padStart(2,'0')}</small>{stage.title[lang]}</b>
                {current===(Math.min(stage.end,31)-stage.start+1)*3?<Check size={17}/>:<ChevronRight size={17}/>}
              </button>
            })}
          </div>
          <section className={s.route}>
            <small>{es?'ETAPA':'STAGE'} {active+1} / 8</small>
            <h2>{group.title[lang]}</h2><p>{group.goal[lang]}</p>
            {earLessons.slice(group.start-1,group.end).map(({title,number:n})=>{
              const results=grades.filter(r=>r.lesson===n)
              const activity=path[n-1]
              return <Link key={n} href={href(n)} prefetch={false}>
                <span className={s.badge}>{moduleNumber}.{n}</span>
                <span><strong>{title[lang]}</strong>
                <small>{activity?activity.map(x=>typeof x==='number'?earRoutines[n-1][x].title[lang]:skills[x].title[lang]).join(' · '):es?'36 preguntas de integración':'36 cumulative questions'}</small>
                {!!results.length&&<small>{es?'Respuestas registradas':'Recorded answers'} · {results.length}</small>}</span>
                {activity&&<span className={s.mini} aria-label={es?'Prácticas realizadas':'Completed practices'}>{count(n)}/3</span>}<ChevronRight size={16}/>
              </Link>
            })}
            <div className={s.actions}>
              <Button variant="outline" disabled={!active} onClick={()=>setFocus(active-1)}><ChevronLeft/>{es?'Anterior':'Previous'}</Button>
              {active<7?<Button onClick={()=>setFocus(active+1)}>{es?'Siguiente etapa':'Next stage'}<ChevronRight/></Button>:<Button asChild><Link href={href(32)}>{es?'Examen final':'Final exam'}</Link></Button>}
            </div>
          </section>
        </div>}
        {tab===1&&run==='setup'&&<div className={s.setup}>
          <div className={stage.room} style={familyStyle(practice.group)}>
            <button className={s.back} onClick={()=>navigate(1)}><ChevronLeft size={16}/>{es?'Todos los talleres':'All workshops'}</button>
            <SkillMark skill={skill}/>
            <small>{families[practice.group][lang]}</small>
            <h2>{practice.title[lang]}</h2><p>{practice.detail[lang]}</p>
          </div>
          <section className={s.route}>
            <h3>{es?'Práctica personalizada':'Custom practice'}</h3>
            {!special&&<div className={s.controls}>
              {!['motion','quality','inversion'].includes(skill)&&<label>{es?'Nivel':'Level'}
              <select value={config.level} onChange={e=>update({level:+e.target.value,notes:[]})}>
                {(es?['Inicial','Intermedio','Avanzado']:['Beginner','Intermediate','Advanced']).map((v,i)=><option key={i} value={i}>{v}</option>)}
              </select></label>}
              <label>{es?'Rondas':'Rounds'}<select value={config.count} onChange={e=>update({count:+e.target.value})}>{[1,4,8,12,16].map(c=><option key={c}>{c}</option>)}</select></label>
              {pitches&&<label>{es?'Octava':'Octave'}<select value={config.octave} onChange={e=>update({octave:+e.target.value})}>{[3,4,5,0].map(n=><option key={n} value={n}>{n||'3 · 4 · 5'}</option>)}</select></label>}
              {(skill==='interval'||skill==='target')&&<label>{es?'Presentación':'Presentation'}<select value={config.direction} onChange={e=>update({direction:e.target.value as Options['direction']})}>
                <option value="up">{es?'Ascendente':'Ascending'}</option><option value="down">{es?'Descendente':'Descending'}</option>
                {skill==='interval'&&<option value="together">{es?'Armónico':'Harmonic'}</option>}<option value="mix">{es?'Mixta':'Mixed'}</option>
              </select></label>}
              <label>{es?'Timbre':'Tone color'}<select value={settings.timbre} onChange={e=>update({timbre:e.target.value})}>
                {instruments.map(t=><option key={t.id} value={t.id}>{es?t.es:t.en}</option>)}
                <option value="random">{es?'Instrumento al azar':'Random instrument'}</option>
              </select></label>
            </div>}
            {pitches&&<div className={s.notes}>{chromatic.map(p=><button key={p} aria-pressed={chosen.includes(p)} disabled={chosen.length===1&&chosen[0]===p} onClick={()=>update({notes:chosen.includes(p)?chosen.filter(k=>k!==p):[...chosen,p]})}>{earName(p,es)}</button>)}</div>}
            {controls}
            <Button onClick={()=>setRun('play')}>{es?'Preparar sesión':'Set up session'} <ArrowRight/></Button>
          </section>
        </div>}
        {run==='play'&&<div className={s.live}>
          <div className={s.actions}><Button variant="outline" onClick={()=>setRun('setup')}><ChevronLeft/>{es?'Ajustes del taller':'Workshop settings'}</Button>{controls}</div>
          <ActivitySound scope={'lab-'+skill}><LessonSoundSettings.Provider value={{bpm:config.bpm,volume}}>
            <Workshop skill={skill} options={settings} onComplete={()=>setRun('done')}/>
          </LessonSoundSettings.Provider></ActivitySound>
        </div>}
        {run==='done'&&<div className={s.play}><Sparkles size={36}/><h2>{es?'Sesión terminada':'Session complete'}</h2>
          <p>{practice.title[lang]} · {es?'Práctica sin calificación':'Ungraded practice'}</p>
          <div className={s.actions}><Button onClick={()=>setRun('play')}>{es?'Repetir':'Repeat'}</Button><Button variant="outline" onClick={()=>navigate(2)}>{tabs[2][lang]}</Button></div>
        </div>}
        {tab===2&&<section className={s.route}>
          <h2>{es?'Mi progreso auditivo':'My listening progress'}</h2>
          <p>{es?'Los ensayos registran práctica. Los porcentajes proceden de tus respuestas al quiz y al examen. Los datos se guardan en este navegador.':'Rehearsals track practice. Percentages come from quiz and exam answers. Records stay in this browser.'}</p>
          <div className={s.stats}>{[[steps.length+'/93',es?'Prácticas del curso':'Course practices'],[log.filter(r=>!r.lesson).reduce((sum,r)=>sum+r.visits,0),es?'Sesiones libres':'Custom sessions'],[grades.length,es?'Respuestas':'Answers'],[grades.length?Math.round(100*grades.filter(r=>r.ok).length/grades.length)+'%':'—',es?'Aciertos':'Correct']].map(([v,t])=><div key={t}><b>{v}</b>{t}</div>)}</div>
          {stages.map((g,i)=>{
            const rows=grades.filter(q=>q.lesson>=g.start&&q.lesson<=g.end)
            const done=steps.filter(r=>r.lesson>=g.start&&r.lesson<=g.end).length
            const total=(Math.min(31,g.end)-g.start+1)*3
            return <button className={s.stat} key={g.start} onClick={()=>{setFocus(i);navigate(0)}}><span>{g.title[lang]}</span><progress value={done} max={total}/><b>{done}/{total}</b><span>{rows.length?Math.round(100*rows.filter(r=>r.ok).length/rows.length)+'%':'—'}</span></button>
          })}
          <EarProgress es={es}/>
          <div className={s.actions}><Button onClick={()=>launch('name',duePitches(chromatic.map(p=>p+'4')).slice(0,3).map(p=>p.slice(0,-1)))}>{es?'Repasar tres notas':'Review three notes'}</Button><Button asChild variant="outline"><Link href={href(3)}>{es?'Diagnóstico auditivo':'Listening baseline'}</Link></Button></div>
        </section>}
        </div>
      </div>
      </div>
    </main>
    <CourseSequenceNavigation currentTitle={courseTitle} activity={run==='choose'?tabs[tab][lang]:practice.title[lang]} nextActivity={{title:earLessons[0].title[lang],href:startHref}}/>
  </div>
}
