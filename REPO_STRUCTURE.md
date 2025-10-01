# Repository Structure

```
court-alerts-pwa/
├── public/
│   ├── manifest.json              # PWA manifest (installable app)
│   ├── service-worker.js          # Workbox-generated SW
│   ├── icons/                     # PWA icons (192x192, 512x512)
│   └── robots.txt
│
├── src/
│   ├── assets/                    # Static assets
│   │   └── images/
│   │       └── logo.png
│   │
│   ├── components/
│   │   ├── ui/                    # shadcn components (button, card, etc.)
│   │   ├── layout/
│   │   │   ├── AppShell.tsx       # Main layout with sidebar
│   │   │   ├── Sidebar.tsx        # Navigation sidebar
│   │   │   └── Header.tsx         # Top bar with search, notifications
│   │   │
│   │   ├── hearings/
│   │   │   ├── HearingCard.tsx    # Single hearing display
│   │   │   ├── HearingsList.tsx   # Today's hearings list
│   │   │   └── HearingFilters.tsx # Court/date filters
│   │   │
│   │   ├── matters/
│   │   │   ├── MatterCard.tsx
│   │   │   └── MattersList.tsx
│   │   │
│   │   ├── alerts/
│   │   │   ├── AlertBadge.tsx
│   │   │   └── AlertsList.tsx
│   │   │
│   │   └── common/
│   │       ├── EmptyState.tsx
│   │       ├── LoadingSpinner.tsx
│   │       └── ErrorBoundary.tsx
│   │
│   ├── pages/
│   │   ├── Index.tsx              # Dashboard (Today's Hearings)
│   │   ├── Matters.tsx            # All matters
│   │   ├── Calendar.tsx           # Full calendar view
│   │   ├── Alerts.tsx             # Alerts center
│   │   └── NotFound.tsx
│   │
│   ├── hooks/
│   │   ├── use-mobile.tsx
│   │   ├── use-toast.ts
│   │   ├── use-offline.ts         # Online/offline status
│   │   └── use-hearings.ts        # React Query hook for hearings
│   │
│   ├── lib/
│   │   ├── utils.ts               # cn() helper
│   │   ├── db.ts                  # IndexedDB (Dexie) setup
│   │   └── supabase.ts            # Supabase client
│   │
│   ├── types/
│   │   ├── database.types.ts      # Supabase generated types
│   │   ├── hearing.ts
│   │   ├── matter.ts
│   │   └── alert.ts
│   │
│   ├── App.tsx                    # Root component with routing
│   ├── main.tsx                   # Entry point
│   ├── index.css                  # Design system
│   └── vite-env.d.ts
│
├── supabase/
│   ├── config.toml                # Supabase project config
│   ├── migrations/
│   │   ├── 001_initial_schema.sql # Tenants, users, matters, hearings
│   │   ├── 002_alerts_system.sql
│   │   ├── 003_rls_policies.sql   # Row-Level Security
│   │   └── 004_pgvector_setup.sql # Vector extension + embeddings table
│   │
│   ├── functions/
│   │   ├── sync-cause-lists/
│   │   │   └── index.ts           # Scheduled: Fetch daily cause lists
│   │   │
│   │   ├── send-alert/
│   │   │   └── index.ts           # Send push/SMS/email alert
│   │   │
│   │   └── search-rag/
│   │       └── index.ts           # RAG search over legal corpus
│   │
│   └── seed.sql                   # Sample data (10 matters, 50 hearings)
│
├── docs/
│   ├── ARCH_SUMMARY.md
│   ├── ADR-001.md                 # Stack decision
│   ├── API_DTOs.md                # Edge function contracts
│   ├── COST_TABLE.md              # Pricing breakdown
│   ├── PROMPT_GUIDE.md            # AI prompt best practices
│   └── DEPLOY.md                  # Deployment steps
│
├── prompts/
│   ├── registry.json              # Prompt versioning metadata
│   └── examples/
│       ├── draft_brief.yaml
│       ├── summarize_evidence.yaml
│       ├── translate_hi_en.yaml
│       ├── cause_list_digest.yaml
│       ├── invoice_email.yaml
│       └── sms_update.yaml
│
├── tests/
│   ├── e2e/
│   │   └── today-hearings.spec.ts # Playwright test for vertical slice
│   │
│   └── unit/
│       └── ai-eval-harness.test.ts # Prompt eval (hallucination, citations)
│
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Lint, type-check, test
│       └── deploy.yml             # Deploy to Lovable Cloud
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                 # Vite + PWA plugin
├── tailwind.config.ts
└── README.md
```

## Key Files Explained

### PWA Configuration
- **public/manifest.json**: App name, icons, theme colors, start URL
- **vite.config.ts**: `vite-plugin-pwa` with Workbox strategies (CacheFirst for assets, NetworkFirst for API)

### Database Schema (Supabase migrations)
- **001_initial_schema.sql**: `tenants`, `users`, `matters`, `parties`, `hearings` tables
- **003_rls_policies.sql**: Tenant isolation (`WHERE tenant_id = auth.jwt() ->> 'tenant_id'`)
- **004_pgvector_setup.sql**: `vector` extension, `embeddings` table (chunk, embedding, source, pin_cite)

### Edge Functions
- **sync-cause-lists**: Cron (05:30 IST daily), idempotent (upsert by court + case_no + date)
- **send-alert**: WhatsApp/SMS/Email ports, provider-agnostic
- **search-rag**: pgvector cosine similarity, rerank, pin-cite extraction

### Frontend State
- **React Query**: Server state (`useHearings`, `useMatters`)
- **IndexedDB (Dexie)**: Offline cache (last 30 days hearings, drafts)
- **Service Worker**: Background Sync for mutations when offline

This structure supports the 2-week pilot timeline with clear separation of concerns.
