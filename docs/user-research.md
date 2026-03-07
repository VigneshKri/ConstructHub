# ConstructHub — User Research Summary

**Research type:** Generative interviews + competitive analysis  
**Goal:** Understand the day-to-day tooling pain points of construction project managers and site supervisors  
**Participants:** 6 people (3 project managers, 2 site supervisors, 1 field inspector) across mid-size construction firms
**Duration:** 45–60 min per session, semi-structured format
**Focus areas:** Current tooling, communication workflows, pain points around reporting, risk, compliance, and feedback loops  

---

## Key Findings

### Finding 1 — Fragmentation is the #1 pain point

Every participant used 3–5 disconnected tools for a single project: Excel for budgets, email threads for compliance permits, WhatsApp for risk escalations, and Notion or Google Docs for reports.

> *"I spend the first hour of every Monday morning pulling numbers from four different places just to write the weekly status update."*
> — Project Manager, civil construction firm

**Design implication:** A unified data model was essential. ConstructHub uses a single `DataContext` so every module reads from the same source — no copy-paste between views.

---

### Finding 2 — Permit expiry is a high-stakes miss no one has a system for

3 of 6 participants admitted to at least one permit lapsing without notice in the past 12 months. Current workflow: a calendar invite, usually set once and never revisited.

> *"We had to stop work on a bridge section for two days because someone missed the re-inspection window. That cost us more than the permit itself."*
> — Site Supervisor, infrastructure contractor

**Design implication:** The Compliance module surfaces expiry-window alerts at 60 / 30 / 14 day thresholds. The anomaly engine re-evaluates on every data change — not just on page load.

---

### Finding 3 — Risk registers exist on paper, not in practice

All participants had a risk register template mandated by their company. Most filed it at project start and never updated it. High-severity items weren't escalated because there was no visible signal that they were accumulating.

> *"The register lives in a SharePoint folder no one opens unless there's an audit."*
> — Project Manager, commercial construction

**Design implication:** The Risk Register surfaces a "Risk Cluster Detected" danger alert when ≥ 3 high-severity open risks exist simultaneously — making the invisible visible without requiring manual review.

---

### Finding 4 — Stakeholder communication is intuition-driven

None of the PMs had a formal stakeholder map. Communication strategies were entirely tacit ("I know to keep the Council updated weekly, the contractor only needs the big decisions"). There was no artifact to hand over when PMs rotated off a project.

> *"When my colleague went on parental leave mid-project, we lost all the context about who cared about what. It took us three weeks to rebuild it."*
> — Project Manager, urban development firm

**Design implication:** The Stakeholder Map auto-assigns a communication strategy (Manage Closely / Keep Satisfied / Keep Informed / Monitor) based on Interest × Influence scores, creating a transferable artifact team members can hand over.

---

### Finding 5 — There is no feedback loop between site and product decisions

Field inspectors and contractors had no mechanism to influence what tools or processes were prioritised. Feature requests went to a generic inbox and were rarely acknowledged.

> *"I've suggested the same thing three times. I have no idea if anyone read it."*
> — Field Inspector

**Design implication:** The Feature Request Board includes community upvoting and RICE priority scoring — requests are ranked by measurable impact, not who shouted loudest. Every submitter can see where their request sits in the queue.

### Finding 6 — No structured way to communicate what shipped or why

PMs and supervisors had no consistent mechanism for communicating changes — whether to processes, tools, or project scope. Updates were sent ad hoc via WhatsApp or email, with no version history or change rationale. Field teams frequently acted on outdated information.

> *"Half the time my team is working from last week's process because no one told them it changed. The update was in an email they missed."*
> — Project Manager, commercial construction

**Design implication:** The Release Notes module provides a versioned, typed changelog (Feature / Bug Fix / Security / Improvement) so teams always know what changed and when. The PRD Generator complements this by giving PMs a structured starting point for communicating intent before work begins — reducing ambiguity between PMs, supervisors, and contractors.

---

## Personas

### Persona 1 — "Overloaded Omar"

| Attribute | Detail |
|---|---|
| Role | Senior Project Manager |
| Experience | 12 years in civil construction |
| Tools | MS Project, Excel, email, WhatsApp |
| Goal | Finish projects on time and under budget without being in every meeting |
| Frustration | Status reporting takes 3+ hours/week; he's always reacting, never proactive |
| Success metric | Weekly status report written in < 20 minutes |

### Persona 2 — "Checklist Carol"

| Attribute | Detail |
|---|---|
| Role | Site Supervisor |
| Experience | 7 years on-site |
| Tools | Clipboard, phone camera, email |
| Goal | Keep the site safe and compliant; nothing shuts us down |
| Frustration | Permit renewal dates are scattered across email; near-misses are common |
| Success metric | Zero permit lapses per year |

### Persona 3 — "Invisible Ivan"

| Attribute | Detail |
|---|---|
| Role | Field Inspector (subcontractor) |
| Experience | 4 years |
| Tools | Phone, WhatsApp, paper forms |
| Goal | Do good work and have his findings acted on |
| Frustration | Submits reports that disappear; no visibility on whether risks are addressed |
| Success metric | Every reported risk shows a status update within 48 hours |

---

## Competitive Analysis

| Capability | ConstructHub | Procore | Buildertrend | Monday.com |
|---|:---:|:---:|:---:|:---:|
| Budget tracking | ✓ | ✓ | ✓ | ✓ |
| Compliance / permit tracking | ✓ | ✓ | – | – |
| Risk register | ✓ | ✓ | – | – |
| Stakeholder map | ✓ | – | – | ✓ |
| OKR / goal tracking | ✓ | – | – | ✓ |
| Feature request backlog (RICE) | ✓ | – | – | – |
| NPS tracking | ✓ | – | – | ✓ |
| AI-assisted PRD generation | ✓ | – | – | – |
| Versioned release notes | ✓ | – | – | – |
| In-browser AI (no data leaves device) | ✓ | – | – | – |
| Free / open-source | ✓ | – | – | – |

**Key differentiator:** ConstructHub is the only tool in this set that combines construction-specific operational workflows (permits, risk clusters, asset maintenance) with product-management tooling (OKRs, RICE scoring, NPS) in a single interface — relevant for construction-tech companies building software for the sector.
