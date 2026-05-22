import fs from 'fs'
const DIAGRAM_NAME = 'openApi'


function Puml_OpenAPI(_technicalModel, config) {

    const _api = _technicalModel.apis.coreApi
    const _schemas = _api.schemas
    const glossary = JSON.parse(fs.readFileSync(config.clientVersionPath + '/' + config.glossary, 'utf-8'))
    const apiCommonElements = JSON.parse(fs.readFileSync(config.clientVersionPath + '/' + config.apiCommonElements, 'utf-8'))


    const _SPEC = {

        openapi: "3.0.1",
        info: {
            title: _technicalModel.label,
            version: "1.0.0",
            description: _technicalModel.documentation
        },
        servers:[{
            url: "https://api.bankinter.com",
            description: "Bankinter API"
        }],
        // schemes: [
        //     "https"
        // ],
        // "x-annotation-annotations": {
        //     "app-bankinter": "aqj",
        //     "apidef-aqj-commons": "1.4.5"
        // },
        security: {
            "security.oauth_2_0": {
                type: "oauth2",
                description: "OAuth security scheme para APIs BK",
                authorizationUrl: "https://api.bankinter.com/auth/oauth/v2/authorize",
                tokenUrl: "https://api.bankinter.com/auth/oauth/v2/token",
                flow: "accessCode",
                scopes: {
                    private: "",
                    signed: "",
                    basic: "",
                    register: ""
                }
            }
        },
        definitions: {
            // messages: apiCommonElements.definitions.messages,
            // message: apiCommonElements.definitions.message,
        },
        // examples: {},
        // parameters: [],
        tags: [],
        paths: {}
    }

    _api.schemas.forEach(_item => {
        const _schema = {
            type: "object",
            description: _item.documentation,
            // required: []
        }
        if (_item.documentation) _schema.description = _item.documentation
        if (_item.properties.length > 0) _schema.properties = {}

        _item.properties.forEach(_prop => {
            const _property = {}
            if (_prop.documentation) _property.description = _prop.documentation
            const _atrib = _prepareAttribute(_prop)

            _schema.properties[_prop.name] = _atrib
        })
        _schema.example = {
            "$ref": `#/examples/${_formatDTOname(_item.name, 2)}`
        }
        // _SPEC.examples[_formatDTOname(_item.name, 1)] = _buildSchemaExample(_item)
        _SPEC.definitions[_formatDTOname(_item.name, 2)] = _schema

    })

    for (const [_term, _definition] of Object.entries(_api.actionTerms)) {
        const _path = {}
        const _pathVerb = {}
        if (_definition.documentation) _pathVerb.description = _definition.documentation
        if (_definition.tags && _definition.tags.length > 0) {
            _pathVerb.tags = []
            _definition.tags.forEach(_tag => {
                _pathVerb.tags.push(_tag)

                const existingTag = _SPEC.tags.find(t => t.name === _tag)
                if (!existingTag) {
                    _SPEC.tags.push({
                        name: _tag,
                        description: glossary[_tag]
                    })
                }
            })
        }
        _pathVerb.operationId = _javaName(_definition.service)
        _pathVerb.produces = ["application/json"]
        let _apiSchema

        if (_definition.inSchema) _apiSchema = _definition.inSchema
        if (_definition.outSchema) _apiSchema = _definition.outSchema
        if (_definition.outSchemaList) _apiSchema = _definition.outSchemaList
        

        const _resp200 = {
            description: "",
            schema: {
                "$ref": `#/definitions/${_formatDTOname(_apiSchema, 3)}`
            },
            examples: {
                "$ref": `#/examples/${_formatDTOname(_apiSchema, 4)}`
            }
        }
        _pathVerb.responses = {}
        _pathVerb.responses["200"] = _resp200
        _pathVerb.responses["400"] = apiCommonElements.errorCodes.code400
        _pathVerb.responses["401"] = apiCommonElements.errorCodes.code401
        _pathVerb.responses["403"] = apiCommonElements.errorCodes.code403
        _pathVerb.responses["404"] = apiCommonElements.errorCodes.code404
        _pathVerb.responses["405"] = apiCommonElements.errorCodes.code405
        _pathVerb.responses["409"] = apiCommonElements.errorCodes.code409
        _pathVerb.responses["500"] = apiCommonElements.errorCodes.code500

        _pathVerb.security = [
            {
                "security.oauth_2_0": [
                    "private"
                ]
            }
        ]
        _pathVerb.parameters = []
        const _pathParam = {
            name: "id",
            in: "path",
            required: true,
            type: "string",
            format: "id",
            "x-annotation-annotations": {
                "obfuscated-type": "OBFUSCATED"
            },
            minLength: 1
        }
        _pathVerb.parameters.push(_pathParam)

        if (_term === "Retrieve") {
            _path.get = _pathVerb
        } else {
            _path.post = _pathVerb

        }
        _SPEC.paths['/' + _definition.path] = _path
    }


    function _prepareAttribute(_attr) {

        let _subTypes
        if (_attr.object) {
            const _schema = _schemas.find(_item => _item.name == _attr.object)
            if (_schema.subTypes) {
                _subTypes = _schema.subTypes
            }
        }
        const _atr = {}
        switch (_attr.type) {
            case 'integer': {
                _atr.type = "number"
                break
            }
            case 'decimal': {

                _atr.type = "number"
                break
            }
            case 'enumeration': {
                const _values = []
                if (_attr.enumValues) {
                    const enumValues = _attr.enumValues
                        .replaceAll(', ', ' ')
                        .replaceAll(' ,', ' ')
                        .split(' ')
                    if (Array.isArray(enumValues)) enumValues.forEach(_value => _values.push(_value.trim()))
                }

                _atr.type = 'string'
                _atr.enum = _values
                break
            }
            case 'timestamp': {
                _atr.type = "string"
                _atr.format = "date-time"
                break
            }
            case 'date': {
                _atr.type = "string"
                _atr.format = "date"
                break
            }
            case 'object': {
                _atr.type = 'object'
                if (_subTypes) {

                    _atr.items = {
                        oneOf: []
                    }
                    _subTypes.forEach(_subType => {
                        _atr.items.oneOf.push({ "$ref": `#/definitions/${_formatDTOname(_subType, 5)}` })
                    })

                } else {
                    _atr.$ref = `#/definitions/${_formatDTOname(_attr.object, 6)}`
                }
                break
            }
            case 'array': {
                _atr.type = 'array'
                if (_subTypes) {
                    _atr.items = {
                        oneOf: []
                    }
                    _subTypes.forEach(_subType => {
                        _atr.items.oneOf.push({ "$ref": `#/definitions/${_formatDTOname(_subType, 7)}` })
                    })

                } else {
                    _atr.items = {
                        "$ref": `#/definitions/${_formatDTOname(_attr.object, 8)}`
                    }
                }
                break
            }
            default: {
                _atr.type = _attr.type
            }
        }

        // if (_attr.example) {
        //     _atr.example = {
        //         "$ref": `#/examples/${_attr.name}`
        //     }
        //     _SPEC.examples[_attr.name] = _attr.example
        // }
        if (_attr.constrain) _atr.pattern = _attr.constrain

        return _atr
    }

    function _buildSchemaExample(_schema) {
        const _elements = {}
        const _example = {
            "application/json": _elements
        }

        _schema.properties.forEach(_prop => {
            if (_prop.object) {
                _elements[_prop.name] = {
                    "$ref": `#/examples/${_formatDTOname(_prop.object, 9)}`
                }
            } else {
                _elements[_prop.name] = _prop.example
            }

        })
        return _example
    }

    /*Handlebars.registerHelper('checkVerb', function (path) {
        const _path = path.split('/')
        const _verb = _path[_path.length - 1].split('_')[0]
        const excluceVerbs = ['Control', 'Execute', 'Initiate']
        return !excluceVerbs.includes(_verb);
    });
    Handlebars.registerHelper('generateTag', function (path) {
        console.log('')
        console.log('path: ', path)
        console.log('')
        const _path = path.split('/')
        const _verb = _path[_path.length - 1].split('_')[0].toLowerCase()
    
        return _verb + '-service-controller';
    });
    */


    const _object = {
        config: config,
        apiName: _technicalModel.label,
        apiDescription: _technicalModel.documentation,
        model: _technicalModel.apis.coreApi
    }


    const file = {
        pumlFile:
            config.exportMarkupFolder +
            config.openApiFolder +
            getDiagramName(_technicalModel.name) +
            '.yml',
        pngFile: config.openApiFolder + getDiagramName(_technicalModel.name) + '.yml'
    }

    fs.writeFileSync(file.pumlFile, JSON.stringify(_SPEC, null, 3))

    console.log(`${DIAGRAM_NAME} created in ` + file.pumlFile)
    return file.pngFile

    function getDiagramName(sdName) {

        //        const diagramName = 'Data Model Diagram'    
        return `${sdName}_${DIAGRAM_NAME}`.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
    }

    function _javaName(str, label) {

        if (str) {
            if (typeof str !== 'string') {
                throw new Error(`generatorGenAI. _javaName(). input from ${label} is not a string: ${JSON.stringify(str)}`)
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
                throw new Error(`generatorGenAI. _javaName(). input from ${label} is not a string: ${JSON.stringify(str)}`)
            }
            let _out = str.charAt(0).toLowerCase() + str.slice(1);
            return _out.replaceAll(' ', '')
        } else {
            return str
        }
    }
    function _formatDTOname(str, occur) {

        if (!str) {
            throw new Error("string no proporcionado in " + occur)
        }
        return str.replace('DTO', '')
    }
}

export { Puml_OpenAPI }
