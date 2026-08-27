/**
 * GitHub API integration test for openapi-mcp-bridge
 * Tests: spec parsing → tool mapping → actual API calls
 */
import { parseSpec } from "./src/parser.js";
import { mapOperationsToTools } from "./src/mapper.js";
import { executeApiCall, type ExecutorConfig } from "./src/executor.js";

async function main() {
  console.log("=== openapi-mcp-bridge × GitHub API Integration Test ===\n");

  // 1. Parse the filtered GitHub API spec
  console.log("1. Parsing GitHub API spec (subset)...");
  const doc = await parseSpec("./github-api-subset.json");
  console.log("   ✅ Spec parsed successfully\n");

  // 2. Map to MCP tools
  console.log("2. Mapping to MCP tools...");
  const tools = mapOperationsToTools(doc);
  console.log(`   ✅ ${tools.length} tools generated\n`);

  // 3. List all tools
  console.log("3. Tool list:");
  for (const tool of tools) {
    const params = Object.keys(tool.inputSchema.properties || {}).join(", ");
    console.log(`   [${tool.method.padEnd(6)}] ${tool.name}`);
    console.log(`           → ${tool.description?.slice(0, 80)}`);
    if (params) console.log(`           params: ${params.slice(0, 100)}`);
  }
  console.log();

  // 4. Execute real API calls (public endpoints, no auth needed)
  const config: ExecutorConfig = {
    baseUrl: "https://api.github.com",
    headers: {
      "Accept": "application/vnd.github.v3+json",
      "User-Agent": "openapi-mcp-bridge-test",
    },
  };

  const toolMap = new Map(tools.map(t => [t.name, t]));

  // Test 1: Get user info
  console.log("4. Testing API calls...\n");
  
  console.log("   [Test A] Get user: minamorl");
  const getUserTool = toolMap.get("users/get-by-username");
  if (getUserTool) {
    const result = await executeApiCall(getUserTool, { username: "minamorl" }, config);
    console.log(`   ✅ User: ${result.login}, Name: ${result.name}, Repos: ${result.public_repos}`);
    console.log(`   Bio: ${result.bio?.slice(0, 80) || "(none)"}\n`);
  } else {
    console.log("   ❌ Tool not found\n");
  }

  // Test 2: Get repo info
  console.log("   [Test B] Get repo: minamorl/openapi-mcp-bridge");
  const getRepoTool = toolMap.get("repos/get");
  if (getRepoTool) {
    const result = await executeApiCall(getRepoTool, { owner: "minamorl", repo: "openapi-mcp-bridge" }, config);
    console.log(`   ✅ Repo: ${result.full_name}`);
    console.log(`   Stars: ${result.stargazers_count}, Forks: ${result.forks_count}, Language: ${result.language}`);
    console.log(`   Description: ${result.description?.slice(0, 80) || "(none)"}\n`);
  } else {
    console.log("   ❌ Tool not found\n");
  }

  // Test 3: List issues
  console.log("   [Test C] List issues: minamorl/openapi-mcp-bridge");
  const listIssuesTool = toolMap.get("issues/list-for-repo");
  if (listIssuesTool) {
    const result = await executeApiCall(listIssuesTool, { owner: "minamorl", repo: "openapi-mcp-bridge", per_page: 5 }, config);
    if (Array.isArray(result)) {
      console.log(`   ✅ Found ${result.length} issues`);
      for (const issue of result.slice(0, 3)) {
        console.log(`   #${issue.number}: ${issue.title} [${issue.state}]`);
      }
    } else {
      console.log(`   Result: ${JSON.stringify(result).slice(0, 200)}`);
    }
    console.log();
  } else {
    console.log("   ❌ Tool not found\n");
  }

  // Test 4: Search repos
  console.log("   [Test D] Search repos: 'mcp server'");
  const searchReposTool = toolMap.get("search/repos");
  if (searchReposTool) {
    const result = await executeApiCall(searchReposTool, { q: "mcp server language:typescript", per_page: 5, sort: "stars" }, config);
    if (result.items) {
      console.log(`   ✅ Found ${result.total_count} repos (showing top 5)`);
      for (const repo of result.items.slice(0, 5)) {
        console.log(`   ⭐${repo.stargazers_count} ${repo.full_name}: ${repo.description?.slice(0, 60) || ""}`);
      }
    } else {
      console.log(`   Result: ${JSON.stringify(result).slice(0, 200)}`);
    }
    console.log();
  } else {
    console.log("   ❌ Tool not found\n");
  }

  // Test 5: List user repos
  console.log("   [Test E] List repos for user: minamorl");
  const listUserReposTool = toolMap.get("repos/list-for-user");
  if (listUserReposTool) {
    const result = await executeApiCall(listUserReposTool, { username: "minamorl", sort: "updated", per_page: 5 }, config);
    if (Array.isArray(result)) {
      console.log(`   ✅ Found ${result.length} repos`);
      for (const repo of result.slice(0, 5)) {
        console.log(`   ${repo.name} (⭐${repo.stargazers_count}) - ${repo.language || "?"}`);
      }
    } else {
      console.log(`   Result: ${JSON.stringify(result).slice(0, 200)}`);
    }
    console.log();
  } else {
    console.log("   ❌ Tool not found\n");
  }

  console.log("=== All tests completed! ===");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
