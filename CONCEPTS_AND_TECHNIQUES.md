# Concepts and Techniques - Deep Dive into Technologies

**Understanding the technologies, patterns, and techniques used to build this multi-agent system.**

---

## Table of Contents

1. [Claude AI & LLMs](#claude-ai--large-language-models)
2. [Multi-Agent Coordination](#multi-agent-coordination-pattern)
3. [Prompting Techniques](#prompting-techniques)
4. [TypeScript Type System](#typescript-type-system)
5. [Zod Validation](#zod-validation-and-schemas)
6. [Parallel Execution](#parallel-execution)
7. [Error Handling Patterns](#error-handling-patterns)
8. [Rate Limiting](#rate-limiting-algorithms)

---

## Claude AI & Large Language Models

### What is an LLM?

**Large Language Model (LLM)** = AI trained on massive amounts of text to:
- Understand human language
- Generate responses
- Complete tasks
- Reason through problems

**How it works (Simplified):**
```
Input: "What's wrong with this code?"
  ↓
(Neural networks process the text)
  ↓
Output: "This variable is unused on line 5"
```

### How Claude Works

**Claude** is an LLM made by Anthropic optimized for:
- Following instructions precisely
- Complex reasoning
- Code understanding
- Safety and accuracy

**Three Components:**

1. **System Prompt**
   - Defines Claude's role and behavior
   - Sets boundaries and guidelines
   - Example: "You are a code quality expert"

2. **User Message**
   - The actual request
   - Example: "Review this code for bugs"

3. **Context**
   - Code or data to analyze
   - Provides necessary information

**Example Flow:**
```
System: "You are a security expert"
User: "Review this code for vulnerabilities"
Code: [actual code to review]
       ↓
Claude analyzes and responds:
"I found 2 security issues..."
```

### Why Use Claude for Code Review?

| Capability | Benefit |
|-----------|---------|
| Understands code | Finds real issues, not just patterns |
| Reasons through logic | Understands program flow |
| Communicates clearly | Explains findings well |
| Handles complexity | Works with large codebases |
| Fast analysis | Milliseconds vs hours |

---

## Multi-Agent Coordination Pattern

### Problem We're Solving

**Single Expert (Too Limited):**
```
One person reviews code
├─ Good at finding bugs
├─ OK at tests
├─ Weak at architecture
└─ Result: Incomplete review
```

**Multiple Experts (Better):**
```
Three experts, each specialized
├─ Quality Expert finds bugs ✅
├─ Test Expert checks coverage ✅
├─ Architecture Expert suggests improvements ✅
└─ Result: Comprehensive review
```

### Why Parallelization?

**Sequential (Slow):**
```
Expert 1 (5s) ──► Expert 2 (5s) ──► Expert 3 (5s)
         Total: 15 seconds
```

**Parallel (Fast):**
```
Expert 1 (5s)
Expert 2 (5s)  ──► All at once!
Expert 3 (5s)
         Total: 5 seconds (3x faster!)
```

### Orchestration Strategy

```
Orchestrator (Manager):
├─ Define tasks clearly
│  ├─ Agent 1: Analyze quality
│  ├─ Agent 2: Check tests
│  └─ Agent 3: Suggest improvements
│
├─ Distribute work
│  └─ Launch all agents (don't wait for each)
│
├─ Collect results
│  └─ Wait for all to complete
│
└─ Aggregate findings
   └─ Combine into one comprehensive report
```

### Key Pattern: Task Specification

Each agent needs clear specification:

```typescript
agent {
  name: "Code Quality Analyzer",
  description: "Finds bugs, security issues, style violations",
  tools: ["Read", "Glob", "Grep"],
  instructions: `
    1. Read the provided code
    2. Check for security vulnerabilities
    3. Identify code smells
    4. Rate quality 0-100
    5. Return JSON report
  `
}
```

---

## Prompting Techniques

### What is a Prompt?

**Prompt** = Instructions + Context → AI Response

**Analogy:** Like writing a detailed job description for an employee.

### Effective Prompting Principles

#### 1. **Be Specific**

❌ Bad Prompt:
```
Review this code
```

✅ Good Prompt:
```
You are a security expert. Review this JavaScript code for:
1. SQL injection vulnerabilities
2. XSS attacks
3. Authentication bypasses
Rate severity (Critical/High/Medium/Low)
Return JSON with findings
```

#### 2. **Give Context**

❌ Bad:
```
Analyze this code
```

✅ Good:
```
This code handles user authentication in a Node.js Express app.
The database is PostgreSQL. Users expect 99.9% uptime.
Analyze for:
- Security issues
- Performance problems
- Maintainability concerns
```

#### 3. **Specify Output Format**

❌ Bad:
```
Check the code
```

✅ Good:
```
Return your analysis in this JSON structure:
{
  "issues": [
    { "type": "security", "severity": "critical", "line": 42, "fix": "..." }
  ],
  "score": 85,
  "summary": "..."
}
```

#### 4. **Example-Driven**

Good prompt includes examples:

```
If you find a problem like this:

BEFORE: const query = "SELECT * WHERE id=" + userId;
AFTER:  const query = "SELECT * WHERE id=?"; db.query(query, [userId]);

Provide similar before/after in your recommendations
```

#### 5. **Role-Playing**

Frame Claude as an expert:

```
You are a Principal Engineer with 10 years of experience
in building scalable systems. You are thorough, pragmatic,
and care deeply about code quality and team productivity.

Review this architecture...
```

**Why it Works:** Claude produces higher quality when given a role

### Chain-of-Thought Prompting

**Technique:** Ask Claude to show its reasoning

```
❌ Direct: "Is this code secure?"

✅ Better:
"Let's think step by step about security:
1. What are potential vulnerabilities?
2. How could this code be exploited?
3. What safeguards exist?
4. What's missing?

Then give your verdict"
```

**Why it Works:** Shows reasoning = more reliable results

---

## TypeScript Type System

### Why Types Matter

**Without Types (JavaScript):**
```javascript
function add(a, b) {
  return a + b;
}

add(5, 10);        // ✅ OK: returns 15
add("5", 10);      // 😕 OK?: returns "510"
add({}, []);       // 😕 OK?: returns "[object Object]"
```

**Problem:** No way to prevent wrong usage!

**With Types (TypeScript):**
```typescript
function add(a: number, b: number): number {
  return a + b;
}

add(5, 10);        // ✅ OK: returns 15
add("5", 10);      // ❌ ERROR at compile time!
add({}, []);       // ❌ ERROR at compile time!
```

**Benefit:** Catch mistakes before they reach users!

### Type Definitions in Our Project

**Agent Definition Type:**
```typescript
interface AgentDefinition {
  name: string;              // Agent's name
  description: string;       // What it does
  tools: string[];          // Tools available
  instructions: string;     // Detailed instructions
}
```

**Result Type:**
```typescript
interface CodeQualityResult {
  issues: Issue[];          // List of issues
  score: number;            // 0-100 score
  recommendations: string[];
}

interface Issue {
  type: 'security' | 'performance' | 'style';
  severity: 'critical' | 'high' | 'medium' | 'low';
  line?: number;
  description: string;
  fix?: string;
}
```

**Benefits:**
- IDE autocomplete
- Compile-time checking
- Self-documenting code
- Easier refactoring

### Generic Types

**Using generics to handle multiple types:**

```typescript
// Without generics: Lots of repetition
function getQualityReport(id: string): CodeQualityResult { ... }
function getTestReport(id: string): TestResult { ... }
function getRefactorReport(id: string): RefactorResult { ... }

// With generics: One function for all
function getReport<T>(id: string, type: Type): T { ... }
```

---

## Zod Validation and Schemas

### Why Runtime Validation?

**TypeScript only checks at compile time:**
```typescript
function processReport(report: ReviewReport) { ... }

// TypeScript catches this:
processReport("not a report");  // ❌ Compile error

// But TypeScript CAN'T catch this:
const data = JSON.parse(userInput);  // Could be anything!
processReport(data);  // Runtime error if data is wrong
```

**Zod validates at runtime:**
```typescript
const schema = ReviewReportSchema;

// Validates data
const report = schema.parse(data);  // ✅ Safe now!

// Or safely
const result = schema.safeParse(data);
if (result.success) {
  processReport(result.data);
} else {
  console.error(result.error);
}
```

### Schema Definition

```typescript
// Define what data should look like
const FileReviewSchema = z.object({
  file: z.string(),           // Must be string
  score: z.number().min(0).max(100),  // Must be 0-100
  issues: z.array(            // Must be array
    z.object({
      type: z.enum(['bug', 'style', 'security']),  // One of these
      severity: z.enum(['low', 'medium', 'high', 'critical']),
      description: z.string()
    })
  )
});

// Valid data
const valid = {
  file: "app.ts",
  score: 85,
  issues: [
    { type: 'bug', severity: 'high', description: '...' }
  ]
};
schema.parse(valid);  // ✅ Success

// Invalid data
const invalid = {
  file: "app.ts",
  score: 150,  // ❌ Over 100!
  issues: []
};
schema.parse(invalid);  // ❌ Throws clear error
```

### Error Messages

Zod provides clear feedback:

```
ZodError: [
  {
    code: "too_big",
    maximum: 100,
    type: "number",
    path: ["score"],
    message: "Number must be less than or equal to 100"
  }
]
```

**Better than:** "Invalid data"

---

## Parallel Execution

### Promise.all() Pattern

**Sequential (Slow):**
```typescript
const result1 = await analyzeQuality(code);  // Wait 2s
const result2 = await analyzeTests(code);    // Wait 2s
const result3 = await suggestRefactors(code); // Wait 2s
// Total: 6 seconds
```

**Parallel (Fast):**
```typescript
const [result1, result2, result3] = await Promise.all([
  analyzeQuality(code),    // Start
  analyzeTests(code),      // Start
  suggestRefactors(code)   // Start
]);
// All run simultaneously → 2 seconds total
```

**How it works:**
```
Time:  0  1  2  3  4  5  6
Seq:   Task1  Task2  Task3  Total: 6s
Par:   Task1 ─┐
       Task2 ─├─ Total: 2s
       Task3 ─┘
```

### Error Handling with Promise.all()

```typescript
try {
  const results = await Promise.all([
    agent1.analyze(),
    agent2.analyze(),
    agent3.analyze()
  ]);
  // If ANY fails, entire thing fails
} catch (error) {
  // Handle failure from any agent
  logger.error("Analysis failed:", error);
}
```

**Alternative (Don't fail if one fails):**
```typescript
const results = await Promise.allSettled([
  agent1.analyze(),
  agent2.analyze(),
  agent3.analyze()
]);

// results = [
//   { status: 'fulfilled', value: data1 },
//   { status: 'rejected', reason: error2 },
//   { status: 'fulfilled', value: data3 }
// ]

for (const result of results) {
  if (result.status === 'fulfilled') {
    processData(result.value);
  } else {
    logger.warn("Agent failed:", result.reason);
  }
}
```

---

## Error Handling Patterns

### Try-Catch Pattern

Basic error handling:

```typescript
try {
  const result = await riskyOperation();
  return result;
} catch (error) {
  logger.error("Operation failed", error);
  throw error;  // Re-throw or handle
}
```

### Retry with Exponential Backoff

Automatically retry with increasing delays:

```typescript
async function retryWithBackoff(
  operation: () => Promise<T>,
  maxAttempts: number = 3
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxAttempts) throw error;

      // Wait: 1s, 2s, 4s, 8s, etc.
      const delay = Math.pow(2, attempt - 1) * 1000;
      await new Promise(r => setTimeout(r, delay));

      logger.warn(`Attempt ${attempt} failed, retrying in ${delay}ms`);
    }
  }
}

// Usage:
await retryWithBackoff(() => fetchData(), 3);
```

### Fallback Strategy

Provide backup plan if primary fails:

```typescript
async function executeAnalysis() {
  try {
    // Try SDK first (real agents)
    return await sdkQuery(config);
  } catch (sdkError) {
    logger.warn("SDK failed, using fallback", sdkError);
    // Fallback to synthetic implementation
    return synthethicAnalysis();
  }
}
```

---

## Rate Limiting Algorithms

### Token Bucket Algorithm

**Concept:** Bucket of tokens, refilled over time

```
Bucket Capacity: 50 tokens
Refill Rate: 10 tokens/second
Request Cost: 1 token

Time:  0s   1s    2s    3s    4s    5s
Tokens: 50  50   50   50   50   50
         │   │    │    │    │    │
Request 1│   │    │    │    │    │ (costs 1 token)
Request 2│   │    │    │    │    │ (costs 1 token)
...
Request 50│   │    │    │    │    │ (bucket empty!)

After 1s: Bucket refilled with 10 tokens
  Can make requests again after short wait
```

**How it prevents overload:**

```
❌ No rate limit:
   100 requests at once → API overload → System crashes

✅ With token bucket:
   100 requests arrive → Only 50 allowed
   Others queue up → Served at ~10/second rate
   Smooth, steady flow → No crashes
```

### Sliding Window

**Concept:** Only allow N requests in last T seconds

```
Window Size: 60 seconds
Max Requests: 60

[--------60 seconds--------]
Req  Req    Req  Req  Req
 |    |      |    |    |
 OK   OK     OK   OK   Block (would exceed limit)
       |
       Tracks time of each request
```

### Implementation

```typescript
class RateLimiter {
  private tokens: number;
  private maxTokens: number;
  private refillRate: number;  // tokens per second
  private lastRefill: number;

  async acquireToken(): Promise<void> {
    // Refill tokens based on time elapsed
    const now = Date.now();
    const timeElapsed = (now - this.lastRefill) / 1000;
    this.tokens += timeElapsed * this.refillRate;
    this.tokens = Math.min(this.tokens, this.maxTokens);
    this.lastRefill = now;

    // Wait if no tokens available
    while (this.tokens < 1) {
      await this.sleep(100);
    }

    this.tokens -= 1;
  }
}
```

---

## Putting It All Together

### Full Request Flow with All Concepts

```
INPUT: npm run dev owner repo prNumber
  │
  ├─ TypeScript validates types
  ├─ Environment variables loaded
  ├─ API credentials checked
  │
  ↓
ORCHESTRATOR INITIALIZED
  │
  ├─ Rate limiter created
  ├─ Logger configured
  ├─ Schema validators ready
  │
  ↓
AGENTS DEFINED (Multi-Agent Pattern)
  │
  ├─ Agent 1 spec defined
  ├─ Agent 2 spec defined
  ├─ Agent 3 spec defined
  │
  ↓
PROMPT GENERATION (Prompting Techniques)
  │
  ├─ System prompt: "You are orchestrator"
  ├─ User prompt: "Review PR..."
  ├─ Context: Code to review
  │
  ↓
CLAUDE PROCESSES (Claude AI & LLMs)
  │
  ├─ Understands instructions
  ├─ Coordinates agents
  ├─ Generates analysis
  │
  ↓
AGENTS EXECUTE IN PARALLEL (Parallel Execution)
  │
  ├─ Promise.all() launches all agents
  ├─ All analyze simultaneously
  ├─ Each respects rate limits
  │
  ↓
RESULTS COLLECTED
  │
  ├─ Agent 1 results
  ├─ Agent 2 results
  ├─ Agent 3 results
  │
  ↓
VALIDATION (Zod Schemas & Type System)
  │
  ├─ Zod validates structure
  ├─ TypeScript enforces types
  ├─ Error messages if invalid
  │
  ↓
ERROR HANDLING
  │
  ├─ Retry if transient failure
  ├─ Fallback if SDK unavailable
  ├─ Log all issues
  │
  ↓
AGGREGATION
  │
  ├─ Combine agent findings
  ├─ Sort by priority
  ├─ Calculate summary
  │
  ↓
REPORT GENERATION
  │
  ├─ JSON format
  ├─ Markdown format
  ├─ HTML format
  │
  ↓
OUTPUT: Beautiful reports saved!
```

---

## Summary

**Key Techniques Used:**

| Technique | Purpose | Benefit |
|-----------|---------|---------|
| Multi-Agent Coordination | Distributed expertise | Comprehensive analysis |
| Parallelization | Concurrent execution | 3x speed improvement |
| TypeScript Types | Compile-time safety | Fewer runtime errors |
| Zod Schemas | Runtime validation | Data quality guaranteed |
| Prompting Techniques | Clear instructions | Better LLM output |
| Error Handling | Graceful degradation | System reliability |
| Rate Limiting | Controlled API usage | Prevents throttling |

---

**Next Read:** [QUICK_START.md](./QUICK_START.md) - Get it running
**Or Read:** [ARCHITECTURE.md](./ARCHITECTURE.md) - System design details
