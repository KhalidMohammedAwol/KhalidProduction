import { randomUUID } from "crypto";
import { mkdir } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import type { MediaAsset } from "../../../../content/editor-types";
import {
  assertEditorAllowed,
  backupFile,
  EditorError,
  readEditableJson,
  withLock,
  writeJsonAtomic,
} from "../../../../lib/editor/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_DIMENSION = 12000;

const FORMATS: Record<string, "jpeg" | "png" | "webp"> = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  try {
    assertEditorAllowed(request);
  } catch (error) {
    return errorResponse(error);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data" },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    return NextResponse.json({ error: "Upload is empty or too large" }, { status: 413 });
  }

  const format = FORMATS[file.type];
  if (!format) {
    return NextResponse.json(
      { error: "Only JPEG, PNG and WebP uploads are supported" },
      { status: 422 },
    );
  }

  let metadata: { width?: number; height?: number };
  try {
    metadata = await sharp(buffer, { animated: false }).metadata();
  } catch {
    return NextResponse.json({ error: "Invalid image data" }, { status: 422 });
  }

  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  if (
    width <= 0 ||
    height <= 0 ||
    width > MAX_DIMENSION ||
    height > MAX_DIMENSION
  ) {
    return NextResponse.json({ error: "Image dimensions are unsupported" }, { status: 422 });
  }

  const id = `asset-${randomUUID()}`;
  const extension = format === "jpeg" ? "jpg" : format;
  const fileName = `${id}.${extension}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const filePath = path.join(uploadsDir, fileName);

  try {
    await mkdir(uploadsDir, { recursive: true });
    let pipeline = sharp(buffer, { animated: false }).rotate();
    if (format === "jpeg") pipeline = pipeline.jpeg({ quality: 90 });
    else if (format === "png") pipeline = pipeline.png();
    else pipeline = pipeline.webp({ quality: 90 });
    await pipeline.toFile(filePath);
  } catch {
    return NextResponse.json({ error: "Could not process the image" }, { status: 422 });
  }

  const asset: MediaAsset = {
    id,
    kind: "image",
    src: `/uploads/${fileName}`,
    width,
    height,
    originalName: file.name,
  };

  try {
    const { result } = await withLock(async (revisionBefore) => {
      const assets = await readEditableJson<MediaAsset[]>("content/media-assets.json");
      assets.push(asset);
      await backupFile("content/media-assets.json", revisionBefore);
      await writeJsonAtomic("content/media-assets.json", assets);
      return asset;
    });
    return NextResponse.json({ ok: true, asset: publicAsset(result) });
  } catch (error) {
    return errorResponse(error);
  }
}

function publicAsset(asset: MediaAsset) {
  return {
    id: asset.id,
    src: asset.src,
    width: asset.width,
    height: asset.height,
  };
}

function errorResponse(error: unknown) {
  if (error instanceof EditorError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Upload failed" },
    { status: 500 },
  );
}
