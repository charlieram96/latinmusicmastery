type LessonPage = {
 title:string
 kind:'cover'|'history'|'octave'|'manual'|'conclusion'
 contentIndex?:number
}

/** Keep the jump menu and the rendered page tied to the same authored content. */
export function lessonPageOrder(titles:string[],module:number,lesson:number,es:boolean,writingIndex=titles.length>1?titles.length-1:-1){
 const pages:LessonPage[]=[{kind:'cover',title:es?'Presentación':'Introduction'}]
 const content:LessonPage[]=titles.map((title,contentIndex)=>({kind:'manual',title,contentIndex}))
 if(module===1&&lesson===2)pages.push({kind:'history',title:es?'Historia del pentagrama':'History of the staff'})
 if(module===1&&lesson===3){
  pages.push({kind:'history',title:es?'Historia de las claves':'History of clefs'})
  // The manual appends the tracing demonstration after the note positions.
  if(content[writingIndex])pages.push(...content.splice(writingIndex,1))
  pages.push({kind:'octave',title:es?'El nombre y la altura de las notas musicales':'Note names and pitch'})
 }
 if(module===1&&lesson===5)pages.push(
  {kind:'history',title:es?'Origen de las figuras musicales':'Origins of note values'},
  {kind:'history',title:es?'Evolución de la escritura rítmica':'Evolution of rhythmic notation'},
 )
 pages.push(...content,{kind:'conclusion',title:es?'Cierre de la lección':'Lesson conclusion'})
 return pages
}

export function lessonPageTitles(titles:string[],module:number,lesson:number,es:boolean){
 return lessonPageOrder(titles,module,lesson,es).map(page=>page.title)
}
