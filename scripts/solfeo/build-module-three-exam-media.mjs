// Language-neutral, individually scoped exam models. Whole notes in 4/4.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const dir='public/local-course-assets/solfeo/examen-modulo-3';mkdirSync(dir,{recursive:true})
const clef=readFileSync('components/solfeo/treble-clef-path.ts','utf8').match(/TREBLE_CLEF_PATH='([^']+)'/)[1]
const line=(x,y,x2,y2,w=1)=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`
const text=(x,y,t,size=30)=>`<text x="${x}" y="${y}" fill="#232323" stroke="none" font-family="serif" font-size="${size}" text-anchor="middle">${t}</text>`
function staff(){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 240" fill="none" stroke="#232323">'+[60,80,100,120,140].map(y=>line(25,y,625,y)).join('')+`<path d="${clef}" transform="translate(-125 -40) scale(.666667)" stroke-width="4"/>`}
function meter(x){return text(x,96,'4',42)+text(x,136,'4',42)}
function end(){return line(618,60,618,140)+line(625,60,625,140,3)+'</svg>'}
function note(x,y){return (y>=160?line(x-21,160,x+21,160):'')+`<ellipse cx="${x}" cy="${y}" rx="13" ry="8" stroke-width="3"/>`}
writeFileSync(`${dir}/sharps.svg`,staff()+text(110,70,'♯',36)+text(140,100,'♯',36)+meter(180)+note(400,120)+end())
writeFileSync(`${dir}/flats.svg`,staff()+text(110,110,'♭',36)+text(140,80,'♭',36)+text(170,120,'♭',36)+meter(210)+note(420,110)+end())
writeFileSync(`${dir}/natural.svg`,staff()+text(110,110,'♭',36)+meter(155)+text(220,110,'♮',36)+note(250,100)+line(365,60,365,140)+note(485,100)+end())
// Separate voice labels point to the single shared whole-note head, not a fake second height.
writeFileSync(`${dir}/unison.svg`,staff()+meter(110)+note(370,160)+text(280,210,'1',22)+text(460,210,'2',22)+line(290,195,350,166)+line(450,195,390,166)+text(370,48,'Do4 / C4',23)+end())
