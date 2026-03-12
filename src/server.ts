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

  // Determine base URL
  const baseUrl = options.baseUrl ?? extractBaseUrl(doc) ?? "http://localhost";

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

function extractBaseUrl(doc: OpenAPIDocument): string | undefined {
  const servers = (doc as any).servers as Array<{ url: string }> | undefined;
  if (servers && servers.length > 0) {
    return servers[0].url;
  }
  return undefined;
}

export async function startStdioServer(server: Server): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
