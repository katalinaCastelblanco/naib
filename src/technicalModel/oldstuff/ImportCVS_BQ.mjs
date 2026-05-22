import fs from 'fs';
import { parse } from 'csv-parse'

//const configFile = 'src//reference/config.Json'
//const config = JSON.parse(fs.readFileSync(configFile, 'utf8'))

const cvsFile = 'models/BQs.csv'
const _object = {}

const results = [];


fs.createReadStream(cvsFile, { start: 2 }).pipe(parse())

    .on('data', (row) => results.push({
        sd: row[0].replaceAll(' ', ''),
        action: row[1],
        type: row[2],
        resource: row[3],
        resourceName: _names(row[3])

    }))
    .on('end', () => {
        completeResults(results)
        console.log(results);
    })


function completeResults(rows) {

    rows.forEach(_item => { addAction(_item) })

    const fileName = 'local/BQs.json'

    fs.writeFileSync(fileName, JSON.stringify(_object, null, 2))

    console.log('file writen to : ' + fileName)

    return _object

    function addAction(row) {

        if (row.sd !== '�ServiceDomain') {
            if (!_object[row.sd]) {
                _object[row.sd] = {
                    actions: [],
                    behaviorQualifiers: {},
                    entities: []
                }
            }
            if (row.type === 'CR') {
                if (row.action) _object[row.sd].actions.push(row.action)
            }
            if (row.type === 'BQ') {
                if (!_object[row.sd].behaviorQualifiers[row.resourceName]) {
                    _object[row.sd].behaviorQualifiers[row.resourceName] = {
                        name: row.resourceName,
                        label: row.resource,
                        documentation: '',
                        entity: _addEntity(row.resource),
                        dependencies: [],
                        actions: []
                    }
                    function _addEntity(entityLabel) {
                        const _entityName = _names(entityLabel)
                        _object[row.sd].entities.push(
                            {
                                name: _entityName,
                                label: entityLabel,
                                properties: []
                            }
                        )
                        return _entityName
            
                    }
                }
                if (row.action) _object[row.sd].behaviorQualifiers[row.resourceName].actions.push(row.action)
            }
        }
    }
}

function _names(str) {
    let _out = str.charAt(0).toLowerCase() + str.slice(1);
    return _out.replaceAll(' ', '')
}
