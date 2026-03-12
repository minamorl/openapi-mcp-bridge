import { describe, it, expect } from "vitest";
import { parseSpec } from "../parser.js";
import { writeFile, mkdtemp, rm } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

describe("parseSpec", () => {
  it("should parse a minimal OpenAPI 3.0 JSON spec from file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "oapi-test-"));
    const specPath = join(dir, "spec.json");
    await writeFile(specPath, JSON.stringify({
      openapi: "3.0.0",
      info: { title: "Test", version: "1.0" },
      paths: {
        "/pets": {
          get: {
            operationId: "listPets",
            summary: "List all pets",
            parameters: [
              { name: "limit", in: "query", schema: { type: "integer" } }
            ],
            responses: { "200": { description: "OK" } }
          }
        }
      }
    }));

    const doc = await parseSpec(specPath);
    expect(doc.openapi).toBe("3.0.0");
    expect(doc.paths?.["/pets"]).toBeDefined();
    await rm(dir, { recursive: true });
  });

  it("should parse YAML spec", async () => {
    const dir = await mkdtemp(join(tmpdir(), "oapi-test-"));
    const specPath = join(dir, "spec.yaml");
    await writeFile(specPath, `
openapi: "3.0.0"
info:
  title: Test
  version: "1.0"
paths:
  /items:
    get:
      operationId: listItems
      responses:
        "200":
          description: OK
`);

    const doc = await parseSpec(specPath);
    expect(doc.openapi).toBe("3.0.0");
    expect(doc.paths?.["/items"]).toBeDefined();
    await rm(dir, { recursive: true });
  });

  it("should resolve $ref references", async () => {
    const dir = await mkdtemp(join(tmpdir(), "oapi-test-"));
    const specPath = join(dir, "spec.json");
    await writeFile(specPath, JSON.stringify({
      openapi: "3.0.0",
      info: { title: "Test", version: "1.0" },
      paths: {
        "/pets": {
          get: {
            operationId: "listPets",
            responses: {
              "200": {
                description: "OK",
                content: {
                  "application/json": {
                    schema: { "$ref": "#/components/schemas/Pet" }
                  }
                }
              }
            }
          }
        }
      },
      components: {
        schemas: {
          Pet: {
            type: "object",
            properties: {
              id: { type: "integer" },
              name: { type: "string" }
            }
          }
        }
      }
    }));

    const doc = await parseSpec(specPath);
    const responseSchema = (doc.paths as any)?.["/pets"]?.get?.responses?.["200"]?.content?.["application/json"]?.schema;
    expect(responseSchema.type).toBe("object");
    expect(responseSchema.properties.id.type).toBe("integer");
    await rm(dir, { recursive: true });
  });

  it("should throw for invalid document", async () => {
    const dir = await mkdtemp(join(tmpdir(), "oapi-test-"));
    const specPath = join(dir, "bad.json");
    await writeFile(specPath, JSON.stringify({ foo: "bar" }));

    await expect(parseSpec(specPath)).rejects.toThrow("Not a valid OpenAPI document");
    await rm(dir, { recursive: true });
  });
});
