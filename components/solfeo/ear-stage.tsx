'use client'

import {useId,type CSSProperties} from 'react'
import {AudioLines,AudioWaveform,Bird,Check,ChevronRight,Ear,Eye,Hand,Headphones,Layers,Mic,MicVocal,Music2,PencilLine,Piano,RadioTower,SlidersVertical,Waypoints} from 'lucide-react'
import {KidCharacter} from '@/components/learning-mode/art'
import {families,skillIds,skills,type Skill} from '@/lib/solfeo/ear-path'
import s from './ear-stage.module.css'

// A small illustrated stage, scaled as one piece on the dashboard and class covers.
export function SoundStage({kids=false}:{kids?:boolean}){
  const id=useId().replace(/:/g,'')
  const paint=(name:string)=>'url(#'+id+name+')'
  const colors={
    copper:['#ff8631','#ffde90','#ff9127','#cb4616','#ffac46'],
    steel:['#2b324e','#a2b0cf','#444b72','#11182e','#566087'],
    foam:['#151734','#535978','#282b49','#0c1125'],
    signal:['#527aff','#50efef','#fbac42','#f46661','#ea6dff'],
  }
  return <div className={s.stage} aria-hidden>
    <svg viewBox="0 0 520 216" fill="none">
      <defs>
        {Object.entries(colors).map(([name,stops])=><linearGradient key={name} id={id+name} x2={name==='signal'?1:.85} y2={name==='signal'?0:.45}>
          {stops.map((color,i)=><stop key={i} offset={i/(stops.length-1)} stopColor={color}/>)}
        </linearGradient>)}
        <radialGradient id={id+'light'}><stop stopColor="#6e89fe" stopOpacity=".42"/><stop offset="1" stopColor="#7447ed" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="265" cy="111" rx="246" ry="108" fill={paint('light')}/>
      <g stroke={paint('signal')} strokeWidth="1.6" opacity=".58">
        {[0,1,2,3,4].map(i=><path key={i} d={'M1 '+(79+8*i)+' Q80 '+(162+i*8)+' 190 '+(92+i*8)+' T340 '+(91+i*8)+' T519 '+(44+i*8)}/>)}
      </g>
      <g fill={paint('signal')} className={s.spectrum}>
        {Array.from({length:63},(_,i)=>{
          const h=5+Math.round((1+Math.sin(i*.63))*(8+27*Math.sin(i*1.91)**2))
          return <rect key={i} x={10+i*8} y={112-h/2} rx="2.5" width="5" height={h} style={{animationDelay:-(i%11)*.13+'s'}}/>
        })}
      </g>
      {[[134,62],[178,172],[341,45],[395,159],[66,121],[317,186]].map(([x,y],i)=>
        <path key={x} transform={'translate('+x+' '+y+') scale('+(i%2?.55:.9)+')'} fill={i%2?'#85fbff':'#fff2be'} d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10"/>)}
      <Music2 x={73} y={29} width={42} height={42} color="#65edff" transform="rotate(-15 94 50)"/>
      <Music2 x={402} y={43} width={34} height={34} color="#ffae52" transform="rotate(18 419 60)"/>
      {!kids&&<g className={s.phones}><g transform="translate(259 105) rotate(-14)" strokeLinecap="round">
        <path d="M-85 28V-2a85 85 0 0 1 170 0v30" stroke="#0c1127" strokeWidth="25"/>
        <path d="M-85 26V-2a85 85 0 0 1 170 0v28" stroke={paint('steel')} strokeWidth="16"/>
        <path d="M-83 -19C-62 -108 62 -108 83 -19" stroke={paint('foam')} strokeWidth="24"/>
        <path d="M-86 -23C-61 -117 61 -117 86 -23" stroke={paint('copper')} strokeWidth="13"/>
        <path d="M-84 -39C-54 -118 57 -116 85 -36" stroke="#ffdf87" strokeWidth="2.3"/>
        {[-1,1].map(side=><g key={side} transform={'scale('+side+' 1) translate(82 37) rotate(14)'}>
          <rect x="-21" y="-34" width="42" height="73" rx="18" fill={paint('copper')} stroke="#ffb656" strokeWidth="2"/>
          <rect x="-33" y="-39" width="30" height="85" rx="14" fill={paint('foam')} stroke="#0a1127" strokeWidth="3"/>
          <path d="M-12 -29Q-9 -23-9 0V31" stroke="#767690" strokeWidth="2"/>
          <rect x="4" y="-21" width="22" height="47" rx="11" fill="#161933" stroke={paint('steel')} strokeWidth="3"/>
          <path d="M11 -2v9m5-16v21m5-15v9" stroke="#ffbf59" strokeWidth="2.5"/>
        </g>)}
        <g fill="#ffe4a1"><path d="M-13 55V8L28 1V46H21V15L-6 20V55Z"/><ellipse cx="-17" cy="55" rx="12" ry="8"/><ellipse cx="17" cy="46" rx="12" ry="8"/></g>
      </g></g>}
    </svg>
    {kids&&<KidCharacter name="music" index={3} className={s.friend}/>}
  </div>
}

const drawings={
  field:Bird,motion:AudioWaveform,pulse:RadioTower,rhythm:Hand,name:Piano,recall:Mic,tuning:SlidersVertical,
  interval:Ear,target:MicVocal,signature:Music2,scale:AudioLines,echo:Headphones,read:Eye,write:PencilLine,
  voices:Layers,quality:Ear,inversion:Waypoints,
}
const tones=['#58e7c1','#b9ef65','#61dbff','#ffca65','#c3a2ff','#ff8cb6']
const order=[2,0,3,5,1,4]
const symbols:Record<Skill,string>={
  field:'wave',motion:'rise',pulse:'pulse',rhythm:'pulse',name:'single',recall:'wave',tuning:'wave',
  interval:'pair',target:'pair',signature:'sharp',scale:'rise',echo:'wave',read:'rise',write:'pair',
  voices:'chord',quality:'chord',inversion:'chord',
}
export const familyStyle=(i:number)=>({'--light':tones[i]} as CSSProperties)
export function SkillMark({skill}:{skill:Skill}){
  const Icon=drawings[skill]
  const shape=symbols[skill]
  const points=shape==='chord'?[0,1,2]:shape==='single'?[0]:shape==='pair'?[0,2]:[0,1,2,3]
  return <svg className={s.symbol} viewBox="0 0 108 51" fill="none" aria-hidden>
    <Icon x={2} y={5} width={41} height={41} strokeWidth={1.75}/>
    {shape==='wave'||shape==='pulse'?<g fill="currentColor" className={s.bars}>
      {(shape==='wave'?[8,18,32,15,24,40,17,28,10]:[33,6,12,6,26,6,12,6,33]).map((h,i)=>
        <rect key={i} x={51+6*i} y={(51-h)/2} width={3.7} height={h} rx="1.85" style={{animationDelay:-.13*i+'s'}}/>)}
    </g>:<g>
      {[13,19,25,31,37].map(y=><path key={y} d={'M49 '+y+'h57'} stroke="currentColor" opacity=".51" strokeWidth="1.35"/>)}
      {shape==='sharp'?<path d="M67 9v31m9-33v31M60 21l23-6M60 33l23-6M91 14v20q14-11 0-10" stroke="currentColor" strokeWidth="3.4"/>:
      points.map(i=>{
        const x=shape==='chord'||shape==='single'?77:55+(shape==='pair'?20:14)*i
        const y=shape==='chord'?34-i*6:shape==='single'?31:37-6*i
        return <g key={i} transform={'translate('+x+' '+y+')'}>
          <ellipse rx="5.2" ry="3.7" transform="rotate(-22)" fill="currentColor"/>
          {(shape!=='chord'||i===0)&&<path d={shape==='chord'?'M4 0v-30':'M4 0v-17'} stroke="currentColor" strokeWidth="2.2"/>}
        </g>
      })}
    </g>}
  </svg>
}

export function WorkshopGallery({es,launch,completed}:{es:boolean;launch:(skill:Skill)=>void;completed:Set<string>}){
  const lang=es?0:1
  return <section className={s.gallery} aria-label={es?'Elige una actividad':'Choose an activity'}>
    {order.map(i=><section className={s.family} key={i} style={familyStyle(i)}>
      <h3>{families[i][lang]}</h3>
      <div className={s.tiles}>
        {skillIds.filter(id=>skills[id].group===i).map(id=>
          <button type="button" key={id} onClick={()=>launch(id)} title={skills[id].detail[lang]}>
            <SkillMark skill={id}/>
            <span>{skills[id].title[lang]}</span>
            {completed.has(id)&&<Check className={s.checked} size={16} aria-label={es?'Ya practicado':'Practised'}/>}
            <ChevronRight className={s.arrow} size={16} aria-hidden/>
          </button>)}
      </div>
    </section>)}
  </section>
}
