import { readFile } from "fs/promises";
import { parse as parseYaml } from "yaml";
import type { OpenAPIV3, OpenAPIV3_1 } from "openapi-types";

export type OpenAPIDocument = OpenAPIV3.Document | OpenAPIV3_1.Document;

export async function parseSpec(source: string): Promise<OpenAPIDocument> {
  let raw: string;
  
  if (source.startsWith("http://") || source.startsWith("https://")) {
    const res = await fetch(source);
    if (!res.ok) throw new Error(`Failed to fetch spec: ${res.status} ${res.statusText}`);
    raw = await res.text();
  } else {
    raw = await readFile(source, "utf-8");
  }

  let doc: any;
  try {
    doc = JSON.parse(raw);
  } catch {
    doc = parseYaml(raw);
  }

  if (!doc?.openapi && !doc?.swagger) {
    throw new Error("Not a valid OpenAPI document");
  }

  resolveRefs(doc, doc);
  return doc as OpenAPIDocument;
}

function resolveRefs(node: any, root: any): any {
  if (node === null || node === undefined || typeof node !== "object") return node;
  
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      node[i] = resolveRefs(node[i], root);
    }
    return node;
  }

  if (node.$ref && typeof node.$ref === "string") {
    const resolved = resolveJsonPointer(root, node.$ref);
    if (resolved !== undefined) {
      return resolveRefs(resolved, root);
    }
    return node;
  }

  for (const key of Object.keys(node)) {
    node[key] = resolveRefs(node[key], root);
  }
  return node;
}

function resolveJsonPointer(root: any, ref: string): any {
  if (!ref.startsWith("#/")) return undefined;
  const parts = ref.slice(2).split("/").map(p => p.replace(/~1/g, "/").replace(/~0/g, "~"));
  let current = root;
  for (const part of parts) {
    if (current === undefined || current === null) return undefined;
    current = current[part];
  }
  return structuredClone(current);
}
