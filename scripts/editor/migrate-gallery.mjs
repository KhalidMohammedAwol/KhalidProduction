import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..", "..");
const projectsDir = path.join(repoRoot, "content", "projects");
const contentDir = path.join(repoRoot, "content");

const PROJECT_FILES = [
  "videos.json",
  "weddings.json",
  "portraits.json",
  "events.json",
  "indoor-season.json",
  "lifeguard-blue.json",
];

const SLOT_COUNT = 20;

function assetIdFor(src) {
  const hash = createHash("sha1").update(src).digest("hex").slice(0, 12);
  return `asset-${hash}`;
}

function slotIdFor(slug, index) {
  return `${slug}-g${String(index + 1).padStart(3, "0")}`;
}

function occurrenceIdFor(slug, slotId) {
  return `project:${slug}:gallery:${slotId}`;
}

function occurrencePrefix(slug) {
  return `project:${slug}:gallery:`;
}

async function buildTargets() {
  const assets = new Map();
  const occurrences = new Map();
  const report = [];

  for (const fileName of PROJECT_FILES) {
    const filePath = path.join(projectsDir, fileName);
    const project = JSON.parse(await readFile(filePath, "utf8"));
    const slug = project.slug;
    const gallery = Array.isArray(project.gallery) ? project.gallery : [];

    if (gallery.length === 0) {
      report.push({ slug, existing: 0, galleryEntries: 0, message: "empty gallery; no slots materialized" });
      continue;
    }

    for (let index = 0; index < SLOT_COUNT; index += 1) {
      const source = gallery[index % gallery.length];
      const assetId = assetIdFor(source.src);
      const slotId = slotIdFor(slug, index);
      const occurrenceId = occurrenceIdFor(slug, slotId);

      if (!assets.has(assetId)) {
        const asset = { id: assetId, kind: "image", src: source.src };
        if (typeof source.width === "number") asset.width = source.width;
        if (typeof source.height === "number") asset.height = source.height;
        assets.set(assetId, asset);
      }

      occurrences.set(occurrenceId, {
        id: occurrenceId,
        assetId,
        alt: typeof source.alt === "string" ? source.alt : "",
        position: typeof source.position === "string" ? source.position : undefined,
      });
    }

    report.push({ slug, galleryEntries: gallery.length, slots: SLOT_COUNT });
  }

  return { assets, occurrences, report };
}

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error && error.code === "ENOENT") return fallback;
    throw error;
  }
}

function compare(expected, current) {
  const addedAssets = [];
  const addedOccurrences = [];

  for (const [id, asset] of expected.assets) {
    if (!current.assets.some((item) => item.id === id)) addedAssets.push(asset);
  }
  for (const [id, occurrence] of expected.occurrences) {
    if (!(id in current.occurrences)) addedOccurrences.push(occurrence);
  }

  return { addedAssets, addedOccurrences };
}

function merge(currentAssets, currentOccurrences, expected) {
  const assetIds = new Set(currentAssets.map((asset) => asset.id));
  for (const [id, asset] of expected.assets) {
    if (!assetIds.has(id)) {
      currentAssets.push(asset);
      assetIds.add(id);
    }
  }

  for (const [id, occurrence] of expected.occurrences) {
    if (!(id in currentOccurrences)) {
      currentOccurrences[id] = occurrence;
    }
  }
}

function detectMigrated(occurrences, slug) {
  const prefix = occurrencePrefix(slug);
  const count = Object.keys(occurrences).filter((id) => id.startsWith(prefix)).length;
  return { count, complete: count === SLOT_COUNT };
}

async function main() {
  const mode = process.argv[2] ?? "--check";
  if (mode !== "--check" && mode !== "--write") {
    console.error('Usage: node scripts/editor/migrate-gallery.mjs [--check|--write]');
    process.exit(2);
  }

  const target = await buildTargets();
  const assetsPath = path.join(contentDir, "media-assets.json");
  const occurrencesPath = path.join(contentDir, "media-occurrences.json");
  const linkGroupsPath = path.join(contentDir, "media-link-groups.json");

  const currentAssets = await readJson(assetsPath, []);
  const currentOccurrences = await readJson(occurrencesPath, {});
  const currentLinkGroups = await readJson(linkGroupsPath, []);

  const diff = compare(target, { assets: currentAssets, occurrences: currentOccurrences });
  const hasChanges = diff.addedAssets.length > 0 || diff.addedOccurrences.length > 0;

  console.log("Gallery migration report");
  console.log("------------------------");
  for (const row of target.report) {
    const migrated = detectMigrated(currentOccurrences, row.slug);
    console.log(
      `${row.slug}: ${row.galleryEntries ?? 0} gallery entries -> ${migrated.count}/${SLOT_COUNT} occurrences (complete: ${migrated.complete})`,
    );
  }
  console.log(
    `Assets to add: ${diff.addedAssets.length}; occurrences to add: ${diff.addedOccurrences.length}`,
  );

  if (mode === "--check") {
    process.exit(hasChanges ? 1 : 0);
  }

  if (!hasChanges) {
    console.log("Already migrated; nothing to write.");
    return;
  }

  merge(currentAssets, currentOccurrences, target);
  const incomplete = target.report.filter(
    (row) => row.galleryEntries > 0 && detectMigrated(currentOccurrences, row.slug).count !== SLOT_COUNT,
  );
  if (incomplete.length > 0) {
    throw new Error(
      `Refusing to write: incomplete galleries after merge: ${incomplete
        .map((row) => row.slug)
        .join(", ")}`,
    );
  }

  const sortedAssets = [...currentAssets].sort((a, b) => a.id.localeCompare(b.id));

  await writeFile(assetsPath, `${JSON.stringify(sortedAssets, null, 2)}\n`);
  await writeFile(occurrencesPath, `${JSON.stringify(currentOccurrences, null, 2)}\n`);
  if (currentLinkGroups.length === 0) {
    await writeFile(linkGroupsPath, "[]\n");
  }

  console.log(
    `Wrote ${sortedAssets.length} assets and ${Object.keys(currentOccurrences).length} occurrences.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
