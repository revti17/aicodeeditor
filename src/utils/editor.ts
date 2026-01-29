/**
 * VS Code editor helper utilities
 * Provides safe abstractions for editor operations
 */

import * as vscode from 'vscode';

/**
 * Get the currently active text editor
 */
export function getActiveEditor(): vscode.TextEditor | undefined {
  return vscode.window.activeTextEditor;
}

/**
 * Get the currently selected text in the active editor
 */
export function getSelectedText(editor: vscode.TextEditor): string | undefined {
  const selection = editor.selection;
  if (selection.isEmpty) {
    return undefined;
  }
  return editor.document.getText(selection);
}

/**
 * Get the current selection range
 */
export function getSelectionRange(editor: vscode.TextEditor): vscode.Range | undefined {
  const selection = editor.selection;
  if (selection.isEmpty) {
    return undefined;
  }
  return new vscode.Range(selection.start, selection.end);
}

/**
 * Replace the current selection with new text
 * Uses edit builder for proper undo/redo support
 */
export async function replaceSelection(
  editor: vscode.TextEditor,
  newText: string
): Promise<boolean> {
  const selection = editor.selection;
  
  return editor.edit(editBuilder => {
    editBuilder.replace(selection, newText);
  });
}

/**
 * Get the language ID of the current document
 */
export function getLanguageId(editor: vscode.TextEditor): string {
  return editor.document.languageId;
}

/**
 * Get the file path of the current document
 */
export function getFilePath(editor: vscode.TextEditor): string | undefined {
  const uri = editor.document.uri;
  if (uri.scheme === 'file') {
    return uri.fsPath;
  }
  return undefined;
}

/**
 * Show an input box to get user instruction
 */
export async function getUserInstruction(): Promise<string | undefined> {
  return vscode.window.showInputBox({
    prompt: 'What would you like to do with this code?',
    placeHolder: 'e.g., "add error handling", "convert to async/await", "add comments"',
    ignoreFocusOut: true
  });
}

/**
 * Show an error message to the user
 */
export function showError(message: string): void {
  vscode.window.showErrorMessage(`Cursor-Like Editor: ${message}`);
}

/**
 * Show an information message to the user
 */
export function showInfo(message: string): void {
  vscode.window.showInformationMessage(`Cursor-Like Editor: ${message}`);
}

/**
 * Show a warning message to the user
 */
export function showWarning(message: string): void {
  vscode.window.showWarningMessage(`Cursor-Like Editor: ${message}`);
}

/**
 * Show a progress notification while executing an async operation
 */
export async function withProgress<T>(
  title: string,
  task: () => Promise<T>
): Promise<T> {
  return vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title,
      cancellable: false
    },
    async () => {
      return task();
    }
  );
}

/**
 * Get configuration value for the extension
 */
export function getConfig<T>(key: string, defaultValue: T): T {
  const config = vscode.workspace.getConfiguration('cursor-like-editor');
  return config.get<T>(key, defaultValue);
}

/**
 * Validate that the editor has a selection
 */
export function hasSelection(editor: vscode.TextEditor): boolean {
  return !editor.selection.isEmpty;
}

/**
 * Clean up AI-generated code that might have markdown formatting
 */
export function cleanAIResponse(response: string): string {
  let cleaned = response.trim();
  
  // Remove code fences if present
  const codeFencePattern = /^```[\w]*\n([\s\S]*?)\n```$/;
  const match = cleaned.match(codeFencePattern);
  if (match) {
    cleaned = match[1].trim();
  }
  
  // Remove leading/trailing backticks
  cleaned = cleaned.replace(/^`+|`+$/g, '');
  
  return cleaned;
}
