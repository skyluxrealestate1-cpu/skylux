-- Browser clients use Supabase Auth and access CRM data through the scoped server.
BEGIN;
SET LOCAL lock_timeout = '3s';
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'account','activity_logs','business_requests','contact_messages','crm_campaigns',
    'crm_tasks','database_backups','deal_reviews','finance_commissions','finance_contracts',
    'finance_installments','finance_transactions','hr_attendance','hr_employees',
    'hr_leave_requests','hr_payroll_runs','hr_payslips','lead_notes','meta_chat_sessions',
    'notifications','offices','re_developers','re_sectors','re_units','session',
    'site_settings','skylux_demo_archive','skylux_settings','system_subscription','user','verification'
  ] LOOP
    IF to_regclass(format('public.%I',t)) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
      IF EXISTS (SELECT FROM pg_roles WHERE rolname='anon') THEN
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated',t);
      END IF;
    END IF;
  END LOOP;
END $$;
COMMIT;
