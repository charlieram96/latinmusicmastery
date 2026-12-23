'use client'
import {modelTypography} from './model-typography'
import {notationInk} from '@/lib/solfeo/notation-ink'
import {useState} from 'react'
import {useLearningMode} from '@/components/learning-mode/store'
import {ConductingHand,withoutStaticConductingHand} from './conducting-hand'
import {useConductingPulse} from './use-conducting-pulse'
import {useBookTranslation} from './use-book-translation'
import {useBookAudio} from './use-book-audio'
import {ListenExampleCard} from './listen-example-card'
import type {Vector} from './manual-book-page'
import type {DemonstrationSettings} from './use-note-demonstration'
export function ModuleTwoConducting({vector,id,settings}:{vector:Vector;id:string;settings:DemonstrationSettings&{volume?:number}}){
 const {es,svg}=useBookTranslation(),pulse=useConductingPulse(id)
 const playback=useBookAudio(settings.volume,settings.onDemoStart),bpm=settings.bpm??100,beat=60/bpm,points=vector.notes
 const kids=useLearningMode()==='kids'
 const [showHand,setShowHand]=useState(true)
 const duration=points.length*beat
 const handPaths=points.map((p,i)=>[points[(i+points.length-1)%points.length],p])
 const point=pulse===null?undefined:points[(pulse-1)%points.length]
 return <div className="space-y-2 text-foreground" style={{'--manual-muted':'hsl(var(--muted-foreground))','--manual-green':'#265b4d','--manual-line':'hsl(var(--border))'} as React.CSSProperties}>
 <svg ref={modelTypography.ref} viewBox="160 20 340 265" role="img" aria-label={es?`Marcación animada de ${points.length}/4`:`Animated conducting in ${points.length}/4`} className={[modelTypography.className,"mx-auto w-full max-w-[560px]"].join(" ")} style={{height:'clamp(260px, 36vw, 360px)'}}>
 <g dangerouslySetInnerHTML={{__html:notationInk(svg(withoutStaticConductingHand(vector.svg)))}}/>
 {point&&<circle data-conducting-beat={pulse} cx={point.x} cy={point.y} r="16" fill="#ff820033" stroke="#f58215" strokeWidth="4"/>}
 {showHand&&<ConductingHand paths={handPaths} seconds={beat} getElapsed={playback.getElapsed} running={playback.playing}/>}
 </svg>
 <label className="flex justify-center items-center gap-2 text-sm"><input type="checkbox" checked={showHand} onChange={e=>setShowHand(e.target.checked)}/>{kids?(es?'Mostrar arañita directora':'Show spider conductor'):(es?'Mostrar mano del director':'Show conducting hand')}</label>

 <ListenExampleCard bpm={bpm} playing={playback.playing} title={es?'Ver y escuchar la marcación':'Watch and hear the conducting pattern'} detail={es?`${points.length}/4 · Cuatro compases · Repite el recorrido con la mano.`:`${points.length}/4 · Four measures · Follow the pattern with your hand.`} onClick={()=>playback.playing?playback.stop():void playback.play({bpm,duration:duration*4,pulses:Array.from({length:points.length*4},(_,i)=>({start:i*beat,beat:i%points.length+1,beatsPerBar:points.length,beatSeconds:beat})),events:Array.from({length:points.length*4},(_,i)=>({frequency:i%points.length===0?1400:1000,start:i*beat,duration:.05,gain:0,visualIndex:i%points.length,pitch:'click'}))},id)}/>
 {playback.error&&<p role="alert">{es?'No se pudo iniciar el sonido. Inténtalo de nuevo.':'Audio could not start. Try again.'}</p>}
 </div>
}
