import { describe, expect, it, vi } from 'vitest'
import { SOLFEO_ID, SOLFEO_ROUTE } from '@/lib/solfeo/hybrid'
import { catalogEntries, findEntries, matchesCatalog, presentedCourse } from '../catalog-search'
import { courseCatalog, outlineEntries, searchDirectory } from '../course-catalog'

const sample = vi.hoisted(() => ({
  outline: {sections: [
    {id:'local-solfeo-kids-m01', title:'Module 1', title_es:'Módulo 1', classes:[1,2,3].map(n => ({
      id:'local-solfeo-kids-m01-c0'+n, title:'First '+n, title_es:'Primera '+n, is_free:true,
    }))},
    {id:'local-solfeo-kids-m04', title:'Module 5', title_es:'Módulo 5', classes:[
      {id:'local-solfeo-kids-m04-c03', title:'5.3 · Syncopation', title_es:'5.3 · Síncopa', is_free:true},
    ]},
    {id:'local-solfeo-kids-m13', title:'Favorites', title_es:'Favoritas', classes:[]},
  ]},
  plan: vi.fn(),
}))
vi.mock('@/lib/courses/local-solfeo-draft', () => ({usesLocalSolfeo: async () => true, readLocalSolfeo: async () => ({sections: []})}))
vi.mock('@/lib/solfeo-kids/local-course', () => ({readKidsOutline: async () => sample.outline}))
vi.mock('@/lib/subscriptions', () => ({getSolfeoPlan: sample.plan}))

const course = {
  id: SOLFEO_ID, title:'Solfeo Aplicado', slug:null, href:SOLFEO_ROUTE, instrument:'Theoretical',
  teacherName:'Raffy Pérez', teacherImage:null, countryName:null, difficulty:null, description:null,
  isFundamentals:true, lessons:4, createdAt:null, styleName:'Teoría musical', thumbnailUrl:null,
}
const client = (admin = false) => ({
  from(table: string) {
    if (!['courses','profiles'].includes(table)) throw new Error('Unexpected data request')
    return {
      select(){return this}, eq(){return this},
      single: async () => ({data:{is_admin:admin}}),
      order: async () => ({data:[]}),
    }
  },
}) as unknown as Parameters<typeof searchDirectory>[0]

describe('dashboard catalog and lesson access', () => {
  it('shows the preview badge only to readers without Solfeo access', async () => {
    for (const options of [{admin: false}, {admin: false, solfeoAccess: true}, {admin: true}]) {
      const {courses} = await courseCatalog(client(), 'en', options)
      expect(courses.find(c => c.id === SOLFEO_ID)?.unlocked).toBe(options.admin || !!options.solfeoAccess)
    }
  })
  it('finds the same course by title, category, teacher and bilingual aliases in both modes', () => {
    for (const locale of ['es','en'] as const) for (const kids of [true,false]) {
      const localized = presentedCourse(course, kids, locale)
      const directory = catalogEntries([localized], locale)
      for (const query of [' SOLFÉO ', 'Solfeo Aplicado','Applied Solfege','teorico','Raffy Perez']) {
        expect(matchesCatalog(localized,query,locale)).toBe(true)
        expect(findEntries(directory,query).some(hit=>hit.href===SOLFEO_ROUTE)).toBe(true)
      }
      expect(findEntries(directory,'solfeo')[0].title).toBe(localized.title)
    }
  })
  it('ranks the course first, supports lesson number, titles and accents, and avoids parent-only matches', () => {
    const entries = [...catalogEntries([course],'es'), ...outlineEntries(course,sample.outline.sections,true,'es',false)]
    expect(findEntries(entries,'solfeo').map(e=>e.href)).toEqual([SOLFEO_ROUTE])
    for (const term of ['5.3','sincopa','solfeo sincopa']) {
      expect(findEntries(entries,term)[0].href).toBe(SOLFEO_ROUTE+'?class=local-solfeo-kids-m04-c03')
    }
    expect(findEntries(entries,'teorico')[0].href).toBe('/dashboard/courses?instrument=Theoretical')
    expect(findEntries(entries,'Raffy Pérez')[0].href).toBe('/dashboard/courses?teacher=Raffy+P%C3%A9rez')
  })
  it('lists the preview only, ignoring synthetic free flags on private classes',async()=>{
    sample.plan.mockResolvedValue({data:null})
    const {entries,incomplete} = await searchDirectory(client(),'reader','es',false)
    expect(incomplete).toBe(false)
    expect(entries.filter(e=>e.type==='lesson')).toHaveLength(3)
    expect(entries.some(e=>e.type==='module'||e.title.includes('Síncopa'))).toBe(false)
    expect(findEntries(entries,'solfeo')[0].href).toBe(SOLFEO_ROUTE)
  })
  it('respects paid access, expiration, admin access and presentation mode',async()=>{
    const paid = {instrument:'Solfeo Aplicado', billing_interval:'month', status:'active',
      stripe_base_subscription_id:'test', base_current_period_end:'2099-12-01T00:00:00Z'}
    sample.plan.mockResolvedValue({data:paid})
    const classic = await searchDirectory(client(),'paid','es',false)
    expect(findEntries(classic.entries,'sincopa')).toHaveLength(1)
    expect(findEntries(classic.entries,'favoritas')).toHaveLength(0)
    sample.plan.mockResolvedValue({data:{...paid,base_current_period_end:'2000-01-01T00:00:00Z'}})
    expect(findEntries((await searchDirectory(client(),'lapsed','es',true)).entries,'sincopa')).toHaveLength(0)
    const kids = await searchDirectory(client(true),'admin','en',true)
    expect(findEntries(kids.entries,'favorites')[0].href).toBe(SOLFEO_ROUTE+'?module=local-solfeo-kids-m13')
    expect(findEntries(kids.entries,'syncopation')).toHaveLength(1)
  })
  it('keeps restricted instrument classes out of results',()=>{
    const timbal = {...course, id:'timbal', slug:'ritmo'}
    const data = [{id:'a',title:'A',title_es:null,classes:[{id:'b',title:'B',title_es:null}]}]
    expect(outlineEntries(timbal,data,false,'es',false)).toEqual([])
    expect(outlineEntries(timbal,data,true,'es',false).map(e=>e.href))
      .toEqual(['/dashboard/course/ritmo/module/a','/dashboard/course/ritmo/class/b'])
  })
})
