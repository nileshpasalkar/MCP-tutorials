# Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Project
```bash
npm run build
```

### 3. Run the Server
```bash
npm start
```

You should see:
```
🚀 Starting Simple MCP Server...
✅ Server connected via stdio transport
📡 Server is ready to receive requests
```

### 4. In Another Terminal, Run the Client
```bash
npm run client
```

You should see output from:
- ✅ Tool listing (3 tools)
- ✅ add_numbers(15, 27) = 42
- ✅ greet_user("Alice") greeting
- ✅ Random fact
- ✅ Resource listing (3 resources)
- ✅ Help resource content

---

## What Each File Does

| File | Purpose |
|------|---------|
| `src/index.ts` | The MCP Server - handles tools and resources |
| `src/client.ts` | Example client - shows how to use the server |
| `package.json` | Project dependencies and scripts |
| `tsconfig.json` | TypeScript compiler settings |
| `README.md` | Complete documentation |

---

## MCP Concepts at a Glance

### Tools (Functions)
The AI can call these functions:
- `add_numbers(a, b)` - adds two numbers
- `greet_user(name)` - greets someone
- `get_random_fact()` - returns a fact

### Resources (Data)
The AI can read this information:
- `resource://server/about` - server info
- `resource://server/help` - help guide
- `resource://examples/usage` - usage examples

### Communication
```
AI Client → Server: "List your tools"
Server → AI Client: "I have 3 tools"

AI Client → Server: "Call add_numbers(5, 3)"
Server → AI Client: "8"

AI Client → Server: "Read resource://server/help"
Server → AI Client: "Help content..."
```

---

## Try It Yourself

After running the client, you can modify it to try different things:

### In `src/client.ts`:
```typescript
// Try calling a tool with different parameters
const addResult = await client.callTool({
  name: "add_numbers",
  arguments: { a: 100, b: 200 }  // Change these!
});

// Try reading a different resource
const resource = await client.readResource({
  uri: "resource://examples/usage"  // Change the URI!
});
```

Then rebuild and run:
```bash
npm run build
npm run client
```

---

## Next: Add Your Own Tool

1. Open `src/index.ts`
2. Look for the "TOOLS" section
3. Add a new tool like this:

```typescript
const myTool = {
  name: "multiply_numbers",
  description: "Multiply two numbers",
  inputSchema: {
    type: "object",
    properties: {
      a: { type: "number" },
      b: { type: "number" }
    },
    required: ["a", "b"]
  }
};
```

4. Add it to the tools list in `ListToolsRequestSchema`
5. Add handling in `CallToolRequestSchema`
6. Rebuild and test!

---

## Common Issues

**Error: "Cannot find module"**
→ Run `npm install`

**Server won't start**
→ Make sure you ran `npm run build` first

**Client can't connect**
→ Make sure server is running in another terminal

---

## You're Ready!

Now you understand:
- ✅ What MCP is
- ✅ How to create a server
- ✅ How to define tools
- ✅ How to define resources
- ✅ How to connect a client
- ✅ How to call tools and read resources

Happy learning! 🚀
