# MCP Server Architecture & Examples

## Project Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SIMPLE MCP SERVER PROJECT                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  SOURCE CODE (TypeScript)                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  src/index.ts                                                   │    │
│  │  ├─ 1. Import MCP SDK                                          │    │
│  │  ├─ 2. Create Server instance                                  │    │
│  │  ├─ 3. Define Tools (add_numbers, greet_user, etc.)           │    │
│  │  ├─ 4. Define Resources (about, help, examples)               │    │
│  │  ├─ 5. Set up Request Handlers                                │    │
│  │  │   ├─ ListToolsRequestSchema → return tools list            │    │
│  │  │   ├─ CallToolRequestSchema → execute tool                  │    │
│  │  │   ├─ ListResourcesRequestSchema → return resources list    │    │
│  │  │   └─ ReadResourceRequestSchema → return resource content   │    │
│  │  └─ 6. Connect transport (stdio)                              │    │
│  │                                                                 │    │
│  │  src/client.ts                                                 │    │
│  │  ├─ 1. Import MCP SDK                                          │    │
│  │  ├─ 2. Create Client instance                                  │    │
│  │  ├─ 3. Connect to Server                                       │    │
│  │  ├─ 4. Examples:                                               │    │
│  │  │   ├─ List tools                                             │    │
│  │  │   ├─ Call tools (add_numbers, greet_user)                  │    │
│  │  │   ├─ List resources                                         │    │
│  │  │   └─ Read resources                                         │    │
│  │  └─ 5. Close connection                                        │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                           │
│  CONFIGURATION                                                            │
│  ├─ package.json (dependencies and scripts)                              │
│  ├─ tsconfig.json (TypeScript settings)                                  │
│  ├─ .env.example (environment variables)                                 │
│  └─ .gitignore (git settings)                                            │
│                                                                           │
│  DOCUMENTATION                                                            │
│  ├─ README.md (complete guide)                                           │
│  ├─ QUICKSTART.md (5-minute setup)                                       │
│  ├─ CONCEPTS.md (deep dive)                                              │
│  └─ ARCHITECTURE.md (this file)                                          │
│                                                                           │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Message Flow Diagram

### Complete Request-Response Cycle

```
CLIENT                                      SERVER
  │                                           │
  │─────── Connect ─────────────────────────>│  Creates StdioServerTransport
  │<────── OK ────────────────────────────────│
  │                                           │
  │─────── ListTools ──────────────────────>│  Finds all registered tools
  │<────── [add_numbers, greet_user, ...]───│  Returns list
  │                                           │
  │─────── CallTool("add_numbers", {a:5, b:3})─→ │  Finds tool implementation
  │                                           │  Validates inputs
  │                                           │  Executes: 5 + 3 = 8
  │<────── {content: "5 + 3 = 8"} ──────────│  Sends result
  │                                           │
  │─────── ListResources ──────────────────>│  Finds all resources
  │<────── [about, help, usage] ────────────│  Returns list
  │                                           │
  │─────── ReadResource("resource://help")─→│  Looks up resource
  │                                           │  Gets content
  │<────── {uri: "...", text: "..."} ──────│  Sends content
  │                                           │
  │─────── Close ──────────────────────────>│  Closes connection
  │<────── OK ─────────────────────────────│
  │                                           │
```

---

## Tool Execution Flow

### How a Tool Gets Called

```
┌────────────────────────────────────────────────────────────────┐
│ TOOL EXECUTION FLOW                                            │
└────────────────────────────────────────────────────────────────┘

1. AI ASSISTANT (e.g., Claude)
   ├─ Determines it needs to add numbers
   └─ Decides to call "add_numbers" tool
              │
              ▼
2. CLIENT (JavaScript)
   ├─ Receives: callTool("add_numbers", {a: 5, b: 3})
   ├─ Validates parameters
   └─ Sends JSON message to server
              │
              ▼
3. SERVER (Node.js)
   ├─ Receives JSON message
   ├─ Parses: name="add_numbers", args={a: 5, b: 3}
   └─ Finds matching case in switch statement
              │
              ▼
4. TOOL HANDLER (TypeScript)
   ├─ case "add_numbers": {
   ├─   const a = 5, b = 3;
   ├─   const result = 5 + 3 = 8;
   ├─   return { content: [{ type: "text", text: "5 + 3 = 8" }] };
   └─ }
              │
              ▼
5. SERVER RESPONSE
   ├─ Formats response JSON
   ├─ Sends to client
   └─ Logs: "[SERVER] add_numbers(5, 3) = 8"
              │
              ▼
6. CLIENT RECEIVES
   ├─ Parses response
   ├─ Returns to AI assistant
   └─ Result: "5 + 3 = 8"
              │
              ▼
7. AI ASSISTANT
   ├─ Gets result: 8
   └─ Includes in response to user
```

---

## Resource Reading Flow

### How Resources Are Accessed

```
┌────────────────────────────────────────────────────────────────┐
│ RESOURCE READING FLOW                                          │
└────────────────────────────────────────────────────────────────┘

1. AI ASSISTANT
   ├─ Needs help documentation
   └─ Decides to read help resource
              │
              ▼
2. CLIENT
   ├─ Calls: readResource({uri: "resource://server/help"})
   └─ Sends request to server
              │
              ▼
3. SERVER (index.ts)
   ├─ Receives: ReadResourceRequestSchema
   ├─ Extracts URI: "resource://server/help"
   └─ Looks it up in resources object
              │
              ▼
4. RESOURCE LOOKUP
   ├─ Check: resources["resource://server/help"]
   ├─ Found: {
   │    uri: "resource://server/help",
   │    name: "Help Guide",
   │    mimeType: "text/plain",
   │    contents: "AVAILABLE TOOLS: ..."
   │ }
   └─ Resource exists ✓
              │
              ▼
5. RETURN CONTENT
   ├─ Format response with:
   │  ├─ uri
   │  ├─ mimeType
   │  └─ text content
   └─ Send to client
              │
              ▼
6. CLIENT RECEIVES
   ├─ Parses response
   ├─ Extracts text: "AVAILABLE TOOLS: ..."
   └─ Returns to AI assistant
              │
              ▼
7. AI ASSISTANT
   ├─ Gets resource content
   └─ Uses it to provide help
```

---

## Tool Definition Structure

### Anatomy of a Tool

```typescript
const myTool = {
  name: "unique_identifier",           // ← How the tool is called
  description: "What it does",         // ← Shown to AI to understand purpose
  inputSchema: {                        // ← Specifies what inputs are needed
    type: "object",
    properties: {
      parameter1: {
        type: "string",                // ← Type: string, number, boolean, etc.
        description: "What this is"    // ← Help text for the parameter
      },
      parameter2: {
        type: "number",
        description: "..."
      }
    },
    required: ["parameter1"]           // ← Mark which parameters are required
  }
};
```

### Example: The Add Numbers Tool

```typescript
const addNumbersTool = {
  name: "add_numbers",
  description: "Add two numbers together and return the result",
  inputSchema: {
    type: "object",
    properties: {
      a: {
        type: "number",
        description: "First number"
      },
      b: {
        type: "number",
        description: "Second number"
      }
    },
    required: ["a", "b"]
  }
};

// When this tool is called with {a: 5, b: 3}:
// - Input validates: both are numbers ✓
// - Handler executes: 5 + 3 = 8
// - Returns: "5 + 3 = 8"
```

---

## Error Handling

### What Happens When Things Go Wrong

```
┌─────────────────────────────────────────────────────────────┐
│ ERROR SCENARIOS                                             │
└─────────────────────────────────────────────────────────────┘

1. UNKNOWN TOOL
   Client: callTool("unknown_tool", {})
   Server: Tool not found in switch statement
   Return: { isError: true, content: [...] }

2. INVALID PARAMETERS
   Client: callTool("add_numbers", {a: "not_a_number", b: 3})
   Server: Type mismatch (string vs number expected)
   Return: { isError: true, content: [...] }

3. UNKNOWN RESOURCE
   Client: readResource({uri: "resource://nonexistent"})
   Server: Resource not found in resources object
   Return: { isError: true, content: [...] }

4. EXECUTION ERROR
   Client: callTool("risky_tool", {})
   Server: Exception thrown during execution
   Return: { isError: true, content: [...] }
```

---

## Extension Points

### How to Extend This Project

```
CURRENT                                 CAN ADD

Tools:                                  More Tools:
├─ add_numbers          ────────────┬─ multiply_numbers
├─ greet_user           ─────────┐  ├─ divide_numbers
└─ get_random_fact      ─────┐   │  ├─ format_text
                          │   │  │  ├─ parse_json
                          │   │  │  └─ call_api
                          │   │  │
Resources:              │   │  └─ fetch_weather_data
├─ server/about     ─────┤   │     └─ validate_email
├─ server/help      ────────┤
└─ examples/usage   ─────┘   └─ Advanced:
                                ├─ Database queries
                                ├─ File operations
                                ├─ Machine learning
                                └─ Real API integrations
```

---

## Request Handlers Explained

### Handler 1: ListToolsRequestSchema

```typescript
server.setRequestHandler(ListToolsRequestSchema, async () => {
  // Called when: Client asks "What tools are available?"
  // Returns: List of all tool definitions
  
  return {
    tools: [
      addNumbersTool,
      greetUserTool,
      getRandomFactTool
    ]
  };
});
```

### Handler 2: CallToolRequestSchema

```typescript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  // Called when: Client wants to execute a tool
  // Receives: Tool name and arguments
  // Returns: Tool result
  
  const { name, arguments: args } = request.params;
  
  switch (name) {
    case "add_numbers":
      // Execute tool logic
      return { content: [...] };
    case "greet_user":
      // Execute tool logic
      return { content: [...] };
    // ... more cases
  }
});
```

### Handler 3: ListResourcesRequestSchema

```typescript
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  // Called when: Client asks "What resources are available?"
  // Returns: List of all resource metadata
  
  return {
    resources: [
      { uri: "resource://server/about", name: "...", mimeType: "..." },
      { uri: "resource://server/help", name: "...", mimeType: "..." },
      // ... more resources
    ]
  };
});
```

### Handler 4: ReadResourceRequestSchema

```typescript
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  // Called when: Client wants to read a specific resource
  // Receives: Resource URI
  // Returns: Resource content
  
  const uri = request.params.uri;
  const resource = resources[uri];
  
  return {
    contents: [{
      uri,
      mimeType: resource.mimeType,
      text: resource.contents
    }]
  };
});
```

---

## Sequence Diagram

### Complete Interaction Sequence

```
┌─ Client Start
│
├─ Connect to Server
│  └─> Server.connect()
│
├─ List Tools
│  ├─> server.setRequestHandler(ListToolsRequestSchema, ...)
│  └─> client.listTools() returns [tool1, tool2, tool3]
│
├─ Call Tool 1: add_numbers(5, 3)
│  ├─> client.callTool("add_numbers", {a: 5, b: 3})
│  ├─> server receives CallToolRequestSchema
│  ├─> switch(name) → case "add_numbers"
│  ├─> return "5 + 3 = 8"
│  └─> client receives result
│
├─ Call Tool 2: greet_user("Alice")
│  ├─> client.callTool("greet_user", {name: "Alice"})
│  ├─> server receives CallToolRequestSchema
│  ├─> switch(name) → case "greet_user"
│  ├─> return "Hello, Alice! Welcome..."
│  └─> client receives result
│
├─ List Resources
│  ├─> server.setRequestHandler(ListResourcesRequestSchema, ...)
│  └─> client.listResources() returns [resource1, resource2, resource3]
│
├─ Read Resource: resource://server/help
│  ├─> client.readResource({uri: "resource://server/help"})
│  ├─> server receives ReadResourceRequestSchema
│  ├─> look up resource["resource://server/help"]
│  ├─> return resource content
│  └─> client receives content
│
└─ Close Connection
   └─> client.close() + server.kill()
```

---

## Data Flow

### From AI to Tool Result

```
AI Assistant Layer
        │
        ▼
MCP Client Layer (client.ts)
├─ Formats request as JSON
├─ Sends via stdio transport
        │
        ▼
Transport Layer (stdio)
├─ Writes to stdout
├─ Reads from stdin
        │
        ▼
MCP Server Layer (index.ts)
├─ Parses JSON
├─ Validates against schema
├─ Routes to handler
├─ Finds tool implementation
        │
        ▼
Tool Implementation
├─ Validates parameters
├─ Executes logic
├─ Formats result
        │
        ▼
Response Path (Reverse)
├─ Server sends JSON
├─ Transport delivers
├─ Client receives JSON
├─ Client parses
        │
        ▼
AI Assistant Layer
└─ Receives result and uses it
```

---

## Summary

This architecture demonstrates:
- ✅ Clean separation of concerns
- ✅ Extensible tool/resource system
- ✅ Type-safe schema validation
- ✅ Error handling at each layer
- ✅ Clear request/response patterns
- ✅ Easy-to-understand code flow

Use this as a foundation to build more complex MCP servers!
