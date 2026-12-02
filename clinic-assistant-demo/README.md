# Clinic Assistant: live demo (v2)

A demo you can send to clinic owners. A patient chats with a fictional clinic, **Brightside Dental**, in Egyptian Arabic, Franco-Arabic or English. The assistant answers from the clinic's own facts, books real slots in a calendar, and hands anything medical to a human. A "Call the clinic" button lets the owner talk to the same assistant by voice.

Everything is fictional: the clinic, the address, the prices and the patients. No real WhatsApp messages are sent.

## What is inside

| Part | What it does |
| --- | --- |
| `public/` | The page: phone-style chat, scenarios, clinic calendar, activity log, clinic settings |
| `api/chat.js` | One chat turn: safety check, then Claude with booking tools |
| `api/tool.js` | Booking tools for the voice agent, so phone and chat share one calendar |
| `lib/brain.js` | The assistant's instructions and the tool loop (Claude Opus 5.5, low effort) |
| `lib/safety.js` | Medical safety: fixed emergency word list (Arabic, Franco, English) plus a fast Claude Haiku 5.5 check on every message |
| `lib/tools.js`, `lib/slots.js` | Slots in Cairo time, booking, rescheduling, cancelling, handoff, leads |
| `lib/clinic.js` | The clinic's facts. Change this to demo another clinic |
| `lib/offline.js` | Simple backup replies if no AI key is set, so the page never breaks |
| `supabase/schema.sql` | Optional table to keep demo activity |

### Safety, in plain words

1. Every patient message is checked **before** the assistant answers.
2. Emergency words (for example "وشي وارم", "can't swallow", "el dam msh bey2af") skip the AI completely and send a fixed reply: staff alerted, call 123 or go to emergency.
3. Any other medical question alerts staff, and the assistant is told it may not give advice, only offer an appointment.
4. The assistant can only quote prices and facts from `lib/clinic.js`.

## Put it online (Vercel)

Same flow as the other sites in this repo (see `../DEPLOY-VERCEL.md`):

1. In Vercel, add a new project from the **ALI** repo with **Root Directory** = `clinic-assistant-demo`. Framework preset: **Other**. No build command.
2. **Settings → Environment Variables**, for *Preview* and *Production*:
   - `ANTHROPIC_API_KEY`: a Claude API key from console.anthropic.com
   - `ELEVENLABS_AGENT_ID`: `agent_2701m8trq80wegk9w5mtaqaeafr9`
3. Push to the branch and open the preview link.

Automatic deploys from `main` are turned off in `vercel.json`, like the other samples.

## Run it on a computer

```
cd clinic-assistant-demo
npm install
ANTHROPIC_API_KEY=... npm run dev
```

Then open http://localhost:3000. `npm test` runs the checks (slots, bookings, safety words, and the AI tool loop against a fake API).

## Cost and limits

- Each chat message makes one small Haiku call and one or more Opus calls. A typical demo conversation costs a few cents.
- Each visitor is limited to 20 messages a minute so a shared link can't run up the bill.
- Voice calls use ElevenLabs credits from the connected ElevenLabs account.
