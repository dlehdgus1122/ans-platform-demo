import { NextRequest, NextResponse } from "next/server";
import { getSupabase, devStore } from "@/lib/db";
import { notifyStaff } from "@/lib/email";

const ALLOWED_SOURCES = new Set(["visa-check", "employers-notify", "contact"]);

// POST → capture a lead (visa check completion, employer launch notify, contact form)
export async function POST(req: NextRequest) {
  let body: { source?: string; payload?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const source = body.source ?? "";
  if (!ALLOWED_SOURCES.has(source)) {
    return NextResponse.json({ error: "Unknown lead source" }, { status: 400 });
  }

  const lead = { source, payload: body.payload ?? {}, created_at: new Date().toISOString() };

  const supabase = getSupabase();
  if (supabase) {
    const { error } = await supabase.from("leads").insert(lead);
    if (error) {
      return NextResponse.json({ error: "Failed to save" }, { status: 500 });
    }
  } else {
    devStore.leads.push(lead);
  }

  notifyStaff(
    `New lead: ${source}`,
    `<p>Source: <strong>${source}</strong></p><pre>${JSON.stringify(lead.payload, null, 2)
      .replace(/</g, "&lt;")
      .slice(0, 2000)}</pre>`
  ).catch((err) => console.error("Staff notification failed:", err));

  return NextResponse.json({ ok: true });
}
