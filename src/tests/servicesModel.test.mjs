import { describe, it, expect, beforeAll } from 'vitest'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

let servicesModel, patterns, entityModel

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REF = path.resolve(__dirname, '../technicalModel/reference')
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(REF, f), 'utf8'))

beforeAll(() => {
   servicesModel = readJson('servicesModel.Json')
   patterns = readJson('functionalPatterns.json')
   entityModel = readJson('entityModel.Json')
})

// ============================================================
// HELPERS
// ============================================================

const GENERIC_SCHEMAS = ['controlRecord', 'assetType', 'retrieveAllQuery', 'controlRequest', 'retrieveQuery', 'configuration']
const GENERIC_SERVICES = ['controlAction']
const REQUIRED_FIELDS = ['name', 'label']
const VALID_AIGEN = ['prebuilt', 'refine']

const getReferencedServices = () => {
   const refs = new Map()
   for (const [pname, p] of Object.entries(patterns)) {
      if (typeof p !== 'object' || !p) continue
      for (const [scope, key] of [['CR', 'actionTerms'], ['BQ', 'actionTermsForBq']]) {
         for (const [term, val] of Object.entries(p[key] || {})) {
            if (val?.service && !GENERIC_SERVICES.includes(val.service)) {
               refs.set(val.service, { pattern: pname, scope, term, inSchema: val.inSchema, outSchema: val.outSchema || val.outSchemaList })
            }
         }
      }
   }
   return refs
}

let referencedServices
beforeAll(() => {
   referencedServices = getReferencedServices()
})

// ============================================================
// 1. ESTRUCTURA BÁSICA DE CADA SERVICIO
// ============================================================

describe('1. Estructura básica', () => {
   it('servicesModel no está vacío', () => {
      expect(Object.keys(servicesModel).length).toBeGreaterThan(0)
   })

   it('todos los servicios son objetos', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         expect(typeof v, `${k} no es un objeto`).toBe('object')
         expect(v, `${k} es null`).not.toBeNull()
      })
   })

   it('todos tienen campo "name"', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         expect(v, `${k} sin "name"`).toHaveProperty('name')
         expect(v.name.trim().length, `${k} name vacío`).toBeGreaterThan(0)
      })
   })

   it('todos tienen campo "label"', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         expect(v, `${k} sin "label"`).toHaveProperty('label')
         expect(v.label.trim().length, `${k} label vacío`).toBeGreaterThan(0)
      })
   })
})

// ============================================================
// 2. NAME COINCIDE CON KEY
// ============================================================

describe('2. Name coincide con key', () => {
   it('el campo "name" coincide con la key del objeto', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         expect(v.name, `key="${k}" pero name="${v.name}"`).toBe(k)
      })
   })
})

// ============================================================
// 3. NO HAY DUPLICADOS
// ============================================================

describe('3. Sin duplicados', () => {
   it('no hay keys con underscore (backups)', () => {
      const underscores = Object.keys(servicesModel).filter(k => k.startsWith('_'))
      expect(underscores, `Backups encontrados: ${underscores.join(', ')}`).toHaveLength(0)
   })

   it('no hay keys con sufijo Type duplicadas', () => {
      const dupes = Object.keys(servicesModel).filter(k => k.endsWith('Type') && servicesModel[k.replace('Type', '')])
      expect(dupes, `Type duplicados: ${dupes.join(', ')}`).toHaveLength(0)
   })

   it('no hay name duplicados', () => {
      const names = Object.values(servicesModel).map(v => v.name).filter(Boolean)
      const dupes = names.filter((n, i) => names.indexOf(n) !== i)
      expect([...new Set(dupes)], `Names duplicados: ${[...new Set(dupes)].join(', ')}`).toHaveLength(0)
   })
})

// ============================================================
// 4. SERVICIOS TIENEN OUTPUT
// ============================================================

describe('4. Servicios tienen output', () => {
   it('servicios referenciados por FP tienen output', () => {
      referencedServices.forEach((ref, svcName) => {
         const svc = servicesModel[svcName]
         if (!svc) return
         const hasOutput = svc.output || svc.outputList
         expect(hasOutput, `"${svcName}" (${ref.pattern}.${ref.scope}.${ref.term}) sin output`).toBeTruthy()
      })
   })

   it('todos los servicios tienen output o outputList', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         const has = v.output || v.outputList
         expect(has, `"${k}" sin output ni outputList`).toBeTruthy()
      })
   })
})

// ============================================================
// 5. INPUT REFERENCIA ENTIDAD EXISTENTE
// ============================================================

describe('5. Input referencia entidad existente', () => {
   it('servicios referenciados: input existe en entityModel', () => {
      referencedServices.forEach((ref, svcName) => {
         const svc = servicesModel[svcName]
         if (!svc || !svc.input) return
         if (GENERIC_SCHEMAS.includes(svc.input)) return
         if (svc.input === '') return
         expect(entityModel, `"${svcName}".input="${svc.input}" no existe en entityModel`).toHaveProperty(svc.input)
      })
   })
})

// ============================================================
// 6. OUTPUT REFERENCIA ENTIDAD EXISTENTE
// ============================================================

describe('6. Output referencia entidad existente', () => {
   it('servicios referenciados: output existe en entityModel', () => {
      referencedServices.forEach((ref, svcName) => {
         const svc = servicesModel[svcName]
         if (!svc || !svc.output) return
         if (GENERIC_SCHEMAS.includes(svc.output)) return
         expect(entityModel, `"${svcName}".output="${svc.output}" no existe en entityModel`).toHaveProperty(svc.output)
      })
   })
})

// ============================================================
// 7. CONSISTENCIA CON functionalPatterns
// ============================================================

describe('7. Consistencia con functionalPatterns', () => {
   it('input coincide con inSchema de FP', () => {
      referencedServices.forEach((ref, svcName) => {
         const svc = servicesModel[svcName]
         if (!svc || !ref.inSchema || !svc.input) return
         expect(svc.input, `"${svcName}" sm.input="${svc.input}" != fp.inSchema="${ref.inSchema}" (${ref.pattern}.${ref.scope}.${ref.term})`).toBe(ref.inSchema)
      })
   })

   it('output coincide con outSchema de FP', () => {
      referencedServices.forEach((ref, svcName) => {
         const svc = servicesModel[svcName]
         if (!svc || !ref.outSchema || !svc.output) return
         expect(svc.output, `"${svcName}" sm.output="${svc.output}" != fp.outSchema="${ref.outSchema}" (${ref.pattern}.${ref.scope}.${ref.term})`).toBe(ref.outSchema)
      })
   })
})

// ============================================================
// 8. NOMBRADO CORRECTO DE SERVICIOS
// ============================================================

describe('8. Nombrado correcto', () => {
   const ART = {
      Direct: { cr: 'Strategy', bq: 'Goal' }, Manage: { cr: 'ManagementPlan', bq: 'Duty' },
      Administer: { cr: 'AdminPlan', bq: 'Routine' }, Design: { cr: 'Specification', bq: 'Aspect' },
      Develop: { cr: 'Development', bq: 'Deliverable' }, Process: { cr: 'Procedure', bq: 'Workstep' },
      Operate: { cr: 'OperatingSession', bq: 'Function' }, Maintain: { cr: 'MaintenanceArrangement', bq: 'Task' },
      Fulfill: { cr: 'Facility', bq: 'Fulfillment' }, Transact: { cr: 'Transaction', bq: 'Task' },
      Advise: { cr: 'Advice', bq: 'Topic' }, Monitor: { cr: 'State', bq: 'Indicator' },
      Track: { cr: 'Log', bq: 'LogEvent' }, Catalog: { cr: 'DirectoryEntry', bq: 'Property' },
      Enroll: { cr: 'Membership', bq: 'Clause' }, AgreeTerms: { cr: 'Agreement', bq: 'Term' },
      Assess: { cr: 'Assessment', bq: 'Test' }, Analyze: { cr: 'Analysis', bq: 'Algorithm' },
      Allocate: { cr: 'Allocation', bq: 'Criteria' },
   }

   it('servicios CR contienen el nombre del Generic Artifact', () => {
      referencedServices.forEach((ref, svcName) => {
         if (ref.scope !== 'CR') return
         const art = ART[ref.pattern]
         if (!art) return
         const expected = art.cr
         // Service should contain the artifact name (case-insensitive check)
         expect(
            svcName.toLowerCase().includes(expected.toLowerCase()),
            `"${svcName}" (${ref.pattern} CR) no contiene "${expected}"`
         ).toBe(true)
      })
   })

   it('servicios BQ contienen el nombre del BQ Type', () => {
      referencedServices.forEach((ref, svcName) => {
         if (ref.scope !== 'BQ') return
         const art = ART[ref.pattern]
         if (!art) return
         const expected = art.bq
         expect(
            svcName.toLowerCase().includes(expected.toLowerCase()),
            `"${svcName}" (${ref.pattern} BQ) no contiene "${expected}"`
         ).toBe(true)
      })
   })

   it('servicios CR no usan nombre de BQ', () => {
      referencedServices.forEach((ref, svcName) => {
         if (ref.scope !== 'CR') return
         const art = ART[ref.pattern]
         if (!art) return
         const crName = art.cr.toLowerCase()
         const bqName = art.bq.toLowerCase()
         if (crName === bqName) return // Transact/Maintain both use Task
         if (svcName.toLowerCase().includes(bqName) && !svcName.toLowerCase().includes(crName)) {
            expect(true, `"${svcName}" (${ref.pattern} CR) usa nombre de BQ "${art.bq}" en vez de CR "${art.cr}"`).toBe(false)
         }
      })
   })
})

// ============================================================
// 9. NO HAY SERVICIOS GENÉRICOS
// ============================================================

describe('9. Sin servicios genéricos', () => {
   it('ningún servicio referenciado se llama "controlAction"', () => {
      referencedServices.forEach((ref, svcName) => {
         expect(svcName, `${ref.pattern}.${ref.scope}.${ref.term} usa "controlAction"`).not.toBe('controlAction')
      })
   })
})

// ============================================================
// 10. CR NO COMPARTE SERVICIO CON BQ
// ============================================================

describe('10. CR no comparte servicio con BQ', () => {
   const ART = Object.keys({
      Direct:1, Manage:1, Administer:1, Design:1, Develop:1, Process:1, Operate:1,
      Maintain:1, Fulfill:1, Transact:1, Advise:1, Monitor:1, Track:1, Catalog:1,
      Enroll:1, AgreeTerms:1, Assess:1, Analyze:1, Allocate:1
   })

   ART.forEach(pname => {
      it(pname, () => {
         const p = patterns[pname]
         if (!p) return

         const crServices = Object.values(p.actionTerms || {})
            .filter(v => v && typeof v === 'object' && Object.keys(v).length > 0)
            .map(v => v.service)
            .filter(s => !GENERIC_SERVICES.includes(s))

         const bqServices = Object.values(p.actionTermsForBq || {})
            .filter(v => v && typeof v === 'object' && Object.keys(v).length > 0)
            .map(v => v.service)
            .filter(s => !GENERIC_SERVICES.includes(s))

         const shared = crServices.filter(s => bqServices.includes(s))
         expect(shared, `${pname} comparte CR/BQ: ${shared.join(', ')}`).toHaveLength(0)
      })
   })
})

// ============================================================
// 11. CAMPO aiGen VÁLIDO
// ============================================================

describe('11. aiGen válido', () => {
   it('todos los servicios tienen aiGen válido', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         if (!v.aiGen) return
         expect(VALID_AIGEN, `"${k}" aiGen="${v.aiGen}" no es válido`).toContain(v.aiGen)
      })
   })
})

// ============================================================
// 12. CAMPO events ES ARRAY
// ============================================================

describe('12. Events es array', () => {
   it('todos los servicios con events tienen un array', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         if (!('events' in v)) return
         expect(Array.isArray(v.events), `"${k}" events no es array`).toBe(true)
      })
   })
})

// ============================================================
// 13. CAMPO dependencies ES ARRAY
// ============================================================

describe('13. Dependencies es array', () => {
   it('todos los servicios con dependencies tienen un array', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         if (!('dependencies' in v)) return
         expect(Array.isArray(v.dependencies), `"${k}" dependencies no es array`).toBe(true)
      })
   })
})

// ============================================================
// 14. CAMPO annotations ES ARRAY
// ============================================================

describe('14. Annotations es array', () => {
   it('todos los servicios con annotations tienen un array', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         if (!('annotations' in v)) return
         expect(Array.isArray(v.annotations), `"${k}" annotations no es array`).toBe(true)
      })
   })
})

// ============================================================
// 15. SERVICIOS TIENEN DOCUMENTATION
// ============================================================

describe('15. Documentation', () => {
   it('servicios referenciados tienen documentation', () => {
      referencedServices.forEach((ref, svcName) => {
         const svc = servicesModel[svcName]
         if (!svc) return
         expect(svc.documentation, `"${svcName}" sin documentation`).toBeTruthy()
         expect(svc.documentation.trim().length, `"${svcName}" documentation vacío`).toBeGreaterThan(0)
      })
   })
})

// ============================================================
// 16. RETRIEVE SERVICES NO TIENEN INPUT
// ============================================================

describe('16. Retrieve services sin input', () => {
   it('servicios de Retrieve no tienen input', () => {
      referencedServices.forEach((ref, svcName) => {
         if (ref.term !== 'Retrieve') return
         const svc = servicesModel[svcName]
         if (!svc) return
         const hasInput = svc.input && svc.input.trim() !== ''
         expect(hasInput, `"${svcName}" (Retrieve) tiene input="${svc.input}" pero no debería`).toBe(false)
      })
   })
})

// ============================================================
// 17. CR SERVICES OUTPUT = controlRecord
// ============================================================

describe('17. CR services output = controlRecord', () => {
   it('servicios de CR devuelven controlRecord', () => {
      referencedServices.forEach((ref, svcName) => {
         if (ref.scope !== 'CR') return
         if (ref.term === 'RetrieveAll') return
         const svc = servicesModel[svcName]
         if (!svc || !svc.output) return
         expect(svc.output, `"${svcName}" (${ref.pattern} CR) output="${svc.output}"`).toBe('controlRecord')
      })
   })
})

// ============================================================
// 18. BQ SERVICES OUTPUT = bqType
// ============================================================

describe('18. BQ services output = bqType', () => {
   const BQ_TYPES = {
      Direct: 'goal', Manage: 'duty', Administer: 'routine', Design: 'aspect',
      Develop: 'deliverable', Process: 'workstep', Operate: 'function',
      Maintain: 'task', Fulfill: 'fulfillment', Transact: 'task', Advise: 'topic',
      Monitor: 'indicator', Track: 'logEvent', Catalog: 'property', Enroll: 'clause',
      AgreeTerms: 'term', Assess: 'test', Analyze: 'algorithm', Allocate: 'criteria',
   }

   it('servicios de BQ devuelven su bqType', () => {
      referencedServices.forEach((ref, svcName) => {
         if (ref.scope !== 'BQ') return
         if (ref.term === 'RetrieveAll') return
         const svc = servicesModel[svcName]
         if (!svc || !svc.output) return
         const expected = BQ_TYPES[ref.pattern]
         if (!expected) return
         expect(svc.output, `"${svcName}" (${ref.pattern} BQ) output="${svc.output}" debería ser "${expected}"`).toBe(expected)
      })
   })
})

// ============================================================
// 19. INPUT NO ESTÁ VACÍO (si existe)
// ============================================================

describe('19. Input no vacío', () => {
   it('si tiene input, no es string vacío (excepto notify)', () => {
      Object.entries(servicesModel).forEach(([k, v]) => {
         if (!('input' in v)) return
         if (k.toLowerCase().includes('notify')) return
         if (v.input === '') {
            expect(true, `"${k}" tiene input="" vacío`).toBe(false)
         }
      })
   })
})

// ============================================================
// 20. SERVICIOS HUÉRFANOS (no referenciados por FP)
// ============================================================

describe('20. Servicios huérfanos', () => {
   // Services that are internal/generic and don't need to be referenced
   const INTERNAL_SERVICES = [
      'controlAction', 'getContextData', 'createControlRecordStructure',
      'controlRecordCommand', 'behaviorQualifierCommand', 'procedureCommand',
      'retrieveConfiguration', 'retrieveAllConfigurations', 'updateConfiguration',
      'createConfiguration', 'deleteConfiguration', 'eventEmiterAdaptorModel',
      'executeRecoveryTransactionFlow', 'retrieveAllQuery'
   ]

   it('lista de servicios no referenciados (informativo)', () => {
      const orphans = Object.keys(servicesModel).filter(k =>
         !referencedServices.has(k) && !INTERNAL_SERVICES.includes(k)
      )
      // This is informational - orphans might be valid internal services
      // Just ensure there aren't too many
      if (orphans.length > 100) {
         expect(true, `Demasiados servicios huérfanos: ${orphans.length}. Revisar.`).toBe(false)
      }
   })
})

// ============================================================
// 21. TODOS LOS SERVICIOS REFERENCIADOS POR FP EXISTEN
// ============================================================

describe('21. Servicios referenciados existen', () => {
   it('todos los servicios de functionalPatterns existen en servicesModel', () => {
      referencedServices.forEach((ref, svcName) => {
         expect(servicesModel, `"${svcName}" (${ref.pattern}.${ref.scope}.${ref.term}) no existe`).toHaveProperty(svcName)
      })
   })
})

// ============================================================
// 22. NO HAY COMENTARIOS JS EN EL ARCHIVO
// ============================================================

describe('22. Sin comentarios JS', () => {
   it('el archivo no contiene // (comentarios inválidos en JSON)', () => {
      const raw = fs.readFileSync(path.join(REF, 'servicesModel.Json'), 'utf8')
      const lines = raw.split('\n')
      const commentLines = lines.filter((l, i) => l.trim().startsWith('//'))
      expect(commentLines.length, `Encontrados ${commentLines.length} líneas con comentarios //`).toBe(0)
   })
})
