'use client'
import {useSubdivision} from '@/components/solfeo/subdivision-control'

import {useEffect,useMemo,useState} from 'react'
import {useTranslation} from '@/components/language-provider'
import {Button} from '@/components/ui/button'
import {ListenExampleCard} from '../solfeo/listen-example-card'
import {useNoteDemonstration,type DemonstrationSettings} from '../solfeo/use-note-demonstration'
import {beatSize,favoriteLength,favorites,favoriteScore,favoriteSteps,noteValues,validBars} from '@/lib/solfeo-kids/favorites'
import translations from '@/lib/solfeo-kids/favorite-en.json'
import {FavoriteSheet} from './favorite-sheet'
import styles from './favorite.module.css'

const en:Record<string,string>=translations
type Settings=DemonstrationSettings&{volume?:number}
type Version={bars:string[];selected:number}
type Props={number:number;editor:boolean;settings:Settings}
export function FavoriteMusicPage(props:Props){
  return <Song key={props.number} {...props}/>
}

function Song({number,editor,settings}:Props){
  const es=useTranslation().locale==='es'
  const original=favorites[number-1]
  const storage='lmm:solfeo:favorite:'+number+':v1'
  const [saved,setSaved]=useState(original.bars)
  const [editing,setEditing]=useState(false)
  const [status,setStatus]=useState('')
  const [past,setPast]=useState<Version[]>([])
  const [future,setFuture]=useState<Version[]>([])
  const [version,setVersion]=useState<Version>({bars:original.bars,selected:0})
  const {bars,selected}=version
  useEffect(()=>{
    function load(){
      let restored=original.bars
      try{
        const value=JSON.parse(localStorage.getItem(storage)??'null')
        if(validBars(original,value))restored=value
      }catch{/* Private browsing may block storage. */}
      setSaved(restored)
      setVersion({bars:restored,selected:0})
    }
    load()
    function sync(event:StorageEvent){if(event.key===storage&&!editor)load()}
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[original,storage,editor])
  const song=useMemo(()=>({...original,bars}),[original,bars])
  const steps=useMemo(()=>favoriteSteps(song),[song])
  const rhythm=song.tonality==='Recitado rítmico'
  const bpm=settings.bpm??song.bpm
  const beatsPerBar=song.meter[0]===6?2:song.meter[0]
  const firstBeats=song.bars[0].split(' ').reduce((sum,t)=>sum+favoriteLength(t),0)/beatSize(song)
  const pickupBeats=firstBeats<beatsPerBar?firstBeats:0
  const subdivision=useSubdivision(es,song.meter[0]===6&&song.meter[1]===8)
  const sound=useNoteDemonstration({...settings,bpm,beatsPerBar,subdivide:subdivision.subdivide})
  function pick(i:number){
    sound.stop()
    if(editing){setVersion({bars,selected:i});return}
    if(!steps[i]?.pitch)return
    const {score}=favoriteScore(song)
    const event=score.events.find(e=>e.visualIndex===i)
    void sound.play([{...steps[i],beats:1}],{preview:true,original:event?{score,event}:undefined})
  }
  function move(target:Version){
    sound.stop()
    setStatus('')
    setVersion(target)
  }
  function apply(next:string[],index=selected){
    if(!validBars(original,next))return
    setPast([...past,version])
    setFuture([])
    move({bars:next,selected:index})
  }
  function save(){
    try{
      localStorage.setItem(storage,JSON.stringify(bars))
      setSaved(bars)
      setStatus(es?'Guardado en este navegador.':'Saved in this browser.')
    }catch{setStatus(es?'Este navegador no permite guardar.':'This browser cannot save changes.')}
  }
  const tokens=bars.map(b=>b.split(' '))
  let pos=selected,bar=0
  while(pos>=tokens[bar].length){pos-=tokens[bar].length;bar++}
  const token=tokens[bar][pos]
  const [pitch,value]=token.split('/')
  const next=tokens[bar][pos+1]
  const half=noteValues.find(d=>favoriteLength('R/'+d)===favoriteLength(token)/2)
  const joined=next&&noteValues.find(d=>favoriteLength('R/'+d)===favoriteLength(token)+favoriteLength(next))
  function replace(count:number,...items:string[]){
    const updated=bars.slice()
    const part=tokens[bar].slice()
    part.splice(pos,count,...items)
    updated[bar]=part.join(' ')
    apply(updated)
  }
  const options=rhythm?['B4']:['3','4','5'].flatMap(oct=>Array.from('CDEFGAB',c=>c+oct))
  const noteName=(name:string)=>es?['Do','Re','Mi','Fa','Sol','La','Si']['CDEFGAB'.indexOf(name[0])]+name.slice(-1):name
  const canRest=steps.some((step,i)=>i!==selected&&step.pitch)
  return <section className={styles.page} data-favorite-lesson={number}>
    <h2>{es?song.title:song.en}</h2>
    <div className={styles.heading}><strong>{es?song.tonality:en[song.tonality]} · {song.meter.join('/')}</strong>
      <span>{es?song.credit:en[song.credit]}</span></div>
    <p className="text-center">{rhythm?(es?'Sigue el ritmo con la sílaba «ta» y da una palmada por cada sonido.':'Chant “ta” and clap once for each sound.'):
      (es?'Toca una nota para escucharla. Después, canta la melodía siguiendo las notas naranjas.':'Tap a note to hear it. Then sing along with the orange notes.')}</p>
    <div className={styles.bar}>
      <ListenExampleCard bpm={sound.tempo} playing={sound.playing} title={es?'Escuchar canción':'Listen to song'}
        detail={sound.count?(es?'Preparación · ':'Count in · ')+sound.count:song.meter.join('/')+' · '+bpm+' BPM'}
        onClick={()=>sound.playing?sound.stop():void sound.play(steps,{recordedBpm:song.bpm,pickupBeats})}/>
      {editor&&!editing&&<Button type="button" variant="outline" onClick={()=>{sound.stop();setEditing(true)}}>{es?'Editar partitura':'Edit score'}</Button>}
    </div>
    {editor&&editing&&<div className={styles.edit} data-score-preserve-selection="">
      <p className="text-center">{es?'Selecciona una figura en la partitura.':'Select a symbol in the score.'}</p>
      <div className={styles.bar}>
        <strong>{es?'Compás ':'Measure '}{bar+1} · {pos+1}</strong>
        <label>{es?'Nota':'Note'}
          <select value={pitch==='R'?'R':pitch[0]+pitch.slice(-1)} onChange={e=>replace(1,e.target.value+'/'+value)}>
            {options.map(name=><option key={name} value={name}>{rhythm?'Ta':noteName(name)}</option>)}
            <option value="R" disabled={!canRest}>{es?'Silencio':'Rest'}</option>
          </select>
        </label>
        {!rhythm&&pitch!=='R'&&<label>{es?'Alteración':'Accidental'}
          <select value={pitch.slice(1,-1)} onChange={e=>replace(1,pitch[0]+e.target.value+pitch.slice(-1)+'/'+value)}>
            {['bb','b','','#','##'].map((a,i)=><option value={a} key={a}>{['♭♭','♭','♮','♯','♯♯'][i]}</option>)}
          </select>
        </label>}
        <Button type="button" variant="outline" disabled={!half} onClick={()=>replace(1,pitch+'/'+half,pitch+'/'+half)}>{es?'Dividir en dos':'Split in two'}</Button>
        <Button type="button" variant="outline" disabled={!joined} onClick={()=>replace(2,pitch+'/'+joined)}>{es?'Unir con la siguiente':'Join with next'}</Button>
      </div>
      <div className={styles.bar}>
        <Button type="button" variant="outline" disabled={!past.length} onClick={()=>{setFuture([version,...future]);setPast(past.slice(0,-1));move(past.at(-1)!)}}>{es?'Deshacer':'Undo'}</Button>
        <Button type="button" variant="outline" disabled={!future.length} onClick={()=>{setPast([...past,version]);setFuture(future.slice(1));move(future[0])}}>{es?'Rehacer':'Redo'}</Button>
        <Button type="button" variant="outline" onClick={()=>apply(original.bars,0)}>{es?'Restaurar original':'Restore original'}</Button>
        <Button type="button" onClick={save}>{es?'Guardar en este navegador':'Save in this browser'}</Button>
        <Button type="button" variant="outline" onClick={()=>{move({bars:saved,selected:0});setEditing(false);setPast([]);setFuture([])}}>
          {bars!==saved?(es?'Cancelar':'Cancel'):(es?'Cerrar':'Close')}
        </Button>
      </div>
      <p role="status" className="text-center">{status}</p>
    </div>}
    <p className="my-1 font-semibold">{song.meter[1]===8?(song.meter[0]===6?'♩.':'♪'):'♩'} = {bpm}</p>
    {subdivision.control(sound.playing)}
    <FavoriteSheet song={song} active={sound.active!==null&&steps[sound.active]?.pitch?sound.active:null} selected={editing?selected:null} pick={pick}/>
  </section>
}
