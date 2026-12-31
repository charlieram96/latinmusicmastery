import { SOLFEO_ID } from '@/lib/solfeo/hybrid'

type Entry = [string, string]
export function capture(storage: Storage, userId: string, origin: string) {
  const entries: Entry[] = []
  const prefix = 'lmm:learning:v1:' + userId + ':' + SOLFEO_ID + '/'
  if (origin === 'http://localhost:3000') {
    const key = 'lmm:solfeo:last-visited-class'
    const bookmark = storage.getItem(key)
    // The development bookmark predates per-account records. Only accept the open lesson.
    if (bookmark && bookmark !== 'local-solfeo-kids-m05-c29') throw Error('El marcador local ha cambiado.')
    if (bookmark) entries.push([key, bookmark])
  } else if (origin === 'https://latinmusicmastery.com') {
    for (let i=0; i<storage.length; i++) {
      const key=storage.key(i)
      if (!key?.startsWith(prefix)) continue
      const raw=storage.getItem(key)
      if (!raw) throw Error('Registro vacío.')
      const row=JSON.parse(raw)
      if (row.course !== SOLFEO_ID || prefix+row.lesson !== key || typeof row.lesson !== 'string' ||
          !row.lesson.startsWith('local-solfeo-') || !Array.isArray(row.completed)) throw Error('Revisar el registro.')
      entries.push([key,raw])
    }
  } else throw Error('Origen no autorizado.')
  entries.sort(([a],[b])=>a.localeCompare(b))
  return { format: 'LMM Solfeo 1', origin, userId, course: SOLFEO_ID, entries }
}
export type Snapshot = ReturnType<typeof capture>
export function exportFile(s: Snapshot) {
  return JSON.stringify(s, null, 2)
}
export function resetVerified(storage: Storage, userId: string, origin: string, verified: string) {
  const snapshot=capture(storage,userId,origin)
  if (!snapshot.entries.length || verified !== exportFile(snapshot)) throw Error('El historial cambió. Descarga otra copia.')
  const removed: Entry[]=[]
  try {
    for (const [key,value] of snapshot.entries) {
      if (storage.getItem(key)!==value) throw Error('Datos modificados.')
      storage.removeItem(key)
      removed.push([key,value])
    }
    if (capture(storage,userId,origin).entries.length) throw Error('Quedan registros.')
  } catch (error) {
    for (const [key,value] of removed) if(storage.getItem(key)===null) storage.setItem(key,value)
    throw error
  }
}
