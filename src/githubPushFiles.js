const { execSync } = require("child_process");
const axios = require("axios");
require("dotenv").config();

// 🔒 Hardcoded GitHub token
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

console.log("Using GitHub token:", GITHUB_TOKEN); // Ensure the token is set
// Ensure the token is set

// async function createPullRequest() {
//   try {
//     // 1. Detect changed files
//     const changedFiles = execSync("git status --porcelain", {
//       encoding: "utf-8",
//     })
//       .split("\n")
//       .filter((line) => line.trim() !== "")
//       .map((line) => line.trim().split(" ").pop())
//       .filter(
//         (file) =>
//           file && !file.startsWith("node_modules") && file !== ".gitignore"
//       );

//     if (changedFiles.length === 0) {
//       console.log("✅ No changes to commit.");
//       return;
//     }

//     // 2. Detect commit type
//     let commitType = "chore";
//     if (changedFiles.some((f) => f.endsWith(".js") || f.endsWith(".ts"))) {
//       commitType = "feat(js)";
//     } else if (changedFiles.some((f) => f.endsWith(".json"))) {
//       commitType = "config";
//     } else if (changedFiles.some((f) => f.endsWith(".md"))) {
//       commitType = "docs";
//     }

//     const commitMessage = `${commitType}: update ${changedFiles.length} file(s)`;

//     // 3. Add & commit
//     execSync(`git add ${changedFiles.join(" ")}`, { stdio: "inherit" });
//     execSync(`git commit -m "${commitMessage}"`, { stdio: "inherit" });

//     // 4. Create new branch & push
//     const branchName = `auto/pr/${Date.now()}`;
//     execSync(`git checkout -b ${branchName}`, { stdio: "inherit" });

//     const repoUrl = execSync("git config --get remote.origin.url", {
//       encoding: "utf-8",
//     }).trim();
//     const httpsRepoUrl = repoUrl
//       .replace(/^git@github.com:/, "https://github.com/")
//       .replace(
//         /^https:\/\/github.com\//,
//         `https://${GITHUB_TOKEN}@github.com/`
//       );

//     execSync(`git push ${httpsRepoUrl} ${branchName}`, { stdio: "inherit" });

//     // 5. Extract owner/repo
//     const cleanRepoUrl = repoUrl
//       .replace(/^git@github.com:/, "")
//       .replace(/^https:\/\/github.com\//, "")
//       .replace(/\.git$/, "");

//     const [owner, repo] = cleanRepoUrl.split("/");

//     // 6. Get default branch
//     const repoRes = await axios.get(
//       `https://api.github.com/repos/${owner}/${repo}`,
//       {
//         headers: { Authorization: `token ${GITHUB_TOKEN}` },
//       }
//     );
//     const baseBranch = repoRes.data.default_branch || "main";

//     // 7. PR Title logic
//     let prPrefix = "MYTL";
//     if (baseBranch.toLowerCase() === "main") {
//       prPrefix = "MYTL-main";
//     } else if (["sit", "stg"].includes(baseBranch.toLowerCase())) {
//       prPrefix = "MYTL-stg";
//     }

//     const prTitle = `${prPrefix}: ${commitMessage}`;

//     // 8. Create PR
//     const prRes = await axios.post(
//       `https://api.github.com/repos/${owner}/${repo}/pulls`,
//       {
//         title: prTitle,
//         head: branchName,
//         base: baseBranch,
//         body: "Automated PR created 🚀",
//       },
//       {
//         headers: {
//           Authorization: `token ${GITHUB_TOKEN}`,
//           Accept: "application/vnd.github.v3+json",
//         },
//       }
//     );

//     console.log(`✅ PR created: ${prRes.data.html_url}`);
//   } catch (err) {
//     console.error("❌ Error:", err.message);
//   }
// }

// createPullRequest();
