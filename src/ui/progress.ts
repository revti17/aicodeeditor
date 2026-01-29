/**
 * Cursor-like progress and feedback system
 * Calm, confident, never blocks the editor
 */

import * as vscode from 'vscode';

/**
 * Three-tier progress feedback (Cursor UX)
 * Tier 1: Cursor decoration (immediate)
 * Tier 2: Status bar (within 200ms)
 * Tier 3: Ghost text (when streaming)
 */
export class CursorProgress {
  private statusBarItem: vscode.StatusBarItem;
  private startTime: number = 0;
  private tokenCount: number = 0;

  constructor() {
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );
  }

  /**
   * Phase 1: Thinking (0-1s)
   */
  showThinking() {
    this.startTime = Date.now();
    this.tokenCount = 0;
    this.statusBarItem.text = '$(sync~spin) Thinking...';
    this.statusBarItem.show();
  }

  /**
   * Phase 2: Editing (updates based on time elapsed)
   */
  showEditing() {
    const elapsed = Date.now() - this.startTime;
    if (elapsed < 1000) {
      this.statusBarItem.text = '$(sync~spin) Thinking...';
    } else if (elapsed < 3000) {
      this.statusBarItem.text = '$(sync~spin) Editing...';
    } else if (elapsed < 10000) {
      this.statusBarItem.text = '$(sync~spin) Still working...';
    } else {
      this.statusBarItem.text = '$(sync~spin) Taking longer than usual...';
    }
  }

  /**
   * Update token count during streaming
   */
  updateTokens(count: number) {
    this.tokenCount = count;
    this.statusBarItem.text = `$(edit) ${count} characters`;
  }

  /**
   * Phase 3: Ready for acceptance
   */
  showReady() {
    this.statusBarItem.text = 'Press Tab to accept';
    setTimeout(() => this.hide(), 5000);
  }

  /**
   * Success state (calm)
   */
  showSuccess(message: string) {
    this.statusBarItem.text = `$(check) ${message}`;
    setTimeout(() => this.hide(), 2000);
  }

  /**
   * Error state (calm, not alarming)
   */
  showError(message: string) {
    this.statusBarItem.text = `$(warning) ${message}`;
    setTimeout(() => this.hide(), 5000);
  }

  /**
   * Cancelled state
   */
  showCancelled() {
    this.statusBarItem.text = '$(x) Cancelled';
    setTimeout(() => this.hide(), 2000);
  }

  hide() {
    this.statusBarItem.hide();
  }

  dispose() {
    this.statusBarItem.dispose();
  }
}
