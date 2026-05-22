import { debug } from 'console'
import fs from 'fs'
import Handlebars from 'handlebars'
import technicalModel from './clientVersions/base/index.mjs'
import { Puml_LandscapeDependencies } from './clientVersions/base/Puml_LandscapeDependencies.mjs'

let BASELOCALFOLDER
//BASELOCALFOLDER = '/Users/alfredo/Documents/GitHub/BIAN-cajamar_api_models-Documentation/'
//BASELOCALFOLDER = '/Users/alfredomunoz/Documents/GitHub/cajamar_api_models/'
BASELOCALFOLDER = "C:/Users/JorgeLuisCastilloOrd/Documents/CoC/Cajamar/api_models/"
// BASELOCALFOLDER = "C:/Users/ElenaOrtega/Documents/GitHub/api_models/"

const _CONFIG = {
    scenaryName: 'Cajamar Sprint 1',
    pumlFolder: 'assets/images/',
    openApiFolder: 'assets/openApi/',
    exportMarkupFolder: BASELOCALFOLDER + 'technical_designs/',
    downloadFolder: 'static/downloads/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/base",
    modelsFolderPath: BASELOCALFOLDER + 'domain_models/Versiones avanzadas/',
    glossary: "businessGlossary.json",
    apiCommonElements: "apiCommonElements.json",
    basePath: 'https://{base}/',
    demoMode: false

}
let services  
//=[
//    'PaymentInitiation.json'
//]

services = JSON.parse(fs.readFileSync(BASELOCALFOLDER + 'collection.json', 'utf8'))

const _technicalDesigns = []
services.forEach(_item => {
    const filePath = _CONFIG.modelsFolderPath + _item
    console.log(filePath)
    _technicalDesigns.push(technicalModel(filePath, _CONFIG),)
})

const _scenarioDiagramName = Puml_LandscapeDependencies({services, name: _CONFIG.scenaryName} , _CONFIG)

_writeScenario(_technicalDesigns, _scenarioDiagramName)

function _writeScenario(documents, _diagramName) {

    const template = Handlebars.compile(fs.readFileSync(_CONFIG.clientVersionPath + '/Puml_Technical_Design_Scenario.hbs', 'utf-8'))
    const fileContent = template({ documents, name: _CONFIG.scenaryName , scenarioDiagram:_diagramName})

    const fileName = BASELOCALFOLDER + `/index.md`

    fs.writeFileSync(fileName, fileContent)
    console.log('Technical Design Index Page : ' + fileName)


    return fileName
}



