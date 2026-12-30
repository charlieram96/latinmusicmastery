import {centerWholeNoteLedgers} from './ledger-alignment'
import {centerTupletArcs} from './tuplet-arcs'
// Semantic text roles for the lesson drawings. Never style music symbols,
// time signatures, dynamic markings or Roman numerals as explanatory prose.
function modelTextRole(tag: string, text: string) {
 // Beat counts are explicitly marked by the rhythm engraver. Leave meter digits alone.
 if (tag.includes('data-beat-count=')) return 'label'
 const size = Number(tag.match(/font-size="([\d.]+)"/)?.[1])
 if (!size || !/[a-záéíóúñ]{2}/i.test(text) || /^(?:[IVX]+|(?:Do|Re|Mi|Fa|Sol|La|Si|[A-G])[♮♯♭𝄪𝄫#b]*\d*|p{1,3}|f{1,3}|m[pf]|sfz?)$/u.test(text.trim())) return
 // The rhythm diagrams use a second green for both row headings and short
 // centered annotations. Only the headings share the manual's body size.
 if (/fill="#65bca5"/i.test(tag) && size >= 8.5 && !tag.includes('text-anchor="middle"')) return 'body'
 if (/fill="#(?:f58215|df670b|f28c18|e77b13|65bca5)"/i.test(tag)) {
  if (size >= 12) return text.includes('=') ? 'summary' : 'title'
  return 'label'
 }
 if (/fill="#265b4d"/i.test(tag) && size >= 8.5 && tag.includes('font-weight="700"')) return 'body'
 if (/fill="#(?:252723|686d67)"/i.test(tag) && size <= 10 && !tag.includes('font-weight="700"') && text.includes(' ')) return 'caption'
}

/** Normalize imported monochrome engraving without recoloring learning highlights. */
export function notationInk(svg: string): string {
 return centerWholeNoteLedgers(centerTupletArcs(svg)).replace(/(<text\b[^>]*>)([^<]*)(<\/text>)/g,(_match,open,text,close)=>{
  const degrees=text.replace(/(:\s*)i(?=\s*[·:–-])/g,'$1I')
  const role=modelTextRole(open,text)
  if(role==='body')open=open.replace('#65bca5','#265b4d')
  if(role)open=open.replace('<text ', '<text data-model-text="'+role+'" ')
  // Keep the engraving fallback for symbols and non-model consumers.
  if (/fill="#(?:f58215|df670b|f28c18)"/i.test(open)) {
   open=open.replace(/fill="#[^"]+"/,'fill="var(--notation-annotation)"')
    .replace(/font-size="([\d.]+)"/,(_attr:string,size:string)=>`font-size="${Number(size)*1.2}"`)
   if(!open.includes('font-weight='))open=open.replace('<text ','<text font-weight="600" ')
  }
  return open+degrees.replace(/\b(I|II|III|IV|V|VI|VII|VIII)\b/g,'<tspan font-family="Georgia, Times New Roman, serif">$1</tspan>')+close
 }).replaceAll('#252723','var(--notation-ink, currentColor)')
  .replace(/stroke="#(?:f58215|df670b|f28c18)"/gi,'stroke="var(--notation-annotation)"')
  .replaceAll('#686d67','var(--notation-staff, currentColor)')
  .replaceAll('#265b4d','var(--manual-green, currentColor)')
  .replaceAll('#d7ddd5','var(--manual-line, currentColor)')
}
