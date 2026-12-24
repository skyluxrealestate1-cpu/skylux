SET LOCAL lock_timeout='5s';
ALTER TABLE public.re_units ADD COLUMN IF NOT EXISTS hold_until timestamptz, ADD COLUMN IF NOT EXISTS hold_by text;
ALTER TABLE public.hr_employees ADD COLUMN IF NOT EXISTS monthly_target numeric(14,2), ADD COLUMN IF NOT EXISTS annual_leave_days integer, ADD COLUMN IF NOT EXISTS late_fee numeric(12,2);
ALTER TABLE public.hr_attendance ADD COLUMN IF NOT EXISTS latitude double precision, ADD COLUMN IF NOT EXISTS longitude double precision;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS reminder_key text;
CREATE UNIQUE INDEX IF NOT EXISTS skylux_reminders ON public.notifications(reminder_key);
CREATE TABLE IF NOT EXISTS public.skylux_demo_archive (contract_no text primary key, original jsonb not null, archived_at timestamptz default now());
ALTER TABLE public.skylux_demo_archive ENABLE ROW LEVEL SECURITY;
WITH removed AS (DELETE FROM public.finance_contracts c WHERE c.contract_no='SLX-DL-2102'
 AND c.client_name='QA TEST - DELETE ME' AND c.status='CANCELLED'
 AND NOT EXISTS(SELECT FROM public.finance_installments WHERE contract_id=c.id)
 AND NOT EXISTS(SELECT FROM public.finance_commissions WHERE contract_id=c.id)
 AND NOT EXISTS(SELECT FROM public.business_requests WHERE id=c.lead_id)
 RETURNING *)
INSERT INTO public.skylux_demo_archive(contract_no,original) SELECT contract_no,to_jsonb(removed) FROM removed;
UPDATE public."user" u SET role='SALES',permissions='[]'
 WHERE u.email IN ('sales@enterprise-demo.com','operations@enterprise-demo.com') AND role='ADMIN'
 AND EXISTS(SELECT FROM public.hr_employees e WHERE e.user_id=u.id AND e.department='SALES_BROKERAGE');
UPDATE public.business_requests SET name_ar='كريم فتحي' WHERE lower(trim(name))='karim fathy' AND name_ar IS NULL;
CREATE OR REPLACE FUNCTION public.skylux_inventory_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
 IF NEW.status='AVAILABLE' AND EXISTS(SELECT FROM finance_contracts c WHERE (c.unit_id=NEW.id OR (c.unit_id IS NULL AND c.unit_code=NEW.unit_code)) AND c.status<>'CANCELLED' AND c.deal_stage<>'CANCELLED') THEN
  RAISE EXCEPTION 'Cancel the associated active contract first';
 END IF;
 IF NEW.status<>'HELD' THEN NEW.hold_until=NULL; NEW.hold_by=NULL; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS skylux_inventory_guard ON public.re_units;
CREATE TRIGGER skylux_inventory_guard BEFORE UPDATE OF status ON public.re_units FOR EACH ROW EXECUTE FUNCTION public.skylux_inventory_guard();
