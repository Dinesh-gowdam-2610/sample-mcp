import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import axios from "axios";
import { z } from "zod";

const server = new McpServer({
  name: "My MCP Server",
  version: "1.0.0",
  capabilities: {
    resources: {},
    prompts: {},
  },
});

// Register "list_repositories" tool
server.tool(
  "list_repositories",
  {
    title: "List GitHub Repos",
    description: "List all public repositories for a GitHub username",
    inputSchema: {
      username: z.string().min(1, "GitHub username is required"),
      token: z.string().min(1, "GitHub token is required"),
    },
  },
  async ({ username, token }) => {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github.v3+json",
    };
    if (token) headers["Authorization"] = `token ${token}`;

    try {
      const res = await axios.get(
        `https://api.github.com/users/${username}/repos?per_page=100`,
        { headers }
      );

      return {
        content: [
          {
            type: "text",
            text: `Found ${res.data.length} repositories for ${username}:`,
          },
          ...res.data.map((r: any) => ({
            type: "json",
            json: { name: r.name, url: r.html_url },
          })),
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: "text",
            text: `Error fetching repositories: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // MCP server is now running using stdio transport
}

main();
