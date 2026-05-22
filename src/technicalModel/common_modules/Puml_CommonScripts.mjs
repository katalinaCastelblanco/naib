import Handlebars from "handlebars"

function _puml_api_path(_name) {
    if (_name) {
        return '/' + _name
            .replace(/[^a-zA-Z0-9 ]/g, '')
            .replace(/[' ']/g, '-')
            .toLowerCase().trim()
    } else {
        return '_NAME_NOT_DEFINED'
    }
}


function _nameNoSpecialChars(text) {
    return text.trim()
        .replaceAll('á', 'a')
        .replaceAll('é', 'e')
        .replaceAll('í', 'i')
        .replaceAll('ó', 'o')
        .replaceAll('ú', 'u')
        .replaceAll('ñ', 'n')
}

function _prepare_name(_name) {

    if (_name) {
        return _name.trim().replaceAll(' ', '_')
            .replace(/[^a-zA-Z0-9_]/g, '')
            .toLowerCase()

    } else {
        return '_NAME_NOT_DEFINED'
    }
}

function _buildISO20022EntityModel(_service, _entityModel, _extendEntities) {

    const _root = _service.assetType

    if (!_root) {
        throw new Error(`_buildISO20022EntityModel: Invalid AssetType ${_service.assetType}`)
    }
    _service.referenceData = []
    let changes = true

    _replaceEntity(_root)

    do {
        changes = false

        _service.entities.forEach(_item => {
            if (_item.name == 'Reconciliation') {
                const a = '1'
            }
            if (_item.extends && _extendEntities == false) {
                _replaceEntity(_item.extends)
            }
            for (const _prop of _item.properties) {
                if (_prop.type === 'CurrencyAndAmount') _prop.type = 'currency'
                if (_prop.object) {
                    if (_prop.extend == false) {
                        _replaceEntity(_prop.object, false)
                    } else {
                        _replaceEntity(_prop.object)
                    }
                }
                if (_prop.reference) {
                    _addReferenceData(_prop.reference)
                }
                delete _prop.extend
            }

            // find for subtypes

            if (!_service.excludeSubtypes.includes(_item.name)) {
                const _subtypes = _findsubtypes(_item.name)
                _subtypes.forEach(_subtype => {
                    if (_extendEntities == true) {
                        _replaceEntity(_subtype, false)
                    } else {
                        _replaceEntity(_subtype)
                    }
                })
            } else {
                if (!_item.label.includes('*')) _item.label = _item.label + "*"
            }
        })

    } while (changes)


    function _replaceEntity(_entity, _extend) {
        //if (_entity === 'InvestmentAccount') {
        //    const debugStop = 1
        //}
        if (_extend == null) _extend = true
        if (_service.excludeTypes.includes(_entity)) return null
        const index = _service.entities.findIndex(_item => _item.name === _entity)
        if (index < 0) {
            let _obj = _entityModel[_entity]

            if (!_obj) {
                throw new Error(`_buildISO20022EntityModel: Invalid Entity ${_entity}`)
            }
            let _newEntity = JSON.parse(JSON.stringify(_obj))

            if (_extendEntities == true) {
                if (_newEntity.extends) {
                    if (_extend == true) {
                        let _moreExtend = true

                        do {
                            _moreExtend = false
                            _newEntity = _extendEntity(_newEntity)
                            if (_newEntity.extends) _moreExtend = true
                        } while (_moreExtend == true)
                    } else {
                        delete _newEntity.extends
                    }
                }
                const _subtypes = _findsubtypes(_entity)
                if (_subtypes.length > 0) {

                    _newEntity.properties.push({
                        name: "type",
                        type: "string",
                        label: `Type of ${_newEntity.label}`
                    })
                    _subtypes.forEach(_subtype => {
                        _newEntity.properties.push({
                            name: "subType" + _subtype,
                            type: "object",
                            object: _subtype,
                            label: "subType " + _subtype,
                            extend: false
                        })
                    })
                }
            }


            _service.entities.push(_newEntity)

            console.log(`Added Entity : ${_entity}`)
            changes = true
        }
    }
    function _findsubtypes(_entity) {
        const _subtypes = []
        if (!_service.excludeSubtypes.includes(_entity)) {
            for (const [_ent, _def] of Object.entries(_entityModel)) {
                if (_def.extends === _entity) {
                    _subtypes.push(_ent)
                }
            }
        }
        return _subtypes
    }


    function _extendEntity(_entity) {
        const _extended = _entityModel[_entity.extends]
        if (!_extended) {
            throw new Error(`_buildISO20022EntityModel: Invalid Entity ${_entity.extends}`)
        }
        _extended.properties.forEach(_item => {
            _entity.properties.push(_item)
        })
        if (_extended.extends) {
            _entity.extends = _extended.extends
        } else {
            delete _entity.extends
        }
        return _entity
    }
    function _addReferenceData(_entity) {
        if (_entity === _root) return null

        const _refDataEntity = _entity + "_REF"
        const index = _service.referenceData.findIndex(_item => _item.name === _refDataEntity)
        if (index < 0) {
            const _obj = _entityModel[_entity]
            if (!_obj) {
                throw new Error(`_buildISO20022EntityModel: Invalid Entity ${_entity}`)
            }
            const _referenceEntity = {
                name: _refDataEntity,
                label: _obj.label,
                entity: _refDataEntity,
                dependencies: [`${_entity}_REF_DEP`]
            }
            _service.referenceData.push(_referenceEntity)

            const _referenceDataEntity = {
                name: _refDataEntity,
                label: _obj.label,
                properties: []
            }
            _service.entities.push(_referenceDataEntity)

            const _referenceDataDependency = {
                name: `${_entity}_REF_DEP`,
                label: _obj.label + "Dependency",
                type: "API",
                service: `${_entity}`,
                provider: `${_entity} Service`,
                uri: "Defaulted",
                schema: _refDataEntity,
                documentation: `Dependency to retrieve ${_entity} data from another service `
            }

            const _serv = _findService(_entity)
            if (_serv) {
                _referenceDataDependency.service = _serv.service
                _referenceDataDependency.type = _serv.type
                _referenceDataDependency.provider = _serv.provider
                _referenceDataDependency.uri = _serv.uri
                _referenceDataDependency.documentation = _serv.documentation
            }
            _service.dependencies.push(_referenceDataDependency)

            function _findService(_service) {
                return null
            }
            console.log(`Reference Data added : ${_entity}`)
            changes = true
        }
    }

    delete _service.excludeSubtypes
    delete _service.excludeTypes
    return _service
}

function handleBarsHelpers() {
    Handlebars.registerHelper('javaName', function (name) {
        if (name) {
            if (!(typeof name == 'string')) {
                throw new Error(`Common Scripts. javaName Helper. input is not a string: ${JSON.stringify(name)}. ${JSON.stringify(removeSch)}`)
            }
            return _javaName(name, 'javaName')

        } else {
            return name
        }
    })
    Handlebars.registerHelper('camelCase', function (name) {
        if (name) {
            if (!(typeof name == 'string')) {
                throw new Error(`Common Scripts. javaName Helper. input is not a string: ${JSON.stringify(name)}. ${JSON.stringify(removeSch)}`)
            }

            return _camelCase(name, 'camelCase')

        } else {
            return name
        }
    })
    Handlebars.registerHelper('lowerCase', name => name.toLowerCase())

    Handlebars.registerHelper('isList', type => type == 'list')
    Handlebars.registerHelper('isEqual', function (input, value) {
        return input === value
    })

    Handlebars.registerHelper('isEqualToAny', function (input, ...values) {
        return values.includes(input.toLowerCase());
    });

    Handlebars.registerHelper('endsWith', function (input, value) {
        return input.toLowerCase().endsWith(value.toLowerCase());
    });

    Handlebars.registerHelper('string2Array', function (string, separator) {
        const _values = string.split(separator)
        return _values
    });



}

function _javaName(str, label) {

    if (str) {
        if (typeof str !== 'string') {
            throw new Error(`Common Scripts. _javaName(). input from ${label} is not a string: ${JSON.stringify(str)}`)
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
            throw new Error(`Common Scripts _camelCase()). input from ${label} is not a string: ${JSON.stringify(str)}`)
        }
        let _out = str.charAt(0).toLowerCase() + str.slice(1);
        return _out.replaceAll(' ', '')
    } else {
        return str
    }
}

export { _nameNoSpecialChars }
export { _puml_api_path }
export { _prepare_name }
export { _buildISO20022EntityModel }
export { handleBarsHelpers, _javaName, _camelCase }

