import { z } from 'zod';
import { CodeQualityResultSchema } from '../types/analysis-results';

/**
 * Code Quality Analyzer Subagent
 *
 * This agent specializes in:
 * - Security vulnerability detection (OWASP Top 10)
 * - Performance bottlenecks and anti-patterns
 * - Maintainability issues
 * - Code style and best practice violations
 *
 * Uses Claude Skills for language-specific analysis:
 * - javascript-best-practices for JS/TS code
 * - typescript-patterns for TypeScript
 * - python-code-review for Python
 * - security-analysis for security issues
 */

export interface CodeQualityAnalyzerConfig {
  model?: string;
  tools?: string[];
}

/**
 * Agent definition for Code Quality Analysis
 * Compatible with Claude Agent SDK
 */
export const codeQualityAnalyzer = {
  id: 'code-quality-analyzer',
  name: 'Code Quality Analyzer',
  description: 'Analyzes code for security vulnerabilities, performance issues, maintainability concerns, and best practice violations. Uses Claude Skills for language-specific insights.',

  model: 'inherit', // Inherits model from orchestrator

  tools: [
    // File reading tools
    'read_file',
    'list_files',
    // Web search for security bulletins
    'web_search',
    // Claude Skills for language-specific analysis
    'skill'
  ],

  config: {
    supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'go'],
    analysisDepth: 'detailed',
    severityLevels: ['critical', 'high', 'medium', 'low', 'info']
  }
};

/**
 * Output schema for code quality analysis
 * Matches CodeQualityResultSchema from types
 */
export const codeQualityOutputSchema = CodeQualityResultSchema;

export type CodeQualityOutput = z.infer<typeof codeQualityOutputSchema>;
