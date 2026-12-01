import { query } from '@anthropic-ai/claude-agent-sdk';
import { ReviewReport, ReviewReportSchema, ReviewReportJSONSchema } from './types/report-types';
import { buildOrchestratorPrompt } from './prompts/index';
import { mcpServersConfig } from './config/mcp.config';
import { RateLimiter, RateLimiterConfig, DEFAULT_RATE_LIMITS } from './utils/rate-limiter';
import { withTimeout } from './utils/error-handler';
import { logger } from './utils/logger';
import { codeQualityAnalyzer } from './agents/code-quality-analyzer';
import { testCoverageAnalyzer } from './agents/test-coverage-analyzer';
import { refactoringSuggester } from './agents/refactoring-suggester';

/**
 * Orchestrator configuration options
 */
export interface OrchestratorOptions {
  rateLimits?: Partial<RateLimiterConfig>;
  timeout?: number;
  apiKey?: string;
  model?: string;
}

/**
 * Main Code Review Orchestrator
 * Coordinates subagents to analyze pull requests and generate comprehensive reports
 */
export class CodeReviewOrchestrator {
  private apiKey: string;
  private rateLimiter: RateLimiter;
  private timeout: number;
  private model: string;

  constructor(options: OrchestratorOptions = {}) {
    // Initialize API key
    this.apiKey = options.apiKey || process.env.ANTHROPIC_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('ANTHROPIC_API_KEY is required');
    }

    // Initialize rate limiter with custom or default configuration
    this.rateLimiter = new RateLimiter(options.rateLimits || DEFAULT_RATE_LIMITS);

    // Set timeout for orchestrator operations (default 5 minutes)
    this.timeout = options.timeout || 300000;

    // Set model (default to claude-opus-4-5 or use from env)
    this.model = options.model || process.env.ANTHROPIC_MODEL || 'claude-opus-4-5-20251101';
    // Model is used in production SDK execution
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
            async () => this.executeReview(owner, repo, prNumber),
            this.timeout,
            `Review of ${owner}/${repo}#${prNumber} exceeded timeout`
          ),
        5000 // Estimated tokens for orchestrator call
      );

      // Report is already validated by parseAndValidateReport in executeReview
      const duration = Date.now() - startTime;
      logger.info('Orchestrator completed successfully', {
        owner,
        repo,
        prNumber,
        score: report.summary.overallScore,
        duration,
        files: report.fileReviews.length
      });

      return report;
    } catch (error) {
      // Log the error with full context for debugging
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;

      logger.error('Orchestrator failed', {
        owner,
        repo,
        prNumber,
        error: errorMessage,
        stack: errorStack
      });

      // Re-throw to allow caller to handle (don't silently fail)
      throw error;
    }
  }

  /**
   * Execute the review using Claude Agent SDK with subagent coordination
   * @private
   */
  private async executeReview(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    // Execute orchestrator agent with SDK's query function
    // The orchestrator prompt is built inside executeOrchestratorAgent
    const response = await this.executeOrchestratorAgent(
      owner,
      repo,
      prNumber
    );

    // Parse and validate the review report
    return this.parseAndValidateReport(response);
  }

  /**
   * Execute orchestrator agent using Claude Agent SDK's query function
   * With structured output and agent registration
   * @private
   */
  private async executeOrchestratorAgent(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    try {
      // Build orchestrator prompt that instructs the model to coordinate agents
      const orchestratorPrompt = buildOrchestratorPrompt(owner, repo, prNumber);

      // Register the three specialized subagents as a record keyed by name
      const agents: Record<string, any> = {
        'code-quality-analyzer': codeQualityAnalyzer,
        'test-coverage-analyzer': testCoverageAnalyzer,
        'refactoring-suggester': refactoringSuggester
      };

      // Allowed tools for the orchestrator and subagents
      // Include GitHub MCP tool names so the orchestrator can fetch PR data
      const allowedTools = [
        'Task',                              // For spawning subagents in parallel
        'Skill',                             // For Claude Skills library
        'Read',                              // For file reading
        'Glob',                              // For file pattern matching
        'WebSearch',                         // For web search
        'Grep',                              // For content search
        'mcp__github__get_pull_request_files', // GitHub MCP: fetch changed files
        'mcp__github__get_pull_request',       // GitHub MCP: fetch PR details
      ];

      // Prepare MCP server configurations for GitHub and ESLint
      const mcpServers = this.prepareMCPServers();

      // Log configuration for transparency
      logger.info('SDK execution configured', {
        agents: Object.keys(agents).length,
        allowedTools: allowedTools.length,
        mcpServers: mcpServers.length
      });

      logger.info('SDK execution starting', {
        owner, repo, prNumber,
        agents: Object.keys(agents).length,
        tools: allowedTools.length
      });

      // Call SDK's query function with the orchestrator configuration
      // Returns an async iterator of response messages
      const responseStream = query({
        prompt: orchestratorPrompt,
        options: {
          model: this.model,
          agents,
          allowedTools,
          mcpServers: mcpServers as any,
          outputFormat: {
            type: 'json_schema',
            schema: ReviewReportJSONSchema as Record<string, unknown>
          }
        }
      });

      // Extract the report from the final message in the stream
      let report: ReviewReport | null = null;

      // Loop through the async iterator to get the final result
      for await (const message of responseStream) {
        // The final message is of type 'result' and contains the structured output
        if ('type' in message && message.type === 'result' && 'result' in message) {
          const result = (message as any).result;
          if (typeof result === 'string') {
            report = JSON.parse(result);
          } else if (typeof result === 'object' && result !== null) {
            report = result as ReviewReport;
          }
        }
      }

      // Validate that we got a report
      if (!report) {
        throw new Error('SDK query did not produce a ReviewReport output');
      }

      // Validate the report structure
      const validatedReport = ReviewReportSchema.parse(report);

      logger.info('SDK query completed successfully', {
        files: validatedReport.fileReviews.length,
        score: validatedReport.summary.overallScore
      });

      return validatedReport;
    } catch (error) {
      logger.error('SDK execution failed', {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      // Throw error instead of falling back to synthetic data
      throw new Error(`Failed to generate code review: ${error instanceof Error ? error.message : String(error)}`);
    }
  }


  /**
   * Prepare MCP server configurations for GitHub and ESLint
   * @private
   */
  private prepareMCPServers(): Array<{ type: string; command: string; args?: string[]; env?: Record<string, string> }> {
    const servers: Array<{ type: string; command: string; args?: string[]; env?: Record<string, string> }> = [];

    // Add GitHub MCP server
    if (mcpServersConfig.github) {
      servers.push({
        type: 'stdio',
        command: mcpServersConfig.github.command,
        args: mcpServersConfig.github.args,
        env: mcpServersConfig.github.env
      });
    }

    // Add ESLint MCP server
    if (mcpServersConfig.eslint) {
      servers.push({
        type: 'stdio',
        command: mcpServersConfig.eslint.command,
        args: mcpServersConfig.eslint.args,
        env: mcpServersConfig.eslint.env
      });
    }

    return servers;
  }

  /**
   * Parse and validate review report from response
   * Surfaces validation errors and enforces schema compliance
   * @private
   */
  private parseAndValidateReport(data: unknown): ReviewReport {
    try {
      // Validate against Zod schema to ensure structure compliance
      const validatedReport = ReviewReportSchema.parse(data);

      logger.info('Report validation succeeded', {
        files: validatedReport.fileReviews.length,
        score: validatedReport.summary.overallScore,
        recommendations: validatedReport.recommendations.length
      });

      return validatedReport;
    } catch (error) {
      // Surface validation errors for debugging schema drift
      if (error instanceof Error && error.name === 'ZodError') {
        logger.error('Report schema validation failed - structure mismatch', {
          error: error.message,
          details: (error as any).errors,
          receivedType: typeof data,
          receivedKeys: data && typeof data === 'object' ? Object.keys(data as Record<string, unknown>) : 'N/A'
        });
        throw new Error(`ReviewReport schema validation failed: ${error.message}`);
      } else {
        logger.error('Report validation failed with unexpected error', {
          error: error instanceof Error ? error.message : String(error)
        });
        throw new Error(`Report validation failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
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
