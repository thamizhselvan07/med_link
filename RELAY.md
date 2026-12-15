# MedHub+ Relay

[Patient](https://med-link-ten.vercel.app/relay/) · [Staff](https://med-link-ten.vercel.app/relay/?desk=1) · [Source](frontend/relay)

## Idea submission · HealthTech

At a noisy hospital desk, how do you ask for a Tamil interpreter if you cannot make yourself understood? MedHub+ Relay turns a phone into a bilingual support card. Type in Tamil, English or Tanglish, or tap a picture and label. A small on-device classifier suggests support options. You decide what to share. A second phone can read your choices by camera, even in airplane mode after setup. Staff confirm each request and show the acknowledgement in your language. The same exchange works on one shared phone. The first pilot will measure how often both people understand the same request on the first attempt.

## One-phone walkthrough

1. Open Relay and wait for **Ready offline**. Turn on airplane mode and reload. Use fictional examples.
2. Choose **Staff message**. Tap **Please take a seat** or say it on a compatible device. Verify the Tamil caption together. Unlisted phrases show the original transcript only.
3. Choose **Patient reply**. Enter “I can’t read, please fill it for me”. Select **Suggest support**, review the response, then play it using an installed English or Tamil voice. Select **Form assistance** and create a pass.
4. Reload to recover the pass, hand the phone to staff, review the request and clear it. On a second device, use **Staff scanner** or the five digits.
5. In a separate fictional exercise, enter “nenju romba valikudhu, moochu vida mudiyala”. The warning interrupts matching. The phone can vibrate where supported. **No one is contacted.**

## How it works

- [Fixed escalation rules](frontend/relay/guard.mjs) run before suggestions. They deliberately favour caution and can trigger on negated phrases. The always-visible help control on the main card provides manual access. No clinician has validated coverage.
- [On-device classifier](frontend/relay/model.mjs) uses 175 synthetic examples across six support intents and a background group. Smoothed character language models complement TF-IDF nearest examples. Explicit cues handle literacy, hearing and common negations. The only outputs are known support IDs or abstention. Patient confirmation is required.
- [Conversation](frontend/relay/Conversation.jsx) uses browser recognition only after checking on-device availability. It requests en-US or ta-IN, requires a local pack and never falls back to a cloud recognizer. A fixed table covers eight staff phrases. No general translation or medical interpretation is provided. Local voices read predefined requests. Review transcripts and use manual buttons for unsupported devices.
- [Pass storage](frontend/relay/session.mjs) stores a code and expiry only in session storage. Switching modes or clearing removes the current pass. Expiry clears an active tab or rejects stale data when reopened. A code is a reusable representation of choices and language. It contains no identity or typed message. A checksum detects typing mistakes. Anyone who sees the code can decode it after local deletion.
- [Camera](frontend/relay/Scanner.jsx) processes frames with jsQR locally. Declining camera access leaves numeric entry available. The service worker caches the Relay UI after first load. Browser keyboards, device logs and screenshots remain outside app control.

## Evaluation and release limits

Run from the repository root with Node 22 and npm.

```sh
cd frontend
npm install
npm test
node relay/desk200.mjs --details
npm run build
npm run preview
```

The seven examples from the December review now have regression coverage. The [200-phrase exercise](frontend/relay/desk200.mjs) contains 25 authored cases per category. It uses exact label matching and includes one request per example or a control. It does not measure speech recognition, translation or clinical outcomes.

| Group | First run | After tuning on these examples |
| --- | --- | --- |
| Interpreter | 21/25 | 25/25 |
| Mobility | 23/25 | 25/25 |
| Written instructions | 21/25 | 25/25 |
| Directions | 19/25 | 25/25 |
| Forms | 17/25 | 25/25 |
| Companion | 20/25 | 25/25 |
| Urgent alert | 24/25 | 25/25 |
| Other | 22/25 | 25/25 |
| Total | 167/200 | 200/200 |

The first run missed “மூச்சு வரவில்லை”. This case is now a regression test. The second column of results measures fit to known examples. No independent accuracy estimate is available. Earlier synthetic benchmarks have also informed tuning. Real device speech, independent Tamil review, clinician review and testing with volunteers are outstanding.

### Communication board

The legacy portal and Relay share ten bilingual message cards. Four short responses let patients confirm, disagree, request repetition or pause. Six cards cover the support options. An installed local voice can read the fixed messages. Free text is never passed to speech synthesis. Without a local voice, show the large text. Hiding the page closes the message and stops playback.

### Design references

- [MyChart visit preparation](https://www.mychart.org/l/en-us/help/schedule-video-visit/) informed separate entry points for visits and check-in.
- [NHS England accessible information guidance](https://www.england.nhs.uk/accessible-information-standard/how-to-meet-the-standard/) informed asking about and confirming support needs. Relay deliberately avoids permanent recording.
- [Widgit bedside messages](https://widgit-health.com/download-files/bedside-messages/Bedside-Messages-English-A4.pdf) informed the point-to-communicate interaction. The board uses original wording and Lucide icons.
- [W3C visible focus guidance](https://www.w3.org/WAI/WCAG22/Techniques/general/G195) informed keyboard review. These references imply no endorsement or certification.

### Before a clinical deployment

Replace public demo identities with individual accounts and verified roles. Review access, privacy, retention and incident response with the deploying organisation. Test recovery from backups and outages. Validate accessibility with assistive technology and have native speakers review every phrase. Use simulated records until these checks and local approvals are complete.

## Pilot and adoption

Start with consenting volunteers acting out fictional reception visits. Counterbalance manual cards and assisted matching. Measure first-attempt agreement on the full set, elapsed time, incorrect suggestions, corrections and abandonment by language. Test glare, low-end phones, noisy environments and denied camera access. Include people who use screen readers. Keep only aggregate pilot results. Review misses with Tamil speakers before expanding the vocabulary.

Keep patient access free. Test whether clinics would pay per site for reviewed local language packs, staff onboarding and support. Interview desk supervisors about repeated explanations and compare pilot time savings with the proposed support cost before setting prices.

## Project history

The hospital queue simulator predates the iQOO Builders Cup. Relay is the new standalone mobile web module added on 15 December 2026. It shares hosting and frontend tooling with the portal and uses React, Vite PWA, Lucide, qrcode and jsQR. It runs independently of portal accounts and the hospital database. Disclose this history and confirm eligibility under the [competition rules](https://iqoobuilderscup.reskilll.com/) before submitting. No native Android package is included.
