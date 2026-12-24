-- Apply inside a transaction after backup. Legacy unresolved identifiers remain untouched.
SET LOCAL lock_timeout = '5s';
CREATE UNIQUE INDEX IF NOT EXISTS skylux_active_unit ON public.finance_contracts(unit_id)
 WHERE unit_id IS NOT NULL AND deal_stage <> 'CANCELLED' AND status <> 'CANCELLED';
CREATE OR REPLACE FUNCTION public.skylux_check_contract() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
 IF NEW.status <> 'CANCELLED' AND NEW.deal_stage <> 'CANCELLED' THEN
  IF TG_OP='INSERT' OR NEW.unit_id IS DISTINCT FROM OLD.unit_id THEN
   IF NEW.unit_id IS NULL OR NOT EXISTS (SELECT 1 FROM re_units WHERE id=NEW.unit_id AND unit_code=NEW.unit_code FOR UPDATE) THEN
    RAISE EXCEPTION 'Select a valid inventory unit';
   END IF;
   IF EXISTS (SELECT 1 FROM finance_contracts WHERE unit_id IS NULL AND unit_code=NEW.unit_code AND id<>NEW.id AND status<>'CANCELLED' AND deal_stage<>'CANCELLED') THEN
    RAISE EXCEPTION 'Resolve legacy contract for this unit first';
   END IF;
  END IF;
  IF NEW.broker_id IS NULL THEN
   SELECT min(id) INTO NEW.broker_id FROM hr_employees WHERE user_id=NEW.agent_user_id HAVING count(*)=1;
  END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS skylux_contract_guard ON public.finance_contracts;
CREATE TRIGGER skylux_contract_guard BEFORE INSERT OR UPDATE OF unit_id,agent_user_id,deal_stage,status ON public.finance_contracts
FOR EACH ROW EXECUTE FUNCTION public.skylux_check_contract();
UPDATE public.finance_contracts c SET broker_id=e.id FROM
 (SELECT user_id,min(id) id FROM public.hr_employees GROUP BY user_id HAVING count(*)=1) e
 WHERE c.agent_user_id=e.user_id AND c.broker_id IS NULL AND c.status <> 'CANCELLED';
UPDATE public.business_requests SET follow_up_at=NULL WHERE status IN ('COMMISSION_COLLECTED','LOST') AND follow_up_at IS NOT NULL;
UPDATE public.hr_attendance SET status='INCOMPLETE_CHECKOUT', hours_worked=0
 WHERE date < to_char(now() AT TIME ZONE 'Africa/Cairo','YYYY-MM-DD') AND nullif(check_in,'') IS NOT NULL AND nullif(check_out,'') IS NULL AND status IN ('PRESENT','LATE','SITE_VISIT');
