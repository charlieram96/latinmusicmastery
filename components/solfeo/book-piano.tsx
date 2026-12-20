/** Solfeo cover artwork. The origin is the top centre of a key, with 50 units per white key. */
export function BookKeyGradients({id}:{id:string}) {
  return <>{['white','hot','black'].map((key,i)=><linearGradient key={key} id={id+key} x1="0" y1="0" x2="0" y2="1">
    <stop stopColor={['#fff','#ffd29a','#3b2f27'][i]}/><stop offset="1" stopColor={['#efe6da','#f59331','#120e0b'][i]}/>
  </linearGradient>)}</>
}

export function BookWhiteKey({id,orange,name}:{id:string;orange:boolean;name:string}) {
  return <>
    <path d="M-24 0H24V124Q24 132 16 132H-16Q-24 132 -24 124Z" fill={'url(#'+id+(orange?'hot':'white')+')'} stroke="#4a301648"/>
    {name&&<text y="115" fontSize={name.length>3?13:14.5} fontWeight="800" fontFamily="var(--course-head, inherit)" fill="#392820" textAnchor="middle">{name}</text>}
  </>
}

export function BookBlackKey({id}:{id:string}) {
  return <path d="M-14 0H14V77Q14 82 9 82H-9Q-14 82 -14 77Z" fill={'url(#'+id+'black)'}/>
}
