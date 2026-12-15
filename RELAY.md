# MedHub+ Relay

[Patient](https://med-link-ten.vercel.app/relay/) · [Staff](https://med-link-ten.vercel.app/relay/?desk=1) · [Source](frontend/relay)

## Idea submission · HealthTech

At a noisy hospital desk, how do you ask for a Tamil interpreter if you cannot make yourself understood? MedHub+ Relay turns a phone into a bilingual support card. Type in Tamil, English or Tanglish, or tap a picture and label. A small on-device classifier suggests support options. You decide what to share. A second phone can read your choices by camera, even in airplane mode after setup. Staff confirm each request and show the acknowledgement in your language. The same exchange works on one shared phone. The first pilot will measure how often both people understand the same request on the first attempt.

## A 75-second demo

Before the pitch, open both links on separate phones in Chrome, wait for **Ready offline**, and allow the staff camera when prompted. Add Relay to the home screen if offered. Keep both tabs available. Use fictional scenarios throughout.

| Time | Show | Say |
| --- | --- | --- |
| 0–10 s | Switch both devices to airplane mode and reload Relay. | “Imagine I need help at reception, and we don't share a language.” |
| 10–25 s | Tap **Tanglish**. Point out the local processing time and the empty selection. | “I can write the way I speak. Nothing gets selected on my behalf.” |
| 25–40 s | Choose Tamil interpreter and wheelchair. Create the pass. | “I decide which requests leave this screen. The code leaves out my sentence.” |
| 40–55 s | Scan the pass with Relay on the second phone. If glare interferes, enter the five digits. | “There's no network lookup. The code carries the choices.” |
| 55–75 s | Confirm each line, show the acknowledgement, then clear. | “We can check we understood each other before the visit begins.” |

**One phone** — Choose **Hand phone to staff** instead of scanning. Try another run using only manual buttons and the Tamil interface. Acknowledgement records no booking and sends no notification.

## How it works

1. The [classifier](frontend/relay/model.mjs) builds weighted character trigrams and four-grams from 120 authored synthetic examples, including unrelated phrases. For each clause it compares a TF-IDF vector with local examples using cosine similarity. A background class, negation filter, minimum score and winning margin allow abstention. The UI displays measured matching time for that run.
2. The patient can ignore all suggestions and choose any of six requests directly. Creating the pass clears the text input. The [encoder](frontend/relay/pass.mjs) packs six flags and the display language into a versioned five-digit number with a check digit. The QR contains only MH: followed by that number.
3. The [scanner](frontend/relay/Scanner.jsx) decodes camera frames locally with jsQR. Staff see both languages. Confirmation happens on the device in front of them. No server reconciliation occurs.
4. A service worker caches application assets for offline Relay use. The original portal still requires connectivity for its API. Browser storage eviction can require a fresh online visit.

**Privacy boundaries** — Anyone who sees a code can decode or reuse it. Equal choices produce equal codes. The checksum catches typing errors and supplies no authentication. Relay does not save typed text or camera frames to application storage or send them to a server. Device keyboards, screenshots and hosting access logs are outside that guarantee. Avoid identifying or clinical details. This prototype provides communication support only. It cannot assess symptoms, dispatch services or guarantee assistance.

## Reproduce the checks

From the repository root with Node 22 or 24 and npm, run

```sh
cd frontend
npm install
node --test relay/model.test.mjs
node relay/evaluate.mjs
npm run build
npm run preview
```

Open /relay/ on localhost. Use HTTPS on a physical phone for service workers and camera access.

| Development check | Result |
| --- | --- |
| Short synthetic requests | 6/6 English, 6/6 Tamil, 6/6 Tanglish exact selection sets |
| Harder synthetic cases, including negations and multiple requests | 10/20 before tuning, 18/20 after tuning. Two Tamil requests for writing and companion support received no suggestion. |
| QR and numeric round trips | 126/126 nonempty request and language combinations, all 5,670 single-digit substitutions rejected |
| Local Chromium | Offline reload, simulated camera, invalid and valid codes, same-phone handoff, and layout checks from 320 to 1440 CSS pixels |

Both language sets informed development. These results cannot estimate performance with real patients. Physical Android and iQOO testing, independent Tamil review and accessibility testing with users remain open.

## Pilot and adoption

Start with consenting volunteers acting out fictional reception visits. Counterbalance manual cards and assisted matching. Measure first-attempt agreement on the full set, elapsed time, incorrect suggestions, corrections and abandonment by language. Test glare, low-end phones, noisy environments and denied camera access. Include people who use screen readers. Keep only aggregate pilot results. Review misses with Tamil speakers before expanding the vocabulary.

Keep patient access free. Test whether clinics would pay per site for reviewed local language packs, staff onboarding and support. Interview desk supervisors about repeated explanations and compare pilot time savings with the proposed support cost before setting prices.

## Project history

The hospital queue simulator predates the iQOO Builders Cup. Relay is the new standalone mobile web module added on 15 December 2026. It shares hosting and frontend tooling with the portal and uses React, Vite PWA, Lucide, qrcode and jsQR. It runs independently of portal accounts and the hospital database. Disclose this history and confirm eligibility under the [competition rules](https://iqoobuilderscup.reskilll.com/) before submitting. No native Android package is included.
