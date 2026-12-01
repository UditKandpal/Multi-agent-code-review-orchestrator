import { z } from 'zod';
import { CodeQualityResultSchema } from '../types/analysis-results';
import { CODE_QUALITY_ANALYZER_PROMPT } from '../prompts/index';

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

/**
 * Agent definition for Code Quality Analysis
 * Compatible with Claude Agent SDK using AgentDefinition structure
 */
export const codeQualityAnalyzer = {
  id: 'code-quality-analyzer',
  name: 'Code Quality Analyzer',
  description: 'Analyzes code for security vulnerabilities, performance issues, maintainability concerns, and best practice violations. Uses Claude Skills for language-specific insights.',

  prompt: CODE_QUALITY_ANALYZER_PROMPT,

  model: 'inherit', // Inherits model from orchestrator

  tools: [
    // File reading tools - use SDK tool names
    'Read',
    'Glob',
    // Search for security bulletins and reference materials
    'WebSearch',
    // Claude Skills for language-specific analysis
    'Skill'
  ]
};

/**
 * Output schema for code quality analysis
 * Matches CodeQualityResultSchema from types
 */
export const codeQualityOutputSchema = CodeQualityResultSchema;

export type CodeQualityOutput = z.infer<typeof codeQualityOutputSchema>;
