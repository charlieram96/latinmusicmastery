'use client'

import {useEffect,useRef} from 'react'
import {useTranslation} from '@/components/language-provider'
import {availablePitches,PitchGuides,pitchY} from '@/components/class-viewer/lesson-viewer/quiz/pitch-pair-staff'
import {writtenAccidentals} from '@/lib/solfeo/dictation-pitch'
import {staffPrefixLayout} from '@/lib/solfeo/staff-prefix-layout'
import {TimeSignature} from './rhythm-staff'
import {useReadingWidth} from './use-reading-width'
import {STAFF_LINE_GAP_PX,staffDisplayWidth,staffSize} from '@/lib/solfeo/staff-display'
import {beatsUsed,dictationLabel,noteBeats} from '@/lib/solfeo/pitch-dictation'
import {capacity,pulseSize,type DictationPlan} from '@/lib/solfeo/dictation-course'
import catalog from '@/lib/solfeo/rhythm-symbols.json'
import {RhythmGlyph} from './rhythm-value-symbol'
import type {Target} from './dictation-drop'
import surface from './notation-surface.module.css'
import styles from './pitch-dictation.module.css'

type Editor = {
  drag?:boolean
  hover?:Target & {rest:boolean;value:number}
  current:number
  slot?:number
  pitch?:string
  chooseBar:(index:number)=>void
  select:(index:number,n:number)=>void
  pick:(index:number,pitch:string)=>void
}

type Props = {
  plan:DictationPlan
  bars:string[][]
  label:string
  active:number|null
  beamed:boolean
  playingBar?:number
  editor?:Editor
}

// Group adjacent eighths and sixteenths only within the same pulse.
function positions(bar:string[],plan:DictationPlan,start:number,spacing:number,beamed:boolean) {
  let elapsed=0
  const notes=bar.map((token,i)=>{
    const [pitch,denominator='4']=token.split('/')
    const item={x:start+spacing*(i+.5),y:pitch==='R'?73:pitchY(pitch),beat:Math.floor(elapsed/pulseSize(plan)),
      rest:pitch==='R',value:parseInt(denominator),token}
    elapsed+=noteBeats(token)
    return item
  })
  return notes.map((note,i)=>{
    const joins=(j:number)=>notes[j]?.beat===note.beat && !notes[j].rest && notes[j].value>=8
    let first=i,last=i
    if(beamed && joins(i)) {
      while(joins(first-1))first--
      while(joins(last+1))last++
    }
    const grouped=last>first
    const ys=notes.slice(first,last+1).map(n=>n.y)
    const down=ys.reduce((a,b)=>a+b,0)/ys.length<=73
    const beam=down?Math.max(...ys)+44:Math.min(...ys)-44
    const previous=i>first && notes[i-1].value===16
    const next=i<last && notes[i+1].value===16
    const secondary=note.value!==16?0:next?spacing:previous?0:(i>first?-1:1)*spacing*.42
    return {...note,down,beam,grouped,connect:i<last,secondary}
  })
}

function activate(action:()=>void) {
  return {
    role:'button',tabIndex:0,
    onClick:(e:React.MouseEvent<SVGGElement>)=>{e.currentTarget.focus?.({preventScroll:true});action()},
    onKeyDown:(e:React.KeyboardEvent<SVGGElement>)=>{
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault()
        if(!e.repeat)action()
      }
    },
  }
}

function WrittenNotes({bar,plan,start,width,active,editor,index,beamed,previousX}:{
  bar:string[];plan:DictationPlan;start:number;width:number;active:number|null;editor?:Editor;index:number;beamed:boolean;previousX?:number
}) {
  const es=useTranslation().locale==='es'
  if(!bar.length)return null
  const spacing=width/bar.length
  const marks=writtenAccidentals(bar,plan.key)
  const items=positions(bar,plan,start,spacing,beamed)
  return <g>
    {items.map(({x,y,value,rest,token,down,beam,grouped,connect,secondary},i)=>{
      const glyph=Math.log2(value)
      const mark=marks[i]
      const stemX=x+(down?-7.5:7.5)
      const color=active===i&&!rest?'var(--notation-accent)':'currentColor'
      const previous=i===0?previousX:items[i-1].x
      const tieSide=down?-1:1
      const selected=editor?.current===index && editor.slot===i
      return <g key={i} {...(editor?activate(()=>editor.select(index,i)):{})}
        aria-label={editor?(i+1)+' · '+dictationLabel([token],es):undefined}
        aria-pressed={editor?selected:undefined} className={editor?styles.event:undefined}>
        {editor && <rect x={x-spacing/2} width={spacing} y={Math.min(29,y-12)} height={Math.max(139,y+12)-Math.min(29,y-12)} rx="5"
          fill={selected?'var(--notation-accent)':'transparent'} fillOpacity=".16"/>}
        {token.includes('.') && <circle cx={x+13} cy={rest?66:y-((115-y)%14===0?7:0)} r="2.3" fill={color}/>}
        {token.endsWith('~') && previous!==undefined && <path data-tie={i===0?'cross-bar':'within-bar'}
          d={`M${previous+5} ${y+tieSide*9} Q${(previous+x)/2} ${y+tieSide*23} ${x-5} ${y+tieSide*9}`}
          fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" pointerEvents="none"/>}
        {!rest && [115,129,31,17].filter(line=>line>=115?line<=y:line>=y).map(line=>
          <path key={line} d={'M'+(x-16)+' '+line+'h32'} stroke="currentColor" strokeWidth="1.3"/>)}
        {mark && <text data-accidental={mark} x={x-17} y={y} textAnchor="end" fontFamily="Bravura"
          fontSize="56" fill={color}>{mark==='#'?'\uE262':mark==='b'?'\uE260':'\uE261'}</text>}
        {rest ? <RhythmGlyph rest index={glyph} size={56} x={x-catalog.rests[glyph].bounds[2]*.028} y={glyph===0?59:73}/> :
          grouped ? <>
            <path d={catalog.filledHead.path} transform={`translate(${x-8.26} ${y}) scale(.056 -.056)`} fill={color}/>
            <path d={`M${stemX} ${y}V${beam}`} stroke="currentColor" strokeWidth="1.6"/>
            {connect && <path data-note-beam="" d={`M${stemX-.7} ${beam}h${spacing+1.4}`} stroke="currentColor" strokeWidth="5"/>}
            {!!secondary && <path d={`M${stemX} ${beam+(down?-8:8)}h${secondary}`} stroke="currentColor" strokeWidth="5"/>}
          </> : <g color={color} transform={down&&glyph>0?`rotate(180 ${x} ${y})`:undefined}>
            <RhythmGlyph index={glyph} centerHead x={x} y={y} size={56}/>
          </g>}
      </g>
    })}
  </g>
}

// One uninterrupted system. Space depends only on the student's notation,
// never on the number, rhythm or register of the notes in the answer key.
export function DictationStaff({plan,bars,label,active,playingBar,editor,beamed}:Props) {
  const es=useTranslation().locale==='es'
  const viewport=useRef<HTMLDivElement>(null)
  const readingWidth=useReadingWidth(viewport,true,editor?.drag ? Infinity : undefined)
  const keyCount={C:0,G:1,D:2}[plan.key]
  const prefix=staffPrefixLayout({clefX:10,space:14,keyCount})
  const start=prefix.meterX+28
  const count=availablePitches(plan).length
  const max=capacity(plan)
  const heights=bars.flat().filter(t=>!t.startsWith('R/')).map(t=>pitchY(t.split('/')[0]))
  const rise=Math.max(editor?.drag?16:0,53-Math.min(53,...heights))
  const bottom=Math.max(editor?.drag?14:0,Math.max(115,...heights)-115)
  const parts=bars.map((bar,i)=>{
    const guides=editor && !editor.drag && (beatsUsed(bar)<max || (editor.current===i && editor.slot!==undefined))
    const minNotes=bar.length*(writtenAccidentals(bar,plan.key).some(Boolean)?64:beamed?32:40)
    const minGuides=guides?count*24:0
    const minWidth=Math.max(98,16+minNotes+minGuides)
    return {bar,minWidth,minNotes,minGuides}
  })
  const minimum=parts.reduce((sum,p)=>sum+p.minWidth,0)
  const gap=editor?.drag ? Math.max(STAFF_LINE_GAP_PX,Math.min(15,readingWidth / 76)) : STAFF_LINE_GAP_PX
  const room=Math.max(minimum,Math.floor(readingWidth*14/gap)-start-12)
  // Keep barlines still as notes are entered, unless a dense bar needs
  // more space than an equal share of the available width.
  const even=parts.every(p=>p.minWidth<=room/bars.length)
  const extra=(room-minimum)/bars.length
  const sizes=parts.map(p=>even?room/bars.length:p.minWidth+extra)
  const layouts=parts.map(({bar,minNotes,minGuides},i)=>{
    const size=sizes[i]
    const guideWidth=minGuides?minGuides+(size-16-minGuides-minNotes)*count/(count+bar.length):0
    const writtenWidth=size-16-guideWidth
    // Use the real note positions on either side of the barline. The bars
    // need not have the same width, number of notes or pitch guides.
    const lastX=5+writtenWidth*(1-.5/Math.max(1,bar.length))
    return {bar,size,guideWidth,writtenWidth,endOffset:lastX-size}
  })
  const width=start+room+12
  const displayWidth=staffDisplayWidth(width,14*STAFF_LINE_GAP_PX/gap)
  const hover=editor?.hover
  const focusBar=playingBar??editor?.current
  useEffect(()=>{
    const area=viewport.current
    if(!area || focusBar===undefined || area.scrollWidth<=area.clientWidth)return
    const measure=area.querySelector(`[data-dictation-measure="${focusBar+1}"]`)
    if(!measure)return
    const view=area.getBoundingClientRect(),rect=measure.getBoundingClientRect()
    if(rect.left<view.left || rect.right>view.right)area.scrollLeft+=rect.left-view.left-(view.width-rect.width)/2
  },[focusBar,width])
  return <div ref={viewport} data-staff-viewport tabIndex={0} className={surface.surface+' '+styles.score} data-count={bars.length}>
    <svg data-dictation-staff="" role={editor?'group':'img'} aria-label={label}
      viewBox={`0 ${-rise} ${width} ${145+rise+bottom}`} style={{...staffSize(displayWidth),minWidth:displayWidth}}>
      {[45,59,73,87,101].map(y=><line key={y} x1="8" x2={width-12} y1={y} y2={y} stroke="currentColor" opacity=".63"/>)}
      <text x="10" y="87" fontFamily="Bravura" fontSize="56" fill="currentColor">{'\uE050'}</text>
      {[45,66].slice(0,keyCount).map((y,i)=><text key={y} x={prefix.keyX-6+i*prefix.keyStep} y={y} fontFamily="Bravura" fontSize="56" fill="currentColor">{'\uE262'}</text>)}
      <TimeSignature top={45} space={14} x={prefix.meterX} meter={plan.compound?'6/8':plan.beats+'/4'}/>
      {layouts.map(({bar,size,guideWidth,writtenWidth},i)=>{
        const offset=bars.slice(0,i).flat().length
        const left=start+sizes.slice(0,i).reduce((sum,w)=>sum+w,0)
        const current=editor?.current===i
        const name=(es?'Compás ':'Measure ')+(i+1)
        const last=i===bars.length-1
        return <g key={i} transform={`translate(${left} 0)`} data-dictation-measure={i+1}
          role="group" data-width={size} data-entries={bar.length} aria-label={name+(bar.length?' · '+dictationLabel(bar,es):'')}
          data-editing={current} data-playing={i===playingBar}>
          <g {...(editor?activate(()=>editor.chooseBar(i)):{})}
            aria-label={editor?name:undefined} aria-pressed={editor?current:undefined}
            className={editor?styles.event:undefined}>
            {editor&&<rect x="1" y={2-rise} width={size-2} height={137+rise+bottom} rx="7" fill="transparent"/>}
            <rect className={styles.marker} x={size/2-46} y={4-rise} width="92" height="23" rx="11"/>
            <text className={styles.caption} x={size/2} y={20-rise} textAnchor="middle">{name}{editor&&beatsUsed(bar)===max?' ✓':''}</text>
          </g>
          <WrittenNotes beamed={beamed} previousX={layouts[i-1]?.endOffset} plan={plan} bar={bar} start={5} width={writtenWidth} index={i} editor={editor}
            active={active===null?null:active-offset}/>
          {editor&&guideWidth>0&&<PitchGuides plan={plan} start={6+writtenWidth} width={guideWidth}
            selected={current?editor.pitch:undefined} onPick={pitch=>editor.pick(i,pitch)}/>}
          {hover?.bar===i&&<g data-drop-preview="" aria-hidden="true" pointerEvents="none" color="var(--notation-accent)">
            <rect x="2" y="36" width={size-4} height="75" rx="6" fill="currentColor" opacity=".08"/>
            {!hover.rest&&[115,129,31,17].filter(y=>y>=115?y<=hover.y:y>=hover.y).map(y=>
              <path key={y} d={'M'+(hover.x-14)+' '+y+'h28'} stroke="currentColor" strokeWidth="1.5"/>)}
            <RhythmGlyph rest={hover.rest} centerHead={!hover.rest} index={Math.log2(hover.value)}
              x={hover.x-(hover.rest?8:0)} y={hover.rest&&hover.value===1?59:hover.y} size={56}/>
          </g>}
          <path d={`M${size} 45v56`} stroke="currentColor" strokeWidth={last?4:1.4}/>
          {last&&<path d={`M${size-6} 45v56`} stroke="currentColor" strokeWidth="1.25"/>}
        </g>
      })}
    </svg>
  </div>
}
