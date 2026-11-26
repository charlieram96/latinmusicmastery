/** Mirrors the extra introductory pages rendered by the shared lesson frame. */
export function lessonPageTitles(titles:string[],module:number,lesson:number,es:boolean){
 const introductory:string[]=[]
 if(module===1&&lesson===2)introductory.push(es?'Historia del pentagrama':'History of the staff')
 if(module===1&&lesson===3)introductory.push(es?'Historia de las claves':'History of clefs',es?'Octavas y referencias del piano':'Octaves and piano references')
 if(module===1&&lesson===5)introductory.push(es?'Origen de las figuras musicales':'Origins of note values',es?'Evolución de la escritura rítmica':'Evolution of rhythmic notation')
 return [es?'Presentación':'Introduction',...introductory,...titles,es?'Cierre de la lección':'Lesson conclusion']
}
