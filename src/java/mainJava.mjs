import fs from 'fs'
import Handlebars from 'handlebars'
import { adaptV1 } from '../technicalModel/common_modules/AdaptV1.mjs'


// import {    generateAll} from './generator.mjs'
import { generateAll, refineGenAI } from './generateJava.mjs'
import { ValidateDomainModel } from '../technicalModel/common_modules/ValidateDomainModel.mjs'

import { GenerateTechnicalModel } from '../technicalModel/common_modules/Generate_Technical_Model.mjs'

//------------------------- Globals -------------------------

const JAVA_CONFIG = {
    pumlFolder: 'assets/images/',
//    exportMarkupFolder: '/Users/alfredomunoz/Documents/GitHub/BIAN-Editor-Documentation/technical_designs/',
    downloadFolder: 'static/downloads/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/base",
    javaTemplateFolder: "src/java/templates/java_template_v2",
    exportJavaFolder: '',
    referenceFolder: 'src/technicalModel/reference/',
    genAI: false
}
//JAVA_CONFIG.exportMarkupFolder = '/Users/alfredomunoz/Documents/GitHub/BIAN-Editor-Documentation/technical_designs/',
JAVA_CONFIG.exportJavaFolder = '/Users/alfredomunoz/Documents/exampleJavaProject/'
JAVA_CONFIG.exportJavaFolder = 'C:/Users/JorgeLuisCastilloOrd/Documents/CoC/Cajamar/generated_code/'
// JAVA_CONFIG.exportJavaFolder = 'C:/Users/KarolGisselleArcinie/Documents/Bankinter/JavaFiles/'
JAVA_CONFIG.exportMarkupFolder = JAVA_CONFIG.exportJavaFolder

const entityModel = JSON.parse(fs.readFileSync(JAVA_CONFIG.referenceFolder + 'entityModel.Json', 'utf8'))
const serviceModel = JSON.parse(fs.readFileSync(JAVA_CONFIG.referenceFolder + 'servicesModel.Json', 'utf8'))
const actionTerms = JSON.parse(fs.readFileSync(JAVA_CONFIG.referenceFolder + 'actionTerms.Json', 'utf8'))
const eventModel = JSON.parse(fs.readFileSync(JAVA_CONFIG.referenceFolder + 'eventModel.Json', 'utf8'))

// source model and generate the technical model
let filePathBase = '/Users/alfredomunoz/Documents/GitHub/BIAN-Editor-Documentation/domain_models/'
// filePathBase = 'C:/Users/JorgeLuisCastilloOrd/Documents/CoC/Cajamar/api_models/domain_models/Versiones avanzadas/'
// filePathBase = 'C:/Users/KarolGisselleArcinie/Documents/Bankinter/BIAN-Editor-Documentation/domain_models/'
let filePath

// filePath = filePathBase + 'TarjetasII.json'
// filePath = filePathBase + 'CustomerProductsAndServices.json'
// filePath = filePathBase + 'currentAccounts.json'
// filePath = filePathBase + 'CustomerProfile.json'
// filePath = filePathBase + 'PaymentInitiation.json'
// filePath = filePathBase + 'contactHandler.json'
// filePath = filePathBase + 'externalProviderOperations.json'
// filePath = filePathBase + 'externalProviderOperationsRgpd.json'
// filePath = filePathBase + 'eBranchOperations.json'
filePath = filePathBase + 'Document Services.json'
// filePath = filePathBase + 'standingOrders.json'
// filePath = filePathBase + 'AuthenticationMechanisms.json'
// filePath = filePathBase + 'transactionAuthorization.json'
// filePath = filePathBase + 'customerAccessEntitlement.json'
// filePath = filePathBase + 'brokeredProduct.json'
// filePath = filePathBase + 'ConsentsQuestionnaries.json'
// filePath = filePathBase + 'MarketReferenceData.json'
// filePath = filePathBase + 'personReferenceDataDirectory.json'
// filePath = filePathBase + 'CounterpartyAdministration.json'
// filePath = filePathBase + 'EventManagement.json'
// filePath = filePathBase + 'ProductDirectory.json'
// filePath = filePathBase + 'NotificationService.json'
// filePath = filePathBase + 'DocumentDirectory.json'
// filePath = filePathBase + 'customerEventHistory.json'
// filePath = filePathBase + 'companyReferenceDataDirectory.json'
// filePath = filePathBase + 'ReferenceDataDirectory.json'
// filePath = filePathBase + 'CustomerCampaignExecution.json'
// filePath = filePathBase + 'brokeredProductExample.json'
// filePath = filePathBase + 'customerAccessEntitlement.json'

let data = JSON.parse(fs.readFileSync(filePath, 'utf8'))

// validate the model 

if (!data.version || data.version != 2) {
    data = adaptV1(data)
}

let response = ValidateDomainModel(data, entityModel, serviceModel, eventModel)

console.log('export java folder: ' + JAVA_CONFIG.exportJavaFolder)

if (response.assessment.errors.length > 0) {
    writeValidationReport(response.assessment, JAVA_CONFIG)
    
} else {
    const technicalModel = GenerateTechnicalModel(data, JAVA_CONFIG, entityModel, serviceModel, eventModel)
    //------------------------- Generate Java MAIN  -------------------------
    await generateAll(JAVA_CONFIG, technicalModel)
    //await refineGenAI(JAVA_CONFIG, technicalModel, data)
}

function writeValidationReport(assessment, config) {

    let fileName = ''

    assessment.stats = assessment.stats()

    const template = Handlebars.compile(fs.readFileSync(JAVA_CONFIG.clientVersionPath + '/Puml_Domain_Validation_Report.hbs', 'utf-8'))
    const fileContent = template(assessment)

    const fileShortName = `ServiceDomain_${assessment.model.replaceAll(' ', '_')}.md`
    fileName = JAVA_CONFIG.exportJavaFolder + fileShortName

    fs.writeFileSync(fileName, fileContent)
    console.log('Service Domain Validation Report file written to : ' + fileName)
    const errorMessage = 'Errors found in Service Model. Check validation report for details at: ' + fileName
    throw new Error(errorMessage)
}
