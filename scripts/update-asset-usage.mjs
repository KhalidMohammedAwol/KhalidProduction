import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const contentDir = path.join(root, "content");
const usage = new Map();
const imagePattern =
  /\/assets\/(?:framerusercontent\.com\/images|app\.framerstatic\.com\/images)\/([A-Za-z0-9_-]+)(?:\.[A-Za-z0-9_-]+)?\.(?:jpe?g|png|webp|svg)/gi;

async function collectJson(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectJson(full)));
    if (entry.isFile() && entry.name.endsWith(".json")) files.push(full);
  }
  return files;
}

function addImages(value, routes) {
  if (typeof value === "string") {
    for (const match of value.matchAll(imagePattern)) {
      const list = usage.get(match[1]) ?? new Set();
      routes.forEach((route) => list.add(route));
      usage.set(match[1], list);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => addImages(item, routes));
    return;
  }
  if (value && typeof value === "object") {
    Object.values(value).forEach((item) => addImages(item, routes));
  }
}

const files = await collectJson(contentDir);
const documents = new Map();
for (const file of files) {
  documents.set(path.relative(contentDir, file).replaceAll(path.sep, "/"), JSON.parse(await readFile(file, "utf8")));
}

for (const [file, data] of documents) {
  if (file === "home.json") addImages(data, ["/"]);
  if (file === "about.json") addImages(data, ["/about"]);
  if (file === "contact.json") addImages(data, ["/contact"]);
  if (file.startsWith("projects/") && data.slug) {
    addImages(data, [`/work/${data.slug}`, "/work"]);
    if (data.slug === "videos" || data.slug === "weddings" || data.slug === "portraits" || data.slug === "events") {
      addImages(data, ["/"]);
    }
  }
  if (file.startsWith("journal/") && data.slug) {
    addImages(data, [`/journal/${data.slug}`, "/journal"]);
    for (const relatedSlug of data.relatedSlugs ?? []) {
      const related = documents.get(`journal/${relatedSlug}.json`);
      if (related) addImages(related.cover, [`/journal/${data.slug}`]);
    }
  }
}

const result = Object.fromEntries(
  [...usage.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([base, routes]) => [base, [...routes].sort()]),
);

await writeFile(
  path.join(root, "lib", "asset-usage.json"),
  `${JSON.stringify(result, null, 2)}\n`,
);
console.log(`Wrote ${Object.keys(result).length} image groups to lib/asset-usage.json`);
