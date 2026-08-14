import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Supabase is used when env vars are set; otherwise an in-memory dev store keeps
// the app fully functional locally (data is lost on server restart).

let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Needs the secret (service role) key — the publishable/anon key is blocked
  // by RLS since these tables are only accessed from server API routes.
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key) : null;
  return client;
}

export interface Booking {
  slot_start: string; // UTC ISO instant, unique
  name: string;
  email: string;
  phone?: string;
  topic?: string;
  visa_result?: unknown;
  meet_link?: string | null;
  created_at: string;
}

export interface Lead {
  source: string;
  payload: unknown;
  created_at: string;
}

interface DevStore {
  bookings: Map<string, Booking>;
  leads: Lead[];
}

// survive Next.js dev HMR via globalThis
const g = globalThis as unknown as { __ansDevStore?: DevStore };
export const devStore: DevStore = (g.__ansDevStore ??= {
  bookings: new Map(),
  leads: [],
});
