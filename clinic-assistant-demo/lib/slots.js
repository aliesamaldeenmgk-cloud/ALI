// Appointment slots, worked out in the clinic's own time zone (Cairo).
// A slot is a local time string "YYYY-MM-DDTHH:MM" with no offset, which keeps
// the maths simple and is what staff read on their calendar.

const DAY_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MON_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

const pad = (n) => String(n).padStart(2, "0");

// Current date and time in the clinic's zone, as plain numbers.
export function nowIn(timezone, at = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(at).map((p) => [p.type, p.value]),
  );
  return { y: +parts.year, m: +parts.month, d: +parts.day, hh: +parts.hour, mm: +parts.minute };
}

export function nowLocalString(timezone, at) {
  const n = nowIn(timezone, at);
  return `${n.y}-${pad(n.m)}-${pad(n.d)}T${pad(n.hh)}:${pad(n.mm)}`;
}

function parse(slot) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(slot || "");
  if (!m) return null;
  const [y, mo, d, hh, mm] = m.slice(1).map(Number);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCMonth() !== mo - 1 || hh > 23 || mm > 59) return null;
  return { y, mo, d, hh, mm, dow: date.getUTCDay() };
}

export function isValidSlot(slot) {
  return parse(slot) !== null;
}

export function label(slot, lang = "en") {
  const p = parse(slot);
  if (!p) return slot;
  const h12 = ((p.hh + 11) % 12) + 1;
  if (lang === "ar") {
    const part = p.hh < 12 ? "صباحاً" : p.hh < 17 ? "ظهراً" : "مساءً";
    return `${DAY_AR[p.dow]} ${p.d} ${MON_AR[p.mo - 1]}، ${h12}:${pad(p.mm)} ${part}`;
  }
  return `${DAY_EN[p.dow]} ${p.d} ${MON_EN[p.mo - 1]}, ${h12}:${pad(p.mm)} ${p.hh < 12 ? "am" : "pm"}`;
}

// Some slots look already taken, so the calendar feels like a real clinic's.
// Deterministic, so the same slot is always busy or always free.
function looksBusy(slot) {
  let h = 2166136261;
  for (const ch of slot) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0) % 100 < 38;
}

const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

function overlaps(startMin, minutes, booking, dayKey) {
  if (!booking.slot.startsWith(dayKey)) return false;
  const b = parse(booking.slot);
  const bStart = b.hh * 60 + b.mm;
  const bEnd = bStart + (booking.minutes || 30);
  return startMin < bEnd && bStart < startMin + minutes;
}

// Free slots over the next `days` days for a service of `minutes` length.
// Bookings already in this demo session are excluded.
export function freeSlots(clinic, { minutes = 30, days = 7, bookings = [], day = null, partOfDay = null, limit = 6, at } = {}) {
  const now = nowIn(clinic.timezone, at);
  const nowMin = now.hh * 60 + now.mm;
  const out = [];
  for (let i = 0; i < days && out.length < limit; i++) {
    const date = new Date(Date.UTC(now.y, now.m - 1, now.d + i));
    const dayKey = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
    if (day && day !== dayKey) continue;
    const hours = clinic.hours[date.getUTCDay()];
    if (!hours) continue;
    const [open, close] = hours.map(toMin);
    for (let t = open; t + minutes <= close && out.length < limit; t += 30) {
      if (i === 0 && t < nowMin + 60) continue; // give at least an hour's notice
      if (partOfDay === "morning" && t >= 12 * 60) continue;
      if (partOfDay === "afternoon" && (t < 12 * 60 || t >= 17 * 60)) continue;
      if (partOfDay === "evening" && t < 17 * 60) continue;
      const slot = `${dayKey}T${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
      if (looksBusy(slot)) continue;
      if (bookings.some((b) => b.status !== "cancelled" && overlaps(t, minutes, b, dayKey))) continue;
      out.push(slot);
      // Spread the offer across the week instead of listing one afternoon.
      if (!day && out.filter((s) => s.startsWith(dayKey)).length >= 2) break;
    }
  }
  return out;
}

export function isSlotFree(clinic, slot, minutes, bookings, at) {
  const p = parse(slot);
  if (!p) return false;
  const dayKey = slot.slice(0, 10);
  const pool = freeSlots(clinic, { minutes, day: dayKey, bookings, limit: 100, days: 30, at });
  return pool.includes(slot);
}
