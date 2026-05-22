import fs from 'fs'
import { _nameNoSpecialChars } from '../pumls/Puml_CommonScripts.mjs'
import { Puml_ServiceLandscapeDiagram } from '../pumls/Puml_ServiceLandscapeDiagram.mjs'
import { Puml_ServiceDomainDiagram } from '../pumls/Puml_ServiceDomainDiagram.mjs'
import { Puml_ServiceDomainSequenceDiagram_Transact } from '../pumls/Puml_ServiceDomainSequenceDiagram_Transact.mjs'
import { Puml_ServiceDomainSequenceDiagram_Assess } from '../pumls/Puml_ServiceDomainSequenceDiagram_Assess.mjs'

// var filePath = window.promptOpenFile({ title: "Open JSON", filterExtensions: ["*.JSON"], fileName: "default.archimate" });

var filePath = './files/modelo_generado.JSON'

const _domainModel = JSON.parse(fs.readFileSync(filePath, 'utf8'))

_markup_domainModel(_domainModel)

function _markup_domainModel(_domainModel) {
    var FunctionName = '_markup_domainModel'

    var pageName = _nameNoSpecialChars(_domainModel.name).concat(' Domain Model')
    var fileName = '/'.concat(pageName).concat('.md').replaceAll(' ', '-').toLowerCase()

    const configFile = '../config.Json'
    const config = JSON.parse(fs.readFileSync(configFile, 'utf8'))

    var _markupPage = `---
layout: default
title: Domain Model
has_children: false
nav_order: 00
has_toc: false
---

# ${_domainModel.name}

## Service Landscape

${_domainModel.purpose}
[!](${Puml_ServiceLandscapeDiagram(_domainModel)})

${_ServiceDomains(_domainModel)}`

    const filePath = config.exportMarkupFolder + fileName + ''

    try {
        fs.writeFileSync(filePath, _markupPage)
    } catch (e) {
        throw e
    }

    function _ServiceDomains(_inputModel) {
        var text = ''
        _inputModel.serviceDomains.forEach(_sd => {
            text =
                text +
                `## ${_sd.name}


![](${Puml_ServiceDomainDiagram(_sd)})

![](${_serviceDomainSequenceDiagram(_sd)})

`
        })
        return text

        function _serviceDomainSequenceDiagram(_sd) {
            switch (_sd.pattern) {
                case 'Transact': {
                    return Puml_ServiceDomainSequenceDiagram_Transact(_sd)
                }
                case 'Assess': {
                    return Puml_ServiceDomainSequenceDiagram_Assess(_sd)
                }
                default: {
                    return 'MAIN - Pattern not supported' + _sd.name + ', ' + _sd.pattern
                }
            }
        }
    }
}
