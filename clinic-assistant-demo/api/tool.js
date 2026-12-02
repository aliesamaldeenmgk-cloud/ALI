// Used by the voice agent: when the ElevenLabs agent wants to check slots or
// book during a call, the page calls this endpoint so voice and chat share one calendar.
import { runTool } from "../lib/tools.js";
import { sanitizeClinic } from "../lib/clinic.js";
import { sanitizeState } from "../lib/tools.js";
import { saveEvents } from "../lib/store.js";
import { readJson, send, rateLimited } from "../lib/http.js";

const VOICE_TOOLS = new Set(["get_available_slots", "book_appointment", "reschedule_appointment", "cancel_appointment", "hand_off_to_staff", "save_lead"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  if (rateLimited(req, 40)) return send(res, 429, { error: "Too many requests" });
  try {
    const body = await readJson(req);
    if (!VOICE_TOOLS.has(body.name)) return send(res, 400, { error: "Unknown tool" });
    const clinic = sanitizeClinic(body.clinic);
    const state = sanitizeState(body.state);
    const input = body.input && typeof body.input === "object" ? body.input : {};
    if (body.name === "get_available_slots" && !input.part_of_day) input.part_of_day = "any";
    const out = runTool(body.name, input, { clinic, state });
    await saveEvents(body.sessionId, "voice", out.events);
    return send(res, 200, { result: out.result, events: out.events, state });
  } catch (err) {
    console.error("tool error:", err);
    return send(res, 500, { error: "Tool failed" });
  }
}
