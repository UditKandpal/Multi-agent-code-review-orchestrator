import { z } from 'zod';
import { TestCoverageResultSchema } from '../types/analysis-results';
import { TEST_COVERAGE_ANALYZER_PROMPT } from '../prompts/index';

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

/**
 * Agent definition for Test Coverage Analysis
 * Compatible with Claude Agent SDK using AgentDefinition structure
 */
export const testCoverageAnalyzer = {
  id: 'test-coverage-analyzer',
  name: 'Test Coverage Analyzer',
  description: 'Identifies untested code paths, missing edge cases, and coverage gaps. Uses extended thinking for deep analysis of complex control flow and edge conditions.',

  prompt: TEST_COVERAGE_ANALYZER_PROMPT,

  model: 'inherit', // Inherits model from orchestrator

  tools: [
    // File reading and test discovery
    'Read',
    'Glob',
    // For analyzing test frameworks
    'WebSearch',
    // Claude Skills for framework-specific analysis
    'Skill'
  ]
};

/**
 * Output schema for test coverage analysis
 * Matches TestCoverageResultSchema from types
 */
export const testCoverageOutputSchema = TestCoverageResultSchema;

export type TestCoverageOutput = z.infer<typeof testCoverageOutputSchema>;
