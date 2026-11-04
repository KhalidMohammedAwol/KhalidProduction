import { NextResponse } from "next/server";
import {
  appendJournal,
  assertEditorAllowed,
  computeRevision,
  EditorError,
  restoreRevision,
  withLock,
} from "../../../../lib/editor/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertEditorAllowed(request);
  } catch (error) {
    return errorResponse(error);
  }

  let body: { revision?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON body" }, { status: 400 });
  }

  const revision = typeof body.revision === "string" ? body.revision : "";
  if (!revision) {
    return NextResponse.json({ error: "Missing revision" }, { status: 400 });
  }

  try {
    const { result } = await withLock(async (revisionBefore) => {
      await restoreRevision(revision);
      return revisionBefore;
    });
    const newRevision = await computeRevision();
    await appendJournal({
      revision: newRevision,
      previousRevision: result,
      time: new Date().toISOString(),
      summary: `Restored to ${revision.slice(0, 8)}`,
    });
    return NextResponse.json({ ok: true, revision: newRevision });
  } catch (error) {
    return errorResponse(error);
  }
}

function errorResponse(error: unknown) {
  if (error instanceof EditorError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Restore failed" },
    { status: 500 },
  );
}
