import fs from 'fs';


let filePath
filePath = './models/ISO20022_refined.json'
console.log('filePath: ', filePath)

const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))


const templates = {}

const [name, entity] = Object.entries(data)

const rels = []
const roots = []
for (let [name, entity] of Object.entries(data)) {
    templates[name] = treatElement(name, entity)
}
for (let [name, entity] of Object.entries(templates)) {
    let _row = name + '#' + entity.root + '#' + entity.documentation
    if (entity.extends) _row = _row + '#' + entity.extends
    roots.push(_row)
}

function treatElement(name, entity) {

    if (!entity.name) entity.name = name
    if (name === "CashAccount") {
        const a =1 // for debuggind
        }
    if (entity.type) {
        entity.extends = entity.type
        delete entity.type
    }
    if (!entity.root) entity.root = false

    let more = true
    do {
        more = false
        if (entity.extends) {
            const extended = (data[entity.extends])
            
            if (extended.root === true) {
                if (entity.root === false) more = true
                entity.root = true
            }
        }
        let properties = 0
        let objectsProperties = 0

        for (let _prop of entity.properties) {
            properties = properties + 1
            if (_prop.object) {
                if (_prop.object === "CashBalance") {
                    const a =1 // for debuggind
                    }
                const relatedEntity = data[_prop.object]
                if (!relatedEntity) {
                    throw new Error(`Wrong Object ${_prop.object} in entity ${name}`)
                } else {
                    if (relatedEntity.root === true) {
                        if (_prop.object) {
                            more = true
                            _prop.reference = _prop.object
                            delete _prop.object
                        }
                    }
                }

                objectsProperties = objectsProperties + 1

                rels.push(name + "#" + _prop.object)

            }
        }
    } while (more)

            // console.log (name, properties, objectsProperties)
            return entity
    }
    
    const filePathOut = './models/ISO20022_refined.json'

    fs.writeFileSync(filePathOut, JSON.stringify(templates, null, 3))
    fs.writeFileSync('./models/ISO20022_deps.json', JSON.stringify(rels, null, 3))
    fs.writeFileSync('./models/ISO20022_roots.json', JSON.stringify(roots, null, 3))

    console.log('templates file writen to : ' + filePathOut)
