import { createHash } from "crypto";
import {
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  writeFile,
} from "fs/promises";
import path from "path";
import { CONTENT_DOCS } from "../registry";

const ROOT = process.cwd();
const EDITOR_DIR = path.join(ROOT, "content", ".editor");
const LOCK_DIR = path.join(EDITOR_DIR, "lock");
const JOURNAL_DIR = path.join(EDITOR_DIR, "journal");
const BACKUP_DIR = path.join(EDITOR_DIR, "backups");

const EXTRA_FILES = [
  "content/page-overrides.json",
  "content/media-assets.json",
  "content/media-occurrences.json",
  "content/media-link-groups.json",
  "content/gallery-visibility.json",
];

export const EDITABLE_FILES = [
  ...CONTENT_DOCS.map((doc) => path.posix.join("content", doc.path)),
  ...EXTRA_FILES,
].sort();

export function editorEnabled(): boolean {
  if (process.env.UPDATE_TOOL_ENABLED === "1") return true;
  return process.env.NODE_ENV === "development";
}

function assertLocalRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? "";
  const referer = request.headers.get("referer") ?? "";
  const loopbackHost =
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]");
  const sameOrigin =
    !origin ||
    origin.startsWith("http://localhost") ||
    origin.startsWith("http://127.0.0.1") ||
    origin.startsWith("http://[::1]");
  const localReferer =
    !referer ||
    referer.startsWith("http://localhost") ||
    referer.startsWith("http://127.0.0.1") ||
    referer.startsWith("http://[::1]");
  return loopbackHost && sameOrigin && localReferer;
}

export function assertEditorAllowed(request: Request): void {
  if (!editorEnabled()) {
    throw new EditorError(403, "Content editor is disabled in this environment");
  }
  if (!assertLocalRequest(request)) {
    throw new EditorError(403, "Content editor mutations are only allowed from localhost");
  }
}

export class EditorError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function sha256(content: string): Promise<string> {
  return createHash("sha256").update(content).digest("hex");
}

export async function computeRevision(): Promise<string> {
  const hash = createHash("sha256");
  for (const file of EDITABLE_FILES) {
    const content = await readFile(path.join(ROOT, file), "utf8").catch(() => "");
    hash.update(file);
    hash.update("\0");
    hash.update(content);
    hash.update("\0");
  }
  return hash.digest("hex");
}

export async function readEditableJson<T>(relPath: string): Promise<T> {
  const fullPath = path.join(ROOT, relPath);
  const raw = await readFile(fullPath, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJsonAtomic(relPath: string, data: unknown): Promise<void> {
  const fullPath = path.join(ROOT, relPath);
  await mkdir(path.dirname(fullPath), { recursive: true });
  const tempPath = `${fullPath}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(tempPath, fullPath);
}

export async function backupFile(relPath: string, revisionBefore: string): Promise<string> {
  const fullPath = path.join(ROOT, relPath);
  const stamp = `${Date.now()}-${revisionBefore.slice(0, 8)}`;
  const safeName = relPath.replace(/\//g, "__");
  const backupPath = path.join(BACKUP_DIR, `${stamp}-${safeName}`);
  await mkdir(BACKUP_DIR, { recursive: true });
  const content = await readFile(fullPath, "utf8").catch(() => "");
  await writeFile(backupPath, content, "utf8");
  return backupPath;
}

export async function appendJournal(entry: unknown): Promise<void> {
  await mkdir(JOURNAL_DIR, { recursive: true });
  const line = `${JSON.stringify(entry)}\n`;
  const journalPath = path.join(JOURNAL_DIR, "journal.jsonl");
  await writeFile(journalPath, line, { encoding: "utf8", flag: "a" });
}

export async function listJournal(): Promise<
  { id: string; revision: string; time: string; summary: string }[]
> {
  await mkdir(JOURNAL_DIR, { recursive: true });
  const journalPath = path.join(JOURNAL_DIR, "journal.jsonl");
  const raw = await readFile(journalPath, "utf8").catch(() => "");
  return raw
    .split("\n")
    .filter(Boolean)
    .map((line, index) => {
      const parsed = JSON.parse(line) as {
        revision: string;
        time: string;
        summary: string;
      };
      return {
        id: `entry-${index + 1}`,
        revision: parsed.revision,
        time: parsed.time,
        summary: parsed.summary,
      };
    })
    .reverse();
}

async function lockAgeMs(): Promise<number> {
  try {
    const info = await stat(LOCK_DIR);
    return Date.now() - info.mtimeMs;
  } catch {
    return Infinity;
  }
}

async function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function acquireLock(): Promise<() => Promise<void>> {
  await mkdir(EDITOR_DIR, { recursive: true });
  const started = Date.now();
  while (Date.now() - started < 5000) {
    try {
      await mkdir(LOCK_DIR);
      return async () => {
        await rm(LOCK_DIR, { recursive: true, force: true });
      };
    } catch {
      const age = await lockAgeMs();
      if (age > 10000) {
        await rm(LOCK_DIR, { recursive: true, force: true }).catch(() => {});
      } else {
        await wait(40);
      }
    }
  }
  throw new EditorError(409, "Could not acquire the editor lock; try again");
}

export async function withLock<T>(
  operation: (revisionBefore: string) => Promise<T>,
): Promise<{ result: T; revisionBefore: string; revisionAfter: string }> {
  const release = await acquireLock();
  try {
    const revisionBefore = await computeRevision();
    const result = await operation(revisionBefore);
    const revisionAfter = await computeRevision();
    return { result, revisionBefore, revisionAfter };
  } finally {
    await release();
  }
}

export async function restoreRevision(revision: string): Promise<void> {
  const backups = await readdir(BACKUP_DIR).catch(() => []);
  const prefix = revision.slice(0, 8);
  const matches = backups.filter((name) => name.includes(prefix));
  if (matches.length === 0) {
    throw new EditorError(404, `No backups found for revision ${revision.slice(0, 8)}`);
  }

  for (const name of matches) {
    const withoutStamp = name.slice(name.indexOf("-", name.indexOf("-") + 1) + 1);
    const relPath = withoutStamp.replace(/__/g, "/");
    const backupPath = path.join(BACKUP_DIR, name);
    const content = await readFile(backupPath, "utf8");
    await writeJsonAtomic(relPath, JSON.parse(content));
  }
}

export { writeJsonAtomic, sha256 };
