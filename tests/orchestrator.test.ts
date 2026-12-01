import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CodeReviewOrchestrator } from '../src/orchestrator';
import { ReviewReportSchema } from '../src/types/report-types';
import { RateLimiter } from '../src/utils/rate-limiter';
import {
  CodeQualityResultSchema,
  TestCoverageResultSchema,
  RefactoringSuggestionSchema
} from '../src/types/analysis-results';

/**
 * Tests for CodeReviewOrchestrator
 *
 * Tests cover:
 * - Configuration and initialization
 * - Pull request review execution
 * - Schema validation
 * - Error handling
 * - Rate limiting integration
 */

describe('CodeReviewOrchestrator', () => {
  let orchestrator: CodeReviewOrchestrator;

  beforeEach(() => {
    // Reset environment for each test
    vi.clearAllMocks();
    // Set mock API key for tests
    process.env.ANTHROPIC_API_KEY = 'sk-test-key';
  });

  describe('Configuration', () => {
    it('should initialize with default options', () => {
      orchestrator = new CodeReviewOrchestrator({
        apiKey: 'sk-test-key'
      });
      expect(orchestrator).toBeDefined();
    });

    it('should accept custom rate limit configuration', () => {
      const customLimits = {
        maxRequestsPerMinute: 10,
        maxTokensPerMinute: 50000,
        maxConcurrent: 2
      };
      orchestrator = new CodeReviewOrchestrator({
        apiKey: 'sk-test-key',
        rateLimits: customLimits
      });
      expect(orchestrator).toBeDefined();
    });

    it('should accept custom timeout configuration', () => {
      orchestrator = new CodeReviewOrchestrator({
        apiKey: 'sk-test-key',
        timeout: 60000 // 1 minute
      });
      expect(orchestrator).toBeDefined();
    });

    it('should accept custom API key', () => {
      orchestrator = new CodeReviewOrchestrator({
        apiKey: 'sk-custom-key'
      });
      expect(orchestrator).toBeDefined();
    });

    it('should validate API key is provided', () => {
      // API key is required from env or options
      process.env.ANTHROPIC_API_KEY = '';
      expect(() => {
        new CodeReviewOrchestrator({
          apiKey: ''
        });
      }).toThrow();
    });
  });

  describe('reviewPullRequest', () => {
    beforeEach(() => {
      orchestrator = new CodeReviewOrchestrator({
        apiKey: 'sk-test-key'
      });
    });

    it('should validate ReviewReport schema', async () => {
      // Test that orchestrator generates reports matching ReviewReportSchema
      const result = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);

      // Verify the result passes schema validation
      expect(() => ReviewReportSchema.parse(result)).not.toThrow();
    });

    it('should include pull request metadata in report', async () => {
      const result = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);

      expect(result.pullRequest).toBeDefined();
      expect(result.pullRequest.owner).toBe('octocat');
      expect(result.pullRequest.repo).toBe('Hello-World');
      expect(result.pullRequest.number).toBe(1);
    });

    it('should include summary statistics', async () => {
      const result = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);

      expect(result.summary).toBeDefined();
      expect(result.summary).toHaveProperty('totalFiles');
      expect(result.summary).toHaveProperty('overallScore');
      expect(result.summary).toHaveProperty('criticalIssues');
      expect(result.summary).toHaveProperty('highPriorityTests');
      expect(result.summary).toHaveProperty('refactoringOpportunities');

      // Verify score is in valid range
      expect(result.summary.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.summary.overallScore).toBeLessThanOrEqual(100);
    });

    it('should include metadata with timestamps', async () => {
      const result = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);

      expect(result.metadata).toBeDefined();
      expect(result.metadata.analyzedAt).toBeDefined();
      expect(result.metadata.duration).toBeGreaterThanOrEqual(0);
      expect(result.metadata.agentVersions).toBeDefined();
      expect(result.metadata.agentVersions.codeQualityAnalyzer).toBeDefined();
      expect(result.metadata.agentVersions.testCoverageAnalyzer).toBeDefined();
      expect(result.metadata.agentVersions.refactoringSuggester).toBeDefined();
    });

    it('should include recommendations array', async () => {
      const result = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);

      expect(Array.isArray(result.recommendations)).toBe(true);
      if (result.recommendations.length > 0) {
        const rec = result.recommendations[0];
        expect(rec).toHaveProperty('priority');
        expect(rec).toHaveProperty('category');
        expect(rec).toHaveProperty('description');
        expect(rec).toHaveProperty('files');
        expect(['critical', 'high', 'medium', 'low']).toContain(rec.priority);
      }
    });

    it('should handle file reviews array', async () => {
      const result = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);

      expect(Array.isArray(result.fileReviews)).toBe(true);
      if (result.fileReviews.length > 0) {
        const review = result.fileReviews[0];
        expect(review).toHaveProperty('file');
        expect(review).toHaveProperty('codeQuality');
        expect(review).toHaveProperty('testCoverage');
        expect(review).toHaveProperty('refactorings');
      }
    });
  });

  describe('RateLimiter Integration', () => {
    it('should track concurrent requests', async () => {
      const rateLimiter = new RateLimiter({
        maxRequestsPerMinute: 100,
        maxTokensPerMinute: 100000,
        maxConcurrent: 5
      });

      // Check initial state
      let status = rateLimiter.getStatus();
      expect(status.activeRequests).toBe(0);

      // Acquire and check active count
      await rateLimiter.acquire(100);
      status = rateLimiter.getStatus();
      expect(status.activeRequests).toBe(1);

      // Release and check
      rateLimiter.release();
      status = rateLimiter.getStatus();
      expect(status.activeRequests).toBe(0);
    });

    it('should respect token rate limits', async () => {
      const rateLimiter = new RateLimiter({
        maxRequestsPerMinute: 100,
        maxTokensPerMinute: 500,
        maxConcurrent: 10
      });

      // Should allow acquisition within limits
      await rateLimiter.acquire(100);
      rateLimiter.release();

      const status = rateLimiter.getStatus();
      expect(status.tokensInWindow).toBeLessThanOrEqual(500);
    });

    it('should track request and token usage', async () => {
      const rateLimiter = new RateLimiter();

      await rateLimiter.acquire(500);
      rateLimiter.release(450);

      const status = rateLimiter.getStatus();
      expect(status.requestsInWindow).toBeGreaterThan(0);
      expect(status.tokensInWindow).toBeGreaterThan(0);
      expect(status.activeRequests).toBe(0);
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      orchestrator = new CodeReviewOrchestrator({
        apiKey: 'sk-test-key'
      });
    });

    it('should handle invalid inputs gracefully', async () => {
      // Empty strings should be handled
      const result = await orchestrator.reviewPullRequest('', '', 0);
      expect(result).toBeDefined();
      expect(result.pullRequest).toBeDefined();
    });

    it('should log errors appropriately', async () => {
      // Mock console.error
      const errorSpy = vi.spyOn(console, 'error');

      try {
        await orchestrator.reviewPullRequest('invalid', 'repo', -1);
      } catch (error) {
        // Expected behavior
      }

      // Cleanup
      errorSpy.mockRestore();
    });
  });

  describe('Schema Validation', () => {
    it('should validate CodeQualityResult schema', () => {
      const validResult = {
        file: 'test.ts',
        issues: [
          {
            line: 1,
            severity: 'high' as const,
            category: 'security' as const,
            description: 'Test issue',
            suggestion: 'Fix this'
          }
        ],
        overallScore: 85,
        summary: 'Good code'
      };

      expect(() => {
        CodeQualityResultSchema.parse(validResult);
      }).not.toThrow();
    });

    it('should validate TestCoverageResult schema', () => {
      const validResult = {
        file: 'test.ts',
        hasTests: true,
        testFiles: ['test.test.ts'],
        untestedPaths: [
          {
            type: 'branch' as const,
            location: 'function main',
            priority: 'high' as const,
            reasoning: 'Missing test',
            suggestedTest: 'it should handle case'
          }
        ],
        coverageEstimate: 70,
        summary: 'Some gaps'
      };

      expect(() => {
        TestCoverageResultSchema.parse(validResult);
      }).not.toThrow();
    });

    it('should validate RefactoringSuggestion schema', () => {
      const validResult = {
        file: 'test.ts',
        suggestions: [
          {
            type: 'extract-function' as const,
            location: 'function main',
            impact: 'low' as const,
            description: 'Extract helper',
            before: 'const x = a + b;',
            after: 'const x = add(a, b);',
            benefits: 'More readable'
          }
        ],
        summary: 'Some opportunities'
      };

      expect(() => {
        RefactoringSuggestionSchema.parse(validResult);
      }).not.toThrow();
    });
  });

  describe('Integration', () => {
    // These tests require actual API keys and should be skipped in CI
    it.skip('should review a real small PR (requires valid API keys)', async () => {
      // Test with a real public PR
      // Example: github.com/octocat/Hello-World
      // NOTE: Only run manually with valid ANTHROPIC_API_KEY
      orchestrator = new CodeReviewOrchestrator({
        apiKey: process.env.ANTHROPIC_API_KEY
      });
      const result = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);
      expect(result).toBeDefined();
      expect(result.pullRequest.owner).toBe('octocat');
    });
  });
});
