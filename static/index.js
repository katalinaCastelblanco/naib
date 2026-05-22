// Invoked every time the user adds one or more files to the upload box
async function handleFileInputChange(evt) {
    let files = evt.target.files
    // Get the DIV element where the table of uploaded files is displayed
    let filesDiv = document.getElementById('file-list')
    filesDiv.style.display = 'inherit'
    let tableBody = filesDiv.querySelector('tbody')
    // For each added file, add a row to the table
    for (let file of files) {
        // Create a row initialized with the file name
        tableRow = createRowElement(file)
        // Add the row to the table
        tableBody.appendChild(tableRow)
        let cells = [...tableRow.querySelectorAll('td')]
        // Fill the status column
        if (file.type != 'application/json') {
            cells[1].innerHTML = 'Not a JSON file'
        } else {
            let jsonText = await readFile(file)
            try {
                // Parse the file as JSON
                let jsonData = JSON.parse(jsonText)
                let result = await uploadFile(file.name, jsonData)
                cells[1].innerHTML = result
                // Add the button to generate diagrams
                setupDiagramButton(file, jsonData, cells[2])
                setupJavaButton(file, jsonData, cells[2])
            } catch (e) {
                cells[1].innerHTML = 'JSON parse error'
            }
        }
    }
}

// Creates a row for the files table, initialized with the file name and two empty cells
function createRowElement(file) {
    let tr = document.createElement('tr')
    tr.innerHTML = `<td>${file.name}</td><td></td><td></td>`
    return tr
}

// Creates a button to generate and view the generated diagrams for a file
// The button has 4 states:
// 1. Initially it displays "Build Diagrams". When clicked, it requests the server
//    to build the diagrams for the uploaded file.
// 2. When clicked, it displays "Building Diagrams...", waiting for the server response.
// 3. When the server response arrives, it displays "View Diagrams", and when clicked
//    it opens the diagrams documentation in a separate browser tab.
// 4. Unless there is an error in the build diagram request. Then it displays "Build Error".
function setupDiagramButton(file, fileData, td) {
    let diagramReady = false
    let button = createButton('Build Diagrams', async evt => {
        if (diagramReady) {
            // If the diagrams are ready, when clicked, the button opens the diagrams
            let filename = fileData.serviceDomains
                ? `Index.html`
                : `ServiceDomain_${fileData.name.replaceAll(' ','_')}.html`
            window.open('diagrams/' + encodeURIComponent(filename), '_blank')
        } else {
            // If the diagram is not ready, when clicked, the button requests to build the diagrams
            evt.target.disabled = 'true'
            evt.target.innerHTML = 'Building Diagrams...'
            let response = await fetch('/api/generate/' + encodeURIComponent(file.name))
            if (response.ok) {
                evt.target.disabled = ''
                evt.target.innerHTML = 'View Diagrams'
                diagramReady = true
            } else {
                evt.target.innerHTML = 'Build Error'
            }
        }
    })
    td.appendChild(button)
}

// Creates a button to generate and download the generated Java for a file
// The button has 4 states:
// 1. Initially it displays "Generate Java". When clicked, it requests the server
//    to generate the Java for the uploaded file.
// 2. When clicked, it displays "Generating Java...", waiting for the server response.
// 3. When the server response arrives, it displays "Download Java", and when clicked
//    it downloads the java code in a zip file.
// 4. Unless there is an error in generate java request. Then it displays "Generation Error".
function setupJavaButton(file, fileData, td) {
    let javaReady = false
    let button = createButton('Generate Java', async evt => {
        if (javaReady) {
            // If the java is ready, when clicked, the button opens the diagrams
            console.log('---- ToDo: download java ----')
            console.log({ file, fileData })
            let filename = file.name.split('.')[0] + '.zip'
            window.open('downloads/' + encodeURIComponent(filename), '_blank')
        } else {
            // If the java is not ready, when clicked, the button requests to build the java
            evt.target.disabled = 'true'
            evt.target.innerHTML = 'Generating Java...'
            let response = await fetch('/api/generate-java/' + encodeURIComponent(file.name))
            if (response.ok) {
                evt.target.disabled = ''
                evt.target.innerHTML = 'Download Java'
                javaReady = true
            } else {
                evt.target.innerHTML = 'Generation Error'
            }
        }
    })
    button.style.marginLeft = '1em'
    td.appendChild(button)
}

// Creates a button Element, with a given label and click listener
function createButton(label, onclick) {
    let button = document.createElement('button')
    button.innerHTML = label
    button.addEventListener('click', onclick)
    return button
}

// Reads the text inside a file added to the upload box, returning a promise to the file contents
async function readFile(file) {
    return new Promise(resolve => {
        const reader = new FileReader()
        reader.onload = loadEvt => resolve(loadEvt.target.result)
        reader.readAsText(file)
    })
}

// Sends a request to the server upload endpoint. Given that the content of the files is JSON,
// the request is sent as a regular REST/JSON request, not a file upload.
async function uploadFile(filename, data) {
    let response = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename, data })
    })
    if (response.ok) {
        data = await response.json()
        return data.message
    } else {
        return 'Upload failed'
    }
}

function setup() {
    // Registers a change listener to the file container input
    let input = document.getElementById('file-container-input')
    input.addEventListener('change', handleFileInputChange)
}

document.addEventListener('DOMContentLoaded', setup)
