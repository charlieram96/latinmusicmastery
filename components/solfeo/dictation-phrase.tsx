'use client'

import {useId,type ReactNode} from 'react'
import {PitchControls,pitchKeys} from './dictation-pitch-controls'
import {retuneNote,soundingName} from '@/lib/solfeo/dictation-pitch'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {capacity,pulseSize,type DictationPlan} from '@/lib/solfeo/dictation-course'
import {beatsUsed,dictationLabel,measures,noteBeats,pitchLabel,precedingPitch,repairTies,values,valueLabel} from '@/lib/solfeo/pitch-dictation'
import {DictationStaff} from './dictation-measure'
import {useDictationDrop} from './dictation-drop'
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
  comparison?:ReactNode
}

function splitBars(pitches:readonly string[],count:number){
  const bars=measures(pitches)
  while(bars.length<count)bars.push([])
  return bars
}

export function DictationPhrase({plan,pitches,barIndex:current,changeBar,edit,stop,playingBar,active,draft,setDraft,beamed,setBeamed,comparison}:Props) {
  const es=useTranslation().locale==='es'
  const tieHelpId=useId()
  const bars=splitBars(pitches,plan.bars)
  const bar=bars[current]
  const {slot,pitch,dotted}=draft
  const max=capacity(plan)
  const used=beatsUsed(bar)
  const available=max-used+(slot===undefined?0:noteBeats(bar[slot]))
  const full=available===0
  const progress=Number((used/pulseSize(plan)).toFixed(2))
  const drop=useDictationDrop(plan,es,({value},{bar:index,name,at})=>{
    const next=[...bars[index]]
    const replace=index===current && slot!==undefined
    const position=replace?slot:at
    if(dotted && value===16)return false
    const before=precedingPitch(bars,index,position,plan)
    const tie=name!=='R' && draft.tied && before && soundingName(name)===soundingName(before)
    next.splice(position,replace?1:0,name+'/'+value+(dotted?'.':'')+(tie?'~':''))
    if(beatsUsed(next)>max)return false
    save(next,index,replace)
    return true
  })
  function chooseBar(index:number) {
    drop.clear()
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
  function save(next:string[],index=current,replacing=slot!==undefined) {
    const updated=repairTies(bars.map((tokens,i)=>i===index?next:tokens),plan)
    const nextOpen=updated.findIndex((part,i)=>i>index && beatsUsed(part)<max)
    const advance=!replacing && beatsUsed(next)===max && nextOpen!==-1
    edit(updated.flatMap((tokens,i)=>i?['|',...tokens]:tokens),advance?nextOpen:index)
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
  const editingTie=slot!==undefined && pitch===written && written!=='R'
  const tieText=slot===undefined?(es?'Ligadura de prolongación':'Tie')
    :draft.tied && editingTie?(es?'Quitar ligadura':'Remove tie'):(es?'Ligar a la anterior':'Tie to previous')
  function tieHint(){
    if(draft.tied && editingTie)return es?'El arco une las dos notas. Pulsa «Quitar ligadura» para separarlas.':'The arc joins both notes. Tap “Remove tie” to separate them.'
    if(draft.tied)return es?'Elige la duración de la segunda nota en «Figuras». El arco aparecerá al colocarla.':'Choose the second note’s duration under Notes. The tie will appear when you place it.'
    if(slot!==undefined){
      if(!pitch || !previous)return es?'Selecciona la segunda de dos notas consecutivas de la misma altura. No puede haber un silencio entre ellas.':'Select the second of two consecutive notes of the same pitch. There must be no rest between them.'
      if(!canTie)return es?'La nota anterior es '+pitchLabel(previous,true)+'. Para ligarlas, las dos deben tener la misma altura y octava.':'The previous note is '+pitchLabel(previous,false)+'. Both notes must match in pitch and octave.'
      if(editingTie)return es?'Pulsa «Ligar a la anterior». Aparecerá un arco y las dos notas sonarán como un solo sonido sostenido.':'Tap “Tie to previous”. An arc will join the two notes into one continuous sound.'
    }
    if(!full && (!pitch || canTie) && previous)return es?'Para prolongar '+pitchLabel(previous,true)+', pulsa «Ligadura de prolongación» y elige la duración de la segunda nota en «Figuras».':'To extend '+pitchLabel(previous,false)+', tap “Tie” and choose the second duration under Notes.'
    return es?'Escribe dos notas seguidas de la misma altura y octava. Toca la segunda en el pentagrama y pulsa «Ligar a la anterior». El arco indica que el sonido continúa sin repetir el ataque.':'Write two consecutive notes of the same pitch and octave. Select the second on the staff and tap “Tie to previous”. The arc means the sound continues without a new attack.'
  }
  function toggleTie(){
    if(!canTie)return
    if(editingTie){
      save(bar.map((v,i)=>i!==slot?v:v.endsWith('~')?v.slice(0,-1):v+'~'))
      setDraft({...draft,tied:!draft.tied})
    }else{
      setDraft({...draft,pitch:previous,tied:!draft.tied})
    }
  }
  const tips=<>
        <p className="text-sm leading-snug" id={tieHelpId} aria-live="polite">
          <strong>{es?'Ligadura de prolongación. ':'Tie. '}</strong>{tieHint()}
        </p>
        <p className="text-xs text-muted-foreground">{beamed
          ?(es?'Barras activas. Las corcheas y semicorcheas se unen por pulso, sin usar Shift.':'Beams are on. Eighth and sixteenth notes group by beat without Shift.')
          :(es?'Activa «Barras de unión» para agrupar las notas de cada pulso.':'Turn on Beams to group notes within each beat.')}</p>
  </>
  return <div className="min-w-0 space-y-2" ref={drop.root} data-dictation-writer="" data-drag-notes={drop.enabled||undefined}
    onClickCapture={drop.staffClick} onKeyDownCapture={drop.staffKey} onKeyDown={pitchKeys(pitch,tune,plan.key)}>
    {drop.ghost}
    <DictationStaff beamed={beamed} plan={plan} bars={bars} active={active} playingBar={playingBar} label={es?'Mi dictado':'My dictation'}
      editor={{current,slot,pitch:written===pitch?undefined:pitch,chooseBar,select,pick,drag:drop.enabled,hover:drop.hover}}/>
    {comparison}
      <p className="text-sm" role="status">
        <strong>{es?'Compás ':'Measure '}{current+1} / {plan.bars} · {progress} / {plan.beats} {es?'pulsos':'beats'}</strong>
        {' · '}{drop.message || (drop.enabled && !pitch && !full?drop.hint:full?(es?'Toca una figura para corregirla.':'Tap a symbol to edit it.'):
          pitch?pitchLabel(pitch,es)+(written===pitch?(es?' · Usa ↑ o ↓ para cambiar la altura.':' · Use ↑ or ↓ to change pitch.'):(es?' · Elige su figura.':' · Choose its value.')):
          (es?'Toca una nota gris o elige un silencio.':'Tap a gray note or choose a rest.'))}
      </p>
      {slot!==undefined && <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
        {dictationLabel([bar[slot]],es)}
        <Button type="button" size="sm" variant="outline" onClick={()=>save(bar.filter((_,i)=>i!==slot))}>{es?'Eliminar':'Delete'}</Button>
        <Button type="button" size="sm" variant="outline" onClick={()=>setDraft({})}>{es?'Cancelar':'Cancel'}</Button>
      </div>}
      <div className={styles.tools} data-notation-tools="">
        {[false,true].map(rest=>{
          const label=rest?(es?'Silencios':'Rests'):(es?'Figuras':'Notes')
          return <div key={label} data-pieces={rest?'rests':'notes'} className={styles.values} role="group" aria-label={label}>
            <strong>{label}</strong>
            {values.map((value,index)=>{
              const title=valueLabel(value,rest,es)
              const [left,bottom,right,top]=(rest?catalog.rests:catalog.notes)[index].bounds
              return <Button type="button" variant="outline" key={value} title={title} aria-label={title}
                disabled={drop.enabled?(!fits(value)&&!bars.some(b=>beatsUsed(b)+(dotted?6:4)/value<=max))||!!dotted&&value===16:!fits(value)||(!rest&&!pitch)}
                {...drop.bind({rest,value},()=>place(rest?'R':pitch,value),slot!==undefined||!!pitch)}>
                <svg viewBox="0 0 44 48" data-rhythm-value={rest?'rest':'note'} aria-hidden="true">
                  {rest && index<2 && <path d={index===0?'M10 21h24':'M10 27h24'} stroke="currentColor" strokeWidth="1.2"/>}
                  <RhythmGlyph index={index} rest={rest} size={40} x={22-(left+right)*.02} y={24+(top+bottom)*.02}/>
                </svg>
              </Button>
            })}
          </div>
        })}
        <PitchControls pitch={pitch} tune={tune} keyName={plan.key}/>
        <div className={styles.modifiers} data-modifiers="">
          <Button type="button" size="sm" variant="outline" aria-pressed={!!dotted} disabled={!dotted&&available<.75}
            onClick={()=>setDraft({...draft,dotted:!dotted})}>{es?'Puntillo':'Dot'} •</Button>
          <Button type="button" size="sm" variant="outline" aria-pressed={!!draft.tied} disabled={!canTie}
            className={styles.tieButton} aria-label={tieText} aria-describedby={tieHelpId} onClick={toggleTie}>
            <svg aria-hidden="true" viewBox="0 0 28 16">
              <path d="M1 3 Q14 14 27 3 Q14 21 1 3Z" fill="currentColor" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
            </svg>
            {tieText}
          </Button>
          <Button type="button" size="sm" variant="outline" aria-pressed={beamed} onClick={()=>setBeamed(!beamed)}>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M.5 16a3.5 2.5 0 1 0 7 0a3.5 2.5 0 1 0-7 0M11.5 16a3.5 2.5 0 1 0 7 0a3.5 2.5 0 1 0-7 0"/><path d="M6 16V2H18V16H16.5V6H7.5V16Z"/></svg>
            {es?'Barras de unión':'Beams'}
          </Button>
        </div>
        {dotted&&<p className="text-sm font-medium" role="status">{es?'Puntillo activo. Elige ahora la figura o el silencio para confirmar.':'Dot is on. Choose a note value or rest to confirm.'}</p>}
        {drop.enabled?<details data-writing-tips=""><summary>{es?'Cómo usar la ligadura y las barras':'Using ties and beams'}</summary>{tips}</details>:tips}
      </div>
  </div>
}

export function DictationScore({plan,pitches,active,model=false,beamed=true,playingBar}:{plan:DictationPlan;pitches:readonly string[];active:number|null;model?:boolean;beamed?:boolean;playingBar?:number}) {
  const es=useTranslation().locale==='es'
  const label=model?(es?'Modelo del dictado':'Dictation model'):(es?'Mi dictado':'My dictation')
  return <DictationStaff beamed={beamed} playingBar={playingBar} plan={plan} bars={splitBars(pitches,plan.bars)} label={label} active={active}/>
}
