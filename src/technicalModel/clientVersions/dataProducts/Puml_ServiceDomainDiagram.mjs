import fs from 'fs'
import Handlebars from 'handlebars'

function Puml_ServiceDomainDiagram(technicalModel, config) {

    Handlebars.registerHelper('prepareName', function(name) {
        if (name && name.length > 0) {
            return name.trim().replaceAll(' ', '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
        } else {
            return ''
        }
    })

    Handlebars.registerHelper('attributeType', function(entity, type) {
        return (entity.type === type)
    })

    Handlebars.registerHelper('getAttributeType', function(entity) {
        if (entity) {
            switch (entity.type) {
            case 'object': {return entity.object}
            case 'array': {return `[${entity.object}]`}
            case 'enumeration': {return `[${entity.enumValues}]` }
            default: {return entity.type}
            }
        } else {
            return 'NOT PROPERTY'
        }
    })

    const _entities = []
    _addEntity('controlRecord')
    _addEntity(technicalModel.roots.controlRecord.behaviorQualifierType)
    _addEntity('assetType')    
    //technicalModel.roots.controlRecord.behaviorQualifiers.forEach(_item => _addEntity(_item.name))
    technicalModel.roots.controlRecord.behaviorQualifiers.forEach(_item => _addEntity(_item.entity))
    

    const refData = _addEntity(technicalModel.roots.referenceData.root)

    technicalModel.roots.referenceData.entities.forEach(_item => _addEntity(_item.entity))

    const configurationEntity = _addEntity(technicalModel.roots.configuration.root)
    technicalModel.roots.configuration.entities.forEach(_item => _addEntity(_item.entity))

    
    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath +'/Puml_ServiceDomainDiagram.hbs', 'utf-8'))
    const input = {
        model: technicalModel,
        entities: _entities
    }
    const fileContent = template(input)

    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.pumlFolder +
            getDiagramName(technicalModel.name) +
            '.puml',
        pngFile: config.pumlFolder + getDiagramName(technicalModel.name) + '.png'
    }

    fs.writeFileSync(file.pumlFile, fileContent)

    console.log('Component model created in ' + file.pumlFile)
    return file.pngFile

    function getDiagramName(sdName) {

        const diagramName = 'Service Domain Diagram'
    
        return `${sdName}_${diagramName}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }

    function _addEntity(_entityName) {
        const _entity = technicalModel.entities.find(_item => _item.name === _entityName)
        if (_entity) { 
            _entities.push(_entity)
            return _entity
        } else {
            return null
        }
    }
}

export { Puml_ServiceDomainDiagram }
