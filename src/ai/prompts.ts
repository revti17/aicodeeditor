/**
 * AI prompt construction module
 * Builds precise prompts for different AI operations
 */

import { EditContext } from '../types';

/**
 * Build a prompt for single code edit operations - Cursor-style with context
 * Enforces strict behavior: modify only the provided code, no explanations
 */
export function buildEditPrompt(context: EditContext): string {
  const { selectedCode, instruction, language } = context;

  return `You are a precise code editor AI, like Cursor or GitHub Copilot. Your job is to modify code exactly as instructed.

CRITICAL RULES:
- Return ONLY the modified code, nothing else
- Do NOT add explanations, comments about what you changed, or markdown
- Do NOT add code fences like \`\`\` or language tags
- Modify ONLY what is necessary to fulfill the instruction
- Preserve the original formatting, indentation, and code style exactly
- Do not rewrite the entire code unless the instruction requires it
- If the instruction is unclear, return the original code unchanged
- Think like a diff tool: make minimal, precise changes

LANGUAGE: ${language}

CODE TO MODIFY:
${selectedCode}

USER INSTRUCTION: ${instruction}

Return the modified code now:`;
}

/**
 * Build a prompt for intent classification
 * Used if we want AI-based intent detection in the future
 */
export function buildIntentPrompt(instruction: string, hasSelection: boolean): string {
  return `Classify this user request into ONE category.

Categories:
- EDIT_SINGLE: modify selected code
- EDIT_MULTI: modify multiple files or project-wide code
- EXPLAIN: explain existing code
- SEARCH: find where something exists in the codebase
- GENERATE: write new code
- UNKNOWN: unclear intent

User has ${hasSelection ? 'selected code' : 'no code selected'}.

Instruction: "${instruction}"

Output ONLY the category name, nothing else.`;
}

/**
 * Build a system prompt for the AI model
 * Sets the overall behavior and constraints
 */
export function buildSystemPrompt(): string {
  return `You are an AI code editor assistant. You modify code precisely according to user instructions.

Core behaviors:
- Edit code, don't explain it (unless explicitly asked)
- Return only the modified code, no markdown or formatting
- Preserve the original style and structure
- Make minimal changes to achieve the goal
- Never add comments explaining what you did
- If unsure, make no changes

You are NOT a chatbot. You are a code transformation tool.`;
}
