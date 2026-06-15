# MCP Server - Code Examples & Extensions

This document provides ready-to-use code examples for extending and using your MCP server.

---

## Table of Contents
1. [Adding New Tools](#adding-new-tools)
2. [Adding New Resources](#adding-new-resources)
3. [Advanced Tool Patterns](#advanced-tool-patterns)
4. [Client Examples](#client-examples)
5. [Integration Examples](#integration-examples)

---

## Adding New Tools

### Example 1: Math Operations

Add a multiply tool to your server:

```typescript
// 1. Add to tool definitions section
const multiplyTool = {
  name: "multiply_numbers",
  description: "Multiply two numbers together",
  inputSchema: {
    type: "object",
    properties: {
      a: { type: "number", description: "First number" },
      b: { type: "number", description: "Second number" }
    },
    required: ["a", "b"]
  }
};

// 2. Add to ListToolsRequestSchema handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.log("[SERVER] Client asking: What tools are available?");
  return {
    tools: [
      addNumbersTool,
      greetUserTool,
      getRandomFactTool,
      multiplyTool  // ← Add here
    ]
  };
});

// 3. Add case in CallToolRequestSchema handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      // ... existing cases ...
      
      case "multiply_numbers": {
        const a = (args as { a: number }).a;
        const b = (args as { b: number }).b;
        const result = a * b;
        console.log(`[SERVER] multiply_numbers(${a}, ${b}) = ${result}`);
        return {
          content: [{
            type: "text",
            text: `${a} × ${b} = ${result}`
          }]
        };
      }
      
      // ... more cases ...
    }
  } catch (error) {
    // error handling
  }
});
```

### Example 2: String Processing

Add a text transform tool:

```typescript
const uppercaseTool = {
  name: "uppercase_text",
  description: "Convert text to uppercase",
  inputSchema: {
    type: "object",
    properties: {
      text: { type: "string", description: "Text to convert" }
    },
    required: ["text"]
  }
};

// In CallToolRequestSchema handler
case "uppercase_text": {
  const text = (args as { text: string }).text;
  const result = text.toUpperCase();
  return {
    content: [{
      type: "text",
      text: result
    }]
  };
}
```

### Example 3: Array Operations

Add a list processor tool:

```typescript
const sumArrayTool = {
  name: "sum_array",
  description: "Sum all numbers in an array",
  inputSchema: {
    type: "object",
    properties: {
      numbers: {
        type: "array",
        items: { type: "number" },
        description: "Array of numbers to sum"
      }
    },
    required: ["numbers"]
  }
};

// In CallToolRequestSchema handler
case "sum_array": {
  const numbers = (args as { numbers: number[] }).numbers;
  const result = numbers.reduce((a, b) => a + b, 0);
  return {
    content: [{
      type: "text",
      text: `Sum of [${numbers.join(", ")}] = ${result}`
    }]
  };
}
```

### Example 4: Async Operations (Simulated API Call)

Add a tool that simulates fetching data:

```typescript
const fetchDataTool = {
  name: "fetch_user_data",
  description: "Fetch user data by ID (simulated)",
  inputSchema: {
    type: "object",
    properties: {
      userId: { type: "string", description: "User ID to fetch" }
    },
    required: ["userId"]
  }
};

// Simulated data store
const mockUsers: { [key: string]: { name: string; email: string; age: number } } = {
  "1": { name: "Alice", email: "alice@example.com", age: 30 },
  "2": { name: "Bob", email: "bob@example.com", age: 25 },
  "3": { name: "Charlie", email: "charlie@example.com", age: 35 }
};

// In CallToolRequestSchema handler
case "fetch_user_data": {
  const userId = (args as { userId: string }).userId;
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const user = mockUsers[userId];
  
  if (!user) {
    return {
      content: [{
        type: "text",
        text: `User ${userId} not found`
      }],
      isError: true
    };
  }
  
  return {
    content: [{
      type: "text",
      text: `User: ${user.name}\nEmail: ${user.email}\nAge: ${user.age}`
    }]
  };
}
```

---

## Adding New Resources

### Example 1: API Documentation

Add a resource with API information:

```typescript
const resources = {
  // ... existing resources ...
  
  "resource://api/endpoints": {
    name: "API Endpoints",
    mimeType: "text/plain",
    contents: `
AVAILABLE API ENDPOINTS:

1. GET /api/users
   Returns: List of all users
   Example: fetch('http://api.example.com/api/users')

2. GET /api/users/:id
   Returns: Single user by ID
   Example: fetch('http://api.example.com/api/users/1')

3. POST /api/users
   Creates: New user
   Body: { name, email, age }
   Example: fetch('http://api.example.com/api/users', {
     method: 'POST',
     body: JSON.stringify({name: 'Alice', email: 'a@example.com', age: 30})
   })
`
  }
};
```

### Example 2: Knowledge Base

Add a resource with reference information:

```typescript
const resources = {
  // ... existing resources ...
  
  "resource://knowledge/programming": {
    name: "Programming Tips",
    mimeType: "text/plain",
    contents: `
PROGRAMMING BEST PRACTICES:

1. DRY (Don't Repeat Yourself)
   - Extract repeated code into functions
   - Reuse components and utilities
   - Avoid copy-paste coding

2. SOLID Principles
   - Single Responsibility
   - Open/Closed
   - Liskov Substitution
   - Interface Segregation
   - Dependency Inversion

3. Error Handling
   - Always validate input
   - Use try-catch for risky operations
   - Return meaningful error messages
   - Log errors for debugging

4. Testing
   - Write unit tests
   - Test edge cases
   - Mock external dependencies
   - Aim for high code coverage
`
  }
};
```

### Example 3: Configuration Reference

```typescript
const resources = {
  // ... existing resources ...
  
  "resource://config/database": {
    name: "Database Configuration",
    mimeType: "application/json",
    contents: JSON.stringify({
      host: "localhost",
      port: 5432,
      database: "myapp",
      user: "admin",
      pool: {
        min: 5,
        max: 20
      },
      ssl: false
    }, null, 2)
  }
};
```

---

## Advanced Tool Patterns

### Pattern 1: Tool with Validation

```typescript
const validatedCalculator = {
  name: "safe_divide",
  description: "Safely divide two numbers with validation",
  inputSchema: {
    type: "object",
    properties: {
      dividend: { type: "number" },
      divisor: { type: "number" }
    },
    required: ["dividend", "divisor"]
  }
};

// In handler
case "safe_divide": {
  const dividend = (args as { dividend: number }).dividend;
  const divisor = (args as { divisor: number }).divisor;
  
  // Validate
  if (!Number.isFinite(dividend) || !Number.isFinite(divisor)) {
    return {
      content: [{
        type: "text",
        text: "Error: Invalid numbers"
      }],
      isError: true
    };
  }
  
  if (divisor === 0) {
    return {
      content: [{
        type: "text",
        text: "Error: Cannot divide by zero"
      }],
      isError: true
    };
  }
  
  const result = dividend / divisor;
  return {
    content: [{
      type: "text",
      text: `${dividend} ÷ ${divisor} = ${result}`
    }]
  };
}
```

### Pattern 2: Tool with State

```typescript
// Track state outside the handler
let callCount = 0;

const countingTool = {
  name: "count_calls",
  description: "Returns how many times this tool has been called",
  inputSchema: {
    type: "object",
    properties: {},
    required: []
  }
};

// In handler
case "count_calls": {
  callCount++;
  return {
    content: [{
      type: "text",
      text: `This tool has been called ${callCount} times`
    }]
  };
}
```

### Pattern 3: Tool with Helper Functions

```typescript
// Helper functions
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateUserInput(name: string, email: string): { valid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: "Name is required" };
  }
  if (!isValidEmail(email)) {
    return { valid: false, error: "Invalid email format" };
  }
  return { valid: true };
}

// Tool using helpers
const createUserTool = {
  name: "create_user",
  description: "Create a new user",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string" },
      email: { type: "string" }
    },
    required: ["name", "email"]
  }
};

// In handler
case "create_user": {
  const name = (args as { name: string }).name;
  const email = (args as { email: string }).email;
  
  // Use helper for validation
  const validation = validateUserInput(name, email);
  if (!validation.valid) {
    return {
      content: [{
        type: "text",
        text: `Error: ${validation.error}`
      }],
      isError: true
    };
  }
  
  // Create user
  return {
    content: [{
      type: "text",
      text: `User ${name} (${email}) created successfully`
    }]
  };
}
```

---

## Client Examples

### Example 1: Calling Multiple Tools Sequentially

```typescript
import { Client, StdioClientTransport } from "@modelcontextprotocol/sdk/client/index.js";

async function demonstrateSequentialCalls() {
  const client = new Client({
    name: "test-client",
    version: "1.0.0"
  });
  
  const transport = new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"]
  });
  
  await client.connect(transport);
  
  try {
    // Call multiple tools one after another
    const result1 = await client.callTool({
      name: "add_numbers",
      arguments: { a: 10, b: 5 }
    });
    console.log("Addition:", result1.content[0].text);
    
    const result2 = await client.callTool({
      name: "multiply_numbers",
      arguments: { a: 10, b: 5 }
    });
    console.log("Multiplication:", result2.content[0].text);
    
    const result3 = await client.callTool({
      name: "greet_user",
      arguments: { name: "Developer" }
    });
    console.log("Greeting:", result3.content[0].text);
  } finally {
    await client.close();
  }
}

demonstrateSequentialCalls().catch(console.error);
```

### Example 2: Error Handling in Client

```typescript
async function robustClientCall() {
  const client = new Client({
    name: "robust-client",
    version: "1.0.0"
  });
  
  const transport = new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"]
  });
  
  try {
    await client.connect(transport);
    
    // Try calling a tool with error handling
    const result = await client.callTool({
      name: "unknown_tool",
      arguments: {}
    });
    
    if (result.isError) {
      console.error("Tool error:", result.content[0].text);
    } else {
      console.log("Success:", result.content[0].text);
    }
  } catch (error) {
    console.error("Connection error:", error);
  } finally {
    await client.close();
  }
}
```

### Example 3: Exploring Server Capabilities

```typescript
async function exploreServer() {
  const client = new Client({
    name: "explorer",
    version: "1.0.0"
  });
  
  const transport = new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"]
  });
  
  try {
    await client.connect(transport);
    
    // Get all tools
    console.log("🔧 Available Tools:");
    const tools = await client.listTools();
    tools.tools.forEach(tool => {
      console.log(`  • ${tool.name}`);
      console.log(`    ${tool.description}`);
      console.log(`    Input: ${JSON.stringify(tool.inputSchema.properties)}`);
      console.log();
    });
    
    // Get all resources
    console.log("📚 Available Resources:");
    const resources = await client.listResources();
    resources.resources.forEach(resource => {
      console.log(`  • ${resource.uri}`);
      console.log(`    ${resource.name} (${resource.mimeType})`);
      console.log();
    });
  } finally {
    await client.close();
  }
}
```

---

## Integration Examples

### Example 1: Connect to Weather API

```typescript
const weatherTool = {
  name: "get_weather",
  description: "Get current weather for a city",
  inputSchema: {
    type: "object",
    properties: {
      city: { type: "string", description: "City name" }
    },
    required: ["city"]
  }
};

// In handler (using fetch for API call)
case "get_weather": {
  const city = (args as { city: string }).city;
  
  try {
    // Example using Open-Meteo (free, no API key needed)
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`
    );
    const geoData = await response.json();
    
    if (!geoData.results || geoData.results.length === 0) {
      return {
        content: [{
          type: "text",
          text: `City ${city} not found`
        }],
        isError: true
      };
    }
    
    const coords = geoData.results[0];
    
    // Get weather
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,weather_code`
    );
    const weatherData = await weatherResponse.json();
    
    return {
      content: [{
        type: "text",
        text: `Weather in ${city}: ${weatherData.current.temperature_2m}°C`
      }]
    };
  } catch (error) {
    return {
      content: [{
        type: "text",
        text: `Error fetching weather: ${error}`
      }],
      isError: true
    };
  }
}
```

### Example 2: Connect to Database

```typescript
// Note: You'd need to install a database driver first
// npm install sqlite3

const queryChatTool = {
  name: "search_database",
  description: "Search database for items",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string" }
    },
    required: ["query"]
  }
};

// Mock database
const mockDb: { [key: string]: string } = {
  "SELECT * FROM users": "1. Alice, 2. Bob, 3. Charlie",
  "SELECT COUNT(*) FROM users": "3 users total"
};

case "search_database": {
  const query = (args as { query: string }).query;
  
  const result = mockDb[query];
  
  if (!result) {
    return {
      content: [{
        type: "text",
        text: `No results for query: ${query}`
      }]
    };
  }
  
  return {
    content: [{
      type: "text",
      text: result
    }]
  };
}
```

### Example 3: File System Operations

```typescript
import fs from "fs";
import path from "path";

const readFileTool = {
  name: "read_file",
  description: "Read content from a file",
  inputSchema: {
    type: "object",
    properties: {
      filename: { type: "string", description: "File to read" }
    },
    required: ["filename"]
  }
};

case "read_file": {
  const filename = (args as { filename: string }).filename;
  
  try {
    // Prevent path traversal attacks
    if (filename.includes("..")) {
      return {
        content: [{
          type: "text",
          text: "Error: Access denied"
        }],
        isError: true
      };
    }
    
    const content = fs.readFileSync(filename, "utf-8");
    return {
      content: [{
        type: "text",
        text: content
      }]
    };
  } catch (error) {
    return {
      content: [{
        type: "text",
        text: `Error reading file: ${error}`
      }],
      isError: true
    };
  }
}
```

---

## Testing Your Tools

### Quick Test Script

```typescript
// test-tools.ts
import { Client, StdioClientTransport } from "@modelcontextprotocol/sdk/client/index.js";

async function testAllTools() {
  const client = new Client({
    name: "test-runner",
    version: "1.0.0"
  });
  
  const transport = new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"]
  });
  
  try {
    await client.connect(transport);
    
    const testCases = [
      { name: "add_numbers", args: { a: 5, b: 3 }, expected: "8" },
      { name: "greet_user", args: { name: "Test" }, expected: "Test" },
      { name: "get_random_fact", args: {}, checkType: "string" }
    ];
    
    for (const test of testCases) {
      const result = await client.callTool({
        name: test.name,
        arguments: test.args
      });
      
      const text = result.content[0].text;
      const passed = test.expected 
        ? text.includes(test.expected)
        : typeof text === (test.checkType || "string");
      
      console.log(`${passed ? "✓" : "✗"} ${test.name}`);
      if (!passed) console.log(`  Got: ${text}`);
    }
  } finally {
    await client.close();
  }
}

testAllTools().catch(console.error);
```

---

## Summary

Use these examples to:
- ✅ Add new tools quickly
- ✅ Create rich resources
- ✅ Implement advanced patterns
- ✅ Connect to external systems
- ✅ Test your implementation

Happy coding! 🚀
