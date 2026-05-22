import fs from 'fs';
import { parse } from 'csv-parse'
import {parseSDFile} from './ImportCVS.mjs'

const configFile = 'src//reference/config.Json'
const config = JSON.parse(fs.readFileSync(configFile, 'utf8'))

let cvsFile 

cvsFile = 'models/SDs.csv'
// cvsFile = 'models/BQs.csv'


const _content = parseSDFile(cvsFile)

const fileName = config.exportMarkupFolder + `SD.json`

fs.writeFileSync(fileName, JSON.stringify(_content))

console.log('file writen to : ' + fileName)


