import { readdir, readFile, stat } from "fs/promises"
import path from "path"
import { NextResponse } from "next/server"
import sharp from "sharp"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const PUBLIC_DIR = path.join(process.cwd(), "public")
const IMAGES_DIR = path.join(
  PUBLIC_DIR,
  "assets",
  "framerusercontent.com",
  "images",
)

const VARIANT_RE = /^(.+)\.([A-Za-z0-9_-]+)\.(jpg|jpeg|png|webp|svg)$/i
const PLAIN_RE = /^(.+)\.(jpg|jpeg|png|webp|svg)$/i

type Variant = {
  file: string
  url: string
  width: number | null
  height: number | null
  ext: string
  bytes: number
}

type Group = {
  base: string
  preview: string
  variants: Variant[]
  routes: string[]
}

function parseFileName(fileName: string): { base: string; variant: string; ext: string } | null {
  const variantMatch = fileName.match(VARIANT_RE)
  if (variantMatch) {
    return { base: variantMatch[1], variant: variantMatch[2], ext: variantMatch[3].toLowerCase() }
  }
  const plainMatch = fileName.match(PLAIN_RE)
  if (plainMatch) {
    return { base: plainMatch[1], variant: "", ext: plainMatch[2].toLowerCase() }
  }
  return null
}

function routeFromFile(file: string): string {
  const rel = path.relative(PUBLIC_DIR, file).split(path.sep).join("/")
  if (rel.endsWith("index.html")) {
    const dir = rel.slice(0, -"index.html".length).replace(/\/$/, "")
    return dir === "" ? "/" : `/${dir}`
  }
  return `/${rel}`
}

async function collectHtmlFiles(dir: string): Promise<string[]> {
  const out: string[] = []
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...(await collectHtmlFiles(full)))
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      out.push(full)
    }
  }
  return out
}

async function readDimensions(filePath: string) {
  try {
    const meta = await sharp(filePath).metadata()
    return { width: meta.width ?? null, height: meta.height ?? null }
  } catch {
    return { width: null, height: null }
  }
}

export async function GET() {
  const entries = await readdir(IMAGES_DIR, { withFileTypes: true })
  const groups = new Map<string, Variant[]>()

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue
    const parsed = parseFileName(entry.name)
    if (!parsed) continue

    const filePath = path.join(IMAGES_DIR, entry.name)
    const [dims, fileStat] = await Promise.all([
      readDimensions(filePath),
      stat(filePath).catch(() => null),
    ])

    const variant: Variant = {
      file: entry.name,
      url: `/assets/framerusercontent.com/images/${entry.name}`,
      width: dims.width,
      height: dims.height,
      ext: parsed.ext,
      bytes: fileStat?.size ?? 0,
    }

    const list = groups.get(parsed.base) ?? []
    list.push(variant)
    groups.set(parsed.base, list)
  }

  const htmlFiles = await collectHtmlFiles(PUBLIC_DIR)
  const htmlContents = new Map<string, string>()
  for (const file of htmlFiles) {
    htmlContents.set(file, await readFile(file, "utf8"))
  }

  const result: Group[] = []
  for (const [base, variants] of groups) {
    variants.sort((a, b) => b.bytes - a.bytes)

    const preview =
      variants.reduce<Variant | null>((best, variant) => {
        if (!best) return variant
        const bestArea = (best.width ?? 0) * (best.height ?? 0)
        const area = (variant.width ?? 0) * (variant.height ?? 0)
        if (area > bestArea) return variant
        if (area === bestArea && variant.bytes > best.bytes) return variant
        return best
      }, null) ?? variants[0]

    const routes: string[] = []
    for (const [file, content] of htmlContents) {
      if (content.includes(base)) routes.push(routeFromFile(file))
    }
    routes.sort()

    result.push({ base, preview: preview.url, variants, routes })
  }

  result.sort((a, b) => a.base.localeCompare(b.base))

  return NextResponse.json({ groups: result, count: result.length })
}
