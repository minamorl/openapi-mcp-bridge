import type { OpenAPIV3 } from "openapi-types";
import type { OpenAPIDocument } from "./parser.js";

export interface MappedTool {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
  method: string;
  pathTemplate: string;
  parameters: ParameterMapping[];
  requestBodyContentType?: string;
}

export interface ParameterMapping {
  name: string;
  in: "path" | "query" | "header" | "cookie";
  required: boolean;
}

export function mapOperationsToTools(doc: OpenAPIDocument): MappedTool[] {
  const tools: MappedTool[] = [];
  const paths = doc.paths ?? {};

  for (const [path, pathItem] of Object.entries(paths)) {
    if (!pathItem) continue;
    const methods = ["get", "post", "put", "patch", "delete", "head", "options"] as const;

    for (const method of methods) {
      const operation = (pathItem as any)[method] as OpenAPIV3.OperationObject | undefined;
      if (!operation) continue;

      const toolName = operation.operationId ?? sanitizeToolName(`${method}_${path}`);
      const description = operation.summary ?? operation.description ?? `${method.toUpperCase()} ${path}`;

      const properties: Record<string, any> = {};
      const required: string[] = [];
      const parameterMappings: ParameterMapping[] = [];

      // Map parameters (path, query, header)
      const params = (operation.parameters ?? []) as OpenAPIV3.ParameterObject[];
      for (const param of params) {
        if (!param.name) continue;
        properties[param.name] = {
          ...(param.schema ?? { type: "string" }),
          description: param.description,
        };
        if (param.required) required.push(param.name);
        parameterMappings.push({
          name: param.name,
          in: param.in as ParameterMapping["in"],
          required: param.required ?? false,
        });
      }

      // Map requestBody
      let requestBodyContentType: string | undefined;
      const requestBody = operation.requestBody as OpenAPIV3.RequestBodyObject | undefined;
      if (requestBody?.content) {
        const jsonContent = requestBody.content["application/json"];
        if (jsonContent?.schema) {
          const schema = jsonContent.schema as OpenAPIV3.SchemaObject;
          requestBodyContentType = "application/json";
          
          if (schema.type === "object" && schema.properties) {
            for (const [propName, propSchema] of Object.entries(schema.properties)) {
              properties[propName] = propSchema;
            }
            if (schema.required) {
              required.push(...schema.required);
            }
          } else {
            // Wrap non-object body in a 'body' parameter
            properties["body"] = schema;
            if (requestBody.required) required.push("body");
          }
        }
      }

      tools.push({
        name: toolName,
        description,
        inputSchema: {
          type: "object",
          properties,
          required: required.length > 0 ? required : undefined,
        },
        method: method.toUpperCase(),
        pathTemplate: path,
        parameters: parameterMappings,
        requestBodyContentType,
      });
    }
  }

  return tools;
}

function sanitizeToolName(raw: string): string {
  return raw
    .replace(/[{}]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .toLowerCase();
}
