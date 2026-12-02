// Optional: copies demo activity (bookings, handoffs, leads) into Supabase so
// you can show a clinic owner a real dashboard table. If SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY are not set, this does nothing and the demo still works.
// Only fictional demo data should ever be sent here.

import { createClient } from "@supabase/supabase-js";

let sb = null;
function db() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  sb ??= createClient(url, key, { auth: { persistSession: false } });
  return sb;
}

export const storeEnabled = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function saveEvents(sessionId, channel, events) {
  const client = db();
  if (!client || !events.length) return;
  const rows = events.map((e) => ({
    session_id: String(sessionId || "").slice(0, 40),
    channel,
    kind: e.kind,
    label: e.label,
    detail: e.text,
    booking: e.booking || null,
  }));
  const { error } = await client.from("demo_events").insert(rows);
  if (error) console.error("supabase insert failed:", error.message);
}
