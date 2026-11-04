import pageOverridesJson from "../../content/page-overrides.json";
import type { PageOverrides, TextOverride } from "../../content/editor-types";

const overrides = pageOverridesJson as PageOverrides;

export function getTextOverride(id: string): TextOverride | undefined {
  return overrides[id];
}

export function resolveText(
  id: string,
  fallback: string,
): string {
  const override = overrides[id];
  return override && typeof override.value === "string" ? override.value : fallback;
}

function walk(value: unknown, docId: string, segments: string[]): unknown {
  if (typeof value === "string") {
    const id = [docId, ...segments].join(".");
    const override = overrides[id];
    return override && typeof override.value === "string" ? override.value : value;
  }

  if (Array.isArray(value)) {
    return value.map((item, index) => walk(item, docId, [...segments, String(index)]));
  }

  if (value && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      output[key] = walk(child, docId, [...segments, key]);
    }
    return output;
  }

  return value;
}

export function applyDocumentOverrides<T>(document: T, docId: string): T {
  return walk(document, docId, []) as T;
}
