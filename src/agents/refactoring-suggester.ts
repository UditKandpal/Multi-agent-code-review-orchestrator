import { z } from 'zod';
import { RefactoringSuggestionSchema } from '../types/analysis-results';
import { REFACTORING_SUGGESTER_PROMPT } from '../prompts/index';

/**
 * Refactoring Suggester Subagent
 *
 * This agent specializes in:
 * - Identifying refactoring opportunities
 * - Modernization suggestions (ES6+, modern patterns)
 * - Design pattern improvements
 * - Code simplification
 * - Performance optimization
 *
 * Provides before/after examples and impact assessment for each suggestion
 */

/**
 * Agent definition for Refactoring Suggestions
 * Compatible with Claude Agent SDK using AgentDefinition structure
 */
export const refactoringSuggester = {
  id: 'refactoring-suggester',
  name: 'Refactoring Suggester',
  description: 'Identifies refactoring opportunities for modernization, design improvements, and code simplification. Provides before/after examples and impact assessments.',

  prompt: REFACTORING_SUGGESTER_PROMPT,

  model: 'inherit', // Inherits model from orchestrator

  tools: [
    // File reading and analysis
    'Read',
    'Glob',
    // Research modern patterns and libraries
    'WebSearch',
    // Claude Skills for language-specific patterns
    'Skill'
  ]
};

/**
 * Output schema for refactoring suggestions
 * Matches RefactoringSuggestionSchema from types
 */
export const refactoringOutputSchema = RefactoringSuggestionSchema;

export type RefactoringOutput = z.infer<typeof refactoringOutputSchema>;
