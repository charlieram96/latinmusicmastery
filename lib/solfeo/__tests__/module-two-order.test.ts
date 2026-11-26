import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'))
it('keeps displayed numbering, sidebar order and book navigation aligned in both worlds',()=>{
 for(const [folder,books] of [['solfeo-course','book-audit'],['solfeo-infantil-course','books']]){
  const base='local-artifacts/'+folder+'/',classes=read(base+'structure.json').sections[1].classes
  expect(classes.map((c:{id:string})=>c.id.slice(-2))).toEqual(['01','02','03','06','04','05','07','09','10'])
  classes.forEach((c:{id:string;title_es:string;order_index:number},i:number)=>{
   expect(c.order_index).toBe(i)
   const book=read(base+books+'/'+c.id+'.json');expect(book.displayNumber).toBe(i+1)
   if(!book.exam){expect(c.title_es).toMatch(new RegExp('^2\\.'+(i+1)+' ·'));expect(book.title).toBe(c.title_es)}
   if(classes[i+1])expect(book.nextHref).toContain(classes[i+1].id)
  })
 }
})
