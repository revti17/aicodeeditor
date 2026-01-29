/**
 * Ollama API client
 * Handles communication with local Ollama LLM server
 */

import fetch from 'node-fetch';
import { OllamaConfig, OllamaRequest, OllamaResponse } from '../types';

/**
 * Client for interacting with Ollama API
 */
export class OllamaClient {
  private config: OllamaConfig;

  constructor(config: OllamaConfig) {
    this.config = {
      temperature: 0.2,
      timeout: 30000,
      ...config
    };
  }

  /**
   * Generate a completion from the Ollama model
   */
  async generate(prompt: string): Promise<string> {
    const request: OllamaRequest = {
      model: this.config.model,
      prompt: prompt,
      stream: false,
      temperature: this.config.temperature,
      options: {
        num_predict: 4096,
        top_k: 40,
        top_p: 0.9,
        repeat_penalty: 1.1
      }
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(`${this.config.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json() as OllamaResponse;
      
      if (!data.response) {
        throw new Error('Empty response from Ollama');
      }

      return data.response.trim();
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Ollama request timed out. The model may be too slow or not responding.');
        }
        throw new Error(`Ollama error: ${error.message}`);
      }
      throw new Error('Unknown error communicating with Ollama');
    }
  }

  /**
   * Generate a completion with streaming (Cursor-like real-time response)
   */
  async *generateStream(prompt: string): AsyncGenerator<string, void, unknown> {
    const request: OllamaRequest = {
      model: this.config.model,
      prompt: prompt,
      stream: true,
      temperature: this.config.temperature,
      options: {
        num_predict: 4096,
        top_k: 40,
        top_p: 0.9,
        repeat_penalty: 1.1
      }
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(`${this.config.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      // TypeScript workaround for ReadableStream
      const reader = (response.body as any).getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim()) {
            try {
              const chunk = JSON.parse(line);
              if (chunk.response) {
                yield chunk.response;
              }
              if (chunk.done) {
                return;
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Ollama request timed out.');
        }
        throw new Error(`Ollama error: ${error.message}`);
      }
      throw new Error('Unknown error communicating with Ollama');
    }
  }

  /**
   * Check if Ollama is running and the model is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json() as { models: Array<{ name: string }> };
      const modelExists = data.models.some(m => m.name === this.config.model);

      return modelExists;
    } catch {
      return false;
    }
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<OllamaConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

/**
 * Create an Ollama client from VS Code configuration
 */
export function createOllamaClient(baseUrl: string, model: string): OllamaClient {
  return new OllamaClient({
    baseUrl,
    model
  });
}
