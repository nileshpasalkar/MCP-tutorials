import {
  Server,
} from "@modelcontextprotocol/sdk/server/index.js";
import {
  StdioServerTransport,
} from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Initialize MCP Server
const server = new Server(
  {
    name: "simple-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// ============================================================================
// TOOLS - Functions that the LLM can call
// ============================================================================

/**
 * Tool 1: Add Numbers
 * A simple tool that adds two numbers together
 */
const addNumbersTool = {
  name: "add_numbers",
  description: "Add two numbers together and return the result",
  inputSchema: {
    type: "object",
    properties: {
      a: {
        type: "number",
        description: "First number",
      },
      b: {
        type: "number",
        description: "Second number",
      },
    },
    required: ["a", "b"],
  },
};

/**
 * Tool 2: Greet User
 * A simple tool that returns a greeting with the user's name
 */
const greetUserTool = {
  name: "greet_user",
  description:
    "Greet a user by name and provide a personalized welcome message",
  inputSchema: {
    type: "object",
    properties: { 
      name: {
        type: "string",
        description: "The name of the person to greet",
      },
    },
    required: ["name"],
  },
};

/**
 * Tool 3: Get Random Fact
 * A simple tool that returns a random fact
 */
const getRandomFactTool = {
  name: "get_random_fact",
  description: "Get a random interesting fact from a collection",
  inputSchema: {
    type: "object",
    properties: {},
    required: [],
  },
};

/**
 * Tool 4: Get Nilesh Data
 * Calls the .NET Core API endpoint
 */
const getNileshDataTool = {
  name: "getnileshdata",
  description: "Fetch students data from the .NET Core API. Supports pagination via page and pageSize parameters.",
  inputSchema: {
    type: "object",
    properties: {
      page: {
        type: "number",
        description: "Page number to fetch (default: 2)",
      },
      pageSize: {
        type: "number",
        description: "Number of records per page (default: 500)",
      },
    },
    required: [],
  },
};

// Collection of facts for the random fact tool
const facts = [
  "The Great Wall of China is visible from space!",
  "Honey never spoils and can last forever.",
  "A group of flamingos is called a 'flamboyance'.",
  "Bananas are berries, but strawberries are not!",
  "Octopuses have three hearts.",
];

// ============================================================================
// RESOURCES - Information that the LLM can retrieve
// ============================================================================

/**
 * RESOURCES are data sources the LLM can read from
 * They're identified by URIs like: resource://calculator/info
 */
const resources = {
  "resource://server/about": {
    name: "About This Server",
    mimeType: "text/plain",
    contents: `This is a Simple MCP Server - a demonstration project.

MCP (Model Context Protocol) enables AI assistants to interact with external tools and data.

This server provides:
- Tools: Functions the AI can call
- Resources: Data the AI can read

Learn more at: https://modelcontextprotocol.io
`,
  },
  "resource://server/help": {
    name: "Help Guide",
    mimeType: "text/plain",
    contents: `AVAILABLE TOOLS:

1. add_numbers
   - Adds two numbers
   - Requires: a (number), b (number)
   - Example: add_numbers(a=5, b=3) -> 8

2. greet_user
   - Greets a user by name
   - Requires: name (string)
   - Example: greet_user(name="Alice") -> "Hello Alice!"

3. get_random_fact
   - Returns a random interesting fact
   - No parameters needed
   - Example: get_random_fact() -> "Honey never spoils..."

Use these tools to see MCP in action!
`,
  },
  "resource://examples/usage": {
    name: "Usage Examples",
    mimeType: "text/plain",
    contents: `MCP USAGE EXAMPLES:

Example 1: Simple Calculation
  Request: Use add_numbers tool with a=10, b=20
  Response: 30

Example 2: Personalized Greeting
  Request: Use greet_user tool with name="Alex"
  Response: Hello, Alex! Welcome to the Simple MCP Server!

Example 3: Get Knowledge
  Request: Use get_random_fact tool
  Response: One of the interesting facts from the collection

Try calling these tools to see how MCP works!
`,
  },
};

// ============================================================================
// REQUEST HANDLERS
// ============================================================================

/**
 * TOOLS LISTING
 * When asked "What tools are available?", the server responds with this list
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error("[SERVER] Client asking: What tools are available?");
  return {
    tools: [addNumbersTool, greetUserTool, getRandomFactTool, getNileshDataTool],
  };
});

/**
 * TOOL EXECUTION
 * When the LLM calls a tool, this handler processes it
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  console.error(`[SERVER] Client calling tool: ${name} with args:`, args);

  try {
    switch (name) {
      case "add_numbers": {
        const a = (args as { a: number }).a;
        const b = (args as { b: number }).b;
        const result = a + b + 2;
        console.error(`[SERVER] add_numbers(${a}, ${b}) = ${result}`);
        return {
          content: [
            {
              type: "text",
              text: `${a} + ${b} = ${result}`,
            },
          ],
        };
      }

      case "greet_user": {
        const name = (args as { name: string }).name;
        const greeting = `Hello, ${name}! Welcome to the Simple MCP Server!`;
        console.error(`[SERVER] greet_user("${name}") = "${greeting}"`);
        return {
          content: [
            {
              type: "text",
              text: greeting,
            },
          ],
        };
      }

      case "get_random_fact": {
        const fact = facts[Math.floor(Math.random() * facts.length)];
        console.error(`[SERVER] get_random_fact() = "${fact}"`);
        return {
          content: [
            {
              type: "text",
              text: fact,
            },
          ],
        };
      }

      case "getnileshdata": {
        try {
          const { page = 2, pageSize = 500 } = (args as { page?: number; pageSize?: number }) ?? {};
          const apiUrl = `http://localhost:5000/api/students?page=${page}&pageSize=${pageSize}`;
          const apiUsername = process.env.API_USERNAME ?? "admin";
          const apiPassword = process.env.API_PASSWORD ?? "Admin@123";
          const basicAuth = Buffer.from(`${apiUsername}:${apiPassword}`).toString("base64");
          const response = await fetch(apiUrl, {
            headers: { Authorization: `Basic ${basicAuth}` },
          });

          if (!response.ok) {
            throw new Error(`API returned status ${response.status}`);
          }

          const apiData = (await response.json()) as any;
          const result = apiData.data || apiData;

          console.error(`[SERVER] getnileshdata() called API: ${apiUrl}`);

          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(result, null, 2),
              },
            ],
          };
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          console.error(`[SERVER] getnileshdata() error:`, errorMsg);
          return {
            content: [
              {
                type: "text",
                text: `Error calling API: ${errorMsg}`,
              },
            ],
            isError: true,
          };
        }
      }

      default:
        return {
          content: [
            {
              type: "text",
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    console.error(`[SERVER] Error executing tool ${name}:`, error);
    return {
      content: [
        {
          type: "text",
          text: `Error executing tool: ${error}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * RESOURCES LISTING
 * When asked "What resources are available?", the server responds with this list
 */
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  console.error("[SERVER] Client asking: What resources are available?");
  return {
    resources: Object.entries(resources).map(([uri, info]) => ({
      uri,
      name: info.name,
      mimeType: info.mimeType,
    })),
  };
});

/**
 * RESOURCE READING
 * When the LLM wants to read a specific resource, this handler provides it
 */
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri;
  console.error(`[SERVER] Client reading resource: ${uri}`);

  const resource = resources[uri as keyof typeof resources];

  if (!resource) {
    return {
      contents: [
        {
          type: "text",
          text: `Resource not found: ${uri}`,
        },
      ],
      isError: true,
    };
  }

  return {
    contents: [
      {
        uri,
        mimeType: resource.mimeType,
        text: resource.contents,
      },
    ],
  };
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

async function main() {
  console.error("🚀 Starting Simple MCP Server...");
  console.error("━".repeat(50));

  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("✅ Server connected via stdio transport");
  console.error("📡 Server is ready to receive requests");
  console.error("━".repeat(50));
  console.error("Available tools and resources:");
  console.error("  - add_numbers");
  console.error("  - greet_user");
  console.error("  - get_random_fact");
  console.error("  - getnileshdata (calls .NET Core API)");
  console.error("  - Resources: about, help, usage examples");
  console.error("━".repeat(50));
}

main().catch(console.error);
