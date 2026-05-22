import { describe, it, expect, beforeAll } from 'vitest'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

let patterns, servicesModel, entityModel

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REF = path.resolve(__dirname, '../technicalModel/reference')
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(REF, f), 'utf8'))

beforeAll(() => {
   patterns = readJson('functionalPatterns.json')
   servicesModel = readJson('servicesModel.Json')
   entityModel = readJson('entityModel.Json')
})

// Lista validada con Jorge
const BIAN = {
   Direct:     { cr: ['Create', 'Exchange', 'Capture', 'Request', 'Grant', 'Retrieve'],                                    bq: ['Exchange', 'Capture', 'Request', 'Grant', 'Retrieve'] },
   Manage:     { cr: ['Create', 'Update', 'Control', 'Exchange', 'Capture', 'Request', 'Grant', 'Retrieve'],               bq: ['Update', 'Control', 'Exchange', 'Capture', 'Request', 'Grant', 'Retrieve'] },
   Administer: { cr: ['Create', 'Update', 'Control', 'Exchange', 'Capture', 'Request', 'Grant', 'Retrieve'],               bq: ['Update', 'Control', 'Exchange', 'Capture', 'Request', 'Grant', 'Retrieve'] },
   Design:     { cr: ['Create', 'Update', 'Control', 'Exchange', 'Capture', 'Request', 'Retrieve'],                        bq: ['Update', 'Control', 'Exchange', 'Capture', 'Request', 'Retrieve'] },
   Develop:    { cr: ['Create', 'Update', 'Control', 'Exchange', 'Capture', 'Request', 'Retrieve'],                        bq: ['Update', 'Control', 'Exchange', 'Capture', 'Request', 'Retrieve'] },
   Process:    { cr: ['Initiate', 'Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'],                      bq: ['Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'] },
   Operate:    { cr: ['Initiate', 'Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'],                      bq: ['Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'] },
   Maintain:   { cr: ['Initiate', 'Update', 'Control', 'Execute', 'Request', 'Retrieve'],                                  bq: ['Update', 'Control', 'Execute', 'Request', 'Retrieve'] },
   Fulfill:    { cr: ['Initiate', 'Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'],                      bq: ['Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'] },
   Transact:   { cr: ['Initiate', 'Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'],                      bq: ['Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'] },
   Advise:     { cr: ['Initiate', 'Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'],                      bq: ['Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'] },
   Monitor:    { cr: ['Initiate', 'Update', 'Control', 'Exchange', 'Capture', 'Execute', 'Request', 'Retrieve'],            bq: ['Update', 'Control', 'Exchange', 'Capture', 'Execute', 'Request', 'Retrieve'] },
   Track:      { cr: ['Initiate', 'Update', 'Control', 'Capture', 'Retrieve'],                                             bq: ['Update', 'Control', 'Capture', 'Retrieve'] },
   Catalog:    { cr: ['Register', 'Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'],                      bq: ['Update', 'Control', 'Exchange', 'Execute', 'Request', 'Retrieve'] },
   Enroll:     { cr: ['Register', 'Update', 'Control', 'Exchange', 'Request', 'Grant', 'Retrieve'],                        bq: ['Update', 'Control', 'Exchange', 'Request', 'Grant', 'Retrieve'] },
   AgreeTerms: { cr: ['Evaluate', 'Update', 'Control', 'Exchange', 'Capture', 'Execute', 'Request', 'Grant', 'Retrieve'],  bq: ['Update', 'Control', 'Exchange', 'Capture', 'Execute', 'Request', 'Grant', 'Retrieve'] },
   Assess:     { cr: ['Evaluate', 'Update', 'Exchange', 'Execute', 'Request', 'Grant', 'Retrieve'],                        bq: ['Update', 'Exchange', 'Execute', 'Request', 'Grant', 'Retrieve'] },
   Analyze:    { cr: ['Evaluate', 'Update', 'Execute', 'Request', 'Retrieve'],                                             bq: ['Update', 'Execute', 'Request', 'Retrieve'] },
   Allocate:   { cr: ['Provide', 'Update', 'Control', 'Exchange', 'Capture', 'Retrieve'],                                  bq: ['Update', 'Control', 'Exchange', 'Capture', 'Retrieve'] },
}

const ART = {
   Direct: { ga: 'strategy', bq: 'goal' }, Manage: { ga: 'managementPlan', bq: 'duty' },
   Administer: { ga: 'adminPlan', bq: 'routine' }, Design: { ga: 'specification', bq: 'aspect' },
   Develop: { ga: 'development', bq: 'deliverable' }, Process: { ga: 'procedure', bq: 'workstep' },
   Operate: { ga: 'operatingSession', bq: 'function' }, Maintain: { ga: 'maintenanceArrangement', bq: 'task' },
   Fulfill: { ga: 'facility', bq: 'fulfillment' }, Transact: { ga: 'transaction', bq: 'task' },
   Advise: { ga: 'advice', bq: 'topic' }, Monitor: { ga: 'state', bq: 'indicator' },
   Track: { ga: 'log', bq: 'logEvent' }, Catalog: { ga: 'directoryEntry', bq: 'property' },
   Enroll: { ga: 'membership', bq: 'clause' }, AgreeTerms: { ga: 'agreement', bq: 'term' },
   Assess: { ga: 'assessment', bq: 'test' }, Analyze: { ga: 'analysis', bq: 'algorithm' },
   Allocate: { ga: 'allocation', bq: 'criteria' },
}

const SKIP = ['Activate', 'Configure', 'Feedback', 'Notify', 'RetrieveAll']
const GEN_SVC = ['controlAction']
const GEN_SCH = ['controlRecord', 'assetType', 'retrieveAllQuery', 'controlRequest', 'retrieveQuery', 'configuration']
const PREFIXES = { Initiate:'initiate', Create:'create', Register:'register', Evaluate:'evaluate', Provide:'provide', Update:'update', Control:'control', Exchange:'exchange', Capture:'capture', Execute:'execute', Request:'request', Grant:'grant', Retrieve:'retrieve', RetrieveAll:'retrieveAll' }
const INSTANTIATION_TERMS = ['Create', 'Initiate', 'Register', 'Evaluate', 'Provide']
const REQUEST_BASED_INSTANTIATION = new Set([
   'Process.CR.Initiate',
   'Fulfill.CR.Initiate',
   'Transact.CR.Initiate',
   'Track.CR.Initiate',
   'Monitor.CR.Initiate',
   'Manage.CR.Create',
   'Develop.CR.Create',
   'Catalog.BQ.Register',
   'Direct.BQ.Create',
   'Manage.BQ.Create',
   'Administer.BQ.Create',
   'Design.BQ.Create',
   'Develop.BQ.Create',
])
const OPENAPI_STRICT_INSTANTIATION = new Set([
   'Process.CR.Initiate',
   'Fulfill.CR.Initiate',
   'Transact.CR.Initiate',
   'Track.CR.Initiate',
   'Monitor.CR.Initiate',
])
const OPENAPI_CRITICAL_BASE_SCHEMAS = new Set(['assetType'])
const ASSET_TYPE_MIN_PROPERTIES = 2

const getAT = (p, s) => (s === 'CR' ? patterns[p]?.actionTerms : patterns[p]?.actionTermsForBq) || {}
const ok = (v) => v && typeof v === 'object' && Object.keys(v).length > 0
const lbl = (p, s, t) => `${p}.${s === 'CR' ? 'actionTerms' : 'actionTermsForBq'}.${t}`
const scopeKey = (p, s, t) => `${p}.${s}.${t}`
const pascal = (v) => v ? v.charAt(0).toUpperCase() + v.slice(1) : v
const expectedInstantiationRequest = (p, s, t) => {
   const base = s === 'CR' ? ART[p].ga : ART[p].bq
   return `${PREFIXES[t]}${pascal(base)}Request`
}
const shouldUseDedicatedInstantiationRequest = (p, s, t) => REQUEST_BASED_INSTANTIATION.has(scopeKey(p, s, t))
const getEntity = (name) => entityModel?.[name]
const getEntityProperties = (name) => getEntity(name)?.properties || []

// 1. Estructura básica
describe('1. Estructura básica', () => {
   Object.keys(BIAN).forEach(p => {
      it(`${p} existe con keys obligatorias`, () => {
         expect(patterns).toHaveProperty(p)
         ;['documentation','controlRecord','behaviorQualifierType','assetType','actionTerms','actionTermsForBq'].forEach(k => {
            expect(patterns[p], `${p} falta "${k}"`).toHaveProperty(k)
         })
         expect(patterns[p].controlRecord.genericArtifact).toBe(ART[p].ga)
         expect(patterns[p].behaviorQualifierType).toBe(ART[p].bq)
      })
   })
})

// 2. Sin action terms vacíos
describe('2. Sin action terms vacíos', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (SKIP.includes(t)) return
            expect(Object.keys(v||{}).length, `${lbl(p,s,t)} vacío {}`).toBeGreaterThan(0)
         })
      })
   })})
})

// 3. Keys válidas
describe('3. Keys válidas', () => {
   const VALID = ['service','inSchema','outSchema','outSchemaList','bqService','bqInSchema','serviceInput']
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v)) return
            Object.keys(v).forEach(k => expect(VALID, `${lbl(p,s,t)} key "${k}" inválida`).toContain(k))
         })
      })
   })})
})

// 4. Service definido
describe('4. Service definido', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v)) return
            expect(v.service?.trim().length, `${lbl(p,s,t)} sin service`).toBeGreaterThan(0)
         })
      })
   })})
})

// 5. outSchema definido
describe('5. outSchema definido', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v)) return
            expect(v.outSchema || v.outSchemaList, `${lbl(p,s,t)} sin outSchema`).toBeTruthy()
         })
      })
   })})
})

// 6. CR output = controlRecord
describe('6. CR output = controlRecord', () => {
   Object.keys(ART).forEach(p => {
      it(p, () => {
         Object.entries(getAT(p, 'CR')).forEach(([t, v]) => {
            if (!ok(v) || v.outSchemaList) return
            if (v.outSchema) expect(v.outSchema, `${lbl(p,'CR',t)}`).toBe('controlRecord')
         })
      })
   })
})

// 7. BQ output = bqType
describe('7. BQ output = bqType', () => {
   Object.keys(ART).forEach(p => {
      it(p, () => {
         Object.entries(getAT(p, 'BQ')).forEach(([t, v]) => {
            if (!ok(v) || v.outSchemaList) return
            if (v.outSchema) expect(v.outSchema, `${lbl(p,'BQ',t)}`).toBe(ART[p].bq)
         })
      })
   })
})

// 8. Servicios existen en servicesModel
describe('8. Servicios existen', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || GEN_SVC.includes(v.service)) return
            expect(servicesModel, `${lbl(p,s,t)} servicio "${v.service}" no existe`).toHaveProperty(v.service)
         })
      })
   })})
})

// 9. Schemas existen en entityModel
describe('9. Schemas existen', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s} inSchema`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || !v.inSchema || GEN_SCH.includes(v.inSchema)) return
            expect(entityModel, `${lbl(p,s,t)} inSchema "${v.inSchema}" no existe`).toHaveProperty(v.inSchema)
         })
      })
   })
   it(`${p} BQ outSchema`, () => {
      Object.entries(getAT(p, 'BQ')).forEach(([t, v]) => {
         if (!ok(v) || !v.outSchema || GEN_SCH.includes(v.outSchema)) return
         expect(entityModel, `${lbl(p,'BQ',t)} outSchema "${v.outSchema}" no existe`).toHaveProperty(v.outSchema)
      })
   })
   })
})

// 10. Coherencia BIAN (faltantes y sobrantes)
describe('10. Coherencia BIAN', () => {
   Object.keys(BIAN).forEach(p => {
      it(`${p} CR completo`, () => {
         const cur = Object.keys(getAT(p,'CR')).filter(t => !SKIP.includes(t))
         BIAN[p].cr.forEach(t => expect(cur, `${p} CR falta "${t}"`).toContain(t))
         cur.forEach(t => expect(BIAN[p].cr, `${p} CR sobra "${t}"`).toContain(t))
      })
      it(`${p} BQ completo`, () => {
         const cur = Object.keys(getAT(p,'BQ')).filter(t => !SKIP.includes(t))
         BIAN[p].bq.forEach(t => expect(cur, `${p} BQ falta "${t}"`).toContain(t))
         cur.forEach(t => {
            const allowed = BIAN[p].bq.includes(t) || INSTANTIATION_TERMS.includes(t)
            expect(allowed, `${p} BQ sobra "${t}"`).toBe(true)
         })
      })
   })
})

// 11. Nombrado servicios
describe('11. Nombrado servicios', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || v.service === 'controlAction') return
            const pfx = PREFIXES[t]
            if (pfx) expect(v.service.startsWith(pfx), `${lbl(p,s,t)} "${v.service}" no empieza con "${pfx}"`).toBe(true)
         })
      })
   })})
})

// 12. Servicios tienen output en servicesModel
describe('12. Servicios tienen output', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || GEN_SVC.includes(v.service)) return
            const svc = servicesModel[v.service]
            if (!svc) return
            expect(svc.output || svc.outputList, `"${v.service}" sin output`).toBeTruthy()
         })
      })
   })})
})

// 13. Entidades Request tienen properties
describe('13. Request entities tienen properties', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || !v.inSchema || GEN_SCH.includes(v.inSchema)) return
            if (!v.inSchema.toLowerCase().includes('request')) return
            const e = entityModel[v.inSchema]
            if (!e) return
            expect(e.properties?.length, `"${v.inSchema}" sin properties`).toBeGreaterThan(0)
         })
      })
   })})
})

// 14. Consistencia FP vs SM
describe('14. FP vs SM consistencia', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s} input`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || GEN_SVC.includes(v.service)) return
            const svc = servicesModel[v.service]
            if (!svc || !v.inSchema || !svc.input) return
            expect(v.inSchema, `${lbl(p,s,t)} inSchema="${v.inSchema}" != sm.input="${svc.input}"`).toBe(svc.input)
         })
      })
      it(`${p} ${s} output`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || GEN_SVC.includes(v.service)) return
            const svc = servicesModel[v.service]
            if (!svc || !v.outSchema || !svc.output) return
            expect(v.outSchema, `${lbl(p,s,t)} outSchema="${v.outSchema}" != sm.output="${svc.output}"`).toBe(svc.output)
         })
      })
   })})
})

// 15. Sin duplicados
describe('15. Sin duplicados', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         const t = Object.keys(getAT(p, s))
         expect(t.length).toBe([...new Set(t)].length)
      })
   })})
})

// 16. Sin genéricos
describe('16. Sin genéricos', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s} sin controlAction`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v)) return
            expect(v.service, `${lbl(p,s,t)}`).not.toBe('controlAction')
         })
      })
      it(`${p} ${s} Control sin controlRequest`, () => {
         const v = getAT(p, s).Control
         if (!ok(v)) return
         expect(v.inSchema, `${lbl(p,s,'Control')}`).not.toBe('controlRequest')
      })
      it(`${p} ${s} Execute sin executeRequest`, () => {
         const v = getAT(p, s).Execute
         if (!ok(v)) return
         expect(v.inSchema, `${lbl(p,s,'Execute')}`).not.toBe('executeRequest')
      })
   })})
})

// 17. Retrieve sin inSchema
describe('17. Retrieve sin inSchema', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         const v = getAT(p, s).Retrieve
         if (!ok(v)) return
         expect(v.inSchema, `${lbl(p,s,'Retrieve')} tiene inSchema`).toBeUndefined()
      })
   })})
})

// 18. Properties tienen required
describe('18. Properties tienen required', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s}`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || !v.inSchema || GEN_SCH.includes(v.inSchema)) return
            const e = entityModel[v.inSchema]
            if (!e?.properties) return
            e.properties.forEach(prop => {
               expect('required' in prop, `${v.inSchema}.${prop.name} sin required`).toBe(true)
            })
         })
      })
   })})
})

// 19. Properties tienen description y example
describe('19. Properties tienen description y example', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s} description`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || !v.inSchema || GEN_SCH.includes(v.inSchema)) return
            const e = entityModel[v.inSchema]
            if (!e?.properties) return
            e.properties.forEach(prop => {
               expect('description' in prop, `${v.inSchema}.${prop.name} sin description`).toBe(true)
            })
         })
      })
      it(`${p} ${s} example`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || !v.inSchema || GEN_SCH.includes(v.inSchema)) return
            const e = entityModel[v.inSchema]
            if (!e?.properties) return
            e.properties.forEach(prop => {
               if (['string','timestamp','enumeration'].includes(prop.type)) {
                  expect('example' in prop, `${v.inSchema}.${prop.name} (${prop.type}) sin example`).toBe(true)
               }
            })
         })
      })
   })})
})

// 20. type=object tiene campo object
describe('20. type=object tiene campo object', () => {
   it('todas las entidades', () => {
      Object.entries(entityModel).forEach(([name, ent]) => {
         if (!ent?.properties) return
         ent.properties.forEach(p => {
            if (p.type === 'object') {
               expect('object' in p, `${name}.${p.name} type=object sin campo object`).toBe(true)
            }
         })
      })
   })
})

// 21. servicesModel sin duplicados
describe('21. servicesModel sin duplicados', () => {
   it('sin backups (_)', () => {
      const u = Object.keys(servicesModel).filter(k => k.startsWith('_'))
      expect(u, `Backups: ${u}`).toHaveLength(0)
   })
   it('sin sufijo Type duplicado', () => {
      const t = Object.keys(servicesModel).filter(k => k.endsWith('Type') && servicesModel[k.replace('Type','')])
      expect(t, `Type duplicados: ${t}`).toHaveLength(0)
   })
   it('sin name duplicados', () => {
      const names = Object.values(servicesModel).filter(v => typeof v === 'object').map(v => v.name).filter(Boolean)
      const dupes = names.filter((n, i) => names.indexOf(n) !== i)
      expect(dupes, `Names duplicados: ${[...new Set(dupes)]}`).toHaveLength(0)
   })
})

// 22. CR no comparte servicio con BQ
describe('22. CR no comparte servicio con BQ', () => {
   Object.keys(ART).forEach(p => {
      it(p, () => {
         const cr = Object.values(getAT(p,'CR')).filter(ok).map(v => v.service).filter(s => !GEN_SVC.includes(s))
         const bq = Object.values(getAT(p,'BQ')).filter(ok).map(v => v.service).filter(s => !GEN_SVC.includes(s))
         const shared = cr.filter(s => bq.includes(s))
         expect(shared, `${p} comparte: ${shared}`).toHaveLength(0)
      })
   })
})

// 23. Requests dedicados para instanciación
describe('23. Requests dedicados para instanciación', () => {
   Object.keys(ART).forEach(p => { ;['CR','BQ'].forEach(s => {
      it(`${p} ${s} usa request dedicado cuando aplica`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || !INSTANTIATION_TERMS.includes(t)) return
            if (!shouldUseDedicatedInstantiationRequest(p, s, t)) return

            const expected = expectedInstantiationRequest(p, s, t)
            expect(v.inSchema, `${lbl(p,s,t)} debe usar "${expected}"`).toBe(expected)

            const svc = servicesModel[v.service]
            expect(svc, `${lbl(p,s,t)} servicio "${v.service}" no existe`).toBeTruthy()
            expect(svc.input, `"${v.service}" debe usar "${expected}" como input`).toBe(expected)

            expect(entityModel, `"${expected}" no existe en entityModel`).toHaveProperty(expected)
            const entity = entityModel[expected]
            expect(entity?.properties?.length, `"${expected}" sin properties`).toBeGreaterThan(0)
         })
      })

      it(`${p} ${s} no usa schemas genéricos en instanciación con request dedicado`, () => {
         Object.entries(getAT(p, s)).forEach(([t, v]) => {
            if (!ok(v) || !INSTANTIATION_TERMS.includes(t)) return
            if (!shouldUseDedicatedInstantiationRequest(p, s, t)) return
            expect(v.inSchema, `${lbl(p,s,t)} no debe usar assetType`).not.toBe('assetType')
            expect(v.inSchema, `${lbl(p,s,t)} no debe usar controlRequest`).not.toBe('controlRequest')
         })
      })
   })})
})

// 24. Requests de instanciación envuelven assetType útil
describe('24. Requests de instanciación envuelven assetType útil', () => {
   REQUEST_BASED_INSTANTIATION.forEach(key => {
      const [p, s, t] = key.split('.')
      it(`${key} request wrapper válido`, () => {
         const v = getAT(p, s)[t]
         expect(ok(v), `${lbl(p,s,t)} no definido`).toBe(true)

         const reqName = expectedInstantiationRequest(p, s, t)
         const entity = entityModel[reqName]
         expect(entity, `"${reqName}" no existe`).toBeTruthy()
         expect(entity?.properties?.length, `"${reqName}" sin properties`).toBeGreaterThan(0)

         const assetTypeProp = entity.properties.find(prop => prop.name === 'assetType')
         expect(assetTypeProp, `"${reqName}" debe tener propiedad assetType`).toBeTruthy()
         expect(assetTypeProp.type, `"${reqName}.assetType" debe ser type=object`).toBe('object')
         expect(assetTypeProp.object, `"${reqName}.assetType" debe referenciar "assetType"`).toBe('assetType')
         expect(assetTypeProp.required, `"${reqName}.assetType" debe ser required`).toBe(true)
         expect(assetTypeProp.description, `"${reqName}.assetType" debe tener description`).toBeTruthy()
      })
   })
})

// 25. Requests críticos para OpenAPI no pueden quedar vacíos
describe('25. Requests críticos para OpenAPI no son cascarones vacíos', () => {
   OPENAPI_STRICT_INSTANTIATION.forEach(key => {
      const [p, s, t] = key.split('.')
      it(`${key} no referencia schemas base vacíos`, () => {
         const reqName = expectedInstantiationRequest(p, s, t)
         const entity = getEntity(reqName)
         expect(entity, `"${reqName}" no existe`).toBeTruthy()

         const objectProps = getEntityProperties(reqName).filter(prop => prop.type === 'object' && prop.object)
         expect(objectProps.length, `"${reqName}" debe tener al menos una referencia object`).toBeGreaterThan(0)

         objectProps.forEach(prop => {
            if (!OPENAPI_CRITICAL_BASE_SCHEMAS.has(prop.object)) return
            const nestedProps = getEntityProperties(prop.object)
            expect(
               nestedProps.length,
               `"${reqName}" referencia "${prop.object}" vacío; OpenAPI generará ejemplos pobres`
            ).toBeGreaterThanOrEqual(ASSET_TYPE_MIN_PROPERTIES)
         })
      })

      it(`${key} no referencia schemas base sin parámetros útiles`, () => {
         const reqName = expectedInstantiationRequest(p, s, t)
         const entity = getEntity(reqName)
         expect(entity, `"${reqName}" no existe`).toBeTruthy()

         const objectProps = getEntityProperties(reqName).filter(prop => prop.type === 'object' && prop.object)
         expect(objectProps.length, `"${reqName}" debe tener al menos una referencia object`).toBeGreaterThan(0)

         objectProps.forEach(prop => {
            if (!OPENAPI_CRITICAL_BASE_SCHEMAS.has(prop.object)) return
            const meaningfulProps = getEntityProperties(prop.object).filter(nested => nested.name !== 'id')
            expect(
               meaningfulProps.length,
               `"${reqName}" referencia "${prop.object}" sin parámetros útiles para OpenAPI`
            ).toBeGreaterThan(0)
         })
      })
   })
})
