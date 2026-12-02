// Runs the live brain against a fake Claude API to check the tool loop and safety
// wiring without spending money. It does not judge reply quality.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

const requests = [];
const server = http.createServer(async (req, res) => {
  let body = ""; for await (const c of req) body += c;
  const j = JSON.parse(body); requests.push(j);
  const reply = (content, stop_reason) => res.end(JSON.stringify({ id: "msg_x", type: "message", role: "assistant", model: j.model, content, stop_reason, usage: { input_tokens: 1, output_tokens: 1 } }));
  res.setHeader("content-type", "application/json");
  if (j.output_config?.format) {
    const text = JSON.stringify(j.messages[0].content).includes("hurts") ? { category: "clinical", summary: "Tooth pain" } : { category: "admin", summary: "" };
    return reply([{ type: "text", text: JSON.stringify(text) }], "end_turn");
  }
  const last = j.messages.at(-1);
  const results = Array.isArray(last.content) ? last.content.filter((b) => b.type === "tool_result") : [];
  if (!results.length) {
    return reply([{ type: "thinking", thinking: "", signature: "s" }, { type: "tool_use", id: "t1", name: "get_available_slots", input: { service_id: "checkup", part_of_day: "any" } }], "tool_use");
  }
  const r = JSON.parse(results[0].content);
  if (r.slots) return reply([{ type: "tool_use", id: "t2", name: "book_appointment", input: { patient_name: "Sara", service_id: "checkup", slot: r.slots[0].slot } }], "tool_use");
  return reply([{ type: "text", text: `تمام يا سارة ✅ اتحجزلك ${r.slot_ar}` }], "end_turn");
});

test("live tool loop books and reports events", async () => {
  await new Promise((r) => server.listen(0, r));
  process.env.ANTHROPIC_API_KEY = "test";
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${server.address().port}`;
  const { chatTurn } = await import("../lib/brain.js");
  const { DEFAULT_CLINIC } = await import("../lib/clinic.js");
  const { emptyState } = await import("../lib/tools.js");
  const state = emptyState();
  const out = await chatTurn({ history: [{ role: "user", text: "عايز أحجز كشف" }], clinic: DEFAULT_CLINIC, state });
  assert.equal(out.mode, "live");
  assert.match(out.reply, /اتحجزلك/);
  assert.equal(state.bookings.length, 1);
  assert.ok(out.events.some((e) => e.label === "Booked"));
  const chat = requests.find((r) => !r.output_config?.format);
  assert.equal(chat.fallbacks, "default");
  assert.ok(chat.messages.some((m) => m.role === "system"), "turn note sent as system message");
  assert.equal(requests[0].model, "claude-haiku-5-5", "safety check runs first");

  requests.length = 0;
  const out2 = await chatTurn({ history: [{ role: "user", text: "my tooth hurts, what can I take?" }], clinic: DEFAULT_CLINIC, state: emptyState() });
  assert.ok(out2.events.some((e) => e.kind === "safety"));
  assert.ok(out2.events.some((e) => e.kind === "staff"));
  const note = requests.find((r) => !r.output_config?.format).messages.find((m) => m.role === "system");
  assert.match(note.content, /SAFETY/);
  server.close();
});
