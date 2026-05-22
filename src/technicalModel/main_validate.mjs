import fs from 'fs';
// import technicalModel from './clientVersions/bcp/index_bcp.mjs'

import { ValidateDomainModel } from './common_modules/ValidateDomainModel.mjs';

const configFile = 'src/technicalModel/reference/config.Json'
const config = JSON.parse(fs.readFileSync(configFile, 'utf8'))
const entityModel = JSON.parse(fs.readFileSync('src/technicalModel/reference/entityModel.Json', 'utf8'))
const apiModel = JSON.parse(fs.readFileSync('src/technicalModel/reference/apiModel.Json', 'utf8'))
const serviceModel = JSON.parse(fs.readFileSync('src/technicalModel/reference/servicesModel.Json', 'utf8'))
const _actionTerms = JSON.parse(fs.readFileSync('src/technicalModel/reference/actionTerms.Json', 'utf8'))

let filePath
// var filePath = './models/landscape_[coc]_ref_mod.json'
// filePath = './models/underwriting.json'
// filePath = './models/TarjetasII.json'
// filePath = './models/credit_offer.json'
filePath = './models/Current_Accounts.json'
//filePath = './models/prueba.json'
//filePath = './uploads/Offer.json'

/*const config = {pumlFolder: 'pumls/',
    exportMarkupFolder: 'local/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/base"
}*/


console.log(filePath)
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))

ValidateDomainModel(data, entityModel, apiModel, serviceModel, _actionTerms)

