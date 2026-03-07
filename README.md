# ConstructHub — PM Portfolio Project

**Role:** Solo product manager and builder
**Process:** User research → PRD → Design decisions → Working product
**Artifacts:** [Product Requirements Document](docs/prd.md) · [User Research](docs/user-research.md)

---

## The problem

Construction project managers run 3–5 disconnected tools per project. Status reports take 2–3 hours to compile manually. Permit lapses go unnoticed until work stops. Risk registers are created at kickoff and never revisited.

Six generative interviews with project managers, site supervisors, and contractors revealed three root causes:

1. **No single source of truth** — budget, risk, compliance, and project data live in separate tools with no cross-visibility
2. **No proactive alerting** — teams find out about problems (permit expiry, budget overrun, overdue maintenance) reactively, usually too late
3. **Access mismatches** — everyone gets the same view, so PMs spend time fielding questions that a role-aware interface would eliminate

---

## What I built to test these hypotheses

A fully functional, role-aware construction management platform — 17 modules covering the complete project lifecycle. No backend, no mock data endpoint — real interactions with real persistence, so the product thinking is demonstrable, not theoretical.

---

## Key product decisions

**Proactive alerting over dashboards**
The insight from research wasn't "people need more charts" — it was "people find out about problems too late." So the alerting engine watches every data change and surfaces issues in a notification drawer before they escalate. Budget burn rate, permit windows, risk clusters, fleet downtime — all automatically monitored.

**Role-based access as a first-class feature**
Research showed that information overload was as damaging as information gaps. A Contractor doesn't need OKR tracking. A Field Inspector doesn't need the roadmap. Four roles (Product Owner, Site Supervisor, Contractor, Field Inspector) each see only what's relevant to their job — modelled on how actual construction teams are structured.

**AI as an accessibility layer, not a gimmick**
Not every user will navigate five charts to answer "are we on track this quarter." Natural-language querying lets any role ask questions in plain English and get answers from their own data. Five provider options (including fully offline, in-browser inference) mean the feature works regardless of client data policy.

**Scope discipline**
Early sketches had 25+ modules. Research narrowed it to the modules people actually complained about lacking. The [PRD](docs/prd.md) documents what was cut and why. The [user research](docs/user-research.md) shows which interview findings drove each inclusion decision.

---

## Modules

**Operations**

| Module | What it does |
|---|---|
| Budget Tracker | Track allocated vs. spent per line item; surface overruns and burn-rate projections before they become crises |
| Asset Management | Equipment registry with maintenance schedules; flags overdue maintenance and high fleet downtime |
| Project Hub | Project status across phase, priority, and spend; automatic overdue detection |
| Risk Register | Severity × likelihood matrix with owner assignment; triggers a "Risk Cluster" alert at ≥ 3 simultaneous high-severity open risks |
| Compliance | Permit and certification registry; tiered expiry alerts so nothing lapses unnoticed |

**Product**

| Module | What it does |
|---|---|
| Roadmap | Quarterly initiative board — what's planned, in progress, and shipped |
| OKR Tracking | Objectives with key results and check-in history; progress rings make status visible at a glance |
| Feature Requests | RICE-scored backlog with community upvoting — prioritisation by impact, not by who shouts loudest |
| Stakeholder Map | Interest × Influence quadrant with auto-assigned communication strategies; a transferable artefact when PMs rotate off |
| NPS Survey | In-app feedback with score distribution and trend tracking |
| Release Notes | Versioned changelog for communicating what shipped and why |
| PRD Generator | AI-assisted product requirements doc — structured form to finished markdown in one step |

**Analytics**

| Module | What it does |
|---|---|
| Dashboard | Live KPI cards, activity feed, and anomaly alerts across all modules |
| AI Analytics | Ask questions about your data in plain English — five AI provider options |
| Product Metrics | Feature velocity, NPS trend, cohort analysis |
| Gantt Chart | Project timeline with zoom and PDF export |
| Retention Table | Cohort retention heatmap with role-segment filters |

---

## Role-based access

Each role sees only the modules relevant to their work.

| Module | Product Owner | Site Supervisor | Contractor | Field Inspector |
|---|:---:|:---:|:---:|:---:|
| Dashboard | ✓ | ✓ | ✓ | ✓ |
| Budget Tracker | ✓ | ✓ | | |
| Assets | ✓ | ✓ | ✓ | ✓ |
| Projects | ✓ | ✓ | ✓ | |
| Risk Register | ✓ | ✓ | | ✓ |
| Compliance | ✓ | ✓ | | ✓ |
| Gantt | ✓ | ✓ | ✓ | |
| AI / Metrics / Roadmap / OKRs / PRD / Retention / Stakeholders | ✓ | | | |

---

## AI providers

Five options, one config panel — switch without touching code. API keys are entered at runtime and never committed to the repository.

| Provider | How it works |
|---|---|
| Demo | Offline intent-scoring engine — no network, no key required |
| Ollama | Local inference on your machine |
| Groq | Fast cloud inference |
| Gemini | Google Cloud inference |
| WebLLM | In-browser via WebGPU — data never leaves the device |

---

## Running it locally

```bash
git clone <repo>
cd learn-project
npm install
npm run dev        # http://localhost:5173
```

Pick any demo user from the login screen — no credentials required. To reset demo data, use the **↺ Reset Demo** button in the top-right toolbar.

**To run the tests:**

```bash
npm run test
```

24 unit tests covering every alerting rule in the anomaly detection engine.

**Optional: local AI with Ollama**

```bash
ollama pull llama3 && ollama serve
npm run dev
```

---

## Stack

React 19 + Vite 6. No backend — all data in `localStorage` with a backend-agnostic data layer. No external UI component libraries. AI inference via `@mlc-ai/web-llm` (WebGPU), Groq, Gemini, or Ollama.

