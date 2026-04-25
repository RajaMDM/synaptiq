# 🧪 SYNAPTIQ

> **The Intelligent Data Management Learning System — packaged as a single React component you drop into anything.**

[![License: MIT](https://img.shields.io/badge/license-MIT-10B981?style=for-the-badge)](LICENSE)
[![Single file](https://img.shields.io/badge/single--file-React%20component-61DAFB?style=for-the-badge)]()
[![Stages](https://img.shields.io/badge/Stages-6-F59E0B?style=for-the-badge)]()
[![Status](https://img.shields.io/badge/Status-Drop--in%20ready-0EA5E9?style=for-the-badge)]()

SYNAPTIQ is a **headless, embeddable** interactive walkthrough of the modern enterprise data lifecycle — Data Sources, ETL/ELT, Data Quality, MDM, Consumption, and Reverse Sync. Each stage ships with deep-dive content cards, scenario exercises, board-style quizzes, an AI-in-the-stage section, and a zone-based interactive architecture diagram. Drop the file into your training site, internal wiki, onboarding flow, or product documentation — wherever a slide deck would otherwise have been.

---

## Why SYNAPTIQ exists alongside [The MDM Lab](https://data-alchemist.raja-cloudmdm.workers.dev)

These are deliberately different shipping formats for the same underlying expertise.

|  | The MDM Lab | SYNAPTIQ (this repo) |
|---|---|---|
| **Surface** | Hosted SaaS at a URL | Single React component |
| **Audience** | DM practitioners learning + practising | Senior architects briefing teams or building internal training |
| **Mode** | "I want to log in and pressure-test myself" | "I want to embed an architecture explainer in my own site / Confluence / onboarding" |
| **License** | Personal-use, hosted, free | MIT — fork, embed, modify |
| **AI** | Live AI tutors + workbenches | AI **content sections per stage**, no live AI calls |
| **Output** | Live tool you log into | `<SYNAPTIQApp />` you render |

If you want a live, AI-powered, multi-role learning platform, go to The MDM Lab. If you want a richly-detailed component you can embed in your own React app and customise, you're in the right place.

---

## What's inside

Six lifecycle stages, each with the same five-slot structure:

| Stage | Focus | Color |
|---|---|---|
| 🗄️ **Data Sources** | Ingestion & Landing — files, APIs, streams, CDC, lakehouse | Sky blue |
| ⚙️ **ETL / ELT** | Processing & Orchestration — Medallion, dbt, Airflow, lineage | Orange |
| ✅ **Data Quality** | Validation & Gates — 6 dimensions, profiling, contracts | Emerald |
| 👑 **MDM** | Golden Record creation — match/merge, survivorship, hubs | Amber |
| 📊 **Consumption** | Value Delivery — analytics, ML features, reverse-ETL targets | Violet |
| 🔄 **Reverse Sync** | Source System Update — write-back, two-way contracts | Rose |

Each stage carries:
- **Intro** — one-paragraph framing of the stage
- **Deep-dive cards** — typically 5 per stage, each with content, tools, scenarios, pitfalls, best practices, occasional `alert` callouts
- **AI in this stage** — problem / approach / value / technique
- **Quiz** — 5 board-pattern multiple-choice questions with explanations
- **Scenario exercise** — a fully-spec'd enterprise prompt (e.g. *FinTrust Bank — Multi-Source Data Ingestion Strategy*, *RetailMax — Medallion Architecture Build-Out*) with role, problem, tasks, deliverables, hints, and difficulty
- **Architecture diagram** — interactive zone-based flow with labeled nodes and edges

All content is fictitious and brand-clean by design — no real client data, no real company names.

---

## Quick start

SYNAPTIQ is a single `.jsx` file. The fastest path to seeing it run:

### 1. Drop the file in

```bash
# In your existing React / Next.js / Vite project:
curl -O https://raw.githubusercontent.com/RajaMDM/synaptiq/main/SYNAPTIQ.jsx
```

### 2. Import and render

```jsx
import SYNAPTIQApp from './SYNAPTIQ';

export default function Page() {
  return <SYNAPTIQApp />;
}
```

### 3. Make sure these are in place

- **React 18+** — `useState`, `useEffect`, `useRef` are imported.
- **Tailwind CSS** — every visual is a Tailwind utility. Without Tailwind, you'll see unstyled text.
- **Google Fonts: Sora and Lora** — used for display and body text. Add to your `<head>`:

  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Lora:wght@400;500;600&display=swap" rel="stylesheet">
  ```

That's it. No npm install, no build pipeline beyond what your host app already has.

---

## Use cases

- **Internal training sites** — embed inside Backstage, Notion, Confluence (via iframe of a tiny host page), or your team's onboarding portal.
- **Architect briefings** — deeper than slides, faster than a workshop.
- **Pre-sales education** — show prospects the lifecycle before pitching a tool.
- **University & bootcamp curricula** — drop into an LMS as a self-contained module.
- **Personal study reference** — clone, run locally, modify the content to match your own org.

---

## Customising

Two patterns work well:

**Lightweight — content only.** Edit the `CONTENT` object at the top of `SYNAPTIQ.jsx`. Every card, quiz question, and scenario is data, not code. You can rewrite the entire experience for your own domain (Healthcare-only, Banking-only, Telco-only) by editing strings.

**Heavier — split into stage modules.** For a long-term fork, split each stage's content into its own file (`stages/sources.js`, `stages/etl.js`, ...) and import them into the main component. Keeps the component file small and lets multiple authors work in parallel.

---

## What this isn't

- **Not an AI app.** The "AI in this stage" sections describe how AI applies to each lifecycle stage; they don't make live AI calls. For live AI tutoring, workbenches, and team simulations, see [The MDM Lab](https://data-alchemist.raja-cloudmdm.workers.dev).
- **Not a tutorial generator.** The content is hand-curated, not auto-generated. Treat the source as authored material, not an output of a prompt.
- **Not exam-prep for any specific certification.** Aligned to industry practice, not to CDMP / DAMA / vendor exam blueprints.

---

## License

MIT — see [LICENSE](LICENSE). Use it, fork it, embed it, modify it. Attribution appreciated but not required.

---

## Author

**Raja Shahnawaz Soni** — Senior Data Architect & MDM Specialist · Dubai · 20+ yrs.
- The MDM Lab: [data-alchemist.raja-cloudmdm.workers.dev](https://data-alchemist.raja-cloudmdm.workers.dev)
- LinkedIn: [linkedin.com/in/raja-shahnawaz](https://www.linkedin.com/in/raja-shahnawaz/)
- Email: [raja.cloudmdm@gmail.com](mailto:raja.cloudmdm@gmail.com)
- GitHub: [github.com/RajaMDM](https://github.com/RajaMDM)

---

<sub>SYNAPTIQ · The Intelligent Data Management Learning System · © 2026 Raja Shahnawaz Soni · MIT-licensed</sub>
