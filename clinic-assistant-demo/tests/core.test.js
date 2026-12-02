import test from "node:test";
import assert from "node:assert/strict";
import { freeSlots, isSlotFree, label } from "../lib/slots.js";
import { runTool, emptyState, sanitizeState } from "../lib/tools.js";
import { emergencyByRules } from "../lib/safety.js";
import { DEFAULT_CLINIC, sanitizeClinic } from "../lib/clinic.js";

// Wednesday 2 Dec 2026, 21:30 Cairo (19:30 UTC)
const at = new Date("2026-12-02T19:30:00Z");
const clinic = DEFAULT_CLINIC;

test("slots respect hours, Friday closure and notice", () => {
  const slots = freeSlots(clinic, { minutes: 30, at, limit: 50, days: 7 });
  assert.ok(slots.length > 0);
  for (const s of slots) {
    const dow = new Date(s.slice(0, 10) + "T00:00:00Z").getUTCDay();
    assert.notEqual(dow, 5, "no Friday slots");
    assert.ok(!s.startsWith("2026-12-02"), "nothing left today after 21:30");
  }
});

test("booking takes a slot and blocks double booking", () => {
  const state = emptyState();
  const [slot] = freeSlots(clinic, { minutes: 30, at });
  const r = runTool("book_appointment", { patient_name: "Sara", service_id: "checkup", slot }, { clinic, state, at });
  assert.equal(r.result.ok, true);
  assert.equal(state.bookings.length, 1);
  assert.equal(isSlotFree(clinic, slot, 30, state.bookings, at), false);
  const again = runTool("book_appointment", { patient_name: "Ali", service_id: "checkup", slot }, { clinic, state, at });
  assert.equal(again.result.ok, false);
});

test("invented slots are refused", () => {
  const r = runTool("book_appointment", { patient_name: "X", service_id: "checkup", slot: "2026-12-04T11:00" }, { clinic, state: emptyState(), at });
  assert.equal(r.result.ok, false, "Friday is closed");
});

test("reschedule and cancel", () => {
  const state = emptyState();
  const [a, b] = freeSlots(clinic, { minutes: 30, at });
  const { result } = runTool("book_appointment", { patient_name: "Sara", service_id: "checkup", slot: a }, { clinic, state, at });
  assert.equal(runTool("reschedule_appointment", { booking_id: result.booking_id, new_slot: b }, { clinic, state, at }).result.ok, true);
  assert.equal(state.bookings[0].slot, b);
  assert.equal(runTool("cancel_appointment", { booking_id: result.booking_id }, { clinic, state, at }).result.ok, true);
  assert.equal(isSlotFree(clinic, b, 30, state.bookings, at), true);
});

test("emergency rules catch Arabic, English and Franco", () => {
  assert.ok(emergencyByRules("وشي وارم جامد من امبارح"));
  assert.ok(emergencyByRules("my face is swelling and I can't swallow"));
  assert.ok(emergencyByRules("el dam msh bey2af"));
  assert.ok(!emergencyByRules("بكام تبييض الأسنان؟"));
  assert.ok(!emergencyByRules("I want to book a cleaning"));
});

test("labels in both languages", () => {
  assert.equal(label("2026-12-03T18:30", "en"), "Thu 3 Dec, 6:30 pm");
  assert.match(label("2026-12-03T18:30", "ar"), /الخميس 3 ديسمبر/);
});

test("browser input is sanitized", () => {
  const c = sanitizeClinic({ name: "x".repeat(1000), color: "red", services: [{ name: "A", price: "1", minutes: 999, id: "a b!" }] });
  assert.equal(c.name.length, 300);
  assert.equal(c.color, DEFAULT_CLINIC.color);
  assert.equal(c.services[0].minutes, 30);
  assert.equal(c.services[0].id, "ab");
  assert.deepEqual(sanitizeState({ bookings: [{ slot: "bad" }] }).bookings, []);
});
