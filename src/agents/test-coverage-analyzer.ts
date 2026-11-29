import { z } from 'zod';
import { TestCoverageResultSchema } from '../types/analysis-results';

/**
 * Test Coverage Analyzer Subagent
 *
 * This agent specializes in:
 * - Identifying untested code paths and branches
 * - Detecting missing edge case coverage
 * - Analyzing existing test files
 * - Prioritizing test gaps by risk level
 *
 * Uses extended thinking for deep analysis of:
 * - Complex control flow paths
 * - Edge cases and boundary conditions
 * - Integration points requiring testing
 */

export interface TestCoverageAnalyzerConfig {
  model?: string;
  tools?: string[];
  useExtendedThinking?: boolean;
}

/**
 * Agent definition for Test Coverage Analysis
 * Compatible with Claude Agent SDK
 */
export const testCoverageAnalyzer = {
  id: 'test-coverage-analyzer',
  name: 'Test Coverage Analyzer',
  description: 'Identifies untested code paths, missing edge cases, and coverage gaps. Uses extended thinking for deep analysis of complex control flow and edge conditions.',

  model: 'inherit', // Inherits model from orchestrator

  tools: [
    // File reading and test discovery
    'read_file',
    'list_files',
    // For analyzing test frameworks
    'web_search',
    // Claude Skills for framework-specific analysis
    'skill'
  ],

  config: {
    analysisApproach: 'extended-thinking',
    priorityFactors: [
      'execution-frequency',
      'risk-level',
      'complexity',
      'security-impact'
    ],
    testTypes: [
      'unit-tests',
      'integration-tests',
      'edge-case-tests',
      'error-handling-tests'
    ]
  }
};

/**
 * Output schema for test coverage analysis
 * Matches TestCoverageResultSchema from types
 */
export const testCoverageOutputSchema = TestCoverageResultSchema;

export type TestCoverageOutput = z.infer<typeof testCoverageOutputSchema>;
