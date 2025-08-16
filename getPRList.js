const axios = require("axios");
require("dotenv").config();

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

async function listPRs() {
  try {
    // Get remote repo URL
    const { execSync } = require("child_process");
    const repoUrl = execSync("git config --get remote.origin.url", {
      encoding: "utf-8",
    }).trim();

    // Extract owner and repo
    const cleanRepoUrl = repoUrl
      .replace(/^git@github.com:/, "")
      .replace(/^https:\/\/github.com\//, "")
      .replace(/\.git$/, "");
    console.log(`Using repo URL: ${cleanRepoUrl}`);
    const [owner, repo] = cleanRepoUrl.split("/");

    // Call GitHub API
    const res = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/pulls`,
      {
        headers: {
          Authorization: `${GITHUB_TOKEN}`,
          Accept: "application/vnd.github.v3+json",
        },
      }
    );

    console.log(`✅ Found ${res.data.length} open PRs:\n`);
    res.data.forEach((pr) => {
      console.log(`#${pr.number} ${pr.title} (${pr.html_url})`);
    });
  } catch (err) {
    console.error("❌ Error:", err.response?.data || err.message);
  }
}

listPRs();
