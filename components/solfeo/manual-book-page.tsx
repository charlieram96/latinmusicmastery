'use client'
import {practiceNoteName} from '@/lib/solfeo/key-signature-routines'
import {scaleFor,practiceScale} from '@/lib/solfeo/scale-lessons'
import {prepareScaleSigns,scaleSignColors} from '@/lib/solfeo/scale-accidentals'
import {ListeningScore} from './listening-score'
import {ExampleMetronome} from './example-metronome'
import {ExpressionChart} from './expression-chart'
import {ReferencePanel} from './reference-panel'
import {missingMeters} from '@/lib/solfeo/manual-meters'
import {TimeSignature} from './rhythm-staff'
import {RhythmGlyph} from './rhythm-value-symbol'
import {TupletStudyStaff} from './tuplet-study-staff'
import {tupletStudy} from '@/lib/solfeo/tuplet-study'
import {hasTernaryBeats} from '@/lib/solfeo/compound-subdivision'
import {SubdivisionControl,SubdivisionStaff} from './subdivision-control'
import {scoreTempoDefault,readingInfo,type ReadingBlock} from '@/lib/solfeo/course-tempo'
import {readingTempo,withReadingTempo,listeningTempo,tempoTitle,markedTempo} from '@/lib/solfeo/reading-tempo'
import {GroupedConductingGuide} from './grouped-conducting-guide'
import {durationLanguage} from '@/lib/solfeo/duration-language'
import {MeterComparisonInteractive} from './meter-comparison-interactive'
import {RhythmicGroupingChart} from './rhythmic-grouping-chart'
import {LessonChord,chordLesson,ChordRecap,minorDegreeVector,TriadTypes} from './g-major-comparison'
import {ScalePianoReference} from './scale-piano-reference'
import {IntervalFamily} from './interval-family'
import {EnharmonicKeyboardMap} from './enharmonic-keyboard-map'
import {AccidentalPianoReference,type AccidentalPianoKind} from './accidental-piano-reference'
import {manualStaffLayout,staffSize} from '@/lib/solfeo/staff-display'
import {withFinalBarlines} from '@/lib/solfeo/final-barline'
import {dynamicMap} from '@/lib/solfeo/expressive-playback'
import {groupSubdivisionLabels} from '@/lib/solfeo/metric-subdivision'
import {notationInk} from '@/lib/solfeo/notation-ink'
import {TupletEquivalence} from './tuplet-equivalence'
import {MeterEquivalent} from './meter-equivalent'
import {MetricUnitsChart} from './metric-units-chart'
import {SyncopationExample} from './syncopation-example'
import {MetricUnitExample} from './metric-unit-example'
import {MeterLesson} from './meter-lesson'
import {OctaveComparison} from './octave-comparison'
import {AppliedClefs,MiddleCPositions} from './applied-clefs'
import {TremoloVisual} from './tremolo-visual'
import {TremoloExample} from './tremolo-example'
import {MeasureShorthand} from './measure-shorthand'
import {TimeSignatureExplanation} from './time-signature-explanation'
import {DurationTree} from './duration-tree'
import {CurrentNotationIntro} from './current-notation-intro'
import {ClefNoteJourneys} from './clef-note-journeys'
import {NeumesDetail} from './neumes-detail'
import {useBookTranslation} from './use-book-translation'
import {Fragment,createContext,useContext,useEffect,useState,useMemo,memo,type ReactNode} from 'react'
import data from '@/lib/solfeo/module-one-book.json'
import {lessonNote} from '@/lib/solfeo/notes'
import {HumanVoicePlaceholder} from './human-voice-placeholder'
import {Button} from '@/components/ui/button'
import {BpmInput} from './bpm-input'
import {useNoteDemonstration,type DemonstrationSettings} from './use-note-demonstration'
import {StaffLinesPractice} from './staff-lines-practice'
import {ClefWriting} from './clef-writing'
import {TrebleClefWriting} from './treble-clef-writing'
import {FirstSolfeoLesson} from './first-lesson'
import styles from './manual-book-page.module.css'
import {useBookAudio,type BookAudio} from './use-book-audio'
import {bookAudioTimeline,bookAudioSections} from '@/lib/solfeo/book-audio-timeline'
import {ConductingBeatGuide,type ConductingBeatGuideData} from './conducting-beat-guide'
import {listeningExamples,type ListeningExample} from '@/lib/solfeo/listening-examples'
import {ListenExampleCard} from './listen-example-card'
import {ModuleTwoCompletion} from './module-two-completion'
import {useConductingPulse} from './use-conducting-pulse'
import {ModuleTwoConducting} from './module-two-conducting'
import {useLearningMode} from '@/components/learning-mode/store'
import {DurationGarden} from '@/components/solfeo-kids/duration-garden'
import {JumpReference,JumpExample} from './jump-lesson'
import {RepeatSignGuide} from './repeat-sign-guide'
import {RepeatRouteModel} from './repeat-route-model'
import type {RepeatRoute} from '@/lib/solfeo/repeat-routes'
import {ManualValuesTable} from './manual-values-table'
import {ManualWritingStaff} from './manual-writing-staff'
export type ManualBlock=ReadingBlock&{blocks?:ManualBlock[];type:string;text?:string;expressionTerm?:string;conceptHeading?:string;triadRoot?:string;kind?:string;vector?:string;step?:number;pdfPage?:number;animation?:string}
function LigatureDisclosure({block,settings}:{block:ManualBlock;settings:DemonstrationSettings}){
 const [open,setOpen]=useState(false)
 const {t}=useBookTranslation()
 const groups:{title:string;diagram:ManualBlock;description:string}[]=[]
 let title=''
 for(const item of block.blocks??[]){
  if(item.type==='h')title=item.text??''
  if(item.type==='diagram')groups.push({title,diagram:item,description:''})
  if(item.type==='p'&&groups.length)groups[groups.length-1].description=item.text??''
 }
 if(!block.blocks?.length)return <div className={styles.bookProse} dangerouslySetInnerHTML={{__html:t(block.text??'')}}/>
 return <details data-visual-table data-expression-chart="ligatures" onToggle={e=>setOpen(e.currentTarget.open)}><summary>{t(block.text??'Comparar ligaduras')}</summary>{open&&<div className={styles.ligatureComparison}>{groups.map((group,i)=><div key={i} className={styles.ligatureComparisonRow}><div><h4>{t(group.title)}</h4><p>{t(group.description)}</p></div><Diagram block={group.diagram} id={group.diagram.vector!} settings={settings} compactComparison/></div>)}<p className={styles.ligatureComparisonNote}>{t('La prolongación suma duraciones; no es un signo de expresión. La curva de fraseo puede ir arriba o abajo y al lado contrario de las ligaduras cortas: debe distinguirse sin cruzarlas.')}</p></div>}</details>

}
export type ManualPage={title:string;blocks:ManualBlock[];layout?:'source-sections'|'full-width';world?:'classic'|'kids'}
export const moduleOneLessons=data.lessons as {number:number;title:string;pages:ManualPage[];practice:ManualPage[]}[]
export type Vector={illustrationOnly?:boolean;repertoire?:boolean;compactReading?:boolean;staffAudioControls?:{first:number;last:number;y:number;kind:"regular"|"irregular"}[];authoredBarlines?:boolean;conductingGroups?:number[];scaleDirectionLength?:number;chordPiano?:boolean;continuousScale?:boolean;scalePiano?:boolean;descending?:boolean;pianoReference?:AccidentalPianoKind;exampleIntroductions?:Record<string,string>;captionTitle?:string;captionHtml?:string;conductingGuides?:ConductingBeatGuideData[];showPlaybackNames?:boolean;examples?:ListeningExample[];noteNameRows?:{first:number;last:number;x:number;y:number;top?:number;bottom?:number}[];audio?:BookAudio;minDisplayWidth?:number;width:number;height:number;viewY?:number;svg:string;kind:string;notes:{pitch:string;label?:string;playbackLabelX?:number;x:number;y:number;dur:number;beats?:number}[]}
const defaultVectors=data.vectors as Record<string,Vector>
export const ManualVectorContext=createContext(defaultVectors)
export const PlaybackNamesContext=createContext<{showNames:boolean;setShowNames:(value:boolean)=>void;centralized?:boolean;controlId?:string}|null>(null)
// Engraved ledger-line coordinates for the two class 1.4 staff rows.
const ledgerLinesByPitch:Record<string,number[]>={A3:[77.6,70.8],B3:[70.8],C4:[70.8],A5:[119],B5:[119],C6:[119,112.2]}
const ledgerPositions:Record<string,[string,string]>={
 A3:['Segunda línea adicional inferior','Second ledger line below'],
 B3:['Segundo espacio adicional inferior','Second space below the staff'],
 C4:['Primera línea adicional inferior','First ledger line below'],
 D4:['Primer espacio inferior · sin línea adicional','First space below · no ledger line'],
 E4:['Primera línea del pentagrama','First staff line'],
 F5:['Quinta línea del pentagrama','Fifth staff line'],
 G5:['Primer espacio superior · sin línea adicional','First space above · no ledger line'],
 A5:['Primera línea adicional superior','First ledger line above'],
 B5:['Segundo espacio adicional superior','Second space above the staff'],
 C6:['Segunda línea adicional superior','Second ledger line above'],
}
const names:Record<string,string>={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'}
// Playback updates only the overlay; keep the engraved SVG DOM stable.
const EngravedScore=memo(function EngravedScore({svg,finalBars=false}:{svg:string;finalBars?:boolean}){
 return <g data-score-engraving dangerouslySetInnerHTML={{__html:notationInk(finalBars?withFinalBarlines(svg):svg)}}/>
})
function StaffMapLabels(){
 const {t}=useBookTranslation()
 return <g>
  <text x="48" y="28" fill="#df670b" fontSize="13" fontWeight="700">{t('Líneas')}</text>
  <text x="454" y="28" textAnchor="middle" fill="var(--manual-green)" fontSize="13" fontWeight="700">{t('Espacios')}</text>
  {[0,1,2,3,4].map(i=><g key={i}><line x1="110" y1={175-i*30} x2="420" y2={175-i*30} stroke="var(--manual-muted)" strokeWidth="1.2"/><line x1="78" y1={175-i*30} x2="120" y2={175-i*30} stroke="#df670b" strokeWidth="1.2"/><text x="65" y={179-i*30} textAnchor="middle" fill="#df670b" fontSize="13" fontWeight="700">{i+1}</text></g>)}
  {[0,1,2,3].map(i=><g key={i}><line x1="400" y1={160-i*30} x2="453" y2={160-i*30} stroke="var(--manual-green)" strokeWidth="1.2" strokeDasharray="3 2"/><text x="464" y={164-i*30} fill="var(--manual-green)" fontSize="13" fontWeight="700">{i+1}</text></g>)}
  <text x="40" y="212" fill="currentColor" fontSize="10">{t('Numeración de abajo hacia arriba. Cada guía verde señala un espacio.')}</text>
 </g>
}
function Diagram({id,block,settings,prose,conductingSource,controlsAside,compactComparison=false}:{block?:ManualBlock;compactComparison?:boolean;controlsAside?:ReactNode;conductingSource?:string;id:string;settings:DemonstrationSettings&{volume?:number};prose?:ReactNode}){
 const conductingBeat=useConductingPulse(conductingSource)
 const kids=useLearningMode()==='kids'
 const {t,svg:translateSvg,es}=useBookTranslation()
 const vectors=useContext(ManualVectorContext)
 const ledgerMap=id==='b66cddc8198c7b01'
 const [mutedStaves,setMutedStaves]=useState<number[]>([])
 const [selectedExample,setSelectedExample]=useState<number|null>(null)
 const [inspected,setInspected]=useState<number|null>(null)
 const [localShowNames,setLocalShowNames]=useState(true)
 const sharedNames=useContext(PlaybackNamesContext)
 const showNames=sharedNames?.showNames??localShowNames,setShowNames=sharedNames?.setShowNames??setLocalShowNames
 const degrees=useMemo(()=>minorDegreeVector(id,vectors,es),[id,vectors,es])
 const raw:Vector=ledgerMap?{...vectors[id],noteNameRows:[{first:0,last:4,x:300,y:96,top:10,bottom:90},{first:5,last:9,x:300,y:190,top:100,bottom:176}]}:degrees??vectors[id]
 const keyModel=useMemo(()=>scaleFor(id)??(raw.continuousScale?practiceScale(vectors):undefined),[id,raw.continuousScale,vectors])
 const engraving=useMemo(()=>keyModel?prepareScaleSigns(raw.svg):undefined,[keyModel,raw.svg])
 const v=useMemo(()=>({
  ...raw,svg:engraving?.svg??groupSubdivisionLabels(raw,es),
  audio:raw.audio?withReadingTempo({...raw.audio,repertoire:raw.repertoire},raw.notes):raw.audio,
 }),[raw,es,engraving])
 const restoredMeters=useMemo(()=>missingMeters(block,v),[block,v])
 const staff=useMemo(()=>v.kind==='score'?manualStaffLayout(v):null,[v])
 const reading=useMemo(()=>readingInfo(block),[block])
 const figureBpm=scoreTempoDefault(v,undefined,reading.irregular,reading.tempo)
 const [subdivisions,setSubdivisions]=useState<Record<string,boolean>>({})
 const isCompound=hasTernaryBeats(reading.meter,v.audio?.pulses?.[0]?.beatsPerBar)
 const subdivide=isCompound&&!!subdivisions[id]
 const subdivisionControl=(key:string,playing:boolean)=><SubdivisionControl es={es} playing={playing}
  checked={!!subdivisions[key]} onChange={enabled=>setSubdivisions(previous=>({...previous,[key]:enabled}))}/>
 const demo=useNoteDemonstration({...settings,subdivide,beatsPerBar:isCompound?Number(reading.meter?.split('/')[0])/3:settings.beatsPerBar,figureBpm,exampleKey:id,bpm:v.audio?.bpm??readingTempo(v.notes)}),performance=useBookAudio(settings.volume,()=>{demo.stop();settings.onDemoStart?.()},settings.bpm,!!v.staffAudioControls,!!engraving)
 const scoreTempo=performance.tempoFor(v.repertoire?settings.bpm??v.audio?.bpm??60:v.audio?.bpm??readingTempo(v.notes),id,figureBpm)
 const play=(i:number)=>{
  const note=v.notes[i]
  if(note.pitch==='rest')return
  if(ledgerMap)setInspected(i)
  performance.stop()
  const event=v.audio?.events.find(e=>e.visualIndex===i&&(!e.vectorId||e.vectorId===id)&&e.pitch!=='rest'&&!e.pitch.startsWith('click'))
  const pitch=event?.pitch||note.pitch
  const beats=event&&v.audio?event.duration/.92*v.audio.bpm/60:note.beats??4/note.dur
  const level=event&&v.audio?dynamicMap(v.audio):undefined
 void demo.play([{pitch,frequency:event?.frequency??lessonNote(pitch).frequency,beats,index:i,gain:event&&level?level(event.gain):undefined}],{
   preview:true,original:event&&v.audio?{score:v.audio,event}:undefined
  })
 }
 if(v.kind==='enharmonic-map')return <EnharmonicKeyboardMap vector={v} settings={settings} prose={prose}/>
 if(kids&&v.kind==='pyramid')return <DurationGarden settings={settings}/>
 if(v.kind==='pyramid')return <DurationTree settings={settings}/>
 const playbackNames=v.showPlaybackNames??(v.kind==='score'||v.kind.startsWith('grand'))
 const nameToggle=playbackNames&&v.notes.length>0&&(!sharedNames||sharedNames.controlId===id)?<label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={showNames} onChange={e=>setShowNames(e.target.checked)}/>{es?'Mostrar nombres al sonar':'Show names during playback'}</label>:null
 const sounding=conductingBeat!==null?[Math.min(v.notes.length-1,Math.floor((conductingBeat-1)*v.notes.length/(v.audio?.pulses?.[0]?.beatsPerBar??v.notes.length)))]:demo.active!==null?[demo.active]:performance.active
 const colors=engraving&&keyModel?scaleSignColors(engraving.rows,v.notes,demo.active!==null?[demo.active]:performance.heard,keyModel.signs):undefined
 const drawGraphic=(rowIndex?:number,clip?:{top:number;bottom:number;engravingBottom?:number;svg?:string},exampleIndex?:number)=>{
 const row=rowIndex===undefined?undefined:v.noteNameRows?.[rowIndex]
 const top=row?.top??(rowIndex===undefined?0:rowIndex===0?10:(v.noteNameRows?.[rowIndex-1].y??0)+5)
 const engravingBottom=row?.bottom??(row?row.y-(rowIndex===0||rowIndex===1?5:18):0)
 const guides=(v.conductingGuides??[]).filter(g=>!clip||(g.top>=clip.top-35&&g.top<clip.top+40))
 const guideBottom=Math.max(0,...guides.map(g=>g.y+18))
 const margin=staff?.margin??(v.minDisplayWidth?0:v.kind.startsWith('grand')?10:25)
 const width=staff?.width??v.width-2*margin
 const viewBox=clip?`${margin} ${clip.top} ${width} ${Math.max(clip.bottom,guideBottom)-clip.top}`
  :row?`${margin} ${top} ${width} ${row.y+10-top}`
  :v.kind==='staffmap'?'25 8 475 220'
  :`${margin} ${(v.viewY??0)-(vectors!==defaultVectors?10:0)} ${width} ${Math.max(v.height+(vectors!==defaultVectors?20:0),guideBottom)}`
 const inFrame=(n:Vector['notes'][number],i:number)=>
  (!clip||(n.y>=clip.top&&n.y<clip.bottom))&&(!row||(i>=row.first&&i<=row.last))
 // Playback names use a baseline 23 units below the head. Keep that space
 // even before playback, including the descenders and the separate row labels.
 const reserveBottom=playbackNames?v.notes.reduce((bottom,n,i)=>
  inFrame(n,i)?Math.max(bottom,n.y+27):bottom,row?row.y+10:-Infinity):row?row.y+10:undefined
 const graphic=<ListeningScore modelText fit={!!staff&&!v.illustrationOnly&&v.notes.length>0}
  reserveBottom={reserveBottom} data-compact-reading={v.compactReading||undefined} data-standard-staff={staff?true:undefined} data-staff-map={v.kind==='staffmap'||undefined}
  viewBox={viewBox} aria-label={`${es?"Diagrama del manual":"Manual diagram"}: ${v.kind}`} role="group"
  style={staff?{...staffSize(staff.preferred),...colors}:{width:'100%',minWidth:v.minDisplayWidth,maxHeight:v.kind==='values'?290:v.kind==='pyramid'?420:vectors!==defaultVectors?520:380}}>
   {v.kind==='staffmap'?<StaffMapLabels/>:row?<svg x={0} y={top} width={v.width} height={engravingBottom-top} viewBox={`0 ${top} ${v.width} ${engravingBottom-top}`} overflow="hidden"><EngravedScore finalBars={v.kind==='score'&&!v.continuousScale&&!v.authoredBarlines} svg={translateSvg(clip?.svg??v.svg)}/></svg>:clip?.engravingBottom?<svg x={0} y={clip.top} width={v.width} height={clip.engravingBottom-clip.top} viewBox={`0 ${clip.top} ${v.width} ${clip.engravingBottom-clip.top}`} overflow="hidden"><EngravedScore finalBars={v.kind==='score'&&!v.continuousScale&&!v.authoredBarlines} svg={translateSvg(clip?.svg??v.svg)}/></svg>:<EngravedScore finalBars={v.kind==='score'&&!v.continuousScale&&!v.authoredBarlines} svg={translateSvg(clip?.svg??v.svg)}/>}
   {restoredMeters.map(({x,top,spacing,bars,rest,index})=>exampleIndex!==undefined&&index!==exampleIndex?null:
    <g key={index} color="var(--notation-ink)" pointerEvents="none">
     <TimeSignature meter="4/4" x={x} top={top} space={spacing}/>
     {bars.map(at=><line key={at} x1={at} x2={at} y1={top} y2={top+4*spacing} stroke="currentColor" strokeWidth={.65}/>)}
     {rest!==undefined&&<RhythmGlyph index={3} rest x={rest} y={top+2*spacing} size={spacing*4}/>}
    </g>)}
   {v.staffAudioControls?.map((staff,index)=><foreignObject key={staff.kind} x={v.width-180} y={staff.y} width={145} height={28}><button type="button" aria-pressed={!mutedStaves.includes(index)} aria-label={`${es?'Sonido del valor':'Sound for'} ${staff.kind==='regular'?(es?'regular':'regular'):(es?'irregular':'tuplet')}`} style={{fontSize:8,padding:'4px 7px',border:mutedStaves.includes(index)?'1px solid var(--notation-border)':'1px solid #f58215',borderRadius:4,color:mutedStaves.includes(index)?'var(--manual-muted)':'#ff9500',background:mutedStaves.includes(index)?'var(--notation-paper)':'#f5821526',fontWeight:mutedStaves.includes(index)?400:700,cursor:'pointer'}} onClick={()=>{const next=mutedStaves.includes(index)?mutedStaves.filter(i=>i!==index):[...mutedStaves,index];setMutedStaves(next);performance.setMutedIndices(next.flatMap(i=>{const row=v.staffAudioControls![i];return Array.from({length:row.last-row.first+1},(_,j)=>row.first+j)}))}}>{mutedStaves.includes(index)?(es?'Sonido desactivado · Activar':'Sound off · Unmute'):(es?'Sonido activado · Silenciar':'Sound on · Mute')}</button></foreignObject>)}
   {guides.map((g,i)=><ConductingBeatGuide key={i} {...g} active={conductingBeat!==null?i===conductingBeat-1:performance.playing&&(exampleIndex===undefined||selectedExample===exampleIndex)&&performance.pulseIndex===i}/>)}
   {v.notes.map((n,i)=>!inFrame(n,i)?null:<g key={i} role={n.pitch==='rest'?"img":"button"} tabIndex={n.pitch==='rest'?-1:0} aria-label={n.pitch==='rest'?(es?"Silencio":"Rest"):n.label?t(n.label):keyModel?(es?"Escuchar ":"Listen to ")+practiceNoteName(n.pitch,es):`${es?"Escuchar":"Listen to"} ${names[n.pitch[0]]}${n.pitch.slice(1)}`} onPointerEnter={()=>{if(ledgerMap)setInspected(i)}} onPointerLeave={()=>{if(ledgerMap)setInspected(null)}} onFocus={()=>{if(ledgerMap)setInspected(i)}} onBlur={()=>{if(ledgerMap)setInspected(null)}} onClick={()=>play(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(i)}}} className={styles.note} data-sounding={sounding.includes(i)||(ledgerMap&&inspected===i)||undefined}>
    {ledgerMap&&(sounding.includes(i)||inspected===i)&&(ledgerLinesByPitch[n.pitch]??[]).map(y=><line key={y} data-ledger-highlight x1={n.x-10} x2={n.x+10} y1={y} y2={y} stroke="#f58215" strokeWidth="2" pointerEvents="none"/>)}
    {(performance.continuations.includes(i)||(sounding.includes(i)&&n.pitch!=='rest'))&&<ellipse data-tied-continuation={performance.continuations.includes(i)||undefined} cx={n.x} cy={n.y} rx={4.6} ry={3.2} transform={`rotate(-18 ${n.x} ${n.y})`} fill={n.dur<=2?'none':'var(--notation-accent)'} stroke="var(--notation-accent)" strokeWidth="1.5" pointerEvents="none"/>}<rect x={n.x-12} y={n.y-23} width={24} height={40} rx={6} fill={sounding.includes(i)?'#ff820044':'transparent'}/><circle cx={n.x} cy={n.y} r={10} fill="none" className={styles.focusRing}/>{playbackNames&&showNames&&sounding.includes(i)&&<text x={n.playbackLabelX??n.x} y={n.y+23} textAnchor="middle" fontSize="10" fill="var(--manual-green)" fontWeight="700">{n.pitch==='rest'?(es?'Silencio':'Rest'):(es?names[n.pitch[0]]:n.pitch[0])+n.pitch.slice(1).replace(/-?\d+$/,'').replaceAll('##','𝄪').replaceAll('bb','𝄫').replaceAll('#','♯').replaceAll('b','♭').replaceAll('n','♮')}</text>}
   </g>)}
   {!ledgerMap&&v.noteNameRows?.map((row,labelRowIndex)=>{
    if(rowIndex!==undefined&&labelRowIndex!==rowIndex)return null
    const index=ledgerMap&&inspected!==null&&inspected>=row.first&&inspected<=row.last?inspected:sounding.find(i=>i>=row.first&&i<=row.last)
    const note=index===undefined?undefined:v.notes[index]
    return <g key={labelRowIndex} role="status" aria-live="polite" aria-atomic="true" data-sounding-note-row={labelRowIndex}>
     {note&&<g key={index} className={styles.soundingName} pointerEvents="none">
      <rect x={row.x-38} y={row.y-14} width="76" height="21" rx="10.5" fill="var(--manual-note-label-bg)" stroke="#f58215" strokeWidth=".8"/>
      <text x={row.x} y={row.y+1} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--manual-note-label-fg)">{names[note.pitch[0]]}{note.pitch.slice(1).replaceAll('#','♯').replaceAll('b','♭')}</text>
     </g>}
    </g>
   })}
  </ListeningScore>
 return staff?<div data-staff-viewport data-expanded-score={v.minDisplayWidth?true:undefined} tabIndex={0} role="region" aria-label={es?'Pentagrama':'Staff'}>{graphic}</div>:graphic
 }
 const noteRows=v.noteNameRows?.map((row,i)=>{
 const index=inspected!==null&&inspected>=row.first&&inspected<=row.last?inspected:sounding.find(n=>n>=row.first&&n<=row.last)
 const note=index===undefined?undefined:v.notes[index]
 return <div key={i}>{drawGraphic(i)}{ledgerMap&&<div className={styles.ledgerCaption} role="status" aria-live="polite" aria-atomic="true">{note?<><strong>{es?names[note.pitch[0]]+note.pitch.slice(1):note.pitch}</strong><span>{ledgerPositions[note.pitch]?.[es?0:1]}</span></>:<span className={styles.ledgerHint}>{es?'Pasa el mouse o toca una nota para ver su posición.':'Hover over or tap a note to see its position.'}</span>}</div>}</div>
 })
 const noteMap=(rows:ReactNode)=><div className={`${styles.noteMaps} ${ledgerMap?styles.ledgerMaps:''}`} data-kids-ledgers={ledgerMap&&kids||undefined}>{rows}</div>
 const graphic=noteRows?noteMap(noteRows):drawGraphic()
 const scoreGraphic=!staff&&v.minDisplayWidth?<div data-expanded-score tabIndex={0} role="region" aria-label={es?'Cuadro musical; desplázate horizontalmente para ver todas las columnas':'Music chart; scroll horizontally to see all columns'} style={{overflowX:'auto',maxWidth:'100%'}}>{graphic}</div>:graphic
 const caption=v.captionTitle&&<div className={styles.diagramCaption}><h3>{t(v.captionTitle)}</h3>{v.captionHtml&&<div className={styles.bookProse} dangerouslySetInnerHTML={{__html:t(v.captionHtml)}}/>}</div>
 const examples=v.continuousScale||v.repertoire?[]:listeningExamples({...v,showPlaybackNames:playbackNames},id,block)
 const staffWithCount=examples.length<=1&&isCompound&&v.notes.length&&!v.illustrationOnly
  ? <SubdivisionStaff control={subdivisionControl(id,performance.playing||demo.playing)}>{scoreGraphic}</SubdivisionStaff>
  : scoreGraphic
 const readableGraphic=<>{caption}{staffWithCount}{v.conductingGroups&&<GroupedConductingGuide groups={v.conductingGroups} seconds={60/scoreTempo} getElapsed={performance.getElapsed} playing={performance.playing} pulseIndex={performance.pulseIndex}/ >}{v.scalePiano&&<ScalePianoReference directionLength={v.scaleDirectionLength} notes={v.notes} active={sounding} onNote={play} onListen={direction=>{if(!v.audio)return;const split=v.audio.events.find(e=>e.visualIndex===(v.scaleDirectionLength??8))?.start;if(split===undefined)return;const section=bookAudioSections({...v.audio,stops:[split,v.audio.duration]},id)[direction];if(section)void performance.play(section,id)}} onStop={()=>{demo.stop();performance.stop()}}/>}{v.pianoReference&&<AccidentalPianoReference kind={v.pianoReference} settings={settings}/>}</>
 if(compactComparison){
  const clean=v.svg.replace(/<g data-slur-guide="true">[\s\S]*?<\/g>/g,'').replace(/(<g data-phrase-guide="true">[\s\S]*?)<text[\s\S]*?<\/text>/g,'$1')
  const top=v.svg.includes('data-phrase-guide')?Math.min(...v.notes.map(n=>n.y))-85:Math.min(...v.notes.map(n=>n.y))-44
  const bottom=Math.max(...v.notes.map(n=>n.y))+24
  const active=performance.playing
  return <div className={styles.ligatureCompactScore}><div className={styles.ligatureCompactGraphic}>{drawGraphic(undefined,{top,bottom,svg:clean})}</div><div className={styles.ligatureCompactControls}><button type="button" aria-label={es?(active?'Detener ejemplo':'Escuchar ejemplo'):(active?'Stop example':'Play example')} aria-pressed={active} onClick={()=>{if(active)performance.stop();else if(v.audio)void performance.play(v.audio,id,undefined,{key:id,bpm:scoreTempo,figureBpm})}}>{active?'■':'▶'}</button><ExampleMetronome/><span role="status">{performance.count?`${es?'Preparación':'Count-in'}: ${performance.count}`:`${scoreTempo} BPM`}</span></div>{performance.error&&<p role="alert">{t('No se pudo iniciar el sonido. Inténtalo de nuevo.')}</p>}</div>
 }
 // Row maps carry their own cropping, note labels and hover targets. Pair
 // by visual index so reordered examples keep the matching recording.
 const rows=examples.map(example=>{
  const events=example.audio.events.filter(e=>!e.vectorId||e.vectorId===id)
  return events.length?v.noteNameRows?.findIndex(row=>events.every(e=>e.visualIndex>=row.first&&e.visualIndex<=row.last))??-1:-1
 })
 const pairedRows=noteRows&&noteRows.length===examples.length&&!rows.includes(-1)&&new Set(rows).size===examples.length
 const cropExamples=!noteRows&&examples.every(e=>e.crop)
 if(examples.length>1){
  const studies=examples.map(example=>tupletStudy(block,example.index,example.audio))
  const shared=!pairedRows&&!cropExamples&&!studies.every(Boolean)
  const compare=examples.length===2&&!shared?chordLesson(id,es):undefined
  const options=<>{!sharedNames?.centralized&&<HumanVoicePlaceholder/>}{nameToggle}</>
  const instruction=es?'Escucha este ejemplo con la cuenta previa y el clic de referencia. Puedes repetirlo cuando quieras.':'Listen to this example with a count-in and reference click. Replay whenever you like.'
  const items=[...examples].sort((a,b)=>(a.authored?.order??a.index)-(b.authored?.order??b.index)).map(example=>{
    const key=example.index===0?(compare?id+':triad-arpeggio':id):id+':'+example.index
    const study=studies[example.index]
    const completeRest=restoredMeters.some(m=>m.index===example.index&&m.rest!==undefined)
    const source=completeRest?{...example.audio,duration:example.audio.duration+30/example.audio.bpm}:example.audio
    const {audio:exampleAudio,bpm}=listeningTempo(study?.audio??source,v.notes.filter((_,i)=>example.audio.events.some(e=>e.visualIndex===i)),example.authored?.title)
    const section=readingInfo(block,example.index,examples.length)
    const compound=hasTernaryBeats(section.meter,exampleAudio.pulses?.[0]?.beatsPerBar)
    const sectionBpm=scoreTempoDefault(v,example.audio,section.irregular,section.tempo)
    const effective=performance.tempoFor(bpm,key,sectionBpm)
    const arpeggioTitle=example.index===0&&compare?(es?'Arpegio de '+compare.name:compare.name+' arpeggio'):(es?'Arpegio de séptima de dominante (V7)':'Dominant seventh arpeggio (V7)')
    const title=compare?(es?'Ejemplo ':'Example ')+(example.index*2+2)+' · '+arpeggioTitle:example.authored?tempoTitle(t(example.authored.title),effective):`${es?'Ejemplo':'Example'} ${example.index+1}`
    const previous=examples[example.index-1]?.authored
    const previousKey=example.index===1?id:id+':'+(example.index-1)
    const changedRatio=example.authored?.detail?.includes('al doble de velocidad')&&effective!==2*performance.tempoFor(markedTempo(previous?.title)??bpm/2,previousKey)
    const detail=compare?(es?'Escucha ahora las notas del acorde una después de otra, al subir y al bajar.':'Now listen to the chord tones one at a time, going up and back down.'):changedRatio?(es?'Compara este tempo con el del ejemplo anterior. Se mantienen las proporciones del ritmo.':'Compare this tempo with the previous example. The rhythmic proportions stay the same.'):example.authored?.detail?t(example.authored.detail):instruction
    const intro=v.exampleIntroductions?.[example.index]
    // Keep the V7 scale degrees in the table distinct from the chord members.
    const explanation=intro&&compare&&example.index===1?t(intro).replace(/ \((?:I|III|V|VII)\)/g,''):intro&&t(intro)
    const playing=performance.playing&&selectedExample===example.index
    const heading=<div className={styles.exampleHeader}>
     <h3>{title}</h3><p>{detail}</p>
     {explanation&&<div className={styles.bookProse} dangerouslySetInnerHTML={{__html:explanation}}/>}
    </div>
    const control=compound?subdivisionControl(key,playing):null
    const playback=<div className={styles.examplePlayback} key={key}>
     {shared&&control}
     {v.chordPiano&&<ScalePianoReference kind="arpeggio" notes={v.notes.slice(example.index*7,example.index*7+7)} active={sounding.filter(i=>i>=example.index*7&&i<example.index*7+7).map(i=>i-example.index*7)} onNote={i=>play(example.index*7+i)} onStop={()=>{demo.stop();performance.stop()}}/>}
       <ListenExampleCard bpm={effective} playing={playing} title={es?'Reproducir':'Play'} detail={playing&&performance.count?`${es?'Cuenta previa':'Count-in'}: ${performance.count}`:title} onClick={()=>{if(playing){performance.stop();return}setSelectedExample(example.index);void performance.play(exampleAudio,id,undefined,{key,bpm,figureBpm:sectionBpm,subdivide:compound&&!!subdivisions[key]})}}>
       {example.index===0&&!compare&&options}
       </ListenExampleCard>
    </div>
    const chord=compare&&<LessonChord lesson={compare} arpeggio={exampleAudio} dominant={example.index===1} settings={settings} showNames={showNames}>{example.index===0&&options}</LessonChord>
    return {key,control,study,title,heading,playback,chord,index:example.index,crop:example.crop}
  })
  // A shared engraving may contain simultaneous staves. Never slice or repeat it per clip.
  const groupTitle=es?`Ejemplos 1 a ${items.length}`:`Examples 1–${items.length}`
  const independent=<div className={styles.listeningExamples}>
   {shared?<section className={styles.listeningExample} aria-label={groupTitle}>
    {v.examples?.length||v.exampleIntroductions
     ?items.map(item=><div key={item.key}>{item.heading}</div>)
     :<div className={styles.exampleHeader}><h3>{groupTitle}</h3><p>{instruction}</p></div>}
    {readableGraphic}
    <div className={styles.sharedPlayback}>{items.map(item=>item.playback)}</div>
   </section>:<>
    {caption}
    {items.map(example=><Fragment key={example.key}>{example.chord}<section className={styles.listeningExample} aria-label={example.title}>
     {example.heading}
     <SubdivisionStaff control={example.control}>
     {pairedRows&&noteMap(noteRows[rows[example.index]])}
     {example.study?<TupletStudyStaff study={example.study} active={sounding} play={play} showNames={showNames}/>:cropExamples&&example.crop&&drawGraphic(undefined,example.crop,example.index)}
     </SubdivisionStaff>
     {example.playback}
    </section></Fragment>)}
    {compare?.review&&vectors[compare.review]?.continuousScale&&
     <ChordRecap lesson={compare} tonic={examples[0].audio} dominant={examples[1].audio} settings={settings} showNames={showNames}>
      <Diagram id={compare.review} settings={settings}/>
     </ChordRecap>}
   </>}
   {performance.error&&<p role="alert">{t('No se pudo iniciar el sonido. Inténtalo de nuevo.')}</p>}
  </div>
  return <div className={styles.listeningLayout}><div className={styles.bookProse}>{prose}</div><div className={`${styles.diagram} ${styles.expandedDiagram}`}>{independent}</div></div>
 }
 const options=<>{!sharedNames?.centralized&&<HumanVoicePlaceholder/>}{nameToggle}</>
 const controls=v.illustrationOnly?null:<>{!v.notes.length&&options}<div data-listening-controls={v.notes.length>0||undefined} className={controlsAside?styles.playbackReferenceRow:undefined} style={controlsAside?undefined:{display:'contents'}}>{v.notes.length>0&&<ListenExampleCard bpm={v.audio?scoreTempo:demo.tempo} playing={demo.playing||performance.playing} title={v.repertoire?(es?'Escuchar la lección':'Play lesson'):t('Escuchar ejemplo')} detail={(performance.sectionCount>1?`${es?"Pentagrama":"Staff"} ${performance.section+1}/${performance.sectionCount} · `:"")+((demo.count||performance.count)?`${es?"Cuenta previa":"Count-in"}: ${demo.count||performance.count}`:v.audio?.authoredTempo?`${scoreTempo} BPM`:t("Toca también las notas para escucharlas."))} onClick={()=>v.audio?(performance.playing?performance.stop():void performance.play(v.audio,id,undefined,{key:id,bpm:scoreTempo,figureBpm,subdivide})):demo.playing?demo.stop():void demo.play(v.notes.map((n,index)=>({pitch:n.pitch,frequency:n.pitch==="rest"?undefined:lessonNote(n.pitch).frequency,beats:n.beats??4/n.dur,index})))}>{options}</ListenExampleCard>}

 {controlsAside&&<div className={styles.playbackReference}>{controlsAside}</div>}</div>
 {performance.error&&<p role="alert">{t('No se pudo iniciar el sonido. Inténtalo de nuevo.')}</p>}</>
 if(v.repertoire)return <div className={styles.listeningLayout}><div className={styles.bookProse}>{prose}</div><div className={styles.diagram}>{readableGraphic}<div className="my-4 flex flex-wrap items-center justify-center gap-4">{controls}{!performance.centralized&&settings.onBpmChange&&<label className="flex items-center gap-2">Tempo <BpmInput live value={settings.bpm??v.audio?.bpm??60} onChange={settings.onBpmChange} className="w-20 rounded-md border bg-background px-2 py-1"/> BPM</label>}</div></div></div>
 if(v.continuousScale)return <div className={styles.listeningLayout}><div className={styles.bookProse}>{prose}</div><div className={styles.diagram}>{readableGraphic}{controls}</div></div>
 return prose?<div className={`${styles.listeningLayout} ${v.noteNameRows?styles.noteMapLayout:''}`}><div className={styles.listeningText}>{prose}{!v.notes.length&&controls}</div><div className={`${styles.diagram} ${styles.expandedDiagram}`}>{readableGraphic}{v.notes.length>0&&controls}</div></div>:<div className={styles.diagram}>{readableGraphic}{controls}</div>
}
const highlights=['lectura, escritura, audición, entonación y análisis','comprender, leer, escribir y analizar','de lo simple a lo complejo','audición interior','dificultad gradual','sin exigir formación vocal previa','se retoman y amplían','objetivos definidos','cinco líneas y cuatro espacios','Cada figura dura la mitad de la anterior','reading, writing, listening, singing and analysis','understand, read, write and analyze','from simple to complex','inner hearing','gradual difficulty','without requiring prior vocal training','are revisited and expanded','defined objectives','five lines and four spaces','Each note value lasts half as long as the previous one']
function emphasize(text:string){text=text.replaceAll('<link href=','<a target="_blank" rel="noreferrer" href=').replaceAll('</link>','</a>');return highlights.reduce((html,phrase)=>html.replace(phrase,`<mark>${phrase}</mark>`),text)}
function LearningOverview({blocks}:{blocks:ManualBlock[]}){
 const {t}=useBookTranslation()
 const groups:{title?:string;paragraphs:ManualBlock[]}[]=[{paragraphs:[]}]
 for(const block of blocks){if(block.type==='h')groups.push({title:block.text,paragraphs:[]});else groups[groups.length-1].paragraphs.push(block)}
 return <div className={styles.learning}>{groups.map((g,i)=><div key={i} className={styles.learningCard}>{g.title&&<h3>{t(g.title)}</h3>}{g.paragraphs.map((p,j)=><p key={j} dangerouslySetInnerHTML={{__html:emphasize(t(p.text??''))}}/>)}</div>)}</div>
}

/** Standalone tables from the manual. Authored disclosures already have their own summary. */
function ManualReferenceTable({html,es}:{html:string;es:boolean}){
 const caption=html.match(/<caption>([^<]+)<\/caption>/i)?.[1]
 const title=caption??(html.includes('data-tremolo-strokes')
  ?(es?'Barras de trémolo y figuras equivalentes':'Tremolo strokes and equivalent notes')
  :html.includes('data-accidental-symbol')
   ?(es?'Símbolos y función de las alteraciones':'Accidental symbols and their functions')
   :(es?'Tabla de referencia':'Reference table'))
 return <ReferencePanel title={title} band="var(--table-header,#245b52)">
  <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label={title}
   dangerouslySetInnerHTML={{__html:emphasize(caption?html.replace(/<caption>/i,'<caption class="sr-only">'):html)}}/>
 </ReferencePanel>
}

// Keep the written symbol available to screen readers and copy/paste.
function inlineMeterTitle(text:string){
 if(!text.includes('𝄵'))return text
 return text.split(/(𝄵)/).map((part,i)=>part==='𝄵'?<span key={i} className={styles.cutTimeSign}>{part}</span>:part)
}

export function ManualBookPage({page:source,settings,practice=false}:{page:ManualPage;settings:DemonstrationSettings&{volume?:number};practice?:boolean}){
 // A titled interval family follows the entire diagram, including its playback controls.
 const lastBlock=source.blocks.at(-1)
 const continuation=lastBlock?.type==='interval-family'&&lastBlock.text&&lastBlock.kind?lastBlock:undefined
 const page=continuation?{...source,blocks:source.blocks.slice(0,-1)}:source
 const classicDuration=useLearningMode()!=='kids'&&!practice&&page.blocks.some(b=>b.kind==='pyramid')
 const {t:translate,svg:translateSvg,es}=useBookTranslation()
 const t=(text:string)=>practice?durationLanguage(translate(text),es?'es':'en'):translate(text)
 const vectors=useContext(ManualVectorContext)
 if(!practice&&page.blocks.some(b=>b.vector==='10bc05760e6b9d68'))return <ClefNoteJourneys settings={settings} explanation={page.blocks.filter(b=>b.type==='p').map(b=>b.text??'')}/>
 const otherClef=page.blocks.find(b=>b.type==='bass-writing'||b.type==='alto-writing')
 if(otherClef)return <ClefWriting clef={otherClef.type==='bass-writing'?'F':'C'} settings={settings}/>
 const writing=page.blocks.find(b=>b.type==='treble-writing')
 if(writing)return <TrebleClefWriting legend={t(writing.text??'')} settings={settings}/>
 const interactive=page.blocks.find(b=>b.type==='interactive')
 if(interactive)return <FirstSolfeoLesson paginated controlledStep={interactive.step} {...settings}/>
 if(page.blocks[0]?.type==='manual-cover')return <div className={styles.manualCover}>
  <div className={styles.coverMasthead}><span>LATIN MUSIC MASTERY</span><span>{t("MANUAL DE ESTUDIO")}</span></div>
  <div className={styles.coverTitleBlock}>
   <span className={styles.coverRule} aria-hidden="true"/>
   <h2>{es?"SOLFEO":"APPLIED"}<br/><span>{es?"APLICADO":"SOLFEGE"}</span></h2>
   <h3>{es?"Lectura y comprensión del lenguaje musical":"Reading and understanding musical language"}</h3>
  </div>
  <div className={styles.coverColophon}>
   <div><span className={styles.coverLabel}>{es?'DIRECCIÓN PEDAGÓGICA':'EDUCATIONAL DIRECTION'}</span><p>Raffy Pérez</p><small>{t("Edición de trabajo 0.3 · Octubre 2026")}</small></div>
   <p className={styles.coverSubjects}>{t("Teoría · lectura · escritura · entonación")}</p>
  </div>
 </div>
 const renderBlock=(b:ManualBlock,i:number)=>b.conceptHeading||b.triadRoot?<Fragment key={i}>
  {b.conceptHeading&&<h3 className={styles.conceptHeading}>{b.conceptHeading}</h3>}
  {renderContent(b,i)}
  {b.triadRoot&&<TriadTypes key={b.triadRoot} tonic={b.triadRoot} es={es}/>}
 </Fragment>:renderContent(b,i)
 const renderContent=(b:ManualBlock,i:number)=>b.text?.includes('data-expression-table=')||b.text?.includes('data-expression-placement=')?
  <ExpressionChart key={page.title+':'+i} html={t(b.text)} term={page.blocks[page.blocks.indexOf(b)-1]?.expressionTerm}/>:
  b.text&&/^\s*<table\b/i.test(b.text)?<ManualReferenceTable key={page.title+':'+i} html={t(b.text)} es={es}/>:
  b.type==='syncopation-example'?
  <SyncopationExample key={i} block={b} settings={settings}/>:b.kind==='course-note'?<aside key={i} role="note" className={styles.courseNote}>
  <strong className={styles.courseNoteHeading}>{es?'Nota aclaratoria':'Course note'}</strong>
  {t(b.text??'').split('\n\n').map((paragraph,index)=><p key={index}>{paragraph}</p>)}
 </aside>:b.type==='applied-clefs'&&b.kind==='middle-c-positions'?<MiddleCPositions key={i} settings={settings}/>:b.type==='applied-clefs'?<AppliedClefs key={i} kind={b.kind!} settings={settings}/>:b.type==='octave-comparison'?<OctaveComparison key={i} low={b.kind==='low'} settings={settings}/>:b.type==='tremolo-visual'?<TremoloVisual key={i} kind={b.kind!} settings={settings}/>:b.type==='tremolo-example'?<TremoloExample key={i} kind={b.kind!} settings={settings}/>:b.type==='measure-shorthand'?<MeasureShorthand key={i} rests={b.kind==='rests'} settings={settings}/>:b.type==='jump-reference'?<JumpReference key={i}/>:b.type==='jump-example'?<JumpExample key={i} kind={b.kind!}/>:b.type==='repeat-sign-guide'?<RepeatSignGuide key={i}/>:b.type==='repeat-route'?<RepeatRouteModel key={i} kind={b.kind as RepeatRoute}/>:b.type==='disclosure'?<LigatureDisclosure key={i} block={b} settings={settings}/>:b.type==='tuplet-equivalence'?<TupletEquivalence key={i} kind={b.kind}/>:b.type==='tuplet-equivalence-table'?
  <details key={i} data-visual-table>
   <summary>{es?'Cuadro visual de equivalencias':'Visual equivalences'}</summary>
   <TupletEquivalence/>
  </details>:b.type==='meter-equivalent'?<MeterEquivalent key={i} cut={b.kind==='cut'} settings={settings}/>:
  b.type==='metric-units-chart'?<MetricUnitsChart key={i} meter={b.kind}/>:
  b.type==='meter-comparison-interactive'?<MeterComparisonInteractive key={i} settings={settings}/>:b.type==='rhythmic-grouping-chart'?<RhythmicGroupingChart key={i}/>:b.type==='notation-writing'?<ManualWritingStaff key={i} settings={settings}/>:b.type==='interval-family'?<IntervalFamily key={i} family={b.kind??'seconds'} settings={settings}/>:b.type==='clarification'?<details key={i} className="my-5 rounded-xl border border-orange-200 bg-orange-50/40 p-5 dark:border-orange-900 dark:bg-orange-950/20"><summary className="cursor-pointer font-semibold text-orange-600 dark:text-orange-400">{t('Nota aclaratoria · Las partes y el todo')}</summary><div className="mt-4 space-y-4 leading-relaxed" dangerouslySetInnerHTML={{__html:t(b.text??'')}}/></details>:b.type==='metric-unit-example'?<MetricUnitExample key={i} kind={b.kind??'measure'} settings={settings}/>:b.type?.startsWith('meter-')?<MeterLesson key={i} kind={b.type} settings={settings}/>:b.type==='time-signature-explanation'?<TimeSignatureExplanation key={i} settings={settings}/>:b.kind==='neumes'?<p key={i}>{t(b.text??'')} <NeumesDetail/></p>:b.type==='diagram'&&b.vector?b.animation==='module-two-completion'?<ModuleTwoCompletion key={i} settings={settings}/>:b.animation==='module-two-conduct'?<ModuleTwoConducting key={i} id={b.vector} vector={vectors[b.vector]} settings={settings}/>:b.kind==='values'?<ManualValuesTable key={i} svg={vectors[b.vector].svg} settings={settings}/>:b.kind==='blank'&&vectors===defaultVectors?<ManualWritingStaff key={i} settings={settings}/>:<Diagram key={i} block={b} id={b.vector} settings={settings} conductingSource={b.kind==='score'?page.blocks.slice(0,i).findLast(block=>block.animation==='module-two-conduct')?.vector:undefined}/>:b.type==='h'?b.text===page.title&&!practice?null:<h3 key={i}>{inlineMeterTitle(t(b.text??''))}</h3>:<div data-lesson-prose={b.type==='p'||b.type==='small'||undefined} className={b.type==='small'?styles.small:undefined} key={i} dangerouslySetInnerHTML={{__html:emphasize(t(b.text??'')).replaceAll('𝄵',`<span class="${styles.cutTimeSign}">𝄵</span>`)}}/>
 const valuesBlock=page.blocks.find(b=>b.type==='diagram'&&b.kind==='values'&&b.vector)
 const currentNotation=!practice&&Boolean(valuesBlock)&&page.title==='Figuras musicales y silencios'
 const staffDemo=!practice&&page.blocks.some(b=>b.kind==='staffmap')&&page.title==='Pentagrama, líneas y espacios'
 const illustrated=page.layout!=='full-width'&&page.blocks.some(b=>b.type==='diagram')&&page.blocks.some(b=>b.type==='p')
 const bookColumns=illustrated&&vectors!==defaultVectors
 const diagrams=page.blocks.filter(b=>b.type==='diagram')
 const sourceSections:ManualBlock[][]=[]
 if(page.layout==='source-sections')for(const block of page.blocks){if(block.type==='h'||!sourceSections.length||(block.type==='diagram'&&sourceSections[sourceSections.length-1].some(b=>b.type==='diagram')))sourceSections.push([]);sourceSections[sourceSections.length-1].push(block)}
 const expandedDiagram=bookColumns&&diagrams.length===1&&!diagrams[0].animation&&diagrams[0].kind!=='values'?diagrams[0]:undefined
 return <section data-duration-intro={classicDuration||undefined} data-book={vectors!==defaultVectors||undefined} className={`${styles.sheet} ${staffDemo?styles.staffPage:''} ${page.blocks.some(b=>b.animation==='module-two-conduct')?styles.conductPage:''} ${page.blocks.some(b=>b.animation==='module-two-completion')?styles.completionPage:''} ${page.blocks.some(b=>b.kind==='values')?styles.valuesPage:''} ${/^(Solucionario|Referencias)/.test(page.title)?styles.answerPage:''}`}>
  {!practice&&<div className={styles.heading}><span>{es?"SOLFEO APLICADO":"APPLIED SOLFEGE"}{page.blocks[0]?.pdfPage?` · ${es?"PÁGINA":"MANUAL PAGE"} ${page.blocks[0].pdfPage}${es?" DEL MANUAL":""}`:''}</span><h2>{currentNotation?(es?'Figuras y silencios de la notación actual':'Note values and rests in modern notation'):inlineMeterTitle(t(page.title))}</h2><i/></div>}
  {currentNotation&&<CurrentNotationIntro/>}
  {page.layout==='source-sections'?<div className={styles.sourceSections}>{sourceSections.map((blocks,i)=>{const diagram=blocks.find(b=>b.type==='diagram'&&b.vector);return diagram?.vector?<div key={i}><Diagram block={diagram} id={diagram.vector} settings={settings} controlsAside={blocks.some(b=>b.type==='diagram-reference')?<div className={styles.bookProse}>{blocks.filter(b=>b.type==='diagram-reference').map(renderBlock)}</div>:undefined} prose={<div className={styles.bookProse}>{blocks.filter(b=>b.type!=='diagram'&&b.type!=='diagram-reference'&&b.type!=='disclosure').map(renderBlock)}</div>}/><div className={styles.bookProse}>{blocks.filter(b=>b.type==='disclosure').map(renderBlock)}</div></div>:<div key={i} className={styles.bookProse}>{blocks.map(renderBlock)}</div>})}</div>:expandedDiagram?.vector?<Diagram block={expandedDiagram} id={expandedDiagram.vector} settings={settings} prose={<div className={styles.bookProse}>{page.blocks.filter(b=>b.type!=='diagram').map(renderBlock)}</div>}/>:valuesBlock?.vector?<ManualValuesTable svg={vectors[valuesBlock.vector].svg} settings={settings} prose={<div className={styles.blocks}>{page.blocks.filter(b=>b.type!=='diagram').map(renderBlock)}</div>}/>:page.title.startsWith('Aprendizaje progresivo')?<LearningOverview blocks={page.blocks}/>:<div className={`${styles.blocks} ${bookColumns?styles.bookIllustrated:illustrated?styles.illustrated:''}`}>
   {bookColumns?<><div className={styles.bookProse}>{page.blocks.filter(b=>b.type!=='diagram').map(renderBlock)}</div><div className={styles.bookFigures}>{page.blocks.map((b,i)=>b.type==='diagram'?renderBlock(b,i):null)}</div></>:page.blocks.map(renderBlock)}
  </div>}
  {currentNotation&&<NotePartsDetail settings={settings}/>}
  {staffDemo&&<StaffLinesPractice settings={settings}/>}
  {continuation?.text&&continuation.kind&&<div className="mt-6">
   <div className={styles.heading}><h2>{t(continuation.text)}</h2><i/></div>
   <div className={styles.blocks}><IntervalFamily family={continuation.kind} settings={settings} showSummary={false}/></div>
  </div>}
 </section>
}
export function ManualPractice({number,settings,onComplete,manual}:{number:number;manual?:{id?:string;title:string;practice:ManualPage[]};settings:DemonstrationSettings&{volume?:number};onComplete:()=>void}){
 const {t,es}=useBookTranslation()
 const lesson=manual??moduleOneLessons[number-1],[step,setStep]=useState(0)
 return <div className="space-y-4 rounded-xl border bg-background p-4"><div className="flex items-center justify-between gap-4"><div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">{es?'Ejercicio':'Exercise'} · {step+1} / {lesson.practice.length}</p><h2 className="font-heading text-xl">{t(lesson.title)}</h2></div></div><ManualBookPage key={step} page={lesson.practice[step]} settings={settings} practice/>
 <nav aria-label={es?"Pasos del ejercicio":"Practice steps"} className="flex justify-between gap-3 border-t pt-4"><Button variant="outline" disabled={step===0} onClick={()=>setStep(step-1)}>{t('Anterior')}</Button><Button onClick={()=>step<lesson.practice.length-1?setStep(step+1):onComplete()}>{t(step<lesson.practice.length-1?'Siguiente':'Continuar →')}</Button></nav>
 </div>
}

function NotePartsDetail({settings}:{settings:DemonstrationSettings&{volume?:number}}){
 const {es}=useBookTranslation()
 return <section className="mt-10 border-t border-primary/30 pt-8" aria-label={es?'Partes de una figura musical':'Parts of a musical note'}>
  <h3 className="mb-4 text-center font-heading text-2xl">{es?'Partes de una figura musical':'Parts of a musical note'}</h3>
  <div className="min-w-0 w-full [&>section]:w-full">{data.lessons[6].pages.map((page,i)=><ManualBookPage key={i} page={page as ManualPage} settings={settings}/>)}</div>
 </section>
}
