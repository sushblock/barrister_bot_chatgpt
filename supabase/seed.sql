-- Seed Data for Court Alerts & Diary
-- Demo tenant with realistic Indian court data

-- Create demo tenant
INSERT INTO public.tenants (id, name, type)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Sharma & Associates', 'chamber');

-- Note: Users will be created via auth.users on signup
-- This is a placeholder for the demo tenant's user relationship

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

-- Summary of seed data
DO $$
BEGIN
  RAISE NOTICE 'Seed data inserted:';
  RAISE NOTICE '- 1 demo tenant (Sharma & Associates)';
  RAISE NOTICE '- 3 active matters';
  RAISE NOTICE '- 5 hearings (3 today, 2 upcoming)';
  RAISE NOTICE '- 2 alerts (pending notifications)';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Create a user via Supabase Auth';
  RAISE NOTICE '2. Link user to tenant in public.users table';
  RAISE NOTICE '3. Access dashboard to see today''s hearings';
END $$;
