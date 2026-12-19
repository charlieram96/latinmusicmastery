'use client'

import {PitchControls,pitchKeys} from './dictation-pitch-controls'
import {retuneNote,soundingName} from '@/lib/solfeo/dictation-pitch'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {capacity,pulseSize,type DictationPlan} from '@/lib/solfeo/dictation-course'
import {beatsUsed,dictationLabel,measures,noteBeats,pitchLabel,precedingPitch,repairTies,values,valueLabel} from '@/lib/solfeo/pitch-dictation'
import {DictationStaff} from './dictation-measure'
import catalog from '@/lib/solfeo/rhythm-symbols.json'
import {RhythmGlyph} from './rhythm-value-symbol'
import styles from './pitch-dictation.module.css'

export type DictationDraft = {slot?:number; pitch?:string; dotted?:boolean; tied?:boolean}

type Props = {
  plan: DictationPlan
  pitches: readonly string[]
  barIndex: number
  changeBar: (index:number)=>void
  edit: (tokens:string[],nextBar:number)=>void
  draft:DictationDraft
  setDraft:(draft:DictationDraft)=>void
  stop: ()=>void
  playingBar?: number
  beamed:boolean
  setBeamed:(value:boolean)=>void
  active: number|null
}

function splitBars(pitches:readonly string[],count:number){
  const bars=measures(pitches)
  while(bars.length<count)bars.push([])
  return bars
}

export function DictationPhrase({plan,pitches,barIndex:current,changeBar,edit,stop,playingBar,active,draft,setDraft,beamed,setBeamed}:Props) {
  const es=useTranslation().locale==='es'
  const bars=splitBars(pitches,plan.bars)
  const bar=bars[current]
  const {slot,pitch,dotted}=draft
  const max=capacity(plan)
  const used=beatsUsed(bar)
  const available=max-used+(slot===undefined?0:noteBeats(bar[slot]))
  const full=available===0
  const progress=Number((used/pulseSize(plan)).toFixed(2))
  function chooseBar(index:number) {
    stop()
    setDraft({})
    changeBar(index)
  }
  function select(index:number,n:number) {
    chooseBar(index)
    if(index===current && n===slot)return
    const [name,value]=bars[index][n].split('/')
    setDraft({slot:n,pitch:name!=='R'?name:undefined,dotted:value?.includes('.'),tied:value?.endsWith('~')})
  }
  function save(next:string[]) {
    const updated=repairTies(bars.map((tokens,i)=>i===current?next:tokens),plan)
    const nextOpen=updated.findIndex((part,i)=>i>current && beatsUsed(part)<max)
    const advance=slot===undefined && beatsUsed(next)===max && nextOpen!==-1
    edit(updated.flatMap((tokens,i)=>i?['|',...tokens]:tokens),advance?nextOpen:current)
  }
  function pick(index:number,name:string) {
    stop()
    // A pitch is just a preview until the student supplies its duration.
    if(index!==current)changeBar(index)
    setDraft(index===current?{...draft,pitch:name,tied:name===pitch&&draft.tied}:{pitch:name})
  }
  const written=slot===undefined?undefined:bar[slot].split('/')[0]
  function tune(next?:string) {
    if(!next || next===pitch)return
    if(slot===undefined || written==='R'){
      setDraft({...draft,pitch:next,tied:false})
      return
    }
    if(written!==next)edit(retuneNote(bars,current,slot,next),current)
    setDraft({...draft,pitch:next,tied:bar[slot].endsWith('~')})
  }
  const fits=(value:number)=>dotted?value<16 && 6/value<=available:4/value<=available
  function place(name:string|undefined,value:number) {
    if(!name||!fits(value))return
    const next=[...bar]
    const tie=name!=='R' && draft.tied && previous && soundingName(previous)===soundingName(name)
    next[slot??next.length]=name+'/'+value+(dotted?'.':'')+(tie?'~':'')
    save(next)
  }
  const previous=precedingPitch(bars,current,slot??bar.length,plan)
  const canTie=!!previous && !full && (pitch?soundingName(pitch)===soundingName(previous):slot===undefined)
  function toggleTie(){
    if(!canTie)return
    if(slot!==undefined && pitch===written && written!=='R'){
      save(bar.map((v,i)=>i!==slot?v:v.endsWith('~')?v.slice(0,-1):v+'~'))
    }else{
      setDraft({...draft,pitch:previous,tied:!draft.tied})
    }
  }
  return <div className="min-w-0 space-y-2" data-dictation-writer="" onKeyDown={pitchKeys(pitch,tune,plan.key)}>
    <DictationStaff beamed={beamed} plan={plan} bars={bars} active={active} playingBar={playingBar} label={es?'Mi dictado':'My dictation'}
      editor={{current,slot,pitch:written===pitch?undefined:pitch,chooseBar,select,pick}}/>
      <p className="text-sm" role="status">
        <strong>{es?'Compás ':'Measure '}{current+1} / {plan.bars} · {progress} / {plan.beats} {es?'pulsos':'beats'}</strong>
        {' · '}{full?(es?'Toca una figura para corregirla.':'Tap a symbol to edit it.'):
          pitch?pitchLabel(pitch,es)+(written===pitch?(es?' · Usa ↑ o ↓ para cambiar la altura.':' · Use ↑ or ↓ to change pitch.'):(es?' · Elige su figura.':' · Choose its value.')):
          (es?'Toca una nota gris o elige un silencio.':'Tap a gray note or choose a rest.')}
      </p>
      {slot!==undefined && <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
        {dictationLabel([bar[slot]],es)}
        <Button type="button" size="sm" variant="outline" onClick={()=>save(bar.filter((_,i)=>i!==slot))}>{es?'Eliminar':'Delete'}</Button>
        <Button type="button" size="sm" variant="outline" onClick={()=>setDraft({})}>{es?'Cancelar':'Cancel'}</Button>
      </div>}
      <div className={styles.tools}>
        {[false,true].map(rest=>{
          const label=rest?(es?'Silencios':'Rests'):(es?'Figuras':'Notes')
          return <div key={label} className={styles.values} role="group" aria-label={label}>
            <strong>{label}</strong>
            {values.map((value,index)=>{
              const title=valueLabel(value,rest,es)
              const [left,bottom,right,top]=(rest?catalog.rests:catalog.notes)[index].bounds
              return <Button type="button" variant="outline" key={value} title={title} aria-label={title}
                disabled={!fits(value)||(!rest&&!pitch)}
                onClick={()=>place(rest?'R':pitch,value)}>
                <svg viewBox="0 0 44 48" data-rhythm-value={rest?'rest':'note'} aria-hidden="true">
                  {rest && index<2 && <path d={index===0?'M10 21h24':'M10 27h24'} stroke="currentColor" strokeWidth="1.2"/>}
                  <RhythmGlyph index={index} rest={rest} size={40} x={22-(left+right)*.02} y={24+(top+bottom)*.02}/>
                </svg>
              </Button>
            })}
          </div>
        })}
        <PitchControls pitch={pitch} tune={tune} keyName={plan.key}/>
        <div className={styles.modifiers}>
          <Button type="button" size="sm" variant="outline" aria-pressed={!!dotted} disabled={!dotted&&available<.75}
            onClick={()=>setDraft({...draft,dotted:!dotted})}>{es?'Puntillo':'Dot'} •</Button>
          <Button type="button" size="sm" variant="outline" aria-pressed={!!draft.tied} disabled={!canTie}
            aria-label={es?'Ligadura de prolongación':'Tie'} onClick={toggleTie}>
            <svg aria-hidden="true" viewBox="0 0 20 12"><path d="M1 3 Q10 13 19 3 Q10 10 1 3" fill="currentColor"/></svg>
            {slot===undefined?(es?'Ligadura de prolongación':'Tie'):(es?'Ligar a la anterior':'Tie to previous')}
          </Button>
          <Button type="button" size="sm" variant="outline" aria-pressed={beamed} onClick={()=>setBeamed(!beamed)}>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M.5 16a3.5 2.5 0 1 0 7 0a3.5 2.5 0 1 0-7 0M11.5 16a3.5 2.5 0 1 0 7 0a3.5 2.5 0 1 0-7 0"/><path d="M6 16V2H18V16H16.5V6H7.5V16Z"/></svg>
            {es?'Barras de unión':'Beams'}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{es?
          'Para prolongar una nota, pulsa Ligadura y elige otra figura de la misma altura. Las barras unen las corcheas y semicorcheas de un mismo pulso.':
          'To hold a note, tap Tie and choose a value for the same pitch. Beams group eighth and sixteenth notes within a beat.'}</p>
      </div>
  </div>
}

export function DictationScore({plan,pitches,active,model=false,beamed=true,playingBar}:{plan:DictationPlan;pitches:readonly string[];active:number|null;model?:boolean;beamed?:boolean;playingBar?:number}) {
  const es=useTranslation().locale==='es'
  const label=model?(es?'Modelo del dictado':'Dictation model'):(es?'Mi dictado':'My dictation')
  return <DictationStaff beamed={beamed} playingBar={playingBar} plan={plan} bars={splitBars(pitches,plan.bars)} label={label} active={active}/>
}
