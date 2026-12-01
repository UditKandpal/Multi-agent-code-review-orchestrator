# Glossary - Terms and Concepts Explained

A quick reference guide for terms used throughout this project.

---

## AI & Agent Terms

### AI Agent
An autonomous software program that:
- Understands instructions
- Independently analyzes problems
- Takes actions to solve them
- Learns from results

**Example:** Code Quality Analyzer reads code and finds bugs without being told specifically what to look for.

### Multi-Agent System
Multiple specialized agents working together on the same goal.

**Example:** 3 agents (Quality, Testing, Refactoring) all analyzing the same code from different angles.

### Orchestrator
Central coordinator that:
- Distributes work to agents
- Manages execution
- Combines results

**Analogy:** Orchestra conductor directing musicians.

### Agent Definition
Configuration that describes an agent:
- Name and description
- Available tools
- Instructions/prompt
- Input/output format

---

## Technical Terms

### SDK (Software Development Kit)
Collection of tools and libraries for building software.

**Example:** Claude Agent SDK provides tools to build multi-agent systems.

### MCP (Model Context Protocol)
Standard protocol for AI models to access external tools.

**Example:** GitHub MCP server lets agents read from GitHub.

### API (Application Programming Interface)
Rules for how programs communicate with each other.

**Example:** GitHub API lets us fetch PR data.

### TypeScript
Programming language that adds type safety to JavaScript.

**Benefits:**
- Catches errors early
- Self-documenting
- IDE autocomplete

**Example:**
```typescript
function add(a: number, b: number): number {
  return a + b;
}
// TypeScript catches: add("5", 10)  ← Error!
```

### Zod
Library for validating data structure at runtime.

**Example:**
```typescript
const userSchema = z.object({
  name: z.string(),
  age: z.number()
});

userSchema.parse({ name: "John", age: 30 });  // ✅ Valid
userSchema.parse({ name: "John", age: "30" }); // ❌ Error!
```

### Schema
Defines the structure and types of data.

**Example:**
```json
{
  "file": "string",
  "score": "number 0-100",
  "issues": "array of strings"
}
```

### JSON (JavaScript Object Notation)
Standard format for data exchange.

**Example:**
```json
{
  "name": "Review Report",
  "score": 85,
  "issues": ["bug1", "bug2"]
}
```

### Markdown (MD)
Simple text format for creating readable documents.

**Example:**
```markdown
# Heading
**Bold text**
- List item
```

### HTML (HyperText Markup Language)
Format for creating web pages.

**Used For:** Pretty reports viewable in browser.

---

## Code Review Terms

### Code Quality
How well code is written in terms of:
- Correctness (does it work?)
- Security (is it safe?)
- Efficiency (is it fast?)
- Readability (is it clear?)
- Maintainability (easy to modify?)

### Code Smell
Indicator that code might have problems.

**Examples:**
- Function too long
- Duplicate code
- Magic numbers
- Unclear naming

### Technical Debt
Cost of "shortcuts" taken in code:
- Temporarily working but needs refactoring
- Accumulates over time
- Becomes expensive to manage

**Analogy:** Financial debt with interest payments

### Best Practice
Established approaches known to produce good results.

**Examples:**
- Use functions to avoid repetition
- Add comments for complex logic
- Write tests for critical code

### Refactoring
Restructuring code without changing behavior.

**Goal:** Better code without new features

**Example:** Renaming variables from `x` to `userData`

### Edge Case
Unusual input or scenario not commonly expected.

**Examples:**
- Empty string when string expected
- Negative number when positive expected
- Very large numbers
- Null/undefined values

---

## Testing Terms

### Test
Code that verifies another code works correctly.

**Example:**
```javascript
// Code to test
function add(a, b) { return a + b; }

// Test
test("1 + 1 = 2", () => {
  expect(add(1, 1)).toBe(2);
});
```

### Test Coverage
Percentage of code that's executed by tests.

**Example:**
- Code: 100 lines
- Tests run: 75 lines
- Coverage: 75%

### Edge Case Testing
Testing unusual inputs and scenarios.

**Example:** Test that function handles empty arrays, null, negative numbers, etc.

### Error Path
What happens when something goes wrong.

**Example:**
- Normal path: User exists → show user data
- Error path: User doesn't exist → show error message

---

## Architecture Terms

### Separation of Concerns
Different parts handle different responsibilities.

**Example:**
- Agents: Analysis
- Orchestrator: Coordination
- Utils: Logging, error handling

**Benefit:** Easier to modify, test, understand

### Parallelization
Running multiple things at the same time.

**Example:** 3 agents analyze different aspects simultaneously instead of sequentially.

**Benefit:** 3x faster!

### Fallback
Plan B when primary approach fails.

**Example:** Use synthetic implementation if SDK unavailable.

**Benefit:** System keeps working even if something fails

### Rate Limiting
Controlling request frequency to prevent overload.

**Example:** Send 1 request per second instead of 1000 at once.

**Benefit:** Prevents API throttling, system crashes

### Validation
Checking data matches expected structure.

**Example:** Ensure report has all required fields before processing.

**Benefit:** Prevents "garbage in, garbage out"

---

## Development Terms

### CLI (Command Line Interface)
Text-based interface for running programs.

**Example:**
```bash
npm run dev facebook react 12345
```

### Environment Variables
Configuration values stored separately from code.

**Example:** `.env` file contains API keys (not in source code)

**Benefits:**
- Secrets not in git repository
- Different config per environment
- Easy to change without code changes

### Logging
Recording events that happen in the program.

**Purpose:**
- Debug issues
- Monitor performance
- Track behavior

**Example:** "Starting code review for facebook/react#12345"

### Error Handling
Anticipating things that can go wrong and planning for them.

**Example:**
```javascript
try {
  const result = riskyOperation();
} catch (error) {
  console.log("Operation failed, trying again...");
  retry();
}
```

### Compilation
Converting source code to executable format.

**Example:** TypeScript → JavaScript

### Type Safety
Language prevents type mismatches at compile time.

**Without Type Safety:**
```javascript
const x = "hello";
const result = x + 10;  // "hello10" or error? Unclear!
```

**With Type Safety (TypeScript):**
```typescript
const x: string = "hello";
const result: number = x + 10;  // ❌ Compile error!
```

---

## Performance Terms

### Latency
Time delay between request and response.

**Example:** "API call took 200ms"

**Goal:** Keep latency low (responsive)

### Throughput
How many requests can be handled per unit time.

**Example:** "Process 10 reviews per second"

**Goal:** Keep throughput high

### N+1 Query Problem
Making one query per item instead of one query for all.

**Bad (N+1):**
```javascript
for (const id of ids) {
  const user = await db.getUser(id);  // 100 queries for 100 items!
}
```

**Good (Batch):**
```javascript
const users = await db.getUsers(ids);  // 1 query for 100 items!
```

### Optimization
Making code faster/more efficient.

**Examples:**
- Use better algorithm
- Cache results
- Parallel processing
- Remove unnecessary work

---

## Security Terms

### SQL Injection
Inserting malicious code into SQL queries.

**Bad:**
```javascript
const query = "SELECT * FROM users WHERE id=" + userId;
// If userId = "1; DROP TABLE users;" → disaster!
```

**Good:**
```javascript
const query = "SELECT * FROM users WHERE id=?";
db.query(query, [userId]);  // Safe!
```

### Authentication
Verifying who you are.

**Example:** "Are you really John Smith?" (password verification)

### Authorization
Verifying what you're allowed to do.

**Example:** "John, you can view user data, but can't delete it"

### Secret
Sensitive information that should be hidden.

**Examples:**
- API keys
- Passwords
- Database credentials

**Never:** Put in code or repository!
**Instead:** Use environment variables

---

## Workflow Terms

### PR (Pull Request)
Proposed changes to code repository.

**Components:**
- Changes: What code changed
- Description: Why changed
- Tests: How tested
- Review: Expert feedback

### Commit
Snapshot of code changes with description.

**Example:**
```
commit a1b2c3d
"Fix: Handle null users in getUserData()"
```

### Branch
Separate line of development.

**Example:**
```
main branch: Stable production code
feature/dark-mode: Work-in-progress feature
```

### Merge
Combining changes from one branch to another.

**Example:** Merge feature branch into main when ready.

---

## Report Terms

### Score
Numerical rating (usually 0-100).

**Interpretation:**
- 90-100: Excellent
- 80-90: Good
- 70-80: Acceptable
- Below 70: Needs work

### Priority
Importance/urgency of an issue.

**Levels:**
- 🔴 Critical: Must fix immediately
- 🟠 High: Fix soon
- 🟡 Medium: Should fix
- 🟢 Low: Nice to fix

### Finding
Issue or opportunity discovered.

**Example:** "SQL injection vulnerability found in getUserData()"

### Recommendation
Suggested improvement or fix.

**Example:** "Use parameterized queries instead of string concatenation"

### Metric
Measured value.

**Examples:**
- Code quality score: 85/100
- Test coverage: 92%
- Number of issues: 3

---

## Quick Reference

| Term | Meaning | Example |
|------|---------|---------|
| SDK | Development toolkit | Claude Agent SDK |
| MCP | External tool protocol | GitHub MCP |
| API | Program interface | GitHub API |
| CLI | Command line | `npm run dev` |
| PR | Code change request | facebook/react#12345 |
| SQL | Database language | SELECT * FROM users |
| JSON | Data format | { "name": "John" } |
| Score | 0-100 rating | Quality: 85/100 |
| Coverage | % of code tested | 92% coverage |
| Priority | Importance level | High, Medium, Low |

---

**Back to Main:** [README.md](./README.md)
**Next:** Any other documentation file you'd like to explore!
