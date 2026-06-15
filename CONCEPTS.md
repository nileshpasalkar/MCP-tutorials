# MCP Concepts Deep Dive

## Table of Contents
1. [What is MCP?](#what-is-mcp)
2. [Core Concepts](#core-concepts)
3. [Tools Explained](#tools-explained)
4. [Resources Explained](#resources-explained)
5. [Request/Response Cycle](#requestresponse-cycle)
6. [Real-World Examples](#real-world-examples)

---

## What is MCP?

MCP stands for **Model Context Protocol**. It's a standardized way for AI assistants to:
- Call functions (tools)
- Access information (resources)
- Interact with external systems

Think of it like an **API for AI assistants**.

### Why MCP?

Without MCP:
```
Claude: "I can't add numbers, I can only talk"
```

With MCP:
```
Claude: "I can call tools and read resources to do real work!"
```

---

## Core Concepts

### 1. Client-Server Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        AI ASSISTANT                           │
│                     (Claude/GPT-4/etc)                        │
└────────────────┬─────────────────────────────────────────────┘
                 │
        MCP Protocol (JSON over stdio)
                 │
┌────────────────▼──────────────────────────────────────────────┐
│                      MCP SERVER                                │
│                                                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │    Tools     │  │  Resources   │  │    Data      │        │
│  │  (Callable)  │  │   (Readable) │  │ (External)   │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 2. Transport Layer

MCP uses different transports to communicate:

- **stdio** (Standard Input/Output) - Used in this project
  ```
  Server writes to stdout → Client reads
  Client writes to stdin ← Server reads
  ```

- **HTTP/SSE** - For web-based communication
- **WebSocket** - For real-time bidirectional communication

---

## Tools Explained

### What is a Tool?

A **tool** is a function that the AI can call. It has:

1. **Name** - How to identify it
2. **Description** - What it does
3. **Input Schema** - What parameters it needs
4. **Implementation** - The actual code

### Tool Example

```typescript
// DEFINITION (tells AI what this tool is)
{
  name: "add_numbers",
  description: "Add two numbers together",
  inputSchema: {
    type: "object",
    properties: {
      a: { type: "number", description: "First number" },
      b: { type: "number", description: "Second number" }
    },
    required: ["a", "b"]
  }
}

// IMPLEMENTATION (does the actual work)
case "add_numbers": {
  const a = args.a;
  const b = args.b;
  const result = a + b;
  return { content: [{ type: "text", text: `${a} + ${b} = ${result}` }] };
}
```

### Tool Lifecycle

```
1. AI Assistant needs to do something
   ↓
2. AI calls client.callTool("add_numbers", {a: 5, b: 3})
   ↓
3. Client sends request to Server
   ↓
4. Server finds the tool implementation
   ↓
5. Server executes: 5 + 3 = 8
   ↓
6. Server sends result back to Client
   ↓
7. Client returns result to AI
   ↓
8. AI uses the result in its response
```

### Types of Tools

| Type | Purpose | Example |
|------|---------|---------|
| **Calculation** | Do math | `multiply(a, b)` |
| **Text Processing** | Transform text | `uppercase(text)` |
| **API Call** | Fetch external data | `get_weather(city)` |
| **Database** | Query/store data | `find_user(id)` |
| **File System** | Read/write files | `read_file(path)` |

### In This Project's Tools

#### Tool 1: add_numbers
```
Purpose: Demonstrate basic calculation
Inputs: a (number), b (number)
Output: Sum of a and b
Implementation: Simple addition
```

#### Tool 2: greet_user
```
Purpose: Demonstrate string manipulation
Inputs: name (string)
Output: Personalized greeting
Implementation: String concatenation
```

#### Tool 3: get_random_fact
```
Purpose: Demonstrate data selection
Inputs: None
Output: Random fact from collection
Implementation: Array random selection
```

---

## Resources Explained

### What is a Resource?

A **resource** is information that the AI can read. It's:
- **Identified by a URI** (like a URL)
- **Read-only** (AI can't modify it)
- **Persistent** (stays available)

### Resource Example

```typescript
// DEFINITION
{
  uri: "resource://server/help",
  name: "Help Guide",
  mimeType: "text/plain"
}

// CONTENT (what the AI gets when reading this resource)
"AVAILABLE TOOLS:
 1. add_numbers - Adds two numbers
 2. greet_user - Greets a user by name
 3. get_random_fact - Returns a random fact"
```

### Resource URI Format

```
resource://category/name
         │       │     │
         │       │     └─ Specific resource
         │       └─ Category/namespace
         └─ Protocol identifier

Examples:
- resource://server/about
- resource://database/schema
- resource://docs/tutorial
- resource://api/endpoints
```

### Resource Lifecycle

```
1. AI needs information
   ↓
2. AI calls client.listResources()
   ↓
3. Server sends list of all available resources
   ↓
4. AI picks one: "resource://server/help"
   ↓
5. AI calls client.readResource("resource://server/help")
   ↓
6. Server looks up the resource
   ↓
7. Server sends back the content
   ↓
8. AI uses the information to respond
```

### In This Project's Resources

| URI | Name | Purpose |
|-----|------|---------|
| `resource://server/about` | About This Server | General info |
| `resource://server/help` | Help Guide | Tool documentation |
| `resource://examples/usage` | Usage Examples | How to use tools |

### MIME Types

Resources can have different MIME types:

```
"text/plain"        - Plain text
"text/html"         - HTML content
"application/json"  - JSON data
"text/markdown"     - Markdown formatted
"application/pdf"   - PDF documents
```

---

## Request/Response Cycle

### Detailed Message Flow

#### 1. Initial Connection
```
CLIENT: "I want to connect as 'simple-mcp-client'"
SERVER: "OK, I'm 'simple-mcp-server'"
STATUS: ✅ Connected
```

#### 2. List Available Tools
```
CLIENT: "What tools do you have?"
SERVER: "I have: [add_numbers, greet_user, get_random_fact]"
RESPONSE:
{
  "tools": [
    { "name": "add_numbers", "description": "...", "inputSchema": {...} },
    { "name": "greet_user", "description": "...", "inputSchema": {...} },
    { "name": "get_random_fact", "description": "...", "inputSchema": {...} }
  ]
}
```

#### 3. Call a Tool
```
CLIENT: "Call tool 'add_numbers' with a=10, b=20"
SERVER: Executes the function
SERVER: "Result is 30"
RESPONSE:
{
  "content": [
    { "type": "text", "text": "10 + 20 = 30" }
  ]
}
```

#### 4. Error Handling
```
CLIENT: "Call tool 'unknown_tool' with a=5"
SERVER: "I don't know this tool"
RESPONSE:
{
  "content": [
    { "type": "text", "text": "Unknown tool: unknown_tool" }
  ],
  "isError": true
}
```

#### 5. List Available Resources
```
CLIENT: "What resources do you have?"
SERVER: "I have: [about, help, usage]"
RESPONSE:
{
  "resources": [
    { "uri": "resource://server/about", "name": "About This Server", "mimeType": "text/plain" },
    { "uri": "resource://server/help", "name": "Help Guide", "mimeType": "text/plain" },
    { "uri": "resource://examples/usage", "name": "Usage Examples", "mimeType": "text/plain" }
  ]
}
```

#### 6. Read a Resource
```
CLIENT: "Read resource 'resource://server/help'"
SERVER: Looks up resource content
SERVER: "Here's the help content"
RESPONSE:
{
  "contents": [
    {
      "uri": "resource://server/help",
      "mimeType": "text/plain",
      "text": "AVAILABLE TOOLS:..."
    }
  ]
}
```

---

## Real-World Examples

### Example 1: Weather Assistant

```typescript
// TOOLS
- get_weather(city: string)
- get_forecast(city: string, days: number)
- get_alerts(city: string)

// RESOURCES
- resource://weather/terminology
- resource://weather/scale
- resource://weather/locations
```

**Flow:**
```
User: "What's the weather in New York?"
  ↓
Claude: "I'll check the weather for you"
  1. Reads resource://weather/terminology (to understand units)
  2. Calls get_weather("New York")
  3. Gets result: "72°F, Sunny"
  ↓
Claude: "It's 72°F and sunny in New York!"
```

### Example 2: Database Assistant

```typescript
// TOOLS
- query_database(sql: string)
- insert_record(table: string, data: object)
- update_record(table: string, id: string, data: object)

// RESOURCES
- resource://database/schema
- resource://database/tables
- resource://database/documentation
```

**Flow:**
```
User: "How many users are in the database?"
  ↓
Claude: "I'll check the database"
  1. Reads resource://database/schema
  2. Calls query_database("SELECT COUNT(*) FROM users")
  3. Gets result: "42 users"
  ↓
Claude: "There are 42 users in the database"
```

### Example 3: Code Assistant

```typescript
// TOOLS
- analyze_code(code: string)
- format_code(code: string)
- find_bugs(code: string)

// RESOURCES
- resource://code/style-guide
- resource://code/best-practices
- resource://code/examples
```

**Flow:**
```
User: "Review this code"
  ↓
Claude: "I'll analyze it"
  1. Reads resource://code/style-guide
  2. Calls analyze_code(user_code)
  3. Gets analysis results
  ↓
Claude: "I found X issues: ..."
```

---

## Key Takeaways

✅ **MCP = API for AI Assistants**

✅ **Tools = Functions** the AI can call

✅ **Resources = Information** the AI can read

✅ **Server = Provider** of tools and resources

✅ **Client = Requester** (usually an AI assistant)

✅ **Protocol = Standardized communication** between them

---

## Architecture Decision Tree

```
Does the AI need to...?

├─ EXECUTE code/function?
│  └─ Use a TOOL
│
├─ REFERENCE information?
│  └─ Use a RESOURCE
│
├─ MODIFY data?
│  └─ Use a TOOL (not a resource - resources are read-only)
│
└─ ACCESS external system?
   ├─ If just reading
   │  └─ Use a RESOURCE
   │
   └─ If reading AND writing
      └─ Use a TOOL
```

---

## Next Steps

1. **Run the project**: `npm run client`
2. **Modify the code**: Add your own tool
3. **Experiment**: Change tool implementations
4. **Extend**: Connect to real APIs/databases
5. **Deploy**: Share your MCP server with others

---

## Common Questions

### Q: Can resources be modified?
**A:** No, resources are read-only. Use tools to modify data.

### Q: Can tools return different formats?
**A:** Yes! Content can be text, images, or other MIME types.

### Q: Can tools call other tools?
**A:** No, tools run independently. But they can share utility functions.

### Q: Is MCP secure?
**A:** It depends on your implementation. Validate all inputs and outputs.

### Q: Can I use MCP with my own AI?
**A:** Yes! MCP works with any system that implements the protocol.

---

## Resources for Learning

- [Official MCP Documentation](https://modelcontextprotocol.io)
- [MCP SDK Reference](https://github.com/modelcontextprotocol)
- [TypeScript Documentation](https://www.typescriptlang.org)
- [JSON Schema Documentation](https://json-schema.org)

Happy Learning! 🚀
