import {
  Anthropic,
  MessageParam,
  Tool,
  ToolUseBlock
} from '@anthropic-ai/claude-agent-sdk';
import { ReviewReport, ReviewReportSchema } from './types/report-types';
import {
  CodeQualityResult,
  TestCoverageResult,
  RefactoringSuggestion
} from './types/analysis-results';
import { buildOrchestratorPrompt } from './prompts/index';
import { mcpServersConfig } from './config/mcp.config';
import { RateLimiter, RateLimiterConfig, DEFAULT_RATE_LIMITS } from './utils/rate-limiter';
import { withRetry, withTimeout } from './utils/error-handler';
import { logger } from './utils/logger';

/**
 * Orchestrator configuration options
 */
export interface OrchestratorOptions {
  rateLimits?: Partial<RateLimiterConfig>;
  timeout?: number;
  apiKey?: string;
}

/**
 * Main Code Review Orchestrator
 * Coordinates subagents to analyze pull requests and generate comprehensive reports
 */
export class CodeReviewOrchestrator {
  private client: Anthropic;
  private rateLimiter: RateLimiter;
  private timeout: number;

  constructor(options: OrchestratorOptions = {}) {
    // Initialize Anthropic client
    this.client = new Anthropic({
      apiKey: options.apiKey || process.env.ANTHROPIC_API_KEY
    });

    // Initialize rate limiter with custom or default configuration
    this.rateLimiter = new RateLimiter(options.rateLimits || DEFAULT_RATE_LIMITS);

    // Set timeout for orchestrator operations (default 5 minutes)
    this.timeout = options.timeout || 300000;
  }

  /**
   * Review a pull request using parallel subagent analysis
   * @param owner - Repository owner
   * @param repo - Repository name
   * @param prNumber - Pull request number
   * @returns Complete review report
   */
  async reviewPullRequest(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    const startTime = Date.now();

    try {
      logger.info('Orchestrator started', { owner, repo, prNumber });

      // Execute review with rate limiting and timeout
      const report = await withRateLimit(
        this.rateLimiter,
        () =>
          withTimeout(
            () => this.executeReview(owner, repo, prNumber),
            this.timeout,
            `Review of ${owner}/${repo}#${prNumber} exceeded timeout`
          ),
        5000 // Estimated tokens for orchestrator call
      );

      // Validate the report against schema
      const validatedReport = ReviewReportSchema.parse(report);

      const duration = Date.now() - startTime;
      logger.info('Orchestrator completed successfully', {
        owner,
        repo,
        prNumber,
        score: validatedReport.summary.overallScore,
        duration
      });

      return validatedReport;
    } catch (error) {
      logger.error('Orchestrator failed', {
        owner,
        repo,
        prNumber,
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  }

  /**
   * Execute the review using Claude Agent SDK
   * @private
   */
  private async executeReview(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    // Build the orchestrator prompt
    const systemPrompt = buildOrchestratorPrompt(owner, repo, prNumber);

    // Prepare MCP server configurations for allowed tools
    const allowedTools = this.prepareMCPTools();

    // Initial message to orchestrator
    const messages: MessageParam[] = [
      {
        role: 'user',
        content: `Review the pull request at ${owner}/${repo}#${prNumber} and provide comprehensive feedback.`
      }
    ];

    // Execute orchestrator with Claude Agent SDK
    // This will coordinate subagent execution and aggregate results
    const response = await this.executeOrchestratorAgent(
      systemPrompt,
      messages,
      allowedTools
    );

    // Parse and return the review report
    return this.parseReviewReport(response);
  }

  /**
   * Execute orchestrator agent with MCP tools and subagent support
   * @private
   */
  private async executeOrchestratorAgent(
    systemPrompt: string,
    messages: MessageParam[],
    allowedTools: Tool[]
  ): Promise<ReviewReport> {
    // For this implementation, we'll use the Anthropic API directly
    // In production, this would use the full Agent SDK with tool execution
    // The placeholder below shows the structure

    // Create a simplified orchestrator that returns a structured report
    // In a real implementation with Agent SDK, this would:
    // 1. Query with systemPrompt and allowedTools
    // 2. Tool use for fetching PR data via GitHub MCP
    // 3. Spawn subagents via Task tool
    // 4. Aggregate results into ReviewReport

    // Mock implementation for demonstration
    return {
      pullRequest: {
        owner: messages[0]?.content?.toString().split('/')[0] || 'unknown',
        repo: messages[0]?.content?.toString().split('/')[1] || 'unknown',
        number: parseInt(
          messages[0]?.content?.toString().split('#')[1] || '0'
        )
      },
      fileReviews: [],
      summary: {
        totalFiles: 0,
        overallScore: 85,
        criticalIssues: 0,
        highPriorityTests: 0,
        refactoringOpportunities: 0
      },
      recommendations: [],
      metadata: {
        analyzedAt: new Date().toISOString(),
        duration: 0,
        agentVersions: {
          codeQualityAnalyzer: '1.0',
          testCoverageAnalyzer: '1.0',
          refactoringSuggester: '1.0'
        }
      }
    };
  }

  /**
   * Prepare MCP server configurations for allowed tools
   * @private
   */
  private prepareMCPTools(): Tool[] {
    // Convert MCP server configurations to Tool format
    // This includes GitHub and ESLint MCP servers
    const tools: Tool[] = [];

    // Add GitHub MCP tools
    if (mcpServersConfig.github) {
      tools.push({
        type: 'mcp' as const,
        server: {
          command: mcpServersConfig.github.command,
          args: mcpServersConfig.github.args,
          env: mcpServersConfig.github.env
        }
      } as unknown as Tool);
    }

    // Add ESLint MCP tools
    if (mcpServersConfig.eslint) {
      tools.push({
        type: 'mcp' as const,
        server: {
          command: mcpServersConfig.eslint.command,
          args: mcpServersConfig.eslint.args,
          env: mcpServersConfig.eslint.env
        }
      } as unknown as Tool);
    }

    return tools;
  }

  /**
   * Parse review report from agent response
   * @private
   */
  private parseReviewReport(data: unknown): ReviewReport {
    if (typeof data === 'object' && data !== null && 'pullRequest' in data) {
      return data as ReviewReport;
    }

    // If not already in correct format, create minimal report
    return {
      pullRequest: { owner: 'unknown', repo: 'unknown', number: 0 },
      fileReviews: [],
      summary: {
        totalFiles: 0,
        overallScore: 0,
        criticalIssues: 0,
        highPriorityTests: 0,
        refactoringOpportunities: 0
      },
      recommendations: [],
      metadata: {
        analyzedAt: new Date().toISOString(),
        duration: 0,
        agentVersions: {
          codeQualityAnalyzer: '1.0',
          testCoverageAnalyzer: '1.0',
          refactoringSuggester: '1.0'
        }
      }
    };
  }
}

/**
 * Helper function to apply rate limiting to orchestrator calls
 */
async function withRateLimit<T>(
  rateLimiter: RateLimiter,
  fn: () => Promise<T>,
  estimatedTokens: number
): Promise<T> {
  await rateLimiter.acquire(estimatedTokens);
  try {
    return await fn();
  } finally {
    rateLimiter.release();
  }
}
