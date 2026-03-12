import { describe, it, expect } from "vitest";
import { mapOperationsToTools } from "../mapper.js";
import type { OpenAPIDocument } from "../parser.js";

function makeDoc(paths: any): OpenAPIDocument {
  return {
    openapi: "3.0.0",
    info: { title: "Test", version: "1.0" },
    paths,
  } as OpenAPIDocument;
}

describe("mapOperationsToTools", () => {
  it("should map a simple GET operation", () => {
    const doc = makeDoc({
      "/pets": {
        get: {
          operationId: "listPets",
          summary: "List all pets",
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer" }, description: "Max items" }
          ],
          responses: { "200": { description: "OK" } }
        }
      }
    });

    const tools = mapOperationsToTools(doc);
    expect(tools).toHaveLength(1);
    expect(tools[0].name).toBe("listPets");
    expect(tools[0].method).toBe("GET");
    expect(tools[0].pathTemplate).toBe("/pets");
    expect(tools[0].inputSchema.properties.limit).toBeDefined();
    expect(tools[0].inputSchema.properties.limit.type).toBe("integer");
  });

  it("should map POST with requestBody", () => {
    const doc = makeDoc({
      "/pets": {
        post: {
          operationId: "createPet",
          summary: "Create a pet",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    tag: { type: "string" }
                  },
                  required: ["name"]
                }
              }
            }
          },
          responses: { "201": { description: "Created" } }
        }
      }
    });

    const tools = mapOperationsToTools(doc);
    expect(tools).toHaveLength(1);
    expect(tools[0].name).toBe("createPet");
    expect(tools[0].inputSchema.properties.name.type).toBe("string");
    expect(tools[0].inputSchema.required).toContain("name");
    expect(tools[0].requestBodyContentType).toBe("application/json");
  });

  it("should generate tool name from method+path when no operationId", () => {
    const doc = makeDoc({
      "/users/{userId}/posts": {
        get: {
          responses: { "200": { description: "OK" } }
        }
      }
    });

    const tools = mapOperationsToTools(doc);
    expect(tools[0].name).toBe("get_users_userid_posts");
  });

  it("should map path parameters", () => {
    const doc = makeDoc({
      "/pets/{petId}": {
        get: {
          operationId: "getPet",
          parameters: [
            { name: "petId", in: "path", required: true, schema: { type: "integer" } }
          ],
          responses: { "200": { description: "OK" } }
        }
      }
    });

    const tools = mapOperationsToTools(doc);
    expect(tools[0].parameters[0]).toEqual({
      name: "petId",
      in: "path",
      required: true,
    });
    expect(tools[0].inputSchema.required).toContain("petId");
  });

  it("should handle multiple methods on same path", () => {
    const doc = makeDoc({
      "/pets": {
        get: { operationId: "listPets", responses: { "200": { description: "OK" } } },
        post: { operationId: "createPet", responses: { "201": { description: "Created" } } },
      }
    });

    const tools = mapOperationsToTools(doc);
    expect(tools).toHaveLength(2);
    expect(tools.map(t => t.name)).toContain("listPets");
    expect(tools.map(t => t.name)).toContain("createPet");
  });
});
