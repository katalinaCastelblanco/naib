import fs from 'fs';
import { parse } from 'csv-parse'

const sdFile = 'local/SDs.json'
const bqFile = 'local/BQs.json'

const _model = JSON.parse(fs.readFileSync(sdFile, 'utf8'));
console.log("Number of SDs: " + Object.keys(_model).length)
const _bqs = JSON.parse(fs.readFileSync(bqFile, 'utf8'));
console.log("Number of SDs in BQ file: " + Object.keys(_bqs).length)


for (const [key, value] of Object.entries(_model)) {
    const _auxBqs = _findBq(key)

    _model[key].type = 'Service Domain'
    _model[key].documentation = ''
    _model[key].createdAt = new Date()
    _model[key].scenarioName = 'none'
    _model[key].dependencies.push(
        {
            name: "externalDependency1",
            label: "External Dependency Example 1",
            service: "Service 1 External Dependency",
            type: "API",
            provider: "Provider Example",
            uri: "//ui for Dependency 1",
            schema: "referenceData1",
            documentation: "Example of Dependency. Update to your requirements"
        })
    _model[key].referenceData.push(

        {
            name: "referenceData1",
            label: "Reference data example 1",
            entity: "referenceData1",
            dependencies: [
                "externalDependency1"
            ]
        })

        _model[key].configurations.push(

            {
                name: "configuration1",
                label: "Configuration data example 1",
                entity: "configuration1",
                dependencies: []
            })
    _model[key].entities.push(

        {
            name: "referenceData1",
            label: "Reference Data Entity 1",
            documentation: "Example of reference data entity",
            properties: []
        }
    )
    _model[key].entities.push(

        {
            name: "configuration1",
            label: "Configuration data example 1",
            documentation: "Example of Configuration data entity",
            properties: []
        }
    )




    _model[key].controlRecord.behaviorQualifiers = _auxBqs.behaviorQualifiers






    if (_bqs[key]) _model[key].controlRecord.actions = _auxBqs.actions
    if (_bqs[key]) _model[key].entities = _model[key].entities.concat(_auxBqs.entities)

}

function _findBq(_sd) {

    const _outs = {
        actions: [],
        entities: [],
        behaviorQualifiers: []
    }
    if (_bqs[_sd]) {
        _outs.entities = _bqs[_sd].entities
        _outs.actions = _bqs[_sd].actions

        for (const value of Object.values(_bqs[_sd].behaviorQualifiers)) {
            _outs.behaviorQualifiers.push(value)
        }
    }
    return _outs

}
function _names(str) {
    let _out = str.charAt(0).toLowerCase() + str.slice(1);
    return _out.replaceAll(' ', '')
}

const fileName = 'local/BIAN.json'

fs.writeFileSync(fileName, JSON.stringify(_model, null, 2))

console.log('file writen to : ' + fileName)
