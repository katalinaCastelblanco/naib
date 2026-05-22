import { debug } from 'console'
import fs from 'fs'
import Handlebars from 'handlebars'
import technicalModel from './clientVersions/dataProducts/index.mjs'
import {Puml_LandscapeDependencies} from './clientVersions/dataProducts/Puml_LandscapeDependencies.mjs'
import { _buildISO20022EntityModel } from './common_modules/Puml_CommonScripts.mjs'

let BASELOCALFOLDER
let _entityModel
const _extendEntities = false
BASELOCALFOLDER = '/Users/alfredo/Documents/GitHub/BIAN-Data-Products/'
//BASELOCALFOLDER = '/Users/alfredomunoz/Documents/GitHub/BIAN-Data-Products/'

const _CONFIG = {
    pumlFolder: 'assets/images/',
    schemaFolder: 'assets/schemas/',
    openApiFolder: 'assets/openApi/',
    exportMarkupFolder: BASELOCALFOLDER + 'technical_designs/',
    downloadFolder: 'static/downloads/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/dataProducts",
    modelsFolderPath: BASELOCALFOLDER + 'domain_models/',
    baseModelsFolderPAth: BASELOCALFOLDER + 'base_models/',
    glossary: "businessGlossary.json",
    apiCommonElements: "apiCommonElements.json",
    basePath: 'https://api.dataproduct.com/',
    demoMode: false,
    buildBOM: true,
    pythonFolder: 'assets/python/'
    
}


let services = [
//'PowerOfAttorney.json',
//'AccountsReceivable.json',
'Cards.json',
'CardAuthorization.json'
//'AccountPaymentReconciliation.json'
//'PaymentOrder.json',
//'CurrentAccount.json'

]

//services = JSON.parse(fs.readFileSync(BASELOCALFOLDER + 'collection.json', 'utf8'))
if (_CONFIG.buildBOM === true)  _entityModel = JSON.parse(fs.readFileSync('models/ISO20022_refined.json', 'utf8'))

const _technicalDesigns = []
services.forEach(_item => {

    const filePath = _CONFIG.modelsFolderPath + _item

    if (_CONFIG.buildBOM == true) {
            const _service = JSON.parse(fs.readFileSync(_CONFIG.baseModelsFolderPAth + _item, 'utf8'))
            const _serviceOut = _buildISO20022EntityModel(_service, _entityModel, _extendEntities)
            fs.writeFileSync(filePath, JSON.stringify(_serviceOut, null, 3))
            console.log('File written: ' + filePath)
    }
    console.log('File passed for Technical Design: ' + filePath)
    _technicalDesigns.push(technicalModel(filePath, _CONFIG),)
})

Puml_LandscapeDependencies(services,_CONFIG)




