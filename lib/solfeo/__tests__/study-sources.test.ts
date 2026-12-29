import {readdirSync,readFileSync} from 'node:fs'
import {it,expect} from 'vitest'
import explanation from '../beaming-explanation.json'
import search from '../course-search-index.json'
import {bookText} from '../book-translation'

const citation=/Kent State|University of Vermont|The Open University|OnMusic Dictionary|<small>Referenc|<(?:link|a) href="https?:|\s\[\d+\]$/i

it('keeps research citations out of teaching copy in both languages and editions',()=>{
 const found:string[]=[]
 for(const dir of ['solfeo-course/book-audit','solfeo-infantil-course/books']){
  const base='local-artifacts/'+dir
  for(const file of readdirSync(base).filter(n=>/^local-solfeo-(kids-)?m\d+-c\d+\.json$/.test(n))){
   // Standalone reference appendices are not lessons.
   if(/m12-c3[01]\.json$/.test(file))continue
   const book=JSON.parse(readFileSync(base+'/'+file,'utf8'))
   for(const page of [...book.pages??[],...book.practice??[]]){
    for(const block of page.blocks??[]){
     if(block.text && [block.text,bookText(block.text,'en')].some(t=>citation.test(t)))found.push(file+' '+page.title)
    }
   }
   for(const q of book.questions??[]){
    if([q.question_es,q.question_en,q.explanation_es,q.explanation_en,...(q.choices??[]).flatMap((o:{es:string;en:string})=>[o.es,o.en])].some(t=>t&&citation.test(t)))found.push(file+' quiz')
   }
  }
 }
 expect(found).toEqual([])
})

it('uses the same rule for grouping in the chart, the lesson and search',()=>{
 const page=search['local-solfeo-kids-m04-c12'][0]
 for(const item of explanation){
  for(const lang of ['es','en'] as const){
   expect(page[lang]).toContain(item[lang])
   expect(item[lang]).not.toMatch(citation)
  }
  expect(bookText(item.es,'en')).toBe(item.en)
 }
 expect(explanation[2].es).toContain('tiempos <b>2 y 3</b>')
})
