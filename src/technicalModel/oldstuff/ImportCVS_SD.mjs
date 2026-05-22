import fs from 'fs';
import { parse } from 'csv-parse'

//const configFile = 'src//reference/config.Json'
//const config = JSON.parse(fs.readFileSync(configFile, 'utf8'))

const cvsFile = 'models/SDs.csv'
const _object = {}

const results = [];


fs.createReadStream(cvsFile, { start: 2 }).pipe(parse())

    .on('data', (row) => results.push({
        sd: row[0],
        fp: row[1],
        at: row[2],
        cr: row[3]
    }))
    .on('end', () => {
        completeResults(results)
        console.log(results);
    })


function completeResults(rows) {

    rows.forEach(_item => { addAttribute(_item) })

    const fileName = 'local/SDs.json'

    fs.writeFileSync(fileName, JSON.stringify(_object, null, 2))

    console.log('file writen to : ' + fileName)

    return _object

    function addAttribute(row) {

        const sdName = row.sd.replaceAll(' ', '')
        _object[sdName] = {
            name: sdName,
            label: row.sd,
            pattern: row.fp,
            assetType: '',
            controlRecord: {
                entity: '',
                behaviorQualifiers: [],
                actions: []
            },
            dependencies: [],
            referenceData: [],
            configuration: [],
            entities: []
        }
        _object[sdName].assetType = _addEntity(row.at)
        _object[sdName].controlRecord.entity = _addEntity(row.cr)

        function _addEntity(entityLabel) {
            const _entityName = _names(entityLabel)
            _object[sdName].entities.push(
                {
                    name: _entityName,
                    label: entityLabel,
                    properties: []
                }
            )
            return _entityName

        }
    }

}

function _names(str) {
    let _out = str.charAt(0).toLowerCase() + str.slice(1);
    return _out.replaceAll(' ', '')
}
