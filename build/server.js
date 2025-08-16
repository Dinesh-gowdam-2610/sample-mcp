"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const axios_1 = __importDefault(require("axios"));
const zod_1 = require("zod");
const server = new mcp_js_1.McpServer({
    name: "My MCP Server",
    version: "1.0.0",
    capabilities: {
        resources: {},
        prompts: {},
    },
});
// Register "list_repositories" tool
server.tool("list_repositories", {
    title: "List GitHub Repos",
    description: "List all public repositories for a GitHub username",
    inputSchema: {
        username: zod_1.z.string().min(1, "GitHub username is required"),
        token: zod_1.z.string().min(1, "GitHub token is required"),
    },
}, async ({ username, token }) => {
    const headers = {
        Accept: "application/vnd.github.v3+json",
    };
    if (token)
        headers["Authorization"] = `token ${token}`;
    try {
        const res = await axios_1.default.get(`https://api.github.com/users/${username}/repos?per_page=100`, { headers });
        return {
            content: [
                {
                    type: "text",
                    text: `Found ${res.data.length} repositories for ${username}:`,
                },
                ...res.data.map((r) => ({
                    type: "json",
                    json: { name: r.name, url: r.html_url },
                })),
            ],
        };
    }
    catch (error) {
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
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    // MCP server is now running using stdio transport
}
main();
