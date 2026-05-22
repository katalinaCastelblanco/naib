import fs from 'fs'
// import patterns from '../reference/functionalPatterns.json' with { type: "json" }; // not supported in nodejs 20.2 
// import patterns from '../reference/functionalPatterns.json' with { type: 'json' };
// import patterns from '../reference/functionalPatterns.json' assert { type: "json" }; // added by arindam on 9th Jan, 2025
const PATTERNS_FILE = 'src/technicalModel/reference/functionalPatterns.json'
function getPatternConfiguration(pattern) {

    try {
        const patterns = JSON.parse(fs.readFileSync(PATTERNS_FILE, 'utf8'))

        return patterns[pattern]
    } catch (e) {
        throw e
    }
}



export { getPatternConfiguration }
