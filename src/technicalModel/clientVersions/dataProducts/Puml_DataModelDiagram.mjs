import fs from 'fs'
import Handlebars from 'handlebars'



const DIAGRAM_NAME = 'Data Model Diagram'
const DIAGRAM_PUML_TEMPLATE = '/Puml_DataModelDiagram.hbs'
const DIAGRAM_PUML_TEMPLATE_CONTEXT = '/Puml_DataModelDiagram_context.hbs'


function Puml_DataModelDiagram(technicalModel, config, _SCOPE, _context) {

    const _assetType = technicalModel.apis.coreApi.asset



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


    Handlebars.registerHelper('propertyType', function (_prop) {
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
    });

    Handlebars.registerHelper('excludeProperties', function (properties, ...values) {
        const filtered = properties.filter(_prop => {
            if (_prop.contextReference && values.includes('contextReference')) {
                return false
            }
            return true
        })
        return filtered
    });

    Handlebars.registerHelper('includeProperties', function (properties, ...values) {
        const filtered = properties.filter(_prop => {
            if (_prop.contextReference && values.includes('contextReference')) {
                return true
            }
            return false
        })
        return filtered
    });

    Handlebars.registerHelper('getDependenciesExcluding', function (entities, ...values) {
        const _rels = []


        entities.forEach(_item => {
            if (_item.extends) _addRel('extends', _item.name, _item.extends)
            if (_item.properties) {
                const filtered = _item.properties.filter(_prop => {
                    if (_prop.contextReference && values.includes('contextReference')) {
                        return false
                    }
                    if (_prop.reference && values.includes('reference')) {
                        return false
                    }
                    if (_prop.object && values.includes('object')) {
                        return false
                    }
                    if (_prop.reference && _domainEntity(_prop.reference)) return false
                    if (_prop.contextReference && _domainEntity(_prop.contextReference)) return false

                    return true
                }).filter(_prop => {
                    if (_prop.object === 'currencyAmount') {
                        return false
                    } else {
                        return true
                    }
                })
                filtered.forEach(_prop => {

                    if (_prop.object) _addRel('requires', _item.name, _prop.object)
                    if (_prop.reference) _addRel('requires', _item.name, _prop.reference)
                    if (_prop.contextReference) _addRel('inContextOf', _item.name, _prop.contextReference)
                })
            }
        })

        function _domainEntity(_entity) {
            const _index = technicalModel.entities.findIndex(_item => _item.name === _entity)
            if (_index > -1) return true
            return false
        }

        function _addRel(_type, _source, _target) {
            const _index = _rels.findIndex(_item => (_item.source === _source && _item.target === _target && _item.type === _type))
            if (_index < 0) {
                const _rel = {
                    type: _type,
                    source: _source,
                    target: _target
                }
                _rels.push(_rel)
            }
        }

        return _rels

    })
    Handlebars.registerHelper('equals', function (object, reference) {
        return object === reference

    })
    const _entities = []
    const _model = {
        label: technicalModel.label,
        scope: _SCOPE,
        entities: _entities,
        //controlRecord: 'controlRecord',
        //referenceData: technicalModel.roots.referenceData.root,
        //configuration: technicalModel.roots.configuration.root
    }
    //_addEntity('controlRecord')
    _addEntity('assetType')

    //_addEntity(technicalModel.roots.configuration.root)
    //_addEntity(technicalModel.roots.referenceData.root)
    //technicalModel.roots.controlRecord.behaviorQualifiers.forEach(_item => {
    //    _addEntity(_item.entity)
    //})

    _entities.forEach(_ent => {
        technicalModel.entities.filter(_item => _item.extends === _ent.name).forEach(_item => {
            _addEntity(_item.name)

        })
    })


    let more = true
    do {
        more = false
        _entities.forEach(_item => {
            if (_item.extends) {
                if (_item.extends === _assetType) _item.extends = 'assetType'
            
                if (_addEntity(_item.extends)) {
                    more = true
                }
            }
            if (_item.properties) {
                _item.properties.forEach(_prop => {
                    if (_prop.object) {
                        if (_addEntity(_prop.object)) {
                            more = true
                        }
                    }
                })
            }
        })

    } while (more)

    let template
    if (_context == true) {
        template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE_CONTEXT, 'utf-8'))
    } else {
        template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))

    }
    const fileContent = template(_model)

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
        let contextName = ''
        if (_context === true) {
            contextName = '_' + _context
        }
        return `${sdName}_${DIAGRAM_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase().concat(`_${_SCOPE}${contextName}`)
    }
    function _addEntity(input) {
        const _index = _entities.findIndex(_item => _item.name === input)
        if (_index > -1) return false
        const _entity = technicalModel.entities.find(_item => _item.name === input)
        if (!_entity) {
            // throw new Error('Puml_DataModelDiagram.getDiagramName.001 Entity not Found', input)
        } else {
            _entities.push(_entity)

            let _entityName = _entity.name
            if (_entityName === 'assetType') _entityName = _assetType
            
            technicalModel.entities.filter(_item => _item.extends === _entityName).forEach(_item => {
                _addEntity(_item.name)

            })
            return true
        }

    }

}

export { Puml_DataModelDiagram }
