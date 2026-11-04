import { NextResponse } from "next/server";
import { buildCatalog } from "../../../../lib/editor/catalog";
import {
  computeRevision,
  editorEnabled,
} from "../../../../lib/editor/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!editorEnabled()) {
    return NextResponse.json(
      { error: "Content editor is disabled in this environment" },
      { status: 403 },
    );
  }

  const catalog = await buildCatalog();
  catalog.revision = await computeRevision();
  return NextResponse.json(catalog);
}
