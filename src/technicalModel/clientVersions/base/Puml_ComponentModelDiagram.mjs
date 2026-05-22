import fs from 'fs'
import Handlebars from 'handlebars'


function puml_ComponentModelDiagram(technicalModel, config) {

    Handlebars.registerHelper('prepareName', function (name) {
        if (name && name.length > 0) {
            return name.trim().replaceAll(' ', '_').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase()
        } else {
            return ''
        }
    })

    
    Handlebars.registerHelper('itemsIn', function (_obj) {
        const objectsIn = []
        if (_obj) {
            for (const [key, value] of Object.entries(_obj)) {
                const _elem = {
                    name: key,
                    object: value
                }
                objectsIn.push(_elem)
         }
        }
        return objectsIn
    })
    //Handlebars.registerHelper('interfaceType', function (type, interf) {
    //    return (interf.type === type)
    //})

    /*
    const _apis = []

    if (technicalModel.apis.coreAPi) {
        Object.keys(technicalModel.apis).forEach(_key => {
            const _item = technicalModel.apis[_key]
            const _api = {
                name: _item.name,
            }
            if (_item.actionTerms) {
                Object.keys(_item.actionTerms).forEach(_term => {
                    const _action = {
                        term: _term,
                        service: _item.actionTerms[_term].service
                    }
                    _api.actionTerms.push(_action)
                })
            }
            _apis.push(_api)
        })
    }
    technicalModel.apis = _apis
    */
    technicalModel.components = []
    technicalModel.domainServices.forEach(_sd => {
        let _componentName
        if (_sd.associatedToQualifier) {
            _componentName = _sd.associatedToQualifier
        } else {
            _componentName = 'core domain'
        }

        _addToComponent(_sd, _componentName, 'service')

        if (_sd.dependencies && _sd.dependencies.length > 0) {

            _sd.dependencies.forEach(_dep => {

                const _adapter = _findAdapter(_dep)
                if (_adapter && _adapter !== null) {
                    _addToComponent(_adapter, _componentName, 'adapter')
                } else {
                    const _service = _findService(_dep)
                    if (_service && _service !== null) {
                        _addToComponent(_service, _componentName, 'service')
                    }
                }
            })
        }

    })
    //technicalModel.integrationAdapters.forEach(_ia => {
    //    if (_ia.associatedToQualifier) { _addToComponent(_ia, 'adapter')}
    //})

    function _addToComponent(_service, _componentName, _type) {

        const _index = technicalModel.components.findIndex(_item => _componentName === _item.name)
        if (_index < 0) {
            const _newComponent = {
                name: _componentName,
                services: [],
                adapters: []
            }
            switch (_type) {
                case 'service': {
                    _newComponent.services.push(_service)

                    break
                }
                case 'adapter': {
                    _newComponent.adapters.push(_service)
                    break
                }
            }
            technicalModel.components.push(_newComponent)
        } else {
            switch (_type) {
                case 'service': {
                    technicalModel.components[_index].services.push(_service)
                    break
                }
                case 'adapter': {
                    technicalModel.components[_index].adapters.push(_service)
                    break
                }
            }

        }
    }

    function _findAdapter(_input) {
        const _adapter = technicalModel.integrationAdapters.find(_item => _item.name === _input)

        if (_adapter && _adapter !== null) {
            return _adapter
        }
    }
    function _findService(_input) {
        const _service = technicalModel.domainServices.find(_item => _item.name === _input)
        if (_service && _service !== null) {
            return _service
        }
    }

    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + '/Puml_ComponentModelDiagram.hbs', 'utf-8'))
    const fileContent = template(technicalModel)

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
        return `${sdName}_component_model`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }
}

export { puml_ComponentModelDiagram }
