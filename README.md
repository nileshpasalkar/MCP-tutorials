# Simple MCP Server - Complete Guide

## What is MCP?

**MCP (Model Context Protocol)** is a protocol that allows AI models (like Claude) to interact with external tools and data sources. It's like giving AI assistants the ability to use plugins or extensions.

### Key Concepts

```
┌─────────────────────────────────────────────────────────────────┐
│                         AI ASSISTANT                             │
│                      (e.g., Claude)                              │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ Uses MCP Protocol
                     │
    ┌────────────────▼────────────────┐
    │   MCP CLIENT & SERVER            │
    │   (Bidirectional Communication)  │
    └────────────────┬────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
    ┌─────────┐  ┌──────────┐  ┌────────────┐
    │  Tools  │  │Resources │  │   Data     │
    │ (Func.) │  │(Read-only)  │ (External) │
    └─────────┘  └──────────┘  └────────────┘
```

---

## Core Components

### 1. TOOLS (Functions the AI Can Call)

Tools are functions that the AI can execute. They take inputs and return outputs.

**Examples:**
```typescript
// Tool: add_numbers
Input: { a: 5, b: 3 }
Output: "5 + 3 = 8"

// Tool: greet_user
Input: { name: "Alice" }
Output: "Hello, Alice! Welcome to the Simple MCP Server!"

// Tool: get_random_fact
Input: {} (no parameters)
Output: "Bananas are berries, but strawberries are not!"
```

**Structure of a Tool:**
```typescript
{
  name: "add_numbers",                    // Unique identifier
  description: "Add two numbers",         // What it does
  inputSchema: {                          // What inputs it needs
    type: "object",
    properties: {
      a: { type: "number" },
      b: { type: "number" }
    },
    required: ["a", "b"]
  }
}
```

### 2. RESOURCES (Data the AI Can Read)

Resources are information sources identified by URIs. They're read-only and contain data the AI might need to reference.

**Examples in this project:**
- `resource://server/about` - Information about the server
- `resource://server/help` - Help guide
- `resource://examples/usage` - Usage examples

**Resource Structure:**
```typescript
{
  uri: "resource://server/help",
  name: "Help Guide",
  mimeType: "text/plain",
  contents: "Help content here..."
}
```

### 3. REQUEST HANDLERS

These are functions that handle different types of requests from the AI client.

---

## How It Works - Step by Step

### Communication Flow

```
┌─ CLIENT                              SERVER ─┐
│                                               │
│  1. Connect                                   │
├──────────────── Connect ───────────────────>  │
│  2. List Tools                                │
├──────────────── ListTools ───────────────────>│
│                                    Returns:   │
│<──────────────────── Tools List ─────────────┤
│  3. Call a Tool                               │
├──────── CallTool("add_numbers", a=5, b=3) ──>│
│                                  Executes:   │
│                              add_numbers()   │
│                              Returns: 8      │
│<──────────────────── Result: 8 ──────────────┤
│  4. List Resources                            │
├───────────────── ListResources ──────────────>│
│                                    Returns:   │
│<────────────────── Resources List ───────────┤
│  5. Read a Resource                           │
├──────── ReadResource("resource://help") ────>│
│                          Returns help text:  │
│<───────────────── Resource Content ─────────┤
│  6. Close                                     │
├──────────────── Close ──────────────────────>│
│                                               │
└───────────────────────────────────────────────┘
```

---

## File Structure

```
McpServer/
├── package.json              # Project dependencies
├── tsconfig.json             # TypeScript configuration
├── README.md                 # This file
├── src/
│   ├── index.ts              # MCP Server implementation
│   └── client.ts             # Example client
└── dist/                     # Compiled JavaScript (generated)
    ├── index.js
    └── client.js
```

---

## How to Use This Project

### 1. Installation

```bash
# Install dependencies
npm install

# Build the TypeScript code
npm run build
```

### 2. Run the Server

```bash
# Start the server
npm start

# The server will start and wait for client connections
# Output: ✅ Server connected via stdio transport
```

### 3. Run the Client (in another terminal)

```bash
# Run the example client
npm run client

# This will:
# - Connect to the server
# - List available tools
# - Call each tool
# - List available resources
# - Read a resource
```

### 4. Development Mode

```bash
# Run with automatic recompilation on changes
npm run dev
```

---

## Understanding the Code

### Server (index.ts)

The server does these things:

#### Step 1: Create a Server
```typescript
const server = new Server({
  name: "simple-mcp-server",
  version: "1.0.0",
});
```

#### Step 2: Define Tools
```typescript
const addNumbersTool = {
  name: "add_numbers",
  description: "Add two numbers together",
  inputSchema: { /* schema */ }
};
```

#### Step 3: Set Up Request Handlers

**Handle "List Tools" Request:**
```typescript
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [addNumbersTool, greetUserTool, getRandomFactTool]
  };
});
```

**Handle "Call Tool" Request:**
```typescript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  // Execute the tool based on its name
  if (name === "add_numbers") {
    return { content: [{ type: "text", text: result }] };
  }
});
```

**Handle "List Resources" Request:**
```typescript
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [/* list of resources */]
  };
});
```

**Handle "Read Resource" Request:**
```typescript
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri;
  return { contents: [{ uri, text: resource.contents }] };
});
```

#### Step 4: Connect Server
```typescript
const transport = new StdioServerTransport();
await server.connect(transport);
```

### Client (client.ts)

The client demonstrates how to:

```typescript
// 1. Connect to server
const transport = new StdioClientTransport({
  command: "node",
  args: ["dist/index.js"]
});
const client = new Client({ /* config */ });
await client.connect(transport);

// 2. List tools
const tools = await client.listTools();

// 3. Call a tool
const result = await client.callTool({
  name: "add_numbers",
  arguments: { a: 5, b: 3 }
});

// 4. List resources
const resources = await client.listResources();

// 5. Read a resource
const content = await client.readResource({
  uri: "resource://server/help"
});
```

---

## Common Patterns

### Adding a New Tool

To add a new tool to your server:

```typescript
// 1. Define the tool
const myNewTool = {
  name: "my_tool",
  description: "What this tool does",
  inputSchema: {
    type: "object",
    properties: {
      param1: { type: "string" },
      param2: { type: "number" }
    },
    required: ["param1", "param2"]
  }
};

// 2. Add it to the handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [addNumbersTool, greetUserTool, getRandomFactTool, myNewTool]
  };
});

// 3. Add execution logic
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  switch (name) {
    // ... other cases ...
    case "my_tool": {
      const result = /* do something */;
      return {
        content: [{ type: "text", text: result }]
      };
    }
  }
});
```

### Adding a New Resource

```typescript
// 1. Define the resource
const resources = {
  "resource://my/resource": {
    name: "My Resource",
    mimeType: "text/plain",
    contents: "Resource content here..."
  }
};

// 2. It's automatically available when clients call ListResources and ReadResource
```

---

## Best Practices

1. **Clear Tool Descriptions**: Make it obvious what each tool does
2. **Validate Inputs**: Always validate input parameters before processing
3. **Handle Errors**: Return error responses when something fails
4. **Document Resources**: Provide clear, helpful resource content
5. **Type Safety**: Use TypeScript to catch errors early
6. **Logging**: Log important events for debugging

---

## Next Steps

### Extend This Project

1. **Add More Tools**: Create tools for calculations, text processing, etc.
2. **Connect to External APIs**: Make tools that fetch data from APIs
3. **Add Database**: Store and retrieve data from a database
4. **Complex Resources**: Add resources with different MIME types (JSON, HTML, etc.)
5. **Error Handling**: Implement comprehensive error handling

### Learn More

- [MCP Official Documentation](https://modelcontextprotocol.io)
- [MCP SDK on GitHub](https://github.com/modelcontextprotocol/typescript-sdk)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

---

## Troubleshooting

### "Cannot find module '@modelcontextprotocol/sdk'"
```bash
npm install
```

### "Server won't start"
- Check that Node.js is installed: `node --version`
- Check that port is available
- Check terminal for error messages

### "Client can't connect"
- Make sure server is running first
- Check that paths are correct
- Try running `npm run build` first

---

## Summary

MCP enables simple communication between AI assistants and external services:

- **Tools** = Functions the AI can execute
- **Resources** = Data the AI can read
- **Server** = Provides tools and resources
- **Client** = Connects to server and uses tools/resources

This project demonstrates all these concepts in the simplest way possible!
