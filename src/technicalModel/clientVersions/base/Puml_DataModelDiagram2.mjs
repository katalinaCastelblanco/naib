import fs from 'fs'
import Handlebars from 'handlebars'
import { _puml_ExecuteApiDeclaration } from '../../common_modules/Puml_CommonScripts.mjs'

const DIAGRAM_NAME = 'Data Model Diagram'
const DIAGRAM_PUML_TEMPLATE = '/Puml_DataModelDiagram.hbs'
function Puml_DataModelDiagram(technicalModel, config) {

    const _entities = {}

    technicalModel.entities.forEach(_item => {

        //        if (_item.name === 'createControlRecord_Input') {
        //           console.log("details of", _item.name, _item)
        //      }

        const _newItem = {}

        const _properties = []
        if (_item.properties) _item.properties.forEach(_elem => _properties.push(_elem))
        if (_item.extends) {
            const _extendendProperties = _extendEntity(_item.extends)
            _extendendProperties.forEach(_elem => _properties.push(_elem))
        }

        _properties.forEach(_prop => {
            _newItem[_prop.name] = _prop.type
            if (!_prop.type) {
                throw new Error(`Missing properties in item ${_item.name} - ref.Puml_DataModelDiagram.21`)
            }
            switch (_prop.type) {
                case 'array': {
                    _newItem[_prop.name] = [{ object: _prop.object }]
                    break
                }
                case 'object': {
                    _newItem[_prop.name] = { object: _prop.object }
                    break
                }
                case 'enumeration': {
                    _newItem[_prop.name] = `[${_prop.enumValues.replaceAll(" ", "").split(".")}]`
                    break
                }
                default: {
                    _newItem[_prop.name] = _prop.type
                }
            }
        })

        function _extendEntity(_extends) {
            const _extedendProperties = []
            let _extensions = true
            let _extendedEntityId = _extends
            do {
                const _extendEntity = technicalModel.entities.find(_item => _item.name === _extendedEntityId)
                if (_extendEntity) {
                    if (!_extendEntity.extends) {
                        _extensions = false
                    } else {
                        _extendedEntityId = _extendEntity.extends
                    }
                    if (_extendEntity.properties) _extendEntity.properties.forEach(_prop => _extedendProperties.push(_prop))
                } else {
                    throw new Error(`Entity Not found: ${_extendedEntityId} - ref._extendEntity.1`)
                }
            } while (_extensions)

            return _extedendProperties
        }

        _entities[_item.name] = _newItem
    })


    for (const [entityKey, entityValue] of Object.entries(_entities)) {
        for (const [propKey, propValue] of Object.entries(entityValue)) {
            if (propValue.object) {
                const _obj = _entities[entityKey]
                _obj[propKey] = _entities[propValue.object]
            }
            if (Array.isArray(propValue)) {
                const _obj = _entities[entityKey]
                _obj[propKey] = [_entities[propValue[0].object]]
            }

        }
    }


    const _cr = {
        controlRecord: _entities[technicalModel.roots.controlRecord.entity],
        refData: _entities[technicalModel.roots.referenceData.root],
        configuration: _entities[technicalModel.roots.configuration.root]
    }

    //const fileContent = template(input)

    const fileContent = `
@startuml
'https://plantuml.com/component-diagram
title ${technicalModel.label}
header Data Model Diagram

@startjson
    ${JSON.stringify(_cr, null, 3)}
@endjson
`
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

}

export { Puml_DataModelDiagram }
