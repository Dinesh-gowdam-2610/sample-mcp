"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const child_process_1 = require("child_process");
const axios_1 = __importDefault(require("axios"));
const server = new mcp_js_1.McpServer({
    name: "Git MCP Server",
    version: "1.0.0",
    capabilities: { resources: {}, prompts: {} },
});
// 🔒 Hardcoded GitHub token (replace with your real PAT)
const GITHUB_TOKEN = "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";
server.registerTool("create_pull_request", {
    title: "Create Pull Request",
    description: "Add & commit changes, push branch, and create a PR automatically with MYTL naming",
    inputSchema: {},
}, async () => {
    try {
        // 1. Detect changed files
        const changedFiles = (0, child_process_1.execSync)("git status --porcelain", {
            encoding: "utf-8",
        })
            .split("\n")
            .filter((line) => line.trim() !== "")
            .map((line) => line.trim().split(" ").pop())
            .filter((file) => file && !file.startsWith("node_modules") && file !== ".gitignore");
        if (changedFiles.length === 0) {
            return {
                content: [{ type: "text", text: "✅ No changes to commit." }],
            };
        }
        // 2. Detect commit type
        let commitType = "chore";
        if (changedFiles.some((f) => f.endsWith(".js") || f.endsWith(".ts"))) {
            commitType = "feat(js)";
        }
        else if (changedFiles.some((f) => f.endsWith(".json"))) {
            commitType = "config";
        }
        else if (changedFiles.some((f) => f.endsWith(".md"))) {
            commitType = "docs";
        }
        const commitMessage = `${commitType}: update ${changedFiles.length} file(s)`;
        // 3. Add & commit
        (0, child_process_1.execSync)(`git add ${changedFiles.join(" ")}`, { stdio: "inherit" });
        (0, child_process_1.execSync)(`git commit -m "${commitMessage}"`, { stdio: "inherit" });
        // 4. Create new branch & push
        const branchName = `auto/pr-${Date.now()}`;
        (0, child_process_1.execSync)(`git checkout -b ${branchName}`, { stdio: "inherit" });
        const repoUrl = (0, child_process_1.execSync)("git config --get remote.origin.url", {
            encoding: "utf-8",
        }).trim();
        const httpsRepoUrl = repoUrl
            .replace(/^git@github.com:/, "https://github.com/")
            .replace(/^https:\/\/github.com\//, `https://${GITHUB_TOKEN}@github.com/`);
        (0, child_process_1.execSync)(`git push ${httpsRepoUrl} ${branchName}`, { stdio: "inherit" });
        // 5. Extract owner/repo
        const cleanRepoUrl = repoUrl
            .replace(/^git@github.com:/, "")
            .replace(/^https:\/\/github.com\//, "")
            .replace(/\.git$/, "");
        const [owner, repo] = cleanRepoUrl.split("/");
        // 6. Get default branch
        const repoRes = await axios_1.default.get(`https://api.github.com/repos/${owner}/${repo}`, {
            headers: { Authorization: `token ${GITHUB_TOKEN}` },
        });
        const baseBranch = repoRes.data.default_branch || "main";
        // 7. PR Title logic (MYTL-main or MYTL-stg)
        let prPrefix = "MYTL";
        if (baseBranch.toLowerCase() === "main") {
            prPrefix = "MYTL-main";
        }
        else if (baseBranch.toLowerCase() === "sit" ||
            baseBranch.toLowerCase() === "stg") {
            prPrefix = "MYTL-stg";
        }
        const prTitle = `${prPrefix}: ${commitMessage}`;
        // 8. Create PR
        const prRes = await axios_1.default.post(`https://api.github.com/repos/${owner}/${repo}/pulls`, {
            title: prTitle,
            head: branchName,
            base: baseBranch,
            body: "Automated PR created by MCP Git Server 🚀",
        }, {
            headers: {
                Authorization: `token ${GITHUB_TOKEN}`,
                Accept: "application/vnd.github.v3+json",
            },
        });
        const prLink = prRes.data.html_url;
        return {
            content: [{ type: "text", text: `✅ PR created: ${prLink}` }],
        };
    }
    catch (err) {
        return {
            content: [{ type: "text", text: `❌ Error: ${err.message}` }],
            isError: true,
        };
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
}
main();
