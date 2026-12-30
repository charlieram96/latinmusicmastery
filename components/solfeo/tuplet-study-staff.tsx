import {Fragment} from 'react'
import type {TupletStudy} from '@/lib/solfeo/tuplet-study'
import {tupletArc} from '@/lib/solfeo/tuplet-arcs'
import {MANUAL_STAFF_WIDTH, staffSize} from '@/lib/solfeo/staff-display'
import {RhythmHeader} from './rhythm-staff'
import {RhythmGlyph} from './rhythm-value-symbol'
import {useBookTranslation} from './use-book-translation'

const names = [
  ['Redonda','Blanca','Negra','Corchea','Semicorchea','Fusa','Semifusa'],
  ['Whole note','Half note','Quarter note','Eighth note','Sixteenth note','Thirty-second note','Sixty-fourth note'],
]
const countNames:Record<number,[string,string]> = {
  5:['Cinco','Five'], 6:['Seis','Six'], 7:['Siete','Seven'],
}

export function TupletStudyStaff({study,active,play,showNames}:{
  study:TupletStudy; active:number[]; play:(i:number)=>void; showNames:boolean
}){
  const {es}=useBookTranslation()
  const {audio,reference,notes,rests,groups,beams,levels,meter}=study
  const figure=(dur:number)=>names[es?0:1][Math.log2(dur)]
  const value=notes[0].dur!
  const count=notes.length
  const quantity=countNames[count]?.[es?0:1]??String(count)
  const pattern=levels?.[1]?.map(group=>group.length).join(' + ')
  const alternate=groups.length>0 && count===6 && beams.length===1 && !levels
  const description = reference
    ? quantity+' '+figure(value).toLowerCase()+(es?'s en el tiempo de cuatro':'s in the time of four')
      +(pattern?' · '+pattern:'')
    : count===1 ? figure(value)
    : count===2 ? (es?'División binaria de la negra':'Duple division of a quarter note')
    : count===3 ? (es?'División ternaria de la negra · Tresillo':'Triple division of a quarter note · Triplet')
    : (groups.length===2 ? (es?'Doble tresillo · 3 + 3':'Double triplet · 3 + 3') : (es?'Seisillo · 2 + 2 + 2':'Sextuplet · 2 + 2 + 2'))
      + (alternate?(es?' · Otra escritura':' · Alternative notation'):'')
  const start=138, end=MANUAL_STAFF_WIDTH-28, gap=(end-start)/(count+rests.length+.3)
  const x=(i:number)=>start+(i+.25)*gap
  const y=audio.events[0].pitch==='G4'?100:88
  const beamCount=Math.max(0,Math.log2(value)-2)
  const beamY=y-42-Math.max(0,beamCount-2)*7
  // Center of the Bravura quarter-note stem relative to its centered head.
  const stem=(i:number)=>x(i)+7.416
  return <div className="min-w-0">
    <div className="mx-auto mb-1 flex flex-wrap items-center gap-x-2 text-left text-base text-[var(--notation-guide)]" style={{maxWidth:MANUAL_STAFF_WIDTH}}>
      {reference&&<><strong>{figure(reference)}</strong>
        <svg width="32" height="62" viewBox="0 0 32 62" aria-hidden="true">
          <RhythmGlyph x={reference<=4?16:10} y={reference===1?31:48} index={Math.log2(reference)} size={46} centerHead/>
        </svg>
        <strong className="text-xl">=</strong></>}
      <span>{description}</span>
      {reference&&study.formula&&<span>· {es?'Su cuarta parte es una ':'One quarter of this value is a '}{figure(value).toLowerCase()}.</span>}
    </div>
    <div data-staff-viewport tabIndex={0} role="region" aria-label={es?'Pentagrama':'Staff'}>
      <svg data-standard-staff style={staffSize(MANUAL_STAFF_WIDTH)} viewBox={`0 0 ${MANUAL_STAFF_WIDTH} 155`}
        role="group" aria-label={meter+' · '+description} fill="currentColor" color="var(--notation-ink)">
        {[64,76,88,100,112].map(top=><line key={top} x1="27" x2={end} y1={top} y2={top} stroke="currentColor" opacity=".6"/>)}
        <RhythmHeader left={27} top={64} meter={meter}/>
        {notes.map((note,i)=>{
          const event=audio.events[i], lit=active.includes(event.visualIndex)
          const label=es?(event.pitch==='G4'?'Sol4':'Si4'):event.pitch
          return <g key={i} role="button" tabIndex={0} aria-label={(es?'Escuchar ':'Play ')+label}
            onClick={()=>play(event.visualIndex)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(event.visualIndex)}}}
            className="cursor-pointer">
            <rect x={x(i)-21} y={beamY-1} width={42} height={y-beamY+20} fill="transparent"/>
            {beamCount>2&&<line x1={stem(i)} x2={stem(i)} y1={y-41} y2={beamY} stroke="currentColor" strokeWidth="1.44"/>}
            <g color={lit?'var(--notation-accent)':'currentColor'}>
              <RhythmGlyph index={2} x={x(i)} y={y} size={48} centerHead/>
              {lit&&showNames&&<text x={x(i)} y="143" textAnchor="middle" fill="currentColor" fontSize="15">{label}</text>}
            </g>
          </g>
        })}
        {Array.from({length:beamCount},(_,level)=><Fragment key={level}>
          {(levels?.[level]??beams).map(group=><rect key={group[0]} x={x(group[0])+6.696} y={beamY+level*7}
            width={x(group[group.length-1])-x(group[0])+1.44} height="4.5"/>)}
        </Fragment>)}
        {groups.map(indices=>{
          const arc=tupletArc(stem(indices[0]),stem(indices[indices.length-1]),beamY-9,12,10)
          return <g key={indices[0]}>
            <path d={arc.path} data-tuplet-arc="centered" stroke="currentColor" fill="none"/>
            <text x={arc.center} y={arc.top+5} textAnchor="middle" fontWeight="bold" fontSize="15">{indices.length}</text>
          </g>
        })}
        {rests.map((dur,i)=><RhythmGlyph key={i} index={Math.log2(dur)} rest x={x(count+i)-6} y={88} size={48}/>)}
        <path d={`M${end-7} 64v48`} stroke="currentColor" strokeWidth="1.4"/>
        <rect x={end-3} y={64} width="4" height="48"/>
      </svg>
    </div>
  </div>
}
