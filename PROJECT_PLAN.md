# Court Alerts & Diary (PWA) — Project Plan

**Owner:** @sushblock  
**Timeline (pilot):** 2 weeks to usable beta  
**Target stack:** React+Vite PWA, Supabase (Postgres+pgvector, Mumbai), Web Push (VAPID), Dexie/IndexedDB, Workbox  
**Cost ceiling:** ₹800–₹2,000 / month (optimize down by 50% plan included)

## Objectives (What success looks like)
- MVP slice “Today’s Hearings & Alerts” is **live**, **installable**, **offline-first**, and **push-ready**.
- RLS-enforced multi-tenancy; no PII in logs; DPDP-friendly data residency.
- Prompt Registry + RAG scaffolding present (even if stubs), with **non‑AI fallback**.
- Billing PDF and basic ledger generate correctly with GST fields.

## Epics
- **E1: Live Data & RLS** — migrations, policies, hooks replacing mocks.
- **E2: PWA Offline & Install** — Workbox SW, manifest, IDB cache, background sync.
- **E3: Alerts Pipeline** — subscribe, cron ingest, idempotent send, DLQ.
- **E4: Prompt Registry & RAG Scaffolding** — registry, embeddings, vector client.
- **E5: Filing Co‑Pilot (PDF preflight)** — validator for margins/fonts/page size; bundle maker (stub ok).
- **E6: Billing & Ledger (MVP)** — GST invoice PDF with UPI/NEFT links, CSV export.
- **E7: Security, DPDP & Observability** — audit log, minimal traces, breach workflow stub.

## Sprints & Milestones
- **M1 (Week 1):** E1, E2, start E3. Deliver: live hearings list, offline day-book, installable PWA.
- **M2 (Week 2):** Finish E3, E4 stubs, E6 minimal. Deliver: push alerts, prompt registry seed, invoice PDF.

## Definition of Done (DoD)
- Tests: unit for pure logic, e2e “happy path”, contract for hooks.
- Docs: README updated, ENV_GUIDE present, run/deploy in ≤5 steps.
- Security: RLS enforced, secrets not in client; no PII in logs.
- Performance: FCP < 1.5s (3G), Lighthouse PWA passes.
- Cost: COST_TABLE updated, includes 50% cut plan.

## Risks & Mitigations
- **Connector limits / env misconfig:** Documented ENV_GUIDE; soft-fail UI state.
- **Court source variability:** Ingest is idempotent with DLQ; manual upload fallback.
- **Model cost/latency:** Non‑AI fallback; local/small models for summaries.

---

## Work Breakdown (High level)
- E1: Migrations + RLS + hooks (use-hearings, use-alerts, use-matters), `.env` wiring.
- E2: Manifest, icons, `sw.ts` (Workbox), Dexie cache + background sync.
- E3: Subscribe UI, VAPID keys, `ingestCauseList` edge function, `sendWebPush` worker, outbox/DLQ.
- E4: `/prompts/registry.json`, Supabase table, `vector_client.ts`, `embed.ts` (stub), seed prompts.
- E5: `pdfPreflight.ts` validator + tests, bundle index stub.
- E6: `createInvoicePDF.ts` (GST), CSV export, seed invoice.
- E7: Audit log table, minimal OTEL or error reporting, breach workflow doc.

See `ROADMAP.md` for granular tasks and `issues.csv` for pre-baked issues.
