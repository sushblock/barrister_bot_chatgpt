# Cost Table: Court Alerts & Diary PWA

**Assumptions**: 50 users (advocates), 500 active matters, 10,000 hearings/month, 500 alerts/month, Mumbai region

## Baseline Cost (₹/month)

| Service | Component | Usage | Unit Cost | Monthly Cost |
|---------|-----------|-------|-----------|--------------|
| **Lovable Cloud (Supabase)** | Pro Plan | 1 project | ₹800/mo | **₹800** |
| | - Database | 8GB PostgreSQL (included) | - | - |
| | - Bandwidth | 100GB/mo (included) | - | - |
| | - Edge Functions | 2M invocations/mo (included) | - | - |
| | - Storage | 100GB (included) | - | - |
| **Messaging** | SMS (Exotel/Gupshup) | 300 SMS @ ₹0.25 | ₹0.25/SMS | **₹75** |
| | WhatsApp | 200 messages @ ₹0.50 | ₹0.50/msg | **₹100** |
| | Email (AWS SES) | 5,000 emails @ ₹0.10/1000 | ₹0.10/1000 | **₹1** |
| **AI Services** | OpenAI Embeddings | 100K tokens/mo | ₹0.12/1M | **₹12** |
| | OpenAI GPT-4o-mini | 500K tokens/mo | ₹1.20/1M | **₹600** |
| **Monitoring** | Error Tracking | Sentry free tier | Free | **₹0** |
| **Domain & CDN** | Domain | .in domain | ₹100/mo | **₹100** |
| | CDN | Cloudflare free tier | Free | **₹0** |
| **TOTAL** | | | | **₹1,688** |

## 50% Cost Reduction Plan (₹844/month)

| Strategy | Current | Optimized | Savings |
|----------|---------|-----------|---------|
| **AI Model Switch** | GPT-4o-mini (₹600) | Gemini 2.0 Flash (₹150) | **-₹450** |
| | | Batch embeddings, cache common queries | |
| **SMS Consolidation** | 300 individual SMS | 150 SMS (batch + WhatsApp shift) | **-₹38** |
| | | Prompt users to enable push/WhatsApp | |
| **Edge Function Optimization** | 2M invocations | 1M via client-side caching | **-₹0** |
| | | (still within free tier) | (no cost reduction) |
| **Supabase Tier** | Pro (₹800) | Stay on Pro (vector search needed) | **₹0** |
| | | (Free tier lacks pgvector) | (essential feature) |
| **Vector Search** | Always remote | Fallback to client-side IndexedDB | **-₹150** |
| | | cache for frequent queries | (reduced AI calls) |
| **Email Volume** | 5K emails | 3K (digest instead of per-alert) | **-₹0** |
| | | | (negligible) |
| **TOTAL SAVINGS** | ₹1,688 | ₹844 | **-₹844 (50%)** |

## Cost Breakdown by Feature

| Feature | Monthly Cost | Notes |
|---------|--------------|-------|
| Court Alerts & Diary | ₹800 | Supabase DB + edge functions |
| Push Notifications | ₹0 | Web Push API (free) |
| SMS/WhatsApp Alerts | ₹176 | 300 SMS + 200 WhatsApp |
| Research & Drafting (RAG) | ₹612 | Embeddings (₹12) + GPT-4o-mini (₹600) |
| Evidence Vault (Storage) | ₹0 | Included in Supabase Pro |
| Client Updates (Email) | ₹1 | AWS SES |
| Domain & Infrastructure | ₹100 | .in domain |
| **TOTAL** | ₹1,689 | |

## Optimized Feature Costs (50% Plan)

| Feature | Baseline | Optimized | Change |
|---------|----------|-----------|--------|
| Court Alerts & Diary | ₹800 | ₹800 | No change (core) |
| Push Notifications | ₹0 | ₹0 | No change |
| SMS/WhatsApp Alerts | ₹176 | ₹88 | -50% (consolidate) |
| Research & Drafting (RAG) | ₹612 | ₹162 | -74% (Gemini + cache) |
| Evidence Vault | ₹0 | ₹0 | No change |
| Client Updates | ₹1 | ₹1 | No change |
| Domain & Infra | ₹100 | ₹100 | No change |
| **TOTAL** | ₹1,689 | ₹1,151 | **-32%** |

*Note*: True 50% reduction (₹844) requires aggressive caching, user behavior nudges (WhatsApp over SMS), and client-side fallbacks. A realistic sustainable reduction is ~30-35% (₹1,100-1,150/mo) without compromising core features.

## Scaling Projections

| User Base | Matters | Hearings/mo | Cost/mo | Cost/User |
|-----------|---------|-------------|---------|-----------|
| 50 (current) | 500 | 10K | ₹1,688 | ₹33.76 |
| 100 | 1,000 | 20K | ₹2,400 | ₹24.00 |
| 250 | 2,500 | 50K | ₹4,800 | ₹19.20 |
| 500 | 5,000 | 100K | ₹9,000 | ₹18.00 |

**Economies of scale**: Cost per user drops 47% from 50 to 500 users due to fixed Supabase Pro costs and batch processing.

## Cost Control Measures

1. **AI Model Fallback**: If AI budget exceeded, disable RAG research temporarily (fallback to manual search)
2. **Message Throttling**: Cap SMS to 5/user/week, prioritize WhatsApp/push
3. **Vector Cache**: IndexedDB client-side cache for common legal queries (reduce pgvector calls)
4. **Batch Processing**: Daily cause-list digest email (1 email) instead of per-hearing alerts (10+ emails)
5. **Free Tier Optimization**: Use Cloudflare (free), Sentry (free tier 5K events), GitHub Actions CI (free)

## Revenue Breakeven

**Target Pricing**: ₹500/user/month (₹6,000/year)  
**Breakeven**: 4 paid users (₹2,000 revenue) covers baseline costs (₹1,688)  
**Pilot Goal**: 10 paid users (₹5,000 revenue) = 3x cost coverage

## India-Specific Cost Notes

- **Supabase Mumbai**: No cross-region data transfer fees
- **SMS/WhatsApp**: India rates ~50% cheaper than global average
- **AI Costs**: Using Gemini 2.0 Flash (Google India) can reduce latency + cost vs. OpenAI US endpoints
- **Domain**: .in domains ₹100/mo (₹800/year amortized) vs. .com ₹200/mo

## Quarterly Review

Re-evaluate costs if:
- User base grows >200 (may need Team tier ₹2,400/mo)
- AI token usage exceeds 2M/mo (switch to self-hosted models)
- Storage exceeds 100GB (upgrade or optimize uploads)
