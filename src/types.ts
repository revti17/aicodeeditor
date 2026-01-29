/**
 * Core type definitions for the Cursor-like AI editor
 */

/**
 * User intent categories for classification
 */
export enum Intent {
  EDIT_SINGLE = 'EDIT_SINGLE',
  EDIT_MULTI = 'EDIT_MULTI',
  EXPLAIN = 'EXPLAIN',
  SEARCH = 'SEARCH',
  GENERATE = 'GENERATE',
  UNKNOWN = 'UNKNOWN'
}

/**
 * Result of intent detection
 */
export interface IntentResult {
  intent: Intent;
  confidence: number;
  reason?: string;
}

/**
 * Configuration for Ollama API
 */
export interface OllamaConfig {
  baseUrl: string;
  model: string;
  temperature?: number;
  timeout?: number;
}

/**
 * Request to Ollama API
 */
export interface OllamaRequest {
  model: string;
  prompt: string;
  stream?: boolean;
  temperature?: number;
  options?: Record<string, unknown>;
}

/**
 * Response from Ollama API
 */
export interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

/**
 * Context for AI edit operations
 */
export interface EditContext {
  selectedCode: string;
  instruction: string;
  language: string;
  filePath?: string;
}

/**
 * Result of an AI edit operation
 */
export interface EditResult {
  success: boolean;
  modifiedCode?: string;
  error?: string;
}

/**
 * Inline diff state for Cursor-like preview
 */
export interface InlineDiff {
  originalRange: { start: number; end: number };
  modifiedCode: string;
  originalCode: string;
}

/**
 * Streaming chunk from Ollama
 */
export interface OllamaStreamChunk {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

/**
 * Editor state for inline editing
 */
export interface EditorState {
  isEditing: boolean;
  currentDiff?: InlineDiff;
  decorations: any[];
}
