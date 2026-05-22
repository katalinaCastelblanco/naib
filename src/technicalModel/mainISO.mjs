import { debug } from 'console'
import fs from 'fs'
import Handlebars from 'handlebars'
import technicalModel from './clientVersions/dataProducts/index.mjs'
import {Puml_LandscapeDependencies} from './clientVersions/dataProducts/Puml_LandscapeDependencies.mjs'
import {_buildISO20022EntityModel} from './common_modules/Puml_CommonScripts.mjs'

const _entityModel = JSON.parse(fs.readFileSync('models/ISO20022_refined.json', 'utf8'))

let BASELOCALFOLDER
BASELOCALFOLDER = '/Users/alfredo/Documents/GitHub/BIAN-Editor-Documentation/'
BASELOCALFOLDER = '/Users/alfredomunoz/Documents/GitHub/BIAN-Editor-Documentation/'

BASELOCALFOLDER = '/Users/alfredo/Documents/GitHub/BDO-BIAN-Service-Domain-Model/'
BASELOCALFOLDER = '/Users/alfredomunoz/Documents/GitHub/BDO-BIAN-Service-Domain-Model/'

BASELOCALFOLDER = '/Users/alfredo/Documents/GitHub/BIAN-Data-Products/'
BASELOCALFOLDER = '/Users/alfredomunoz/Documents/GitHub/BIAN-Data-Products/'
//INDEXMARKUPFOLDER = '/Users/alfredo/Documents/GitHub/BIAN-Data-Products/'
//INDEXMARKUPFOLDER = "C:/Users/085349838/Documents/GitHub/BIAN-Editor-Documentation/"

const _CONFIG = {
    pumlFolder: 'assets/images/',
    exportMarkupFolder: BASELOCALFOLDER + 'technical_designs/',
    downloadFolder: 'static/downloads/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/dataProducts",
    modelsFolderPath: BASELOCALFOLDER + 'domain_models/',
    baseModelsFolderPath: BASELOCALFOLDER + 'base_models/'
    
}
let services = [
    'CurrentAccount.json'
]

// add #newName to generate a service domain using a different name (i.e 'partyReferenceDataDirectory.json#personReferenceDataDirectory')

services = ['personReferenceDataDirectory.json']
//services = ['contactHandler.json']
// services = JSON.parse(fs.readFileSync(BASELOCALFOLDER + 'collection.json', 'utf8'))


services.forEach(_item => {
    
    const _baseModel = JSON.parse(fs.readFileSync(_CONFIG.baseModelsFolderPath + _item, 'utf8'))

    const _serviceOut = _buildISO20022EntityModel(_baseModel, _entityModel)

    const outFile = _CONFIG.modelsFolderPath + _item
    fs.writeFileSync(outFile, JSON.stringify(_serviceOut, null, 3))
    console.log('File written: ' + outFile)
})

const _technicalDesigns = []
services.forEach(_item => {
    const filePath = _CONFIG.modelsFolderPath + _item
    console.log(filePath)
    _technicalDesigns.push(technicalModel(filePath, _CONFIG),)
})

Puml_LandscapeDependencies(services,_CONFIG)
_writeScenario(_technicalDesigns, debug)


function _writeScenario(documents, config) {

    const template = Handlebars.compile(fs.readFileSync(_CONFIG.clientVersionPath + '/Puml_Technical_Design_Scenario.hbs', 'utf-8'))
    const fileContent = template({documents})

    const fileName = BASELOCALFOLDER + `/index.md`

    fs.writeFileSync(fileName, fileContent)
    console.log('Technical Design Index Page : ' + fileName)


    return fileName
}



