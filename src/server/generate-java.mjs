import fs from 'fs'
import path from 'path'
import archiver from 'archiver'
import { GenerateTechnicalModel } from '../technicalModel/common_modules/Generate_Technical_Model.mjs'
// import { generateAll } from '../java/generator.mjs'
import { generateAll} from '../java/generateJava.mjs'
import { cos, bucketName} from '../server/index.mjs'
import {adaptV1} from '../../src/technicalModel/common_modules/AdaptV1.mjs'
import VARS from './app_modules/env.js'
import { exec } from 'child_process';

const CONFIG_FILE = {
    exportMarkupFolder: "local/",
    debug: false,
    pumlFolder: "pumls/",
    javaTemplateFolder: "src/java/templates/java_template_v2",
    clientVersionPath: "src/technicalModel/clientVersions/base",
    referenceFolder: 'src/technicalModel/reference/'

}
//------------------------- API handler -------------------------

export async function handleGenerateJava(req, res) {   
    try {
        const { uid, filename } = req.body
        let modelName = path.parse(filename).name
        console.log(`---------- Generating java for ${modelName} ----------`)
        let javaFolder = await json2java(modelName)
        console.log(`---------- Generating zip file for ${modelName} ----------`)
        await generateZip(javaFolder, modelName)
        console.log(`---------- Java generation successful ----------`)
        // upload javazip to COS
        await uploadJavaZipToCOS(uid.toLowerCase(), modelName)
        res.json({ status: 'OK' })
    } catch (e) {
        res.status(500).json({
            status: 'Error',
            message: 'Error generating java code',
            exception: e.message
        })
        console.error(e)
    }
}

// Temporary method to generate java code
// export async function handleGenerateJava(req, res) {
//   function runScript() {
//     return new Promise((resolve, reject) => {
//       const command = 'node src/java/mainJava.mjs';

//       exec(command, (error, stdout, stderr) => {
//         if (error) {
//           console.error(`Error al ejecutar el script: ${error.message}`);
//           reject(error);
//           return;
//         }

//         if (stderr) {
//           console.error(`Error de salida del script: ${stderr}`);
//           reject(new Error(stderr));
//           return;
//         }

//         console.log(`Salida del script: ${stdout}`);
//         resolve(stdout);
//       });
//     });
//   }

//   try {
//     const output = await runScript();
//     res.status(200).json({ status: 'OK' });
//   } catch (e) {
//     res.status(500).json({
//                 status: 'Error',
//                 message: 'Error generating java code',
//                 exception: e.message
//             })
//   }
// }


function json2java(modelName) {
    
    const entityModel = JSON.parse(fs.readFileSync(CONFIG_FILE.referenceFolder + 'entityModel.Json', 'utf8'))
    const serviceModel = JSON.parse(fs.readFileSync(CONFIG_FILE.referenceFolder + 'servicesModel.Json', 'utf8'))
    const eventModel = JSON.parse(fs.readFileSync(CONFIG_FILE.referenceFolder + 'eventModel.Json', 'utf8'))

    // Prepare data
    var jsonPath = `./uploads/${modelName}.json`
    let data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))

    if (!data.version || data.version != 2) {
        data = adaptV1(data)
    } else {
        data = data
    } 

    const technicalModel = GenerateTechnicalModel(data, CONFIG_FILE, entityModel,serviceModel,eventModel)
    console.log(`json2java ------ technical model name is ${technicalModel.name}`)
    let exportJavaFolder = '.java'
    // Perform generation
    let generateConfig = {
        exportJavaFolder,
        javaTemplateFolder: CONFIG_FILE.javaTemplateFolder
    }
    return generateAll(generateConfig, technicalModel)
}

function generateZip(javaFolder, modelName) {
    console.log(`generateZip------input javaFolder is ${javaFolder}`)
    let zipPath = './static/downloads/' + modelName + '.zip'
    console.log(`Zip contents of ${javaFolder} into ${zipPath}`)
    return new Promise((resolve, reject) => {
        const output = fs.createWriteStream(zipPath)
        const archive = archiver('zip')
        output.on('close', _ => {
            console.log(archive.pointer() + ' total bytes')
            resolve()
        })
        // good practice to catch warnings (ie stat failures and other non-blocking errors)
        archive.on('warning', err => {
            if (err.code === 'ENOENT') console.warn(err.message)
            else reject(err)
        })
        // good practice to catch this error explicitly
        archive.on('error', err => {
            console.error(err.message)
            reject(err)
        })
        // pipe archive data to the file
        archive.pipe(output)
        archive.directory(javaFolder, false, {name: modelName})
        archive.finalize()
    })
}

async function uploadJavaZipToCOS (folderName, modelName) {
    console.log('uploadJavaZipToCOS start')
    const filePath = './static/downloads/' + modelName + '.zip'
    fs.access(filePath, fs.constants.F_OK, async (err) => {
        if (err) {
            console.log(modelName + '.zip File is not Exist!')
        } else {
            if (VARS.USE_COS === "true") {
                await cos.putObject({
                    Bucket: bucketName,
                    Key: folderName + '/javazip/' + modelName + '.zip',
                    Body: fs.createReadStream(filePath),
                    ContentType: 'application/zip',
                }).promise()
                console.log('ZIP file uploaded successfully!')
            } else {
                const localDir = path.join('uploads/', folderName, 'javazip')
                if (!fs.existsSync(localDir)) {
                    fs.mkdirSync(localDir, { recursive: true })
                }
    
                const destFilePath = path.join(localDir, modelName + '.zip')
    
                fs.copyFile(filePath, destFilePath, (err) => {
                    if (err) {
                        console.error('Failed to copy ZIP file:', err)
                    } else {
                        console.log('ZIP file copied successfully to:', destFilePath)
                    }
                })
            }
        }
    })
}
