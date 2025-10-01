# Database Migrations for Court Alerts & Diary

Apply these migrations in your Lovable Cloud SQL Editor in order.

---

## Migration 001: Initial Schema

```sql
-- Court Alerts & Diary: Initial Schema
-- Mumbai region (DPDP compliant)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tenants (law firms, chambers, solo practitioners)
CREATE TABLE public.tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('solo', 'chamber', 'firm')) DEFAULT 'solo',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Users (advocates, clerks, admins)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT CHECK (role IN ('admin', 'advocate', 'clerk')) DEFAULT 'advocate',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(email)
);

-- Matters (cases)
CREATE TABLE public.matters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  case_number TEXT,
  court_name TEXT NOT NULL,
  court_type TEXT CHECK (court_type IN ('high_court', 'district', 'tribunal', 'supreme_court')) DEFAULT 'district',
  status TEXT CHECK (status IN ('active', 'pending', 'disposed', 'archived')) DEFAULT 'active',
  filing_date DATE,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_matters_tenant ON public.matters(tenant_id);
CREATE INDEX idx_matters_status ON public.matters(status);
CREATE INDEX idx_matters_court ON public.matters(court_name);

-- Hearings (court dates)
CREATE TABLE public.hearings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  matter_id UUID REFERENCES public.matters(id) ON DELETE CASCADE NOT NULL,
  hearing_date DATE NOT NULL,
  hearing_time TIME,
  courtroom TEXT,
  judge TEXT,
  status TEXT CHECK (status IN ('urgent', 'scheduled', 'completed', 'adjourned', 'cancelled')) DEFAULT 'scheduled',
  notes TEXT,
  next_date DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_hearings_matter ON public.hearings(matter_id);
CREATE INDEX idx_hearings_date ON public.hearings(hearing_date);
CREATE INDEX idx_hearings_status ON public.hearings(status);

-- Alerts (notifications)
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  matter_id UUID REFERENCES public.matters(id) ON DELETE CASCADE,
  hearing_id UUID REFERENCES public.hearings(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('hearing_reminder', 'deadline', 'court_order', 'custom')) NOT NULL,
  priority TEXT CHECK (priority IN ('high', 'medium', 'low')) DEFAULT 'medium',
  title TEXT NOT NULL,
  message TEXT,
  scheduled_for TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ,
  status TEXT CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_alerts_tenant ON public.alerts(tenant_id);
CREATE INDEX idx_alerts_user ON public.alerts(user_id);
CREATE INDEX idx_alerts_status ON public.alerts(status);
CREATE INDEX idx_alerts_scheduled ON public.alerts(scheduled_for);

-- Web Push Subscriptions
CREATE TABLE public.webpush_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  endpoint TEXT NOT NULL UNIQUE,
  keys JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  last_used TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_webpush_user ON public.webpush_subscriptions(user_id);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tenants_updated_at BEFORE UPDATE ON public.tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER matters_updated_at BEFORE UPDATE ON public.matters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER hearings_updated_at BEFORE UPDATE ON public.hearings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Comments for documentation
COMMENT ON TABLE public.tenants IS 'Law firms, chambers, or solo practitioners';
COMMENT ON TABLE public.users IS 'User profiles linked to auth.users';
COMMENT ON TABLE public.matters IS 'Legal cases/matters';
COMMENT ON TABLE public.hearings IS 'Court hearing dates and times';
COMMENT ON TABLE public.alerts IS 'Push/SMS/email notifications';
COMMENT ON TABLE public.webpush_subscriptions IS 'Web Push API subscriptions';
```

---

## Migration 003: Row-Level Security Policies

```sql
-- Row-Level Security Policies
-- Tenant isolation for multi-tenancy

-- Enable RLS on all tables
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hearings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webpush_subscriptions ENABLE ROW LEVEL SECURITY;

-- Helper function: Get user's tenant_id
CREATE OR REPLACE FUNCTION auth.user_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id FROM public.users WHERE id = auth.uid()
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Tenants: Users can only read their own tenant
CREATE POLICY "Users can view own tenant"
  ON public.tenants FOR SELECT
  USING (id = auth.user_tenant_id());

CREATE POLICY "Users can update own tenant"
  ON public.tenants FOR UPDATE
  USING (id = auth.user_tenant_id());

-- Users: View users in same tenant
CREATE POLICY "Users can view same tenant users"
  ON public.users FOR SELECT
  USING (tenant_id = auth.user_tenant_id());

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (id = auth.uid());

-- Matters: Tenant-scoped access
CREATE POLICY "Users can view tenant matters"
  ON public.matters FOR SELECT
  USING (tenant_id = auth.user_tenant_id());

CREATE POLICY "Users can insert tenant matters"
  ON public.matters FOR INSERT
  WITH CHECK (tenant_id = auth.user_tenant_id());

CREATE POLICY "Users can update tenant matters"
  ON public.matters FOR UPDATE
  USING (tenant_id = auth.user_tenant_id());

CREATE POLICY "Users can delete tenant matters"
  ON public.matters FOR DELETE
  USING (tenant_id = auth.user_tenant_id());

-- Hearings: Access via matter's tenant
CREATE POLICY "Users can view tenant hearings"
  ON public.hearings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.matters
      WHERE matters.id = hearings.matter_id
      AND matters.tenant_id = auth.user_tenant_id()
    )
  );

CREATE POLICY "Users can insert tenant hearings"
  ON public.hearings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.matters
      WHERE matters.id = hearings.matter_id
      AND matters.tenant_id = auth.user_tenant_id()
    )
  );

CREATE POLICY "Users can update tenant hearings"
  ON public.hearings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.matters
      WHERE matters.id = hearings.matter_id
      AND matters.tenant_id = auth.user_tenant_id()
    )
  );

CREATE POLICY "Users can delete tenant hearings"
  ON public.hearings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.matters
      WHERE matters.id = hearings.matter_id
      AND matters.tenant_id = auth.user_tenant_id()
    )
  );

-- Alerts: Tenant-scoped
CREATE POLICY "Users can view tenant alerts"
  ON public.alerts FOR SELECT
  USING (tenant_id = auth.user_tenant_id());

CREATE POLICY "Users can insert tenant alerts"
  ON public.alerts FOR INSERT
  WITH CHECK (tenant_id = auth.user_tenant_id());

CREATE POLICY "Users can update tenant alerts"
  ON public.alerts FOR UPDATE
  USING (tenant_id = auth.user_tenant_id());

CREATE POLICY "Users can delete tenant alerts"
  ON public.alerts FOR DELETE
  USING (tenant_id = auth.user_tenant_id());

-- Web Push: Users manage own subscriptions
CREATE POLICY "Users can view own subscriptions"
  ON public.webpush_subscriptions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own subscriptions"
  ON public.webpush_subscriptions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own subscriptions"
  ON public.webpush_subscriptions FOR DELETE
  USING (user_id = auth.uid());

-- Grant permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
```

---

## Seed Data (Demo Tenant & Hearings)

**IMPORTANT**: Run this AFTER creating your first user via Lovable Cloud Auth. Then manually link that user to the demo tenant by running:

```sql
-- First, get your auth user ID
SELECT id, email FROM auth.users;

-- Then insert into public.users (replace YOUR_USER_ID and YOUR_EMAIL)
INSERT INTO public.users (id, tenant_id, full_name, email, role)
VALUES (
  'YOUR_USER_ID',
  '00000000-0000-0000-0000-000000000001',
  'Demo User',
  'YOUR_EMAIL',
  'admin'
);
```

After linking your user, run the seed data:

```sql
-- Seed Data for Court Alerts & Diary
-- Demo tenant with realistic Indian court data

-- Create demo tenant
INSERT INTO public.tenants (id, name, type)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Sharma & Associates', 'chamber');

-- Insert demo matters
INSERT INTO public.matters (id, tenant_id, title, case_number, court_name, court_type, status, filing_date)
VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'Sharma vs. State of Maharashtra',
    'WP/1234/2024',
    'Bombay High Court',
    'high_court',
    'active',
    '2024-01-15'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'ABC Pvt Ltd vs. XYZ Corp',
    'CS/5678/2023',
    'Delhi District Court (South)',
    'district',
    'active',
    '2023-11-20'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    'Kumar Property Dispute',
    'RC/9012/2024',
    'Pune Civil Court',
    'district',
    'active',
    '2024-02-10'
  );

-- Insert today's hearings (adjust dates to today + upcoming)
INSERT INTO public.hearings (matter_id, hearing_date, hearing_time, courtroom, judge, status, notes)
VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    CURRENT_DATE,
    '10:30:00',
    'Court No. 5',
    'Hon''ble Justice A.K. Menon',
    'urgent',
    'Urgent bail application hearing'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    CURRENT_DATE,
    '11:45:00',
    'Court No. 12',
    'Sh. R.K. Sharma (ADJ)',
    'scheduled',
    'Arguments on evidence admissibility'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    CURRENT_DATE,
    '14:15:00',
    'Court No. 3',
    'Smt. P.D. Deshmukh',
    'scheduled',
    'Final arguments'
  ),
  (
    '10000000-0000-0000-0000-000000000001',
    CURRENT_DATE + INTERVAL '3 days',
    '10:00:00',
    'Court No. 5',
    'Hon''ble Justice A.K. Menon',
    'scheduled',
    'Follow-up hearing'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    CURRENT_DATE + INTERVAL '7 days',
    '11:30:00',
    'Court No. 12',
    'Sh. R.K. Sharma (ADJ)',
    'scheduled',
    'Cross-examination of witnesses'
  );

-- Insert demo alerts
INSERT INTO public.alerts (tenant_id, matter_id, hearing_id, type, priority, title, message, scheduled_for, status)
VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    (SELECT id FROM public.hearings WHERE hearing_date = CURRENT_DATE AND hearing_time = '10:30:00' LIMIT 1),
    'hearing_reminder',
    'high',
    'Urgent Hearing Today',
    'Sharma vs. State of Maharashtra - Bail application at 10:30 AM in Court No. 5',
    CURRENT_DATE + TIME '08:00:00',
    'pending'
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000002',
    (SELECT id FROM public.hearings WHERE hearing_date = CURRENT_DATE AND hearing_time = '11:45:00' LIMIT 1),
    'hearing_reminder',
    'medium',
    'Hearing Today',
    'ABC Pvt Ltd vs. XYZ Corp - Arguments at 11:45 AM in Court No. 12',
    CURRENT_DATE + TIME '09:00:00',
    'pending'
  );
```

---

## Quick Apply Instructions

1. **Enable Lovable Cloud** in your project
2. Open **Cloud** tab → **SQL Editor**
3. Copy-paste **Migration 001** → Run
4. Copy-paste **Migration 003** → Run
5. Create a test user via **Auth** tab
6. Link that user to tenant (see SQL above)
7. Copy-paste **Seed Data** → Run
8. Add `.env` file with your Supabase credentials
9. Refresh your app - you should see live data!
