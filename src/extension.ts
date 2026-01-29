/**
 * Extension entry point
 * Activates the Cursor-like AI editor extension
 */

import * as vscode from 'vscode';
import { createOllamaClient } from './ai/ollama';
import { executeEditCommand, checkOllamaAvailability, initializeInlineEditing } from './commands/edit';
import { getConfig, showInfo, showError } from './utils/editor';

/**
 * Extension activation
 * Called when the extension is first activated
 */
export function activate(context: vscode.ExtensionContext) {
  console.log('Cursor-Like AI Editor is now active');

  // Get configuration
  const ollamaUrl = getConfig<string>('ollamaUrl', 'http://localhost:11434');
  const model = getConfig<string>('model', 'deepseek-coder:6.7b');

  // Create Ollama client
  const ollamaClient = createOllamaClient(ollamaUrl, model);

  // Initialize inline editing components
  const inlineDisposables = initializeInlineEditing();
  context.subscriptions.push(...inlineDisposables);

  // Register the main edit command
  const editCommand = vscode.commands.registerCommand(
    'cursor-like-editor.editWithAI',
    async () => {
      try {
        // Check if Ollama is available
        const isAvailable = await checkOllamaAvailability(ollamaClient);
        if (!isAvailable) {
          return;
        }

        // Execute the edit command
        await executeEditCommand(ollamaClient);
      } catch (error) {
        if (error instanceof Error) {
          showError(`Command failed: ${error.message}`);
        } else {
          showError('An unexpected error occurred');
        }
        console.error('Edit command error:', error);
      }
    }
  );

  // Register configuration change listener
  const configListener = vscode.workspace.onDidChangeConfiguration(e => {
    if (e.affectsConfiguration('cursor-like-editor')) {
      const newUrl = getConfig<string>('ollamaUrl', 'http://localhost:11434');
      const newModel = getConfig<string>('model', 'deepseek-coder:6.7b');
      
      ollamaClient.updateConfig({
        baseUrl: newUrl,
        model: newModel
      });
      
      showInfo('Configuration updated');
    }
  });

  // Add disposables to context
  context.subscriptions.push(editCommand);
  context.subscriptions.push(configListener);

  // Show activation message
  showInfo(`AI Editor ready (${model})`);
}

/**
 * Extension deactivation
 * Called when the extension is deactivated
 */
export function deactivate() {
  console.log('Cursor-Like AI Editor is now deactivated');
}
