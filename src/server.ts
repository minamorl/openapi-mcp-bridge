import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import type { OpenAPIDocument } from "./parser.js";
import { mapOperationsToTools, type MappedTool } from "./mapper.js";
import { executeApiCall, type ExecutorConfig, type AuthConfig } from "./executor.js";

export interface BridgeServerOptions {
  doc: OpenAPIDocument;
  baseUrl?: string;
  specUrl?: string;
  auth?: AuthConfig;
  headers?: Record<string, string>;
  serverName?: string;
  serverVersion?: string;
}

export async function createBridgeServer(options: BridgeServerOptions): Promise<Server> {
  const { doc } = options;
  const tools = mapOperationsToTools(doc);
  const toolMap = new Map<string, MappedTool>();
  for (const tool of tools) {
    toolMap.set(tool.name, tool);
  }

  // Determine base URL — resolve relative server paths against spec origin
  const baseUrl = options.baseUrl ?? resolveBaseUrl(doc, options.specUrl) ?? "http://localhost";

  const executorConfig: ExecutorConfig = {
    baseUrl,
    headers: options.headers,
    auth: options.auth,
  };

  const server = new Server(
    {
      name: options.serverName ?? `openapi-mcp-bridge`,
      version: options.serverVersion ?? "0.1.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List tools handler
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: tools.map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema,
      })),
    };
  });

  // Call tool handler
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = toolMap.get(name);

    if (!tool) {
      return {
        content: [{ type: "text", text: `Unknown tool: ${name}` }],
        isError: true,
      };
    }

    try {
      const result = await executeApiCall(tool, args ?? {}, executorConfig);
      const text = typeof result === "string" ? result : JSON.stringify(result, null, 2);
      return {
        content: [{ type: "text", text }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `API call failed: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

function resolveBaseUrl(doc: OpenAPIDocument, specUrl?: string): string | undefined {
  const servers = (doc as any).servers as Array<{ url: string }> | undefined;
  if (!servers || servers.length === 0) return undefined;

  const serverUrl = servers[0].url;

  // If server URL is already absolute, use it directly
  if (serverUrl.startsWith("http://") || serverUrl.startsWith("https://")) {
    return serverUrl;
  }

  // Server URL is relative (e.g., "/api/v3") — resolve against spec origin
  if (specUrl && (specUrl.startsWith("http://") || specUrl.startsWith("https://"))) {
    try {
      const origin = new URL(specUrl).origin;
      return origin + serverUrl;
    } catch {
      // fall through
    }
  }

  return undefined;
}

export async function startStdioServer(server: Server): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
