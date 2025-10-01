# Apply & Run: Live Data Path

## 🎯 What's Been Implemented

✅ **Documentation Files**: All architecture documents printed above  
✅ **Database Schema**: Tenants, users, matters, hearings, alerts tables  
✅ **RLS Policies**: Tenant-scoped security for multi-tenancy  
✅ **Typed Client**: `src/lib/supabase.ts` with full TypeScript types  
✅ **React Query Hooks**: `use-hearings.ts`, `use-alerts.ts`, `use-matters.ts`  
✅ **Live Dashboard**: `src/pages/Index.tsx` now fetches real Postgres data  
✅ **Seed Data**: 3 matters, 5 hearings (3 today, 2 upcoming), 2 alerts  

---

## 🚀 5-Step Apply & Run

### **Step 1: Enable Lovable Cloud** (2 min)

Click the button below or go to Project Settings → Cloud → Enable:

**[Enable Lovable Cloud]**

This provisions:
- PostgreSQL database (Mumbai region)
- Authentication system (email/password)
- Edge Functions runtime
- Environment variables management

---

### **Step 2: Apply Database Migrations** (3 min)

1. Open **Cloud** tab → **SQL Editor**
2. Copy the **Migration 001: Initial Schema** from `MIGRATIONS.md`
3. Paste → **Run**
4. Copy the **Migration 003: RLS Policies** from `MIGRATIONS.md`
5. Paste → **Run**

You should see:
```
✅ 6 tables created
✅ 9 indexes created
✅ 4 triggers created
✅ RLS policies applied
```

---

### **Step 3: Create Environment File** (1 min)

1. Copy `.env.sample` to `.env`
2. Get your credentials from Cloud tab → **Settings** → **API**
3. Replace values:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

### **Step 4: Create Test User & Seed Data** (3 min)

**Create User:**
1. Go to Cloud tab → **Auth**
2. Click **Add User** → Use email/password
3. Save the user ID (UUID)

**Link User to Demo Tenant:**
```sql
-- In SQL Editor, replace YOUR_USER_ID and YOUR_EMAIL
INSERT INTO public.users (id, tenant_id, full_name, email, role)
VALUES (
  'YOUR_USER_ID',  -- from auth.users table
  '00000000-0000-0000-0000-000000000001',  -- demo tenant
  'Demo User',
  'YOUR_EMAIL',
  'admin'
);
```

**Run Seed Data:**
Copy the entire **Seed Data** section from `MIGRATIONS.md` → Paste in SQL Editor → Run

You should see:
```
✅ 1 tenant created (Sharma & Associates)
✅ 3 matters inserted
✅ 5 hearings inserted (3 today, 2 upcoming)
✅ 2 alerts created
```

---

### **Step 5: Launch & Verify** (1 min)

1. Refresh your app preview
2. You should see **live data** instead of mock data:
   - **Today's Hearings**: 3 cards with real DB data
   - **Stats**: Live counts from Postgres
   - **Loading state** while fetching

**Expected Output:**
```
Today's Hearings: 3
Active Matters: 3
Pending Alerts: 2
Upcoming This Week: 5
```

---

## ✅ Verification Checklist

- [ ] Lovable Cloud enabled (green indicator in dashboard)
- [ ] Migrations applied without errors
- [ ] `.env` file created with real credentials
- [ ] Test user created and linked to demo tenant
- [ ] Seed data inserted (check tables in Cloud → Database)
- [ ] App shows live hearings (not "Loading..." or mock data)
- [ ] No console errors about Supabase connection

---

## 🐛 Troubleshooting

**"Cannot find module '@supabase/supabase-js'"**
- Wait for `npm install` to complete (check terminal)
- Dependency is being installed automatically

**"No hearings showing"**
- Check RLS policies are applied (Migration 003)
- Verify user is linked to tenant: `SELECT * FROM public.users;`
- Check hearings exist for today: `SELECT * FROM public.hearings WHERE hearing_date = CURRENT_DATE;`

**"Supabase URL not defined"**
- Ensure `.env` file exists in project root
- Restart dev server after adding `.env`

**"Row violates RLS policy"**
- Make sure your auth user is linked to a tenant in `public.users`
- Run the user linking SQL from Step 4

---

## 📊 What Changed from Mock Data

| Before (Mock) | After (Live) |
|---------------|--------------|
| Hardcoded array in `Index.tsx` | React Query `useTodaysHearings()` |
| Static stats (3, 24, 2, 8) | Dynamic counts from DB |
| No loading state | Proper loading/error handling |
| No data persistence | Postgres with RLS policies |

---

## 🎯 Next Steps

Now that live data works, you can:

1. **Add authentication flow** (login/logout pages)
2. **Build matter details page** (CRUD operations)
3. **Implement calendar view** (full month view)
4. **Add offline support** (IndexedDB cache)
5. **Setup push notifications** (Edge Function)

See `QUICKSTART.md` for the full roadmap.

---

## 📁 Files Modified

**New Files:**
- `src/lib/supabase.ts` - Typed Supabase client
- `src/types/database.types.ts` - TypeScript database schema
- `src/hooks/use-hearings.ts` - React Query hooks for hearings
- `src/hooks/use-alerts.ts` - React Query hooks for alerts
- `src/hooks/use-matters.ts` - React Query hooks for matters
- `MIGRATIONS.md` - Database schema and seed data
- `.env.sample` - Environment variables template

**Updated Files:**
- `src/pages/Index.tsx` - Now fetches live data from Postgres

---

**Estimated Time**: 10 minutes total  
**Status**: ✅ Ready to apply