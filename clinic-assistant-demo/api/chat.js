import { chatTurn } from "../lib/brain.js";
import { sanitizeClinic } from "../lib/clinic.js";
import { sanitizeState } from "../lib/tools.js";
import { saveEvents } from "../lib/store.js";
import { readJson, send, rateLimited } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  if (rateLimited(req)) return send(res, 429, { error: "Too many messages. Please wait a minute." });
  try {
    const body = await readJson(req);
    const history = Array.isArray(body.history) ? body.history : [];
    if (!history.length || history.length > 80) return send(res, 400, { error: "Bad history" });
    const clinic = sanitizeClinic(body.clinic);
    const state = sanitizeState(body.state);
    const out = await chatTurn({ history, clinic, state });
    await saveEvents(body.sessionId, "chat", out.events);
    return send(res, 200, { reply: out.reply, chips: out.chips || [], events: out.events, state: out.state, mode: out.mode, safety: out.safety.category });
  } catch (err) {
    console.error("chat error:", err);
    return send(res, err.status === 413 ? 413 : 500, { error: "The assistant had a problem. Please try again." });
  }
}
