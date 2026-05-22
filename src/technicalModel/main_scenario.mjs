import { debug } from 'console'
import fs from 'fs'
import Handlebars from 'handlebars'
import technicalModel from './clientVersions/base/index.mjs'
import { adaptV1 } from './common_modules/AdaptV1.mjs'
import { console } from 'inspector'
import { Puml_LandscapeDependencies } from './clientVersions/base/Puml_LandscapeDependencies.mjs'

//const configFile = 'src/technicalModel/reference/config.Json'

let BASELOCALFOLDER
BASELOCALFOLDER = '/Users/alfredo/Documents/GitHub/Loan-Origination-Scenario/'
BASELOCALFOLDER = '/Users/alfredomunoz/Documents/GitHub/Loan-Origination-Scenario/'

//INDEXMARKUPFOLDER = '/Users/alfredo/Documents/GitHub/BIAN-Editor-Documentation/'
//INDEXMARKUPFOLDER = "C:/Users/085349838/Documents/GitHub/BIAN-Editor-Documentation/"

const _CONFIG = {
    pumlFolder: 'assets/images/',
    exportMarkupFolder: BASELOCALFOLDER + 'technical_designs/',
    downloadFolder: 'static/downloads/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/base",
    modelsFolderPath: BASELOCALFOLDER + 'domain_models/',
    openApiFolder: 'assets/openApi/',
    glossary: "businessGlossary.json",
    apiCommonElements: "apiCommonElements.json",
    basePath: 'https://{base}/',
    demoMode: false
}
let CUSTOM_MODELS = 'customModels.json'
let BIAN_MODELS = 'bianBaseModels.json'

let SCENARIO_SEEDS = 'origination.json'
SCENARIO_SEEDS = 'onboardingCorporate.json'
SCENARIO_SEEDS = 'paymentInitiation.json'


//let scenario = 'scope.json'
//// OJO, SCRIPT PELIGROSO. NO USAR!!


const _models = JSON.parse(fs.readFileSync(BASELOCALFOLDER + CUSTOM_MODELS, 'utf8'))
const _bianModels = JSON.parse(fs.readFileSync(BASELOCALFOLDER + BIAN_MODELS, 'utf8'))

const _scenarioSeeds = JSON.parse(fs.readFileSync(BASELOCALFOLDER + SCENARIO_SEEDS, 'utf8'))

const _scenario = _buildScenario(_scenarioSeeds.seeds, _models)

const services = []
const _technicalDesigns = []

_scenario.forEach(_service => {

    const filePath = _CONFIG.modelsFolderPath + _service + '.json'
    console.log('FilePath: ' + filePath)
    let _model = _models[_service]
    if (!_model) {
        _model = _bianModels[_service]
    }
    if (!_model) {
        throw new Error(`Service ${_service} not valid`)
    }
    const _content = adaptV1(_model, null, 4)
    fs.writeFileSync(filePath, JSON.stringify(_content, null, 2))

    const _technicalModel = technicalModel(filePath, _CONFIG)
    _technicalDesigns.push(_technicalModel)

    services.push(_service)
})


//escribe una lista de todos los servicios generados
const files = []
let entries = fs.readdirSync(_CONFIG.modelsFolderPath, { withFileTypes: true })

for (let entry of entries) {
    files.push(entry.name)
}
fs.writeFileSync(_CONFIG.modelsFolderPath + "collection.json", JSON.stringify(files, null, 4))

const _files = services.map(_item => _item + '.json')
const _scenarioDiagramName = Puml_LandscapeDependencies({services: _files, name: _scenarioSeeds.name} , _CONFIG)
_writeScenario(_technicalDesigns, _scenarioDiagramName)


function _writeScenario(documents, _scenarioDiagramName) {

    const template = Handlebars.compile(fs.readFileSync(_CONFIG.clientVersionPath + '/Puml_Technical_Design_Scenario.hbs', 'utf-8'))
    const fileContent = template({ documents, name:_scenarioSeeds.name, scenarioDiagram:_scenarioDiagramName})

    const fileName = BASELOCALFOLDER + `/${_scenarioSeeds.name.replaceAll(' ',"_")}.md`

    fs.writeFileSync(fileName, fileContent)
    console.log('Technical Design Index Page : ' + fileName)


    return fileName
}

function _buildScenario(_seeds, _models) {



    const _scenario = _seeds
    let addedService = true
    do {
        addedService = false
        _scenario.forEach(element => {
            if (element == 'salesAgreementforCorporateCreditProduct') {
                const a = 1
            }
            let _service = _models[element]
            if (!_service) {
                _service = _bianModels[element]
                if (!services) {
                    throw new Error(`Service ${_service} not valid`)
                }
            }

            for (const _dep of _service.dependencies) {
                if (_dep.name === 'externalDependency1') return
                if (!_scenario.includes(_dep.service)) {
                    if (!_models[_dep.service] && !_bianModels[_dep.service]) {
                        console.log(`Service ${_dep.service} not in model. Considered External Service`)
                    } else {
                        addedService = true
                        _scenario.push(_dep.service)
                    }
                }
            }

        })
    } while (addedService == true)
    return _scenario
}


