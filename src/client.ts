import {
  Client,
} from "@modelcontextprotocol/sdk/client/index.js";
import {
  StdioClientTransport,
} from "@modelcontextprotocol/sdk/client/stdio.js";
import { spawn } from "child_process";

/**
 * SIMPLE MCP CLIENT
 * This demonstrates how to connect to and use the MCP server
 */

async function main() {
  console.log("🔌 Starting MCP Client...");
  console.log("━".repeat(50));

  // Start the server as a subprocess
  const serverProcess = spawn("node", ["dist/index.js"], {
    cwd: process.cwd(),
  });

  // Create client transport
  const transport = new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"],
  });

  // Create client
  const client = new Client(
    {
      name: "simple-mcp-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    await client.connect(transport);
    console.log("✅ Client connected to server");
    console.log("━".repeat(50));

    // ========================================================================
    // EXAMPLE 1: List Available Tools
    // ========================================================================
    console.log("\n📋 EXAMPLE 1: Listing Available Tools");
    console.log("─".repeat(50));
    const tools = await client.listTools();
    console.log(`Found ${tools.tools.length} tools:`);
    tools.tools.forEach((tool) => {
      console.log(`  • ${tool.name}: ${tool.description}`);
    });

    // ========================================================================
    // EXAMPLE 2: Call the add_numbers tool
    // ========================================================================
    console.log("\n📋 EXAMPLE 2: Calling add_numbers Tool");
    console.log("─".repeat(50));
    const addResult = await client.callTool({
      name: "add_numbers",
      arguments: { a: 15, b: 27 },
    });
    console.log("Result:", (addResult.content as any)[0].text);

    // ========================================================================
    // EXAMPLE 3: Call the greet_user tool
    // ========================================================================
    console.log("\n📋 EXAMPLE 3: Calling greet_user Tool");
    console.log("─".repeat(50));
    const greetResult = await client.callTool({
      name: "greet_user",
      arguments: { name: "Alice" },
    });
    console.log("Result:", (greetResult.content as any)[0].text);

    // ========================================================================
    // EXAMPLE 4: Call the get_random_fact tool
    // ========================================================================
    console.log("\n📋 EXAMPLE 4: Calling get_random_fact Tool");
    console.log("─".repeat(50));
    const factResult = await client.callTool({
      name: "get_random_fact",
      arguments: {},
    });
    console.log("Result:", (factResult.content as any)[0].text);

    // ========================================================================
    // EXAMPLE 5: List Available Resources
    // ========================================================================
    console.log("\n📋 EXAMPLE 5: Listing Available Resources");
    console.log("─".repeat(50));
    const resources = await client.listResources();
    console.log(`Found ${resources.resources.length} resources:`);
    resources.resources.forEach((resource) => {
      console.log(`  • ${resource.uri}: ${resource.name}`);
    });

    // ========================================================================
    // EXAMPLE 6: Read a Resource
    // ========================================================================
    console.log("\n📋 EXAMPLE 6: Reading a Resource");
    console.log("─".repeat(50));
    const helpResource = await client.readResource({
      uri: "resource://server/help",
    });
    console.log("Help Content:");
    console.log("─".repeat(50));
    console.log((helpResource.contents as any)[0].text);

    console.log("\n✅ All examples completed successfully!");
    console.log("━".repeat(50));
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await client.close();
    serverProcess.kill();
  }
}

main().catch(console.error);
