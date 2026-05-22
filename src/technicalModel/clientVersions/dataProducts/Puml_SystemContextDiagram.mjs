import fs from 'fs'
import Handlebars from 'handlebars'
const DIAGRAM_NAME = 'System Context Diagram'
const DIAGRAM_PUML_TEMPLATE = '/Puml_SystemContextDiagram.hbs'

function Puml_SystemContextDiagram(technicalModel, config) {

    Handlebars.registerHelper('itemsIn', function (_obj) {
        const objectsIn = []
        if (_obj) {
            for (const [key, value] of Object.entries(_obj)) {
                const _elem = {
                    name: key,
                    object: value
                }
                objectsIn.push(_elem)
            }
        }
        return objectsIn
    })


    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))

    const fileContent = template(technicalModel)

    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.pumlFolder +
            getDiagramName(technicalModel.name) +
            '.puml',
        pngFile: config.pumlFolder + getDiagramName(technicalModel.name) + '.png'
    }

    fs.writeFileSync(file.pumlFile, fileContent)

    console.log(`${DIAGRAM_NAME} created in ` + file.pumlFile)
    return file.pngFile

    function getDiagramName(sdName) {

        //        const diagramName = 'Data Model Diagram'    
        return `${sdName}_${DIAGRAM_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }
}

export {Puml_SystemContextDiagram}
