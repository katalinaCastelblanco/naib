import fs from 'fs'
import Handlebars from 'handlebars'
let DIAGRAM_NAME = 'Service Landscape Dependency Diagram'
const DIAGRAM_PUML_TEMPLATE = '/Puml_LandscapeDependencies.hbs'


function Puml_LandscapeDependencies(_scenario, config) {
   
    const _services = _scenario.services
    if (_scenario.name) DIAGRAM_NAME = `${_scenario.name} Dependency Diagram`

    const _domainModels = {
        services: []
    }

    _services.forEach(_item=> {
        const filePath = config.modelsFolderPath + _item
        console.log('readfile : ' + filePath)
        _domainModels.services.push(JSON.parse(fs.readFileSync(filePath, 'utf8')))
    })

    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))

    const fileContent = template(_domainModels)

    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.pumlFolder +
            getDiagramName() +
            '.puml',
        pngFile: config.pumlFolder + getDiagramName() + '.png'
    }

    fs.writeFileSync(file.pumlFile, fileContent)

    console.log(`${DIAGRAM_NAME} created in ` + file.pumlFile)
    return file.pngFile

    function getDiagramName() {

        //        const diagramName = 'Data Model Diagram'    
        return DIAGRAM_NAME.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }
}

export {Puml_LandscapeDependencies}