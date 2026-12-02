// Backup brain used only when no Claude API key is set, so the demo page never
// breaks. It is simple keyword matching; the live brain is in brain.js.

import { runTool } from "./tools.js";

const has = (t, re) => re.test(t);

export function offlineTurn({ latest, clinic, state, at, arabic, safety }) {
  const t = latest.toLowerCase();
  const events = [];
  const tool = (name, input) => { const r = runTool(name, input, { clinic, state, at }); events.push(...r.events); return r.result; };
  const A = (ar, en) => (arabic ? ar : en);

  if (safety.category === "clinical") {
    return { reply: A("سلامتك 🙏 مقدرش أدي نصايح طبية، بس بلّغت الدكتور وهيكلمك قريب. تحب أحجزلك أقرب ميعاد؟", "I'm sorry to hear that. I can't give medical advice, but I've let the dentist know and they'll contact you soon. Shall I find you the earliest appointment?"), events };
  }

  // A chip press: "BOOK|service|slot"
  const pick = /^BOOK\|([\w-]+)\|(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})$/.exec(latest.trim());
  if (pick) {
    const r = tool("book_appointment", { patient_name: "Demo patient", service_id: pick[1], slot: pick[2] });
    if (!r.ok) return { reply: A("الميعاد ده لسه اتحجز، اختار ميعاد تاني 🙏", "That time was just taken, please pick another."), events };
    return { reply: A(`تمام ✅ اتحجزلك ${r.slot_ar}. هبعتلك تذكير قبلها بيوم.`, `Done ✅ You're booked for ${r.slot_en}. I'll send a reminder the day before.`), events };
  }

  const svc = clinic.services.find((s) => t.includes(s.id) || t.includes(s.name.toLowerCase().split(" ")[0]) || (s.nameAr && latest.includes(s.nameAr.split(" ")[0])))
    || (has(t, /whit|تبييض|tabyeed/) && clinic.services.find((s) => s.id === "whitening"))
    || (has(t, /clean|check|كشف|تنظيف/) && clinic.services.find((s) => s.id === "checkup"));

  if (has(t, /book|appoint|slot|available|need|any time|احجز|أحجز|حجز|ميعاد|موعد|a7gez|me3ad/)) {
    const s = svc || clinic.services[0];
    const r = tool("get_available_slots", { service_id: s.id, part_of_day: "any" });
    const chips = r.slots.slice(0, 3).map((x) => ({ label: arabic ? x.ar : x.en, send: `BOOK|${s.id}|${x.slot}` }));
    return { reply: A(`أكيد! دي أقرب مواعيد فاضية لـ${s.nameAr || s.name}:`, `Sure! Here are the next free times for ${s.name}:`), events, chips };
  }
  if (svc || has(t, /price|cost|how much|بكام|سعر|كام|bkam/)) {
    const s = svc || clinic.services[0];
    tool("save_lead", { interest: `${s.name} price question` });
    return { reply: A(`${s.nameAr || s.name} سعره ${s.price} (سعر تجريبي). تحب أحجزلك؟`, `${s.name} is ${s.price} (sample price). Would you like me to book you in?`), events };
  }
  if (has(t, /hour|open|close|مواعيد|فاتحين|بتفتحوا/)) {
    return { reply: A("فاتحين من الأحد للخميس 10 الصبح لـ8 بالليل، والسبت 12 لـ6. الجمعة إجازة.", "We're open Sun–Thu 10 am–8 pm and Sat 12–6 pm. Closed Fridays."), events };
  }
  if (has(t, /where|address|location|عنوان|فين|مكان/)) {
    return { reply: A(clinic.addressAr || clinic.address, clinic.address), events };
  }
  tool("hand_off_to_staff", { reason: "unknown_question", summary: `Question the demo could not answer: ${latest.slice(0, 120)}` });
  return { reply: A("سؤال حلو! هسأل الفريق ويردوا عليك. أقدر أساعدك في الأسعار والحجز والمواعيد.", "Good question! I've passed it to the team. Meanwhile I can help with prices, bookings and hours."), events };
}
