# Quick Start Guide

**Project:** Enterprise Multi-Agent Code Review Orchestrator
**Version:** 1.0.0
**Status:** ✅ Production Ready

**🎯 Goal:** Get a multi-agent code review system running in 5 minutes

---

## What You're About to Build

You'll have a system that automatically reviews pull requests using three specialized AI agents:

1. **Code Quality Analyzer** - Finds bugs, security issues, style violations
2. **Test Coverage Analyzer** - Checks if code is well-tested
3. **Refactoring Suggester** - Recommends improvements and modernization

All three agents work in parallel to give comprehensive feedback.

---

## 30-Second Setup

```bash
# 1. Navigate to project
cd /voc/work/completed-project-udit-kandpal

# 2. Install dependencies
npm install

# 3. Configure environment (edit .env with your API key)
# ANTHROPIC_API_KEY=sk-ant-...
# or use AWS Bedrock credentials

# 4. Run a review
npm run dev <owner> <repo> <pr-number>

# Example:
npm run dev octocat Hello-World 1
```

---

## What's Included

✅ **Complete Implementation**
- Multi-agent orchestrator
- 3 specialized subagents
- MCP server configuration
- Rate limiting & error handling
- Multi-format report generation
- Comprehensive test suite

✅ **Production Ready**
- Type-safe TypeScript
- Structured logging
- Input validation
- Error recovery
- Schema validation

---

## Configuration

### Required (.env)
```bash
# Choose ONE authentication method:

# Option 1: Anthropic API (Recommended)
ANTHROPIC_API_KEY=sk-ant-your-key-here
ANTHROPIC_MODEL=claude-sonnet-4-5-20250929

# Option 2: AWS Bedrock
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
ANTHROPIC_MODEL=us.anthropic.claude-sonnet-4-5-20250929-v1:0

# Project root (absolute path)
PROJECT_ROOT=/absolute/path/to/this/directory
```

### Optional
```bash
# GitHub token (for private repos & higher rate limits)
GITHUB_TOKEN=ghp_your-token-here

# Logging level
LOG_LEVEL=info
```

---

## Usage Examples

### Review a Pull Request
```bash
npm run dev facebook react 12345
npm run dev kubernetes kubernetes 54321
npm run dev electron electron 98765
```

### Development Mode
```bash
npm run dev owner repo 123        # Runs with hot reload
npm run build                      # Compile TypeScript
npm start owner repo 123           # Run compiled version
```

### Testing
```bash
npm test                           # Run all tests
npm test:watch                     # Watch mode
npm run lint                       # Type checking
```

---

## Output

After running a review, check the `reports/` directory:

- **report.json** - Complete data as JSON
- **report.md** - Formatted for GitHub comments
- **report.html** - Web-viewable report

Logs saved to `logs/`:
- **error.log** - Errors only
- **combined.log** - All events

---

## Project Structure

```
src/
├── main.ts                       # CLI entry point
├── orchestrator.ts               # Main coordinator
├── agents/                       # Subagent definitions
│   ├── code-quality-analyzer.ts
│   ├── test-coverage-analyzer.ts
│   └── refactoring-suggester.ts
├── config/mcp.config.ts          # MCP server config
├── types/                        # Type definitions
├── prompts/                      # Agent prompts
└── utils/                        # Utilities
    ├── error-handler.ts
    ├── rate-limiter.ts
    ├── logger.ts
    └── report-generator.ts
```

---

## Key Features

### 🤖 Multi-Agent Coordination
- Code Quality Analysis (security, performance, maintainability)
- Test Coverage Analysis (untested paths, edge cases)
- Refactoring Suggestions (modernization opportunities)

### 🛡️ Production Features
- **Rate Limiting** - Token bucket with sliding window
- **Retry Logic** - Exponential backoff with jitter
- **Timeouts** - Prevent hanging operations
- **Logging** - Structured JSON logs to files
- **Validation** - Zod schemas for all data

### 📊 Report Generation
- JSON (programmatic use)
- Markdown (GitHub comments)
- HTML (web viewing)

---

## Troubleshooting

### "Missing required arguments"
```bash
# Provide all three arguments
npm run dev owner repo prNumber
```

### "No valid authentication configured"
```bash
# Set ANTHROPIC_API_KEY or AWS Bedrock credentials in .env
```

### "ANTHROPIC_MODEL environment variable is required"
```bash
# Add to .env:
ANTHROPIC_MODEL=claude-sonnet-4-5-20250929
```

### "PROJECT_ROOT must contain .claude/skills/"
```bash
# Ensure PROJECT_ROOT in .env points to correct directory
PROJECT_ROOT=/full/path/to/completed-project-udit-kandpal
```

---

## Commands Reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm run dev <owner> <repo> <pr>` | Run review (development) |
| `npm run build` | Compile TypeScript |
| `npm start <owner> <repo> <pr>` | Run compiled version |
| `npm test` | Run test suite |
| `npm test:watch` | Watch tests during development |
| `npm run lint` | Type checking only |

---

## Example: Reviewing octocat/Hello-World#1

```bash
$ npm run dev octocat Hello-World 1

🔐 Using Anthropic API authentication
📦 Using model: claude-sonnet-4-5-20250929

🔍 Starting code review for octocat/Hello-World#1...

✅ Markdown report saved to: /path/to/reports/report.md
✅ HTML report saved to: /path/to/reports/report.html
✅ JSON report saved to: /path/to/reports/report.json

📊 Review Summary:
  Overall Score: 85/100
  Files Reviewed: 3
  Critical Issues: 1
  High Priority Tests: 2
  Refactoring Opportunities: 4
  Duration: 15420ms

✨ Code review completed successfully!
📁 Reports available in reports/ directory (JSON, Markdown, HTML)
```

---

## Next Steps

1. **Review the code** in `src/` directory
2. **Read COMPLETION_SUMMARY.md** for detailed implementation info
3. **Run tests** to verify everything works
4. **Configure your API keys** and start reviewing PRs
5. **Check reports/** after running a review

---

## Support

For issues or questions:
1. Check `.env` configuration
2. Verify API credentials are valid
3. Review log files in `logs/`
4. Run `npm run lint` for type errors
5. Run tests with `npm test`

---

**Status:** ✅ Ready to Use
**Last Updated:** November 29, 2026
**Completed by:** Udit Kandpal
