import fs from 'fs';
import { parse } from 'csv-parse'

//const configFile = 'src//reference/config.Json'
//const config = JSON.parse(fs.readFileSync(configFile, 'utf8'))

const cvsFile = 'models/Objects.csv'
const _objects = []
let counter = 0

const results = [];

const OBJECT_FOLDER = '/Users/alfredomunoz/Documents/'
//const OBJECT_FOLDER = 'C:/Users/085349838/Documents/GitHub/'


fs.createReadStream(cvsFile, { start: 2 }).pipe(parse())

    .on('data', (row) => results.push({
        tableOrField: row[0],
        table: row[1],
        label: row[2],
        type: row[3],
        documentation: row[4],
        object: row[5],
        enumValue: row[6]

    }))
    .on('end', () => {
        completeResults(results)
        console.log(JSON.stringify(_objects, undefined,2));
    })


function completeResults(rows) {

    const tables = rows.filter(_item => _item.tableOrField == 'table')
    const fields = rows.filter(_item => _item.tableOrField == 'field')

    tables.forEach(_item => {
            createObject(_item)
    })


    const fileName = OBJECT_FOLDER + '/objects.json'

    fs.writeFileSync(fileName, JSON.stringify(_objects, null, 2))

    console.log('file written to : ' + fileName)

    return _objects

    function createObject(row) {


        const _tableName = _names(row.table)

        const _object = {
            name: _tableName,
            label: row.table,
            documentation: row.documentation,
            properties: []

        }
        const _atribs = fields.filter(_item => _item.table === row.table)
        _atribs.forEach(_atrib => {


            const _at = {
                name: _names(_atrib.label),
                label: _atrib.label,
                type: _atrib.type,
                documentation: _atrib.documentation,

            }
            if (_atrib.object) _at.object = _atrib.object
            if (_atrib.enumValue) _at.enumValue = _atrib.enumValue

            _object.properties.push(_at)

        })
        _objects.push(_object)

    }
}


function _names(str) {
    let _out = str.charAt(0).toLowerCase() + str.slice(1);
    return _out.replaceAll(' ', '')
}
