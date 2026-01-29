/**
 * Main edit command implementation - Cursor-style
 * Handles inline AI edits with streaming, ghost text, and accept/reject
 */

import * as vscode from 'vscode';
import { OllamaClient } from '../ai/ollama';
import { detectIntent } from '../ai/intent';
import { buildEditPrompt } from '../ai/prompts';
import { Intent, EditContext, EditResult } from '../types';
import { InlineDiffManager, InlineInputWidget } from '../ui/inline';
import { CursorProgress } from '../ui/progress';
import {
  getActiveEditor,
  getSelectedText,
  getLanguageId,
  getFilePath,
  hasSelection,
  showError,
  showInfo,
  showWarning,
  cleanAIResponse
} from '../utils/editor';

// Global state for inline editing
let diffManager: InlineDiffManager | null = null;
let inputWidget: InlineInputWidget | null = null;
let cursorProgress: CursorProgress | null = null;
let currentEditState: {
  editor: vscode.TextEditor;
  range: vscode.Range;
  newText: string;
} | null = null;

/**
 * Initialize inline editing components
 */
export function initializeInlineEditing(): vscode.Disposable[] {
  diffManager = new InlineDiffManager();
  inputWidget = new InlineInputWidget();
  cursorProgress = new CursorProgress();

  // Register accept/reject keybindings
  const acceptCommand = vscode.commands.registerCommand('cursor-like-editor.acceptEdit', acceptEdit);
  const rejectCommand = vscode.commands.registerCommand('cursor-like-editor.rejectEdit', rejectEdit);

  return [acceptCommand, rejectCommand, diffManager, inputWidget, cursorProgress];
}

/**
 * Execute the AI edit command - Cursor-style with inline preview
 */
export async function executeEditCommand(ollamaClient: OllamaClient): Promise<void> {
  if (!diffManager || !inputWidget) {
    showError('Inline editing not initialized');
    return;
  }

  // Step 1: Validate editor state
  const editor = getActiveEditor();
  if (!editor) {
    showError('No active editor found');
    return;
  }

  // Step 2: Check for selection
  if (!hasSelection(editor)) {
    showWarning('Please select code to edit');
    return;
  }

  const selectedCode = getSelectedText(editor);
  const selectionRange = editor.selection;
  
  if (!selectedCode) {
    showError('Could not read selected code');
    return;
  }

  // Step 3: Show inline input (Cursor-style)
  const instruction = await inputWidget.showInlineInput(editor, true);
  if (!instruction) {
    return;
  }

  // Step 4: Detect intent
  const intentResult = detectIntent(instruction, true);
  
  if (intentResult.intent !== Intent.EDIT_SINGLE) {
    await handleNonEditIntent(intentResult.intent, instruction);
    return;
  }

  // Step 5: Get file context for better AI understanding
  const fileContext = getFileContext(editor);
  
  const context: EditContext = {
    selectedCode,
    instruction,
    language: getLanguageId(editor),
    filePath: getFilePath(editor)
  };

  // Step 6: Perform streaming edit with inline preview (Cursor-style!)
  await performStreamingEdit(ollamaClient, editor, selectionRange, context, fileContext);
}

/**
 * Get surrounding file context for better AI understanding
 */
function getFileContext(editor: vscode.TextEditor): string {
  const document = editor.document;
  const selection = editor.selection;
  
  // Get 10 lines before and after selection
  const startLine = Math.max(0, selection.start.line - 10);
  const endLine = Math.min(document.lineCount - 1, selection.end.line + 10);
  
  const contextRange = new vscode.Range(startLine, 0, endLine, document.lineAt(endLine).text.length);
  return document.getText(contextRange);
}

/**
 * Perform streaming edit with real-time inline preview (Cursor-style!)
 */
async function performStreamingEdit(
  ollamaClient: OllamaClient,
  editor: vscode.TextEditor,
  range: vscode.Range,
  context: EditContext,
  fileContext: string
): Promise<void> {
  if (!diffManager || !cursorProgress) return;

  try {
    // Build enhanced prompt with context
    const prompt = buildEditPrompt(context);
    
    // Tier 1: Show cursor indicator (immediate)
    diffManager.showCursorIndicator(editor, range);
    
    // Tier 2: Status bar (within 200ms)
    cursorProgress.showThinking();
    
    // Stream the response
    let accumulatedText = '';
    let tokenCount = 0;
    
    for await (const chunk of ollamaClient.generateStream(prompt)) {
      accumulatedText += chunk;
      tokenCount += chunk.length;
      
      // Update phase based on time
      if (tokenCount > 50) {
        cursorProgress.showEditing();
      }
      
      // Update token count every 100 characters
      if (tokenCount % 100 === 0) {
        cursorProgress.updateTokens(tokenCount);
      }
      
      // Tier 3: Ghost text preview (streaming)
      const cleanedText = cleanAIResponse(accumulatedText);
      if (cleanedText.length > 0) {
        diffManager.showGhostText(editor, range, cleanedText);
      }
    }
    
    // Final cleanup
    const finalText = cleanAIResponse(accumulatedText);
    
    if (!finalText || finalText.length === 0) {
      diffManager.clear(editor);
      cursorProgress.showError('AI returned empty response');
      return;
    }
    
    // Store state for accept/reject
    currentEditState = {
      editor,
      range,
      newText: finalText
    };
    
    // Show final inline diff
    diffManager.showInlineDiff(editor, range, finalText);
    
    // Ready state
    cursorProgress.showReady();
    
  } catch (error) {
    diffManager.clear(editor);
    if (error instanceof Error) {
      cursorProgress?.showError(error.message);
    } else {
      cursorProgress?.showError('Unknown error');
    }
  }
}

/**
 * Accept the current AI suggestion (Tab)
 */
async function acceptEdit(): Promise<void> {
  if (!currentEditState || !diffManager || !cursorProgress) {
    return;
  }
  
  const { editor, range, newText } = currentEditState;
  
  const success = await diffManager.applyChanges(editor, range, newText);
  
  if (success) {
    cursorProgress.showSuccess('Changes accepted');
  } else {
    cursorProgress.showError('Failed to apply changes');
  }
  
  currentEditState = null;
}

/**
 * Reject the current AI suggestion (Esc)
 */
async function rejectEdit(): Promise<void> {
  if (!currentEditState || !diffManager || !cursorProgress) {
    return;
  }
  
  const { editor } = currentEditState;
  diffManager.clear(editor);
  cursorProgress.showCancelled();
  
  currentEditState = null;
}

/**
 * Legacy non-streaming edit (fallback)
 */
async function performEdit(
  ollamaClient: OllamaClient,
  context: EditContext
): Promise<EditResult> {
  try {
    const prompt = buildEditPrompt(context);
    const response = await ollamaClient.generate(prompt);

    if (!response) {
      return {
        success: false,
        error: 'Empty response from AI model'
      };
    }

    const modifiedCode = cleanAIResponse(response);

    if (modifiedCode.length === 0) {
      return {
        success: false,
        error: 'AI returned empty code'
      };
    }

    return {
      success: true,
      modifiedCode
    };
  } catch (error) {
    if (error instanceof Error) {
      return {
        success: false,
        error: error.message
      };
    }
    return {
      success: false,
      error: 'Unknown error during edit'
    };
  }
}

/**
 * Handle intents that are not EDIT_SINGLE
 * For now, we inform the user that these are not supported yet
 */
async function handleNonEditIntent(intent: Intent, instruction: string): Promise<void> {
  switch (intent) {
    case Intent.EDIT_MULTI:
      showWarning('Multi-file edits are not supported yet. Please select a single code section to edit.');
      break;
    
    case Intent.EXPLAIN:
      showInfo('Code explanation is not supported yet. This feature will be added in a future version.');
      break;
    
    case Intent.SEARCH:
      showInfo('Code search is not supported yet. Use VS Code\'s built-in search (Cmd+F) for now.');
      break;
    
    case Intent.GENERATE:
      showWarning('Code generation without selection is not supported yet. Please select code to edit.');
      break;
    
    case Intent.UNKNOWN:
      showWarning(`Could not understand the instruction: "${instruction}". Please try rephrasing or select code and describe what changes you want.`);
      break;
  }
}

/**
 * Check if Ollama is available before executing commands
 */
export async function checkOllamaAvailability(ollamaClient: OllamaClient): Promise<boolean> {
  try {
    const isAvailable = await ollamaClient.healthCheck();
    if (!isAvailable) {
      showError('Ollama is not running or the model is not available. Please start Ollama and pull the model.');
      return false;
    }
    return true;
  } catch (error) {
    showError('Could not connect to Ollama. Make sure it is running on localhost:11434');
    return false;
  }
}
