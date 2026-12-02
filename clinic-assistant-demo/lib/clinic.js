// The fictional clinic the demo runs on. Everything the assistant is allowed to
// say about the clinic comes from this object: prices, doctors, hours, address.
// To demo a different clinic, change this object (or use the settings panel in
// the page, which sends an edited copy with each request).

export const DEFAULT_CLINIC = {
  name: "Brightside Dental",
  nameAr: "برايتسايد لطب الأسنان",
  type: "dental",
  city: "Cairo",
  address: "12 Example Street, New Cairo (fictional address)",
  addressAr: "12 شارع المثال، القاهرة الجديدة (عنوان وهمي)",
  phone: "+20 100 000 0000 (fictional)",
  color: "#0f766e",
  timezone: "Africa/Cairo",
  // 0 = Sunday ... 6 = Saturday. Friday (5) is the weekly day off.
  hours: {
    0: ["10:00", "20:00"],
    1: ["10:00", "20:00"],
    2: ["10:00", "20:00"],
    3: ["10:00", "20:00"],
    4: ["10:00", "20:00"],
    5: null,
    6: ["12:00", "18:00"],
  },
  doctors: [
    { name: "Dr. Mona Adel", nameAr: "د. منى عادل", focus: "General dentistry and whitening" },
    { name: "Dr. Karim Fathy", nameAr: "د. كريم فتحي", focus: "Implants and orthodontics" },
  ],
  // Sample prices for the demo only. They are not real prices.
  services: [
    { id: "checkup", name: "Check-up and cleaning", nameAr: "كشف وتنظيف", price: "800 EGP", minutes: 30 },
    { id: "whitening", name: "Teeth whitening (in clinic)", nameAr: "تبييض الأسنان في العيادة", price: "from 3,500 EGP", minutes: 60 },
    { id: "consult", name: "Consultation", nameAr: "استشارة", price: "300 EGP", minutes: 30 },
    { id: "filling", name: "Filling", nameAr: "حشو", price: "from 900 EGP", minutes: 45 },
    { id: "implant", name: "Implant consultation", nameAr: "استشارة زراعة", price: "500 EGP", minutes: 30 },
    { id: "braces", name: "Braces consultation", nameAr: "استشارة تقويم", price: "500 EGP", minutes: 30 },
  ],
  extras: [
    "Free parking behind the building.",
    "Payment by cash, card or InstaPay. Instalments available for treatments over 10,000 EGP through partner banks (staff confirm eligibility).",
    "Insurance: staff confirm coverage before treatment; the assistant cannot confirm coverage itself.",
  ],
};

const MAX = { text: 300, list: 12 };

// Accept an edited clinic from the browser, but only the known fields, trimmed,
// so a demo visitor cannot inject a huge or odd-shaped object into the prompt.
export function sanitizeClinic(input) {
  if (!input || typeof input !== "object") return DEFAULT_CLINIC;
  const s = (v, d) => (typeof v === "string" && v.trim() ? v.trim().slice(0, MAX.text) : d);
  const c = { ...DEFAULT_CLINIC };
  c.name = s(input.name, c.name);
  c.nameAr = s(input.nameAr, c.nameAr);
  c.type = s(input.type, c.type);
  c.address = s(input.address, c.address);
  c.color = /^#[0-9a-f]{6}$/i.test(input.color || "") ? input.color : c.color;
  if (Array.isArray(input.services) && input.services.length) {
    c.services = input.services.slice(0, MAX.list).map((x, i) => ({
      id: s(x?.id, `svc${i}`).replace(/[^a-z0-9_-]/gi, "").slice(0, 24) || `svc${i}`,
      name: s(x?.name, "Service"),
      nameAr: s(x?.nameAr, ""),
      price: s(x?.price, "ask staff"),
      minutes: [15, 30, 45, 60, 90].includes(Number(x?.minutes)) ? Number(x.minutes) : 30,
    }));
  }
  return c;
}
