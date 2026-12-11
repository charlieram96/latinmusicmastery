import {centerWholeNoteLedgers} from './ledger-alignment'
/** Normalize imported monochrome engraving without recoloring learning highlights. */
export function notationInk(svg: string): string {
 return centerWholeNoteLedgers(svg).replace(/(<text\b[^>]*>)([^<]*)(<\/text>)/g,(_match,open,text,close)=>{
  const degrees=text.replace(/(:\s*)i(?=\s*[·:–-])/g,'$1I')
  // Imported labels use engraving units; preserve their scale relative to the staff.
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
