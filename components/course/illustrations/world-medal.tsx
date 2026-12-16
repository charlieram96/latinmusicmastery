import type { SVGProps } from 'react'

import { worldSubject } from '@/components/learning-mode/subjects'

type Props = SVGProps<SVGSVGElement>

export function WorldMedal({ course, title, number, ...props }: Props & { course: 'solfeo' | 'son' | 'percussion'; title: string; number: number }) {
  const world = course === 'solfeo' ? worldSubject(title)?.[1] ?? 'journey' : course === 'son' ? 'son' + number : 'drum'
  switch (world) {
    case 'garden':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E3F4FF" stroke="#7FB4D9" strokeWidth="3"/>
        <path d="M32 50 V30" stroke="#5E9A3B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M32 42 Q22 40 21 31 Q30 33 32 42 Z" fill="#BCE79C" stroke="#5E9A3B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <g fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="15" r="5.5"/>
        <circle cx="40" cy="21" r="5.5"/>
        <circle cx="37" cy="30" r="5.5"/>
        <circle cx="27" cy="30" r="5.5"/>
        <circle cx="24" cy="21" r="5.5"/>
        </g>
        <circle cx="32" cy="23" r="5" fill="#FFD95E" stroke="#E0A21A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'train':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFF0D9" stroke="#E0A860" strokeWidth="3"/>
        <path d="M14 26 H40 V42 H14 Z" fill="#FF9C8A" stroke="#B94A36" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M40 32 H50 V42 H40 Z" fill="#FFCF8F" stroke="#B94A36" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M19 26 V18 H27 V26" fill="#FFCF8F" stroke="#B94A36" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="30" y="30" width="6" height="6" rx="1" fill="#FFF6E8" stroke="#B94A36" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="22" cy="45" r="5" fill="#fff" stroke="#283852" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="38" cy="45" r="5" fill="#fff" stroke="#283852" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M24 13 q3 -4 7 -2" stroke="#9AA6C4" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'mountain':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E9E4FB" stroke="#9C86D6" strokeWidth="3"/>
        <path d="M8 48 L26 18 L38 38 L44 29 L56 48 Z" fill="#C8B2EC" stroke="#7251B1" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20.5 27 L26 18 L31.5 27 L28 30 L26 27 L23.5 30 Z" fill="#fff" stroke="#7251B1" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'stairs':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E4F6E0" stroke="#7DB86A" strokeWidth="3"/>
        <path d="M12 48 V40 H22 V32 H32 V24 H42 V16 H52 V48 Z" fill="#BCE79C" stroke="#5E9A3B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="17" cy="33" r="3.6" fill="#F98A0C"/>
        <path d="M20.3 33 V22" stroke="#F98A0C" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'workshop':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFF6CC" stroke="#D6B23A" strokeWidth="3"/>
        <path d="M17 28 L20 46 Q32 51 44 46 L47 28 Z" fill="#FFE887" stroke="#B8982A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <ellipse cx="32" cy="28" rx="15" ry="5" fill="#FFF6E8" stroke="#B8982A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M22 12 L30 25 M42 12 L34 25" stroke="#99662B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'journey':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E0F6F3" stroke="#57B5AB" strokeWidth="3"/>
        <path d="M10 44 C20 44 18 28 30 28 S40 18 54 18" stroke="#2F8F86" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 7"/>
        <circle cx="14" cy="44" r="5" fill="#8CDDD5" stroke="#2F8F86" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M48 24 V10 L57 13.5 L48 17" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'lab':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFE9EE" stroke="#E08798" strokeWidth="3"/>
        <path d="M27 12 H37 M29 12 V26 L18 46 a3 3 0 0 0 3 4 H43 a3 3 0 0 0 3 -4 L35 26 V12" fill="#fff" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M23.5 38 H40.5 L45 46 a2 2 0 0 1 -2 3 H21 a2 2 0 0 1 -2 -3 Z" fill="#FFA3B0"/>
        <circle cx="30" cy="43" r="2" fill="#fff"/>
        <circle cx="36" cy="40" r="1.5" fill="#fff"/>
      </svg>
    case 'forest':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E4F6E0" stroke="#7DB86A" strokeWidth="3"/>
        <path d="M24 50 V40 M42 50 V43" stroke="#99662B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M24 12 L36 40 H12 Z" fill="#BCE79C" stroke="#5E9A3B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M42 24 L52 44 H32 Z" fill="#8CDDD5" stroke="#2F8F86" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'trail':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFF0D9" stroke="#E0A860" strokeWidth="3"/>
        <path d="M32 52 V14" stroke="#99662B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M32 16 H48 L53 21.5 L48 27 H32 Z" fill="#FFCF8F" stroke="#C98432" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M32 30 H17 L12 35.5 L17 41 H32 Z" fill="#A9CDF8" stroke="#4377B8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'castle':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E9E4FB" stroke="#9C86D6" strokeWidth="3"/>
        <path d="M14 50 V26 H18 V22 H23 V26 H28 V22 H36 V26 H41 V22 H46 V26 H50 V50 Z" fill="#C8B2EC" stroke="#7251B1" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M27 50 V41 a5 5 0 0 1 10 0 V50" fill="#fff" stroke="#7251B1" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M32 22 V10 L40 13 L32 16" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'stage':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFE9EE" stroke="#E08798" strokeWidth="3"/>
        <path d="M10 16 H54 V22 H10 Z" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 22 Q22 30 14 50 H12 Z M52 22 Q42 30 50 50 H52 Z" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M27 46 a3.4 3.4 0 1 1 0 -.1 M30 45 V30 L40 28 V42 M43 42 a3.4 3.4 0 1 1 0 -.1" stroke="#283852" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'ear':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E0F6F3" stroke="#57B5AB" strokeWidth="3"/>
        <circle cx="28" cy="28" r="13" fill="#fff" stroke="#2F8F86" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M38 38 L50 50" stroke="#2F8F86" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5"/>
        <path d="M24 31 a3 3 0 1 1 0 -.1 M27 30 V21 L33 23" stroke="#283852" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'son1':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E3F4FF" stroke="#7FB4D9" strokeWidth="3"/>
        <rect x="13" y="17" width="30" height="21" rx="3.500" fill="#fff" stroke="#4377B8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M25 22.500 L33.500 27.500 L25 32.500 Z" fill="#F98A0C" stroke="#C2620A" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
        <path d="M28 38 V45 M21 46 H35" stroke="#4377B8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M50 47 V33 L44 25" stroke="#99662B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M39 21 L48 23.500 L45.500 30 L36.500 27 Z" fill="#FFD95E" stroke="#E0A21A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'son2':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFF0D9" stroke="#E0A860" strokeWidth="3"/>
        <path d="M12 30 L14.5 45 Q25 49 35.5 45 L38 30 Z" fill="#F5B94A" stroke="#9A6420" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <ellipse cx="25" cy="30" rx="13" ry="4.2" fill="#FFF5D7" stroke="#9A6420" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M42 49 L45.500 22 H52.500 L56 49 Z" fill="#C8B2EC" stroke="#7251B1" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M49 44 L53 28" stroke="#283852" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="52" cy="32" r="2.600" fill="#283852"/>
      </svg>
    case 'son3':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E4F6E0" stroke="#7DB86A" strokeWidth="3"/>
        <path d="M12 49 V31 H32 V49 Z" fill="#FFCF8F" stroke="#C98432" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9.500 31 L22 20 L34.500 31 Z" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M19 49 V41 a3 3 0 0 1 6 0 V49" fill="#fff" stroke="#C98432" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M47 51 Q45 39 48 29" stroke="#99662B" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4"/>
        <path d="M48 29 Q39 23 34 28 M48 29 Q43 18 36 18 M48 29 Q53 18 59 20 M48 29 Q56 25 59 31" stroke="#5E9A3B" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.2"/>
      </svg>
    case 'son4':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#E9E4FB" stroke="#9C86D6" strokeWidth="3"/>
        <path d="M10 50 V31 a9 9 0 0 1 18 0 V50 Z M30 50 V31 a9 9 0 0 1 18 0 V50 Z" fill="#C8B2EC" stroke="#7251B1" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M15 50 V33 a4 4 0 0 1 8 0 V50 Z M35 50 V33 a4 4 0 0 1 8 0 V50 Z" fill="#fff" stroke="#7251B1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
        <path d="M51.500 22 a3 3 0 1 1 0 -.100 M54.500 21 V11 L59 13" stroke="#283852" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    case 'son5':
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFE9EE" stroke="#E08798" strokeWidth="3"/>
        <path d="M10 15 H54 V21 H10 Z" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 21 Q21 29 14 51 H12 Z M52 21 Q43 29 50 51 H52 Z" fill="#FFA3B0" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20.82 34 L22.97 46.9 Q32 50.34 41.03 46.9 L43.18 34 Z" fill="#F5B94A" stroke="#9A6420" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <ellipse cx="32" cy="34" rx="11.18" ry="3.612" fill="#FFF5D7" stroke="#9A6420" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20 52 H44" stroke="#C9566A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    default:
      return <svg {...props} viewBox="0 0 64 64" fill="none" aria-hidden={props["aria-label"] ? undefined : true}>
        <circle cx="32" cy="32" r="29" fill="#FFF0D9" stroke="#E0A860" strokeWidth="3"/>
        <path d="M17.7 29 L20.45 45.5 Q32 49.900000000000006 43.55 45.5 L46.3 29 Z" fill="#F5B94A" stroke="#9A6420" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <ellipse cx="32" cy="29" rx="14.3" ry="4.620000000000001" fill="#FFF5D7" stroke="#9A6420" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M19 13 L28 25 M45 13 L36 25" stroke="#99662B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
  }
}
