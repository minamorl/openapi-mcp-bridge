#!/usr/bin/env node
import { parseSpec } from "./parser.js";
import { createBridgeServer, startStdioServer } from "./server.js";
import type { AuthConfig } from "./executor.js";

async function main() {
  const args = process.argv.slice(2);
  
  let spec: string | undefined;
  let baseUrl: string | undefined;
  let authType: AuthConfig["type"] | undefined;
  let authToken: string | undefined;
  let apiKeyHeader: string | undefined;
  const headers: Record<string, string> = {};

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--spec":
      case "-s":
        spec = args[++i];
        break;
      case "--base-url":
      case "-b":
        baseUrl = args[++i];
        break;
      case "--auth-type":
        authType = args[++i] as AuthConfig["type"];
        break;
      case "--auth-token":
        authToken = args[++i];
        break;
      case "--api-key-header":
        apiKeyHeader = args[++i];
        break;
      case "--header":
      case "-H": {
        const header = args[++i];
        const colonIdx = header.indexOf(":");
        if (colonIdx > 0) {
          headers[header.slice(0, colonIdx).trim()] = header.slice(colonIdx + 1).trim();
        }
        break;
      }
      case "--help":
      case "-h":
        printHelp();
        process.exit(0);
      default:
        if (!spec && !args[i].startsWith("-")) {
          spec = args[i];
        }
    }
  }

  if (!spec) {
    console.error("Error: --spec is required\n");
    printHelp();
    process.exit(1);
  }

  let auth: AuthConfig | undefined;
  if (authType) {
    auth = {
      type: authType,
      token: authToken,
      apiKey: authToken,
      apiKeyHeader,
    };
  }

  console.error(`[openapi-mcp-bridge] Loading spec: ${spec}`);
  const doc = await parseSpec(spec);
  console.error(`[openapi-mcp-bridge] Spec loaded successfully`);

  const server = await createBridgeServer({
    doc,
    baseUrl,
    specUrl: spec,
    auth,
    headers: Object.keys(headers).length > 0 ? headers : undefined,
  });

  console.error(`[openapi-mcp-bridge] Starting stdio server...`);
  await startStdioServer(server);
}

function printHelp() {
  console.error(`
openapi-mcp-bridge - Runtime MCP server for any OpenAPI 3.x spec

Usage:
  openapi-mcp-bridge --spec <path-or-url> [options]
  npx @minamorl/openapi-mcp-bridge --spec <path-or-url> [options]

Options:
  --spec, -s       Path or URL to OpenAPI spec (required)
  --base-url, -b   Override base URL for API calls
  --auth-type      Auth type: bearer | api-key | basic
  --auth-token     Auth token or API key
  --api-key-header Header name for API key (default: X-API-Key)
  --header, -H     Additional header (format: "Name: Value", repeatable)
  --help, -h       Show this help message

Examples:
  openapi-mcp-bridge --spec https://petstore3.swagger.io/api/v3/openapi.json
  openapi-mcp-bridge --spec ./api.yaml --base-url http://localhost:3000
  openapi-mcp-bridge --spec ./api.json --auth-type bearer --auth-token \$TOKEN
`);
}

main().catch((err) => {
  console.error(`[openapi-mcp-bridge] Fatal error: ${err.message}`);
  process.exit(1);
});
