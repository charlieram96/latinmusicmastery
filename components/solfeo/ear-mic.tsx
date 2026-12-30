'use client'

import { useEffect, useRef, useState } from 'react'
import { VoiceDialogContent } from '@/components/audio-setup/voice-dialog'
import { Dialog } from '@/components/ui/dialog'
import {clearVoice,type VoiceProfile} from '@/lib/audio/voice-check'
import { Mic, Square, SlidersHorizontal } from 'lucide-react'
import { useTunerEngine, useTunerFrame, type EngineErrorKind } from '@/hooks/use-tuner-engine'
import { BOOK_SOUND_STOP } from '@/lib/solfeo/book-playback'
import { earName } from '@/lib/solfeo/ear-training'
import { lessonNote } from '@/lib/solfeo/notes'
import { centsBetween, formatCents, noteLabel } from '@/lib/tuner/note-math'
import { saveIntonation } from './ear-progress'
import s from './ear-training.module.css'
import styles from './ear-mic.module.css'

const messages:Record<EngineErrorKind,[string,string]>={
  denied:['Activa el permiso del micrófono en tu navegador para practicar.','Allow microphone access in your browser to practice.'],
  busy:['El micrófono está ocupado. Cierra otras aplicaciones y vuelve a intentarlo.','Microphone busy. Close other apps and try again.'],
  notfound:['Conecta un micrófono y vuelve a intentarlo.','Connect a microphone and try again.'],
  unsupported:['Este navegador no puede activar el micrófono.','Microphone input is unavailable in this browser.'],
  unknown:['No se pudo iniciar el micrófono. Vuelve a intentarlo.','The microphone could not start. Please try again.'],
}

type Props = {es:boolean; pitch:string}
type Stable = {name:string; hz:number; cents:number}

function finish(best:{current:Stable|null}){
  const result=best.current
  best.current=null
  if(result)saveIntonation(result.name,Math.round(result.cents*10)/10)
}

const tolerance=20
export function Singing({es,pitch,profile,recheck}:Props & {profile?:VoiceProfile;recheck?:()=>void}){
  const [lower,setLower]=useState(false)
  const name=lower?pitch.replace(/\d+$/,n=>String(Number(n)-1)):pitch
  const target=lessonNote(name)
  const [last,setLast]=useState<Stable|null>(null)
  const best=useRef<Stable|null>(null)
  // Let the tracker stabilize on any nearest semitone, including one far
  // from the target. Measure tuning separately against the requested octave.
  const {store,status,devices,deviceId,start,stop,setDevice,errorKind}=useTunerEngine({
    a4:440,holdMs:0,tolCents:50,sensitivity:'med',targetCourse:null,
    onBlock(frame,rms,clipped){
      if(!frame||!clearVoice(frame,rms,profile?.noise??0,clipped))return
      const reading={name,hz:frame.hz,cents:centsBetween(frame.hz,target.frequency)}
      if(!best.current || Math.abs(reading.cents)<Math.abs(best.current.cents)) best.current=reading
      setLast(reading)
    },
  })
  const {frame,clip}=useTunerFrame(store)
  function halt(){stop();finish(best)}
  useEffect(()=>{
    const interrupt=()=>{stop();finish(best)}
    const leave=()=>{if(document.hidden) interrupt()}
    document.addEventListener('visibilitychange',leave)
    window.addEventListener(BOOK_SOUND_STOP,interrupt)
    return ()=>{
      window.removeEventListener(BOOK_SOUND_STOP,interrupt)
      document.removeEventListener('visibilitychange',leave)
      finish(best)
    }
  },[stop])

  useEffect(()=>{
    if(!profile) return
    void start(profile.deviceId||undefined)
  },[profile,start])

  const active=status==='listening'||status==='starting'
  const live=status==='listening'&&frame&&!frame.held&&!clip?frame:null
  const cents=live?centsBetween(live.hz,target.frequency):0
  const tuned=!!live?.locked&&Math.abs(cents)<=tolerance
  const info=()=>{
    if(status==='error') return messages[errorKind??'unknown'][es?0:1]
    if(status==='starting') return es?'Esperando el micrófono…':'Waiting for microphone…'
    if(!active)return es?'Canta «la» y mantén la nota.':'Sing “la” and hold the note.'
    if(clip)return es?'La señal es muy fuerte. Aléjate un poco.':'Signal too loud. Move back a little.'
    if(!live)return es?'Escuchando…':'Listening…'
    if(cents>tolerance)return es?'Muy aguda. Baja la voz un poco.':'Sharp. Lower your pitch a little.'
    if(cents< -tolerance)return es?'Muy grave. Sube la voz un poco.':'Flat. Raise your pitch a little.'
    if(!tuned)return es?'Mantén la nota…':'Hold the note…'
    return es?'Afinación estable':'Steady and in tune'
  }
  function toggle(){
    if(active)return halt()
    window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    setLast(null)
    void start(deviceId??undefined)
  }
  return <div className={styles.panel}>
    <div className={styles.controls}>
      <label>{es?'Registro':'Register'}
        <select value={lower?'lower':'same'} onChange={e=>{halt();setLast(null);setLower(e.target.value==='lower')}}>
          <option value="same">{es?'Misma octava':'Same octave'}</option>
          <option value="lower">{es?'Una octava abajo':'One octave lower'}</option>
        </select>
      </label>
      {devices.length>0&&<label>{es?'Micrófono':'Microphone'}
        <select disabled={status==='starting'} value={deviceId??''} onChange={e=>{
          halt();setLast(null);setDevice(e.target.value)
        }}>
          <option value="">{es?'Predeterminado':'System default'}</option>
          {devices.filter(device=>device.id).map(({id,label},i)=>
            <option key={id} value={id}>{es&&/^Microphone \d+$/.test(label)?'Micrófono '+(i+1):label}</option>)}
        </select>
      </label>}
      <button type="button" onClick={toggle} aria-pressed={active}>
        {active?<Square size={16}/>:<Mic size={16}/>}
        {active?(es?'Detener micrófono':'Stop microphone'):(es?'Activar micrófono':'Start microphone')}
      </button>
    </div>
    {recheck&&<button type="button" className="inline-flex min-h-10 items-center justify-center gap-2 text-sm font-semibold" onClick={()=>{halt();recheck()}}><SlidersHorizontal size={16}/>{es?'Preparación vocal':'Voice setup'}</button>}
    <dl className={styles.readings}>
      <div><dt>{es?'Objetivo':'Target'}</dt><dd>{earName(name,es)} · {target.frequency.toFixed(2)} Hz</dd></div>
      <div><dt>{es?'Tu voz':'Your voice'}</dt><dd>{live?
        (live.midi===target.midi?earName(name,es):noteLabel(live.midi,es?'solfege':'letters'))+' · '+live.hz.toFixed(2)+' Hz':'—'}</dd></div>
      <div><dt>{es?'Desviación':'Deviation'}</dt><dd>{live?formatCents(cents)+' cents':'—'}</dd></div>
    </dl>
    <div className={styles.track} aria-hidden="true">
      <span/>
      {live&&<i style={{left:Math.max(0,Math.min(100,50+cents))+'%'}}/>}
    </div>
    <div className={styles.feedback} data-tuned={tuned} role="status">{info()}</div>
    {last&&<div>{es?'Última lectura estable':'Last steady reading'} · {last.hz.toFixed(2)} Hz · {formatCents(last.cents)} cents</div>}
    <div className={styles.hint}>{es?
      'El centro indica ±20 cents. Solo se guarda en este navegador la desviación más cercana al objetivo entre las lecturas estables de cada intento. El audio no se guarda ni se envía.':
      'The center band marks ±20 cents. Only the closest stable deviation per attempt is saved in this browser. Audio is never stored or sent.'}</div>
  </div>
}

export function EarMic({es,pitch}:Props){
  const [open,setOpen]=useState(false)
  const [profile,setProfile]=useState<VoiceProfile|null>(null)
  const details=useRef<HTMLDetailsElement>(null)
  function close(){
    if(details.current){
      details.current.open=false
      details.current.querySelector('summary')?.focus()
    }
    setOpen(false)
  }
  return <details ref={details} className={s.fold+' '+styles.practice} onToggle={event=>{
    const value=event.currentTarget.open
    if(value)window.dispatchEvent(new Event(BOOK_SOUND_STOP))
    setOpen(value)
    if(!value)setProfile(null)
  }}>
    <summary><Mic size={18}/>{es?'Practica tu afinación':'Practice your tuning'} · {earName(pitch,es)}</summary>
    {open&&(profile
      ? <Singing key={pitch} es={es} pitch={pitch} profile={profile} recheck={()=>setProfile(null)}/>
      : <Dialog open onOpenChange={value=>{if(!value)close()}}>
        <VoiceDialogContent es={es} onPractice={setProfile} onClose={close}/>
      </Dialog>)}
  </details>
}
