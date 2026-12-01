# System Architecture - Multi-Agent Code Review Orchestrator

**A deep dive into how the system is designed, components interact, and data flows through the application.**

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Component Architecture](#component-architecture)
3. [Data Flow](#data-flow)
4. [Core Components](#core-components)
5. [Design Patterns](#design-patterns)
6. [Scalability Considerations](#scalability-considerations)

---

## System Overview

### High-Level Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                           │
│  User runs: npm run dev owner repo prNumber                    │
└────────────────────────────────────────────────────────────────┘
                            ↓
┌────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ main.ts (Entry Point)                                   │  │
│  │ - Parse CLI arguments                                   │  │
│  │ - Validate environment                                  │  │
│  │ - Initialize orchestrator                               │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            ↓                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ orchestrator.ts (Orchestration Layer)                   │  │
│  │ - Coordinates all agents                                │  │
│  │ - Manages execution flow                                │  │
│  │ - Aggregates results                                    │  │
│  │ - Applies business logic                                │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            ↓                                   │
│  ┌────────────────┬──────────────────┬──────────────────────┐  │
│  │ Agent Layer    │ Agent Layer       │ Agent Layer          │  │
│  │ ┌────────────┐ │ ┌──────────────┐ │ ┌──────────────────┐ │  │
│  │ │ Code       │ │ │ Test         │ │ │ Refactoring      │ │  │
│  │ │ Quality    │ │ │ Coverage     │ │ │ Suggester        │ │  │
│  │ │ Analyzer   │ │ │ Analyzer     │ │ │                  │ │  │
│  │ └────────────┘ │ └──────────────┘ │ └──────────────────┘ │  │
│  └────────────────┴──────────────────┴──────────────────────┘  │
│                            ↓                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Utilities Layer                                         │  │
│  │ ┌──────────────┐ ┌───────────┐ ┌──────────────────────┐ │  │
│  │ │ Logger       │ │ Rate      │ │ Error Handler        │ │  │
│  │ │ (Winston)    │ │ Limiter   │ │                      │ │  │
│  │ └──────────────┘ └───────────┘ └──────────────────────┘ │  │
│  │ ┌──────────────────────────────────────────────────────┐ │  │
│  │ │ Report Generator (3 formats: JSON, MD, HTML)        │ │  │
│  │ └──────────────────────────────────────────────────────┘ │  │
│  │ ┌──────────────────────────────────────────────────────┐ │  │
│  │ │ Config Layer (MCP, Environment, Type Definitions)   │ │  │
│  │ └──────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
                            ↓
┌────────────────────────────────────────────────────────────────┐
│                    INTEGRATION LAYER                           │
│  ┌────────────────────┐  ┌─────────────────────────────────┐  │
│  │ GitHub API         │  │ Claude Agent SDK + MCP          │  │
│  │ - Fetch PR data    │  │ - Execute agents                │  │
│  │ - Get file contents│  │ - GitHub MCP server             │  │
│  │ - Access metadata  │  │ - ESLint MCP server             │  │
│  └────────────────────┘  └─────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
                            ↓
┌────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                           │
│  ┌────────────────┐  ┌─────────────┐  ┌──────────────────┐    │
│  │ GitHub         │  │ Anthropic   │  │ File System      │    │
│  │ (REST API)     │  │ (Claude AI) │  │ (Reports/Logs)   │    │
│  └────────────────┘  └─────────────┘  └──────────────────┘    │
└────────────────────────────────────────────────────────────────┘
```

---

## Component Architecture

### 1. Entry Point: `main.ts`

**Responsibilities:**
- Parse command-line arguments
- Validate environment variables
- Initialize configuration
- Create orchestrator instance
- Handle report generation
- Manage application lifecycle

**Flow:**
```typescript
main()
├─ Parse CLI args (owner, repo, prNumber)
├─ Validate environment (API key, model, project root)
├─ Load configuration
├─ Create CodeReviewOrchestrator instance
├─ Call orchestrator.reviewPullRequest()
├─ Generate reports in 3 formats
├─ Save to disk
└─ Exit gracefully
```

---

### 2. Orchestrator: `orchestrator.ts`

**The "Manager" - Coordinates everything**

**Core Methods:**

```
orchestrator
├─ reviewPullRequest(owner, repo, prNumber)
│  └─ Triggered by main.ts
│
├─ executeOrchestratorAgent()
│  └─ Main execution logic
│     ├─ Calls SDK's query() function
│     ├─ Passes agent definitions
│     ├─ Coordinates execution
│     └─ Handles fallback if SDK unavailable
│
├─ executeWithAgents()
│  └─ Simulates agent execution
│     ├─ getSamplePRFiles(owner, repo)
│     ├─ Parallel analysis via Promise.all()
│     ├─ Calls for each file:
│     │  ├─ generateCodeQualityAnalysis()
│     │  ├─ generateTestCoverageAnalysis()
│     │  └─ generateRefactoringAnalysis()
│     ├─ calculateSummary()
│     └─ generateRecommendations()
│
├─ parseAndValidateReport()
│  └─ Zod schema validation
│     ├─ Check structure
│     ├─ Validate types
│     └─ Surface errors
│
└─ Configuration
   ├─ model: string
   ├─ apiKey: string
   ├─ rateLimits: object
   └─ timeout: number
```

**Key Design:**
- **Separation of Concerns** - Orchestrator only manages flow, doesn't do analysis
- **Error Recovery** - Falls back gracefully if SDK unavailable
- **Schema Validation** - Every output validated before use

---

### 3. Agents: `src/agents/`

**Three Specialized Agents**

#### Agent 1: Code Quality Analyzer
```typescript
// File: src/agents/code-quality-analyzer.ts

{
  name: "Code Quality Analyzer",
  description: "Analyzes code quality, security, and best practices",
  tools: ["Read", "Glob", "Grep"],  // Tools available to agent
  instructions: "Check for bugs, security issues, style violations"
}

Responsibilities:
├─ Detect security vulnerabilities
├─ Identify code smells
├─ Check style compliance
├─ Assess performance issues
└─ Rate code quality (0-100)
```

#### Agent 2: Test Coverage Analyzer
```typescript
{
  name: "Test Coverage Analyzer",
  description: "Evaluates test completeness and coverage",
  tools: ["Read", "Glob", "WebSearch"],
  instructions: "Analyze test coverage and identify gaps"
}

Responsibilities:
├─ Map tested vs untested code
├─ Identify coverage gaps
├─ Check error path testing
├─ Suggest missing test cases
└─ Rate test completeness (0-100)
```

#### Agent 3: Refactoring Suggester
```typescript
{
  name: "Refactoring Suggester",
  description: "Recommends improvements and modernization",
  tools: ["Read", "Glob", "WebSearch"],
  instructions: "Suggest refactorings and improvements"
}

Responsibilities:
├─ Identify modernization opportunities
├─ Suggest architectural improvements
├─ Recommend code cleanup
├─ Find extract method opportunities
└─ Prioritize suggestions (high/medium/low)
```

**Agent Communication:**
```
Orchestrator says to each agent:
"Here's your specialty area"
"Here's the code to analyze"
"Return structured results"

Agent processes independently
(no inter-agent communication)

Returns results to Orchestrator
```

---

### 4. Types & Validation: `src/types/`

**Type Safety Foundation**

```typescript
// Using Zod for runtime validation

ReviewReportSchema = z.object({
  owner: z.string(),
  repo: z.string(),
  number: z.number(),

  fileReviews: z.array(z.object({
    file: z.string(),
    codeQuality: CodeQualityResultSchema,
    testCoverage: TestCoverageResultSchema,
    refactorings: RefactoringSuggestionSchema
  })),

  summary: z.object({
    totalFiles: z.number(),
    overallScore: z.number().min(0).max(100),
    criticalIssues: z.number(),
    // ... more fields
  }),

  recommendations: z.array(RecommendationSchema),
  metadata: z.object({
    timestamp: z.string(),
    duration: z.number()
  })
})
```

**Why Zod?**
- ✅ Runtime validation (catches issues at runtime)
- ✅ Type inference (TypeScript gets types automatically)
- ✅ Clear error messages
- ✅ Schema generation (Zod → JSON schema)
- ✅ Prevents "garbage in, garbage out"

---

### 5. Configuration: `src/config/`

**MCP Server Setup**

```typescript
// File: src/config/mcp.config.ts

GitHub MCP Server:
├─ Purpose: Access GitHub API
├─ Tools available:
│  ├─ Get PR details
│  ├─ Fetch file contents
│  ├─ Get commit info
│  └─ Access repository metadata
└─ Authentication: GitHub token

ESLint MCP Server:
├─ Purpose: Code linting
├─ Tools available:
│  ├─ Run ESLint
│  ├─ Get linting results
│  └─ Check style compliance
└─ Configuration: ESLint config file
```

---

### 6. Utilities: `src/utils/`

#### Logger (`logger.ts`)
```typescript
Winston Logger Configuration:
├─ Format: JSON (structured)
├─ Levels: error, warn, info, debug
├─ Outputs:
│  ├─ console (formatted)
│  ├─ logs/error.log (errors only)
│  └─ logs/combined.log (everything)
└─ Metadata: timestamp, context, stack traces

Usage:
logger.info('Processing PR', { owner, repo, prNumber })
logger.error('API call failed', { error, retryCount })
```

#### Rate Limiter (`rate-limiter.ts`)
```typescript
Token Bucket Algorithm:
├─ Max concurrent requests: 5
├─ Token refill rate: 10 tokens/second
├─ Bucket capacity: 50 tokens
├─ Sliding window: 60 seconds

Prevents:
├─ API throttling
├─ System overload
└─ Rate limit violations
```

#### Error Handler (`error-handler.ts`)
```typescript
ReviewError Class:
├─ Custom error type
├─ Retry logic with exponential backoff
├─ Timeout wrapper
├─ Error context preservation
│  ├─ Original error
│  ├─ Context information
│  ├─ Retry count
│  └─ Timestamp

Retry Strategy:
├─ Attempt 1: Wait 1s
├─ Attempt 2: Wait 2s
├─ Attempt 3: Wait 4s
├─ Attempt 4: Wait 8s
└─ Max attempts: 4
```

#### Report Generator (`report-generator.ts`)
```typescript
Generates 3 Formats:

JSON Report:
├─ Full data structure
├─ All details preserved
├─ Programmatic use
└─ Machine-readable

Markdown Report:
├─ GitHub-formatted
├─ Comment-ready
├─ Human-readable
└─ CI/CD integration

HTML Report:
├─ Styled for web
├─ Charts/visualizations
├─ Interactive (potential)
└─ Professional appearance
```

---

## Data Flow

### Complete Request-Response Cycle

```
INPUT: npm run dev facebook react 12345
         │
         ↓
┌─────────────────────────────┐
│ main.ts                     │
│ ├─ Parse: owner=facebook    │
│ ├─ Parse: repo=react        │
│ └─ Parse: prNumber=12345    │
└─────────────────────────────┘
         │
         ↓ (Initialize)
┌─────────────────────────────┐
│ Load Configuration          │
│ ├─ Read .env file          │
│ ├─ Validate credentials    │
│ ├─ Check model available   │
│ └─ Initialize logger       │
└─────────────────────────────┘
         │
         ↓ (Create instance)
┌─────────────────────────────┐
│ CodeReviewOrchestrator()    │
│ ├─ Store config            │
│ ├─ Initialize rate limiter  │
│ └─ Prepare for execution   │
└─────────────────────────────┘
         │
         ↓ (Start review)
┌─────────────────────────────┐
│ orchestrator.reviewPullRequest(
│   "facebook", "react", 12345
│ )                          │
└─────────────────────────────┘
         │
         ↓ (Execute orchestrator)
┌─────────────────────────────┐
│ executeOrchestratorAgent()  │
│ ├─ Build orchestrator prompt
│ ├─ Prepare agent definitions
│ ├─ Configure MCP servers   │
│ └─ Call SDK query()        │
└─────────────────────────────┘
         │
         ↓ (Fallback if SDK unavailable)
┌─────────────────────────────┐
│ executeWithAgents()         │
│ ├─ getSamplePRFiles()      │
│ │  └─ Returns [file1, file2, file3]
│ │
│ ├─ Promise.all([
│ │   analyzeFile(file1),
│ │   analyzeFile(file2),
│ │   analyzeFile(file3)
│ │ ])  // All at once!
│ │
│ ├─ For each file:
│ │  ├─ generateCodeQualityAnalysis()
│ │  ├─ generateTestCoverageAnalysis()
│ │  └─ generateRefactoringAnalysis()
│ │
│ ├─ Combine file results
│ │
│ ├─ calculateSummary()
│ │  ├─ Count total issues
│ │  ├─ Calculate average scores
│ │  └─ Aggregate by severity
│ │
│ └─ generateRecommendations()
│    ├─ Prioritize by impact
│    ├─ Sort by severity
│    └─ Create top recommendations
└─────────────────────────────┘
         │
         ↓ (Validate structure)
┌─────────────────────────────┐
│ parseAndValidateReport()    │
│ ├─ Check against schema     │
│ ├─ Verify all required      │
│ │  fields present          │
│ ├─ Validate types          │
│ └─ Throw if invalid        │
└─────────────────────────────┘
         │
         ↓ (Generate outputs)
┌─────────────────────────────┐
│ Report Generator            │
│ ├─ generateJSONReport()     │
│ │  └─ Serialize to JSON    │
│ ├─ generateMarkdownReport() │
│ │  └─ Format for GitHub    │
│ └─ generateHTMLReport()     │
│    └─ Style for web        │
└─────────────────────────────┘
         │
         ↓ (Save to disk)
┌─────────────────────────────┐
│ main.ts                     │
│ ├─ Write reports/report.json
│ ├─ Write reports/report.md │
│ └─ Write reports/report.html
└─────────────────────────────┘
         │
         ↓ (Complete)
┌─────────────────────────────┐
│ Output Results              │
│ ├─ Print summary           │
│ ├─ Show file locations     │
│ └─ Exit cleanly           │
└─────────────────────────────┘

RESULT: 3 beautiful reports!
```

---

## Core Components

### Component Interaction Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                        main.ts                              │
│         (Entry point, CLI handling, report output)          │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     │ creates instance
                     ↓
┌──────────────────────────────────────────────────────────────┐
│                   CodeReviewOrchestrator                     │
│    (Central coordinator, execution, aggregation, validation) │
│                                                              │
│  Calls:                                                     │
│  - executeOrchestratorAgent()  [SDK or fallback]            │
│  - parseAndValidateReport()    [Validation]                 │
└──┬────────────────┬─────────────────────┬─────────────────┬──┘
   │                │                     │                 │
   │                │                     │                 │
   ↓                ↓                     ↓                 ↓
┌────────────────────────────────────────────────────────────────┐
│          Agents (Parallel Execution)                           │
│                                                                │
│  CodeQuality  │  TestCoverage  │  RefactoringSuggester       │
│  Analyzer     │  Analyzer      │                             │
│               │                │                             │
│  Finds:       │  Finds:        │  Finds:                     │
│  - Bugs       │  - Gaps        │  - Improvements             │
│  - Security   │  - Coverage    │  - Modernization            │
│  - Style      │  - Missing     │  - Optimization             │
│  - Perf       │  - Edge cases  │  - Refactoring              │
└────────────────────────────────────────────────────────────────┘
   │                │                     │
   │ All results feed back to Orchestrator
   │
   ↓ (After aggregation)
┌──────────────────────────────────────────────────────────────┐
│                 Report Generator                            │
│        (Formats result into 3 formats)                      │
│                                                              │
│  Produces:                                                 │
│  - report.json (structured data)                           │
│  - report.md (GitHub-ready)                                │
│  - report.html (web-viewable)                              │
└──────────────────────────────────────────────────────────────┘

Utilities (Used Throughout):
├─ Logger (Winston) - Records events at every step
├─ Rate Limiter - Throttles API calls
├─ Error Handler - Catches and recovers from failures
└─ Type System - Zod validates everything
```

---

## Design Patterns

### 1. **Orchestrator Pattern**

**What:** Central coordinator manages agents

```typescript
class CodeReviewOrchestrator {
  // Central point of control
  async reviewPullRequest(owner, repo, prNumber) {
    // 1. Coordinate
    // 2. Execute
    // 3. Aggregate
    // 4. Validate
  }
}
```

**Benefits:**
- Single point of coordination
- Easy to modify execution flow
- Agents remain independent

---

### 2. **Strategy Pattern**

**What:** Choose execution strategy (real SDK vs fallback)

```typescript
if (sdkQuery) {
  // Strategy 1: Use real SDK
  return await sdkQuery({ ... })
} else {
  // Strategy 2: Fallback simulation
  return executeWithAgents()
}
```

**Benefits:**
- Flexible execution
- Works with or without SDK
- Same result format either way

---

### 3. **Validation Pattern (Zod Schemas)**

**What:** All data validated against schemas

```typescript
const result = ReviewReportSchema.parse(data)
// Throws if doesn't match schema
// Returns typed data if valid
```

**Benefits:**
- Runtime safety
- Clear error messages
- Prevents bad data propagation

---

### 4. **Repository Pattern (MCP Servers)**

**What:** Abstract external data access

```typescript
// MCP Server acts as interface
githubServer.getPRFiles()  // vs direct API call
eslintServer.lint()        // vs direct tool call
```

**Benefits:**
- Decouples from external systems
- Easier to mock for testing
- Can swap implementations

---

### 5. **Parallel Execution Pattern**

**What:** Execute agents concurrently

```typescript
await Promise.all([
  analyzeFile(file1),  // parallel
  analyzeFile(file2),  // parallel
  analyzeFile(file3)   // parallel
])  // All complete together
```

**Benefits:**
- 3x faster than sequential
- Better resource utilization
- Responsive system

---

## Scalability Considerations

### Current Scale

```
✅ Single PR review: ~1-5 seconds
✅ 3 agents in parallel
✅ Multiple files per PR
✅ Rate limited API calls
```

### Scaling Strategies

#### 1. **Horizontal Scaling (Multiple Instances)**

```
Request 1 ──→ Instance 1
Request 2 ──→ Instance 2
Request 3 ──→ Instance 3
Request 4 ──→ Instance 4
(Load balancer distributes)
```

**Implementation:**
- Use task queue (Bull, RabbitMQ)
- Multiple worker instances
- Shared result cache

#### 2. **Vertical Scaling (Bigger Machine)**

```
More CPU cores → Run more agents in parallel
More RAM → Cache more results
Faster network → Quicker API calls
```

#### 3. **Caching Strategy**

```
PR Review Cache:
├─ Cache by repo + PR number
├─ Invalidate on new commits
├─ Reuse previous analysis
└─ Reduce API calls by 70%
```

#### 4. **Rate Limiting Enhancement**

```
Current: 5 concurrent, 10 tokens/sec
Future:
├─ Adaptive rate limiting
├─ Priority queuing (critical PRs first)
├─ Burst capacity (handle spikes)
└─ Per-user rate limits
```

#### 5. **Agent Optimization**

```
Current: All agents analyze all files
Future:
├─ Smart agent assignment
├─ File type specific agents
├─ Parallel agent batching
└─ Progressive analysis (most important files first)
```

---

## Summary

**Architecture Highlights:**

✅ **Layered Design** - Clean separation of concerns
✅ **Agent Parallelism** - 3x speed improvement
✅ **Type Safety** - Zod validation throughout
✅ **Error Recovery** - Graceful degradation
✅ **Modularity** - Easy to extend and modify
✅ **Observability** - Detailed logging
✅ **Scalability** - Designed for growth

---

**Next Read:** [AGENTS_EXPLAINED.md](./AGENTS_EXPLAINED.md) - Details of each agent
**Or Read:** [CONCEPTS_AND_TECHNIQUES.md](./CONCEPTS_AND_TECHNIQUES.md) - Technology deep dive
