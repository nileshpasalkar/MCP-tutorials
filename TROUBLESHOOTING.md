# Troubleshooting & FAQ

## Table of Contents
1. [Installation Issues](#installation-issues)
2. [Runtime Errors](#runtime-errors)
3. [Client-Server Communication](#client-server-communication)
4. [Common Mistakes](#common-mistakes)
5. [Frequently Asked Questions](#frequently-asked-questions)

---

## Installation Issues

### Problem: "npm: command not found" or "Node.js not installed"

**Symptoms:**
```
bash: npm: command not found
```

**Solution:**
1. Download and install Node.js from [nodejs.org](https://nodejs.org)
2. Verify installation:
   ```bash
   node --version
   npm --version
   ```
3. Should show version numbers (e.g., v18.0.0)

---

### Problem: "Cannot find module '@modelcontextprotocol/sdk'"

**Symptoms:**
```
Error: Cannot find module '@modelcontextprotocol/sdk'
```

**Solution:**
1. Make sure you're in the project directory:
   ```bash
   cd "d:\Projects\AI learning\Sample applications\McpServer"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Verify the module is installed:
   ```bash
   npm ls @modelcontextprotocol/sdk
   ```

4. If still not working, clean install:
   ```bash
   rm -r node_modules package-lock.json
   npm install
   ```

---

### Problem: "typescript: command not found" or TypeScript not found

**Symptoms:**
```
bash: tsc: command not found
```

**Solution:**
```bash
# Install TypeScript globally (optional but helpful)
npm install -g typescript

# Or use local version
npx tsc --version
```

---

## Runtime Errors

### Problem: Server won't start

**Symptoms:**
```
Error: Cannot find module 'dist/index.js'
```

**Solution:**
1. Build the project first:
   ```bash
   npm run build
   ```

2. Check for compilation errors:
   ```bash
   npm run build
   # Look for any error messages
   ```

3. Verify dist folder is created:
   ```bash
   ls dist/
   # Should show: index.js
   ```

---

### Problem: TypeScript compilation fails

**Symptoms:**
```
src/index.ts(10,5): error TS2322: Type '...' is not assignable to type '...'
```

**Solution:**
1. Check TypeScript version:
   ```bash
   npx tsc --version
   ```

2. Ensure tsconfig.json is correct:
   ```bash
   npm run build
   # Read error messages carefully
   ```

3. Common fixes:
   - Make sure types are correct in function arguments
   - Check import statements
   - Verify all required fields are present

---

### Problem: "Port already in use" or connection refused

**Symptoms:**
```
Error: EADDRINUSE: address already in use :::3000
```

**Solution:**
This project uses stdio, not ports, so this usually means:
- Another process has the same name running
- Kill the process:
  ```bash
  # Windows
  taskkill /F /IM node.exe
  
  # Mac/Linux
  pkill -f "node dist/index.js"
  ```

---

## Client-Server Communication

### Problem: Client can't connect to server

**Symptoms:**
```
Error: Server process exited with code 1
```

**Solution:**
1. Make sure server is running:
   ```bash
   # Terminal 1
   npm start
   # Wait for: ✅ Server connected via stdio transport
   ```

2. In another terminal, run client:
   ```bash
   # Terminal 2
   npm run client
   ```

3. Check for server startup errors:
   - Look at Terminal 1 output
   - Look for any error messages

---

### Problem: Client receives empty response

**Symptoms:**
```
Result is: undefined
Resources: []
```

**Solution:**
1. Verify server is running and ready:
   ```bash
   npm start
   # Wait for "Server is ready to receive requests"
   ```

2. Check handlers are registered:
   - Open src/index.ts
   - Verify setRequestHandler calls exist
   - Rebuild: npm run build

3. Check client code:
   - Verify client is connecting to correct server
   - Check for console errors

---

### Problem: Tool call returns error

**Symptoms:**
```
Error executing tool add_numbers: ...
```

**Solution:**
1. Check tool name:
   - Make sure tool name matches exactly
   - Tool names are case-sensitive

2. Check parameters:
   ```typescript
   // ✓ Correct
   client.callTool({
     name: "add_numbers",
     arguments: { a: 5, b: 3 }
   });
   
   // ✗ Wrong - wrong parameter names
   client.callTool({
     name: "add_numbers",
     arguments: { num1: 5, num2: 3 }
   });
   ```

3. Validate parameter types:
   ```typescript
   // ✓ Correct - numbers
   { a: 5, b: 3 }
   
   // ✗ Wrong - strings
   { a: "5", b: "3" }
   ```

---

### Problem: Resource not found

**Symptoms:**
```
Resource not found: resource://server/unknown
```

**Solution:**
1. List available resources:
   ```bash
   npm run client
   # Look at the "Listing Available Resources" output
   ```

2. Use correct URI:
   ```typescript
   // ✓ Correct
   "resource://server/help"
   
   // ✗ Wrong - typo
   "resource://server/hlep"
   ```

3. Check resources defined in server:
   - Open src/index.ts
   - Look for the resources object
   - Verify URIs match

---

## Common Mistakes

### Mistake 1: Forgetting to rebuild

**Wrong:**
```bash
# Edit src/index.ts
npm start
# Old code is running!
```

**Right:**
```bash
# Edit src/index.ts
npm run build
npm start
# New code is running ✓
```

---

### Mistake 2: Wrong working directory

**Wrong:**
```bash
cd ~
npm start
# Tries to run from home directory
```

**Right:**
```bash
cd "d:\Projects\AI learning\Sample applications\McpServer"
npm start
# Runs from project directory ✓
```

---

### Mistake 3: Running server and client in same terminal

**Wrong:**
```bash
npm start
# Now run client (but server process is still running)
npm run client
# This won't work - terminal is blocked
```

**Right:**
```bash
# Terminal 1
npm start

# Terminal 2 (open new terminal)
npm run client
```

---

### Mistake 4: Not waiting for server to start

**Wrong:**
```bash
npm start &
npm run client
# Server might not be ready yet
```

**Right:**
```bash
npm start
# Wait for "✅ Server connected via stdio transport"
# Then in another terminal:
npm run client
```

---

### Mistake 5: Modifying tools but forgetting to add to list

**Wrong:**
```typescript
// Define new tool
const myTool = { name: "my_tool", ... };

// Implement it
case "my_tool": { ... }

// But forgot to add to ListToolsRequestSchema!
// Client won't see the new tool
```

**Right:**
```typescript
// Define new tool
const myTool = { name: "my_tool", ... };

// Add to ListToolsRequestSchema
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [addNumbersTool, greetUserTool, myTool]  // ← Added!
  };
});

// Implement it
case "my_tool": { ... }
```

---

## Frequently Asked Questions

### Q: How do I add a new tool?

**A:** Three steps:

1. Define the tool:
```typescript
const myTool = {
  name: "my_tool",
  description: "What it does",
  inputSchema: { /* schema */ }
};
```

2. Add to ListTools handler:
```typescript
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [addNumbersTool, greetUserTool, getRandomFactTool, myTool]
  };
});
```

3. Add case in CallTool handler:
```typescript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    // ... other cases ...
    case "my_tool": {
      // implementation
      return { content: [{ type: "text", text: result }] };
    }
  }
});
```

---

### Q: How do I add a new resource?

**A:** Two steps:

1. Add to resources object:
```typescript
const resources = {
  // ... existing resources ...
  "resource://my/resource": {
    name: "My Resource",
    mimeType: "text/plain",
    contents: "Resource content"
  }
};
```

2. It's automatically available! No handler changes needed.

---

### Q: Can I call tools from other tools?

**A:** No, tools run independently. But you can share utility functions:

```typescript
// Shared utility
function calculateSum(a: number, b: number): number {
  return a + b;
}

// Used in multiple tools
case "add_numbers":
  return { content: [{ type: "text", text: calculateSum(a, b) }] };

case "add_numbers_verbose":
  const sum = calculateSum(a, b);
  return { content: [{ type: "text", text: `Result: ${sum}` }] };
```

---

### Q: How do I handle errors in tools?

**A:** Try-catch and return error response:

```typescript
case "risky_tool": {
  try {
    const result = await riskyOperation();
    return { content: [{ type: "text", text: result }] };
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${error}` }],
      isError: true
    };
  }
}
```

---

### Q: How do I validate tool inputs?

**A:** Check before using:

```typescript
case "my_tool": {
  const param = (args as { param: string }).param;
  
  // Validate
  if (!param || param.length === 0) {
    return {
      content: [{ type: "text", text: "Error: param is required" }],
      isError: true
    };
  }
  
  // Use validated param
  return { content: [{ type: "text", text: param }] };
}
```

---

### Q: How do I return different data types?

**A:** Content can be different MIME types:

```typescript
// Text response
{ content: [{ type: "text", text: "Hello" }] }

// Could also return:
// - JSON: { type: "text", text: JSON.stringify(data) }
// - HTML: { type: "text", text: "<html>...</html>" }
// - Images: { type: "image", data: "base64..." }
```

---

### Q: How do I make the server production-ready?

**A:** Consider adding:

1. **Input Validation**
```typescript
if (typeof param !== "string") {
  return { isError: true, content: [...] };
}
```

2. **Error Handling**
```typescript
try {
  // code
} catch (error) {
  console.error("Error:", error);
  return { isError: true, content: [...] };
}
```

3. **Logging**
```typescript
console.log(`[${new Date().toISOString()}] Tool called: ${name}`);
```

4. **Authentication** (if needed)
```typescript
if (!request.auth || !request.auth.token) {
  return { isError: true, content: [{...}] };
}
```

5. **Rate Limiting** (if needed)
```typescript
if (requestCount > MAX_PER_MINUTE) {
  return { isError: true, content: [{...}] };
}
```

---

### Q: How do I test my tools?

**A:** Use the client:

```bash
npm run client
# Tests all tools and resources

# Or modify client.ts to test specific tools:
const result = await client.callTool({
  name: "your_tool",
  arguments: { your_param: "test_value" }
});
console.log(result);
```

---

### Q: Can I use this with Claude?

**A:** Yes! You can:

1. Export this server as an MCP server
2. Configure Claude to use it
3. Claude can then call your tools

See MCP documentation for integration steps.

---

### Q: How do I debug?

**A:** Add logging:

```typescript
console.log("[DEBUG] Tool called:", name);
console.log("[DEBUG] Arguments:", args);
const result = doSomething();
console.log("[DEBUG] Result:", result);
```

Then run:
```bash
npm start
# Watch the console output
```

---

## Still Having Issues?

1. **Check the logs**: Look at terminal output for error messages
2. **Check the code**: Review src/index.ts line by line
3. **Check the schema**: Verify inputSchema matches actual parameters
4. **Try examples**: Run the example client first
5. **Rebuild**: `npm run build` always when stuck

---

## Get Help

- Read [README.md](README.md) for complete guide
- Check [CONCEPTS.md](CONCEPTS.md) for deeper understanding
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for design details
- Look at example in [src/client.ts](src/client.ts)

Happy MCP learning! 🚀
