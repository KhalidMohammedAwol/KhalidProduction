import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "In-app rebuilds are retired. Stop the dev server, run `npm run build`, then `npm run start`.",
    },
    { status: 410 },
  );
}
