'use client'
import {ChevronDown,Check} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem} from '@/components/ui/dropdown-menu'
export function LessonPageMenu({page,titles,onSelect,es}:{page:number;titles:string[];onSelect:(page:number)=>void;es:boolean}){
 return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="gap-1 px-2 text-sm tabular-nums" aria-label={`${es?'Página':'Page'} ${page+1} / ${titles.length} · ${es?'Elegir página':'Choose page'}`}><span role="status"><span className="cf-page-prefix">{es?'Página':'Page'} </span>{page+1} / {titles.length}</span><ChevronDown size={14} aria-hidden="true"/></Button></DropdownMenuTrigger>
 <DropdownMenuContent side="top" align="center" collisionPadding={12} className="w-80 max-w-[calc(100vw-24px)] max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))]" aria-label={es?'Ir a una página':'Go to a page'}>
 {titles.map((title,index)=><DropdownMenuItem key={index} onSelect={()=>onSelect(index)} aria-current={page===index?'page':undefined} className={page===index?'bg-primary/10 text-primary font-semibold':undefined}><span className="w-6 shrink-0 tabular-nums text-center">{index+1}</span><span className="min-w-0 flex-1 whitespace-normal">{title}</span>{page===index&&<Check size={16} aria-hidden="true"/>}</DropdownMenuItem>)}
 </DropdownMenuContent></DropdownMenu>
}
