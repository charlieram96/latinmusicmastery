import {it,expect,vi,afterAll} from 'vitest'
import {mkdtemp,mkdir,rm,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {moduleOneActivities} from '@/lib/solfeo/module-one-admin'
vi.mock('../local-solfeo-draft',()=>({usesLocalSolfeo:async()=>true,readLocalSolfeo:async()=>({sections:[]}),localItem:()=>({})}))
let root=''
afterAll(async()=>{vi.restoreAllMocks();if(root)await rm(root,{recursive:true,force:true})})
it('persists edited, reordered, added and removed templates without changing another class',async()=>{
 root=await mkdtemp(path.join(tmpdir(),'solfeo-admin-'));await mkdir(path.join(root,'local-artifacts/solfeo-course'),{recursive:true});vi.spyOn(process,'cwd').mockReturnValue(root)
 const {localActivities,saveLocalActivities}=await import('../local-solfeo-activities')
 const one='local-solfeo-m01-c01-exercise',two='local-solfeo-m01-c02-exercise'
 expect(await localActivities(one)).toHaveLength(4)
 const a=moduleOneActivities(1).reverse();a[0].instruction_es='Texto de autor';a[0].notes=['C4','F4'];a.push({...a[0],id:'new-trace',template:'trace',routine:3,notes:undefined});a.splice(1,1)
 await Promise.all([saveLocalActivities(one,a),saveLocalActivities(two,moduleOneActivities(2))])
 expect(await localActivities(one)).toEqual(a);expect(await localActivities(two)).toHaveLength(1)
 expect(JSON.parse(await readFile(path.join(root,'local-artifacts/solfeo-course/activities.json'),'utf8'))[one][0].instruction_es).toBe('Texto de autor')
 await expect(saveLocalActivities(one,[{...a[0],routine:99}])).rejects.toThrow()
 expect(await localActivities(one)).toEqual(a)
 await expect(localActivities('local-solfeo-m02-c01-exercise')).rejects.toThrow()
})
