# Architecture Summary: Court Alerts & Diary PWA

## Stack Decision
- **Frontend**: React 18 + Vite (PWA) instead of Next.js - faster cold starts, simpler deployment, better Workbox integration
- **Backend**: Lovable Cloud (Supabase) instead of Firebase - India region (Mumbai), PostgreSQL with pgvector built-in, competitive pricing
- **State**: React Query for server state, IndexedDB (Dexie) for offline cache
- **Vector DB**: pgvector on Supabase (included) - no separate Qdrant instance needed, reduces ops and cost
- **Push**: Web Push API + FCM fallback for legacy devices

## Key Trade-offs
1. **Vite over Next.js**: Lost SSR, gained faster dev server and simpler PWA setup - acceptable for SPA-first legal tool
2. **Supabase over Firebase**: Lost some Firebase-specific integrations, gained better PostgreSQL ecosystem and pgvector - better for RAG use case
3. **pgvector over Qdrant**: Lost specialized vector DB, gained operational simplicity - sufficient for 10K-100K documents
4. **Monorepo structure**: All code in single repo - simpler CI/CD, easier for small teams
5. **Edge Functions over Cloud Functions**: Cold start ~100ms faster, cheaper execution
6. **Optimistic UI**: Better perceived performance, requires conflict resolution - worth it for poor connectivity

## India Compliance
- **DPDP**: Data residency (Mumbai region), consent flows, data subject rights (export/delete), breach notification (72hr)
- **BCI Rule 36**: No advertising/solicitation features - WhatsApp/SMS only to clients of record with consent
- **Security**: OWASP ASVS L2, Row-Level Security (RLS) policies, audit logs on all mutations

## Cost Estimates (₹/month)
- **Baseline** (50 users, 500 matters, 10K hearings/mo): ₹1,200
  - Supabase Pro: ₹800 (includes 8GB DB, 100GB bandwidth, 2M edge fn invocations)
  - SMS/WhatsApp: ₹300 (Exotel/Gupshup - 500 messages)
  - Domain/CDN: ₹100
- **50% Reduction Plan**: ₹600 via aggressive caching, batch SMS, client-side vector search fallback

## Offline-First Strategy
- Service Worker (Workbox) caches app shell + static assets
- IndexedDB stores last 30 days hearings, matter details, drafts
- Background Sync queues mutations when offline
- Optimistic updates with server reconciliation on reconnect

## RAG Architecture
- **Corpus**: Indian Kanoon API, e-SCR, user-uploaded judgments
- **Embeddings**: OpenAI text-embedding-3-small (cheaper, 512-dim sufficient)
- **Retrieval**: pgvector cosine similarity top-5, rerank by recency + court hierarchy
- **Guardrails**: Citation verification, confidence threshold >0.7, fallback template if retrieval fails

## Security Model
- **Auth**: Email + OTP (no passwords to leak), device fingerprinting, session expiry 7 days
- **IAM**: Tenant-scoped RLS, role-based access (admin/advocate/clerk), least privilege
- **Audit**: Immutable logs (tenant_id, user_id, action, before/after state, timestamp, IP)
- **Secrets**: Environment variables + Supabase Vault, no secrets in code/logs
