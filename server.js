// ============================================
// MY SIMPLE MCP SERVER
// This server acts as a bridge between
// Eclipse ADT and an AI assistant
// ============================================

// Line 1-2: Import the MCP tools we installed
const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { ListToolsRequestSchema, CallToolRequestSchema } = require("@modelcontextprotocol/sdk/types.js");

// ============================================
// STEP A: Create the server and give it a name
// ============================================
const server = new Server(
  {
    name: "my-eclipse-mcp",   // Name of your server (you can change this)
    version: "1.0.0",          // Version number
  },
  {
    capabilities: {
      tools: {},               // Tells MCP this server offers "tools"
    },
  }
);

// ============================================
// STEP B: Define WHAT TOOLS your server offers
// Tools are like menu items the AI can choose from
// ============================================
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "say_hello",                          // Tool name (no spaces allowed)
        description: "Returns a hello message",    // What this tool does
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "The name to greet",   // Input this tool accepts
            },
          },
          required: ["name"],                      // "name" input is required
        },
      },
      {
        name: "get_abap_info",
        description: "Returns basic ABAP/Eclipse ADT information",
        inputSchema: {
          type: "object",
          properties: {
            topic: {
              type: "string",
              description: "The ABAP topic to get info about",
            },
          },
          required: ["topic"],
        },
      },
    ],
  };
});

// ============================================
// STEP C: Define WHAT HAPPENS when a tool is used
// This is the actual logic of each tool
// ============================================
server.setRequestHandler(CallToolRequestSchema, async (request) => {

  // Find out which tool was called
  const toolName = request.params.name;
  const inputs   = request.params.arguments;

  // ---- Tool 1: say_hello ----
  if (toolName === "say_hello") {
    const personName = inputs.name;
    return {
      content: [
        {
          type: "text",
          text: `Hello, ${personName}! Your MCP server is working correctly. 🎉`,
        },
      ],
    };
  }

  // ---- Tool 2: get_abap_info ----
  if (toolName === "get_abap_info") {
    const topic = inputs.topic;
    return {
      content: [
        {
          type: "text",
          text: `You asked about: "${topic}". This MCP server is connected to Eclipse ADT and ready to assist with ABAP development. You can expand this tool to fetch real SAP data!`,
        },
      ],
    };
  }

  // If an unknown tool is called, return an error
  return {
    content: [
      {
        type: "text",
        text: `Unknown tool: ${toolName}`,
      },
    ],
    isError: true,
  };
});

// ============================================
// STEP D: Start the server
// StdioTransport = communicates via text input/output
// ============================================
async function startServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("✅ MCP Server is running! Waiting for connections...");
}

// Run it!
startServer();