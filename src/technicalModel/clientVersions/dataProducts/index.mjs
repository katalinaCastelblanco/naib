import fs from 'fs'
import Handlebars from 'handlebars'
import { Puml_DataModelDiagram } from './Puml_DataModelDiagram.mjs'

import { export_schema } from './export_schema.mjs'
import { export_SQLschema } from './export_SQLschema.mjs'


import { GenerateTechnicalModel } from '../../common_modules/Generate_Technical_Model.mjs'
import { ValidateDomainModel } from '../../common_modules/ValidateDomainModel.mjs'
import { Puml_SystemContextDiagram } from './Puml_SystemContextDiagram.mjs'
import { Puml_OpenAPI } from './Puml_OpenAPI.mjs'
import {export_python} from './export_python.mjs'



const entityModel = JSON.parse(fs.readFileSync('src/technicalModel/reference/entityModel.Json', 'utf8'))
const serviceModel = JSON.parse(fs.readFileSync('src/technicalModel/reference/servicesModel.Json', 'utf8'))
const _eventModel = JSON.parse(fs.readFileSync('src/technicalModel/reference/eventModel.Json', 'utf8'))


export default function technicalModel(filePath, config) {
    let domainModel

    console.log('readfile : ' + filePath)
    domainModel = JSON.parse(fs.readFileSync(filePath, 'utf8'))


    const _technicalDesign = {
        name: domainModel.label
    }

    let response = ValidateDomainModel(domainModel, entityModel, serviceModel, _eventModel)

    if (response.assessment.errors.length > 0) {
        _technicalDesign.page = writeValidationReport(response.assessment, config)
    } else {
        _technicalDesign.page = writeTechnicalDesign(response.validatedModel, config)
        _technicalDesign.valid = true
    }

    return _technicalDesign

}


function writeTechnicalModel(data, config) {

    const domainModel = JSON.stringify(data, undefined, 4)
    const domainModelFile =
        config.exportMarkupFolder + `Domain_Model_${data.name}.json`
    fs.writeFileSync(domainModelFile, domainModel)
    console.log('Domain Model written to : ' + domainModelFile)

    const technicalModel = GenerateTechnicalModel(data, config, entityModel, serviceModel, _eventModel)
    const jsonData = JSON.stringify(technicalModel, undefined, 4)
    const techModelFile =
        config.exportMarkupFolder + `Technical_Model_${data.name}.json`
    fs.writeFileSync(techModelFile, jsonData)
    console.log('Technical Model written to : ' + techModelFile)
    return technicalModel
}


function writeValidationReport(assessment, config) {

    let fileName = ''

    assessment.stats = assessment.stats()

    const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + '/Puml_Domain_Validation_Report.hbs', 'utf-8'))
    const fileContent = template(assessment)

    const fileShortName = `DataProduct_${assessment.model.replaceAll(' ', '_')}.md`
    fileName = config.exportMarkupFolder + fileShortName

    fs.writeFileSync(fileName, fileContent)
    console.log('Service Domain Validation Report file written to : ' + fileName)


    return fileShortName
}


function writeTechnicalDesign(model, config) {

    let fileName = ''
    let technicalModel = writeTechnicalModel(model, config)

    //Handlebars.registerHelper('prepareText', function (text) {
    //    if (text) return text.replaceAll('\n', '<br/>')
    //    return null
    //})

    Handlebars.registerHelper('prepareText', function (inputData) {
        if (inputData) {
            return inputData
                .replaceAll('.\n', '.')
                .replaceAll('\n', '.')
                .replaceAll('\t', ' - ')
        }
        return null
    });

    Handlebars.registerHelper('encodeMyString', function (inputData) {
        if (inputData) {
            let aux = []
            aux = inputData
                // .replaceAll('\t',' - ')
                // .replaceAll('-->', '-to-')
                .split('\n');
            return aux
        }
        return null
    });
    Handlebars.registerHelper('formatDescription', function (text) {
        if (text && text.length > 0) {
            return text.trim().replaceAll('\n', '\n\t')
        } else {
            return ''
        }
    })
    Handlebars.registerHelper('itemsIn', function (_obj) {
        if (!_obj) {
            console.log('No object passed to Handlebars.registerHelper.itemsIn: ' + _obj)
        }
        const objectsIn = []
        Object.keys(_obj).forEach(_key => {
            const _elem = {
                name: _key,
                object: _obj[_key]
            }
            objectsIn.push(_elem)
        })
        return objectsIn
    })

    Handlebars.registerHelper('findLabel', function (_array, _name) {

        const obj = _array.find(item => item.name === _name)
        if (obj) {
            if (obj.label) return obj.label
            return obj.name
        }
        return _name
    })

    const diagramPaths = {
        //overview_diagram: Puml_ServiceOverviewDiagram(model, config),
        //component_model: puml_ComponentModelDiagram(technicalModel, config),
        schema: export_schema(technicalModel, config),
        SQLschema: export_SQLschema(technicalModel, config),
        data_model_context: Puml_DataModelDiagram(technicalModel, config,'SIMPLE', true),
        data_model_simple: Puml_DataModelDiagram(technicalModel, config,'SIMPLE'),
        data_model: Puml_DataModelDiagram(technicalModel, config, 'FULL'),
        system_context: Puml_SystemContextDiagram(technicalModel, config),
        //api_diagram: Puml_APIModelDiagram(technicalModel, config),
        api_swagger: Puml_OpenAPI(technicalModel, config),
        pythonCode: export_python(technicalModel, config)


    }
    /*const diagramPaths = {
        overview_diagram: Puml_ServiceOverviewDiagram(technicalModel, config),
        component_model: puml_ComponentModelDiagram(technicalModel, config),
        aggregate_model: Puml_ServiceDomainDiagram(technicalModel, config)
    }*/


const template = Handlebars.compile(fs.readFileSync(config.clientVersionPath + '/Puml_Technical_Design.hbs', 'utf-8'))
const fileContent = template({ model: technicalModel, diagram_paths: diagramPaths })
const fileShortName = `DataProduct_${technicalModel.name.replaceAll(' ', '_')}.md`
fileName = config.exportMarkupFolder + fileShortName
fs.writeFileSync(fileName, fileContent)
  console.log('Technical Design file writen to : ' + fileName)

    return fileShortName
}
