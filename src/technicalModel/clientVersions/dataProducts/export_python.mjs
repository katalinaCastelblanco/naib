import fs from 'fs'
import Handlebars from 'handlebars'
import { handleBarsHelpers, _javaName } from '../../common_modules/Puml_CommonScripts.mjs'

const DIAGRAM_NAME = 'pythonApi'


function export_python(_dataProduct, config) {

    handleBarsHelpers()

    const FILE_NAME = 'python'
    const DIAGRAM_PUML_TEMPLATE = '/export_python.hbs'


    Handlebars.registerHelper('translatePropertyType', function (_object) {

        switch (_object.type) {
            case 'string': {
                return 'str'
            }
            case 'integer': {
                return 'int'
            }
            case 'number': {
                return 'float'
            }
            case 'decimal': {
                return 'float'
            }
            case 'object': {
                if (_object.object) return _javaName(_object.object)
                if (_object.reference) return 'ObjectReference'
                if (_object.contextReference) return 'ObjectReference'
                break
            }
            case 'array': {
                if (_object.object) return _javaName(_object.object)
                if (_object.reference) return 'ObjectReference'
                if (_object.contextReference) return 'ObjectReference'
                if (_object.arrayType) return 'str'
                break
            }
            case 'timestamp': {
                return "datetime"
            }
            case 'date': {
                return "date"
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
    const _assetType = _dataProduct._assetType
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
            _dataProduct.entities.filter(_item => _item.extends === _ent.name).forEach(_item => {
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
        const _entity = _dataProduct.entities.find(_item => _item.name === input)
        if (!_entity) {
            throw new Error(`export schema: Entity ${input} not Found`)
        }
        for (const _property of _entity.properties) {
            if (_property.object && _property.object === 'assetType') _property.object = _assetType
        }
        _entities.push(_entity)

        _dataProduct.entities.filter(_item => _item.extends === _entity.name).forEach(_item => {
            _addEntity(_item.name)

        })
        return true

    }

    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))


    const _templateInput = {
        entities: _shortEntities(_entities),
        imports: [] // not used yet
    }

    const fileContent = template(_templateInput)

    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.pythonFolder +
            getDiagramName(_dataProduct.name) +
            '.py',
        pngFile: config.pythonFolder + getDiagramName(_dataProduct.name) + '.py'
    }

    fs.writeFileSync(file.pumlFile, fileContent)
    // fs.writeFileSync(file.pumlFile, JSON.stringify(_SPEC, null, 3))

    console.log(`${DIAGRAM_NAME} created in ` + file.pumlFile)
    return file.pngFile

    function getDiagramName(sdName) {
        return `${sdName}_${DIAGRAM_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }

    function _shortEntities(_entities) {

        const _shorted = []
        const _dependencies = _entities.map(e => ({ entity: e, deps: findDependencies(e), included: false }));

        let completed = false
       
        do {

            completed = true
            for (const _entry of _dependencies) {
                if (_entry.included === false) {
                    let _include = true
                    for (const _dep of _entry.deps) {
                        const index = _shorted.findIndex(_item => _item.name === _dep)
                        if (index < 0) _include = false
                    }
                    if ( _include === true) {
                     _shorted.push(_entry.entity)
                     _entry.included = true
                    } else {
                        completed = false
                    }
                }
            }

        } while (completed === false)

        function findDependencies(_ent) {
            const _deps = []
            if (_ent.extends) _deps.push(_ent.extends)
            _ent.properties.forEach(_prop => {
                if (_prop.object) _deps.push(_prop.object)
            })
            return _deps
        }
        return _shorted
    }
}

export { export_python }
