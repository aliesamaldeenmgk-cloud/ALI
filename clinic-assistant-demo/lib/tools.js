// The actions the assistant can take for the clinic. Chat (Claude) and voice
// (ElevenLabs) both call these same functions, so a booking made by phone shows
// up in the same calendar as one made on WhatsApp.

import { freeSlots, isSlotFree, isValidSlot, label, nowLocalString } from "./slots.js";

export const TOOL_DEFS = [
  {
    name: "get_available_slots",
    description:
      "Look up real free appointment times. Always call this before offering times; never invent times. " +
      "Returns up to 6 slots as local clinic times (YYYY-MM-DDTHH:MM) with English and Arabic labels.",
    input_schema: {
      type: "object",
      properties: {
        service_id: { type: "string", description: "Service id from the clinic's service list." },
        day: { type: "string", description: "Optional. A specific date YYYY-MM-DD the patient asked for." },
        part_of_day: { type: "string", enum: ["any", "morning", "afternoon", "evening"] },
      },
      required: ["service_id", "part_of_day"],
      additionalProperties: false,
    },
  },
  {
    name: "book_appointment",
    description:
      "Book a slot after the patient has clearly chosen it and given a name. Only book slots returned by get_available_slots.",
    input_schema: {
      type: "object",
      properties: {
        patient_name: { type: "string" },
        service_id: { type: "string" },
        slot: { type: "string", description: "YYYY-MM-DDTHH:MM exactly as returned by get_available_slots." },
        phone: { type: "string", description: "Optional. Only if the patient gave it." },
      },
      required: ["patient_name", "service_id", "slot"],
      additionalProperties: false,
    },
  },
  {
    name: "reschedule_appointment",
    description: "Move an existing booking to a new free slot the patient chose.",
    input_schema: {
      type: "object",
      properties: {
        booking_id: { type: "string" },
        new_slot: { type: "string", description: "YYYY-MM-DDTHH:MM from get_available_slots." },
      },
      required: ["booking_id", "new_slot"],
      additionalProperties: false,
    },
  },
  {
    name: "cancel_appointment",
    description: "Cancel a booking when the patient asks to cancel.",
    input_schema: {
      type: "object",
      properties: { booking_id: { type: "string" } },
      required: ["booking_id"],
      additionalProperties: false,
    },
  },
  {
    name: "hand_off_to_staff",
    description:
      "Alert a human at the clinic. Use for anything clinical (symptoms, pain, medicines, results, aftercare problems), " +
      "complaints, insurance coverage checks, anything not in the clinic facts, or when the patient asks for a person.",
    input_schema: {
      type: "object",
      properties: {
        reason: { type: "string", enum: ["clinical", "emergency", "complaint", "insurance", "unknown_question", "asked_for_human"] },
        summary: { type: "string", description: "One line for staff, in English, so the patient never has to repeat themselves." },
      },
      required: ["reason", "summary"],
      additionalProperties: false,
    },
  },
  {
    name: "save_lead",
    description: "Record what a new patient is interested in, once you know it. Call at most once per conversation.",
    input_schema: {
      type: "object",
      properties: {
        interest: { type: "string", description: "Short, e.g. 'Teeth whitening, asked price after hours'." },
        name: { type: "string" },
      },
      required: ["interest"],
      additionalProperties: false,
    },
  },
];

export function emptyState() {
  return { bookings: [], leads: 0, handoffs: 0 };
}

// Keep the browser-held state small and well-formed.
export function sanitizeState(s) {
  const st = emptyState();
  if (!s || typeof s !== "object") return st;
  if (Array.isArray(s.bookings)) {
    st.bookings = s.bookings.slice(-30).filter((b) => b && isValidSlot(b.slot)).map((b) => ({
      id: String(b.id || "").slice(0, 12),
      name: String(b.name || "").slice(0, 60),
      service_id: String(b.service_id || "").slice(0, 24),
      service: String(b.service || "").slice(0, 80),
      slot: b.slot,
      minutes: Number(b.minutes) || 30,
      status: ["booked", "rescheduled", "cancelled"].includes(b.status) ? b.status : "booked",
    }));
  }
  st.leads = Math.min(Number(s.leads) || 0, 999);
  st.handoffs = Math.min(Number(s.handoffs) || 0, 999);
  return st;
}

const newId = () => "BK-" + Math.random().toString(36).slice(2, 6).toUpperCase();

// Run one tool. Returns { result, events } where result goes back to the model
// and events feed the clinic panel on the page.
export function runTool(name, input, { clinic, state, at }) {
  const service = (id) => clinic.services.find((s) => s.id === id);
  const events = [];
  const fail = (msg) => ({ result: { ok: false, error: msg }, events });

  switch (name) {
    case "get_available_slots": {
      const svc = service(input.service_id);
      if (!svc) return fail(`Unknown service_id. Valid ids: ${clinic.services.map((s) => s.id).join(", ")}`);
      const slots = freeSlots(clinic, {
        minutes: svc.minutes,
        bookings: state.bookings,
        day: /^\d{4}-\d{2}-\d{2}$/.test(input.day || "") ? input.day : null,
        partOfDay: input.part_of_day === "any" ? null : input.part_of_day,
        at,
      });
      return {
        result: {
          ok: true,
          now: nowLocalString(clinic.timezone, at),
          service: svc.name,
          slots: slots.map((s) => ({ slot: s, en: label(s, "en"), ar: label(s, "ar") })),
          note: slots.length ? undefined : "No free slots for that request. Offer another day or part of the day.",
        },
        events,
      };
    }

    case "book_appointment": {
      const svc = service(input.service_id);
      if (!svc) return fail("Unknown service_id.");
      if (!isSlotFree(clinic, input.slot, svc.minutes, state.bookings, at)) {
        return fail("That slot is not free. Call get_available_slots and offer fresh times.");
      }
      const booking = {
        id: newId(),
        name: String(input.patient_name).slice(0, 60),
        service_id: svc.id,
        service: svc.name,
        slot: input.slot,
        minutes: svc.minutes,
        status: "booked",
      };
      state.bookings.push(booking);
      events.push({ kind: "book", label: "Booked", text: `${svc.name} · ${label(booking.slot)} · ${booking.name}`, booking });
      events.push({ kind: "remind", label: "Reminder", text: `WhatsApp reminder set for the day before and 2 hours before` });
      return {
        result: { ok: true, booking_id: booking.id, slot_en: label(booking.slot, "en"), slot_ar: label(booking.slot, "ar"), address: clinic.address },
        events,
      };
    }

    case "reschedule_appointment": {
      const b = state.bookings.find((x) => x.id === input.booking_id && x.status !== "cancelled");
      if (!b) return fail("No active booking with that id in this conversation.");
      if (!isSlotFree(clinic, input.new_slot, b.minutes, state.bookings.filter((x) => x !== b), at)) {
        return fail("That slot is not free. Call get_available_slots and offer fresh times.");
      }
      const old = b.slot;
      b.slot = input.new_slot;
      b.status = "rescheduled";
      events.push({ kind: "book", label: "Rescheduled", text: `${b.name}: ${label(old)} → ${label(b.slot)}. Old slot reopened`, booking: { ...b } });
      return { result: { ok: true, booking_id: b.id, slot_en: label(b.slot, "en"), slot_ar: label(b.slot, "ar") }, events };
    }

    case "cancel_appointment": {
      const b = state.bookings.find((x) => x.id === input.booking_id && x.status !== "cancelled");
      if (!b) return fail("No active booking with that id in this conversation.");
      b.status = "cancelled";
      events.push({ kind: "cancel", label: "Cancelled", text: `${b.name} · ${label(b.slot)}. Slot reopened`, booking: { ...b } });
      return { result: { ok: true }, events };
    }

    case "hand_off_to_staff": {
      state.handoffs++;
      const urgent = input.reason === "emergency" || input.reason === "clinical";
      events.push({
        kind: "staff",
        label: urgent ? "Urgent" : "Handoff",
        text: `${String(input.summary).slice(0, 200)}${urgent ? " · on-call staff alerted" : " · added to staff inbox"}`,
      });
      return { result: { ok: true, staff_notified: true, expected_reply: urgent ? "within 15 minutes" : "during opening hours" }, events };
    }

    case "save_lead": {
      state.leads++;
      events.push({ kind: "lead", label: "New lead", text: String(input.interest).slice(0, 160) + (input.name ? ` · ${String(input.name).slice(0, 40)}` : "") });
      return { result: { ok: true }, events };
    }

    default:
      return fail(`Unknown tool ${name}`);
  }
}
