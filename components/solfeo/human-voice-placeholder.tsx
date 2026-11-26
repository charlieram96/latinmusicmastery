'use client'
import {useTranslation} from '@/components/language-provider'
/** Kept visible for the future recordings; no vocal source is connected. */
export function HumanVoicePlaceholder(){
 const {locale}=useTranslation()
 return <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={false} disabled readOnly/>{locale==='es'?'Voz humana (pendiente de nuevas grabaciones)':'Human voice (awaiting new recordings)'}</label>
}
