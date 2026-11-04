import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RECIPIENT = process.env.CONTACT_EMAIL || "cowad2@gmail.com";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
}

function validate(payload: ContactPayload): { name: string; email: string; message: string } {
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";

  if (name.length < 1 || name.length > 100) {
    throw new Error("Please enter a name.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    throw new Error("Please enter a valid email address.");
  }
  if (message.length < 1 || message.length > 5000) {
    throw new Error("Please enter a message.");
  }

  return { name, email, message };
}

async function storeLocally(entry: ContactPayload & { time: string }) {
  const dir = path.join(process.cwd(), "content", ".contact-submissions");
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `${Date.now()}.json`);
  await writeFile(file, `${JSON.stringify(entry, null, 2)}\n`, "utf8");
}

export async function POST(request: Request) {
  let payload: ContactPayload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  let details: { name: string; email: string; message: string };
  try {
    details = validate(payload);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid submission" },
      { status: 400 },
    );
  }

  const smtpHost = process.env.CONTACT_SMTP_HOST;
  if (!smtpHost) {
    await storeLocally({ ...details, time: new Date().toISOString() });
    return NextResponse.json({ ok: true, delivered: false });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.CONTACT_SMTP_PORT || 587),
      secure: process.env.CONTACT_SMTP_SECURE === "true",
      auth: {
        user: process.env.CONTACT_SMTP_USER,
        pass: process.env.CONTACT_SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.CONTACT_SMTP_FROM || process.env.CONTACT_SMTP_USER,
      to: RECIPIENT,
      replyTo: { name: details.name, address: details.email },
      subject: `New inquiry from ${details.name}`,
      text: `Name: ${details.name}\nEmail: ${details.email}\n\n${details.message}`,
    });

    return NextResponse.json({ ok: true, delivered: true });
  } catch (error) {
    console.error("Contact email failed:", error);
    return NextResponse.json(
      { error: "Could not send your message right now. Please try again." },
      { status: 500 },
    );
  }
}
