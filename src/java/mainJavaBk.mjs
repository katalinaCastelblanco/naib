import fs from 'fs'
import Handlebars from 'handlebars'
import { GeneratorTechServices } from './templates/Bankinter_Transactions/GeneratorTechService.mjs'
import jsdom from 'jsdom'
const { JSDOM } = jsdom
const xmlParser = new JSDOM().window.DOMParser

const GENERATEJSON = false
//------------------------- Globals -------------------------

const JAVA_CONFIG = {
    pumlFolder: 'assets/images/',
    //    exportMarkupFolder: '/Users/alfredomunoz/Documents/GitHub/BIAN-Editor-Documentation/technical_designs/',
    downloadFolder: 'static/downloads/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/base",
    javaTemplateFolder: "src/java/templates/Bankinter_Transactions",
    exportJavaFolder: '',
    referenceFolder: 'src/technicalModel/reference/'
}

//JAVA_CONFIG.exportMarkupFolder = '/Users/alfredomunoz/Documents/GitHub/BIAN-Editor-Documentation/technical_designs/',

JAVA_CONFIG.exportJavaFolder = '/Users/alfredo/Documents/exampleJavaProject/'
JAVA_CONFIG.exportJavaFolder = '/Users/alfredomunoz/Documents/exampleJavaProject/'

JAVA_CONFIG.javaTemplateFolder = 'src/java/templates/Bankinter_Transactions'

// JAVA_CONFIG.exportJavaFolder = 'C:/Users/JorgeLuisCastilloOrd/Documents/CoC/JavaFiles/'
// JAVA_CONFIG.exportJavaFolder = '/Users/alfredomunoz/Documents/exampleJavaProject/'
JAVA_CONFIG.exportMarkupFolder = JAVA_CONFIG.exportJavaFolder


// source model and generate the technical model
let filePathBase = '/Users/alfredo/Documents/'
filePathBase = '/Users/alfredomunoz/Documents/'
filePathBase = filePathBase + 'Temp/Bankinter/'

let _domain

if (GENERATEJSON) {
    let filePath = filePathBase + 'comarea.xml'

    const data = fs.readFileSync(filePath, 'utf8')
    const parser = new xmlParser()
    const xmlDoc = parser.parseFromString(data, "text/xml");

    _domain = {
        name: 'Default',
        transactions: []
    }

    const MENSAGEMS = xmlDoc.getElementsByTagName("MENSAGEM");

    for (let i = 0; i < MENSAGEMS.length; i++) {
        const MENSAGEM = MENSAGEMS[i];
        const _transaction = {
            name: MENSAGEM.getAttribute('name'),
            input: [],
            output: []
        }
        const input = MENSAGEM.getElementsByTagName("INPUT")[0]
        if (input) {
            const _idados = input.getElementsByTagName("IDADOS")
            if (_idados) {
                for (let i = 0; i < _idados.length; i++) {
                    const _idado = _treatIdados(_idados[i])
                    _transaction.input.push(_idado)
                }
            }
        }
        const output = MENSAGEM.getElementsByTagName("OUTPUT")[0]
        if (output) {
            const _odados = output.getElementsByTagName("ODADOS")
            if (_odados) {
                for (let i = 0; i < _odados.length; i++) {
                    const _odado = _treatOdados(_odados[i])
                    _transaction.output.push(_odado)
                }
            }
        }
        _domain.transactions.push(_transaction)
    }


    function _treatIdados(_dados) {
        const _data = {
            id: _dados.getAttribute('id'),
            fields: []
        }
        const _lineTag = _dados.getElementsByTagName("ILINHAS")[0]
        if (_lineTag) _data.lines = _lineTag.textContent;

        const _fieldArray = _dados.getElementsByTagName("ICAMPOS")[0];
        if (_fieldArray) {
            const _fields = _fieldArray.getElementsByTagName("ICAMPO");
            for (let i = 0; i < _fields.length; i++) {
                const _fieldTag = _fields[i]

                const name = _fieldTag.getElementsByTagName("INOME")[0]
                const dimension = _fieldTag.getElementsByTagName("IDIMENSAO")[0]

                const _field = {
                    id: i+1,
                    toComplete: _fieldTag.getAttribute('completar'),
                    type: _fieldTag.getAttribute('tipo')
                }

                if (name) _field.name = name.textContent
                if (dimension) _field.dimension = dimension.textContent
                _data.fields.push(_field)
            }
            return _data
        }
    }

    function _treatOdados(_dados) {
        const _data = {
            id: _dados.getAttribute('id'),
            fields: []
        }
        const _lineTag = _dados.getElementsByTagName("OLINHAS")[0]
        if (_lineTag) _data.lines = _lineTag.textContent;

        const _fieldArray = _dados.getElementsByTagName("OCAMPOS")[0];
        if (_fieldArray) {
            const _fields = _fieldArray.getElementsByTagName("OCAMPO");
            for (let i = 0; i < _fields.length; i++) {
                const _fieldTag = _fields[i]

                const mandatory = _fieldTag.getAttribute('obrigatorio')
                const type = _fieldTag.getAttribute('tipo')
                const name = _fieldTag.getElementsByTagName("ONOME")[0]
                const format = _fieldTag.getElementsByTagName("OFORMATO")[0]
                const level = _fieldTag.getElementsByTagName("OVISIVEL")[0]
                const size = _fieldTag.getElementsByTagName("ODIMENSAO")[0]

                const _field = {
                    id: i + 1,
                    toComplete: _fieldTag.getAttribute('completar'),
                    type: _fieldTag.getAttribute('tipo')
                }
                if (mandatory) _field.mandatory = mandatory
                if (type) _field.type = type.textContent
                if (name) _field.name = name.textContent
                if (size) _field.size = size.textContent
                if (level) _field.level = level.textContent
                if (format) _field.format = format.textContent

                _data.fields.push(_field)
            }
        }
        return _data
    }
    let outFilePath = filePathBase + 'comarea.json'

    fs.writeFileSync(outFilePath, JSON.stringify(_domain, null, 3))
    console.log('Format files written to : ' + outFilePath)
} else {
    let filePath = filePathBase + 'comarea.json'

    const data = fs.readFileSync(filePath, 'utf8')

    _domain = JSON.parse(data)
    console.log('Format files read : ' + filePath)
}




GeneratorTechServices(JAVA_CONFIG, _domain)


