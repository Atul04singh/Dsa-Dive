
'use server';

export interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
}

export interface OllamaModelsResult {
  models?: OllamaModel[];
  error?: string;
}

const OLLAMA_HOST = 'http://localhost:11434';

export async function getOllamaModels(): Promise<OllamaModelsResult> {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/tags`);
    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Ollama API error: ${response.status} ${response.statusText}`, errorBody);
      return { error: `Could not connect to Ollama. Status: ${response.status}. Is it running at ${OLLAMA_HOST}?` };
    }
    const data = await response.json();
    return { models: data.models || [] };
  } catch (err: any) {
    console.error('Fetch error for getOllamaModels:', err);
    return { error: `Connection to Ollama failed. Make sure Ollama is running locally and accessible at ${OLLAMA_HOST}. Details: ${err.message}` };
  }
}
