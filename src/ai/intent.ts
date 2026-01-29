/**
 * Intent detection module
 * Uses rule-based classification to determine user intent
 */

import { Intent, IntentResult } from '../types';

/**
 * Classify user instruction into an intent category
 * Uses rule-based patterns for safety and predictability
 */
export function detectIntent(instruction: string, hasSelection: boolean): IntentResult {
  const lower = instruction.toLowerCase().trim();

  // No selection means we can't do EDIT_SINGLE
  if (!hasSelection) {
    if (isGenerateIntent(lower)) {
      return {
        intent: Intent.GENERATE,
        confidence: 0.8,
        reason: 'No selection and generation keywords detected'
      };
    }
    if (isSearchIntent(lower)) {
      return {
        intent: Intent.SEARCH,
        confidence: 0.8,
        reason: 'No selection and search keywords detected'
      };
    }
    return {
      intent: Intent.UNKNOWN,
      confidence: 0.9,
      reason: 'No code selected'
    };
  }

  // Check for explanation requests
  if (isExplainIntent(lower)) {
    return {
      intent: Intent.EXPLAIN,
      confidence: 0.85,
      reason: 'Explanation keywords detected'
    };
  }

  // Check for search requests
  if (isSearchIntent(lower)) {
    return {
      intent: Intent.SEARCH,
      confidence: 0.85,
      reason: 'Search keywords detected'
    };
  }

  // Check for multi-file edits
  if (isMultiEditIntent(lower)) {
    return {
      intent: Intent.EDIT_MULTI,
      confidence: 0.8,
      reason: 'Multi-file edit keywords detected'
    };
  }

  // Check for clear edit patterns
  if (isSingleEditIntent(lower)) {
    return {
      intent: Intent.EDIT_SINGLE,
      confidence: 0.9,
      reason: 'Single edit keywords detected with selection'
    };
  }

  // If we have selection but unclear intent, default to EDIT_SINGLE
  // This matches Cursor behavior: with selection, assume edit
  if (hasSelection && !isAmbiguous(lower)) {
    return {
      intent: Intent.EDIT_SINGLE,
      confidence: 0.7,
      reason: 'Code selected and no conflicting keywords'
    };
  }

  // Default to unknown for safety
  return {
    intent: Intent.UNKNOWN,
    confidence: 0.9,
    reason: 'Unclear or ambiguous instruction'
  };
}

function isExplainIntent(instruction: string): boolean {
  const explainKeywords = [
    'explain',
    'what does',
    'what is',
    'how does',
    'describe',
    'tell me about',
    'show me how',
    'why does',
    'understand'
  ];
  return explainKeywords.some(keyword => instruction.includes(keyword));
}

function isSearchIntent(instruction: string): boolean {
  const searchKeywords = [
    'where is',
    'find',
    'search for',
    'locate',
    'show me where',
    'which file'
  ];
  return searchKeywords.some(keyword => instruction.includes(keyword));
}

function isMultiEditIntent(instruction: string): boolean {
  const multiEditKeywords = [
    'everywhere',
    'all files',
    'across',
    'project-wide',
    'throughout',
    'in all',
    'replace all'
  ];
  return multiEditKeywords.some(keyword => instruction.includes(keyword));
}

function isSingleEditIntent(instruction: string): boolean {
  const editKeywords = [
    'change',
    'modify',
    'update',
    'refactor',
    'rewrite',
    'fix',
    'convert',
    'replace',
    'add',
    'remove',
    'delete',
    'rename',
    'simplify',
    'improve',
    'optimize',
    'make it',
    'make this'
  ];
  return editKeywords.some(keyword => instruction.includes(keyword));
}

function isGenerateIntent(instruction: string): boolean {
  const generateKeywords = [
    'create',
    'generate',
    'write',
    'build',
    'add new',
    'implement',
    'scaffold'
  ];
  return generateKeywords.some(keyword => instruction.includes(keyword));
}

function isAmbiguous(instruction: string): boolean {
  // Very short or vague instructions
  if (instruction.length < 5) {
    return true;
  }
  
  const ambiguousPatterns = [
    /^(this|that|it|here|there)$/,
    /^(fix|do|make|update|change)$/
  ];
  
  return ambiguousPatterns.some(pattern => pattern.test(instruction));
}
