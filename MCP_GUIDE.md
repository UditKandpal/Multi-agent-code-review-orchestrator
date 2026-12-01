# Model Context Protocol (MCP) Guide

**Understanding how agents access external tools and data through MCP servers.**

---

## What is MCP?

**Model Context Protocol** = Standard way for AI to access external tools

### Problem It Solves

**Without MCP:**
```
Claude: "I need to read a file"
        (But can't! No file access)
System: "Sorry, I don't have tools for that"
```

**With MCP:**
```
Claude: "I need to read a file"
        (Calls MCP server)
MCP Server: "Sure! Here's what's in app.ts"
Claude: "Thanks! I can analyze it now"
```

### How It Works (Simple)

```
Claude AI
    │
    │ "Get PR details"
    │
    ↓
MCP Server (GitHub)
    │
    ├─ Authenticates with GitHub
    ├─ Calls GitHub API
    ├─ Formats response
    │
    ↓
"Here's the PR data..."
    │
    ↓
Claude AI gets data and continues analysis
```

---

## MCP Servers in This Project

### Server 1: GitHub MCP

**Purpose:** Access GitHub data

**What It Provides:**
- Fetch PR information
- Read file contents
- Get commit history
- Access repository metadata
- Get branch information

**Example Usage:**
```
Claude requests: "Get PR #12345 details"
                     ↓
GitHub MCP Server executes:
  POST /repos/owner/repo/pulls/12345
                     ↓
Returns:
  {
    "id": 12345,
    "title": "Add feature X",
    "description": "...",
    "files_changed": 3,
    "additions": 150,
    "deletions": 50
  }
                     ↓
Claude analyzes and reports
```

**Configuration:**
```typescript
// File: src/config/mcp.config.ts

const githubServer = {
  name: "GitHub MCP",
  uri: "stdio",  // Communication method

  tools: [
    "get_pr_info",
    "get_file_contents",
    "search_code",
    "get_commits"
  ],

  auth: {
    type: "token",
    token: process.env.GITHUB_TOKEN
  }
};
```

**Tool Examples:**

| Tool | Input | Output |
|------|-------|--------|
| `get_pr_info` | owner, repo, pr#  | PR title, description, files |
| `get_file_contents` | owner, repo, file | File content, line count |
| `search_code` | repo, query | Matching code snippets |
| `get_commits` | owner, repo | Recent commits with messages |

### Server 2: ESLint MCP

**Purpose:** Run linting checks

**What It Provides:**
- Check code style
- Identify JavaScript errors
- Detect anti-patterns
- Validate syntax

**Example Usage:**
```
Claude requests: "Lint this JavaScript file"
                     ↓
ESLint MCP Server executes:
  npx eslint app.js
                     ↓
Returns:
  {
    "errors": [
      {
        "line": 42,
        "column": 5,
        "rule": "no-unused-vars",
        "message": "Variable 'temp' is assigned but never used"
      }
    ]
  }
                     ↓
Claude reports linting issues
```

**Configuration:**
```typescript
const eslintServer = {
  name: "ESLint MCP",
  uri: "stdio",

  tools: [
    "lint_file",
    "lint_directory",
    "get_config"
  ],

  config: {
    eslintPath: "node_modules/.bin/eslint",
    configFile: ".eslintrc.json"
  }
};
```

---

## How Agents Use MCP

### Agent Request Flow

```
┌────────────────────────────────────┐
│ Code Quality Analyzer Agent        │
│ "I need to analyze code quality"  │
└──────────────┬─────────────────────┘
               │
         Needs data!
               │
               ↓
┌────────────────────────────────────┐
│ MCP Server Coordinator             │
│ Decides which server to use        │
└──────────────┬─────────────────────┘
               │
      ┌────────┴────────┐
      │                 │
      ↓                 ↓
┌──────────────┐  ┌──────────────┐
│GitHub MCP    │  │ESLint MCP    │
├──────────────┤  ├──────────────┤
│Get file      │  │Lint file     │
│Read content  │  │Check syntax  │
│Get history   │  │Find errors   │
└──────────────┘  └──────────────┘
      │                 │
      └────────┬────────┘
               │
        ┌──────v──────┐
        │Agent gets   │
        │all data     │
        └──────┬──────┘
               │
        Analysis complete!
```

### Example: Analyzing a File

**What the agent does:**

```
Step 1: Request file content via GitHub MCP
  "Get me src/utils/logger.ts from facebook/react"
  ↓
  GitHub MCP fetches file
  ↓
  Agent receives: [file content]

Step 2: Request linting via ESLint MCP
  "Lint this code"
  ↓
  ESLint MCP runs linter
  ↓
  Agent receives: [linting issues]

Step 3: Analyze
  - Looks at file content
  - Checks linting issues
  - Identifies problems
  ↓
  Agent generates: Quality report
```

---

## MCP Under the Hood

### Protocol Details

**Message Flow:**

```
Claude (Client)
    │
    │ Sends request in JSON format
    │ "tool_use": {
    │   "tool_name": "get_file_contents",
    │   "params": {
    │     "repo": "facebook/react",
    │     "path": "src/utils/logger.ts"
    │   }
    │ }
    │
    ↓
MCP Server
    │
    ├─ Parse request
    ├─ Validate tool name
    ├─ Check authentication
    ├─ Execute tool
    └─ Return result
    │
    │ Returns response in JSON format
    │ "result": {
    │   "content": "[file content here]",
    │   "size": 1234,
    │   "type": "file"
    │ }
    │
    ↓
Claude (Client)
    Receives data and continues analysis
```

### Authentication

```typescript
// GitHub MCP needs authentication
GitHub MCP requires:
├─ Personal Access Token (PAT)
├─ Token scopes: repo, read:org
└─ Stored in: GITHUB_TOKEN env variable

// ESLint MCP needs
ESLint MCP requires:
├─ Access to project files
├─ ESLint installation
└─ Configuration file
```

### Tool Parameters

**GitHub MCP - `get_file_contents`:**
```typescript
interface GetFileContentsParams {
  owner: string;      // e.g., "facebook"
  repo: string;       // e.g., "react"
  path: string;       // e.g., "src/utils/logger.ts"
  branch?: string;    // Optional: branch name
}

// Example:
{
  "owner": "facebook",
  "repo": "react",
  "path": "src/utils/logger.ts"
}
```

**ESLint MCP - `lint_file`:**
```typescript
interface LintFileParams {
  filePath: string;   // e.g., "src/utils/logger.ts"
  config?: string;    // Optional: config file path
  fix?: boolean;      // Optional: auto-fix issues
}

// Example:
{
  "filePath": "src/utils/logger.ts",
  "fix": false
}
```

---

## Extending MCP

### Adding New MCP Server

**Steps:**

1. **Create Server Configuration**
```typescript
// File: src/config/custom-mcp.ts
export const customServer = {
  name: "My Custom MCP",
  uri: "stdio",
  tools: ["my_tool"],
  auth: { ... }
};
```

2. **Add to Orchestrator**
```typescript
// File: src/orchestrator.ts
const mcpServers = [
  githubServer,
  eslintServer,
  customServer  // Add here
];
```

3. **Agents Can Now Use It**
```
Agents automatically get access to all registered MCP tools
```

---

## MCP in Action

### Real Example: Reviewing a PR

**PR:** facebook/react#55555
**Files Changed:** 3
**Agent:** Code Quality Analyzer

**Flow:**

```
Step 1: Get PR Details
  MCP Call: get_pr_info(facebook, react, 55555)
  Result: {
    "files": ["src/hooks/useState.js", "src/hooks/useEffect.js", "tests/hooks.test.js"],
    "description": "Optimize useState implementation"
  }

Step 2: Get File 1 Content
  MCP Call: get_file_contents(facebook, react, src/hooks/useState.js)
  Result: [2000 lines of code]

Step 3: Lint File 1
  MCP Call: lint_file(src/hooks/useState.js)
  Result: [
    { line: 42, error: "unexpected var" },
    { line: 100, error: "unused function" }
  ]

Step 4: Get File 2 Content
  MCP Call: get_file_contents(facebook, react, src/hooks/useEffect.js)
  Result: [1500 lines of code]

Step 5: Lint File 2
  MCP Call: lint_file(src/hooks/useEffect.js)
  Result: [linting results]

Step 6: Get File 3 Content (Tests)
  MCP Call: get_file_contents(facebook, react, tests/hooks.test.js)
  Result: [800 lines of test code]

Step 7: Lint File 3
  MCP Call: lint_file(tests/hooks.test.js)
  Result: [linting results]

Step 8: Analyze All Data
  Agent combines:
  - File contents
  - Linting results
  - PR description
  - Test coverage

  Generates: Quality report with findings

Step 9: Return Results
  To: Orchestrator
  Results: {
    "issues": [...],
    "score": 82,
    "recommendations": [...]
  }
```

---

## Troubleshooting MCP

### Common Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| "GitHub MCP failed" | No token | Set GITHUB_TOKEN in .env |
| "File not found" | Wrong path | Check owner/repo/path spelling |
| "Permission denied" | Token scope too narrow | Regenerate token with correct scopes |
| "Linting failed" | ESLint not installed | Run npm install |
| "Config file missing" | .eslintrc not found | Create .eslintrc.json |

### Debugging

**Check Configuration:**
```bash
# Verify GitHub token is set
echo $GITHUB_TOKEN

# Test GitHub API directly
curl -H "Authorization: token $GITHUB_TOKEN" \
  https://api.github.com/repos/facebook/react/pulls/1

# Verify ESLint works
npx eslint src/main.ts
```

**Check Logs:**
```bash
# View all logs
cat logs/combined.log

# View just errors
cat logs/error.log

# Search for MCP errors
grep "MCP" logs/combined.log
```

---

## MCP Best Practices

### 1. **Handle Errors**
```typescript
try {
  const data = await mcp.getTool("get_file_contents")({...});
} catch (error) {
  logger.error("MCP failed", error);
  // Use fallback data
}
```

### 2. **Respect Rate Limits**
```typescript
// Don't blast MCP with requests
// Use rate limiter
rateLimiter.acquire();
const result = await mcp.call(...);
```

### 3. **Cache Results**
```typescript
// Don't fetch same file twice
const cache = new Map();

function getFile(owner, repo, path) {
  const key = `${owner}/${repo}/${path}`;

  if (cache.has(key)) {
    return cache.get(key);
  }

  const result = mcp.getFileContents({...});
  cache.set(key, result);
  return result;
}
```

### 4. **Log All Calls**
```typescript
// Helps debugging
logger.debug("MCP call", {
  server: "GitHub",
  tool: "get_file_contents",
  params: { owner, repo, path }
});
```

---

## Summary

**MCP Key Points:**

✅ **Standard protocol** for AI tool access
✅ **GitHub MCP** provides repository data
✅ **ESLint MCP** provides linting services
✅ **Agents use transparently** via SDK
✅ **Easy to extend** with custom servers
✅ **Requires authentication** for security

**In This Project:**
- Agents use MCP servers to get data
- Orchestrator configures which servers available
- SDK handles MCP coordination automatically
- Errors handled gracefully with fallbacks

---

**Next Read:** [QUICK_START.md](./QUICK_START.md) - Get it running
**Or Read:** [AGENTS_EXPLAINED.md](./AGENTS_EXPLAINED.md) - What agents do with MCP data
