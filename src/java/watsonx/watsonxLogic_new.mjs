import fs from 'fs';
import { generateText } from "./watsonxAdaptor.mjs"
import Handlebars from 'handlebars'


export async function mainWatson(config, _projectItem, _class) {


    if (!_projectItem.model.promptTemplate) {
        throw new Error(`Template not provided for ${_projectItem.model._type}`)
    }
    const relPath = _projectItem.model.promptLib + '/' + _projectItem.model.promptTemplate
    const _promptTemplate = fs.readFileSync(`${config.javaTemplateFolder}/${relPath}`, 'utf-8')
    const _compiledTemplate = Handlebars.compile(_promptTemplate)

    try {

        const _prompt = _compiledTemplate({
            class: _class,
            item: _projectItem.item
        })
        const response = await generateText(_prompt, 2000, "meta-llama/llama-3-2-90b-vision-instruct");
        if (response) {
            const generatedJavaCode = response.result.results[0].generated_text;
            const clines = generatedJavaCode.split('\n');
            const cleanedJavaCode = clines.slice(1, clines.length - 1).join('\n')
            return cleanedJavaCode
        }

    } catch (e) {
        console.log(e)
        throw e
    }

};

export async function refineCode(config, _projectItem, _class, promptTemplate) {
    if (!_projectItem.model.refinePromptTemplate) {
        throw new Error(`Template not provided for ${_projectItem.model._type}`)
    }
    const relPath = _projectItem.model.promptLib + '/' + _projectItem.model.refinePromptTemplate
    const _promptTemplate = fs.readFileSync(`${config.javaTemplateFolder}/${relPath}`, 'utf-8')
    const _compiledTemplate = Handlebars.compile(_promptTemplate)

    try {

        const _prompt = _compiledTemplate({
            class: _class,
            item: _projectItem.item
        })
        const response = await generateText(_prompt, 2000, "openai/gpt-oss-120b");
        if (response) {
            const generatedJavaCode = response.result.results[0].generated_text;
            const clines = generatedJavaCode.split('\n');
            const cleanedJavaCode = clines.slice(1, clines.length - 1).join('\n')
            return cleanedJavaCode
        }

    } catch (e) {
        console.log(e)
        throw e
    }

};

export async function generateJavadoc(config, _projectItem, _class) {
    if (!_projectItem.model.promptTemplate) {
        throw new Error(`Template not provided for ${_projectItem.model._type}`)
    }
    const relPath = _projectItem.model.promptLib + '/' + _projectItem.model.promptTemplate
    const _promptTemplate = fs.readFileSync(`${config.javaTemplateFolder}/${relPath}`, 'utf-8')
    const _compiledTemplate = Handlebars.compile(_promptTemplate)

    try {

        const _prompt = _compiledTemplate({
            class: _class,
            item: _projectItem.item
        })
        const response = await generateText(_prompt, 2000, "openai/gpt-oss-120b");
        if (response) {
            const generatedJavaCode = response.result.results[0].generated_text;
            const clines = generatedJavaCode.split('\n');
            const cleanedJavaCode = clines.slice(1, clines.length - 1).join('\n')
            return cleanedJavaCode
        }

    } catch (e) {
        console.log(e)
        throw e
    }

};
