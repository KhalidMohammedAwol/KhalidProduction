import { spawn } from "child_process"
import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST() {
  const output = await new Promise<string>((resolve, reject) => {
    const child = spawn("npm", ["run", "build"], {
      cwd: process.cwd(),
      env: process.env,
      shell: false,
    })

    let stdout = ""
    let stderr = ""
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString()
    })
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString()
    })
    child.on("error", (error) => {
      reject(error)
    })
    child.on("close", (code) => {
      resolve(JSON.stringify({ ok: code === 0, code, output: `${stdout}\n${stderr}`.trim() }))
    })
  })

  return new NextResponse(output, {
    headers: { "Content-Type": "application/json" },
  })
}
