import fs from 'fs'
import { type } from 'os'
const DIAGRAM_NAME = 'openApi'


function Puml_OpenAPI(_technicalModel, config) {

    const _api = _technicalModel.apis.coreApi;
    const _configApi = _technicalModel.apis.configurationApi;
    const allSchemas = [..._api.schemas, ..._configApi.schemas];
    const glossary = JSON.parse(fs.readFileSync(config.clientVersionPath + '/' + config.glossary, 'utf-8'))
    const apiCommonElements = JSON.parse(fs.readFileSync(config.clientVersionPath + '/' + config.apiCommonElements, 'utf-8'))
    const businessException = apiCommonElements['definitions'].businessException
    const errorData = apiCommonElements['definitions'].errorData
    const externalReference = apiCommonElements['definitions'].externalReference
    const securityCode = _technicalModel.shortCode + '.' + _technicalModel.name
    const scopes = {
        [securityCode]: "(Temporary scope) Grants access to execute operations related to " + _technicalModel.name + "."
    }

    const _SPEC = {
        openapi: "3.0.1",
        info: {
            title: _camelCase(_technicalModel.name).toLowerCase(),
            version: "0.0.1",
            description: _technicalModel.documentation,
            "x-functional-domain": _technicalModel.shortCode
        },
        servers: [{
            url: config.basePath + _technicalModel.name + '/v0',
            description: "Base url to expose functionalities for " + _javaName(_technicalModel.name)
        }],
        security: [{
            "oauth_authcode": [securityCode]
        }],
        tags: [],
        paths: {},
        components: {
            securitySchemes: {
                "oauth_authcode": {
                    "type": "oauth2",
                    "description": "Authentication via OAuth2 with authorization code flow",
                    "flows": {
                        "authorizationCode": {
                            "authorizationUrl": "https://example.com/api/oauth/dialog",
                            "tokenUrl": "https://example.com/api/oauth/dialog",
                            "refreshUrl": "https://example.com/api/oauth/refresh",
                            "scopes": scopes
                        }
                    }
                }
            },
            schemas: {
                ErrorData: errorData,
                BusinessException: businessException,
                ExternalReference: externalReference
            },
            responses: apiCommonElements['errorResponses']
        }
    }

    generateSchemas(_api)
    generateSchemas(_configApi)
    generatePaths(_api)
    generatePaths(_configApi)

    _SPEC.components.schemas["ErrorData"] = errorData
    _SPEC.components.schemas["BusinessException"] = businessException

    function generateSchemas(_apis) {
        _apis.schemas.forEach(_item => {
            const _schema = {
                type: "object",
                description: _item.documentation
            }
            if (_item.documentation) _schema.description = _item.documentation
            if (_item.properties.length > 0) _schema.properties = {}

            // Add Type to schema if it is a Behavior Qualifier
            if (_item.typeOf && _item.name.toLowerCase() !== 'controlrecord') {
                if (!_schema.properties) _schema.properties = {}
                _schema.properties["type"] = { "type": "string" }
            }

            _item.properties.forEach(_prop => {
                const _property = {}
                if (_prop.documentation) _property.description = _prop.documentation
                const _atrib = _prepareAttribute(_prop)
                _schema.properties[_prop.name] = _atrib
            })

            _SPEC.components.schemas[_formatDTOname(_item.name, 2)] = _schema

        })
    }

    function generatePaths(_apis) {

        for (const [_term, _definition] of Object.entries(_apis.actionTerms)) {
            const _lowCaseTerm = _definition.term.toLowerCase()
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

            _pathVerb.operationId = _definition.operationId

            _pathVerb.parameters = []

            for (const _param of _definition.path.pathParams) {

                const _pathParam = _paramDefinition(_param, 'path', _apis.paramDefinitions)
                _pathVerb.parameters.push(_pathParam)
            }
            for (const _param of _definition.path.queryParams) {

                const _queryParam = _paramDefinition(_param, 'query', _apis.paramDefinitions)
                _pathVerb.parameters.push(_queryParam)
            }

            function _paramDefinition(_param, _type, _paramDefinitions) {
                let _queryParam
                const _paramDef = _paramDefinitions.find(_item => _item.name == _param)
                if (_paramDef) {
                    _queryParam = {
                        name: _param,
                        in: _type,
                        required: _paramDef.required,
                        description: _paramDef.documentation,
                        schema: _prepareSchemaParam(_paramDef)
                    }
                } else {
                    _queryParam = {
                        name: _param,
                        in: _type,
                        required: true,
                        schema: {
                            type: "string",
                            minLength: 1
                        }
                    }
                }
                return _queryParam
            }
            if (_pathVerb.parameters.length == 0) delete _pathVerb.parameters

            if (_definition.inSchema) {
                _pathVerb.requestBody = {
                    "content": {
                        "application/json": {
                            "schema": {
                                "$ref": `#/components/schemas/${_formatDTOname(_definition.inSchema, 'inSchema')}`
                            },
                            "example": _buildSchemaExample(_formatDTOname(_definition.inSchema, _definition))
                        }
                    },
                    "required": true
                }
            }

            let _resp200;

            if (_definition.outSchema) {
                _resp200 = {
                    description: "Request processed successfully.",
                    content: {
                        "application/json": {
                            "schema": {
                                "$ref": `#/components/schemas/${_formatDTOname(_definition.outSchema, _definition)}`
                            },
                            "example": _buildSchemaExample(_formatDTOname(_definition.outSchema, _definition))
                        }
                    }
                }
            } else if (_definition.outSchemaList) {
                _resp200 = {
                    description: "Request processed successfully.",
                    content: {
                        "application/json": {
                            "schema": {
                                type: "array",
                                items: {
                                    "$ref": `#/components/schemas/${_formatDTOname(_definition.outSchemaList, _definition)}`,
                                }
                            },
                            "example": [_buildSchemaExample(_formatDTOname(_definition.outSchemaList, _definition))]
                        }
                    }
                }
            } else {
                _resp200 = {
                    description: "",
                    content: {
                        "application/json": {}
                    }
                }
            }

            _pathVerb.responses = {}
            _pathVerb.responses["200"] = _resp200
            _pathVerb.responses["400"] = {
                $ref: '#/components/responses/BadRequest'
            }
            _pathVerb.responses["401"] = {
                $ref: '#/components/responses/Unauthorized'
            }
            _pathVerb.responses["403"] = {
                $ref: '#/components/responses/Forbidden'
            }
            _pathVerb.responses["405"] = {
                $ref: '#/components/responses/MethodNotAllowed'
            }
            _pathVerb.responses["500"] = {
                $ref: '#/components/responses/InternalServerError'
            }

            _pathVerb.security = [
                {
                    oauth_authcode: [
                        securityCode
                    ]
                }
            ]

            if (_lowCaseTerm === "retrieve" || _lowCaseTerm === "retrieveconfiguration" || _lowCaseTerm === "retrieveall") {
                if (_pathVerb.requestBody) delete _pathVerb.requestBody
                _path.get = _pathVerb
            } else if (_lowCaseTerm === "delete" || _lowCaseTerm === "deleteconfiguration") {
                if (_pathVerb.requestBody) delete _pathVerb.requestBody
                _path.delete = _pathVerb
            } else if (_lowCaseTerm === "update" || _lowCaseTerm === "updateconfiguration") {
                _path.put = _pathVerb
            } else {
                _path.post = _pathVerb
            }
            _SPEC.paths['/' + _definition.path.path] = _path
        }
    }

    function _prepareSchemaParam(_paramDef) {
        let _schemaParam = {}

        if (_paramDef.example) _schemaParam.example = _paramDef.example
        if (_paramDef.constrain) _schemaParam.pattern = _paramDef.constrain

        switch (_paramDef.type) {
            case 'string': {
                _schemaParam.type = "string"
                _schemaParam.minLength = 1
                break
            }
            case 'integer': {
                _schemaParam.type = "number"
                _schemaParam.format = "int64"
                break
            }
            case 'decimal': {
                _schemaParam.type = "number"
                _schemaParam.format = "double"
                break
            }
            case 'number': {
                _schemaParam.type = "number"
                _schemaParam.format = "float"
                break
            }
            case 'enumeration': {
                const _values = []
                if (_paramDef.enumValues) {
                    const enumValues = _paramDef.enumValues
                        .replaceAll(', ', ' ')
                        .replaceAll(' ,', ' ')
                        .split(' ')
                    if (Array.isArray(enumValues)) enumValues.forEach(_value => _values.push(_value.trim()))
                }

                _schemaParam.type = 'string'
                _schemaParam.enum = _values
                break
            }
            case 'timestamp': {
                _schemaParam.type = "string"
                _schemaParam.format = "date-time"
                break
            }
            case 'date': {
                _schemaParam.type = "string"
                _schemaParam.format = "date"
                break
            }
            default: {
                _schemaParam.type = _paramDef.type
                break
            }
        }
        return _schemaParam
    }

    function _prepareAttribute(_attr) {

        let _subTypes
        if (_attr.object) {
            const _schema = allSchemas.find(_item => _item.name == _attr.object)
            if (!_schema) {
                throw new Error(`PUML_OpenApi ; Schema ${_attr.object} not provided`)
            }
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
                if (_subTypes) {

                    _atr.items = {
                        oneOf: []
                    }
                    _subTypes.forEach(_subType => {
                        _atr.items.oneOf.push({ "$ref": `#/components/schemas/${_formatDTOname(_subType, 5)}` })
                    })

                } else {
                    if (_attr.object) {
                        _atr.$ref = `#/components/schemas/${_formatDTOname(_attr.object, 6)}`
                    }
                    if (_attr.reference) {
                        _atr.items = {
                            "$ref": `#/components/schemas/ExternalReference`
                        }
                    }
                    if (_attr.contextReference) {
                        _atr.items = {
                            "$ref": `#/components/schemas/ExternalReference`
                        }
                    }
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
                        _atr.items.oneOf.push({ "$ref": `#/components/schemas/${_formatDTOname(_subType, 7)}` })
                    })

                } else {
                    if (_attr.object) {
                        _atr.items = {
                            "$ref": `#/components/schemas/${_formatDTOname(_attr.object, 8)}`
                        }
                    }
                    if (_attr.reference) {
                        _atr.items = {
                            "$ref": `#/components/schemas/ExternalReference`
                        }
                    }
                    if (_attr.contextReference) {
                        _atr.items = {
                            "$ref": `#/components/schemas/ExternalReference`
                        }
                    }
                }
                break
            }
            default: {
                _atr.type = _attr.type
            }
        }

        if (_attr.constrain) _atr.pattern = _attr.constrain

        return _atr
    }

    function _buildSchemaExample(_schemaName, _level) {
        if (_level > 3 ) return {};
        const _schema = _SPEC.components.schemas[_schemaName];
        const _modelSchema = allSchemas.find(_item => _javaName(_item.name) === (_schemaName))

        if (!_schema || !_schema.properties || !_modelSchema) {
            return {};
        }


        const _example = {};

        for (const [propName, propDef] of Object.entries(_schema.properties)) {
            const _modelProp = _modelSchema.properties.find(_item => _item.name === propName)

            // First check if the property has an example
            if (_modelProp !== undefined && _modelProp.example !== undefined) {
                _example[propName] = _modelProp.example;
            }
            // Handle enums - use first value if no example
            else if (propDef.enum && propDef.enum.length > 0) {
                _example[propName] = propDef.enum[0];
            }
            // Handle object references
            else if (propDef.$ref) {
                const refSchemaName = propDef.$ref.split('/').pop();
                _example[propName] = _buildSchemaExample(refSchemaName, _level + 1);
            }
            // Handle arrays
            else if (propDef.type === 'array' && propDef.items) {
                _example[propName] = [];

                // If items is a reference
                if (propDef.items.$ref) {
                    const refSchemaName = propDef.items.$ref.split('/').pop();
                    _example[propName].push(_buildSchemaExample(refSchemaName, _level + 1));
                }
                // If items has oneOf (for polymorphic arrays)
                else if (propDef.items.oneOf && propDef.items.oneOf.length > 0) {
                    // Take first item as example
                    const firstRef = propDef.items.oneOf[0].$ref;
                    if (firstRef) {
                        const refSchemaName = firstRef.split('/').pop();
                        _example[propName].push(_buildSchemaExample(refSchemaName,  _level + 1));
                    }
                }
            }
            // Default values by type
            else if (propDef.type) {
                switch (propDef.type) {
                    case 'string':
                        _example[propName] = propDef.format === 'date-time' ?
                            new Date().toISOString() :
                            propDef.format === 'date' ?
                                new Date().toISOString().split('T')[0] :
                                `example-${propName}`;
                        break;
                    case 'number':
                        _example[propName] = 100.00;
                        break;
                    case 'integer':
                        _example[propName] = 10;
                        break;
                    case 'boolean':
                        _example[propName] = false;
                        break;
                    case 'object':
                        _example[propName] = {};
                        break;
                }
                // Add type to example if it is a Behavior Qualifier
                if (propName === 'type') {
                    _example[propName] = _schemaName
                }
            }
        }

        return _example;
    }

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
        if (str === 'assetType') str = _technicalModel.apis.coreApi.asset
        return _javaName(str.replace('DTO', ''))
    }

    // Function to remove unused schemas
    // This function traverses the OpenAPI spec and removes schemas that are not referenced in paths or components
    function removeUnusedSchemas(openApiSpec) {
        const usedSchemas = new Set();

        // Recursively collect schema references
        function collectRefs(obj) {
            if (Array.isArray(obj)) {
                obj.forEach(collectRefs);
            } else if (typeof obj === 'object' && obj !== null) {
                if (obj.$ref && typeof obj.$ref === 'string') {
                    const match = obj.$ref.match(/^#\/components\/schemas\/(.+)$/);
                    if (match) {
                        const schemaName = match[1];
                        if (!usedSchemas.has(schemaName)) {
                            usedSchemas.add(schemaName);
                            collectRefs(openApiSpec.components.schemas[schemaName]);
                        }
                    }
                }
                for (const key in obj) {
                    if (key !== '$ref') {
                        collectRefs(obj[key]);
                    }
                }
            }
        }

        // Start traversal from paths and component responses/requestBodies
        collectRefs(openApiSpec.paths);
        if (openApiSpec.components) {
            ['responses', 'requestBodies', 'parameters'].forEach(section => {
                if (openApiSpec.components[section]) {
                    collectRefs(openApiSpec.components[section]);
                }
            });
        }

        // Prune unused schemas
        const allSchemas = openApiSpec.components?.schemas || {};
        for (const schemaName in allSchemas) {
            if (!usedSchemas.has(schemaName)) {
                delete allSchemas[schemaName];
            }
        }

        return openApiSpec;
    }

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



    let cleanedSpec = removeUnusedSchemas(_SPEC);
    fs.writeFileSync(file.pumlFile, JSON.stringify(cleanedSpec, null, 3))
    // fs.writeFileSync(file.pumlFile, JSON.stringify(_SPEC, null, 3))

    console.log(`${DIAGRAM_NAME} created in ` + file.pumlFile)
    return file.pngFile

}

export { Puml_OpenAPI }
