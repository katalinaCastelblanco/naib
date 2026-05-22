import express from 'express'
import https from 'https'
import fs from 'fs'
import showdown from 'showdown'
import plantuml from 'node-plantuml'
import plantumlLatest from 'node-plantuml-latest'
import { simpleAuth } from './app_modules/simple-auth.js'
import VARS from './app_modules/env.js'
import bodyParser from 'express'
import path from 'path'

// import technicalModel from '../technicalModel/index.mjs'
import technicalModel from '../technicalModel/clientVersions/base/index.mjs'

import catalogPage from './catalog.mjs'
import { handleGenerateJava } from './generate-java.mjs'

import IBM from 'ibm-cos-sdk'
import AWS from 'aws-sdk'
import cors from 'cors'

const config = {
    endpoint: VARS.COS_ENDPOINT,
    apiKeyId: VARS.COS_APIKEY_ID,
    serviceInstanceId: VARS.COS_SERVICE_INSTANCE_ID,
    signatureVersion: 'iam',
}

const awsConfig = {
    endpoint: VARS.COS_ENDPOINT,
    apiVersion: "2006-03-01",
    credentials: new AWS.Credentials({
        accessKeyId: VARS.ACCESS_KEY_ID,
        secretAccessKey: VARS.SECRET_ACCESS_KEY
    }),
    s3ForcePathStyle: true,
}
export const cos = new IBM.S3(config)
export const bucketName = 'bian-storage'
const s3 = new AWS.S3(awsConfig)
// const bucketDomain = 'https://s3.us.cloud-object-storage.appdomain.cloud/'

//-------------------- Setup & startup --------------------

const app = express()
const HTTP_PORT = process.env.HTTP_PORT || 8080
const IMAGE_FORMAT = VARS.IMAGE_FORMAT || 'svg'
const GRAPHVIZ_DOT = VARS.GRAPHVIZ_DOT || ''
const PLANTUML_LIMIT_SIZE = parseInt(VARS.PLANTUML_LIMIT_SIZE) || 8192
const _CONFIG = {
    pumlFolder: 'pumls/',
    openApiFolder: 'openApi/',
    exportMarkupFolder: 'static/diagrams/',
    downloadFolder: 'static/downloads/',
    debug: false,
    clientVersionPath: "src/technicalModel/clientVersions/base",
    glossary: "businessGlossary.json",
    apiCommonElements: "apiCommonElements.json",
    basePath: 'https://{base}/',
    demoMode: false
}

function createOutputDirectories() {
    fs.mkdirSync(_CONFIG.exportMarkupFolder + 'pumls', { recursive: true })
    fs.mkdirSync(_CONFIG.exportMarkupFolder + 'models', { recursive: true })
    fs.mkdirSync(_CONFIG.exportMarkupFolder + 'openApi', { recursive: true })
    fs.mkdirSync(_CONFIG.downloadFolder, { recursive: true })
}

// Verify GraphViz installation and log status
function verifyGraphViz() {
    console.log('### Verifying GraphViz Installation ###')
    const graphvizPath = GRAPHVIZ_DOT || 'dot'
    console.log(`GraphViz executable path: ${graphvizPath}`)
    
    try {
        const { execSync } = require('child_process')
        const version = execSync(`${graphvizPath} -V`, { encoding: 'utf8', stdio: 'pipe' })
        console.log(`✓ GraphViz detected: ${version.trim()}`)
        return true
    } catch (error) {
        console.warn('⚠ GraphViz not detected or not in PATH')
        console.warn('  Diagram generation may fail for certain diagram types')
        console.warn('  Please install GraphViz: https://graphviz.org/download/')
        if (process.platform === 'win32') {
            console.warn('  Windows: Download from https://graphviz.org/download/ or use: choco install graphviz')
            console.warn('  Then set GRAPHVIZ_DOT in .env file to: C:\\Program Files\\Graphviz\\bin\\dot.exe')
        } else {
            console.warn('  Linux: sudo apt-get install graphviz')
            console.warn('  macOS: brew install graphviz')
        }
        return false
    }
}

function getRequestBaseUrl(req) {
    const forwardedProto = req.headers['x-forwarded-proto']
    const protocol = (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto)?.split(',')[0]?.trim()
        || req.protocol
    const host = req.headers['x-forwarded-host'] || req.headers.host
    return `${protocol}://${host}`
}

// Serve all static content from the static directory
app.use(express.static('static'))

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'maquinillo-backend',
        protocol: req.headers['x-forwarded-proto'] || req.protocol,
        host: req.headers['x-forwarded-host'] || req.headers.host
    })
})

app.get('/', (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'maquinillo-backend',
        health: `${getRequestBaseUrl(req)}/health`,
        catalog: `${getRequestBaseUrl(req)}/catalog`
    })
})

app.use(bodyParser.json())

const allowedOrigins = [
    'https://localhost:5173',
    'https://localhost:8080',
    'https://test.login.w3.ibm.com',
    'https://login.w3.ibm.com',
    'https://bisg-bcc-frontend.1zwrjp4gczkx.us-south.codeengine.appdomain.cloud',
    'https://bisg-bcc-backend.1zwrjp4gczkx.us-south.codeengine.appdomain.cloud'
]

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true)
        }
        return callback(new Error('Not allowed by CORS'))
    },
    credentials: true
}))

app.use((req, res, next) => {
    const allowedReferers = allowedOrigins
    const referer = req.headers.referer || ''
  
    // Allow requests with no referer (direct access) or from allowed referers
    if (referer && !allowedReferers.some((allowed) => referer.startsWith(allowed))) {
      return res.status(403).send("Forbidden")
    }
    next()
})

// JSON upload endpoint
app.post('/api/upload', express.json({ limit: '1024kb' }), handleFileUpload)

// JSON service upload to COS endpoint
app.post('/api/uploadServiceToCOS', express.json({ limit: '1024kb' }), handleFileServiceUploadToCOS)

// JSON scenario upload to COS endpoint
app.post('/api/uploadScenarioToCOS', express.json({ limit: '1024kb' }), handleFileScenarioUploadToCOS)

// JSON scenario with services upload to COS endpoint
app.post('/api/uploadScenarioWithServicesToCOS', express.json({ limit: '1024kb' }), handleFileScenarioWithServicesUploadToCOS)

// JSON service delete from COS endpoint
app.post('/api/deleteServiceFromCOS', handleFileServiceDeleteFromCOS)

// JSON delete from COS endpoint
app.post('/api/deleteScenarioFromCOS', handleFileScenarioDeleteFromCOS)

// JSON service download from COS endpoint
app.post('/api/downloadServiceFromCOS', handleFileServiceDownloadFromCOS)

// JSON scenario download from COS endpoint
app.post('/api/downloadScenarioFromCOS', handleFileScenarioDownloadFromCOS)

// download diagrams html from COS endpoint
app.post('/api/downloadDiagramsFromCOS', handleFileDownloadDiagramFromCOS)

// download javaZIP from COS endpoint
app.post('/api/downloadJavaZipFromCOS', handleFileDownloadJavaZipFromCOS)

// download OpenAPI YAML file endpoint
app.post('/api/downloadOpenApi', handleDownloadOpenApi)

// download Technical Model JSON file endpoint
app.post('/api/downloadTechnicalModel', handleDownloadTechnicalModel)

// Diagram generation endpoint
app.post('/api/generate', handleGenerateDiagrams)

// Java code generation endpoint
app.post('/api/generate-java', handleGenerateJava)

// Catalog page
app.get('/catalog', catalogPage)

// Session & Simple Auth
simpleAuth.init(app).then(() => {
console.log('*** Simple Auth Initialized ***')
// Verify GraphViz installation on startup
verifyGraphViz()
}).catch(async error => {
console.error('*** Auth Initialization Error ***');
console.error(error);
process.exit(1);
}).finally(() => {
// Use HTTPS for local development, HTTP for production (platform handles TLS termination)
const USE_HTTPS = process.env.USE_HTTPS !== 'false' && process.env.NODE_ENV !== 'production'

if (USE_HTTPS) {
    try {
        // Load SSL certificates for HTTPS (local development)
        const httpsOptions = {
            key: fs.readFileSync('src/server/certs/ssl_key.pem'),
            cert: fs.readFileSync('src/server/certs/ssl_cert.pem')
        }

        // Create HTTPS server
        https.createServer(httpsOptions, app).listen(HTTP_PORT, () => {
            console.log(`Server running on https://localhost:${HTTP_PORT} (HTTPS enabled)`)
            createOutputDirectories()
        })
    } catch (certError) {
        console.error('*** SSL Certificate Error ***')
        console.error('Could not load SSL certificates. Falling back to HTTP mode.')
        console.error('For local HTTPS, ensure certificates exist in src/server/certs/')
        console.error(`Error: ${certError.message}`)
        
        // Fallback to HTTP if certificates are missing
        app.listen(HTTP_PORT, () => {
            console.log(`Server running on http://localhost:${HTTP_PORT} (HTTP fallback - certificates not found)`)
            createOutputDirectories()
        })
    }
} else {
    // Create HTTP server (production - platform handles TLS)
    app.listen(HTTP_PORT, () => {
        console.log(`Server running on port ${HTTP_PORT} (HTTP - platform handles TLS)`)
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
        console.log(`USE_HTTPS: ${process.env.USE_HTTPS || 'not set (defaults to false in production)'}`)
        createOutputDirectories()
    })
}
})

// Setup markdown to html converter
const converter = new showdown.Converter({
    tables: true,
    tablesHeaderId: true,
    strikethrough: true,
    tasklists: true
})

//-------------------- File upload to COS API endpoint --------------------
async function handleFileServiceUploadToCOS(req, res) {
    console.log(`handleFileServiceUploadToCOS start`)
    const { uid, filename, scenarioname, data } = req.body
    const jsonText = JSON.stringify(data, null, 2)
    const folderName = uid.toLowerCase()
    if (!scenarioname || !filename) {
        res.status(500).json({
            status: 'Error',
            message: 'Missing scenarioname or filename on uploading Service file To COS',
        })
    } else {
        try {
            fs.writeFile('uploads/' + filename + '.json', jsonText, () => {})
            if (VARS.USE_COS === "true") {
                await cos.putObject({
                    Bucket: bucketName,
                    Key: folderName + `/service/${scenarioname.toLowerCase()}/` + filename,
                    Body: jsonText
                }).promise()
                res.json({ status: 'OK', message: 'Service Upload To COS successful' })
            } else {
                // Define the local directory path
                const localDir = path.join('uploads/', folderName, 'service', scenarioname.toLowerCase())

                // Create the directory if it doesn't exist
                if (!fs.existsSync(localDir)) {
                    fs.mkdirSync(localDir, { recursive: true })
                }

                // Define the full file path
                const filePath = path.join(localDir, `${filename}.json`)

                // Save the file locally
                fs.writeFileSync(filePath, jsonText, 'utf8')
                res.json({ status: 'OK', message: 'Service Saved locally' })
            }
        } catch (e) {
            res.status(500).json({
                status: 'Error',
                message: 'Error uploading Service file',
                exception: `ERROR: ${e.code} - ${e.message}\n`
            })
        }
    }
}

async function handleFileScenarioUploadToCOS(req, res) {
    console.log(`handleFileScenarioUploadToCOS start`)
    const { uid, filename, data } = req.body
    const folderName = uid.toLowerCase()
    
    if (!filename) {
        res.status(500).json({
            status: 'Error',
            message: 'Missing filename on uploading Scenario file To COS',
        })
    } else {
        try {
            // Ensure services array exists and remove duplicates
            if (data && data.services) {
                data.services = Array.from(new Set(data.services))
            } else if (data) {
                data.services = []
            }
            
            const jsonText = JSON.stringify(data, null, 2)
            
            // Save temporary backup in root uploads folder
            fs.writeFile('uploads/' + filename + '.json', jsonText, () => {})
            
            if (VARS.USE_COS === "true") {
                await cos.putObject({
                    Bucket: bucketName,
                    Key: folderName + '/scenario/' +filename,
                    Body: jsonText
                }).promise()
                res.json({ status: 'OK', message: 'Scenario Upload To COS successful' })
            } else {
                // Define the local directory path
                const localDir = path.join('uploads/', folderName, 'scenario')

                // Create the directory if it doesn't exist
                if (!fs.existsSync(localDir)) {
                    fs.mkdirSync(localDir, { recursive: true })
                }

                // Define the full file path
                const filePath = path.join(localDir, `${filename}.json`)

                // Save the file locally
                fs.writeFileSync(filePath, jsonText, 'utf8')
                res.json({ status: 'OK', message: 'Scenario Saved locally' })
            }
        } catch (e) {
            res.status(500).json({
                status: 'Error',
                message: 'Error uploading Scenario file To COS',
                exception: `ERROR: ${e.code} - ${e.message}\n`
            })
        }
    }
}

async function handleFileScenarioWithServicesUploadToCOS(req, res) {
    console.log(`handleFileScenarioWithServicesUploadToCOS start`)
    const { uid, filename, data, services } = req.body
    const folderName = uid.toLowerCase()
    
    if (!filename) {
        return res.status(500).json({
            status: 'Error',
            message: 'Missing filename on uploading Scenario file To COS',
        })
    }

    try {
        // 1. Upload scenario
        const scenarioJsonText = JSON.stringify(data, null, 2)
        
        // Save scenario locally for backup (temporary)
        fs.writeFile('uploads/' + filename + '.json', scenarioJsonText, () => {})
        
        if (VARS.USE_COS === "true") {
            // Upload scenario to COS
            await cos.putObject({
                Bucket: bucketName,
                Key: folderName + '/scenario/' + filename,
                Body: scenarioJsonText
            }).promise()
        } else {
            // Save scenario locally with proper structure
            const scenarioDir = path.join('uploads/', folderName, 'scenario')
            if (!fs.existsSync(scenarioDir)) {
                fs.mkdirSync(scenarioDir, { recursive: true })
            }
            const scenarioPath = path.join(scenarioDir, `${filename}.json`)
            fs.writeFileSync(scenarioPath, scenarioJsonText, 'utf8')
        }

        // 2. Upload services if provided
        let serviceResults = []
        if (services && Array.isArray(services) && services.length > 0) {
            console.log(`Uploading ${services.length} services for scenario: ${filename}`)
            
            for (const service of services) {
                if (!service.name) {
                    console.warn(`Skipping invalid service:`, service)
                    continue
                }

                const serviceJsonText = JSON.stringify(service, null, 2)
                
                // Save service locally for backup (temporary)
                fs.writeFile('uploads/' + service.name + '.json', serviceJsonText, () => {})
                
                if (VARS.USE_COS === "true") {
                    // Upload service to COS
                    await cos.putObject({
                        Bucket: bucketName,
                        Key: folderName + `/service/${filename.toLowerCase()}/` + service.name,
                        Body: serviceJsonText
                    }).promise()
                } else {
                    // Save service locally with proper structure
                    const serviceDir = path.join('uploads/', folderName, 'service', filename.toLowerCase())
                    if (!fs.existsSync(serviceDir)) {
                        fs.mkdirSync(serviceDir, { recursive: true })
                    }
                    const servicePath = path.join(serviceDir, `${service.name}.json`)
                    fs.writeFileSync(servicePath, serviceJsonText, 'utf8')
                }
                
                serviceResults.push({
                    filename: service.name,
                    status: 'success'
                })
            }
        }

        // 3. Return success response
        const responseMessage = VARS.USE_COS === "true" 
            ? 'Scenario and Services Upload To COS successful' 
            : 'Scenario and Services Saved locally'

        res.json({ 
            status: 'OK', 
            message: responseMessage,
            details: {
                scenario: filename,
                servicesUploaded: serviceResults.length,
                services: serviceResults
            }
        })

    } catch (e) {
        console.error('Error in handleFileScenarioWithServicesUploadToCOS:', e)
        res.status(500).json({
            status: 'Error',
            message: 'Error uploading Scenario and Services',
            exception: `ERROR: ${e.code} - ${e.message}\n`
        })
    }
}

//-------------------- File delete from COS API endpoint --------------------
async function handleFileServiceDeleteFromCOS(req, res) {
    console.log(`handleFileServiceDeleteFromCOS start`)
    const { uid, filename, scenarioname } = req.body
    const folderName = uid.toLowerCase()
    if (!scenarioname || !filename) {
        res.status(500).json({
            status: 'Error',
            message: 'Missing scenarioname or filename on uploading Service file To COS',
        })
    } else {
        try {
            if (VARS.USE_COS === "true") {
                await cos.deleteObject({
                    Bucket: bucketName,
                    Key: folderName + `/service/${scenarioname.toLowerCase()}/` +filename,
                }).promise()
                res.json({ status: 'OK', message: 'Delete Service From COS successful' })
            } else {
                const localDir = path.join('uploads/', folderName, 'service', scenarioname.toLowerCase())
                // Define the full file path
                const filePath = path.join(localDir, `${filename}.json`)
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath)
                }
                
                // Delete the temporary backup file from root uploads folder
                const tempBackupPath = path.join('uploads/', `${filename}.json`)
                if (fs.existsSync(tempBackupPath)) {
                    fs.unlinkSync(tempBackupPath)
                    console.log(`Deleted temporary backup file: ${tempBackupPath}`)
                }
                
                res.json({ status: 'OK', message: 'Service Deleted from Local' })
            }
        } catch (e) {
            res.status(500).json({
                status: 'Error',
                message: 'Error Delete Service file From COS',
                exception: `ERROR: ${e.code} - ${e.message}\n`
            })
        }
    }
}

async function handleFileScenarioDeleteFromCOS(req, res) {
    console.log(`handleFileScenarioDeleteFromCOS start`)
    const { uid, filename } = req.body
    const folderName = uid.toLowerCase()
    if (!filename) {
        res.status(500).json({
            status: 'Error',
            message: 'Missing filename on Delete Scenario file From COS',
        })
    } else {
        try {
            if (VARS.USE_COS === "true") {
                await cos.deleteObject({
                    Bucket: bucketName,
                    Key: folderName + '/scenario/' +filename.toLowerCase(),
                }).promise()
                res.json({ status: 'OK', message: 'Delete Scenario From COS successful' })
            } else {
                const serviceFolderPath = path.join('uploads/', folderName, 'service', filename.toLowerCase())
                if (fs.existsSync(serviceFolderPath)) {
                    const files = fs.readdirSync(serviceFolderPath)
                    for (const file of files) {
                        const serviceFilePath = path.join(serviceFolderPath, file)

                        // Delete files
                        fs.unlinkSync(serviceFilePath)
                        
                        // Delete the corresponding temporary backup file from root uploads folder
                        const serviceName = path.basename(file, '.json')
                        const tempBackupPath = path.join('uploads/', `${serviceName}.json`)
                        if (fs.existsSync(tempBackupPath)) {
                            fs.unlinkSync(tempBackupPath)
                            console.log(`Deleted service temporary backup file: ${tempBackupPath}`)
                        }
                    }
                }
                const localDir = path.join('uploads/', folderName, 'scenario')

                // Define the full file path
                const filePath = path.join(localDir, `${filename}.json`)
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath)
                }
                
                // Delete the temporary backup file for the scenario from root uploads folder
                const tempScenarioBackupPath = path.join('uploads/', `${filename}.json`)
                if (fs.existsSync(tempScenarioBackupPath)) {
                    fs.unlinkSync(tempScenarioBackupPath)
                    console.log(`Deleted scenario temporary backup file: ${tempScenarioBackupPath}`)
                }
                
                // Remove the empty directory
                if (fs.existsSync(serviceFolderPath)) {
                    fs.rmdirSync(serviceFolderPath)
                }
                res.json({ status: 'OK', message: 'Scenario Deleted from Local' })
            }
        } catch (e) {
            res.status(500).json({
                status: 'Error',
                message: 'Error Delete Scenario file',
                exception: `ERROR: ${e.code} - ${e.message}\n`
            })
        }
    }
}

//-------------------- File download from COS API endpoint --------------------
async function handleFileServiceDownloadFromCOS(req, res) {
    console.log(`handleFileServiceDownloadFromCOS start`)
    const jsonArry = []
    const { uid, scenarioname } = req.body
    const folderName = uid.toLowerCase()
    if (!scenarioname) {
        res.status(500).json({
            status: 'Error',
            message: 'Missing scenarioname on uploading Service file To COS',
        })
    } else {
        try {
            if (VARS.USE_COS === "true") {
                const serchKey = folderName + `/service/${scenarioname.toLowerCase()}`
                const arrFileName = await getBucketContents(serchKey)
                const fetchFiles = async () => {
                    const promises = arrFileName.map((item) =>
                        cos.getObject({
                          Bucket: bucketName,
                          Key: item,
                        })
                          .promise()
                          .then((data) => {
                            if (data && data.Body) {
                              return JSON.parse(Buffer.from(data.Body).toString())
                            }
                            return null
                          })
                          .catch((e) => {
                            console.error(`ERROR: ${e.code} - ${e.message}`)
                            return null
                          })
                      )
                      const results = await Promise.all(promises)
                      const validResults = results.filter((item) => item !== null)
                      jsonArry.push(...validResults)
                      console.log('All service files fetched successfully.')
                }
                await fetchFiles()
                res.json({ status: 'OK', message: 'Download Service From COS successful',
                    data: jsonArry
                })
            } else {
                const localDir = path.join('uploads/', folderName, 'service', scenarioname.toLowerCase())
                console.log('localDir:', localDir)
                if (!fs.existsSync(localDir)) {
                    fs.mkdirSync(localDir, { recursive: true })
                }
                const files = fs.readdirSync(localDir)
                files.forEach(file => {
                    const filePath = path.join(localDir, file)
                    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))
                    jsonArry.push(data)
                })
                res.json({ status: 'OK', message: 'Service Downloaded from Local',
                    data: jsonArry
                })
            }
        } catch (e) {
            res.status(500).json({
                status: 'Error',
                message: 'Error Download Service file',
                exception: `ERROR: ${e.code} - ${e.message}\n`
            })
        }
    }
}

async function handleFileScenarioDownloadFromCOS(req, res) {
    console.log(`handleFileScenarioDownloadFromCOS start`)
    const jsonArry = []
    const { uid } = req.body
    const folderName = uid.toLowerCase()
    try {
        if (VARS.USE_COS === "true") {
            const serchKey = folderName + '/scenario'
            const arrFileName = await getBucketContents(serchKey)
            const fetchFiles = async () => {
                const promises = arrFileName.map((item) =>
                    cos.getObject({
                      Bucket: bucketName,
                      Key: item,
                    })
                      .promise()
                      .then((data) => {
                        if (data && data.Body) {
                          return JSON.parse(Buffer.from(data.Body).toString())
                        }
                        return null
                      })
                      .catch((e) => {
                        console.error(`ERROR: ${e.code} - ${e.message}`)
                        return null
                      })
                  )
                  const results = await Promise.all(promises)
                  const validResults = results.filter((item) => item !== null)
                  jsonArry.push(...validResults)
                  console.log('All secnario files fetched successfully.')
            }
            await fetchFiles()
            res.json({ status: 'OK', message: 'Download Scenario From COS successful',
                data: jsonArry
            })
        } else {
            const localDir = path.join('uploads/', folderName, 'scenario')
            console.log('localDirscenario:', localDir)
            if (!fs.existsSync(localDir)) {
                fs.mkdirSync(localDir, { recursive: true })
            }
            const files = fs.readdirSync(localDir)
            files.forEach(file => {
                const filePath = path.join(localDir, file)
                const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))
                jsonArry.push(data)
            })
            res.json({ status: 'OK', message: 'Scenario Downloaded from Local',
                data: jsonArry
            })
        }
    } catch (e) {
        res.status(500).json({
            status: 'Error',
            message: 'Error Download Scenario file',
            exception: `ERROR: ${e.code} - ${e.message}\n`
        })
    }
}

async function getBucketContents(serchKey) {
    const arrFileName = []
    return cos.listObjects(
        {Bucket: bucketName,
         Prefix: serchKey,
        }).promise()
        .then((data) => {
            if (data && data.Contents) {
                data.Contents.forEach((item) => {
                    arrFileName.push(item.Key)
                })
            }
            return arrFileName
        })
        .catch((e) => {
            console.error(`ERROR: ${e.code} - ${e.message}\n`)
        })
}

//-------------------- download diagrams html from COS endpoint --------------------
async function handleFileDownloadDiagramFromCOS(req, res) {
    const { uid, filename } = req.body
    const folderName = uid.toLowerCase()
    if (VARS.USE_COS === "true") {
        const expiresInSeconds = 3600
        await s3.getSignedUrlPromise('getObject', {
            Bucket: bucketName,
            Key: folderName + '/diagrams/ServiceDomain_' + filename + '.html',
            Expires: expiresInSeconds,
            ResponseContentType: 'text/html',
            ResponseContentDisposition: 'inline'
        })
        .then((url) => {
            if (url != null) {
                console.log('Presigned URL:', url)
                res.json({ status: 'OK', url: url })
            }
        })
        .catch((err) => {
            console.error('Error generating presigned URL:', err)
            res.status(500).json({
                status: 'Error',
                message: 'Error generating presigned URL',
                exception: err.message
            })
        })
    } else {
        const folderPathDiagramsSource = _CONFIG.exportMarkupFolder
        const localFilePath = path.join(folderPathDiagramsSource, `ServiceDomain_${filename}.html`)
        try {
            if (!fs.existsSync(localFilePath)) {
                return res.status(404).json({
                    status: 'Error',
                    message: 'File not found'
                });
            }
            let htmlContent = fs.readFileSync(localFilePath, 'utf8')

            // find all <img>  src
            htmlContent = htmlContent.replace(/<img\s+[^>]*src=["']([^"']+)["'][^>]*>/g, (match, src) => {
                const imgPath = path.join(path.dirname(localFilePath), src)
            
                if (!fs.existsSync(imgPath)) {
                    console.error(`Image not found: ${imgPath}`)
                    return match
                }
                
                const imgData = fs.readFileSync(imgPath)
                const base64 = imgData.toString('base64')
                
                let ext = path.extname(imgPath).toLowerCase().slice(1)
                if (ext === 'svg') {
                    ext = 'svg+xml'
                }
                const mimeType = `image/${ext}`
                return match.replace(src, `data:${mimeType};base64,${base64}`)
            })

            // Replace CSS file references
            htmlContent = htmlContent.replace(/<link\s+[^>]*href=["']([^"']+\.css)["'][^>]*>/g, (match, href) => {
                const cssPath = path.join(path.dirname(localFilePath), href)

                if (!fs.existsSync(cssPath)) {
                    console.error(`CSS file not found: ${cssPath}`)
                    return match
                }

                const cssContent = fs.readFileSync(cssPath, 'utf-8')

                return `<style>${cssContent}</style>`
            })
    
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.setHeader('Content-Disposition', 'inline')
    
            res.send(htmlContent)
        } catch (err) {
            console.error('Error reading file:', err)
            res.status(500).json({
                status: 'Error',
                message: 'Error reading file',
                exception: err.message
            })
        }
    }
}

function createDirectories(folderName) {
    if (!fs.existsSync(folderName)) {
        fs.mkdirSync(folderName , { recursive: true })
    }
}

//-------------------- download javazip from COS endpoint --------------------
async function handleFileDownloadJavaZipFromCOS(req, res) {
    const { uid, filename } = req.body
    const folderName = uid.toLowerCase()
    if (VARS.USE_COS === "true") {
        const expiresInSeconds = 3600
        await s3.getSignedUrlPromise('getObject', {
            Bucket: bucketName,
            Key: folderName + '/javazip/' + filename + '.zip',
            Expires: expiresInSeconds,
        })
        .then((url) => {
            if (url != null) {
                console.log('Presigned URL:', url)
                res.json({ status: 'OK', url: url })
            }
        })
        .catch((e) => {
            console.error('Error generating presigned URL:', err)
                res.status(500).json({
                    status: 'Error',
                    message: 'Error generating presigned URL',
                    exception: e.message
                })
        })
    } else {
        const localDir = path.join('uploads/', folderName, 'javazip')
        const filePath = path.join(localDir, filename + '.zip')

        if (fs.existsSync(filePath)) {
            res.setHeader('Content-Type', 'application/zip')
            res.setHeader('Content-Disposition', `attachment; filename="${filename}.zip"`)

            const fileStream = fs.createReadStream(filePath)
            fileStream.pipe(res)

            fileStream.on('error', (err) => {
                console.error('Error reading file:', err)
                res.status(500).json({
                    status: 'Error',
                    message: 'Error reading file from local storage',
                    exception: err.message,
                })
            })

            fileStream.on('end', () => {
                console.log('File sent successfully:', filePath)
            })
        } else {
            console.error('File not found:', filePath)
            res.status(404).json({
                status: 'Error',
                message: 'File not found in local storage',
            })
        }
    }
}

//-------------------- Download OpenAPI YAML file endpoint --------------------
async function handleDownloadOpenApi(req, res) {
    const { filename } = req.body
    const folderPathDiagramsSource = _CONFIG.exportMarkupFolder
    const openApiFolder = _CONFIG.openApiFolder
    // Convert filename to lowercase to match generated files
    const filenameLower = filename.toLowerCase()
    const localFilePath = path.join(folderPathDiagramsSource, openApiFolder, `${filenameLower}_openapi.yml`)
    
    console.log(`[OpenAPI Download] Attempting to download: ${filename}`)
    console.log(`[OpenAPI Download] Filename (lowercase): ${filenameLower}`)
    console.log(`[OpenAPI Download] Full path: ${localFilePath}`)
    console.log(`[OpenAPI Download] Export folder: ${folderPathDiagramsSource}`)
    console.log(`[OpenAPI Download] OpenAPI folder: ${openApiFolder}`)
    
    try {
        // Check if directory exists
        const dirPath = path.join(folderPathDiagramsSource, openApiFolder)
        if (!fs.existsSync(dirPath)) {
            console.error(`[OpenAPI Download] Directory does not exist: ${dirPath}`)
            return res.status(404).json({
                status: 'Error',
                message: 'OpenAPI directory not found',
                path: dirPath
            })
        }

        // List files in directory for debugging
        const filesInDir = fs.readdirSync(dirPath)
        console.log(`[OpenAPI Download] Files in directory:`, filesInDir)

        if (!fs.existsSync(localFilePath)) {
            console.error(`[OpenAPI Download] File not found: ${localFilePath}`)
            return res.status(404).json({
                status: 'Error',
                message: 'OpenAPI file not found',
                expectedPath: localFilePath,
                availableFiles: filesInDir
            })
        }

        console.log(`[OpenAPI Download] File found, sending: ${localFilePath}`)
        res.setHeader('Content-Type', 'application/x-yaml')
        res.setHeader('Content-Disposition', `attachment; filename="${filenameLower}_openapi.yml"`)

        const fileStream = fs.createReadStream(localFilePath)
        fileStream.pipe(res)

        fileStream.on('error', (err) => {
            console.error('[OpenAPI Download] Error reading file:', err)
            res.status(500).json({
                status: 'Error',
                message: 'Error reading OpenAPI file',
                exception: err.message
            })
        })

        fileStream.on('end', () => {
            console.log(`[OpenAPI Download] File sent successfully: ${localFilePath}`)
        })
    } catch (err) {
        console.error('[OpenAPI Download] Exception:', err)
        res.status(500).json({
            status: 'Error',
            message: 'Error downloading OpenAPI file',
            exception: err.message,
            stack: err.stack
        })
    }
}

//-------------------- Download Technical Model JSON file endpoint --------------------
async function handleDownloadTechnicalModel(req, res) {
    const { filename } = req.body
    const folderPathDiagramsSource = _CONFIG.exportMarkupFolder
    const localFilePath = path.join(folderPathDiagramsSource, `Technical_Model_${filename}.json`)
    
    console.log(`[Technical Model Download] Attempting to download: ${filename}`)
    console.log(`[Technical Model Download] Full path: ${localFilePath}`)
    console.log(`[Technical Model Download] Export folder: ${folderPathDiagramsSource}`)
    
    try {
        // Check if directory exists
        if (!fs.existsSync(folderPathDiagramsSource)) {
            console.error(`[Technical Model Download] Directory does not exist: ${folderPathDiagramsSource}`)
            return res.status(404).json({
                status: 'Error',
                message: 'Diagrams directory not found',
                path: folderPathDiagramsSource
            })
        }

        // List files in directory for debugging
        const filesInDir = fs.readdirSync(folderPathDiagramsSource).filter(f => f.startsWith('Technical_Model_'))
        console.log(`[Technical Model Download] Technical Model files in directory:`, filesInDir)

        if (!fs.existsSync(localFilePath)) {
            console.error(`[Technical Model Download] File not found: ${localFilePath}`)
            return res.status(404).json({
                status: 'Error',
                message: 'Technical Model file not found',
                expectedPath: localFilePath,
                availableFiles: filesInDir
            })
        }

        console.log(`[Technical Model Download] File found, sending: ${localFilePath}`)
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Content-Disposition', `attachment; filename="Technical_Model_${filename}.json"`)

        const fileStream = fs.createReadStream(localFilePath)
        fileStream.pipe(res)

        fileStream.on('error', (err) => {
            console.error('[Technical Model Download] Error reading file:', err)
            res.status(500).json({
                status: 'Error',
                message: 'Error reading Technical Model file',
                exception: err.message
            })
        })

        fileStream.on('end', () => {
            console.log(`[Technical Model Download] File sent successfully: ${localFilePath}`)
        })
    } catch (err) {
        console.error('[Technical Model Download] Exception:', err)
        res.status(500).json({
            status: 'Error',
            message: 'Error downloading Technical Model file',
            exception: err.message,
            stack: err.stack
        })
    }
}

//-------------------- File upload API endpoint --------------------

function handleFileUpload(req, res) {
    let { filename, data } = req.body
    let jsonText = JSON.stringify(data, null, 2)
    fs.writeFile('uploads/' + filename, jsonText, err => {
        if (err) {
            res.status(500).json({
                status: 'Error',
                message: 'Error uploading file',
                exception: err.message
            })
        } else {
            res.json({ status: 'OK', message: 'Upload successful' })
        }
    })
}

//-------------------- Diagram generation API endpoint --------------------

async function handleGenerateDiagrams(req, res) {
    console.log(`handleGenerateDiagrams start`)
    try {
        const { uid, filename } = req.body
        console.log('filename : ' + filename)

        // Generate PUML file from JSON file
        let mdName = technicalModel('uploads/' + filename, _CONFIG)
        console.log('mdName : ' + JSON.stringify(mdName))
        console.log('config file used : ' + JSON.stringify(_CONFIG))
        // Generate HTML from MD, gather the original markdown text


        let markdown = md2html(mdName.page)
        // Scan markdown text, locate images and generate them from their PUMLs
        await generateDiagrams(markdown)
        if (VARS.USE_COS === "true") {
            // upload diagrams to COS
            await uploadDiagramsToCOS(uid.toLowerCase(), path.parse(filename).name)
        }
        res.json({ status: 'OK' })
    } catch (e) {
        res.status(500).json({
            status: 'Error',
            message: 'Error generating puml files',
            exception: e.message
        })
        console.error(e)
    }
}

export async function uploadDiagramsToCOS (uid, fileName) {
    console.log(`uploadDiagramsToCOS start`)
    try {
        console.log('filename :' + fileName)
        const folderPathDiagramsSource = _CONFIG.exportMarkupFolder
        const htmlFilePath = folderPathDiagramsSource + 'ServiceDomain_' + fileName + '.html'

        // css
        await cos.putObject({
            Bucket: bucketName,
            Key: uid + '/github-markdown.css',
            Body: fs.createReadStream('static/github-markdown.css'),
            ACL: 'public-read',
        }).promise()

        // read html
        let htmlContent = fs.readFileSync(htmlFilePath, 'utf8')
        
        // find all <img>  src
        htmlContent = htmlContent.replace(/<img\s+[^>]*src=["']([^"']+)["'][^>]*>/g, (match, src) => {
            const imgPath = path.join(path.dirname(htmlFilePath), src)
        
            if (!fs.existsSync(imgPath)) {
                console.error(`Image not found: ${imgPath}`)
                return match
            }
            
            const imgData = fs.readFileSync(imgPath)
            const base64 = imgData.toString('base64')
            
            let ext = path.extname(imgPath).toLowerCase().slice(1)
            if (ext === 'svg') {
                ext = 'svg+xml'
            }
            const mimeType = `image/${ext}`
            return match.replace(src, `data:${mimeType};base64,${base64}`)
        })

        await cos.putObject({
            Bucket: bucketName,
            Key: uid + '/diagrams/ServiceDomain_' + fileName + '.html',
            Body: htmlContent,
        }).promise()
    } catch (e) {
        console.error(e)
    }
}

//-------------------- HTML generation --------------------

function md2html(mdName) {
    console.log(`md2html received mdName:  ${mdName}`)
    let htmlName = 'static/diagrams/' + mdName.slice(0, -2) + 'html'
    let markdown = fs.readFileSync('static/diagrams/' + mdName, 'utf-8')
    let html = converter.makeHtml(markdown)
    if (IMAGE_FORMAT != 'png') {
        html = html
            .replace(/(<img src="pumls\/[^"]+)\.png"/g, '$1.svg"')
            .replace(/(<a href="pumls\/[^"]+)\.png"/g, '$1.svg"')
    }
    fs.writeFileSync(htmlName, wrapHtml(html))
    return markdown
}

function wrapHtml(content) {
    return `<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8">
        <link rel="stylesheet" href="../github-markdown.css" />
        <style>
            .markdown-body {
                box-sizing: border-box;
                min-width: 200px;
                max-width: 980px;
                margin: 0 auto;
                padding: 45px;
            }

            @media (max-width: 767px) {
                .markdown-body {
                    padding: 15px;
                }
            }
        </style>
    </head>
    <body class="markdown-body">
        ${content}
    </body>
</html>`
}

//-------------------- Diagram generation --------------------

async function generateDiagrams(mdText) {
    const PUMLS_DIR = 'static/diagrams/'
    // Scan markdown for [text](image-url) patterns to locate all images and links
    let pumls = [...mdText.matchAll(/\[[^\]]*?\]\(([^\)]*?)\)/g)].map(
        match => PUMLS_DIR + match[1].slice(0, -3)
    )
    // Generate all diagrams in parallel, then await until all have finished
    await Promise.all(
        pumls.map(puml => {
            console.log('Generating ' + puml + IMAGE_FORMAT)
            return generateDiagram(puml + 'puml', puml + IMAGE_FORMAT)
        })
    )
    console.log('Done!')
}

async function generateDiagramOLD(inPath, outPath) {
    return new Promise(resolve => {
        let generator = plantuml.generate(inPath, { format: IMAGE_FORMAT }, resolve)
        generator.out.pipe(fs.createWriteStream(outPath))
    })
}

async function generateDiagram(inPath, outPath) {
    return new Promise((resolve, reject) => {
        try {
            const options = {
                format: IMAGE_FORMAT,
                limitSize: PLANTUML_LIMIT_SIZE,
                charset: 'UTF-8'
            }
            
            // Add GraphViz path if configured
            if (GRAPHVIZ_DOT) {
                options.graphvizDot = GRAPHVIZ_DOT
            }
            
            let generator = plantumlLatest.generate(inPath, options, (error) => {
                if (error) {
                    console.error(`Error generating diagram ${inPath}:`, error.message)
                    reject(error)
                } else {
                    resolve()
                }
            })
            
            const writeStream = fs.createWriteStream(outPath)
            generator.out.pipe(writeStream)
            
            // Handle stream errors
            generator.out.on('error', (error) => {
                console.error(`Stream error for ${inPath}:`, error.message)
                reject(error)
            })
            
            writeStream.on('error', (error) => {
                console.error(`Write error for ${outPath}:`, error.message)
                reject(error)
            })
        } catch (error) {
            console.error(`Exception generating diagram ${inPath}:`, error.message)
            reject(error)
        }
    })
}