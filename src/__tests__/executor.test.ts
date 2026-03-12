import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { executeApiCall } from "../executor.js";
import type { MappedTool } from "../mapper.js";

describe("executeApiCall", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("should make a GET request with query params", async () => {
    const mockResponse = {
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => [{ id: 1, name: "Fido" }],
      text: async () => JSON.stringify([{ id: 1, name: "Fido" }]),
    };
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse as any);

    const tool: MappedTool = {
      name: "listPets",
      description: "List pets",
      inputSchema: {},
      method: "GET",
      pathTemplate: "/pets",
      parameters: [{ name: "limit", in: "query", required: false }],
    };

    const result = await executeApiCall(tool, { limit: 10 }, { baseUrl: "https://api.example.com" });
    
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://api.example.com/pets?limit=10",
      expect.objectContaining({ method: "GET" })
    );
    expect(result).toEqual([{ id: 1, name: "Fido" }]);
  });

  it("should substitute path parameters", async () => {
    const mockResponse = {
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ id: 42, name: "Rex" }),
      text: async () => JSON.stringify({ id: 42, name: "Rex" }),
    };
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse as any);

    const tool: MappedTool = {
      name: "getPet",
      description: "Get pet",
      inputSchema: {},
      method: "GET",
      pathTemplate: "/pets/{petId}",
      parameters: [{ name: "petId", in: "path", required: true }],
    };

    await executeApiCall(tool, { petId: 42 }, { baseUrl: "https://api.example.com" });
    
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://api.example.com/pets/42",
      expect.anything()
    );
  });

  it("should send JSON body for POST", async () => {
    const mockResponse = {
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ id: 1, name: "Buddy" }),
      text: async () => JSON.stringify({ id: 1, name: "Buddy" }),
    };
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse as any);

    const tool: MappedTool = {
      name: "createPet",
      description: "Create pet",
      inputSchema: {},
      method: "POST",
      pathTemplate: "/pets",
      parameters: [],
      requestBodyContentType: "application/json",
    };

    await executeApiCall(tool, { name: "Buddy", tag: "dog" }, { baseUrl: "https://api.example.com" });

    const fetchCall = vi.mocked(globalThis.fetch).mock.calls[0];
    expect(JSON.parse(fetchCall[1]?.body as string)).toEqual({ name: "Buddy", tag: "dog" });
  });

  it("should apply bearer auth", async () => {
    const mockResponse = {
      ok: true,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({}),
      text: async () => "{}",
    };
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse as any);

    const tool: MappedTool = {
      name: "test",
      description: "test",
      inputSchema: {},
      method: "GET",
      pathTemplate: "/secure",
      parameters: [],
    };

    await executeApiCall(tool, {}, {
      baseUrl: "https://api.example.com",
      auth: { type: "bearer", token: "my-token" },
    });

    const fetchCall = vi.mocked(globalThis.fetch).mock.calls[0];
    expect((fetchCall[1]?.headers as any)?.["Authorization"]).toBe("Bearer my-token");
  });

  it("should return error object for non-OK response", async () => {
    const mockResponse = {
      ok: false,
      status: 404,
      statusText: "Not Found",
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ message: "Pet not found" }),
      text: async () => JSON.stringify({ message: "Pet not found" }),
    };
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse as any);

    const tool: MappedTool = {
      name: "getPet",
      description: "Get pet",
      inputSchema: {},
      method: "GET",
      pathTemplate: "/pets/{petId}",
      parameters: [{ name: "petId", in: "path", required: true }],
    };

    const result = await executeApiCall(tool, { petId: 999 }, { baseUrl: "https://api.example.com" });
    expect(result.error).toBe(true);
    expect(result.status).toBe(404);
  });
});
