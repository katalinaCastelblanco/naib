import fs from 'fs'

function Puml_ServiceLandscapeDiagram(inputModel, config) {
    var debug = config.debug
    var FunctionName = 'Puml_ServiceLandscapeDiagram'
    const DiagramName = 'Service Landscape'
    console.log(FunctionName, 'Start. Model name', inputModel.name)
    console.log(FunctionName, 'Debug is set to', debug)

    var fileContent = `@startuml
skinparam groupInheritance 2
header ${inputModel.name}
title ${DiagramName}
hide methods
!include <archimate/Archimate>
${componentList(inputModel.serviceDomains)}
@enduml`

    function componentList(serviceDomains) {
        var index = 0
        if (serviceDomains && serviceDomains.length > 0) {
            var text = ''
            serviceDomains.forEach(item => {
                text = text.concat(`Component SD${++index} as "${item.name}"\n`)
            })
            return text
        } else {
            return `\nNo Service Domain found in the model\n`
        }
    }

    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.pumlFolder +
            SLDiagramName(inputModel.name) +
            '.puml',
        pngFile: config.pumlFolder + SLDiagramName(inputModel.name) + '.png'
    }
    debug ? console.log(FunctionName, 'writeFile', file.pumlFile) : true

    fs.writeFileSync(file.pumlFile, fileContent)

    return file.pngFile
}

function SLDiagramName(modelName) {
    return modelName
        .concat(' Service Landscape Diagram')
        .replaceAll(' ', '_')
        .replaceAll('-', '_')
        .toLowerCase()
}

export { Puml_ServiceLandscapeDiagram }
