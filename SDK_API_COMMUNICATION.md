# Claude Agent SDK - API Communication Explained

## Overview

The Claude Agent SDK sends requests **TO** the Anthropic API, not through another intermediary. Here's how the communication flow works:

---

## Communication Architecture

```
Your Application
        ↓
    query() function (Claude Agent SDK)
        ↓
    Anthropic API
        ↓
    Claude Model (claude-opus, claude-sonnet, etc.)
```

---

## How API Requests Are Made

### 1. **Direct API Calls to Anthropic**

The SDK communicates directly with Anthropic's API endpoints:

```typescript
// When you call:
const responseStream = query({
  prompt: orchestratorPrompt,
  options: {
    model: 'claude-opus-4-5-20251101',
    agents,
    allowedTools,
    mcpServers
  }
});

// The SDK internally:
// 1. Reads ANTHROPIC_API_KEY from environment
// 2. Constructs HTTP requests
// 3. Sends to: https://api.anthropic.com/v1/messages
// 4. Streams responses back
```

### 2. **Authentication Method**

The SDK uses the **ANTHROPIC_API_KEY** environment variable:

```bash
# Set in your environment
export ANTHROPIC_API_KEY="sk-ant-..."
export ANTHROPIC_MODEL="claude-opus-4-5-20251101"
```

**Where does the SDK get the API key?**
- From `ANTHROPIC_API_KEY` environment variable (automatically)
- **NOT** passed explicitly in the query() options
- The SDK handles authentication internally

---

## API Request Flow

### Step-by-Step Process

```
1. Application calls query()
   ↓
2. SDK reads ANTHROPIC_API_KEY from environment
   ↓
3. SDK constructs request with:
   - Prompt
   - Model name
   - Agents configuration
   - Allowed tools
   - MCP server configs
   ↓
4. SDK makes HTTPS request to Anthropic API endpoint
   ↓
5. API authenticates using API key
   ↓
6. Claude model processes:
   - Runs orchestrator agent
   - Coordinates subagents
   - Fetches data via GitHub MCP
   - Runs linting via ESLint MCP
   ↓
7. API returns streamed response (async iterator)
   ↓
8. SDK yields messages to your code
   ↓
9. Your code extracts final result
```

---

## Our Implementation

### In `src/orchestrator.ts`

```typescript
// 1. We store API key
this.apiKey = options.apiKey || process.env.ANTHROPIC_API_KEY || '';

// 2. We call query() - SDK uses environment variable internally
const responseStream = query({
  prompt: orchestratorPrompt,
  options: {
    model: this.model,              // Model to use
    agents,                         // Subagents
    allowedTools,                   // Available tools
    mcpServers,                     // GitHub + ESLint MCP
    outputFormat: {                 // Structured output
      type: 'json_schema',
      schema: ReviewReportJSONSchema
    }
  }
  // Note: NO apiKey passed here - SDK reads from environment
});

// 3. We handle the async stream
for await (const message of responseStream) {
  if (message.type === 'result') {
    // Extract the final report
  }
}
```

### Key Point:
- We store `this.apiKey` but don't pass it to `query()`
- The SDK automatically reads from `ANTHROPIC_API_KEY` environment variable
- This is a security best practice - API keys aren't passed around

---

## Anthropic API Endpoints Used

The SDK internally calls these Anthropic API endpoints:

### 1. **Messages API** (Primary)
```
Endpoint: POST https://api.anthropic.com/v1/messages
Purpose: Send prompts and get responses
Features:
  - Streaming responses (async iterator)
  - Structured output with JSON schema
  - Multi-turn conversations
```

### 2. **Models API** (Optional)
```
Endpoint: GET https://api.anthropic.com/v1/models
Purpose: List available models
Used when model selection is needed
```

### Example Internal Request Structure:
```json
{
  "model": "claude-opus-4-5-20251101",
  "max_tokens": 4096,
  "system": "You are the main orchestrator for a multi-agent code review system...",
  "messages": [
    {
      "role": "user",
      "content": "Review the pull request..."
    }
  ],
  "tools": [...],  // Available tools like GitHub MCP
  "agents": {...}, // Agent configurations
  "stream": true   // Enable streaming
}
```

---

## MCP Server Communication

While the SDK talks to Anthropic API, MCP servers are launched separately:

```
Claude Agent SDK
       ↓
   Orchestrator Agent (via API)
       ↓
   Uses Tools (via SDK)
       ↓
   GitHub MCP Server     ESLint MCP Server
   (stdio/HTTP)          (stdio/HTTP)
       ↓                      ↓
   GitHub API            ESLint Analysis
```

### In `src/config/mcp.config.ts`

```typescript
// MCP servers are configured to run via stdio (subprocess)
github: {
  type: 'stdio' as const,
  command: 'npx',
  args: ['-y', '@modelcontextprotocol/server-github'],
  env: {
    GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_TOKEN || ''
  }
},

eslint: {
  type: 'stdio' as const,
  command: 'npx',
  args: ['-y', '@eslint/mcp@latest']
}
```

---

## Response Handling

The SDK returns responses as an **async iterator**:

```typescript
// Responses come one at a time:
for await (const message of responseStream) {
  // message types include:
  // - 'assistant': Claude is thinking/responding
  // - 'tool_use': Claude wants to use a tool
  // - 'tool_result': Tool execution result
  // - 'result': Final result with structured output

  if (message.type === 'result') {
    // This is the final structured output
    const report = JSON.parse(message.result);
  }
}
```

---

## Authentication & Security

### How API Key is Secured

```typescript
// Good Practice ✅
const orchestrator = new CodeReviewOrchestrator({
  apiKey: process.env.ANTHROPIC_API_KEY // Read from env
});

// Bad Practice ❌
// Never hardcode API keys:
// const orchestrator = new CodeReviewOrchestrator({
//   apiKey: 'sk-ant-...'  // NEVER do this
// });
```

### API Key Sources (from SDK)

```typescript
export type ApiKeySource = 'user' | 'project' | 'org' | 'temporary';
// - 'user': Personal API key
// - 'project': Project-scoped API key
// - 'org': Organization API key
// - 'temporary': Temporary credentials
```

---

## Network Flow Summary

### From Your Code to Claude Model:

```
Application Code
     ↓ (import { query } from SDK)
Claude Agent SDK Library
     ↓ (read ANTHROPIC_API_KEY)
Authenticator
     ↓ (HTTPS request)
Anthropic API Gateway
     ↓ (route to model)
Claude Model Service
     ↓ (stream responses)
Response Handler
     ↓ (parse messages)
Your Application
```

### Response Types Received:

1. **Assistant Messages** - Claude responding
2. **Tool Use Messages** - Claude wanting to use a tool
3. **Tool Result Messages** - Results from tool execution
4. **Result Messages** - Final structured output
5. **Status Messages** - Progress updates

---

## Configuration Summary

### What You Need to Send to API:

✅ **Model** - Which Claude model to use
✅ **Prompt** - What to analyze
✅ **Agents** - Subagents configuration
✅ **Tools** - Allowed tools and MCP servers
✅ **Output Format** - JSON schema for validation

### What SDK Handles Automatically:

✅ Authentication with API key
✅ HTTPS encryption
✅ Request formatting
✅ Stream parsing
✅ Error handling
✅ Rate limiting (optional)
✅ Retry logic

---

## In Our Implementation

### The Complete Flow:

```typescript
// 1. Initialize orchestrator (we store API key but SDK uses env)
const orchestrator = new CodeReviewOrchestrator({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// 2. Call review (this triggers API calls)
const report = await orchestrator.reviewPullRequest('owner', 'repo', 1);

// 3. Internally:
// - SDK creates query with orchestrator prompt
// - Sends to: https://api.anthropic.com/v1/messages
// - Claude processes using agents
// - GitHub MCP fetches PR files
// - ESLint MCP analyzes code
// - Responses stream back
// - Final result validated and returned
```

---

## Conclusion

**The Claude Agent SDK sends requests DIRECTLY TO the Anthropic API**, not through any other intermediary:

- 📡 **Direct HTTPS connection** to Anthropic's servers
- 🔑 **Authentication** via ANTHROPIC_API_KEY environment variable
- 🔄 **Streaming responses** via async iterators
- 🛠️ **Tool execution** via MCP servers (separate processes)
- 📊 **Structured output** validated against JSON schemas

The SDK is essentially a wrapper that:
1. Formats requests for the Anthropic API
2. Handles authentication
3. Streams and parses responses
4. Coordinates agent execution
5. Manages MCP server communication

All communication is encrypted and authenticated. Your API key is never exposed or logged.
