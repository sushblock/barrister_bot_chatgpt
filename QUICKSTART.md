# Quickstart: Court Alerts & Diary PWA

## What You Have Now

✅ **Professional legal design system** - Judicial blue palette, clean typography, dark mode  
✅ **Today's Hearings vertical slice** - Core dashboard with mock data  
✅ **Responsive UI** - Mobile-first design for Android-heavy user base  
✅ **Architecture documents** - ARCH_SUMMARY.md, ADR-001.md, COST_TABLE.md  
✅ **Semantic design tokens** - All colors in HSL, no hardcoded values

## Next Steps to Production

### Phase 1: Enable Lovable Cloud (Backend) - 15 min
**Why**: Store matters, hearings, alerts in PostgreSQL database

1. Click **"Connect Lovable Cloud"** button below
2. This provisions:
   - PostgreSQL database (Mumbai region)
   - Authentication system
   - Edge Functions runtime
   - pgvector extension (for RAG later)

### Phase 2: Database Schema - 30 min
Create tables for:
- `tenants` (law firms/chambers)
- `users` (advocates, clerks)
- `matters` (cases)
- `hearings` (court dates)
- `alerts` (notifications)

**Commands**:
```sql
-- Run in Lovable Cloud SQL Editor
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE matters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id),
  title TEXT NOT NULL,
  case_number TEXT,
  court_name TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_id UUID REFERENCES matters(id),
  hearing_date DATE NOT NULL,
  hearing_time TIME,
  courtroom TEXT,
  judge TEXT,
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Row-Level Security
ALTER TABLE matters ENABLE ROW LEVEL SECURITY;
ALTER TABLE hearings ENABLE ROW LEVEL SECURITY;
```

### Phase 3: Replace Mock Data with Real DB Queries - 20 min
Update `src/pages/Index.tsx`:
```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

const { data: todayHearings } = useQuery({
  queryKey: ['today-hearings'],
  queryFn: async () => {
    const { data } = await supabase
      .from('hearings')
      .select('*, matters(title, case_number, court_name)')
      .eq('hearing_date', new Date().toISOString().split('T')[0])
      .order('hearing_time');
    return data;
  }
});
```

### Phase 4: Add Authentication - 10 min
```typescript
// Use built-in Lovable Cloud auth
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';

<Auth supabaseClient={supabase} appearance={{ theme: ThemeSupa }} />
```

### Phase 5: Offline Support (PWA) - 1 hour
Install Vite PWA plugin:
```bash
npm install vite-plugin-pwa workbox-window
```

Configure in `vite.config.ts`:
```typescript
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Court Alerts & Diary',
        short_name: 'Court Alerts',
        description: 'Professional case management for Indian advocates',
        theme_color: '#1e40af', // primary blue
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
            handler: 'NetworkFirst',
            options: { cacheName: 'supabase-cache' }
          }
        ]
      }
    })
  ]
});
```

### Phase 6: Push Notifications - 30 min
Edge function `supabase/functions/send-alert/index.ts`:
```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const { userId, message, priority } = await req.json();
  
  // Web Push API integration
  const subscription = await getSubscription(userId);
  await webpush.sendNotification(subscription, JSON.stringify({
    title: 'Court Alert',
    body: message,
    icon: '/icon-192.png',
    badge: '/badge.png',
    data: { priority }
  }));
  
  return new Response(JSON.stringify({ sent: true }), {
    headers: { 'Content-Type': 'application/json' }
  });
});
```

### Phase 7: AI Features (Optional RAG) - 2 hours
See `prompts/examples/` for prompt templates.

Enable when:
- 50+ judgments uploaded
- Users request research assistance

Estimated cost: ₹600/mo (GPT-4o-mini) or ₹150/mo (Gemini Flash)

## Timeline to Pilot (14 days)

| Days | Tasks | Status |
|------|-------|--------|
| 1-2 | Backend setup, DB schema, RLS policies | 🟢 Ready to start |
| 3-4 | Auth, real data, hearing list | 🟢 Ready to start |
| 5-6 | Matter details, calendar view | ⚪ Pending |
| 7-8 | PWA setup, offline cache | ⚪ Pending |
| 9-10 | Push notifications, SMS integration | ⚪ Pending |
| 11-12 | User testing, bug fixes | ⚪ Pending |
| 13-14 | Deploy, onboard 5 pilot users | ⚪ Pending |

## One-Command Local Setup

```bash
# Clone project
git clone <your-repo-url>
cd court-alerts-pwa

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open http://localhost:5173

## Deploy (Auto-deploys on Lovable)

Every Git push auto-deploys to:
`https://your-project.lovableproject.com`

## Support

- **Docs**: [Architecture](./ARCH_SUMMARY.md) | [Cost Table](./COST_TABLE.md)
- **Contact**: Check Lovable dashboard for support

---

**Current Version**: 1.0.0 (Pilot) - Today's Hearings vertical slice  
**Next Milestone**: Full CRUD for matters + hearings (Week 2)
