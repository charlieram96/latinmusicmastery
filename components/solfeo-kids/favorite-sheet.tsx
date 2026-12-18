'use client'

import {useEffect,useRef,useState} from 'react'
import {useTranslation} from '@/components/language-provider'
import type {Favorite} from '@/lib/solfeo-kids/favorites'
import {dictationLabel} from '@/lib/solfeo/pitch-dictation'
import {staffDisplayWidth} from '@/lib/solfeo/staff-display'
import surface from '@/components/solfeo/notation-surface.module.css'
import styles from './favorite.module.css'

type Engraver=typeof import('vexflow')
const signatures=['Db','Ab','Eb','Bb','F','C','G','D','A','E']
function engrave(v:Engraver,holder:HTMLDivElement,song:Favorite,es:boolean) {
  const rhythm=song.tonality==='Recitado rítmico'
  const width=Math.max(230,Math.floor(holder.clientWidth/1.2)-6)
  const header=64+Math.abs(song.key)*12
  let index=0
  const measures=song.bars.map((bar,i)=>{
    const tokens=bar.split(' ')
    const size=38+tokens.length*24+tokens.filter(n=>/[b#]/.test(n)).length*12
    return {tokens,size,number:i+1}
  })
  const page=document.createDocumentFragment()
  while(measures.length){
    const row=[measures.shift()!]
    let occupied=header+row[0].size
    while(measures.length && row.length<4 && occupied+measures[0].size<=width){
      occupied+=measures[0].size
      row.push(measures.shift()!)
    }
    const box=document.createElement('div')
    const w=Math.max(width,occupied)
    const renderer=new v.Renderer(box,v.Renderer.Backends.SVG)
    const height=row.some(part=>part.tokens.some(n=>/3\//.test(n)))?154:134
    renderer.resize(w+6,height)
    const ctx=renderer.getContext()
    ctx.setFillStyle('currentColor').setStrokeStyle('currentColor')
    let x=3
    for(const [column,part] of row.entries()){
      const length=part.size+(column===0?header:0)+(w-occupied)/row.length
      const stave=new v.Stave(x,2,length)
      if(rhythm)stave.setConfigForLines([false,false,true,false,false].map(visible=>({visible})))
      if(!column && !rhythm)stave.addClef('treble').addKeySignature(signatures[song.key+5])
      if(part.number===1)stave.addTimeSignature(song.meter.join('/'))
      if(part.number===song.bars.length)stave.setEndBarType(v.BarlineType.END)
      stave.setContext(ctx).draw()
      const state=new Map<string,string>()
      const notes=part.tokens.map(token=>{
        const [pitch,duration]=token.split('/')
        const rest=pitch==='R',value=parseInt(duration)
        const note=new v.StaveNote({keys:[rest?(value===1?'d/5':'b/4'):pitch[0].toLowerCase()+'/'+pitch.slice(-1)],
          duration:String(value)+(duration.endsWith('.')?'d':'')+(rest?'r':''),autoStem:true})
        if(duration.endsWith('.'))v.Dot.buildAndAttach([note],{all:true})
        if(!rest){
          const name=pitch[0],address=name+pitch.slice(-1),symbol=pitch.slice(1,-1)
          const signature=song.key>0&&'FCGDAEB'.slice(0,song.key).includes(name)?'#':
            song.key<0&&'BEADGCF'.slice(0,-song.key).includes(name)?'b':''
          if((state.get(address)??signature)!==symbol)note.addModifier(new v.Accidental(symbol||'n'),0)
          state.set(address,symbol)
        }
        return note
      })
      const voice=new v.Voice({numBeats:song.meter[0],beatValue:song.meter[1]}).setStrict(false).addTickables(notes)
      const beams=v.Beam.generateBeams(notes,{groups:[new v.Fraction(song.meter[1]===8?3:1,song.meter[1])]})
      new v.Formatter().joinVoices([voice]).formatToStave([voice],stave)
      voice.draw(ctx,stave)
      beams.forEach(beam=>beam.setContext(ctx).draw())
      const svg=box.querySelector('svg')!
      for(const [i,note] of notes.entries()){
        const group=svg.querySelector<SVGGElement>('[id="vf-'+note.getAttribute('id')+'"]')!
        const target=document.createElementNS('http://www.w3.org/2000/svg','rect')
        target.setAttribute('x',String(note.getAbsoluteX()-7))
        target.setAttribute('y',String(note.getYs()[0]-16))
        target.setAttribute('width','26')
        target.setAttribute('height','32')
        target.setAttribute('fill','transparent')
        target.setAttribute('stroke','none')
        target.setAttribute('pointer-events','all')
        group.append(target)
        group.dataset.favoriteNote=String(index++)
        group.dataset.measure=String(part.number)
        group.setAttribute('role','button')
        group.setAttribute('tabindex','0')
        const label=rhythm?(es?'Ritmo':'Rhythm'):dictationLabel([part.tokens[i]],es)
        group.setAttribute('aria-label',(es?'Compás ':'Measure ')+part.number+' · '+(i+1)+' · '+label)
      }
      x+=length
    }
    const svg=box.querySelector('svg')!
    svg.setAttribute('viewBox','0 0 '+(w+6)+' '+height)
    // The renderer sets fixed inline sizes and a black default for stems.
    svg.style.width='100%'
    svg.style.height='auto'
    svg.setAttribute('fill','currentColor')
    svg.setAttribute('stroke','currentColor')
    for(const attr of ['stroke','fill']){
      for(const node of svg.querySelectorAll('['+attr+'="black"],['+attr+'="#000000"],['+attr+'="#000"]'))node.setAttribute(attr,'currentColor')
    }
    svg.style.minWidth=staffDisplayWidth(w+6,10)+'px'
    page.append(box)
  }
  holder.replaceChildren(page)
}

export function FavoriteSheet({song,active,selected,pick}:{song:Favorite;active:number|null;selected:number|null;pick:(index:number)=>void}){
  const holder=useRef<HTMLDivElement>(null)
  const es=useTranslation().locale==='es'
  const [failed,setFailed]=useState(false)
  const [revision,setRevision]=useState(0)
  useEffect(()=>{
    const el=holder.current!
    let disposed=false,observer:ResizeObserver|undefined
    void Promise.all([import('vexflow'),document.fonts.load('36px Bravura')]).then(([vf])=>{
      if(disposed)return
      let width=-1
      function draw(){
        if(width===el.clientWidth||!el.clientWidth)return
        width=el.clientWidth
        try{engrave(vf,el,song,es);setRevision(n=>n+1);setFailed(false)}
        catch(err){console.error(err);setFailed(true)}
      }
      observer=new ResizeObserver(draw)
      observer.observe(el)
      draw()
    }).catch(()=>{if(!disposed)setFailed(true)})
    return ()=>{disposed=true;observer?.disconnect()}
  },[song,es])
  useEffect(()=>{
    const el=holder.current!
    for(const group of el.querySelectorAll('[data-highlight]'))group.removeAttribute('data-highlight')
    if(selected!==null)el.querySelector('[data-favorite-note="'+selected+'"]')?.setAttribute('data-highlight','selected')
    if(active!==null)el.querySelector('[data-favorite-note="'+active+'"]')?.setAttribute('data-highlight','playing')
  },[selected,active,revision])
  function tap(target:EventTarget){
    const id=(target as Element).closest<SVGGElement>('[data-favorite-note]')?.dataset.favoriteNote
    if(id!==undefined)pick(Number(id))
  }
  return <div className={surface.surface+' '+styles.paper}>
    <div data-favorite-sheet ref={holder} onClick={e=>tap(e.target)} onKeyDown={e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)tap(e.target)}
    }}/>
    {failed&&<p role="alert">{es?'No se pudo dibujar la partitura.':'The score could not be drawn.'}</p>}
  </div>
}
