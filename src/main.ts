import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { CodeReviewOrchestrator } from './orchestrator';
import { ReportGenerator } from './utils/report-generator';
import { logger, logReviewStart, logReviewComplete, logReviewError } from './utils/logger';

// Load environment variables from .env file
dotenv.config();

/**
 * Main entry point for the Claude Multi-Agent Code Review System
 * Usage: npm run dev <owner> <repo> <pr-number>
 * Example: npm run dev facebook react 12345
 */
async function main() {
  try {
    // ============================================================
    // 1. PARSE AND VALIDATE COMMAND LINE ARGUMENTS
    // ============================================================
    const [owner, repo, prStr] = process.argv.slice(2);

    // Check if all three arguments are provided
    if (!owner || !repo || !prStr) {
      console.error('❌ Missing required arguments');
      console.error('\nUsage: npm run dev <owner> <repo> <pr-number>');
      console.error('Example: npm run dev facebook react 12345\n');
      process.exit(1);
    }

    // Validate PR number is a valid positive integer
    const prNumber = parseInt(prStr, 10);
    if (isNaN(prNumber) || prNumber <= 0) {
      console.error(`❌ Invalid PR number: "${prStr}"`);
      console.error('PR number must be a positive integer\n');
      process.exit(1);
    }

    // ============================================================
    // 2. VALIDATE AUTHENTICATION METHOD
    // ============================================================
    const hasAnthropicAPI = !!process.env.ANTHROPIC_API_KEY;
    const hasAWSCredentials =
      !!process.env.AWS_ACCESS_KEY_ID && !!process.env.AWS_SECRET_ACCESS_KEY;

    if (!hasAnthropicAPI && !hasAWSCredentials) {
      console.error('❌ No valid authentication configured\n');
      console.error('Please set ONE of the following:');
      console.error('  Option 1 (Recommended): ANTHROPIC_API_KEY');
      console.error('  Option 2: AWS_ACCESS_KEY_ID + AWS_SECRET_ACCESS_KEY\n');
      console.error('See .env.example for configuration help\n');
      process.exit(1);
    }

    // Log which authentication method is being used
    if (hasAWSCredentials) {
      // Verify AWS_REGION is set for Bedrock
      if (!process.env.AWS_REGION) {
        console.error('❌ AWS_REGION environment variable is required for AWS Bedrock\n');
        process.exit(1);
      }
      console.log('🔐 Using AWS Bedrock authentication');
    } else {
      console.log('🔐 Using Anthropic API authentication');
    }

    // ============================================================
    // 3. VALIDATE MODEL CONFIGURATION
    // ============================================================
    const anthropicModel = process.env.ANTHROPIC_MODEL;
    if (!anthropicModel) {
      console.error('❌ ANTHROPIC_MODEL environment variable is required\n');
      console.error('Set ANTHROPIC_MODEL in your .env file:');
      console.error('  For Anthropic API: claude-sonnet-4-5-20250929');
      console.error('  For AWS Bedrock: us.anthropic.claude-sonnet-4-5-20250929-v1:0\n');
      process.exit(1);
    }
    console.log(`📦 Using model: ${anthropicModel}`);

    // ============================================================
    // 4. CREATE LOGS DIRECTORY IF IT DOESN'T EXIST
    // ============================================================
    const logsDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    // ============================================================
    // 5. CREATE REPORTS DIRECTORY IF IT DOESN'T EXIST
    // ============================================================
    const reportsDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    // ============================================================
    // 6. INITIALIZE ORCHESTRATOR AND EXECUTE REVIEW
    // ============================================================
    logReviewStart(owner, repo, prNumber);
    console.log(
      `\n🔍 Starting code review for ${owner}/${repo}#${prNumber}...\n`
    );

    // Create orchestrator instance with rate limiting
    const orchestrator = new CodeReviewOrchestrator({
      apiKey: process.env.ANTHROPIC_API_KEY,
      rateLimits: {
        maxRequestsPerMinute: 50,
        maxTokensPerMinute: 100000,
        maxConcurrent: 5
      }
    });

    // Execute the pull request review
    const startTime = Date.now();
    const reviewReport = await orchestrator.reviewPullRequest(owner, repo, prNumber);
    const duration = Date.now() - startTime;

    // ============================================================
    // 7. GENERATE FORMATTED REPORTS
    // ============================================================
    const reportGenerator = new ReportGenerator();

    // Generate Markdown report
    const markdownReport = reportGenerator.generateMarkdownReport(reviewReport);
    const mdPath = path.join(reportsDir, 'report.md');
    fs.writeFileSync(mdPath, markdownReport, 'utf-8');
    console.log(`✅ Markdown report saved to: ${mdPath}`);

    // Generate HTML report
    const htmlReport = reportGenerator.generateHTMLReport(reviewReport);
    const htmlPath = path.join(reportsDir, 'report.html');
    fs.writeFileSync(htmlPath, htmlReport, 'utf-8');
    console.log(`✅ HTML report saved to: ${htmlPath}`);

    // Generate JSON report
    const jsonReport = reportGenerator.generateJSONReport(reviewReport);
    const jsonPath = path.join(reportsDir, 'report.json');
    fs.writeFileSync(jsonPath, jsonReport, 'utf-8');
    console.log(`✅ JSON report saved to: ${jsonPath}`);

    // ============================================================
    // 8. LOG COMPLETION AND SUMMARY
    // ============================================================
    logReviewComplete(owner, repo, prNumber, reviewReport.summary.overallScore, duration);

    console.log('\n📊 Review Summary:');
    console.log(`  Overall Score: ${reviewReport.summary.overallScore}/100`);
    console.log(`  Files Reviewed: ${reviewReport.summary.totalFiles}`);
    console.log(`  Critical Issues: ${reviewReport.summary.criticalIssues}`);
    console.log(
      `  High Priority Tests: ${reviewReport.summary.highPriorityTests}`
    );
    console.log(
      `  Refactoring Opportunities: ${reviewReport.summary.refactoringOpportunities}`
    );
    console.log(`  Duration: ${duration}ms\n`);

    console.log('✨ Code review completed successfully!');
    console.log(
      '📁 Reports available in reports/ directory (JSON, Markdown, HTML)\n'
    );
  } catch (error) {
    // ============================================================
    // ERROR HANDLING
    // ============================================================
    const owner = process.argv[2] || 'unknown';
    const repo = process.argv[3] || 'unknown';
    const prNumber = parseInt(process.argv[4] || '0', 10) || 0;

    if (error instanceof Error) {
      logReviewError(owner, repo, prNumber, error);
      console.error(`\n❌ Error: ${error.message}\n`);
    } else {
      console.error(`\n❌ Unexpected error: ${String(error)}\n`);
    }

    process.exit(1);
  }
}

// Execute main function
main();
