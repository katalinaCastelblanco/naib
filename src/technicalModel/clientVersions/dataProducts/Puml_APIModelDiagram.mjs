import fs from 'fs'
import Handlebars from 'handlebars'

const DIAGRAM_NAME = 'API Model Diagram'
const DIAGRAM_PUML_TEMPLATE = '/Puml_APIModelDiagram.hbs'
function Puml_APIModelDiagram(technicalModel, config) {



    Handlebars.registerHelper('isRoot', function (entity) {
        switch (entity.name) {
            case 'genericArtifact':
            case 'referenceData':
            case 'assetType':

            case 'configuration': return true
            default: break
        }
        if (entity.extends && entity.extends === 'genericArtifact') return true
        return false

    })

    Handlebars.registerHelper('getObjects', function (_obj) {
        const elemn = []

        for (const [key, value] of Object.entries(_obj)) {
            value.name = key
            elemn.push(value)
        }

        return elemn
    })
    Handlebars.registerHelper('equals', function (object, reference) {
        return object === reference

    })

    Handlebars.registerHelper('prepareType', function (_atr) {
        switch (_atr.type) {
            case "object": {
                return _atr.object
            }
            case "array": {
                return `[${_atr.object}]`
            }
            case "enumeration": {
                return `ENUM [${_atr.enumValues}]`
            }
            default: {
                return _atr.type
            }
        }
        return object === reference

    })

    Handlebars.registerHelper('distinctsDependencies', function (_properties) {
        const _output = []
        if (_properties) {
            _properties.forEach(_item => {
                let _dep
                if (_item.object) {
                    if (_item.type === 'array') {
                        _dep = ' -- ' + _item.object
                    } else {
                        _dep = ' O-- ' + _item.object
                    }
                    const index = _output.findIndex(_elem => _elem === _dep)
                    if (index < 0) {
                        _output.push(_dep)
                    }

                }
            })

        }
        return _output
    })


    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))

    const fileContent = template(technicalModel, config)

    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.pumlFolder +
            getDiagramName(technicalModel.name) +
            '.puml',
        pngFile: config.pumlFolder + getDiagramName(technicalModel.name) + '.png'
    }

    fs.writeFileSync(file.pumlFile, fileContent)

    console.log('Data Model Diagram created in ' + file.pumlFile)
    return file.pngFile

    function getDiagramName(sdName) {

        //        const diagramName = 'Data Model Diagram'    
        return `${sdName}_${DIAGRAM_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }
    function _addEntity(input) {
        const _index = _entities.findIndex(_item => _item.name === input)
        if (_index > -1) return false
        const _entity = technicalModel.entities.find(_item => _item.name === input)
        if (!_entity) {
            throw new Error('Puml_DataModelDiagram.getDiagramName.001 Entity not Found', input)
        }
        _entities.push(_entity)
        technicalModel.entities.filter(_item => _item.extends === _entity.name).forEach(_item => {
            _addEntity(_item.name)

        })
        return true
    }

}

export { Puml_APIModelDiagram }
