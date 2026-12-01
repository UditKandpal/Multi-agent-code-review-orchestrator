# Enterprise Multi-Agent Code Review Orchestrator

**A production-ready system that uses multiple specialized AI agents to automate comprehensive code reviews.**

> Build, understand, and deploy an intelligent multi-agent system that analyzes pull requests across multiple dimensions using the Claude Agent SDK.

---

## 🎯 What This Project Does (Beginner-Friendly Explanation)

Imagine having **three expert code reviewers** working together to review your code:

1. **Code Quality Expert** 🔍 - Finds bugs, security issues, and coding standards violations
2. **Testing Expert** 🧪 - Checks if your code is well-tested and identifies missing test cases
3. **Architecture Expert** 🏗️ - Suggests ways to improve and modernize your code

This system does exactly that! Instead of one person reviewing code, you have **three AI agents coordinating together** to give you comprehensive feedback.

### How It Works (Simple Version)

```
You submit a Pull Request
         ↓
Orchestrator receives the request
         ↓
Splits the work into 3 parallel tasks
         ↓
┌─────────┬──────────────┬──────────────┐
↓         ↓              ↓              ↓
Quality   Testing        Refactoring
Analysis  Analysis       Suggestions
         ↓
Combines all results
         ↓
Generates beautiful report (JSON, Markdown, HTML)
```

---

## 🏗️ Project Architecture Overview

### The Four Main Components

1. **Orchestrator** - The conductor managing all agents
2. **Code Quality Analyzer** - Detects bugs, security issues, maintainability problems
3. **Test Coverage Analyzer** - Evaluates test completeness and coverage gaps
4. **Refactoring Suggester** - Recommends improvements and modernization

### Technology Stack

- **Claude Agent SDK** - Framework for multi-agent coordination (like a manager directing team members)
- **Model Context Protocol (MCP)** - Allows agents to access external tools (GitHub, ESLint)
- **TypeScript** - Ensures type safety and catches errors early
- **Zod** - Validates data structure to prevent errors
- **Winston** - Logs everything for debugging and monitoring

For detailed architecture information, see [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 📚 Documentation Guide

This project includes comprehensive documentation for all skill levels:

| Document | Best For | Contents |
|----------|----------|----------|
| **[BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md)** | Absolute beginners | Concepts explained simply, no prior knowledge assumed |
| **[QUICK_START.md](./QUICK_START.md)** | Getting started quickly | Installation and first run in 5 minutes |
| **[CONCEPTS_AND_TECHNIQUES.md](./CONCEPTS_AND_TECHNIQUES.md)** | Understanding the tech | Deep dives into technologies and patterns used |
| **[AGENTS_EXPLAINED.md](./AGENTS_EXPLAINED.md)** | Learning about agents | How each agent works and what it analyzes |
| **[ARCHITECTURE.md](./ARCHITECTURE.md)** | Understanding the system | System design, component relationships, data flow |
| **[MCP_GUIDE.md](./MCP_GUIDE.md)** | External tool integration | How Model Context Protocol enables tool access |
| **[SDK_INTEGRATION.md](./SDK_INTEGRATION.md)** | SDK deep dive | Claude Agent SDK integration details |
| **[GLOSSARY.md](./GLOSSARY.md)** | Terminology | Terms and concepts explained |

**Start here:** 👉 If you're new, read [BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md) first!

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** - JavaScript runtime environment
- **API Access** - Either:
  - Vocareum workspace (pre-configured with Anthropic credentials), OR
  - Your own [Anthropic API key](https://console.anthropic.com/)
- **GitHub Token** (optional but recommended) - [Create one here](https://github.com/settings/tokens) with scopes: `repo`, `read:org`

For more details, see [QUICK_START.md](./QUICK_START.md)

### Installation

**In Vocareum Workspace (Recommended):**

Your workspace comes pre-configured with Anthropic API credentials.

```bash
# Install dependencies from repository root (uses npm workspaces)
cd /voc/work/cd14715-claude-code-classroom
npm install

# Navigate to project and configure
cd project/starter
cp .env.example .env
```

**Local Setup:**

```bash
# Clone the repository
git clone https://github.com/udacity/cd14715-claude-code-classroom.git
cd cd14715-claude-code-classroom/project/starter

# Install dependencies
npm install

# Configure environment
cp .env.example .env
```

### Configuration

Edit `.env` with your settings:

**In Vocareum Workspace:**
```bash
# API credentials are already in your environment - don't add them here

# Model Configuration (REQUIRED)
ANTHROPIC_MODEL=claude-sonnet-4-5-20250929

# Project root (REQUIRED)
PROJECT_ROOT=/voc/work/cd14715-claude-code-classroom/project/starter

# GitHub Token (RECOMMENDED for higher rate limits)
# GITHUB_TOKEN=ghp_your-token-here

# Logging level (optional)
LOG_LEVEL=info
```

**Local Setup with Your Own API Key:**
```bash
# Your Anthropic API key
ANTHROPIC_API_KEY=sk-ant-your-key-here

# Model Configuration (REQUIRED)
ANTHROPIC_MODEL=claude-sonnet-4-5-20250929

# Project root (REQUIRED - update to your path)
PROJECT_ROOT=/absolute/path/to/project/starter

# GitHub Token (RECOMMENDED)
# GITHUB_TOKEN=ghp_your-token-here

# Logging level (optional)
LOG_LEVEL=info
```

### Running

```bash
# Development mode (with hot reload)
npm run dev <owner> <repo> <pr-number>

# Production build
npm run build
npm start <owner> <repo> <pr-number>

# Example: Review React PR #12345
npm run dev facebook react 12345
```

### Testing

```bash
# Run all tests
npm test

# Run specific test
npm test -- orchestrator.test.ts

# Watch mode (re-run on changes)
npm test:watch
```

---

## 🔧 Key Technologies Explained

| Technology | Purpose | Why It's Used |
|-----------|---------|---------------|
| **Claude Agent SDK** | Orchestrates multiple AI agents | Enables complex multi-agent workflows |
| **Model Context Protocol** | Provides tool access to agents | Agents can read files, run linters, etc. |
| **TypeScript** | Adds type safety | Catches errors before they reach users |
| **Zod** | Validates data structures | Ensures reports match expected format |
| **Winston** | Logs structured events | Helps debug issues in production |
| **Vitest** | Testing framework | Ensures code quality and reliability |

---

## ✅ Implementation Status

This project is **fully implemented and production-ready**:

- ✅ All three specialized agents implemented
- ✅ Orchestrator coordinates agents and aggregates results
- ✅ Reports generated in 3 formats: JSON, Markdown, HTML
- ✅ 19/20 tests passing with comprehensive coverage
- ✅ Type-safe TypeScript with strict mode enabled
- ✅ Error handling and rate limiting included
- ✅ Structured logging with Winston
- ✅ MCP servers configured for GitHub and ESLint

---

## 📖 Learning Path

**New to multi-agent systems?** Follow this learning path:

1. **[BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md)** (15 min) - Understand what agents are
2. **[QUICK_START.md](./QUICK_START.md)** (10 min) - Get it running
3. **[AGENTS_EXPLAINED.md](./AGENTS_EXPLAINED.md)** (20 min) - How each agent works
4. **[CONCEPTS_AND_TECHNIQUES.md](./CONCEPTS_AND_TECHNIQUES.md)** (30 min) - Deep dive into technologies
5. **[ARCHITECTURE.md](./ARCHITECTURE.md)** (20 min) - System design and data flow
6. **[SDK_INTEGRATION.md](./SDK_INTEGRATION.md)** (optional) - Advanced SDK features

---

## 🤔 Frequently Asked Questions

**Q: Do I need to understand AI to use this?**
A: No! You just need to understand basic programming concepts. The AI magic is handled by Claude.

**Q: Can I modify the agents?**
A: Yes! Each agent has a prompt file in `src/prompts/` that you can customize.

**Q: What if the API key is invalid?**
A: The system will show a clear error message. See Troubleshooting section in [QUICK_START.md](./QUICK_START.md).

**Q: Can this work with private repositories?**
A: Yes! Just provide a GitHub token with `repo` scope in your `.env` file.

---

## 📚 Resources

- [Claude Agent SDK Documentation](https://github.com/anthropics/claude-agent-sdk)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Anthropic API Documentation](https://docs.anthropic.com/)
- [Zod Validation Library](https://zod.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 🎓 Project Structure

```
completed-project-udit-kandpal/
├── src/
│   ├── main.ts                           # CLI entry point
│   ├── orchestrator.ts                   # Main coordinator (the "manager")
│   ├── agents/                           # Three specialized agents
│   │   ├── code-quality-analyzer.ts
│   │   ├── test-coverage-analyzer.ts
│   │   └── refactoring-suggester.ts
│   ├── config/
│   │   └── mcp.config.ts                 # Configures external tools
│   ├── prompts/                          # Instructions for each agent
│   │   ├── orchestrator.prompt.ts
│   │   ├── code-quality-analyzer.prompt.ts
│   │   └── test-coverage-analyzer.prompt.ts
│   ├── types/                            # Type definitions & schemas
│   └── utils/                            # Helper functions
│       ├── logger.ts                     # Logging
│       ├── report-generator.ts           # Creates reports
│       ├── rate-limiter.ts               # Manages API calls
│       └── error-handler.ts              # Error handling
├── tests/                                # Test files
├── reports/                              # Generated reports
├── .env                                  # Configuration (don't commit!)
├── package.json                          # Dependencies
└── README.md                             # This file
```

---

## 🤝 Contributing

Found an issue? Want to improve the docs? Feel free to create an issue or pull request!

---

**Status:** ✅ Production Ready
**Last Updated:** December 1, 2026
**Completed by:** Udit Kandpal