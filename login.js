const axios = require("axios");
require("dotenv").config();

(async () => {
  try {
    const res = await axios.get("https://api.github.com/user", {
      headers: {
        Authorization: `token ${process.env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github.v3+json",
      },
    });
    console.log("✅ Logged in as:", res.data.login);
  } catch (e) {
    console.error("❌ Auth failed:", e.response?.data || e.message);
  }
})();
