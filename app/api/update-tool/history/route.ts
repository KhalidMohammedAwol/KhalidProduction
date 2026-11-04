import { NextResponse } from "next/server";
import {
  editorEnabled,
  listJournal,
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
  return NextResponse.json({ entries: await listJournal() });
}
