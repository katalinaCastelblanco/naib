import fs from 'fs'
import Handlebars from 'handlebars'
// import patterns from '../reference/functionalPatterns.json' with { type: "json" }; // not supported in nodejs 20.2 
// import patterns from '../reference/functionalPatterns.json' with { type: 'json' };
// import patterns from '../reference/functionalPatterns.json' assert { type: "json" }; // added by arindam on 9th Jan, 2025
const CONFIG_FILE = 'javaTemplateConfig.hbs'

function getJavaTemplateConfig(config, model) {

    
    if (!model.shortCode) model.shortCode = 'xxx'
    Handlebars.registerHelper('lowerCase', text => text.toLowerCase() )
    Handlebars.registerHelper('cleanText', text => text.replace(/[^a-zA-Z0-9_]/g, '') )
    
    
    const template = Handlebars.compile(fs.readFileSync(config.javaTemplateFolder + '/' + CONFIG_FILE, 'utf-8'))
    const javaTemplateConfigRaw = template({model: model, config: config})
    const javaTemplateConfig = JSON.parse(javaTemplateConfigRaw)
    //const javaTemplateConfig = JSON.parse(fs.readFileSync(config.javaTemplateFolder + '/' + CONFIG_FILE, 'utf8'))

    //javaTemplateConfig.package = `com.bankinter.services.${javaTemplateConfig.projectCode}.paymentinitiation.amcor.pt`,

    // override projects

    //javaTemplateConfig.projects = []
    //javaTemplateConfig.applicationName = model.name.toLowerCase()
    //javaTemplateConfig.applicationNameFolder = javaTemplateConfig.applicationName.replace(/[^a-zA-Z0-9_]/g, '')
    //javaTemplateConfig.groupId= `com.bankinter.services.${javaTemplateConfig.projectCode}`
    //javaTemplateConfig.controllerArtifactId = `apidef-${javaTemplateConfig.projectCode}-${javaTemplateConfig.applicationName}`
 
    //javaTemplateConfig.projects.push ({
    //   name: "controller",
    //    projectName: `apidef-${javaTemplateConfig.projectCode}-${javaTemplateConfig.applicationName}`,
    //   artifactId: `apidef-${javaTemplateConfig.projectCode}-${javaTemplateConfig.applicationName}`
    //})
    //javaTemplateConfig.projects.push ({
    //    name: "domain",
    //    projectName: `ms-${javaTemplateConfig.projectCode}-${javaTemplateConfig.applicationName}`,
    //    artifactId: `ms-${javaTemplateConfig.projectCode}-${javaTemplateConfig.applicationName}`,
   // 
    //})
    
    return javaTemplateConfig
}

export { getJavaTemplateConfig }
