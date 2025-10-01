# Roadmap (Task List)

## Week 1 — M1
- [ ] E1: Add Supabase migrations (`001_initial_schema.sql`, `003_rls_policies.sql`) and seed.
- [ ] E1: Typegen + client (`database.types.ts`, `supabase.ts`) and replace mocks with hooks.
- [ ] E2: Add PWA manifest, icons, register service worker.
- [ ] E2: Implement `sw.ts` (Workbox): app shell cache, NetworkFirst for API, background sync queue `hearings-sync`.
- [ ] E2: Add Dexie (`db.ts`) with `hearingsCache`, `alertsCache`, `syncQueue`, hydrate on load.
- [ ] E3: Schema for `webpush_subscriptions` with RLS; minimal subscribe UI.

## Week 2 — M2
- [ ] E3: Edge function `ingestCauseList` (05:30 IST), idempotent upsert; `sendWebPush` with VAPID; outbox/DLQ.
- [ ] E4: `prompts/registry.json`, `prompts/examples/*.yaml`, helper `registry.ts`.
- [ ] E4: `vector_client.ts` (Qdrant/pgvector wrapper), `embed.ts` stub, seed one doc.
- [ ] E6: `createInvoicePDF.ts` with GST fields + UPI/NEFT QR; CSV export.
- [ ] E7: `audit_logs` table, error reporting, breach workflow doc.
- [ ] Perf/Cost: Lighthouse PWA pass; update COST_TABLE + 50% cut plan.

## Acceptance Criteria (per MVP slice)
- **Today’s Hearings & Alerts** renders from Postgres, works offline, pushes at least 1 test alert.
- Empty-state UX when env/migrations missing; no crashes.
- All secrets kept out of client except `VITE_*`.
