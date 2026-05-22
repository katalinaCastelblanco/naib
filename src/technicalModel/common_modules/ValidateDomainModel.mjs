import fs from 'fs';
import { getPatternConfiguration } from '../reference/patternConfigurations.mjs'
import e from 'express';

function ValidateDomainModel(_serviceDomain, _entityModel, _providedServiceModel, _eventModel) {

    const SD_COMPONENTS = ["name", "label", "type", "documentation", "description", "pattern", "controlRecord", "referenceData",
        "configurations", "entities", "dependencies", "assetType", "createdAt", "scenarioName", "technicalPattern",
        "shortCode", "shortName", "tags", "version"]

    const TECHNICALPATTERN_VALUES = ["SpringbootSQL", "MongoDB"]
    const ENTITY_COMPONENTS = ["name", "label", "type", "properties", "extends", "documentation", "description", "object", "enumValue", "typeOf", "subTypes", "queryEntity", "abstract", "root"]
    const DEPENDENCY_COMPONENTS = ["name", "label", "service", "schema", "dependencies", "documentation", "description", "provider", "type", "uri", "topic"]
    const DEPENDENCY_TYPES = ["API", "Event", "Datastore", "BackendService", "AdHoc"]
    const PROPERTY_COMPONENTS = ["name", "label", "type", "object", "enumValues", "refType", "documentation", "description", "required", "reference", "constrain", "contextReference", "example", "constrain", "arrayType"]
    const ARRAY_TYPES = ["stringArray"]

    const COMMAND_COMPONENTS = ["name", "label", "events", "input", "dependencies", "documentation", "description", "aiGen"]
    const SERVICE_COMPONENTS = ["name", "label", "events", "input", "dependencies", "extends", "output", "outputList", "documentation", "description", "annotations", "byQualifier", "gatewayService", "structuringService", "aiGen"]
    const EVENT_COMPONENTS = ["name", "label", "dependencies", "schema"]
    const ACTION_TERMS_COMPONENTS = ["name", "documentation", "description", "filter", "input", "output", "outputList", "dependencies", "excludeEndpoint", "pathType"]

    const ROOTS = ["controlRecordRepository", "configurationRepository", "referenceDataRepository"]
    const COMMANDS = ["controlRecordCommand", "configurationCommand", "referenceDataCommand"]
    const BQ_COMPONENTS = ["name", "label", "entity", "documentation", "description", "dependencies", "actions", "singleQualifier"]
    const REFERENCE_DATA_ENTITY_COMPONENTS = ["name", "label", "documentation", "description", "dependencies", "entity"]
    //const CONFIGURATION_COMPONENTS = ["entities"]

    const CONFIGURATION_ENTITY_COMPONENTS = ["name", "label", "documentation", "description", "dependencies", "entity", "actions"]

    const PATTERNACTIONS_COMPONENTS = ["service", "inSchema", "outSchema", "outSchemaList", "bqService", "bqInSchema","serviceInput"]
    const PROPERTY_TYPE = ["string", "object", "array", "enumeration", "currency", "date", "number", "decimal", "integer", "timestamp", "boolean"]
    const AIGEN_VALUEs = ["prebuilt", "generate", "refine"]
    const PATH_TYPE_VALUES = ["default", "noCRId", "noBQId", "noIds"]

    const EXCLUDE_ENTITIES_VALIDATION = ["controlRecord", "assetType", "dummy"]
    const CONFIGURATION_ENTITY = 'configuration'
    const ASSETTYPE_ENTITY = 'assetType'
    const REFERENCEDATA_ENTITY = 'referenceData'
    const CONTEXTDATA_ENTITY = 'contextData'
    const REFERENCEDATAENTITY_ENTITY = 'referenceDataEntity'
    const CONFIGURATIONENTITY_ENTITY = 'configurationEntity'


    const _assessment = {
        model: _serviceDomain.name,
        pattern: _serviceDomain.pattern,
        warnings: [],
        incidences: [],
        errors: [],
        addWarning(input) {
            this.warnings.push(input)
            console.log('ValidateDomainModel - Warning', input)
        },
        addError(input) {
            this.errors.push(input)
            console.log('ValidateDomainModel - Error', input)
        },
        addIncidence(input) {
            this.incidences.push(input)
            console.log('ValidateDomainModel - Incidence', input)
        },
        stats() {
            return {
                warnings: this.warnings.length,
                incidences: this.incidences.length,
                errors: this.errors.length
            }
        }

    }

    const _pattern = getPatternConfiguration(_serviceDomain.pattern)
    if (!_pattern) {
        _assessment.addError(`E00000 - Pattern ${_serviceDomain.pattern} not supported found Domain Model ${_serviceDomain.name}`)
    } else {
        _validatePattern(_pattern)


        const _elements = Object.keys(_serviceDomain)

        _elements.forEach(_item => {
            if (!SD_COMPONENTS.includes(_item)) _assessment.addError(`E00001 - Wrong Element in Domain Model ${_item}`)
        })

        if (_serviceDomain.name) {
            _validateString(_serviceDomain.name, 'Service Domain Name')
        } else {
            _assessment.addError(`E00002 - Missing in Domain Model: "name"`)
        }

        if (_serviceDomain.technicalPattern) {
            if (!TECHNICALPATTERN_VALUES.includes(_serviceDomain.technicalPattern)) _assessment.addError(`E00001B - Wrong Technical Pattern in Domain Model ${_serviceDomain.technicalPattern}`)
        }

        if (_serviceDomain.assetType === _serviceDomain.controlRecord.entity) {
            //_assessment.addError(`E00002A - AssetType y Control record are same entity. Must be different `)
        }
        // control record
        _validateControlRecord(_serviceDomain.controlRecord)
        // configuration
        _validateConfiguration(_serviceDomain.configurations)
        // referenceData
        _validateReferenceData(_serviceDomain.referenceData)
        // asset Type
        _validateAssetType(_serviceDomain.assetType)
        // entities
        _validateEntities(_serviceDomain.entities)

        // dependencies
        _validateDependencies(_serviceDomain.dependencies)
    }

    function _validateString(_content, _element, allowEmpty) {
        if (!_content) {
            _assessment.addError(`E00003 - Missing Element in Domain Model: ${_element}`)
            return null
        }
        if (typeof _content != "string") {
            _assessment.addError(`E00004 - "${_element}" in Domain Model is not a String`)
        } else {
            if (_content.length === 0 && !allowEmpty) _assessment.addError(`E00005 - "${_element}" in Domain Model is empty`)
        }
    }

    function _validateAssetType(_assetType) {
        if (!_assetType) {
            _assessment.addError(`E00006 - Missing Element in Domain Model: AssetType`)
        } else {
            const _index = _serviceDomain.entities.findIndex(_elem => _elem.name === _assetType)
            if (_index < 0) _assessment.addError(`E00007 - Entity for AssetType ${_assetType} cannot be found`)
        }
    }

    function _validateControlRecord(_cr) {
        if (!_cr) {
            _assessment.addError(`E00008 - Missing Element in Domain Model: Control Record`)
            return null
        }
        if (!_cr.entity) {
            _assessment.addError(`E00009 - Missing Element in Domain Model: Control Record.Entity`)
        } else {
            const _index = _serviceDomain.entities.findIndex(_elem => _elem.name === _cr.entity)
            if (_index < 0) _assessment.addError(`E00010 - Control Record Entity ${_cr.entity} cannot be found`)
        }


        if (!_cr.behaviorQualifiers) {
            _assessment.addError(`E00011 - Missing Element in Functional Pattern: behaviorQualifiers`)
        } else {
            _validateBehaviorQualifiers(_cr.behaviorQualifiers)
        }
        function _validateBehaviorQualifiers(_qualifiers) {
            if (!_qualifiers) {
                _assessment.addError(`E00012 - Missing Element in Domain Model: "behaviorQualifiers}`)
                return null
            }
            if (!Array.isArray(_qualifiers)) {
                _assessment.addError(`E00013 - behaviorQualifiers component is not an Array`)
                return null
            }
            _qualifiers.forEach(_item => {
                if (Array.isArray(_item)) {
                    _assessment.addError(`E00014 - a least one behaviorQualifier in the Domain Model is an Array`)
                    return null
                }

                // verify right atributes
                const _atributtes = Object.keys(_item)

                _atributtes.forEach(_attribute => {
                    if (!BQ_COMPONENTS.includes(_attribute)) {
                        _assessment.addError(`E00015 - Behavior Qualifier ${_item.name} in Domain Model has wrong atribute ${_attribute}`)
                    }
                })
                if (!_item.name) {
                    _assessment.addError(`E00016 - Behavior Qualifier ${_item.name} in Domain Model lacks "name" atribute`)
                }
                if (_item.entity && !_findEntity(_item.entity)) _assessment.addError(`E00017 - Behavior Qualifier ${_item.name} has entity ${_item.entity} that cannot be found`)
                if (_item.dependencies) {
                    if (!Array.isArray(_item.dependencies)) {
                        _assessment.addError(`E00018 - Dependencies of Behavior Qualifier ${_item.name} is not an Array`)
                    } else {
                        _item.dependencies.forEach(_dep => {
                            const _index = _serviceDomain.dependencies.findIndex(_elem => _elem.name === _dep)
                            if (_index < 0) _assessment.addError(`E000019 - Dependency ${_dep} of Behavior Qualifier ${_item.name} cannot be resolved`)
                        })
                    }
                }
                if (_item.actions) {
                    _validateActions('Behavior Qualifier', _item.actions)
                }
                if (_item.singleQualifier && typeof _item.singleQualifier !== "boolean") {
                    _assessment.addError(`E0000191 - Single Qualifier in ${_dep} is not bolean`)
                }
            })

        }
        if (!_cr.actions) {
            _assessment.addError(`E00011B - Missing Element in Domain Model: actions`)
        } else {
            _validateActions('Control Record', _cr.actions)
        }
    }
    function _validateActions(_type, _actions) {
        if (!_actions) {
            _assessment.addError(`E00012Se- Missing Element in Domain Model: "actions"`)
            return null
        }
        if (!Array.isArray(_actions)) {
            _assessment.addError(`E00013B - "actions" component in "${_type}" is not an Array`)
            return null
        }
        let _patternActions

        switch (_type) {
            case 'Control Record': {
                _patternActions = JSON.parse(JSON.stringify(_pattern.actionTerms))
                break
            }
            case 'Configuration': {
                _patternActions = JSON.parse(JSON.stringify(_pattern.actionTermsForConfiguration))
                break
            }
            case 'Behavior Qualifier': {
                _patternActions = JSON.parse(JSON.stringify(_pattern.actionTermsForBq))
                break
            }
            default: {
                throw new Error('ValidateDomainModel. Wrong case input 000011sss2')
            }
        }

        for (const _action of _actions) {
            const _elems = Object.keys(_action)
            _elems.forEach(_elem => {
                if (!ACTION_TERMS_COMPONENTS.includes(_elem)) _assessment.addError(`E00070A - Action ${_action.name} for ${_type} in Service Domain has invalid element ${_elem} `)
                // Validate value of pathType
                if (_elem === 'pathType') {
                    if (!PATH_TYPE_VALUES.includes(_action.pathType)) _assessment.addError(`E00070B - Action ${_action.name} for ${_type} in Service Domain has invalid value "${_action.pathType}. The only valid value are ${PATH_TYPE_VALUES.join(', ')}" `)
                }
            })

            if (!_patternActions[_action.name]) {
                _assessment.addError(`E00070 - Action ${_action.name} for ${_type} in Service Domain is not defined for the Pattern `)
            } else {
                const _actionA = _patternActions[_action.name]
                if (!_actionA.service && _elems.length > 0) {
                    //  _assessment.addError(`E000704 - Action ${_action.name} for ${_type} in Service Domain is defined but not configured (no service assigned) `)
                }
            }

            if (_action.input) {
                if (!_findEntity(_action.input)) _assessment.addError(`E000701 - Action  Term Entity ${_action.name} for ${_type} has input entity ${_action.input} that cannot be found`)
            }
            if (_action.output) {
                if (!_findEntity(_action.output)) _assessment.addError(`E000702 - Action  Term Entity ${_action.name} for ${_type}has input entity ${_action.output} that cannot be found`)
            }
            if (_action.outputList) {
                if (!_findEntity(_action.outputList)) _assessment.addError(`E000703 - Action  Term Entity ${_action.name} for ${_type} has outputList entity ${_action.outputList} that cannot be found`)
            }

            if (_action.dependencies) {
                if (!Array.isArray(_action.dependencies)) {
                    _assessment.addError(`E00018D - Dependencies of  ${_action.name} for ${_type} is not an Array`)
                } else {
                    _action.dependencies.forEach(_dep => {
                        const _index = _serviceDomain.dependencies.findIndex(_elem => _elem.name === _dep)
                        if (_index < 0) _assessment.addError(`E000019ADD - Dependency ${_dep} in ${_action.name} for ${_type} cannot be resolved`)
                    })
                }
            }
            if (_action.filter) {
                if (!Array.isArray(_action.filter)) {
                    _assessment.addError(`E00018E - filter of ${_action.name} for ${_type} is not an Array`)
                } else {
                    _action.filter.forEach(_param => {
                        const _index = _serviceDomain.controlRecord.queryParams.findIndex(_elem => _elem.name === _param)
                        if (_index < 0) _assessment.addError(`E000019AED - Filter param ${_param} in ${_action.name} for ${_type} is not defined as queryparam`)
                    })
                }
            }
        }   
    }

    function _validateReferenceData(_content) {
        if (!_content) {
            _assessment.addError(`E00020 - Missing Element in Domain Model: Reference Data`)
            return null
        }
        if (!Array.isArray(_content)) {
            _assessment.addError(`E00021 - Model's Reference Data" is not an Array`)
            return null
        }

        _validateReferenceDataEntities(_content)

        function _validateReferenceDataEntities(_refDataEntities) {
            if (!_refDataEntities) {
                _assessment.addError(`E00022 - Missing Element in Domain Model's Reference Data: "entities"`)
                return null
            }

            _refDataEntities.forEach(_item => {
                if (Array.isArray(_item)) {
                    _assessment.addError(`E00023 - a least one Reference Data Entities in the Domain Model is an Array`)
                    return null
                }

                // verify right atributes
                const _atributtes = Object.keys(_item)

                _atributtes.forEach(_attribute => {
                    if (!REFERENCE_DATA_ENTITY_COMPONENTS.includes(_attribute)) {
                        _assessment.addError(`E00024 - Reference Data Entity ${_item.name} in Domain Model has wrong atribute ${_attribute}`)
                    }
                })
                if (!_item.name) {
                    _assessment.addError(`E00025 - At least one Reference Data Entity in Domain Model lacks "name" atribute`)
                }
                if (_item.entity && !_findEntity(_item.entity)) _assessment.addError(`E00026 - Reference Data Entity ${_item.name} has entity ${_item.entity} that cannot be found`)
                if (_item.dependencies) {
                    if (!Array.isArray(_item.dependencies)) {
                        _assessment.addError(`E00027 - Dependencies of Reference Data Entity ${_item.name} is not an Array`)
                    } else {
                        _item.dependencies.forEach(_dep => {
                            const _index = _serviceDomain.dependencies.findIndex(_elem => _elem.name === _dep)
                            if (_index < 0) _assessment.addError(`E000028 - Dependency ${_dep} of Reference Data Entity ${_item.name} cannot be resolved`)
                        })
                    }
                }
            })

        }
    }
    function _validateConfiguration(_content) {
        // Check if configurations field is missing entirely (undefined or null)
        if (_content === undefined || _content === null) {
            _assessment.addError(`E00029 - Missing Element in Domain Model: Configuration`)
            return null
        }

        // Verify it's an array
        if (!Array.isArray(_content)) {
            _assessment.addError(`E00023A - The Configuration in the Domain Model is not an Array`)
            return null
        }

        // Empty arrays are valid - only validate contents if there are items
        // Services without configuration entities can have an empty configurations array
        if (_content.length > 0) {
            _validateConfigurationEntities(_content)
        }

        function _validateConfigurationEntities(_entities) {
            if (!_entities) {
                _assessment.addError(`E00022C - Missing Element in Domain Model's Configuration: "entities"`)
                return null
            }
            if (!Array.isArray(_entities)) {
                _assessment.addError(`E00022D - Configuration Entities is not an Array`)
                //    return null
            } else {

                _entities.forEach(_item => {
                    if (Array.isArray(_item)) {
                        _assessment.addError(`E00023C - a least one Configuration Entities in the Domain Model is an Array`)
                        return null
                    }

                    // verify right atributes
                    const _atributtes = Object.keys(_item)

                    _atributtes.forEach(_attribute => {
                        if (!CONFIGURATION_ENTITY_COMPONENTS.includes(_attribute)) {
                            _assessment.addError(`E00024C - ConfigurationEntity ${_item.name} in Domain Model has wrong atribute ${_attribute}`)
                        }
                    })
                    if (!_item.name) {
                        _assessment.addError(`E00025C - At least one Configuration Data Entity in Domain Model lacks "name" atribute`)
                    }
                    if (_item.entity && !_findEntity(_item.entity)) _assessment.addError(`E00026C - Configuration Entity ${_item.name} has entity ${_item.entity} that cannot be found`)

                    if (_item.actions) _validateActions('Configuration', _item.actions)

                })

            }

        }

    }

    function _validateEntities(_content) {
        if (!_content) {
            _assessment.addError(`E00030 - Missing Element in Domain Model: Entities}`)
            return null
        }
        if (!Array.isArray(_content)) {
            _assessment.addError(`E00031 - Entities component is not an Array`)
            return null
        }
        _content.forEach(_item => {
            if (Array.isArray(_item)) {
                _assessment.addError(`E00032 - Entity ${_item} in Entities component is an Array`)
                return null
            }


            const _atributtes = Object.keys(_item)

            _atributtes.forEach(_attribute => {
                if (!ENTITY_COMPONENTS.includes(_attribute)) {
                    _assessment.addError(`E00033 - Entity ${_item.name} in Entities has wrong atribute ${_attribute}`)
                }
                if (_attribute === 'refType') {
                    _item._object = _item.refType
                    delete _item.refType
                }

            })
            if (!_item.name) {
                _assessment.addError(`E00034 - Entity ${_item.name} in Entities lacks "name" atribute`)
            }


            if (_item.extends && !_findEntity(_item.extends)) _assessment.addError(`E00035 - Entity ${_item.name} extends entity ${_item.extend} that cannot be found`)
            if (_item.properties) {
                if (!Array.isArray(_item.properties)) {
                    _assessment.addError(`E00032B - Entity ${_item.name} Properties is not an Array`)
                } else {
                    _item.properties.forEach(_prop => {
                        const _propertyComponents = Object.keys(_prop)
                        _propertyComponents.forEach(_comp => {
                            if (!PROPERTY_COMPONENTS.includes(_comp)) _assessment.addError(`E00032CD - Entity "${_item.name}" in model has property "${_prop.name}" with invalid atribute "${_comp}"`)

                        })

                        if (_prop.required) {
                            if (typeof _prop.required !== "boolean") _assessment.addError(`E000322 - Entity "${_item.name}" has property "${_prop.name}" with non bolean "required" atribute`)
                        }
                        if (_prop.type === 'object') {
                            if (!(_prop.object || _prop.reference || _prop.contextReference)) _assessment.addError(`E00032C - Entity "${_item.name}" has property "${_prop.name}" of type ${_prop.type} without object element`)
                        }
                        if (_prop.type === 'array') {
                            if (!(_prop.object || _prop.arrayType || _prop.reference || _prop.contextReference)) _assessment.addError(`E00032D - Entity "${_item.name}" has property "${_prop.name}" of type ${_prop.type} without object or arrayType element`)
                        }
                        if (_prop.arrayType) {
                            if (!ARRAY_TYPES.includes(_prop.arrayType)) _assessment.addError(`E00032H - Entity "${_item.name}" in model has property "${_prop.name}" with invalid atribute "${_prop.arrayType}"`)
                        }
                        ARRAY_TYPES
                        if (_prop.object && !_findEntity(_prop.object)) {
                            _assessment.addError(`E00036 - Entity "${_item.name}" has property "${_prop.name}" with object "${_prop.object}" that cannot be found`)
                        }
                        if (!(PROPERTY_TYPE.includes(_prop.type) || ARRAY_TYPES.includes(_prop.type))) _assessment.addError(`E00062B - Entity "${_item.name}" in model has property "${_prop.name}" with type "${_prop.type}" that is not valid`)
                        if (_prop.type == "currency") {
                            _prop.type = 'object'
                            _prop.object = 'currencyAmount'
                        }
                    })
                }
            } else {
                _assessment.addError(`E00036B - Entity "${_item.name}" has no properties element`)
            }
        })
    }


    function _validateDependencies(_content) {
        if (!_content) {
            _assessment.addError(`E00037 - Missing Element in Domain Model: Dependencies}`)
            return null
        }
        _content.forEach(_item => {
            if (Array.isArray(_item)) {
                _assessment.addError(`E00038 - A component od dependencies is an Array`)
                return null
            }

            // verify right atributes
            const _atributtes = Object.keys(_item)

            _atributtes.forEach(_attribute => {
                if (!DEPENDENCY_COMPONENTS.includes(_attribute)) {
                    _assessment.addError(`E00040 - Dependency ${_item.name} in Dependencies has wrong atribute ${_attribute}`)
                }
            })
            if (!_item.name) {
                _assessment.addError(`E00041 - Dependency element in Dependencies lacks "name" atribute`)
            }
            if (!_item.type) {
                _assessment.addError(`E00042 - Dependency ${_item.name} in Dependencies lacks "type" atribute`)
            } else {
                if (!DEPENDENCY_TYPES.includes(_item.type)) {
                    _assessment.addError(`E00043 - Dependency ${_item.name} in Dependencies has wrong type atribute ${_item.type}`)
                }
            }
            if (!_item.service) {
                _assessment.addError(`E00044 - Dependency ${_item.name} in Dependencies lacks "service" atribute`)
            }
            if (!_item.provider) {
                _assessment.addError(`E00045 - Dependency ${_item.name} in Dependencies lacks "provider" atribute`)
            }
            if (_item.schema) {
                if (!_findEntity(_item.schema)) _assessment.addError(`E00046 - Dependency ${_item.name} has schema ${_item.schema} that cannot be found`)
            }
        })
    }


    function _findEntity(_entity) {
        const _index = _serviceDomain.entities.findIndex(_item => _item.name === _entity)
        if (_index < 0) {
            if (!_entityModel[_entity]) return false
        }
        return true
    }


    function _validatePattern(_pattern) {

        _validatePatternEntity(CONFIGURATION_ENTITY)
        _validatePatternEntity(ASSETTYPE_ENTITY)
        _validatePatternEntity(REFERENCEDATA_ENTITY)
        _validatePatternEntity(CONTEXTDATA_ENTITY)
        _validatePatternEntity(CONFIGURATIONENTITY_ENTITY)
        _validatePatternEntity(REFERENCEDATAENTITY_ENTITY)

        // validate behavior qualifier type
        if (!_pattern.behaviorQualifierType) {
            _assessment.addError(`E00047 - Missing Element in Functional Pattern: behaviorQualifierType`)
        } else {
            _validatePatternEntity(_pattern.behaviorQualifierType)
        }

        // validate asset Type
        if (!_pattern.assetType) {
            _assessment.addError(`E00048 - Missing Element in Functional Pattern: assetType`)
        } else {
            _validatePatternEntity(_pattern.assetType)
        }

        // validate control record

        if (!_pattern.controlRecord) {
            _assessment.addError(`E00049 - Missing Element in Functional Pattern: controlRecord`)
        } else {
            if (!_pattern.controlRecord.genericArtifact) {
                _assessment.addError(`E00050 - Missing Element in Functional Pattern: genericArtifact`)
            } else {
                _validatePatternEntity(_pattern.controlRecord.genericArtifact)
            }

            if (_pattern.controlRecord.commands) {
                if (!Array.isArray(_pattern.controlRecord.commands)) {
                    _assessment.addError(`E00051 - Commands in Functional Pattern is not an Array`)
                } else {
                    _pattern.controlRecord.commands.forEach(_item => {
                        const _keys = Object.keys(_item)
                        _keys.forEach(_key => {
                            if (!COMMAND_COMPONENTS.includes(_key)) _assessment.addError(`E00052 - Wrong Element "${_key} in Commamd ${_item.name}`)
                        })
                        if (!_item.name) _assessment.addError(`E00053 - Command in Functional Patterns without name`)
                        if (_item.dependencies) _validatePatternDependencies('COMMAND', _item.name, _item.dependencies)
                        if (_item.input) _validatePatternEntity(_item.input)
                        if (_item.aiGen) {
                            if (!AIGEN_VALUEs.includes(_item.aiGen)) _assessment.addError(`E00053A - Wrong aiGen value ${_item.aiGen} in Command ${_item.name} in Functional Patterns`)
                        }
                        if (_item.events) {
                            if (!Array.isArray(_item.events)) _assessment.addError(`E00053EV - Coomand ${_item} in Functional Patterns has event component that is not an array`)
                            _item.events.forEach(_event => _validatePatternEvents(_event))
                        }
                    })
                }
            }

        }

        // validate Domain Services
        if (!_pattern.domainServices) {
            _assessment.addError(`E00054 - Missing Element in Functional Pattern: domainServices`)
        } else {

            if (!Array.isArray(_pattern.domainServices)) {
                _assessment.addError(`E00055 - "domainServices" in Functional Pattern is not an Array`)
            } else {
                _pattern.domainServices.forEach(_item => _validatePatternService(_item))
            }
        }

        if (!_pattern.actionTerms) {
            _assessment.addError(`E000551 - Missing Element in Functional Pattern: actions`)
        } else {
            _validatePatternActions(_pattern.actionTerms)
        }



        function _validatePatternActions(_actions) {
            if (!_actions) {
                _assessment.addError(`E00012B- Missing Element in Pattern : "actions"`)
                return null
            }

            for (const [_action, _value] of Object.entries(_pattern.actionTerms)) {
                const STANDARD_ENTITIES = ["controlRecord","controlRecordExternal", "assetType"]
                const _keys = Object.keys(_value)
                _keys.forEach(_key => {
                    if (!PATTERNACTIONS_COMPONENTS.includes(_key)) _assessment.addError(`E00071 - Action Term ${_action} in Functional Pattern has wrong element ${_key}`)
                })
                if (_value.service) {
                    _validatePatternService(_value.service)
                } else {
                    if (_keys.length > 0) _assessment.addError(`E00071B - Action Term ${_action} in Functional Pattern is missing a Service`)
                }
                if (_value.inSchema && !STANDARD_ENTITIES.includes(_value.inSchema)) {
                    if (!_entityModel[_value.inSchema]) _assessment.addError(`E0007145 - Action Term ${_action} in Functional Pattern has inSchema ${_value.inSchema}  not declared in the Entity Model`)
                }
                if (_value.outSchema && !STANDARD_ENTITIES.includes(_value.outSchema)) {
                    if (!_entityModel[_value.outSchema]) _assessment.addError(`E0007145 - Action Term ${_action} in Functional Pattern has outSchema ${_value.outSchema} not declared in the Entity Model`)
                }
                if (_value.outSchemaList && !STANDARD_ENTITIES.includes(_value.outSchemaList)) {
                    if (!_entityModel[_value.outSchemaList]) _assessment.addError(`E0007145 - Action Term ${_action} in Functional Pattern has outSchemaList ${_value.outSchemaList} not declared in the Entity Model`)
                }
            }
        }

        function _validatePatternEntity(_entityName) {

            const _entity = _entityModel[_entityName]

            if (!_entity) {
                if (!EXCLUDE_ENTITIES_VALIDATION.includes(_entityName)) _assessment.addError(`E00056 - Entity ${_entityName} in Functional Pattern can not be found in Entity Model`)
                return
            }
            if (Array.isArray(_entity)) {
                _assessment.addError(`E00057 - Entity ${_entity} in Entities component is an Array`)
                return
            }

            const _keys = Object.keys(_entity)
            _keys.forEach(_key => {
                if (!ENTITY_COMPONENTS.includes(_key)) _assessment.addError(`E00058 - Entity ${_entity.name} in Functional Pattern has wrong element ${_key}`)
            })

            // verify right atributes
            let _atributtes = []
            if (_entity.properties && !Array.isArray(_entity.properties)) _assessment.addError(`E00059 - properties of Entity ${_entity} in Entities component is an not Array`)


            if (!_entity.name) {
                _assessment.addError(`E00060 - Entity ${_entity.name} in Functional Pattern lacks "name" atribute`)
            }
            if (_entity.extends && !_findEntity(_entity.extends)) _assessment.addError(`E00061 - Entity ${_entity.name} in Functional Pattern extends entity ${_entity.extend} that cannot be found`)
            if (_entity.properties) {
                if (!Array.isArray(_entity.properties)) {
                    _assessment.addError(`E00061B - Template Entity ${_entity.name} Properties is not an Array`)
                } else {
                    _entity.properties.forEach(_prop => {
                        const _propertyComponents = Object.keys(_prop)
                        _propertyComponents.forEach(_comp => {
                            if (!PROPERTY_COMPONENTS.includes(_comp)) _assessment.addError(`E000621 - Entity "${_entity.name}" in model has property "${_prop.name}" with invalid atribute "${_comp}"`)

                        })

                        if (_prop.required == null) {
                            _assessment.addError(`E00062B1 - Entity "${_entity.name}" has property "${_prop.name}" without "required" atribute`)
                        } else {
                            if (typeof _prop.required !== "boolean") _assessment.addError(`E000322 - Entity "${_entity.name}" has property "${_prop.name}" with non bolean "required" atribute`)
                        }
                        if (!PROPERTY_TYPE.includes(_prop.type)) _assessment.addError(`E00062B - Entity "${_entity.name}" in Functional Pattern has property "${_prop.name}" with type "${_prop.type}" that is not valid`)
                        if (_prop.object && !_findPatternEntity(_prop.object)) _assessment.addError(`E00062 - Entity "${_entity.name}" in Functional Pattern has property "${_prop.name}" with object "${_prop.object}" that cannot be found`)

                    })

                }
            } else {
                _assessment.addError(`E00061C - Template Entity ${_entity.name} lacks Properties element`)
            }
            function _findPatternEntity(_entity) {

                if (!_entityModel[_entity]) return false
                return true
            }

            if (_entity.extends) {
                _validatePatternEntity(_entity.extends)
            }
        }
        function _validatePatternEvents(_eventName) {

            const _event = _eventModel[_eventName]

            if (!_event) {
                _assessment.addError(`E00056EV - Event ${_eventName} in Functional Pattern can not be found in Event Model`)
                return
            }
            if (Array.isArray(_event)) {
                _assessment.addError(`E00057EV - Event ${_event} in EventModel component is an Array`)
                return
            }

            const _keys = Object.keys(_event)
            _keys.forEach(_key => {
                if (!EVENT_COMPONENTS.includes(_key)) _assessment.addError(`E00058EV - Event ${_event.name} in Functional Pattern has wrong element ${_key}`)
            })

            // verify right atributes
            let _atributtes = []

            if (!_event.name) {
                _assessment.addError(`E00060EV - Event ${_event.name} in Functional Pattern lacks "name" atribute`)
            }
            //if (_event.extends && !_findEntity(_event.extends)) _assessment.addError(`E00061EV - Event ${_event.name} in Functional Pattern extends _event ${_entity.extend} that cannot be found`)
            if (_event.schema) {
                if (Array.isArray(_event.schema)) {
                    _assessment.addError(`E00061EV - Template Event ${_event.name} Schema is an Array`)
                } else {

                    if (!_findPatternEntity(_event.schema)) _assessment.addError(`E00062EV - Event "${_event.name}" in Functional Pattern has schema "${_event.schema} that cannot be found`)
                }
            } else {

                _assessment.addError(`E00063EV - Event "${_event.name}" in Functional Pattern lacks schema`)
            }
            function _findPatternEntity(_entity) {

                if (!_entityModel[_entity]) return false
                return true
            }
        }

        function _validatePatternDependencies(_itemType, _itemName, _itemDependencies) {
            for (const _dependency of _itemDependencies) {
                let _found = false

                if (ROOTS.includes(_dependency) || COMMANDS.includes(_dependency)) {
                    _found = true
                } else {
                    if (_providedServiceModel[_dependency]) {
                        _found = true
                    } else {
                        if (_pattern.controlRecord.commands && Array.isArray(_pattern.controlRecord.commands)) {
                            const _index = _pattern.controlRecord.commands.findIndex(_item => _item.name === _dependency)
                            if (_index > -1) _found = true
                        }
                    }
                }
                if (_found === false) {
                    _assessment.addError(`E00063 - ${_itemType}: ${_itemName} in Functional Pattern has dependency "${_dependency}" that cannot be found`)
                }
            }
        }

        function _validatePatternService(_item) {
            const _service = _providedServiceModel[_item]
            if (!_service) {
                _assessment.addError(`E00064 - Service "${_item} in Functional Pattern that cannot be found`)
            } else {
                const _keys = Object.keys(_service)
                _keys.forEach(_key => {
                    if (!SERVICE_COMPONENTS.includes(_key)) {
                        _assessment.addError(`E00065 - Wrong Element "${_key}" in Functional Pattern Service "${_item}"`)
                    }
                })
                if (_item.aiGen) {
                    if (!AIGEN_VALUEs.includes(_item.aiGen)) _assessment.addError(`E00065A - Wrong aiGen value ${_item.aiGen} in Service ${_item.name} in Functional Patterns`)
                }
                if (!_service.name) _assessment.addError(`E00066 - Service in Functional Patterns without name`)
                if (_service.dependencies) {
                    _validatePatternDependencies('Service', _service.name, _service.dependencies)
                }
                if (_service.input) _validatePatternEntity(_service.input)
                if (_service.output) _validatePatternEntity(_service.output)
                if (_service.events) {
                    if (!Array.isArray(_service.events)) _assessment.addError(`E00066EV - Service ${_item} in Functional Patterns has event compoennt that is not an array`)
                    _service.events.forEach(_event => _validatePatternEvents(_event))
                }
            }
        }
    }
    return {
        assessment: _assessment,
        validatedModel: _serviceDomain
    }


}
export { ValidateDomainModel }

