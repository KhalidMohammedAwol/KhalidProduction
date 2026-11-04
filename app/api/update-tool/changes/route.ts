import { NextResponse } from "next/server";
import {
  applyChanges,
  type ChangeOperation,
} from "../../../../lib/editor/server/operations";
import {
  appendJournal,
  assertEditorAllowed,
  EditorError,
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

  let body: { revision?: unknown; operations?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON body" }, { status: 400 });
  }

  const revision = typeof body.revision === "string" ? body.revision : "";
  const operations = body.operations as ChangeOperation[];

  try {
    const { result, revisionBefore, revisionAfter } = await withLock(() =>
      applyChanges(revision, operations),
    );
    await appendJournal({
      revision: revisionAfter,
      previousRevision: revisionBefore,
      time: new Date().toISOString(),
      summary: `${operations.length} change${operations.length === 1 ? "" : "s"}`,
    });
    return NextResponse.json({
      ok: true,
      revision: result.revision,
      affected: result.affected,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

function errorResponse(error: unknown) {
  if (error instanceof EditorError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Unexpected write failure" },
    { status: 500 },
  );
}
