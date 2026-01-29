/**
 * Cursor-like inline diff rendering system
 * Implements the invisible, editor-first experience
 */

import * as vscode from 'vscode';

export class InlineDiffManager {
  private cursorDecorationType: vscode.TextEditorDecorationType;
  private ghostTextDecorationType: vscode.TextEditorDecorationType;
  private deletionDecorationType: vscode.TextEditorDecorationType;
  private additionDecorationType: vscode.TextEditorDecorationType;
  private modifiedDecorationType: vscode.TextEditorDecorationType;
  private currentDecorations: vscode.Range[] = [];
  
  constructor() {
    // Cursor indicator (pulsing line) - Tier 1 feedback
    this.cursorDecorationType = vscode.window.createTextEditorDecorationType({
      isWholeLine: false,
      borderWidth: '0 0 0 2px',
      borderStyle: 'solid',
      borderColor: new vscode.ThemeColor('editorInfo.foreground'),
      opacity: '0.6'
    });

    // Ghost text for streaming (Cursor-style) - Tier 3 feedback
    this.ghostTextDecorationType = vscode.window.createTextEditorDecorationType({
      color: new vscode.ThemeColor('editorGhostText.foreground'),
      fontStyle: 'italic',
      opacity: '0.6'
    });

    // Deleted lines (subtle, non-intrusive)
    this.deletionDecorationType = vscode.window.createTextEditorDecorationType({
      backgroundColor: new vscode.ThemeColor('diffEditor.removedTextBackground'),
      opacity: '0.4',
      isWholeLine: false,
      borderWidth: '0 0 0 4px',
      borderStyle: 'solid',
      borderColor: 'rgba(255, 0, 0, 0.6)',
      textDecoration: 'line-through'
    });

    // Added lines (positive, welcoming)
    this.additionDecorationType = vscode.window.createTextEditorDecorationType({
      backgroundColor: new vscode.ThemeColor('diffEditor.insertedTextBackground'),
      opacity: '0.3',
      isWholeLine: false,
      borderWidth: '0 0 0 4px',
      borderStyle: 'solid',
      borderColor: 'rgba(0, 255, 0, 0.6)'
    });

    // Modified lines (informative, calm)
    this.modifiedDecorationType = vscode.window.createTextEditorDecorationType({
      backgroundColor: new vscode.ThemeColor('diffEditor.insertedTextBackground'),
      opacity: '0.3',
      isWholeLine: false,
      borderWidth: '0 0 0 4px',
      borderStyle: 'solid',
      borderColor: 'rgba(100, 150, 255, 0.6)'
    });
  }

  /**
   * Show cursor indicator (pulsing line) during AI work - Tier 1 feedback
   */
  showCursorIndicator(editor: vscode.TextEditor, range: vscode.Range) {
    editor.setDecorations(this.cursorDecorationType, [range]);
  }

  /**
   * Show ghost text streaming character-by-character (Cursor magic) - Tier 3 feedback
   */
  showGhostText(editor: vscode.TextEditor, range: vscode.Range, suggestedText: string) {
    // Clear previous decorations
    editor.setDecorations(this.ghostTextDecorationType, []);
    editor.setDecorations(this.deletionDecorationType, []);

    // Show the original text with deletion styling
    editor.setDecorations(this.deletionDecorationType, [range]);

    // Calculate where to show the ghost text (at the end of the range)
    const decorations: vscode.DecorationOptions[] = [{
      range: range,
      renderOptions: {
        after: {
          contentText: suggestedText,
          color: new vscode.ThemeColor('editorGhostText.foreground'),
          fontStyle: 'italic'
        }
      }
    }];

    editor.setDecorations(this.ghostTextDecorationType, decorations);
    this.currentDecorations = [range];
  }

  /**
   * Show inline diff with added/deleted/modified styling
   */
  showInlineDiff(editor: vscode.TextEditor, originalRange: vscode.Range, newText: string, isAddition: boolean = true) {
    // Clear cursor indicator (we're done thinking)
    editor.setDecorations(this.cursorDecorationType, []);
    
    if (isAddition) {
      // Show as addition (green border)
      editor.setDecorations(this.additionDecorationType, [originalRange]);
    } else {
      // Show as modification (blue border)
      editor.setDecorations(this.modifiedDecorationType, [originalRange]);
    }
    
    this.currentDecorations.push(originalRange);
  }

  /**
   * Apply the suggested changes
   */
  async applyChanges(editor: vscode.TextEditor, range: vscode.Range, newText: string): Promise<boolean> {
    const success = await editor.edit(editBuilder => {
      editBuilder.replace(range, newText);
    });

    this.clear(editor);
    return success;
  }

  /**
   * Clear all decorations (instant, no fade)
   */
  clear(editor: vscode.TextEditor) {
    editor.setDecorations(this.cursorDecorationType, []);
    editor.setDecorations(this.ghostTextDecorationType, []);
    editor.setDecorations(this.deletionDecorationType, []);
    editor.setDecorations(this.additionDecorationType, []);
    editor.setDecorations(this.modifiedDecorationType, []);
    this.currentDecorations = [];
  }

  /**
   * Dispose all decoration types
   */
  dispose() {
    this.cursorDecorationType.dispose();
    this.ghostTextDecorationType.dispose();
    this.deletionDecorationType.dispose();
    this.additionDecorationType.dispose();
    this.modifiedDecorationType.dispose();
  }
}

/**
 * Cursor-like inline input widget
 * Appears near cursor, not centered on screen
 */
export class InlineInputWidget {
  private disposables: vscode.Disposable[] = [];

  /**
   * Show context-aware input near cursor (Cursor UX)
   */
  async showInlineInput(editor: vscode.TextEditor, hasSelection: boolean): Promise<string | undefined> {
    const selection = editor.selection;
    
    // Context-aware placeholder
    let placeholder = '';
    if (hasSelection) {
      const lineCount = selection.end.line - selection.start.line + 1;
      placeholder = lineCount === 1 
        ? 'Edit this line...' 
        : `Edit ${lineCount} lines...`;
    } else {
      placeholder = 'Generate code...';
    }

    const result = await vscode.window.showInputBox({
      prompt: '',
      placeHolder: placeholder,
      ignoreFocusOut: true,
      title: '✨ AI Code Edit',
      validateInput: (value) => {
        // Minimal validation - trust the user
        if (value.trim().length < 3) {
          return undefined; // Don't block, just don't validate
        }
        return undefined;
      }
    });

    return result?.trim();
  }

  dispose() {
    this.disposables.forEach(d => d.dispose());
  }
}
