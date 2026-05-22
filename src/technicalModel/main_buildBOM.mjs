import { debug } from 'console'
import fs from 'fs'
import { _buildISO20022EntityModel } from './common_modules/Puml_CommonScripts.mjs'


let BASELOCALFOLDER
BASELOCALFOLDER = '/Users/alfredo/Documents/Temp/'

const _entityModel = JSON.parse(fs.readFileSync('models/ISO20022_refined.json', 'utf8'))

/*
const _service = JSON.parse(fs.readFileSync(BASELOCALFOLDER + 'base_models/ServicingMandate.json', 'utf8'))

const _serviceOut = _buildISO20022EntityModel(_service, _entityModel)
const outFile = BASELOCALFOLDER + 'domain_models/' + _service.name +'.json'
fs.writeFileSync(outFile, JSON.stringify(_serviceOut, null, 3))
console.log('File written: ' + outFile)

*/

let fileContent = 'concept, description, type,entity\n'
let fileContentDependencies = 'concept, dependency, type\n'


const FILE_NAME = 'Data Product Schema'

for (const _entity of Object.values(_entityModel)) {
    fileContent = fileContent + `${_entity.name},${_entity.documentation.replaceAll(',',' ')},entity\n`
    if (_entity.extends) {
        fileContentDependencies = fileContentDependencies + `${_entity.name},${_entity.extends},extends\n`
    }
    if (_entity.properties) {
        _entity.properties.forEach(_prop => {
            const _propName = `${_entity.name} ${_prop.name}`
            if (_prop.object) {
                fileContentDependencies = fileContentDependencies + `${_propName},${_prop.object},dependency\n`
            } else {
                if (_prop.reference) {
                    fileContentDependencies = fileContentDependencies + `${_propName},${_prop.reference},dependencyByReference\n`
                } else {
                    if (_prop.contextReference) {
                        fileContentDependencies = fileContentDependencies + `${_propName},${_prop.contextReference},usageInContext\n`
                    } else {
                         fileContentDependencies = fileContentDependencies + `${_entity.name},${_propName},property\n`
                          fileContent = fileContent + `${_propName},${_prop.documentation.replaceAll(',',' ')},property,${_entity.name}\n`
                    }
                }
            }
        })
    }
}

let outFile = BASELOCALFOLDER + 'concepts.csv'
fs.writeFileSync(outFile,fileContent)
console.log('File written: ' + outFile)

outFile = BASELOCALFOLDER + 'conceptsDependencies.csv'
fs.writeFileSync(outFile,fileContentDependencies)
console.log('File written: ' + outFile)




