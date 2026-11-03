import { readdir, writeFile } from "fs/promises"
import path from "path"
import { NextResponse } from "next/server"
import sharp from "sharp"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const IMAGES_DIR = path.join(
  process.cwd(),
  "public",
  "assets",
  "framerusercontent.com",
  "images",
)

const BASE_RE = /^[A-Za-z0-9_-]+$/
const VARIANT_RE = /^(.+)\.([A-Za-z0-9_-]+)\.(jpg|jpeg|png|webp|svg)$/i
const PLAIN_RE = /^(.+)\.(jpg|jpeg|png|webp|svg)$/i

type Parsed = { base: string; ext: string; name: string }

function parseFileName(fileName: string): Parsed | null {
  const variantMatch = fileName.match(VARIANT_RE)
  if (variantMatch) {
    return { base: variantMatch[1], ext: variantMatch[3].toLowerCase(), name: fileName }
  }
  const plainMatch = fileName.match(PLAIN_RE)
  if (plainMatch) {
    return { base: plainMatch[1], ext: plainMatch[2].toLowerCase(), name: fileName }
  }
  return null
}

async function writeRasterVariant(buffer: Buffer, filePath: string, ext: string) {
  const meta = await sharp(filePath).metadata()
  if (meta.width == null || meta.height == null) {
    throw new Error(`Cannot read dimensions for ${path.basename(filePath)}`)
  }

  let pipeline = sharp(buffer).resize(meta.width, meta.height, { fit: "cover" })

  if (ext === "png") {
    pipeline = pipeline.png()
  } else if (ext === "webp") {
    pipeline = pipeline.webp()
  } else {
    pipeline = pipeline.jpeg()
  }

  await pipeline.toFile(filePath)
}

export async function POST(request: Request) {
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 })
  }

  const base = String(formData.get("base") ?? "")
  const file = formData.get("file")

  if (!BASE_RE.test(base)) {
    return NextResponse.json({ error: "Invalid base name" }, { status: 400 })
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  if (buffer.length === 0) {
    return NextResponse.json({ error: "Uploaded file is empty" }, { status: 400 })
  }

  const entries = await readdir(IMAGES_DIR, { withFileTypes: true })
  const targets: Parsed[] = []
  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue
    const parsed = parseFileName(entry.name)
    if (parsed && parsed.base === base) targets.push(parsed)
  }

  if (targets.length === 0) {
    return NextResponse.json({ error: `No image group found for base "${base}"` }, { status: 400 })
  }

  const isSvg = targets.some((target) => target.ext === "svg")
  const replaced: string[] = []

  for (const target of targets) {
    const filePath = path.join(IMAGES_DIR, target.name)

    if (isSvg) {
      await writeFile(filePath, buffer)
    } else {
      await writeRasterVariant(buffer, filePath, target.ext)
    }

    replaced.push(`/assets/framerusercontent.com/images/${target.name}`)
  }

  return NextResponse.json({ ok: true, base, kind: isSvg ? "svg" : "raster", replaced })
}
