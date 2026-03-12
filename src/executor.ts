import type { MappedTool } from "./mapper.js";

export interface ExecutorConfig {
  baseUrl: string;
  headers?: Record<string, string>;
  auth?: AuthConfig;
}

export interface AuthConfig {
  type: "bearer" | "api-key" | "basic";
  token?: string;
  apiKey?: string;
  apiKeyHeader?: string;
  username?: string;
  password?: string;
}

export async function executeApiCall(
  tool: MappedTool,
  args: Record<string, any>,
  config: ExecutorConfig
): Promise<any> {
  // Build URL
  let url = tool.pathTemplate;
  const queryParams: Record<string, string> = {};
  const headerParams: Record<string, string> = {};
  const bodyParams: Record<string, any> = {};

  for (const param of tool.parameters) {
    const value = args[param.name];
    if (value === undefined) continue;

    switch (param.in) {
      case "path":
        url = url.replace(`{${param.name}}`, encodeURIComponent(String(value)));
        break;
      case "query":
        queryParams[param.name] = String(value);
        break;
      case "header":
        headerParams[param.name] = String(value);
        break;
    }
  }

  // Collect body params (everything not in parameters list)
  const paramNames = new Set(tool.parameters.map(p => p.name));
  for (const [key, value] of Object.entries(args)) {
    if (!paramNames.has(key)) {
      bodyParams[key] = value;
    }
  }

  // Build full URL
  const base = config.baseUrl.endsWith("/") ? config.baseUrl.slice(0, -1) : config.baseUrl;
  const fullUrl = new URL(base + url);
  for (const [key, value] of Object.entries(queryParams)) {
    fullUrl.searchParams.set(key, value);
  }

  // Build headers
  const headers: Record<string, string> = {
    ...config.headers,
    ...headerParams,
  };

  // Apply auth
  if (config.auth) {
    switch (config.auth.type) {
      case "bearer":
        if (config.auth.token) headers["Authorization"] = `Bearer ${config.auth.token}`;
        break;
      case "api-key":
        if (config.auth.apiKey) {
          headers[config.auth.apiKeyHeader ?? "X-API-Key"] = config.auth.apiKey;
        }
        break;
      case "basic":
        if (config.auth.username && config.auth.password) {
          const encoded = Buffer.from(`${config.auth.username}:${config.auth.password}`).toString("base64");
          headers["Authorization"] = `Basic ${encoded}`;
        }
        break;
    }
  }

  // Build request options
  const fetchOptions: RequestInit = {
    method: tool.method,
    headers,
  };

  if (tool.method !== "GET" && tool.method !== "HEAD" && Object.keys(bodyParams).length > 0) {
    headers["Content-Type"] = tool.requestBodyContentType ?? "application/json";
    fetchOptions.body = JSON.stringify(
      bodyParams["body"] !== undefined && Object.keys(bodyParams).length === 1
        ? bodyParams["body"]
        : bodyParams
    );
  }

  const response = await fetch(fullUrl.toString(), fetchOptions);
  
  const contentType = response.headers.get("content-type") ?? "";
  let result: any;
  
  const text = await response.text();
  if (contentType.includes("application/json")) {
    try {
      result = JSON.parse(text);
    } catch {
      result = text;
    }
  } else {
    result = text;
  }

  if (!response.ok) {
    return {
      error: true,
      status: response.status,
      statusText: response.statusText,
      body: result,
    };
  }

  return result;
}
