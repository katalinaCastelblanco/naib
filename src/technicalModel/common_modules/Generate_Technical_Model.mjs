import fs from 'fs';
import { getPatternConfiguration } from '../reference/patternConfigurations.mjs'

function GenerateTechnicalModel(_serviceDomain, config, _entityModel, _providedServiceModel, _eventModel) {


    var debug = config.debug
    const _functionName = 'GenerateTechnicalModel'
    console.log(_functionName, 'Start. Model name', _serviceDomain.name);
    console.log(_functionName, 'Debug is set to', debug)

    const CONFIGURATION_ENTITY = 'configuration'
    //const ASSETTYPE_ENTITY = 'assetType'
    const REFERENCEDATA_ENTITY = 'referenceData'
    const CONTEXTDATA_ENTITY = 'contextData'
    const QUERYPARAM_ENTITY = 'retrieveAllQuery'
    const GETCONTEXTDATA_SERVICE = 'getContextData'
    const SERVICEINTERFACEINPUT_ENTITY = 'serviceInterfaceInput'
    const DATAADAPTORMODEL_SERVICE = 'dataAdaptorModel'
    const EVENTADAPTORMODEL_SERVICE = 'eventAdaptorModel'
    const APIADAPTORMODEL_SERVICE = 'APIAdaptorModel'
    const ADHOCADAPTORMODEL_SERVICE = 'adHocAdaptorModel'
    const INTEGRATIONADAPTORMODEL_SERVICE = 'integrationAdaptorModel'
    const EVENTEMITERADAPTOR_SERVICE = 'eventEmiterAdaptorModel'


    const BACKENDADAPTORMODEL_SERVICE = 'backendAdaptorModel'

    const _dependencyArray = []
    const _externalDependencies = []
    const _eventArray = []
    const _configurationApiSchemas = {}
    const _confApiSchemas = {}
    const _refDataSchemas = {}
    let _assetType
    const _patternName = _serviceDomain.pattern
    const _pattern = getPatternConfiguration(_patternName)
    const _bqObjectName = _pluralize(_pattern.behaviorQualifierType);

    // const _bqEntity = _buildBehaviorQualifierEntity(_bqObjectName, _serviceDomain.controlRecord.behaviorQualifiers)

    // _serviceDomain.entities.push(bqEntity)

    const _controlRecordPathParam = 'controlRecordId'
    const _behaviorQualifierPathParam = 'behaviorQualifierId'
    const _coreApiSchemas = {
        'controlRecord': {},
        'assetType': {}
    }


    const _domainServices = []
    const _integrationAdapters = []

    // const _basePattern = getPatternConfiguration("BASE")

    // add the entities in the template to the entities in the model
    const _entities = []
    const _auxExtendedEntities = []

    const excludedActionsForCRId = ["initiate", "retrieveall", "evaluate", "register", "capture"]
    const excludedActionsForCRIdInBQ = []
    const excludedActionsForBQId = ["initiate", "retrieveall", "register", "request", "capture"]
    const excludedActionsForConfId = ["retrieveallconfigurations", "createconfiguration"]
    const actionTermsSummaries = JSON.parse(fs.readFileSync('src/technicalModel/reference/actionTermsSummaries.Json', 'utf8'))

    if (_serviceDomain.controlRecord.entity === _serviceDomain.assetType) {
        _serviceDomain.controlRecord.entity = _serviceDomain.controlRecord.entity + 'CR'
        const _crEntity = JSON.parse(JSON.stringify(_entityModel[_pattern.controlRecord.genericArtifact]))
        _crEntity.name = _serviceDomain.controlRecord.entity
        _serviceDomain.entities.push(_crEntity)
    }

    _setUpEntities()

    const _serviceModel = []
    _setUpServiceModel()

    const _behaviorQualifierType = _pattern.behaviorQualifierType

    const _events = []

    const _behaviorQualifiers = []
    const _referenceDataEntities = []
    const _configurationEntities = []
    const _controlRecord = {
        entity: _serviceDomain.controlRecord.entity,
        commands: [],
        behaviorQualifierType: _behaviorQualifierType,
        behaviorQualifiers: _behaviorQualifiers
    }
    const _configuration = {
        root: CONFIGURATION_ENTITY,
        entities: _configurationEntities,
        commands: []
    }
    const _referenceData = {
        root: REFERENCEDATA_ENTITY,
        entities: _referenceDataEntities,
        commands: []
    }

    function _completeEntityModel() {

        let _notCompleted = true
        let count = 0

        do {
            _notCompleted = false
            _entities.forEach(_item => {
                if (_item.extends) {
                    if (_findAux(_item.extends) === false) {
                        const _aux1 = _entityModel[_item.extends]
                        if (!_aux1) throw new Error(`Entity not provided in Entity Model: ${_item.extends}`)
                        if (_addEntity(_aux1) === true) {
                            _notCompleted = true
                        }
                    }
                }
                if (_item.properties) {
                    _item.properties.forEach(_prop => {
                        if (_prop.object) {
                            let _object = _prop.object
                            //if (_prop.object === _serviceDomain.controlRecord.entity) _object = 'controlRecord'
                            //if (_prop.object === _serviceDomain.assetType) _object = 'assetType'

                            if (_findAux(_object) === false) {
                                const _aux2 = _entityModel[_object]
                                if (!_aux2) throw new Error(`Entity not provided in Entity Model: ${_object}`)
                                if (_addEntity(_aux2) === true) {
                                    _notCompleted = true
                                }
                            }
                        }
                    })
                }
            })
            if (count++ > 10000) throw new Error('Generate_Technical_Model bucle in _completeEntityModel')
        } while (_notCompleted)

        function _findAux(_elem) {
            const _index = _entities.findIndex(_item => _item.name === _elem)

            if (_index < 0) {
                return false
            } else {
                return true
            }
        }

        _entities.forEach(_item => {
            const _new = JSON.parse(JSON.stringify(_item))
            _auxExtendedEntities.push(_new)
        })
        resolveExtendedEntities()


    }

    function resolveExtendedEntities() {
        let _notDone = true
        let count = 0
        do {
            _notDone = false
            // extend entities to have a _extendedEntitiesArray
            for (const _elem of _auxExtendedEntities) {
                if (_elem.extends) {
                    if (_elem.extends === _serviceDomain.assetType) _elem.extends = "assetType"
                    _notDone = true
                    const _extendedEntity = _auxExtendedEntities.find(_item => _item.name === _elem.extends)
                    if (!_extendedEntity) {
                        throw new Error(`resolveExtendedEntities :  Extended entity ${_elem.extends} does not exists for ${_elem.name}`)
                    }
                    //console.log(`resolveExtendedEntities :  entity ${_elem.extends} extends ${_elem.name}`)
                    if (!_extendedEntity.extends) {

                        if (_extendedEntity.properties) {
                            _extendedEntity.properties.forEach(_prop => _elem.properties.push(JSON.parse(JSON.stringify(_prop))))
                        }
                        _elem.typeOf = _elem.extends
                        delete _elem.extends
                    }
                }
            }
            if (count++ > 10000) throw new Error('Generate_Technical_Model bucle in resolveExtendedEntities')
        } while (_notDone)

    }


    function _addEntity(_entityIn, replace) {
        if (!_entityIn || !_entityIn.name) {
            console.log('Entity not provided', _entityIn)
        } else {
            const _entity = JSON.parse(JSON.stringify(_entityIn))
            const _index = _entities.findIndex(_item => _item.name === _entity.name)
            if (_index < 0) {
                // Allow all entities to be added, including controlRecord and assetType entities
                _entities.push(_entity)
                return true
            } else {
                if (replace) {
                    _entities.splice(_index, 1, _entity)
                    return true
                }
            }
        }
        return false

    }

    function _defineProperty(_label, _name, _type, _object) {
        const _property = {
            name: _name,
            label: _label,
            type: _type
        }
        if (!_label) {
            _property.label = _name
        }
        if (_object) {
            _property.object = _object
        }
        return _property
    }

    function _defineCoreApi() {
        const _api = {
            "name": "coreApi"
        }
        _api.asset = _serviceDomain.assetType
        _api.basePath = _serviceDomain.label.replaceAll(' ', '-').toLowerCase()
        _api.paramDefinitions = []
        if (_serviceDomain.controlRecord.queryParams) {
            _api.paramDefinitions = _serviceDomain.controlRecord.queryParams
        }
        if (_serviceDomain.controlRecord.actions) {
            _api.actionTerms = {}
            _serviceDomain.controlRecord.actions.forEach(_item => {
                const _term = _item.name
                if (_pattern.actionTerms[_term] && _pattern.actionTerms[_term].service) {
                    const _actionTerm = _pattern.actionTerms[_term]
                    _actionTerm.term = _term
                    const _serviceName = _pattern.actionTerms[_term].service

                    const _termService = _providedServiceModel[_serviceName]
                    if (!_termService) {
                        throw new Error('Generate technical model - wrong pattern configuration 0010202166')
                    }
                    if (_item.input) _termService.input = _item.input
                    if (_item.output) {
                        if (_termService.outputList) delete _termService.outputList
                        _termService.output = _addSchemaApi(_coreApiSchemas, _item.output)
                    }

                    if (_item.outputList) {
                        if (_termService.output) delete _termService.output
                        _termService.outputList = _addSchemaApi(_coreApiSchemas, _item.outputList)
                    }
                    _termService.dependencies.forEach(_dep => {
                        const depService = _providedServiceModel[_dep]
                        if (depService) _addDomainService(depService)
                    })

                    if (_item.dependencies) {
                        _item.dependencies.forEach(_dep => {
                            _termService.dependencies.push(_addDependency(_dep))
                        })
                    }

                    // Create the path for the action term
                    _actionTerm.path = _controlRecordPath(_item)

                    // If the path has controlRecordPathParam or behaviorQualifierPathParam, add them to the termService           
                    if (_actionTerm.path.crPathParam) _termService.crId = _actionTerm.path.crPathParam
                    if (_actionTerm.path.bqPathParam) _termService.bqId = _actionTerm.path.bqPathParam

                    _addDomainService(_termService)

                    // if the action term is marked as excludeEndpoint, do not add it to the API definition
                    if (_item.excludeEndpoint) return
                    _actionTerm.tags = []
                    _actionTerm.tags.push({
                        "name": 'CR - ' + _javaName(_serviceDomain.controlRecord.entity),
                        "description": 'Operations related to the ' + _assetType.label + ' resource.'
                    })
                    //_actionTerm.crPathParam = _controlRecordPathParam
                    if (_item.filter) _actionTerm.filter = _item.filter
                    if (_item.documentation) {
                        _actionTerm.documentation = _item.documentation
                    } else {
                        _actionTerm.documentation = _addDocumentation(_actionTerm.service)
                    }

                    if (_item.description) {
                        _actionTerm.description = _item.description
                    } else {
                        _actionTerm.description = _addDescription(_actionTerm.service)
                    }

                    if (_actionTerm.inSchema) {
                        if (_item.input) {
                            _actionTerm.inSchema = _addSchemaApi(_coreApiSchemas, _item.input)
                        } else {
                            _actionTerm.inSchema = _addSchemaApi(_coreApiSchemas, _actionTerm.inSchema)
                        }
                    }

                    if (_actionTerm.outSchema) {
                        if (_item.output) {
                            _actionTerm.outSchema = _addSchemaApi(_coreApiSchemas, _item.output)
                        } else if (_item.outputList) {
                            _actionTerm.outSchemaList = _addSchemaApi(_coreApiSchemas, _item.outputList)
                            delete _actionTerm.outSchema
                        } else {
                            _actionTerm.outSchema = _addSchemaApi(_coreApiSchemas, _actionTerm.outSchema)
                        }
                    }

                    if (_actionTerm.outSchemaList) {
                        if (_item.outputList) {
                            _actionTerm.outSchemaList = _addSchemaApi(_coreApiSchemas, _item.outputList)
                        } else if (_item.output) {
                            _actionTerm.outSchema = _addSchemaApi(_coreApiSchemas, _item.output)
                            delete _actionTerm.outSchemaList
                        } else {
                            _actionTerm.outSchemaList = _addSchemaApi(_coreApiSchemas, _actionTerm.outSchemaList)
                        }
                    }

                    if (_actionTerm.serviceInput) _addSchemaApi(_coreApiSchemas, _actionTerm.serviceInput)

                    _actionTerm.operationId = _camelCase(_actionTerm.term) + _javaName(_assetType.label)
                    _actionTerm.summary = actionTermsSummaries[_actionTerm.term].summary + _assetType.label
                    _api.actionTerms[_term] = _actionTerm

                }
            })

        }
        function _controlRecordPath(_action) {
            // Define if include control record id in the path based on path Type from the domain design
            const _pathType = _action.pathType ? _action.pathType : "default"
            let includeCRId = true
            if (_pathType === "noCRId" || _pathType === "noIds") includeCRId = false

            const _path = {
                path: "Path not defined",
                queryParams: [],
                pathParams: [],
                allQueryParams: []
            }

            let _root = _serviceDomain.controlRecord.entity
            const _rootEntity = _entityModel[_serviceDomain.controlRecord.entity]

            if (!_rootEntity) {
                throw new Error('Generate technical model - wrong pattern configuration ref01ssas')
            }

            // Define control record path param name
            let _crParamName
            if (_serviceDomain.shortName) {
                _crParamName = _camelCase(_serviceDomain.shortName) + 'Id'
            } else {
                _crParamName = _serviceDomain.assetType + 'Id'
            }

            if (_action.name) {
                _path.path = `${_root}`
                if (_serviceDomain.controlRecord.singleControlRecord || excludedActionsForCRId.includes(_action.name.toLowerCase()) || !includeCRId) {
                    _path.path = _path.path + `/${_camelCase(_action.name)}`
                } else {
                    _path.path = _path.path + `/{${_crParamName}}/${_camelCase(_action.name)}`
                    _path.pathParams.push(_crParamName)
                    _path.crPathParam = _crParamName
                }
            } else {
                _path.path = `${_root}`
            }

            if (_action.filter && _action.filter.length > 0) {
                _action.filter.forEach(_param => _path.queryParams.push(_param))
                _path.allQueryParams = _queryParamEntity.properties
            }
            return _path
        }



        _serviceDomain.controlRecord.behaviorQualifiers.forEach(_bq => {
            if (_bq.actions) {
                _bq.actions.forEach(_action => {
                    const _term = _action.name
                    if (_pattern.actionTermsForBq[_term] && _pattern.actionTermsForBq[_term].service) {
                        const _actionTerm = JSON.parse(JSON.stringify(_pattern.actionTermsForBq[_term]))
                        if (_action.filter) _actionTerm.filter = _action.filter

                        if (_action.documentation) {
                            _actionTerm.documentation = _action.documentation
                        }

                        if (_action.description) {
                            _actionTerm.description = _action.description
                        }

                        _actionTerm.path = _qualifierPath(_action, _bq.label, _bq.entity)
                        _actionTerm.tags = []
                        _actionTerm.tags.push({
                            "name": 'BQ - ' + _javaName(_bq.label),
                            "description": 'Operations related to the behavior qualifier ' + _bq.label + '.'
                        })

                        if (_actionTerm.inSchema) {
                            let _input = _actionTerm.inSchema
                            if (_action.input) _input = _action.input
                            if (_input == _pattern.behaviorQualifierType) _input = _bq.entity

                            const _itemEntity = _serviceDomain.entities.find(_item => _item.name === _input)
                            _addEntity(_itemEntity)
                            _actionTerm.inSchema = _addSchemaApi(_coreApiSchemas, _input)

                        }

                        if (_actionTerm.outSchema) {
                            if (_action.output) {
                                delete _action.outputList
                                delete _actionTerm.outSchemaList
                                const _itemEntity = _serviceDomain.entities.find(_item => _item.name === _action.output)
                                _addEntity(_itemEntity)
                                _actionTerm.outSchema = _addSchemaApi(_coreApiSchemas, _action.output)
                                // Verify if outputList is defined in the action modeled by the functional analyst
                                // If so, use it and delete the outSchema
                            } else if (_action.outputList) {
                                delete _action.output
                                delete _actionTerm.outSchema
                                const _itemEntity = _serviceDomain.entities.find(_item => _item.name === _action.outputList)
                                _addEntity(_itemEntity)
                                _actionTerm.outSchemaList = _addSchemaApi(_coreApiSchemas, _action.outputList)
                                // Otherwise, use the BQ entity as output
                            } else {
                                _actionTerm.outSchema = _addSchemaApi(_coreApiSchemas, _findBQEntity(_bq.name))
                            }
                        }

                        if (_actionTerm.outSchemaList) {
                            if (_action.outputList) {
                                delete _action.output
                                delete _actionTerm.outSchema
                                const _itemEntity = _serviceDomain.entities.find(_item => _item.name === _action.outputList)
                                _addEntity(_itemEntity)
                                _actionTerm.outSchemaList = _addSchemaApi(_coreApiSchemas, _action.outputList)
                                // Verify if output is defined in the action modeled by the functional analyst
                                // If so, use it and delete the outSchemaList
                            } else if (_action.output) {
                                delete _action.outputList
                                delete _actionTerm.outSchemaList
                                const _itemEntity = _serviceDomain.entities.find(_item => _item.name === _action.output)
                                _addEntity(_itemEntity)
                                _actionTerm.outSchema = _addSchemaApi(_coreApiSchemas, _action.output)
                                // Otherwise, use the BQ entity as outputList
                            } else {
                                _actionTerm.outSchemaList = _addSchemaApi(_coreApiSchemas, _findBQEntity(_bq.name))
                            }
                        }

                        const _termPatternServicename = _pattern.actionTermsForBq[_term].service
                        if (!_providedServiceModel[_termPatternServicename]) {
                            throw new Error(`Generate technical model - wrong pattern service for action ${_action.name} and qualifer ${_bq.name}`)
                        }
                        const _termService = JSON.parse(JSON.stringify(_providedServiceModel[_termPatternServicename]))
                        if (!_termService) {
                            throw new Error('Generate technical model - wrong pattern configuration ref0100221')
                        }
                        if (_termService.input && _termService.input == _pattern.behaviorQualifierType) _termService.input = _bq.entity

                        if (_termService.output && _termService.output == _pattern.behaviorQualifierType) _termService.output = _findBQEntity(_bq.name)
                        if (_termService.outputList && _termService.outputList == _pattern.behaviorQualifierType) _termService.outputList = _findBQEntity(_bq.name)
                        _termService.name = `${_termPatternServicename}${_javaName(_bq.name)}`

                        if (_termService.input) _termService.output = _findBQEntity(_bq.name)

                        // Verify if input/output are defined in the action from the functional model
                        if (_action.input) _termService.input = _action.input
                        if (_action.output) {
                            _termService.output = _action.output
                            delete _termService.outputList
                        }

                        if (_action.outputList) {
                            _termService.outputList = _action.outputList
                            delete _termService.output
                        }

                        if (_action.dependencies) {
                            _action.dependencies.forEach(_dep => {
                                _termService.dependencies.push(_addDependency(_dep))
                            })
                        }

                        if (_action.documentation) {
                            _termService.documentation = _action.documentation
                        } else {
                            _termService.documentation = _addDocumentation(_actionTerm.service)
                        }

                        if (_action.description) {
                            _termService.description = _action.description
                        } else {
                            _termService.description = _addDescription(_actionTerm.service)
                        }

                        // If the action term include a Control Record Path Parameter or a Behavior Qualifier Path Parameter, add them to the termService
                        if (_actionTerm.path.crPathParam) _termService.crId = _actionTerm.path.crPathParam
                        if (_actionTerm.path.bqPathParam) _termService.bqId = _actionTerm.path.bqPathParam
                        if (_actionTerm.dependencies) _termService.dependencies = _actionTerm.dependencies.map(_dep => { return _dep + "Adapter" })
                        _addDomainService(_termService)

                        // if the action term is marked as excludeEndpoint, do not add it to the API definition
                        if (_action.excludeEndpoint) return

                        _actionTerm.service = _termService.name
                        _actionTerm.operationId = _camelCase(_term) + _javaName(_bq.label)
                        _actionTerm.term = _term
                        _actionTerm.summary = actionTermsSummaries[_actionTerm.term].summary + _bq.label
                        _api.actionTerms[`${_term}${_javaName(_bq.name)}`] = _actionTerm
                    }
                })
            }

            function _findBQEntity(_bqname) {
                const _bq = _technicalModel.roots.controlRecord.behaviorQualifiers.find(_item => _item.name === _bqname)
                return _bq.entity
            }
            function _qualifierPath(_action, _qualifier, _qualifierName) {
                // Define if include control record id in the path based on path Type from the domain design
                const _pathType = _action.pathType ? _action.pathType : "default"
                let includeCRId = true
                let includeBQId = true
                if (_pathType === "noBQId" || _pathType === "noIds") includeBQId = false
                if (_pathType === "noCRId" || _pathType === "noIds") includeCRId = false

                const _path = {
                    path: "Path not defined",
                    queryParams: [],
                    pathParams: [],
                    allQueryParams: []
                }
                let _root = _serviceDomain.controlRecord.entity
                const _rootEntity = _entityModel[_serviceDomain.controlRecord.entity]
                if (!_rootEntity) {
                    throw new Error('Generate technical model - wrong pattern configuration ref01s')
                }

                // Define control record path param name
                let _crParamName
                if (_serviceDomain.shortName) {
                    _crParamName = _camelCase(_serviceDomain.shortName) + 'Id'
                } else {
                    _crParamName = _serviceDomain.assetType + 'Id'
                }

                let _bqName = _camelCase(_qualifier.replaceAll(' ', ''))

                _path.path = `${_root}`

                if (!(_serviceDomain.controlRecord.singleControlRecord || excludedActionsForCRIdInBQ.includes(_action.name.toLowerCase())) && includeCRId) {
                    _path.path = _path.path + `/{${_crParamName}}`
                    _path.pathParams.push(_crParamName)
                    _path.crPathParam = _crParamName
                }

                _path.path = _path.path + `/${_bqName}`

                if (!(_bq.singleQualifier === true || excludedActionsForBQId.includes(_action.name.toLowerCase())) && includeBQId) {
                    const _bqParamName = _qualifierName + _javaName(_pattern.behaviorQualifierType) + 'Id'
                    _path.path = _path.path + `/{${_bqParamName}}`
                    _path.pathParams.push(_bqParamName)
                    _path.bqPathParam = _bqParamName
                }

                if (_action.filter && _action.filter.length > 0) {
                    _action.filter.forEach(_param => _path.queryParams.push(_param))
                    _path.allQueryParams = _queryParamEntity.properties
                }
                _path.path = _path.path + `/${_camelCase(_action.name)}`

                return _path

            }
        })

        return _api

    }
    function _addDocumentation(name) {
        if (name) {
            let index = _serviceModel.findIndex(_item => _item.name === name)
            if (index > -1) {
                return _serviceModel[index].documentation
            }
        }
        return ''
    }

    function _addDescription(name) {
        if (name) {
            let index = _serviceModel.findIndex(_item => _item.name === name)
            if (index > -1) {
                return _serviceModel[index].description
            }
        }
        return ''
    }

    function _defineConfigurationApi() {
        const _api = {
            "name": "configurationApi"
        }
        _api.asset = _serviceDomain.assetType
        _api.basePath = _serviceDomain.label.replaceAll(' ', '-').toLowerCase() + '-configuration'
        _api.paramDefinitions = []
        //if (_serviceDomain.configuration.queryParams) {
        //    _api.paramDefinitions = _serviceDomain.controlRecord.queryParams
        //}
        if (_serviceDomain.configurations) {
            _api.actionTerms = {}
            _serviceDomain.configurations.forEach(_entity => {
                if (_entity.actions) {
                    _entity.actions.forEach(_item => {
                        const _term = _item.name
                        if (_pattern.actionTermsForConfiguration[_term]) {

                            const _actionTerm = JSON.parse(JSON.stringify(_pattern.actionTermsForConfiguration[_term]))
                            _actionTerm.term = _term
                            const _patternServiceName = _pattern.actionTermsForConfiguration[_term].service

                            if (!_patternServiceName) {
                                throw new Error(`Generate technical model - wrong pattern configuration. No Service for Term ${_term}`)
                            }
                            const _patternService = _providedServiceModel[_patternServiceName]
                            if (!_patternService) {
                                throw new Error(`Generate technical model - wrong pattern configuration. No Valid Service ${_patternServiceName} for BQ Term ${_term}`)
                            }
                            const _service = JSON.parse(JSON.stringify(_patternService))

                            _service.dependencies = _service.dependencies.map(_dep => {
                                if (_dep == 'configurationRepository') {
                                    return _entity.entity + 'Repository'
                                } else {
                                    return _dep
                                }
                            })

                            _service.name = _camelCase(_service.name) + _javaName(_entity.name)
                            _service.label = _entity.name + ' ' + _service.label

                            _service.extensionToPattern = true
                            _service.extends = _patternService

                            if (_service.input) {
                                let _input = _service.input
                                if (_item.input) _input = _item.input
                                if (_input == 'configuration') _input = _entity.entity

                                const _itemEntity = _serviceDomain.configurations.find(_item => _item.name === _input)
                                _addEntity(_itemEntity)
                                _service.input = _input
                            }

                            if (_service.output) {
                                let _output = _service.output
                                if (_item.output) _output = _item.output
                                if (_output == 'configuration') _output = _entity.entity //+ "Query"

                                const _itemEntity = _serviceDomain.configurations.find(_item => _item.name === _output)
                                _addEntity(_itemEntity)
                                _service.output = _output
                            }

                            if (_service.outputList) {
                                let _outputList = _service.outputList
                                if (_item.outputList) _outputList = _item.outputList
                                if (_outputList == 'configuration') _outputList = _entity.entity //+ "Query"

                                const _itemEntity = _serviceDomain.configurations.find(_item => _item.name === _outputList)
                                _addEntity(_itemEntity)
                                _service.outputList = _outputList
                            }

                            if (_item.dependencies) _service.dependencies = _item.dependencies.map(_dep => { return _dep + "Adapter" })


                            _actionTerm.service = _service.name
                            _actionTerm.path = _configurationPath(_item, _entity, _term)
                            if (_actionTerm.path.crPathParam) _service.crId = _actionTerm.path.crPathParam

                            _service.dependencies = _service.dependencies.map(_dep => {
                                if (_dep === 'configurationCommand') {
                                    return _entity.entity + 'Command'
                                } else {
                                    return _dep
                                }
                            });
                            _addDomainService(_service)

                            // if the action term is marked as excludeEndpoint, do not add it to the API definition
                            if (_item.excludeEndpoint) return
                            _actionTerm.tags = []
                            _actionTerm.tags.push({
                                "name": 'CONF - ' + _javaName(_entity.label) + 'Configuration',
                                "description": 'Operations related to the ' + _entity.label + ' configuration entity.'
                            })

                            if (_item.filter) _actionTerm.filter = _item.filter
                            if (_item.documentation) {
                                _actionTerm.documentation = _item.documentation
                            } else {
                                _actionTerm.documentation = _addDocumentation(_actionTerm.service)
                            }

                            if (_item.description) {
                                _actionTerm.description = _item.description
                            } else {
                                _actionTerm.description = _addDescription(_actionTerm.service)
                            }

                            if (_actionTerm.inSchema) {
                                let _input = _actionTerm.inSchema

                                if (_item.input) _input = _item.input
                                if (_input == 'configuration') _input = _entity.entity

                                _actionTerm.inSchema = _addSchemaApi(_configurationApiSchemas, _input)
                            }

                            if (_actionTerm.outSchema) {
                                let _output = _actionTerm.outSchema

                                if (_item.output) _output = _item.output
                                //if (_output == 'configuration') _output = _entity.entity + "Query"
                                if (_output == 'configuration') _output = _entity.entity

                                _actionTerm.outSchema = _addSchemaApi(_configurationApiSchemas, _output)
                            }

                            if (_actionTerm.outSchemaList) {
                                let _outputList = _actionTerm.outSchemaList

                                if (_item.outputList) _outputList = _item.outputList
                                //if (_outputList == 'configuration') _outputList = _entity.entity + "Query"
                                if (_outputList == 'configuration') _outputList = _entity.entity

                                _actionTerm.outSchemaList = _addSchemaApi(_configurationApiSchemas, _outputList)
                            }

                            _actionTerm.operationId = _camelCase(_term) + _javaName(_entity.label)
                            _actionTerm.summary = actionTermsSummaries[_actionTerm.term].summary + _entity.label + ' Configuration'
                            _api.actionTerms[_entity.name + _javaName(_term)] = _actionTerm

                        } else {

                            throw new Error(`Generate technical model - wrong pattern configuration. Term ${_term} not defined for Pattern`)
                        }
                    })
                }
            })

        }
        function _configurationPath(_action, _entity, _term) {

            const _path = {
                path: "Path not defined",
                queryParams: [],
                pathParams: [],
                allQueryParams: []
            }

            let _root
            if (_entity.label) {
                _root = _camelCase(_entity.label.replaceAll(' ', '')) + "Configuration"
            } else {
                _root = _camelCase(_entity.name.replaceAll(' ', '')) + "Configuration"
            }
            if (_term) {
                if (excludedActionsForConfId.includes(_term.toLowerCase())) {
                    _path.path = `${_root}/${_camelCase(_term)}`
                    _path.allQueryParams = _queryParamEntity.properties
                } else {
                    const _confParamName = _entity.name + 'ConfigurationId'
                    _path.path = `${_root}/{${_confParamName}}/${_camelCase(_term)}`
                    _path.pathParams.push(_confParamName)
                    _path.crPathParam = _confParamName
                }
            } else {
                _path.path = `${_root}`
            }

            if (_action.filter && _action.filter.length > 0) {
                _action.filter.forEach(_param => _path.queryParams.push(_param))
            }

            return _path
        }

        return _api


    }
    function _addSchemaApi(_apiSchemas, _entity) {
        let _schema = _entity

        if (_entityModel[_entity]) _addEntity(JSON.parse(JSON.stringify(_entityModel[_entity])))

        _apiSchemas[_schema] = {}
        return _schema
    }

    /*function _defineReferenceDataApi() {
        let _apiName = "referenceDataApi"
        if (_serviceDomain.referenceDataApi) _apiName = _serviceDomain.referenceDataApi
        const _api = JSON.parse(JSON.stringify(_apiModel[_apiName]))
     
        return _api
     
    }*/

    /*function _defineConfigurationApi() {
        let _apiName = "configurationApi"
        if (_serviceDomain.configurationApi) _apiName = _serviceDomain.configurationApi
        const _api = JSON.parse(JSON.stringify(_apiModel[_apiName]))
     
       return _api
     
    }*/

    function _addCommand(_cmd, _entity) {


        const _command = JSON.parse(JSON.stringify(_cmd))

        if (!_command.label) {
            _command.label = _command.name
        }
        if (!('output' in _command) || _command.output === undefined) {
            _command.output = _entity;
        }

        if (_command.input && (_command.input !== _entity)) {

            const _inputEntity = JSON.parse(JSON.stringify(_entityModel[_command.input]))
            _addEntity(_inputEntity)
        }

        if (_command.events && _command.events.length > 0) {
            _command.events.forEach(_item => {
                const _emiter = _addEmiterAdaptor(_item)
                if (!_command.dependencies) _command.dependencies = []
                _command.dependencies.push(_emiter.name)
            })
        }
        _command.entity = _entity
        return _command
    }


    function _addService(_input) {

        const _service = JSON.parse(JSON.stringify(_input))
        const _index = _domainServices.findIndex(_item => _item.name === _service.name)

        if (_index > -1) {
            _domainServices.splice(_index, 1)
            _domainServices.push(_service)
        } else {
            if (!_input.byQualifier) {
                _domainServices.push(_service)
            } else {
                if (_input.extensionToPattern) {
                    _domainServices.push(_service)
                }
            }
        }
    }

    const _technicalModel = {
        pattern: {
            name: _patternName,
            genericArtifact: _pattern.controlRecord.genericArtifact,
            behaviorQualifierType: _pattern.behaviorQualifierType,
            documentation: _pattern.documentation,
            documentation: _pattern.description

        },
        name: _serviceDomain.name,
        shortName: _serviceDomain.shortName,
        label: _serviceDomain.label,
        tags: _serviceDomain.tags,
        shortCode: _serviceDomain.shortCode,
        documentation: _serviceDomain.documentation,
        description: _serviceDomain.description,

        apis: {
            // coreApi: _coreApi
            //            referenceData: _referenceDataApi,
            //           configuration: _configurationApi
        },
        roots: {
            controlRecord: _controlRecord,
            configuration: _configuration,
            referenceData: _referenceData
        },
        entities: _entities,
        domainServices: _domainServices,
        integrationAdapters: _integrationAdapters,
        //eventHandlers: _eventHandlers,
        externalDependencies: _externalDependencies,
        events: _eventArray
    }


    // _includeControlRecord(_serviceDomain.controlRecord)
    let _gatewayService
    let _structuringService
    // create control record service
    // _basePattern.domainServices.forEach(_item => _addService(_defineService(_item)))
    // _pattern.domainServices.forEach(_item => _addService(_defineService(_item)))
    _pattern.domainServices.forEach(_item => {
        const _serv = JSON.parse(JSON.stringify(_providedServiceModel[_item]))

        if (!_serv) throw new Error(`Service ${_item} not found in Provided Service Model - ref _includeControlRecord - 1`)
        if (_serv.gatewayService === true) {
            _gatewayService = _serv
        }
        if (_serv.structuringService === true) {
            _structuringService = _serv
            _structuringService.structure = []
        } else {
            _addService(_serv)
        }
    }
    )

    // get context data service

    let _contextdataService = GETCONTEXTDATA_SERVICE
    if (_pattern.contextDataService) _contextdataService = _pattern.contextDataService

    const _getContextDataService = JSON.parse(JSON.stringify(_providedServiceModel[_contextdataService]))
    const _contextDataEntity = JSON.parse(JSON.stringify(_entityModel[CONTEXTDATA_ENTITY]))
    const _queryParamEntity = JSON.parse(JSON.stringify(_entityModel[QUERYPARAM_ENTITY]))
    if (_serviceDomain.controlRecord.queryParams) {
        _serviceDomain.controlRecord.queryParams.forEach(_param => {
            _queryParamEntity.properties.push(_param)
        })
        _addEntity(_queryParamEntity, true)
    }

    // create control record COMMAND
    // _basePattern.controlRecord.commands.forEach(_item => _controlRecord.commands.push(_addCommand(_item)))
    _pattern.controlRecord.commands.forEach(_item => {
        if (!_item.dependencies) _item.dependencies = []
        //_item.dependencies.push(_item.input + 'DataAdapter')
        _controlRecord.commands.push(_addCommand(_item, 'controlRecord'))
    }
    )



    // _includeAssetType(_serviceDomain.assetType)

    _includeBehaviorQualifiers(_serviceDomain.controlRecord.behaviorQualifiers)
    _includeReferenceData(_serviceDomain.referenceData)
    _includeConfiguration(_serviceDomain.configurations)

    //_patternServices(_patternName)
    //_technicalModel.apis.push(_cleanCoreApi())

    // add coreApi
    _technicalModel.apis.coreApi = _defineCoreApi()
    if (_serviceDomain.configuration && _serviceDomain.configuration.length > 0) _technicalModel.apis.configurationApi = _defineConfigurationApi()

    _executePatternSpecificQualifiersDeclaration(_patternName, _serviceDomain.controlRecord.behaviorQualifiers)
    _executeIntegrationServicesDeclaration(_dependencyArray)

    function _setUpEntities() {
        // add the entities in the template to the entities in the model



        _addEntity(_entityModel[_pattern.controlRecord.genericArtifact])
        _addEntity(_entityModel[_pattern.behaviorQualifierType])
        // _addEntity(_bqEntity)

        for (const _object of _serviceDomain.entities) {

            // chapu para currencies
            if (_object.properties) {
                for (const _prop of _object.properties) {
                    if (_prop.type === 'currency' || _prop.type === 'currencyAmount') {
                        _prop.type = 'object'
                        _prop.object = 'currencyAmount'
                    }
                    if (_prop.object === _serviceDomain.controlRecord.entity) _prop.object = 'controlRecord'
                    if (_prop.object === _serviceDomain.assetType) _prop.object = 'assetType'
                }
            }

            // if entity defines the control record, an extension to the generac artifact is added
            if (_object.name === _serviceDomain.controlRecord.entity) {
                _object.extends = _pattern.controlRecord.genericArtifact
            }
            //if (_object.name === _serviceDomain.assetType) _object.extends = _pattern.assetType

            //const _ind1 = _serviceDomain.controlRecord.behaviorQualifiers.findIndex(item => item.name === _object.name)
            //if (_ind1 > -1) _object.extends = _pattern.behaviorQualifierType

            const index = _entityModel[_object.name]
            if (!index || index.extensionToPattern) {
                _object.extensionToPattern = true
                _entityModel[_object.name] = _prepareObject(_object)
            }
            _addEntity(_entityModel[_object.name])

            function _prepareObject(_obj) {
                if (_obj.properties) {
                    for (const _property of _obj.properties) {
                        if (_property.refType) {
                            _property.object = _property.refType
                            delete _property.refType
                        }
                        if (_property.object === _serviceDomain.controlRecord.entity) _property.object = 'controlRecord'
                        if (_property.object === _serviceDomain.assetType) _property.object = 'assetType'

                    }
                }
                return _obj
            }

        }

        // we add an ControlRecord and AssetTyoe Entities to make development easier
        const _controlRecord = JSON.parse(JSON.stringify(_entityModel[_serviceDomain.controlRecord.entity]))
        _controlRecord.name = 'controlRecord'
        _controlRecord.queryEntity = true
        // _controlRecord.properties.push(_bqEntity)
        _addEntity(_controlRecord)

        _assetType = JSON.parse(JSON.stringify(_entityModel[_serviceDomain.assetType]))
        _assetType.name = 'assetType'
        _addEntity(_assetType)

    }

    function _setUpServiceModel() {
        for (const _object of _pattern.domainServices) {
            if (!_providedServiceModel[_object]) {
                throw new Error(`Generate Technical Model. Service ${_object} not found in Reference Service Model`)
            }
            const _service = JSON.parse(JSON.stringify(_providedServiceModel[_object]))
            _addDomainService(_service)
        }
        //for (const [key, term] of Object.entries(_pattern.actionTerms)) {
        //    if (term.service) _addDomainService(term.service)
        //}
        //for (const [key, term] of Object.entries(_pattern.actionTermsForBq)) {
        //    if (term.service) _addDomainService(term.service)
        //}
    }

    function _addDomainService(_service) {

        if (_service) {
            const index = _serviceModel.findIndex(_item => _item.name === _service.name)
            if (index < 0) {
                _serviceModel.push(_service)
            }
        }
        if (_service.input) _addEntity(_entityModel[_service.input])
        if (_service.output) _addEntity(_entityModel[_service.output])
        if (_service.outputList) _addEntity(_entityModel[_service.outputList])

        _addService(_service)
    }

    function _executePatternSpecificQualifiersDeclaration(_patt, _qualifiers) {

        const _qualifierServices = []
        _serviceModel.forEach(_qualService => {
            if (_qualService.byQualifier && _qualService.byQualifier === true) {
                _qualifierServices.push(_qualService)
            }
        })
        if (_qualifiers && _qualifiers.length > 0) {
            _qualifiers.forEach(_qualifier => {
                const _dependencies = []
                if (_qualifier.dependencies && _qualifier.dependencies.length > 0) {
                    _qualifier.dependencies.forEach(_dep => {

                        const _newDependency = _addDependency(_dep)
                        _dependencies.push(_newDependency)
                    })
                }

                _qualifierServices.forEach(_qualService => {

                    const _service = `${_qualService.name}${_javaName(_qualifier.name)}`

                    const _deps = []
                    if (_qualifier.dependencies) {
                        _qualifier.dependencies.forEach(_item => {
                            _deps.push(_item + 'Adapter')
                        })
                    }

                    const _serviceObject = JSON.parse(JSON.stringify(_providedServiceModel[_qualService.name]))
                    _serviceObject.name = _service
                    _serviceObject.extensionToPattern = true
                    _serviceObject.extends = _qualService.name
                    _serviceObject.associatedToQualifier = _qualifier.name
                    if (_serviceObject.input) {
                        _serviceObject.input = _buildQualifierName(_qualifier.entity)

                        //let _input = _entityModel[_serviceObject.input]
                        let _input = _entities.find(_item => _item.name === _serviceObject.input)

                        if (!_input) {
                            _input = JSON.parse(JSON.stringify(_entityModel[SERVICEINTERFACEINPUT_ENTITY]))

                            _input.name = _serviceObject.input
                        }
                        _addEntity(_input)
                    }

                    if (_serviceObject.output) {

                        _serviceObject.output = _buildQualifierName(_qualifier.entity)
                        //let _output = _entityModel[_serviceObject.output]
                        let _output = _entities.find(_item => _item.name === _serviceObject.output)
                        if (!_output) {
                            _output = JSON.parse(JSON.stringify(_entityModel[SERVICEINTERFACEINPUT_ENTITY]))
                            _output.name = _serviceObject.output
                        }
                        _addEntity(_output)
                    }
                    if (_serviceObject.outputList) {

                        _serviceObject.outputList = _buildQualifierName(_qualifier.name)
                        //let _output = _entityModel[_serviceObject.output]
                        let _output = _entities.find(_item => _item.name === _serviceObject.outputList)
                        if (!_output) {
                            _output = JSON.parse(JSON.stringify(_entityModel[SERVICEINTERFACEINPUT_ENTITY]))
                            _output.name = _serviceObject.output
                        }
                        _addEntity(_output)
                    }

                    if (_dependencies && _dependencies.length > 0) {
                        _dependencies.forEach(_item => {
                            const _index = _serviceObject.dependencies.findIndex(_entry => _entry === _item)
                            if (_index < 0) _serviceObject.dependencies.push(_item)
                        })
                    }

                    _serviceObject.useTemplate = _qualService.name
                    // _serviceObject.dependencies = _dependencies
                    if (_gatewayService) {
                        _gatewayService.dependencies.push(_service)
                    }
                    if (_structuringService) {
                        _structuringService.structure.push(_buildQualifierName(_qualifier.name))
                    }
                    _serviceObject.associatedToQualifier = _qualifier.entity
                    _addService(_serviceObject)
                })

            })
        }
    }

    function _addDependency(_input) {

        const _dependencyElement = _serviceDomain.dependencies.find(_item => _item.name === _input)
        const _adaptor = _input + 'Adapter'

        let _dependency = _dependencyArray.find(elem => { elem.name === _adaptor })
        if (!_dependency) {
            _dependency = {
                name: _dependencyElement.name,
                label: _dependencyElement.label,
                type: _dependencyElement.type,
                service: _dependencyElement.service,
                uri: _dependencyElement.uri,
                schema: _dependencyElement.schema,
                documentation: _dependencyElement.documentation,
                description: _dependencyElement.description,
                adaptor: _adaptor,
                provider: _dependencyElement.provider
            }
            if (!_dependency.label) _dependency.label = _dependency.name
            if (!_dependency.documentation) _dependency.documentation = ''
            if (!_dependency.description) _dependency.description = ''

            _dependencyArray.push(_dependency)
            //_externalDependencies.push(_dependency)
        }

        return _adaptor

    }
    function _addEmiterAdaptor(_input) {


        const _emiter = JSON.parse(JSON.stringify(_providedServiceModel[EVENTEMITERADAPTOR_SERVICE]))
        const _event = _eventModel[_input]
        _emiter.name = _event.name + 'Emiter'
        if (_event.label) {
            _emiter.label = `${_event.label} Emiter`
        } else {
            _emiter.label = `${_event.name} Emiter`
        }
        _emiter.schema = _event.schema
        if (_event.dependencies) {
            _event.dependencies.forEach(_dep => {
                _emiter.dependencies.push(_dep)
            })
        }
        _emiter.extensionToPattern = true
        _emiter.useTemplate = EVENTEMITERADAPTOR_SERVICE

        const _ind = _integrationAdapters.findIndex(item => item.name == _emiter.name)
        if (_ind < 0) _integrationAdapters.push(_emiter)


        // we add the schema to the entities in the technical model

        const _schema = JSON.parse(JSON.stringify(_entityModel[_event.schema]))
        _addEvent(_event)
        _addEntity(_schema)
        _addSchemaApi(_coreApiSchemas, _event.schema)

        function _addEvent(_input) {
            const index = _eventArray.findIndex(_item => _item.name === _input.name)
            if (index < 0) {
                _eventArray.push(_input)
            }
        }
        return _emiter
    }

    function _executeIntegrationServicesDeclaration(_input) {
        if (_input && _input.length > 0) {
            _input.forEach(_item => {
                let _inputEntity = `${_item.adaptor}_Input`
                let _outputEntity = `${_item.adaptor}_Output`
                var _model = INTEGRATIONADAPTORMODEL_SERVICE
                switch (_item.type) {
                    case 'API': {
                        _model = APIADAPTORMODEL_SERVICE
                        if (_item.schema) {
                            _outputEntity = _item.schema
                            _inputEntity = _item.schema
                        }
                        break
                    }
                    case 'Datastore': {
                        _model = DATAADAPTORMODEL_SERVICE
                        if (_item.schema) {
                            _outputEntity = _item.schema
                            _inputEntity = _item.schema
                        }
                        break
                    }

                    case 'Event': {
                        _model = EVENTADAPTORMODEL_SERVICE
                        if (_item.schema) {
                            _outputEntity = _item.schema
                            _inputEntity = null
                        }
                        break
                    }
                    case 'BackendService': {
                        _model = BACKENDADAPTORMODEL_SERVICE
                        if (_item.schema) {
                            _outputEntity = _item.schema
                            _inputEntity = _item.schema
                        }
                        break
                    }
                    case 'AdHoc': {
                        _model = ADHOCADAPTORMODEL_SERVICE
                        if (_item.schema) {
                            _outputEntity = _item.schema
                            _inputEntity = _item.schema
                        }
                        break
                    }
                }

                const _integrationAdapter = JSON.parse(JSON.stringify(_providedServiceModel[_model]))
                _integrationAdapter.documentation = _item.documentation
                _integrationAdapter.description = _item.description

                if (!_integrationAdapter.dependencies) _integrationAdapter.dependencies = []
                if (_outputEntity) _integrationAdapter.output = _outputEntity
                if (_inputEntity) _integrationAdapter.input = _inputEntity
                // I comment this line because it is generating fake dependencies
                // _integrationAdapter.dependencies.push(_item.name + '_dep')
                _integrationAdapter.name = _item.adaptor
                _integrationAdapter.label = _item.label

                if (!_integrationAdapter.input) {
                    if (_item.type !== 'Event') {
                        delete _integrationAdapter.input
                    }
                }

                _integrationAdapter.extensionToPattern = true
                _integrationAdapter.useTemplate = _model

                // add to dependencies array
                const _dep = JSON.parse(JSON.stringify(_item))
                _dep.name = _dep.name + '_dep'
                const index = _externalDependencies.findIndex(_elem => _elem.name === _dep.name)
                if (index < 0) {
                    _externalDependencies.push(_dep)
                }
                _integrationAdapter.dependencies.push(_dep.name)

                const _ind = _integrationAdapters.findIndex(item => item.name == _integrationAdapter.name)
                if (_ind < 0) _integrationAdapters.push(_integrationAdapter)

            })
        }

        /* same to add the external dependencies to the schema

        if (_input && _input.length > 0) {
            _input.forEach(_item => {

                _item.name = _item.name + '_dep'
                const index = _externalDependencies.findIndex(_elem => _elem.name === _item.name)
                if (index < 0) {
                    _externalDependencies.push(_item)
                }
            })
        } */
    }
    function _includeReferenceData(collection) {
        if (collection && collection.length > 0) {

            collection.forEach(_item => {

                if (_item.dependencies && _item.dependencies.length > 0) {
                    _item.dependencies.forEach(_dep => {
                        const _dependency = _addDependency(_dep)
                        _getContextDataService.dependencies.push(_dependency)
                    })

                }
                const _propertyId = _defineProperty('id', 'id', 'string')
                const _entityName = _item.entity
                //const _refDataEntity = _defineEntity(REFERENCEDATAENTITY_ENTITY, _entityName, null, _item.label)                
                const _refDataEntity = JSON.parse(JSON.stringify(_entityModel[_item.entity]))
                //_refDataEntity.extends = REFERENCEDATAENTITY_ENTITY
                const _entity = _serviceDomain.entities.find(_elem => _elem.name === _item.entity)
                if (!_entity) {
                    throw new Error(`GenerateTechnicalModel._includeReferenceData. Entity not found in entity model: ${_item.entity}`)
                }
                if (_entity.documentation) _refDataEntity.documentation = _entity.documentation
                if (_entity.description) _refDataEntity.description = _entity.description

                //if (_entity && _entity.properties && _entity.properties.length > 0) {
                //   _entity.properties.forEach(_property => _refDataEntity.properties.push(_property))
                //}

                if (!_refDataEntity.properties.find(_prop => _prop.name === 'id')) {
                    _refDataEntity.properties.push(_propertyId)
                }

                _addEntity(_refDataEntity, true)

                // add the reference data to the context data entity,
                const propertyName = _item.entity
                const index = _contextDataEntity.properties.findIndex(_prop => _prop.name === propertyName)
                if (index < 1) {
                    const _property = _defineProperty(_item.entity, propertyName, 'object', _entityName)
                    _contextDataEntity.properties.push(_property)
                }

                // add the reference data to the context data entity,
                const index2 = _referenceDataEntities.findIndex(_prop => _prop === _entityName)
                if (index2 < 1) {
                    _referenceDataEntities.push({
                        name: _item.name,
                        label: _item.label,
                        entity: _entityName,
                        dependencies: _item.dependencies.map(_item => {
                            return _item + 'Adapter'
                        })
                    })

                    let _obj = _entityModel[_entityName]

                    if (!_obj.properties.find(_prop => _prop.name === 'id')) {
                        _obj.properties.push(_propertyId)
                    }

                    if (_obj) {
                        _addEntity(_obj)
                    } else {
                        _obj = _serviceDomain.entities.find(_item => _item.name === _entityName) || {}

                        if (_obj) {
                            _obj.extensionToPattern = true
                            _addEntity(_obj)
                        } else {
                            throw new Error(`Entity Not Found on Service Domain nor in Entity Model: ${_entityName} - ref2`)
                        }
                    }

                }

                const _command = {
                    name: `${_refDataEntity.name}Command`,
                    label: `${_refDataEntity.label} Command`,
                    aiGen: "refine",
                    input: _refDataEntity.name,
                    output: _refDataEntity.name,
                    dependencies: [`${_refDataEntity.name}DataAdapter`],
                }
                _referenceData.commands.push(_addCommand(_command, _refDataEntity.name))

            })
        }
    }
    function _includeConfiguration(collection) {
        if (collection && collection.length > 0) {

            collection.forEach(_item => {
                let _entity
                const _en = _entityModel[_item.entity]
                if (!_en) {
                    throw new Error(`_includeConfiguration. entity ${_item.entity} not found in entity model`)
                }
                _entity = JSON.parse(JSON.stringify(_en))
                if (!_entity.label) _entity.label = _entity.name
                _addEntity(_entity, true)

                // removed this changes done for Bankinter
                /*
                const _queryEntity = JSON.parse(JSON.stringify(_en))
                _queryEntity.name = `${_entity.name}Query`
                _queryEntity.queryEntity = true
                _queryEntity.label = `${_entity.name}Query`
                _queryEntity.properties.push({
                    name: 'id',
                    label: 'Configuration Id',
                    type: 'string',
                    documentation: 'Unique identifier for the configuration item',
                    description: 'Unique identifier for the configuration item',
                    example: '612fe0020163'
                })
                // _entityModel[_queryEntity.name] = _queryEntity
                //_addEntity(_queryEntity, true)


                _configurationEntities.push({
                    label: _queryEntity.label,
                    name: _queryEntity.name,
                    entity: _queryEntity.name
                })
                    */

                _configurationEntities.push({
                    label: _entity.label,
                    name: _entity.name,
                    entity: _entity.name
                })

                const _command = {
                    name: `${_entity.name}Command`,
                    label: `${_entity.label} Command`,
                    aiGen: "refine",
                    input: _entity.name,
                    //                    output: _entity.name,
                    dependencies: [],
                    //dependencies: [`${_queryEntity.name}DataAdapter`],

                }
                _configuration.commands.push(_addCommand(_command, _entity.name))
            })
        }
    }

    function _includeBehaviorQualifiers(collection) {
        if (collection && collection.length > 0) {

            collection.forEach(_item => {

                const _entity = _serviceDomain.entities.find(_elem => _elem.name === _item.entity)
                const _qualifier = JSON.parse(JSON.stringify(_entity))
                _qualifier.extends = _behaviorQualifierType

                _qualifier.name = _buildQualifierName(_item.entity)
                _qualifier.isQualifier = true

                _qualifier.label = _item.label
                //if (_item.description) _qualifier.description = _item.description
                //if (_item.documentation) _qualifier.documentation = _item.documentation                

                //_addEntity(_entity)
                _addEntity(_qualifier)
                _behaviorQualifiers.push({
                    name: _item.name,
                    label: _item.label,
                    entity: _qualifier.name,
                    documentation: _item.documentation,
                    description: _item.description,
                    dependencies: _item.dependencies
                })

            })


        }
    }
    /*
        function _executeApiDeclaration(_apiArray) {
            if (_apiArray && _apiArray.length > 0) {
                var text = ''
                _apiArray.forEach(item => {
     
                    text = text.concat(`() "${_puml_api_path(item.label)}" as ${item.name} \n`)
                })
                return text
            } else {
                return ''
            }
        }
    */

    function _addSchemas(_tmpSchemas) {

        const _schemas = []
        const keysSc = Object.keys(_tmpSchemas)

        keysSc.forEach(_sch => {
            const _aux = _auxExtendedEntities.find(item => item.name === _sch)
            if (_aux) {
                _tmpSchemas[_sch] = JSON.parse(JSON.stringify(_aux))
            } else {
                _addExtendedEntity(_sch)
            }
            _addSubTypes(_sch)

        })

        function _addSubTypes(_input) {
            if (_input === 'assetType') {
                _input = _serviceDomain.assetType
            }
            const _subTypes = _entities.filter(_elem => {
                return _elem.extends === _input
            })

            if (_subTypes.length > 0) {
                _subTypes.forEach(_elem => {
                    const _elemSubType = _auxExtendedEntities.find(item => item.name === _elem.name)
                    if (_elemSubType) {
                        _tmpSchemas[_elem.name] = JSON.parse(JSON.stringify(_elemSubType))
                    } else {
                        throw new Error(`_addSchemas - Schema not found ${_elem.name}. Ref 001202122`)
                    }
                })
            }
        }
        function _addExtendedEntity(_entity) {
            const _extendedEntity = _entities.find(_item => _item.name === _entity)
            if (!_extendedEntity) {
                throw new Error(`_addSchemas - Schema not found ${_entity}. Ref 001202122`)
            }
            const _new = JSON.parse(JSON.stringify(_extendedEntity))
            _auxExtendedEntities.push(_extendedEntity)
            resolveExtendedEntities()
        }


        let change = true
        let count = 0
        do {
            change = false
            const _schs = Object.values(_tmpSchemas)
            _schs.forEach(_sch => {
                if (_sch.typeOf) {
                    const _aux = _auxExtendedEntities.find(item => item.name === _sch.typeOf)
                    if (_aux) {
                        _tmpSchemas[_sch.typeOf] = JSON.parse(JSON.stringify(_aux))
                        _addSubTypes(_sch.typeOf)
                    }
                }
                _sch.properties.forEach(_prop => {
                    if (_prop.object) {

                        if (!_tmpSchemas[_prop.object]) {
                            const _aux = _auxExtendedEntities.find(item => item.name === _prop.object)
                            if (_aux) {

                                _tmpSchemas[_prop.object] = JSON.parse(JSON.stringify(_aux))
                                _addSubTypes(_prop.object)
                                change = true
                            }

                        }
                    }
                })

            })
            if (count++ > 10000) throw new Error('Generate_Technical_Model bucle in _addSchemas')
        } while (change);



        const keysSc2 = Object.keys(_tmpSchemas)

        keysSc2.forEach(_sch => {

            const _subTypes = _auxExtendedEntities.filter(_elem => {
                return _elem.typeOf === _sch
            })

            if (_subTypes.length > 0) {
                _subTypes.forEach(_elem => {
                    _tmpSchemas[_elem.name] = JSON.parse(JSON.stringify(_elem))
                })
            }
        })
        const keysSc3 = Object.keys(_tmpSchemas)

        keysSc3.forEach(_sch => {
            if (_tmpSchemas[_sch].typeOf) {
                const _aux = _tmpSchemas[_sch].typeOf
                _tmpSchemas[_sch].typeOf = _aux
                if (_tmpSchemas[_aux]) {
                    if (!_tmpSchemas[_aux].subTypes) _tmpSchemas[_aux].subTypes = []
                    _tmpSchemas[_aux].subTypes.push(_sch)
                }
            }
        })

        Object.keys(_tmpSchemas).forEach(_key => {
            if (_key.toLowerCase() === 'controlrecord') {
                _tmpSchemas[_key].properties = _tmpSchemas[_key].properties.filter(_prop => _prop.name.toLowerCase() != 'contextdata')
                // _tmpSchemas[_key].properties = _tmpSchemas[_key].properties.filter(_prop => _prop.object != _pattern.behaviorQualifierType)
                // for (const _bq of _serviceDomain.controlRecord.behaviorQualifiers) {
                //     _tmpSchemas[_key].properties.push({
                //         name: _bq.name,
                //         label: _bq.label,
                //         description: _bq.description,
                //         type: "array",
                //         required: true,
                //         object: _buildQualifierName(_bq.entity),
                //         isQualifier: true

                //     })
                // }

            }
            _addSchema(_tmpSchemas[_key])
        })


        return _schemas

        function _addSchema(_item) {
            const _itemSchema = JSON.parse(JSON.stringify(_item))
            _itemSchema.name = _item.name
            _itemSchema.basedOnEntity = _item.name

            if (!_itemSchema.properties) {
                throw new Error(`generate Technical Error. _addSchema.  Entity ${_item.name} has not properties`)
            }

            for (const _prop of _itemSchema.properties) {
                if (_prop.object) _prop.object = _prop.object
            }

            const _index = _schemas.findIndex(_item => _item.name === _itemSchema.name)
            if (_index < 0) _schemas.push(_itemSchema)
        }
    }

    // important, these entity and services are being completed along the entire script. Must be added to the return schema at the end of the script, not before
    _addEntity(_contextDataEntity, true)
    _addService(_getContextDataService)

    /*if (_referenceDataEntities) {
        _referenceDataEntities.forEach(_item => {
            const _property = {
                name: _item.name,
                label: _item.label,
                type: 'object',
                object: _item.entity
            }
     
            _referenceDataEntity.properties.push(_property)
        })
    }*/
    // _addEntity(_referenceDataEntity)

    /*
    if (_configurationEntities) {
        _configurationEntities.forEach(_item => {
            const _property = {
                name: _item.name,
                label: _item.label,
                type: 'object',
                object: _item.entity
            }
     
            _configurationEntity.properties.push(_property)
        })
    }*/
    // _addEntity(_configurationEntity)

    if (_gatewayService) { _addService(_gatewayService) }
    if (_structuringService) { _addService(_structuringService) }


    _completeEntityModel()
    _technicalModel.extendedEntities = _auxExtendedEntities

    // include the Apis

    _technicalModel.apis.coreApi.schemas = _addSchemas(_coreApiSchemas)
    if (_technicalModel.apis.configurationApi) _technicalModel.apis.configurationApi.schemas = _addSchemas(_configurationApiSchemas)


    // Filter out 'configurationRepository' from domain services dependencies and add configuration entities as repositories
    /* (Alfredo - Removed from Bankinter)
    
    _technicalModel.domainServices.forEach(_item => {
        // First, filter out 'configurationRepository'
        const filteredConfigurationDeps = _item.dependencies.filter(_dep => _dep !== 'configurationCommand');
        const filteredReferenceDataDeps = _item.dependencies.filter(_dep => _dep !== 'referenceDataCommand');

        // Check if 'configurationRepository' was in the original dependencies
        if (_item.dependencies.includes('configurationCommand')) {
            // Add all configuration entities as repositories
            const configEntities = _technicalModel.roots.configuration.entities.map(entity => entity.entity + 'Command');

            // Combine filtered dependencies with new configuration entities
            _item.dependencies = [...filteredConfigurationDeps, ...configEntities];
        }

        if (_item.dependencies.includes('referenceDataCommand')) {
            // Add all configuration entities as repositories
            const configEntities = _technicalModel.roots.referenceData.entities.map(entity => entity.entity + 'Command');

            // Combine filtered dependencies with new configuration entities
            _item.dependencies = [...filteredReferenceDataDeps, ...configEntities];
        }
    });\*/

    _technicalModel.technicalPattern = _serviceDomain.technicalPattern
    _technicalModel.type = _serviceDomain.type

    return _technicalModel

    function _buildQualifierName(str) {
        if (str) {
            if (typeof str !== 'string') {
                throw new Error(`Generate_Technica_model. _buildQualifierName(). Input is not a string: ${JSON.stringify(str)}`)
            }
            let _out = 'bq' + str.charAt(0).toUpperCase() + str.slice(1);
            return _out.replaceAll(' ', '')
        } else {
            return str
        }
    }

    function _buildBehaviorQualifierEntity(bqEntityName, bqs) {
        let _bqProperties = []
        bqs.forEach(_bq => {
            let _bqType
            let _bqName
            if (_bq.singleQualifier) {
                _bqType = 'object'
                _bqName = _camelCase(_bq.label)
            }
            else {
                _bqType = 'array'
                _bqName = _camelCase(_pluralize(_bq.name), _bq.label)
            }
            _bqProperties.push({
                name: _bqName,
                label: _bq.label,
                type: _bqType,
                required: true,
                object: _buildQualifierName(_bq.entity)
            })
        })

        return {
            "name": bqEntityName,
            "label": bqEntityName,
            "properties": _bqProperties,
            "type": "object",
            "object": bqEntityName,
            "description": "Entity with the lists of Behavior Qualifiers for the Service Domain",
            "documentation": "Entity with the lists of Behavior Qualifiers for the Service Domain"
        }
    }

    function _javaName(str) {

        if (str) {
            if (typeof str !== 'string') {
                throw new Error(`generatorGenAI. _javaName(). input is not a string: ${JSON.stringify(str)}`)
            }
            let _out = str.charAt(0).toUpperCase() + str.slice(1);
            return _out.replaceAll(' ', '')
        } else {
            return str
        }
    }

    function _camelCase(str, label) {
        if (str) {
            if (typeof str !== 'string') {
                throw new Error(`generateJava. _javaName(). input from ${label} is not a string: ${JSON.stringify(str)}`)
            }
            let _out = str.charAt(0).toLowerCase() + str.slice(1);
            return _out.replaceAll(' ', '')
        } else {
            return str
        }
    }

    function _pluralize(word) {
        if (typeof word !== 'string') {
            throw new Error(`_pluralize(): input is not a string: ${JSON.stringify(word)}`);
        }

        // Basic check: if word already ends with common plural suffixes, return it unchanged
        if (word.endsWith('s') && !word.endsWith('ss')) {
            return word; // already plural (e.g., "cars", "boxes", "terms")
        }

        // Basic pluralization rules for English
        if (word.endsWith('y') && !/[aeiou]y$/.test(word)) {
            return word.slice(0, -1) + 'ies';
        } else if (word.endsWith('s') || word.endsWith('x') || word.endsWith('z') ||
            word.endsWith('ch') || word.endsWith('sh')) {
            return word + 'es';
        } else {
            return word + 's';
        }
    }



}



export { GenerateTechnicalModel }

