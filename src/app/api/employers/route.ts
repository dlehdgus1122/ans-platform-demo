import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/db";

// GET → public employer directory
export async function GET() {
  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ employers: [] });

  const { data, error } = await supabase
    .from("employers")
    .select("id,name,industry,state,city,sponsor,roles,description,website")
    .order("name")
    .limit(500);
  if (error) {
    console.error("Employers fetch failed:", error);
    return NextResponse.json({ error: "Failed to load" }, { status: 500 });
  }
  return NextResponse.json({ employers: data });
}
