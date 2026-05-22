import { debug, timeStamp } from 'console'
import fs from 'fs'
import { mainWatson } from '../watson/watsonxLogic.mjs'
import path from 'path'
import yaml from 'js-yaml'

let mac = 'alfredo'
mac = 'alfredomunoz'
const BASELOCALFOLDER = `/Users/${mac}/Documents/Temp/`

const _entityModel = JSON.parse(fs.readFileSync('models/ISO20022_refined.json', 'utf8'))

const sourceDirPath = BASELOCALFOLDER + 'sources/'
const targetDirPath = BASELOCALFOLDER + 'targets/'

const analysis = {}
let _yaml


scanDir(sourceDirPath, analyzeAPI)




async function scanDir(dirPath, callback) {
    let entries = fs.readdirSync(dirPath, { withFileTypes: true })
    for (let entry of entries) {
        let resolvedPath = path.resolve(dirPath, entry.name)
        if (entry.isDirectory()) scanDir(resolvedPath, callback)
        else callback(resolvedPath,entry.name)
    }

    //console.log('File written: ' + targetDirPath)
}
async function analyzeAPI(srcPath, _name) {

    //if (!srcPath.toLowerCase().endsWith('.yml')) return

    if (!endsWithMultiple(srcPath, ['yaml', 'json', 'yml'])) return

    _yaml = fs.readFileSync(srcPath, 'utf-8')

    if (endsWithMultiple(srcPath, ['yaml', 'yml'])) {
        const _api = yaml.load(_yaml)
        if (_api.swagger = "2.0") {
            const _apiExtract = extractYML2(_api)

            analysis[_name] = _apiExtract
        }
        fs.writeFileSync(targetDirPath + 'results.json', JSON.stringify(analysis, null, 2))
    }
    return

    try {
        let _prompt = `you are an API analysis. Analyze the following API Specification and extract the paths and their schemas. Only provide the list and descriptions, no details\n
Only return the response in a valid json format\n

The Api specification is
${_yaml}
`
        let _response = await mainWatson(_prompt)
        _response = _response.replace('```json\n', '')
        _response = JSON.parse(_response)
        analysis.push(_response)
    } catch (e) {
        console.log(e)
        analysis.push([{ error: `error analyzing file: ${srcPath}` }])
    }
    fs.writeFileSync(targetDirPath + 'results.json', JSON.stringify(analysis, null, 2))

}
function endsWithMultiple(str, suffixes) {
    return suffixes.some(suffix => str.endsWith(suffix));
}


function extractYML2(_api) {

    const _apiExtract = {
        paths: {},
        schemas: {},
        addSchema(schema) {
            this.schemas[schema.name] = schema.properties
        },
        addPath(path) {
            this.paths[path.name] = path.verbs
        }
    }

    if (_api.definitions) {
        for (const [_entity, _def] of Object.entries(_api.definitions)) {
            const schema = {
                name: _entity,
                properties: {}
            }
            if (_def.properties) {
                for (const [_propertyName, _propertyData] of Object.entries(_def.properties)) {
                    if (_propertyData.description) {
                        schema.properties[_propertyName] = _propertyData.description
                    }
                }
            }
            _apiExtract.addSchema(schema)
        }
    }
    if (_api.paths) {
        for (const [_pathName, _pathData] of Object.entries(_api.paths)) {
            const _path = {
                name: _pathName,
                verbs: {}
            }
            for (const [_verbName, _verbData] of Object.entries(_pathData)) {
                
                _path.verbs[_verbName] = _verbData.summary
                /*if (_verbData.parameters && _verbData.parameters.schema) {
                    _verb.schema = {
                        properties: []
                    }
                    if (_verbData.parameters.schema.properties) {

                        for (const [_propertyName, _propertyData] of Object.entries(_verbData.parameters.schema.properties)) {
                            const _property = {
                                name: _propertyName
                            }
                            if (_propertyData.$ref) {
                                _property.schema = _propertyData.$ref
                            } else {
                                _property.description = _propertyData.description
                            }
                        }
                        _verb.schema.properties.push(_property)
                    }
                }
                if (_verbData.responses) {
                    _verb.responses = []
                    for (const [_responseCode, _responseData] of Object.entries(_verbData.responses)) {
                        const _response = {
                            code: _responseCode,
                            description: _responseData.description
                        }
                        if (_responseData.schema && _responseData.schema.properties) {
                            _response.schema = []

                            for (const [_propertyName, _propertyData] of Object.entries(_responseData.schema.properties)) {
                                const _property = {
                                    name: _propertyName
                                }
                                if (_propertyData.$ref) {
                                    _property.schema = _propertyData.$ref
                                    _verb.responses.push(_propertyData.$ref)
                                } else {
                                    _property.description = _propertyData.description
                                    _verb.responses.push(_propertyData.description)
                                }
                                _response.schema.push(_property)
                            }

                        }
                        //_verb.responses.push(_response)
                    }
                }
                   
                _path.verbs[_verb.name].responses = _verb.responses
                 */
            }

            _apiExtract.addPath(_path)

        }
    }
    return _apiExtract
}
