import fs from 'fs'
import Handlebars from 'handlebars'
import { handleBarsHelpers } from '../../common_modules/Puml_CommonScripts.mjs'



function export_SQLschema(technicalModel, config) {


    handleBarsHelpers()

    const FILE_NAME = 'Data Product Schema'
    const DIAGRAM_PUML_TEMPLATE = '/export_sql_schema.hbs'


    Handlebars.registerHelper('translatePropertyType', function (_object) {
        let reference
        if (_object.object) reference = _object.object
        if (_object.reference) reference = _object.reference
        if (_object.contextReference) reference = _object.contextReference

        switch (_object.type) {
            case 'string': {
                return 'TEXT'
            }
            case 'integer': {
                return 'INTEGER'
            }
            case 'number': {
                return 'DECIMAL'
            }
            case 'decimal': {
                return 'DECIMAL'
            }
            case 'object': {
                return 'INTEGER'
                //return `INTEGER REFERENCES ${reference}(Id)`
                //return _javaName(_object.object, 'translatePropertyType') + 'Reference'
            }
            case 'array': {
                //return `INTEGER[] REFERENCES ${reference}(Id)`
                //return _javaName(_object.object, 'translatePropertyType') + 'Reference'
                return
            }

            case 'timestamp': {
                return "TIMESTAMP"
            }
            case 'date': {
                return "DATE"
            }
            case 'enumeration': {
                return
                //return _javaName(_object.name + javaTemplateConfig.enumeration.nameSufix, 'translatePropertyType')
            }
            default: {
                return _object.type
            }
        }
        
    })

    const _entities = []
    const _assetType = technicalModel.apis.coreApi.asset
    _addEntity('assetType')


    let more = true
    do {
        more = false
        for (const _item of _entities) {
            if (_item.extends) {
                //if (_item.extends == "Reconciliation") {
                //           const debugStop = 1
                //}
                if (_addEntity(_item.extends)) {
                    more = true
                }
            }
            _item.properties = _item.properties.filter(_prop => {
                if (_prop.contextReference) {
                    return false
                } else {
                    return true
                }
            })
            if (_item.properties) {
                for (const _prop of _item.properties) {
                    if (_prop.object) {
                        if (_addEntity(_prop.object)) {
                            more = true
                        }
                    }
                }
            }
        }
        _entities.forEach(_ent => {
            technicalModel.entities.filter(_item => _item.extends === _ent.name).forEach(_item => {
                //if (_item.name == "Reconciliation") {
                //    const debugStop = 1
                //}
                if (_addEntity(_item.name)) {
                    more = true
                }

            })
        })

    } while (more)




    function _addEntity(input) {
        if (input === _assetType) input = 'assetType'
        const _index = _entities.findIndex(_item => _item.name === input)
        if (_index > -1) return false
        const _entity = technicalModel.entities.find(_item => _item.name === input)
        if (!_entity) {
            throw new Error(`export schema: Entity ${input} not Found`)
        }
        for (const _property of _entity.properties) {
            if (_property.object && _property.object === 'asset Type') _property.object = _assetType
        }
        _entities.push(_entity)

        technicalModel.entities.filter(_item => _item.extends === _entity.name).forEach(_item => {
            _addEntity(_item.name)

        })
        return true

    }

    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))

    const fileContent = template({ entities: _entities })

    const fileName =
        config.exportMarkupFolder +
        config.schemaFolder + 'SQL_' +
        getDiagramName(technicalModel.name) +
        '.txt'

    fs.writeFileSync(fileName, fileContent)

    console.log('File created in ' + fileName)
    return fileName

    function getDiagramName(sdName) {

        //        const diagramName = 'Data Model Diagram'    
        return `${sdName}_${FILE_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }

    function _getPropertyType(_prop) {
        switch (_prop.type) {
            case 'object': {
                if (_prop.object) return _prop.object
                if (_prop.reference) return `REF: ${_prop.reference}`
                if (_prop.contextReference) return `CONTEXT REF: ${_prop.contextReference}`
            }
            case 'array': {
                if (_prop.object) return `[${_prop.object}]`
                if (_prop.reference) return `[REF: ${_prop.reference}]`
                if (_prop.contextReference) return `[CONTEXT REF:${_prop.contextReference}]`
                if (_prop.arrayType) return `[${_prop.arrayType}]`
            }
            case 'enum': {
                return `[${_prop.enumValues}]`
            }
            default: {
                return _prop.type
            }
        }
    }
}

export { export_SQLschema }
