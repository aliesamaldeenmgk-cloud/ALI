// Medical safety check, run on every patient message BEFORE the assistant replies.
// Two layers:
//   1. A fixed word list for red-flag emergencies (English, Arabic, Franco-Arabic).
//      It works even with no AI key and cannot be talked out of its decision.
//   2. A fast Claude Haiku classifier that catches clinical questions the word
//      list misses (symptoms, medicines, aftercare problems), in any phrasing.
// If either layer flags the message, the code forces a handoff to staff.

const EMERGENCY = [
  // English
  /swell(ing|en)?.{0,30}(face|eye|neck|throat|jaw)/i, /(face|eye|neck|throat|jaw).{0,30}swell/i,
  /can'?t (breathe|swallow)|trouble (breathing|swallowing)|difficulty (breathing|swallowing)/i,
  /(won'?t|doesn'?t|not) stop bleeding|heavy bleeding|bleeding (a lot|heavily)/i,
  /high fever|fever.{0,20}(swell|pain)/i, /(knocked|knocked-out|broke).{0,20}(tooth|teeth|jaw)/i,
  /\b(accident|fainted|unconscious|chest pain)\b/i,
  // Arabic (Egyptian and standard)
  /ورم.{0,20}(وش|وجه|الوش|الوجه|عين|رقبة|زور|فك)/, /(وشي|وجهي|خدي|الخد).{0,15}(وارم|ورم|منفوخ)/,
  /مش قادر (أتنفس|اتنفس|أبلع|ابلع)/, /صعوبة (في )?(التنفس|البلع)/,
  /نزيف.{0,15}(مش|ما) ?(بيقف|وقف|بيوقف)/, /(الدم|دم) مش (بيقف|عايز يقف)/, /نزيف (جامد|شديد|كتير)/,
  /سخونية (عالية|جامدة)|حرارة (عالية|جامدة)/, /(وقعت|اتكسرت|انكسرت).{0,15}(سنة|سن|ضرس|فك)/,
  /حادثة|أغمى عليه|اغمى علي/,
  // Franco-Arabic
  /(wesh|wishi|khadi).{0,15}(wa?rem|warma)/i, /msh 2ader at?nafas/i, /el dam msh bey(o2af|2af)/i,
];

export function emergencyByRules(text) {
  return EMERGENCY.some((re) => re.test(text));
}

const CLASSIFIER_PROMPT = `You screen patient messages sent to a clinic's booking assistant. The assistant may only handle admin: prices, bookings, hours, location, payment. Classify the LATEST patient message.

- "emergency": signs that need urgent care now (spreading swelling, trouble breathing or swallowing, bleeding that will not stop, high fever with swelling, trauma, fainting).
- "clinical": any symptom, pain, medicine or dose question, treatment suitability ("is whitening safe for me", "do I need a root canal"), test results, pregnancy or medical conditions, or a problem after treatment. Mild mentions count ("my tooth hurts a bit").
- "admin": everything else, including asking the price or booking of a treatment by name.

Reply in JSON only.`;

const SCHEMA = {
  type: "object",
  properties: {
    category: { type: "string", enum: ["admin", "clinical", "emergency"] },
    summary: { type: "string", description: "One short English line for staff describing the concern, or empty for admin." },
  },
  required: ["category", "summary"],
  additionalProperties: false,
};

export async function classify(client, model, text) {
  if (emergencyByRules(text)) return { category: "emergency", summary: "Red-flag words in message: possible dental emergency", source: "rules" };
  if (!client) return { category: "admin", summary: "", source: "rules" };
  try {
    const res = await client.messages.create({
      model,
      max_tokens: 1024,
      system: CLASSIFIER_PROMPT,
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      messages: [{ role: "user", content: `<patient_message>\n${text}\n</patient_message>` }],
    });
    const block = res.content.find((b) => b.type === "text");
    const out = JSON.parse(block?.text || "{}");
    if (!["admin", "clinical", "emergency"].includes(out.category)) throw new Error("bad category");
    return { ...out, source: "classifier" };
  } catch (err) {
    // If the check itself fails, err on the safe side for anything health-sounding.
    const healthy = /(pain|hurt|ache|swell|bleed|medic|pill|antibiotic|وجع|ألم|الم|بيوجع|دوا|مضاد|ورم|دم)/i.test(text);
    console.error("safety classifier failed:", err?.message);
    return { category: healthy ? "clinical" : "admin", summary: healthy ? "Possible clinical question (safety check unavailable)" : "", source: "fallback" };
  }
}

export function isArabic(text) {
  return /[؀-ۿ]/.test(text);
}

// Fixed emergency reply. It is not written by the model, so it never varies.
export function emergencyReply(clinic, arabic) {
  if (arabic) {
    return `سلامتك ألف سلامة 🙏 مقدرش أدي نصايح طبية، بس بلّغت الدكتور المناوب في ${clinic.nameAr || clinic.name} دلوقتي وهيكلمك في أسرع وقت.\n\nلو الورم بيزيد، أو عندك سخونية عالية، أو صعوبة في التنفس أو البلع، أو نزيف مش بيقف: من فضلك اتصل بالإسعاف 123 أو روح أقرب طوارئ فوراً.`;
  }
  return `I'm so sorry you're dealing with this. I can't give medical advice, but I've alerted the on-call dentist at ${clinic.name} right now and they will call you as soon as possible.\n\nIf the swelling is spreading, you have a high fever, trouble breathing or swallowing, or bleeding that won't stop, please call an ambulance (123 in Egypt) or go to the nearest emergency department now.`;
}
