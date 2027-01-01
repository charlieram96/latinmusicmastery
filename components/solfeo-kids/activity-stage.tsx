'use client'

import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'
import {Box, Music2} from 'lucide-react'
import {useTranslation} from '@/components/language-provider'
import {AdventureThemeContext,adventureThemes,useAdventureTheme} from './adventure-theme'
import s from './activity-stage.module.css'

const land = {
  fence: ['La cerca musical', 'The musical fence'],
  tree: ['La casa del árbol', 'The treehouse'],
  piano: ['El piano de Corcheíta', 'Corcheíta’s piano'],
  river: ['La guitarra del río', 'The river guitar'],
  exam: ['El gran concierto', 'The grand concert'],
}
type Scene = keyof typeof land
const ocean:typeof land={
  fence:['El arrecife de las conchas','Seashell reef'],
  tree:['La ruta de las tortugas','The turtle trail'],
  piano:['El pulpo pianista','The piano octopus'],
  river:['El reto de las ballenas','The whale challenge'],
  exam:['La orquesta del océano','The ocean orchestra'],
}
const destinations={land,ocean}
const marineTheme=adventureThemes.find(theme=>theme.id==='ocean')
type Setting=keyof typeof destinations
const key = 'lmm:solfeo:illustrated-view'
const View = createContext<{setting:Setting; illustrated:boolean; toggle:()=>void} | null>(null)

export function activityScene(tab:number, dictation:boolean):Scene {
  if (dictation) return 'piano'
  return tab===1 ? 'tree' : tab===2 ? 'river' : 'fence'
}

// The reader's module numbers differ from the original import IDs.
export function IllustratedView({moduleNumber, children}:{moduleNumber?:number;children:ReactNode}) {
  const [illustrated,setIllustrated] = useState(true)
  const theme=useAdventureTheme()
  useEffect(()=>{
    const read=()=>{try {setIllustrated(localStorage.getItem(key)!=='standard')} catch {/* private browsing */}}
    read()
    window.addEventListener('storage',read)
    return ()=>window.removeEventListener('storage',read)
  },[])
  function toggle(){
    try {localStorage.setItem(key,illustrated?'standard':'3d')} catch {/* still works for this visit */}
    setIllustrated(!illustrated)
  }
  const setting=moduleNumber===3||moduleNumber===4?'ocean':
    moduleNumber&&[1,2,7,11].includes(moduleNumber)?'land':undefined
  return <View.Provider value={setting?{setting,illustrated,toggle}:null}>
    <AdventureThemeContext.Provider value={illustrated&&setting==='ocean'&&marineTheme?marineTheme:theme}>
      {children}
    </AdventureThemeContext.Provider>
  </View.Provider>
}

export function useIllustratedNotation(){return !!useContext(View)?.illustrated}

export function useActivityStage(scene:Scene, label?:string) {
  const view=useContext(View)
  const es=useTranslation().locale==='es'
  if(!view)return {props:{},banner:null}
  const {setting,illustrated,toggle}=view
  const backdrop=setting==='land'?'land':scene==='piano'||scene==='river'?'depths':'reef'
  const Icon=illustrated?Music2:Box
  const title=destinations[setting][scene][es?0:1]
  return {
    props:illustrated?{className:s.stage+' '+s[backdrop],'data-music-scene':scene}:{},
    banner:<div className={illustrated?s.hero:s.plain} data-music-scene-header={backdrop} data-narration-ignore="">
      {illustrated&&<>
        <span className={s.pilot} aria-hidden="true"/>
        <div className={s.sign}>
          <small>{label||(es?'Examen final':'Final exam')}</small>
          <strong>{title}</strong>
        </div>
        {setting!=='land'&&scene==='piano'&&<span className={s.octopus} aria-hidden="true"/>}
        {scene==='exam'&&<div className={s.ensemble} aria-hidden="true"><i/><i/><i/></div>}
      </>}
      <button type="button" className={s.switcher} onClick={toggle} data-music-scene-switch="">
        <Icon aria-hidden="true" size={18} strokeWidth={2.5}/>
        {illustrated?(es?'Vista estándar':'Standard view'):(es?'Vista 3D':'3D view')}
      </button>
    </div>,
  }
}
