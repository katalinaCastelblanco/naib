import fs from 'node:fs/promises'
import xml2js from 'xml2js'
import Handlebars from 'handlebars'

const CATALOG_PATH = 'static/catalog/'
const hbsTemplate = await fs.readFile('src/server/catalog.hbs', 'utf-8')
const template = Handlebars.compile(hbsTemplate)

export default async function catalogPage(req, res) {
    let templateData = await catalogItems()
    let html = template(templateData)
    res.send(html)
}

async function catalogItems() {
    let items = []
    //let parser = new xml2js.Parser()
    let files = await fs.readdir(CATALOG_PATH)
    files = files.filter(f => f.endsWith('.json'))
    for (let file of files) {

        //let json = await readXML(parser, CATALOG_PATH + file)
        let json = JSON.parse(await fs.readFile(CATALOG_PATH + file, 'utf-8'))
        if (json) {
            items.push({ fileName: file, modelName: json.name })
        }
    }
    return items
}

async function readXML(parser, path) {
    let xml = await fs.readFile(path, 'utf-8')
    return new Promise((resolve, reject) => {
        parser.parseString(xml, (err, result) => {
            if (err) reject(err)
            else resolve(result)
        })
    })
}
