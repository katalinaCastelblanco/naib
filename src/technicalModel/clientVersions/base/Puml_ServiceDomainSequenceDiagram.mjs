import fs from 'fs'
import Handlebars from 'handlebars'


function Puml_ServiceDomainSequenceDiagram(technicalModel, config) {

    Handlebars.registerHelper('prepareName', function (name) {
        if (name && name.length > 0) {
            return name.trim().replaceAll(' ', '_').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase()
        } else {
            return ''
        }
    })


    Handlebars.registerHelper('interfaceType', function (type, interf) {
        return (interf.type === type)
    })

    const _elements = []
    const _model = {
        apis: [],
        components: [],
        externalDependencies: []
    }

    _addElements(technicalModel.apis, 'apis')
    _addElements(technicalModel.externalDependencies, 'externalDependencies')
    _addElements(technicalModel.integrationAdapters, 'integrationAdaptors')
    _addElements(technicalModel.domainServices, 'services')

    function _addElements(_inputArray, _type) {
        var _componentName = ''
        _inputArray.forEach(_item => {
            const _element = {
                name: _item.name,
                label: _item.label,
                dependencies: []
            }
            if (_item.associatedToQualifier) {
                _componentName = _addComponent(_item.associatedToQualifier)
            } else {
                _componentName = _addComponent("common")
            }
            if (!_element.label) { _element.label = _element.name }

            if (_item.dependencies && _item.dependencies.length > 0) {
                for (const _dep of _item.dependencies) {
                    const _depObject = _elements.find(_i => _i.name === _dep)
                    if (_depObject) {
                        _element.dependencies.push(_depObject)
                    }
                }
            }
            _elements.push(_element)

            switch (_type) {
                case 'apis': {
                    _AddToArray(_model.apis, _element)
                    break
                }
                case 'externalDependencies': {
                    _AddToArray(_model.externalDependencies, _element)
                    break
                }

                case 'integrationAdaptors': {
                    const _compIndex = _model.components.findIndex(_item => _item.name === _componentName)
                    _model.components[_compIndex].adapters.push(_element)
                    break
                }
                case 'services': {
                    const _compIndex = _model.components.findIndex(_item => _item.name === _componentName)
                    _model.components[_compIndex].services.push(_element)
                    break
                }
            }

        })
    }
    function _AddToArray(_array, _elem) {
        const _index = _array.findIndex(_item => _item.name === _elem.name)
        if (_index < 0) {
            _array.push(_elem)
        }
    }

    //technicalModel.integrationAdapters.forEach(_ia => {
    //    if (_ia.associatedToQualifier) { _addToComponent(_ia, 'adapter')}
    //})

    function _addComponent(_componentName) {

        let _index = _model.components.findIndex(_item => _componentName === _item.name)
        if (_index < 0) {
            const _newComponent = {
                name: _componentName,
                services: [],
                adapters: [],
                flows: []
            }
            _model.components.push(_newComponent)
        }
        return _componentName
    }


        const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + '/Puml_ServiceDomainSequenceDiagram.hbs', 'utf-8'))
        const fileContent = template(technicalModel)
        const _diagramName = getDiagramName(technicalModel.name)
        const file = {
            pumlFile:
                config.exportMarkupFolder +
                config.pumlFolder +
                _diagramName +
                '.puml',
            pngFile: config.pumlFolder + _diagramName + '.png'
        }

        fs.writeFileSync(file.pumlFile, fileContent)
        
        console.log('Sequence diagram  created in ' + file.pumlFile)

    return file.pngFile

    function getDiagramName(sdName) {
        return `${sdName}_sequence_diagram`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }
}

export { Puml_ServiceDomainSequenceDiagram }
