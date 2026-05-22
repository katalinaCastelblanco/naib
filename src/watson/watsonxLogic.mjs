import fs from 'fs';
import { generateText } from "./watsonxAdaptor.mjs"
import Handlebars from 'handlebars'


export async function mainWatson(_prompt) {


    try {
        const response = await generateText(_prompt, 2000, "openai/gpt-oss-120b");
        if (response) {
            const generatedResponse = response.result.results[0].generated_text;
            const clines = generatedResponse.split('\n');
            const cleanedResponse = clines.slice(1, clines.length - 1).join('\n')
            return cleanedResponse
        }

    } catch (e) {
        console.log(e)
        throw e
    }

};
