import fs from 'fs'

function export_schema(technicalModel, config) {


    let fileContent = 'schema, extends, property, description, type\n'

    const FILE_NAME = 'Data Product Schema'

    const _entities = []
    const _assetType = technicalModel.apis.coreApi.asset
    _addEntity('assetType')


    let more = true
    do {
        more = false
        _entities.forEach(_item => {
            if (_item.extends) {
                 //if (_item.extends == "Reconciliation") {
                 //           const debugStop = 1
                 //}
                if (_addEntity(_item.extends)) {
                    more = true
                }
            }
            if (_item.properties) {
                _item.properties.forEach(_prop => {
                    if (_prop.object) {
                        if (_prop.object == "Reconciliation") {
                            const a = 1
                        }

                        if (_addEntity(_prop.object)) {
                            more = true
                        }
                    }
                })
            }
        })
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

    _entities.forEach(_entity => {
        fileContent = fileContent + `${_entity['name']},${_extends(_entity['extends'])},,,\n`
        _entity.properties.forEach(_property => {

            fileContent = fileContent + `${_entity['name']},,${_property['name']},${_property['documentation']},${_getPropertyType(_property)}\n`

        })
        function _extends(_extends) {
            if (_extends) {
                return _extends
            } else {
                return ''
            }
        }
    })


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
    const fileName =
        config.exportMarkupFolder +
        config.schemaFolder +
        getDiagramName(technicalModel.name) +
        '.csv'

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

export { export_schema }
