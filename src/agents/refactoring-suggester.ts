import { z } from 'zod';
import { RefactoringSuggestionSchema } from '../types/analysis-results';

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

export interface RefactoringSuggesterConfig {
  model?: string;
  tools?: string[];
}

/**
 * Agent definition for Refactoring Suggestions
 * Compatible with Claude Agent SDK
 */
export const refactoringSuggester = {
  id: 'refactoring-suggester',
  name: 'Refactoring Suggester',
  description: 'Identifies refactoring opportunities for modernization, design improvements, and code simplification. Provides before/after examples and impact assessments.',

  model: 'inherit', // Inherits model from orchestrator

  tools: [
    // File reading and analysis
    'read_file',
    'list_files',
    // Research modern patterns and libraries
    'web_search',
    // Claude Skills for language-specific patterns
    'skill'
  ],

  config: {
    focusAreas: [
      'extract-function',
      'rename',
      'modernize',
      'simplify',
      'pattern-improvement'
    ],
    impactConsideration: [
      'low',    // Can refactor without risk
      'medium', // Requires careful testing
      'high'    // High risk or major changes
    ],
    modernizationTargets: [
      'es6-features',
      'async-await',
      'arrow-functions',
      'destructuring',
      'modern-frameworks'
    ]
  }
};

/**
 * Output schema for refactoring suggestions
 * Matches RefactoringSuggestionSchema from types
 */
export const refactoringOutputSchema = RefactoringSuggestionSchema;

export type RefactoringOutput = z.infer<typeof refactoringOutputSchema>;
