const { execSync } = require("child_process");
const axios = require("axios");
const readline = require("readline");
require("dotenv").config();

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

const main = async () => {
  try {
    // Ask for branch name
    let branchName = await askQuestion(
      "Enter branch name to push (or type 'current' to use the current branch): "
    );

    // 1. Get repo details
    const repoUrl = execSync("git config --get remote.origin.url", {
      encoding: "utf-8",
    }).trim();

    const cleanRepoUrl = repoUrl
      .replace(/^git@github.com:/, "")
      .replace(/^https:\/\/github.com\//, "")
      .replace(/\.git$/, "");
    const [owner, repo] = cleanRepoUrl.split("/");

    // 2. Detect base branch & current branch
    const baseBranch = execSync("git rev-parse --abbrev-ref HEAD", {
      encoding: "utf-8",
    }).trim();

    if (branchName.toLowerCase() === "current") {
      branchName = baseBranch;
      console.log(`🔄 Using current branch: ${branchName}`);
    }

    let prPrefix = "PAY";
    if (baseBranch.toLowerCase() === "main") {
      prPrefix = "PAY-main";
    } else if (["sit", "stg"].includes(baseBranch.toLowerCase())) {
      prPrefix = "PAY-stg";
    }

    // 3. Stage and commit changes (excluding unwanted files)
    execSync("git add .", { stdio: "inherit" });
    execSync(
      "git reset package.json package-lock.json node_modules .env* .gitignore",
      {
        stdio: "inherit",
      }
    );

    const changes = execSync("git diff --cached --name-only", {
      encoding: "utf-8",
    }).trim();

    if (!changes) {
      console.log("⚠️ No valid changes detected. Nothing to commit or push.");
      return;
    }

    // Build commit message from file names
    const files = changes.split("\n");
    const subject = `chore: update ${files.length} file(s)`;
    const body = `Updated files:\n${files.map((f) => `- ${f}`).join("\n")}`;

    execSync(`git commit -m "${subject}" -m "${body}"`, { stdio: "inherit" });

    // **Push publish branch once before feature branch**
    pushPublishBranchOnce();

    // 4. Ensure and push branch (only if not 'current')
    if (branchName !== baseBranch) {
      ensureBranch(branchName, baseBranch);
    }

    execSync(
      `git push https://${GITHUB_TOKEN}@github.com/${owner}/${repo}.git ${branchName}`,
      { stdio: "inherit" }
    );

    // // 5. Create PR
    // const prTitle = `${prPrefix} - ${subject}`;
    // const prRes = await axios.post(
    //   `https://api.github.com/repos/${owner}/${repo}/pulls`,
    //   {
    //     title: prTitle,
    //     head: branchName,
    //     base: baseBranch,
    //     body: body,
    //   },
    //   {
    //     headers: {
    //       Authorization: `token ${GITHUB_TOKEN}`,
    //       Accept: "application/vnd.github.v3+json",
    //     },
    //   }
    // );

    // console.log(`✅ PR created: ${prRes.data.html_url}`);
  } catch (err) {
    console.error("❌ Error:", err.response?.data || err.message);
  }
};

main();

function ensureBranch(branchName, baseBranch = "main") {
  try {
    execSync(`git rev-parse --verify ${branchName}`, { stdio: "ignore" });
    console.log(`🔄 Branch "${branchName}" already exists, switching...`);
    execSync(`git checkout ${branchName}`, { stdio: "inherit" });
  } catch (err) {
    console.log(`✨ Creating new branch "${branchName}" from ${baseBranch}...`);
    execSync(`git checkout ${baseBranch}`, { stdio: "inherit" });
    execSync(`git pull origin ${baseBranch}`, { stdio: "inherit" });
    execSync(`git checkout -b ${branchName}`, { stdio: "inherit" });
  }
}

function pushPublishBranchOnce() {
  const publishBranch = "publish";
  let previousBranch = "";

  try {
    // Get current branch before switching
    previousBranch = execSync("git rev-parse --abbrev-ref HEAD", {
      encoding: "utf-8",
    }).trim();

    // Check if publish branch exists
    execSync(`git rev-parse --verify ${publishBranch}`, { stdio: "ignore" });
    console.log(`🔄 "publish" branch exists. Switching...`);
    execSync(`git checkout ${publishBranch}`, { stdio: "inherit" });
  } catch (err) {
    console.log(`✨ Creating new "publish" branch...`);
    execSync(`git checkout -b ${publishBranch}`, { stdio: "inherit" });
  }

  // Push the publish branch
  execSync(`git push origin ${publishBranch}`, { stdio: "inherit" });
  console.log(`✅ "publish" branch pushed.`);

  // Switch back to previous branch
  if (previousBranch && previousBranch !== publishBranch) {
    execSync(`git checkout ${previousBranch}`, { stdio: "inherit" });
  }
}

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    })
  );
}
// At the end of the file
module.exports = { main };
