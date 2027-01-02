import {useId} from 'react'

/** Reused on the course chests and on links to the illustrated books. */
export function KnowledgeChestIcon(){
 const id=useId()
 return <svg viewBox="0 0 72 64" width="56" height="50" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={id+'wood'} x2="0" y2="1">
    <stop stopColor="#ffc263"/><stop offset=".26" stopColor="#ba5220"/><stop offset=".53" stopColor="#632211"/>
    <stop offset=".65" stopColor="#b64719"/><stop offset="1" stopColor="#67240e"/>
   </linearGradient>
   <linearGradient id={id+'gold'} x2=".18" y2="1">
    <stop stopColor="#fffad0"/><stop offset=".3" stopColor="#ffdc58"/><stop offset=".53" stopColor="#ec9014"/>
    <stop offset=".68" stopColor="#ffdc5a"/><stop offset="1" stopColor="#ce670d"/>
   </linearGradient>
  </defs>
  <ellipse cx="36" cy="57" rx="32" ry="5" fill="#371329" opacity=".26"/>
  <g stroke="#6a3216" strokeWidth="2.4" strokeLinejoin="round">
   <path d="M5 32V23C5 0 67 0 67 23V32L65 53Q64 57 60 57H12Q8 57 7 53Z" fill={`url(#${id}wood)`}/>
   <path d="M6 22H66M7 45H65" stroke="#763215" strokeWidth="1.6"/>
   <g fill={`url(#${id}gold)`} strokeWidth="1.2">
    <path d="M11 56V22Q11 12 19 9L26 7Q19 12 19 22V56ZM53 56V22Q53 12 46 7L53 9Q61 12 61 22V56Z"/>
    <rect x="4" y="28" width="64" height="7" rx="2"/>
    <rect x="7" y="51" width="58" height="6" rx="2"/>
    <rect x="26" y="24" width="20" height="21" rx="6"/>
   </g>
   <path d="M34 34a3.6 3.6 0 1 1 4 0l1.3 6h-6.6Z" stroke="none" fill="#492036"/>
   <path d="M12 16Q31 1 57 14M29 27H41M6 30H23M49 30H65" fill="none" stroke="#fffbc3" strokeWidth="2" strokeLinecap="round"/>
  </g>
  <path d="M15 3L17 11L25 13L17 15L15 23L13 15L5 13L13 11Z" fill="white"/>
 </svg>
}
