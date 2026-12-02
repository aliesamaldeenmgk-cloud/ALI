// Demo page logic. Talks to /api/chat (chat brain) and /api/tool (voice tools).

const $ = (id) => document.getElementById(id);
const msgs = $("msgs"), log = $("log"), calendar = $("calendar");
const STORE_KEY = "clinic-demo-settings-v2";

let config = { live: false, voiceAgentId: "", clinic: null };
let clinic = null;           // what the assistant knows about the clinic
let defaultClinic = null;
let history = [];            // [{role, text}] sent to the brain
let state = { bookings: [], leads: 0, handoffs: 0 };
let minutesSaved = 0;
let busy = false;
const sessionId = (crypto.randomUUID?.() || String(Math.random())).slice(0, 36);

const isArabic = (t) => /[؀-ۿ]/.test(t);
const clock = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const scrollDown = () => { msgs.scrollTop = msgs.scrollHeight; };

// ---------- chat rendering ----------
function bubble(text, who) {
  const d = document.createElement("div");
  d.className = `msg ${who}`;
  d.dir = "auto";
  if (isArabic(text)) d.classList.add("rtl");
  d.append(text);
  if (who !== "sys") { const t = document.createElement("time"); t.dir = "ltr"; t.textContent = clock(); d.append(t); }
  msgs.append(d); scrollDown();
  return d;
}
function typing(on) {
  msgs.querySelector(".typing")?.remove();
  $("status").textContent = on ? "typing…" : "online · replies instantly";
  if (!on) return;
  const t = document.createElement("div");
  t.className = "typing"; t.setAttribute("aria-label", "Assistant is typing");
  t.innerHTML = "<i></i><i></i><i></i>";
  msgs.append(t); scrollDown();
}
function bookingCard(b, arabic) {
  const c = document.createElement("div");
  c.className = "card-book"; c.dir = arabic ? "rtl" : "ltr";
  const top = document.createElement("div"); top.className = "top";
  top.append(arabic ? "تأكيد الحجز" : "Booking confirmed", Object.assign(document.createElement("span"), { textContent: b.id }));
  const body = document.createElement("div"); body.className = "body";
  const when = document.createElement("b"); when.textContent = fmtSlot(b.slot, arabic);
  const what = document.createElement("span"); what.textContent = `${b.service} · ${b.name}`;
  const where = document.createElement("span"); where.textContent = arabic && clinic.addressAr ? clinic.addressAr : clinic.address;
  body.append(when, what, where);
  c.append(top, body); msgs.append(c); scrollDown();
}
function chips(list) {
  if (!list?.length) return;
  const wrap = document.createElement("div"); wrap.className = "chips";
  for (const ch of list) {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = ch.label; b.dir = "auto";
    b.onclick = () => { wrap.remove(); send(ch.send, ch.label); };
    wrap.append(b);
  }
  msgs.append(wrap); scrollDown();
}

function fmtSlot(slot, arabic) {
  const [d, t] = slot.split("T");
  const date = new Date(`${d}T00:00:00Z`);
  const [h, m] = t.split(":").map(Number);
  const day = date.toLocaleDateString(arabic ? "ar-EG" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const h12 = ((h + 11) % 12) + 1;
  return arabic ? `${day}، ${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "ص" : "م"}` : `${day}, ${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

// ---------- clinic panel ----------
function bump(id, value) { const el = $(id); el.textContent = value; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
function logEvent(e, channel = "chat") {
  log.querySelector(".empty")?.remove();
  const li = document.createElement("li");
  const t = document.createElement("time"); t.textContent = clock();
  const div = document.createElement("div");
  const tag = document.createElement("span"); tag.className = `tag t-${e.kind}`; tag.textContent = e.label;
  div.append(tag, `${channel === "voice" ? "📞 " : ""}${e.text}`);
  li.append(t, div); log.prepend(li);
  minutesSaved += { book: 5, lead: 2, staff: 3, remind: 1, cancel: 2 }[e.kind] || 0;
}
function renderCalendar() {
  const list = [...state.bookings].sort((a, b) => a.slot.localeCompare(b.slot));
  calendar.replaceChildren();
  if (!list.length) { calendar.innerHTML = '<li class="empty">No bookings yet. Book something in the chat.</li>'; return; }
  for (const b of list) {
    const li = document.createElement("li"); if (b.status === "cancelled") li.className = "cancelled";
    const when = document.createElement("div"); when.className = "when"; when.textContent = fmtSlot(b.slot, false).replace(", ", "\n"); when.style.whiteSpace = "pre-line";
    const what = document.createElement("div"); what.className = "what"; what.textContent = b.name;
    const small = document.createElement("small"); small.textContent = `${b.service}${b.status === "rescheduled" ? " · moved" : ""}`; what.append(small);
    const src = document.createElement("span"); src.className = "src"; src.textContent = b.channel === "voice" ? "Phone" : "WhatsApp";
    li.append(when, what, src); calendar.append(li);
  }
}
function renderStats() {
  bump("sLeads", state.leads);
  bump("sBook", state.bookings.filter((b) => b.status !== "cancelled").length);
  bump("sStaff", state.handoffs);
  bump("sTime", Math.round(minutesSaved));
}
function applyEvents(events, newState, channel, arabic) {
  const prevIds = new Map(state.bookings.map((b) => [b.id, b.channel]));
  state = newState;
  for (const b of state.bookings) b.channel = prevIds.get(b.id) || channel;
  for (const e of events) {
    logEvent(e, channel);
    if (e.kind === "book" && e.label === "Booked" && e.booking && channel === "chat") bookingCard(e.booking, arabic);
  }
  renderCalendar(); renderStats();
}

// ---------- talking to the brain ----------
async function send(text, shown = text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true; $("text").disabled = true;
  bubble(shown, "out");
  history.push({ role: "user", text });
  const arabic = isArabic(shown);
  await new Promise((r) => setTimeout(r, 350));
  typing(true);
  try {
    const started = performance.now();
    const res = await fetch("/api/chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history, clinic, state: strip(state), sessionId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    const wait = 600 - (performance.now() - started);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    typing(false);
    applyEvents(data.events || [], data.state, "chat", arabic);
    bubble(data.reply, "in");
    history.push({ role: "assistant", text: data.reply });
    minutesSaved += 1.5; renderStats();
    chips(data.chips);
  } catch (err) {
    typing(false);
    bubble(`⚠️ ${err.message}`, "sys");
    history.pop();
  } finally {
    busy = false; $("text").disabled = false; $("text").focus({ preventScroll: true });
  }
}
const strip = (s) => ({ ...s, bookings: s.bookings.map(({ channel, ...b }) => b) });

$("compose").addEventListener("submit", (e) => { e.preventDefault(); const v = $("text").value; $("text").value = ""; send(v); });
document.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.sys) bubble(b.dataset.sys, "sys");
  send(b.dataset.say);
}));
document.querySelector("[data-missed]").addEventListener("click", async () => {
  if (busy) return;
  bubble("📞 Missed call · staff busy with a patient", "sys");
  logEvent({ kind: "lead", label: "Missed call", text: "Caller texted back automatically on WhatsApp" });
  state.leads++; renderStats();
  typing(true); await new Promise((r) => setTimeout(r, 1200)); typing(false);
  const msg = `أهلاً بحضرتك، معاك ${clinic.nameAr || clinic.name} 👋 آسفين مقدرناش نرد على مكالمتك، الدكتور كان مع مريض. أقدر أساعدك هنا؟ ممكن أحجزلك على طول.`;
  bubble(msg, "in");
  history.push({ role: "user", text: "(The patient called the clinic and nobody could answer. The assistant sent an automatic WhatsApp text-back.)" });
  history.push({ role: "assistant", text: msg });
});
$("reset").addEventListener("click", reset);

function reset() {
  history = []; state = { bookings: [], leads: 0, handoffs: 0 }; minutesSaved = 0;
  msgs.replaceChildren();
  log.innerHTML = '<li class="empty">Every action the assistant takes appears here.</li>';
  renderCalendar(); renderStats(); greet();
}
function greet() {
  bubble(`أهلاً بيك في ${clinic.nameAr || clinic.name} 👋 أقدر أساعدك في الأسعار والمواعيد والحجز.`, "in");
  bubble(`Hi! I'm ${clinic.name}'s assistant. Ask me anything in Arabic or English.`, "in");
}

// ---------- branding and settings ----------
function applyClinic() {
  document.querySelectorAll(".clinic-name").forEach((el) => { el.textContent = clinic.name; });
  $("avatar").textContent = clinic.name.trim()[0]?.toUpperCase() || "C";
  document.documentElement.style.setProperty("--accent", clinic.color);
  document.documentElement.style.setProperty("--accent-ink", clinic.color);
  document.documentElement.style.setProperty("--accent-soft", clinic.color + "1a");
}
function loadSaved() {
  try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s?.name) return s; } catch {}
  return null;
}
function fillSettings() {
  const f = $("settingsForm");
  for (const k of ["name", "nameAr", "address", "color"]) f.elements[k].value = clinic[k] || "";
  const rows = $("svcRows"); rows.replaceChildren();
  clinic.services.forEach((s, i) => {
    const row = document.createElement("div"); row.className = "svc-row";
    row.innerHTML = `<input aria-label="Service ${i + 1} name" maxlength="80"><input aria-label="Service ${i + 1} price" maxlength="40">`;
    row.children[0].value = s.name; row.children[1].value = s.price;
    rows.append(row);
  });
}
$("openSettings").addEventListener("click", () => { fillSettings(); $("settings").showModal(); });
$("restoreDefaults").addEventListener("click", () => {
  try { localStorage.removeItem(STORE_KEY); } catch {}
  clinic = structuredClone(defaultClinic); applyClinic(); $("settings").close(); reset();
});
$("settings").addEventListener("close", () => {
  if ($("settings").returnValue !== "save") return;
  const f = $("settingsForm");
  const next = structuredClone(clinic);
  for (const k of ["name", "nameAr", "address", "color"]) next[k] = f.elements[k].value.trim() || clinic[k];
  [...$("svcRows").children].forEach((row, i) => {
    next.services[i].name = row.children[0].value.trim() || next.services[i].name;
    next.services[i].price = row.children[1].value.trim() || next.services[i].price;
    if (next.services[i].name !== clinic.services[i].name) next.services[i].nameAr = "";
  });
  clinic = next;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(clinic)); } catch {}
  applyClinic(); reset();
});

// ---------- voice (ElevenLabs) ----------
const WIDGET_SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed@0.28.1";
function setupVoice() {
  const slot = $("voiceSlot");
  if (!config.voiceAgentId) {
    const b = document.createElement("button"); b.className = "callbtn"; b.disabled = true; b.textContent = "📞 Call the clinic";
    const note = document.createElement("p"); note.textContent = "Voice turns on once an ElevenLabs agent ID is added to the deployment settings.";
    slot.append(b, note);
    return;
  }
  $("voicePill").textContent = "Live"; $("voicePill").classList.add("on");
  const w = document.createElement("elevenlabs-convai");
  w.setAttribute("agent-id", config.voiceAgentId);
  w.setAttribute("dynamic-variables", JSON.stringify({ clinic_name: clinic.name, clinic_name_ar: clinic.nameAr || clinic.name }));
  w.addEventListener("elevenlabs-convai:call", (event) => {
    event.detail.config.clientTools = Object.fromEntries(
      ["get_available_slots", "book_appointment", "reschedule_appointment", "cancel_appointment", "hand_off_to_staff", "save_lead"]
        .map((name) => [name, (params) => voiceTool(name, params)]),
    );
  });
  slot.append(w);
  const s = document.createElement("script"); s.src = WIDGET_SRC; s.async = true; document.body.append(s);
}
async function voiceTool(name, params) {
  try {
    const res = await fetch("/api/tool", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, input: params || {}, clinic, state: strip(state), sessionId }),
    });
    const data = await res.json();
    if (!res.ok) return JSON.stringify({ ok: false, error: data.error });
    applyEvents(data.events || [], data.state, "voice", false);
    return JSON.stringify(data.result);
  } catch (err) {
    return JSON.stringify({ ok: false, error: "Tool unavailable" });
  }
}

// ---------- start ----------
(async function init() {
  try {
    const res = await fetch("/api/config");
    config = await res.json();
  } catch { config = { live: false, voiceAgentId: "", clinic: null }; }
  defaultClinic = config.clinic;
  clinic = loadSaved() ? { ...structuredClone(defaultClinic), ...loadSaved() } : structuredClone(defaultClinic);
  applyClinic();
  $("modeDot").classList.toggle("live", config.live);
  $("modeLabel").textContent = config.live ? "Live AI · Claude" : "Offline preview · add an API key for the live AI";
  greet();
  setupVoice();
})();
