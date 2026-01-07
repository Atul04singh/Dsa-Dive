
'use server';

import { AIStream, StreamingTextResponse } from 'ai';

const OLLAMA_HOST = 'http://localhost:11434';

export async function streamOllamaChat(model: string, messages: any[]) {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        stream: true,
      }),
    });

    if (!response.body) {
      throw new Error("The response body is empty.");
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Ollama stream API error: ${response.status}`, errorText);
      throw new Error(`Failed to stream from Ollama. Status: ${response.status}. Is it running at ${OLLAMA_HOST}?`);
    }
    
    // The 'ai' package provides a utility to convert the response stream
    const stream = AIStream(response, (data: string) => {
        try {
            const json = JSON.parse(data);
            return json.message?.content || '';
        } catch (e) {
            console.error('Error parsing Ollama stream chunk:', data);
            return '';
        }
    });

    return new StreamingTextResponse(stream);

  } catch (error) {
    console.error("Error streaming from Ollama:", error);
    if (error instanceof Error) {
        // Return a JSON response with the error message
        return new Response(JSON.stringify({ error: error.message }), { 
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
    return new Response(JSON.stringify({ error: "An unknown error occurred" }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
    });
  }
}
