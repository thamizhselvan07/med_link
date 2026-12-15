# MedHub+ · Hospital accessibility and intake

**[Open Relay](https://med-link-ten.vercel.app/relay/)** · [Staff scanner](https://med-link-ten.vercel.app/relay/?desk=1) · [Pitch, architecture and evaluation](RELAY.md)

Relay helps someone ask for support at a hospital desk in English, Tamil or Tanglish. Try **Tanglish**, choose the two suggested requests, then create a bilingual pass. Staff can read it on the same phone or scan it offline on another device. No account required. Use fictional examples only.

### Two-way desk conversation

Choose **Staff message** and tap **Please wait here**. Read the English and Tamil pair together. Choose **Patient reply**, type a fictional request or tap a support option, then play it with an installed voice. Speech input requires a compatible browser and installed offline pack. Eight staff phrases have built-in translations. Other captions stay in their original language.

**Urgent help** shows a full-screen request for nearby assistance. It places no call. The phrase detector can miss urgent messages and cannot evaluate urgency. Never rely on it for emergencies. Saved passes expire in this tab after 15 minutes. Clear them before sharing a phone. Copied codes remain readable.

### Communicate without typing

Open the [homepage](https://med-link-ten.vercel.app/) and choose **Talk board**. Show the large bilingual text or play a phrase with an installed local voice. For offline use open [Relay](https://med-link-ten.vercel.app/relay/), wait for **Ready offline**, then select **Talk board**. Camera and audio are optional.

**Release scope** — This is a public prototype for fictional scenarios. The portal uses shared demo identities. Keep personal details and patient records out of it. See the [evaluation and deployment limits](RELAY.md#evaluation-and-release-limits).

## Existing MED+ queue simulator

[Open MED+](https://med-link-ten.vercel.app/portal) · [Choose a role](https://med-link-ten.vercel.app/login) · [Try intake](https://med-link-ten.vercel.app/patient/start) · [API readiness](https://med-link-api-production.up.railway.app/health)

Follow one fictional hospital visit from check-in to a nurse recording measurements, a doctor accepting an appointment and a patient viewing the result. Change roles in the same browser to see how each action updates the queue and schedule.

> **Educational demo. Use invented data only.** Public demo accounts share a workspace within one browser profile. MED+ cannot diagnose, provide medical advice, dispatch an ambulance, contact a clinician or send an SMS. Never use it for patient care.

## Try it in three minutes

1. Open the [patient login](https://med-link-ten.vercel.app/login?role=patient). Choose **Patient** and click **Access Hospital Portal**. Open **Doctors**, pick a date and an available time in IST and request Dr. Priya Sharma.
2. Sign out. Choose [Doctor](https://med-link-ten.vercel.app/login?role=doctor) in the **same browser**. Open [Appointments](https://med-link-ten.vercel.app/doctor/appointments) and accept the request for Asha Demo. Check the schedule for that day.
3. Switch back to Patient. Check **Appointments** and **Notifications** for the confirmation. A second request for the same slot should be rejected.
4. For a separate walk-in visit, use [Intake](https://med-link-ten.vercel.app/patient/start). Try a fictional name, age and symptom. Skip measurements to see how incomplete records are handled. Save the token, then sign in as Nurse to find that visit in the queue.

### Demo access

Open [the role picker](https://med-link-ten.vercel.app/login), choose a role and open the portal. The browser fills the public demo identity. For doctor access, select the matching doctor from the dropdown. Anyone can switch demo roles. Never use real patient data.

| Role | Main tasks |
| --- | --- |
| Patient | Search specialties, book available times, reschedule, cancel, export a confirmed appointment to a calendar and review visit history |
| Doctor | Confirm or decline requests, take a visit, add a simulation note and close the visit |
| Nurse | Filter the queue, record measurements and assign a doctor |
| Reception | Register a walk-in and issue a queue token |
| Administrator | Check active visits, intake statistics and recent workspace actions |

**Visit rules** — The demo offers 30-minute slots from 09:00 to 17:00 India time within 90 days. Pending requests hold a time. Moving a visit requests approval again. Cancelling frees the slot. Calendar exports are static snapshots. Remove or update a previously imported event manually after a change.

**Browser updates** — The current entry page shows five roles, including Reception. If a four-role login screen appears, use a hard refresh or open the link in a private window. A private window has its own workspace.

A new browser workspace starts with **6 fictional patients, 5 doctors, 3 appointments and 1 report**. The appointments cover pending, booked and completed states. The patient login always opens P001. A kiosk token tracks a separate visit. Use a private window for an independent demo.

## Design references

The workflow draws on [MyChart visit summaries](https://www.mychart.org/Features), [NHS appointment management](https://www.nhs.uk/nhs-app/help/appointments/hospital-and-other-appointments/) and [Apollo 24|7 specialty listings](https://www.apollo247.com/hospital/apollo-first-med-hospitals-p-h-road-in-chennai-98943c10-32b4-4d25-8282-da0c2afc73ab). MED+ is an independent simulation.

## Architecture

```mermaid
flowchart TD
    A[React and Vite on Vercel] --> B[Node HTTP API on Railway]
    B --> C{Workspace and role checks}
    C --> D[Intake and vitals]
    C --> E[Appointment requests]
    D --> F[Rule-based queue ordering]
    E --> G[Confirmation and notifications]
    F --> H[Versioned workspace]
    G --> H
    H --> I{Configured storage}
    I -->|MongoDB URI| J[(MongoDB)]
    I -->|Local file| K[(SQLite)]
    H --> L[Dashboard queries]
    L --> A
```

- **Data integrity** — One database handles a workspace. Every update checks the previous revision before committing. Conflicting requests retry against fresh data. A failed write cannot produce a booking confirmation.
- **Scheduling** — A pending request reserves the time for both doctor and patient. Rejection releases it. Confirmation and completion enforce the previous state. Times are stored in UTC and grouped by Indian calendar day.
- **Data boundaries** — Each browser generates a random workspace key. Sign-in creates a four-hour session. A new login replaces the previous session. Workspaces expire 24 hours after their last write. This is a small demo with public role switching, not a production identity system.
- **Updates** — Screens refresh by polling. The waiting view displays queue tokens without patient names. The staff view requires a role session.
- **Languages** — UI dictionaries cover English, Tamil, Hindi, Telugu, Malayalam and Kannada. Coverage varies. Free text is preserved without external translation. Voice input depends on browser support.

## How the score works

[The scoring module](backend/ai/riskModel.js) uses deterministic rules. Missing measurements leave the score unassigned. Selected text flags can trigger manual review. Labels include `REVIEW`, `LOW`, `MEDIUM`, `HIGH` and `EMERGENCY`. The numbers illustrate sorting only. No clinical accuracy, trained-model performance or diagnostic validity has been established.

## Run locally

Use **Node.js 22.16+ on the 22.x line** and npm. The default SQLite path requires no external database process.

```bash
git clone https://github.com/thamizhselvan07/med_link.git
cd med_link/backend
npm install
npm test
npm start
```

In a second terminal from the repository root, start the UI.

```bash
cd frontend
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173). Check [localhost:5000/health](http://localhost:5000/health) for readiness. Run `npm run build` in `frontend` to verify the production bundle.

## Deployment and data lifecycle

| Service | Root | Build | Start or output |
| --- | --- | --- | --- |
| Vercel | `frontend` | `npm run build` | `dist` |
| Railway | `backend` | Node 22 image, verified source archive | `node server.js` |

Vercel builds from `main`. The Railway service runs [backend revision 3c870ec](https://github.com/thamizhselvan07/med_link/tree/3c870ecbfec3685ce751fd235d3717b5b9691665/backend) from a pinned GitHub source archive. It checks SHA-256 before starting. To release backend changes, update both the archive commit and checksum in the Railway start command or connect the repository directly. Frontend pushes alone do not update the API.

SQLite runs on the `medlink-db` volume mounted at `/data` with one API instance. The deployment uses the Railway trial allowance and may sleep while idle. The first request can take longer. The old Render deployment is outside this release.

The browser needs only the public API origin. Keep all database credentials in the backend host's secret settings.

| Variable | Location | Purpose |
| --- | --- | --- |
| `VITE_MEDLINK_ORIGIN` | Frontend | Optional production API origin without a trailing slash or `/api` |
| `VITE_API_URL` | Frontend | Local development API origin |
| `MONGODB_URI` | Backend | Optional database URI including database name. Enables the isolated `medlink_demo_v2` collection and expiry index |
| `DEMO_DB_PATH` | Backend | SQLite file path when no MongoDB URI is configured. Defaults to `medlink-demo.sqlite` |
| `FRONTEND_ORIGIN` | Backend | Additional allowed browser origin |
| `PORT` | Backend | Host-assigned HTTP port, locally 5000 |

The API seeds each workspace on first use. Existing clinical collections and legacy JSON fixtures are never imported. **A local SQLite file on an ephemeral host may reset on restart or redeploy.** Use MongoDB or a mounted persistent disk for restart persistence. SQLite is intended for a single service instance. Never commit a URI or a database file.

## Verification and troubleshooting

- **Readiness** — [Health](https://med-link-api-production.up.railway.app/health) should include `version`, `database` and `mode` after checking the data store. A failed check returns HTTP 503.
- **Session expired** — Sign in again. Keep role changes in the same browser profile. Clearing site storage starts a separate workspace.
- **Booking conflict** — Check pending and confirmed appointments before choosing another time. The booking window is 90 days.
- **Tests** — [Integration tests](backend/test/app.test.js) exercise missing inputs, ordering, workspace isolation, concurrent reservations, failed writes, SQLite reopen, assignment and logout. They use synthetic records only.

## Code map

| Path | Responsibility |
| --- | --- |
| [server.js](backend/server.js) | HTTP boundary, demo sessions and readiness |
| [routes/demo.js](backend/routes/demo.js) | Role checks, booking transitions and dashboard queries |
| [demo.js](backend/demo.js) | Seed records and queue ordering |
| [config/db.js](backend/config/db.js) | SQLite and MongoDB adapters |
| [Frontend](frontend/src) | React screens, language dictionaries and navigation |

The active API uses the modules above. Older SQL controllers, sample files and SMS integrations are excluded from the running server. Production use would require independent clinical validation, individual identities, privacy and security review, tested backups and operational monitoring.

Built by [Thamizh Selvan Gopi](https://github.com/thamizhselvan07) for Kanini Hackathon 2026.
