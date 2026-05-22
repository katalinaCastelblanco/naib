import fs from 'fs'
import Handlebars from 'handlebars'

const DIAGRAM_NAME = 'Data Model Diagram'
const DIAGRAM_PUML_TEMPLATE = '/Puml_DataModelDiagram.hbs'

let _roots = []
function Puml_DataModelDiagram(technicalModel, config) {

    Handlebars.registerHelper('isRoot', function (entity) {

        if (_roots.includes(entity.name)) return true
        
        if (entity.extends && entity.extends === 'genericArtifact') return true
        return false

    })

    Handlebars.registerHelper('getDependencies', function (entities) {
        const _rels = []

        entities.forEach(_item => {
            if (_item.extends) _addRel('extends', _item.name, _item.extends)
            if (_item.properties) {
                _item.properties.forEach(_prop => {
                    if (_prop.object) _addRel('requires', _item.name, _prop.object)
                })
            }
        }

        )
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
        entities: _entities,
        controlRecord: 'controlRecord',
        referenceData: [],
        configuration: []
    }
    technicalModel.roots.configuration.entities.forEach(_item => {
        _addEntity(_item.entity),
        _model.configuration.push(_item.entity)
        _roots.push(_item.entity)
    })

    technicalModel.roots.referenceData.entities.forEach(_item => {
        _addEntity(_item.entity),
        _model.referenceData.push(_item.entity),
        _roots.push(_item.entity)

    })
    _roots.push('controlRecord')
    _roots.push('assetType')

    _addEntity('controlRecord')
    _addEntity('assetType')

    technicalModel.roots.controlRecord.behaviorQualifiers.forEach(_item => {
        _addEntity(_item.entity)
    })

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


    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + DIAGRAM_PUML_TEMPLATE, 'utf-8'))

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
        return `${sdName}_${DIAGRAM_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }
    function _addEntity(input) {
        const _index = _entities.findIndex(_item => _item.name === input)
        if (_index > -1) return false
        const _entity = technicalModel.entities.find(_item => _item.name === input)
        if (!_entity) {
            // throw new Error('Puml_DataModelDiagram.getDiagramName.001 Entity not Found', input)
        } else {
            _entities.push(_entity)

            technicalModel.entities.filter(_item => _item.extends === _entity.name).forEach(_item => {
                _addEntity(_item.name)
                
            })
            return true
        }
        
    }

}

export { Puml_DataModelDiagram }
