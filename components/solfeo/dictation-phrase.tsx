'use client'

import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {capacity,pulseSize,type DictationPlan} from '@/lib/solfeo/dictation-course'
import {beatsUsed,dictationLabel,measures,noteBeats,pitchLabel,values,valueLabel} from '@/lib/solfeo/pitch-dictation'
import {DictationStaff} from './dictation-measure'
import catalog from '@/lib/solfeo/rhythm-symbols.json'
import {RhythmGlyph} from './rhythm-value-symbol'
import styles from './pitch-dictation.module.css'

export type DictationDraft = {slot?:number; pitch?:string; dotted?:boolean}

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
  active: number|null
}

function splitBars(pitches:readonly string[],count:number){
  const bars=measures(pitches)
  while(bars.length<count)bars.push([])
  return bars
}

export function DictationPhrase({plan,pitches,barIndex:current,changeBar,edit,stop,playingBar,active,draft,setDraft}:Props) {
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
    setDraft({slot:n,pitch:plan.rhythm&&name!=='R'?name:undefined,dotted:value?.includes('.')})
  }
  function save(next:string[]) {
    // Replacing a pitch can invalidate a tie at either end of that note.
    for(let i=0;i<next.length;i++) {
      if(next[i].endsWith('~') && next[i].split('/')[0]!==next[i-1]?.split('/')[0]){
        next[i]=next[i].replace('~','')
      }
    }
    const updated=bars.map((tokens,i)=>i===current?next:tokens)
    const nextOpen=updated.findIndex((part,i)=>i>current && beatsUsed(part)<max)
    const advance=slot===undefined && beatsUsed(next)===max && nextOpen!==-1
    edit(updated.flatMap((tokens,i)=>i?['|',...tokens]:tokens),advance?nextOpen:current)
  }
  function pick(index:number,name:string) {
    stop()
    if(!plan.rhythm){
      const next=[...bar]
      next[slot??next.length]=name
      save(next)
      return
    }
    // A pitch is just a preview until the student supplies its duration.
    if(index!==current)changeBar(index)
    setDraft(index===current?{...draft,pitch:name}:{pitch:name})
  }
  const fits=(value:number)=>dotted?value<16 && 6/value<=available:4/value<=available
  function place(name:string|undefined,value:number) {
    if(!name||!fits(value))return
    const next=[...bar]
    const tie=slot!==undefined && bar[slot].endsWith('~') && bar[slot].startsWith(name+'/')
    next[slot??next.length]=name+'/'+value+(dotted?'.':'')+(tie?'~':'')
    save(next)
  }
  const canTie=slot!==undefined && slot>0 && !bar[slot].startsWith('R') && bar[slot].split('/')[0]===bar[slot-1].split('/')[0]
  return <div className="min-w-0 space-y-2" data-dictation-writer="">
    <DictationStaff plan={plan} bars={bars} active={active} playingBar={playingBar} label={es?'Mi dictado':'My dictation'}
      editor={{current,slot,pitch,chooseBar,select,pick}}/>
    {!plan.rhythm ? <div role="group" aria-label={es?'Mis dos notas':'My two notes'} className="flex flex-wrap justify-center gap-2">
      {[0,1].map(i=><Button key={i} type="button" variant="outline"
        className="min-h-11 border-primary/60 aria-pressed:bg-primary/15"
        disabled={i>bar.length} aria-pressed={(slot??bar.length)===i}
        onClick={()=>bar[i]?select(0,i):chooseBar(0)}>
        {(es?'Nota ':'Note ')+(i+1)+' · '+(bar[i]?pitchLabel(bar[i],es):'…')}
      </Button>)}
    </div> : <>
      <p className="text-sm" role="status">
        <strong>{es?'Compás ':'Measure '}{current+1} / {plan.bars} · {progress} / {plan.beats} {es?'pulsos':'beats'}</strong>
        {' · '}{full?(es?'Toca una figura para corregirla.':'Tap a symbol to edit it.'):
          pitch?pitchLabel(pitch,es)+(es?' · Elige su figura.':' · Choose its value.'):
          (es?'Toca una nota gris o elige un silencio.':'Tap a gray note or choose a rest.')}
      </p>
      {slot!==undefined && <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
        {dictationLabel([bar[slot]],es)}
        {canTie && <Button type="button" size="sm" variant="outline" aria-pressed={bar[slot].endsWith('~')}
          onClick={()=>save(bar.map((v,i)=>i!==slot?v:v.endsWith('~')?v.slice(0,-1):v+'~'))}>
          {es?'Ligar a la anterior':'Tie to previous'}
        </Button>}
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
        {plan.advanced && <Button type="button" size="sm" variant="outline" className="mx-auto border-primary/60 aria-pressed:bg-primary/20"
          aria-pressed={!!dotted} disabled={available<.75}
          onClick={()=>setDraft({...draft,dotted:!dotted})}>{es?'Puntillo':'Dot'} •</Button>}
      </div>
    </>}
  </div>
}

export function DictationScore({plan,pitches,active,model=false}:{plan:DictationPlan;pitches:readonly string[];active:number|null;model?:boolean}) {
  const es=useTranslation().locale==='es'
  const label=model?(es?'Modelo del dictado':'Dictation model'):(es?'Mi dictado':'My dictation')
  return <DictationStaff plan={plan} bars={splitBars(pitches,plan.bars)} label={label} active={active}/>
}
