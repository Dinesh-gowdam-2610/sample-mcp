const { execSync } = require("child_process");
const axios = require("axios");
require("dotenv").config();

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

async function main() {
  try {
    // 1. Get repo details
    const repoUrl = execSync("git config --get remote.origin.url", {
      encoding: "utf-8",
    }).trim();

    const cleanRepoUrl = repoUrl
      .replace(/^git@github.com:/, "")
      .replace(/^https:\/\/github.com\//, "")
      .replace(/\.git$/, "");
    const [owner, repo] = cleanRepoUrl.split("/");

    // 2. Detect base branch
    const baseBranch = execSync("git rev-parse --abbrev-ref HEAD", {
      encoding: "utf-8",
    }).trim();

    let prPrefix = "MYTL";
    if (baseBranch.toLowerCase() === "main") {
      prPrefix = "MYTL-main";
    } else if (["sit", "stg"].includes(baseBranch.toLowerCase())) {
      prPrefix = "MYTL-stg";
    }

    // 3. Stage and commit changes
    execSync("git add .", { stdio: "inherit" });
    const changes = execSync("git diff --cached --name-only", {
      encoding: "utf-8",
    }).trim();

    if (!changes) {
      console.log("⚠️ No changes detected. Nothing to commit or push.");
      return;
    }

    const commitMessage = `chore: auto update ${
      changes.split("\n").length
    } file(s)`;
    execSync(`git commit -m "${commitMessage}"`, { stdio: "inherit" });

    // 4. Push branch
    const branchName = "MYTL-main";
    ensureBranch(branchName);
    execSync(
      `git push https://${GITHUB_TOKEN}@github.com/${owner}/${repo}.git ${branchName}`,
      { stdio: "inherit" }
    );

    // 5. Create PR
    const prTitle = `${prPrefix} - ${commitMessage}`;
    const prRes = await axios.post(
      `https://api.github.com/repos/${owner}/${repo}/pulls`,
      {
        title: prTitle,
        head: branchName,
        base: baseBranch,
        body: "Automated PR created",
      },
      {
        headers: {
          Authorization: `token ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github.v3+json",
        },
      }
    );
    console.log(`✅ PR created: ${prRes}`);
    console.log(`✅ PR created: ${prRes.data.html_url}`);
  } catch (err) {
    console.error("❌ Error:", err.response?.data || err.message);
  }
}

main();

function ensureBranch(branchName, baseBranch = "main") {
  try {
    // Check if branch already exists
    execSync(`git rev-parse --verify ${branchName}`, { stdio: "ignore" });
    console.log(`🔄 Branch "${branchName}" already exists, switching...`);
    execSync(`git checkout ${branchName}`, { stdio: "inherit" });
  } catch (err) {
    // If not exists, create new branch from base
    console.log(`✨ Creating new branch "${branchName}" from ${baseBranch}...`);
    execSync(`git checkout ${baseBranch}`, { stdio: "inherit" });
    execSync(`git pull origin ${baseBranch}`, { stdio: "inherit" });
    execSync(`git checkout -b ${branchName}`, { stdio: "inherit" });
  }
}
