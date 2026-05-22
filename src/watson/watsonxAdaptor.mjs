import { WatsonXAI } from '@ibm-cloud/watsonx-ai';
import "dotenv/config.js";

const projectId = process.env.WATSONX_PROJECT_ID || '';

export const generateText = async (prompt, max_tokens, model) => {
    // Service instance
    const watsonxAIService = WatsonXAI.newInstance({
        version: '2024-05-31',
        serviceUrl: 'https://us-south.ml.cloud.ibm.com',
    });

    const params = {
        input: prompt,
        modelId: model,
        projectId: projectId,
        parameters: {
            decoding_method: "greedy",
            max_new_tokens: max_tokens,
            min_new_tokens: 100,
            stop_sequences: [],
            repetition_penalty: 1
        }
    };

    try {
        const textGeneration = await watsonxAIService.generateText(params)
        return textGeneration;
    } catch (err) {
        console.warn(err);
    }
}

export function getNumTokens(input) {
    const longitud = input.length;
    let tokens;

    console.log(`Longitud del input: ${longitud}`);

    if (longitud <= 1000) {
        tokens = 700;
    } else if (longitud > 1000 && longitud <= 10000) {
        //1800 - 2500.
        tokens = 1800 + Math.round(( (longitud - 1000) / (10000 - 1000) ) * (2500- 1800));;
    } else if (longitud > 10000 && longitud <= 20000) {
        //2700 - 3500.
        tokens = 2700 + Math.round(( (longitud - 10000) / (20000 - 10000) ) * (3500 - 2700));
    } else {
        tokens = 4000;
    }
    console.log(`Tokens asignados: ${tokens}`);
    return tokens;
}
