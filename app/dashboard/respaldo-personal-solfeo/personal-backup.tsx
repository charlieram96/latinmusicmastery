'use client'

import { useState } from 'react'
import { capture, exportFile, resetVerified, type Snapshot } from './archive'

export function PersonalBackup({userId, expires}:{userId:string;expires:number}) {
  const [snapshot,setSnapshot]=useState<Snapshot>()
  const [verified,setVerified]=useState('')
  const [status,setStatus]=useState('')
  const button='rounded-lg border border-primary px-4 py-2 font-semibold disabled:opacity-40'
  const check=()=>{
    if(Date.now()>=expires || window.top!==window.self) throw Error('No disponible')
  }
  function prepare() {
    setVerified('')
    setSnapshot(undefined)
    try {
      check()
      const data=capture(localStorage,userId,location.origin)
      setSnapshot(data)
      setStatus(data.entries.length ? 'Copia preparada en este navegador.' : 'Sin registros pendientes.')
    } catch {setStatus('No se pudo comprobar el historial.')}
  }
  function download(data:Snapshot) {
    const url=URL.createObjectURL(new Blob([exportFile(data)],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url
    a.download='Solfeo-Aplicado-progreso-'+(data.origin.startsWith('https')?'web':'local')+'-20261231.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  async function verify(checksum:string) {
    setVerified('')
    if(!snapshot || !/^[0-9a-f]{64}$/.test(checksum)) return
    try {
      check()
      const text=exportFile(snapshot)
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
      const expected=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
      if(expected!==checksum || text!==exportFile(capture(localStorage,userId,location.origin))) throw Error()
      setVerified(text)
      setStatus('Respaldo verificado. Coinciden todos los registros.')
    } catch {setStatus('La copia no coincide. Vuelve a comprobar los registros.')}
  }
  function execute(){
    setVerified('')
    try {
      check()
      resetVerified(localStorage,userId,location.origin,verified)
      setSnapshot(undefined)
      setStatus('Reinicio completado. Cero registros pendientes.')
    } catch {setStatus('Reinicio interrumpido. Comprueba el historial y conserva la copia.')}
  }
  return <main className="mx-auto grid max-w-xl gap-5 p-8">
    <h1 className="text-2xl font-bold">Solfeo Aplicado · Respaldo personal</h1>
    <p>Solo se reiniciará el historial de este curso en este navegador. La copia se comprueba aquí, sin enviarla al servidor.</p>
    <button className={button} onClick={prepare}>Comprobar mis registros</button>
    {snapshot && <p>{snapshot.origin} · {snapshot.entries.length} registros</p>}
    {snapshot && snapshot.entries.length>0 && <>
      <button className={button} onClick={()=>download(snapshot)}>Descargar mi respaldo</button>
      <label>Huella SHA-256 del respaldo descargado
        <input type="text" autoComplete="off" spellCheck={false} className="mt-3 block w-full rounded border bg-background p-2" onChange={e=>void verify(e.currentTarget.value.trim())}/>
      </label>
      <button className={button} disabled={!verified} onClick={execute}>Reiniciar solo mi progreso de Solfeo</button>
    </>}
    <p role="status">{status}</p>
    <a href="/dashboard/course/solfeo-aplicado" className="text-primary">Volver a la portada de Solfeo</a>
  </main>
}
