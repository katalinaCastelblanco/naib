import fs from 'fs'
import Handlebars from 'handlebars'
const DIAGRAM_NAME = 'Service Overview Diagram'
const DIAGRAM_PUML_TEMPLATE = '/Puml_ServiceOverviewDiagram.hbs'
function Puml_ServiceOverviewDiagram(domainModel, config) {

    Handlebars.registerHelper('findLabel', function (_type, _name) {
        switch (_type) {
            case 'entity': {
                const obj = domainModel.entities.find(item => item.name === _name)
                if (obj) {
                    if (obj.label) return obj.label
                    return obj.name
                }
                break
            }
            case 'qualifier': {
                const obj = domainModel.controlRecord.behaviorQualifiers.find(item => item.name === _name)
                if (obj) {
                    if (obj.label) return obj.label
                    return obj.name
                }
                break
            }
            case 'dependency': {
                let obj = domainModel.dependencies.find(item => item.name === _name)

                if (obj) {
                    if (obj.label) return obj.label
                    return obj.name
                }
                break
            }
            default: {
                return _name
            }
        }
    })


    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))

    const fileContent = template(domainModel)

    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.pumlFolder +
            getDiagramName(domainModel.name) +
            '.puml',
        pngFile: config.pumlFolder + getDiagramName(domainModel.name) + '.png'
    }

    fs.writeFileSync(file.pumlFile, fileContent)

    console.log('Component model created in ' + file.pumlFile)
    return file.pngFile

    function getDiagramName(sdName) {

        return `${sdName}_${DIAGRAM_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }

}

export { Puml_ServiceOverviewDiagram }
