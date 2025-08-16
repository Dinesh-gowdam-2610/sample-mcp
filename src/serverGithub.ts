import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { main as pushPrMain } from "../pushPr.js";

const server = new McpServer({
  name: "Git MCP Server",
  version: "1.0.0",
  capabilities: { resources: {}, prompts: {} },
});

server.registerTool(
  "create_pull_request",
  {
    title: "Create Pull Request",
    description:
      "Add & commit changes, push branch, and create a PR automatically with MYTL naming",
    inputSchema: {},
  },
  async () => {
    try {
      // Call the pushPr.js main function and get PR link
      const prLink = await pushPrMain(); // ensure pushPr.js main() returns the PR URL

      return {
        content: [{ type: "text", text: `✅ PR created: ${prLink}` }],
      };
    } catch (err: any) {
      return {
        content: [{ type: "text", text: `❌ Error: ${err.message}` }],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main();
