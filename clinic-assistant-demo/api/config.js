import { send } from "../lib/http.js";
import { storeEnabled } from "../lib/store.js";
import { DEFAULT_CLINIC } from "../lib/clinic.js";

export default function handler(req, res) {
  return send(res, 200, {
    live: Boolean(process.env.ANTHROPIC_API_KEY),
    voiceAgentId: process.env.ELEVENLABS_AGENT_ID || "",
    store: storeEnabled(),
    clinic: DEFAULT_CLINIC,
  });
}
