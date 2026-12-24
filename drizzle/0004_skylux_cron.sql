-- Run once as postgres in a transaction after verifying a database backup.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE SCHEMA IF NOT EXISTS skylux_internal;
REVOKE ALL ON SCHEMA skylux_internal FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION skylux_internal.run_operations()
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, public, pg_temp
SET timezone = 'UTC'
AS $operations$
DECLARE
  n_tasks integer;
  n_leads integer;
  n_payments integer;
BEGIN
  UPDATE re_units SET status='AVAILABLE', hold_until=NULL, hold_by=NULL
  WHERE status='HELD' AND hold_until <= now() AT TIME ZONE 'UTC';

  update hr_attendance set status='INCOMPLETE_CHECKOUT',hours_worked=0
   where date<to_char(now() at time zone 'Africa/Cairo','YYYY-MM-DD') and nullif(check_in,'') is not null and nullif(check_out,'') is null and status in ('PRESENT','LATE','SITE_VISIT');

  insert into notifications(user_id,lead_id,type,title_en,title_ar,message_en,message_ar,link,reminder_key)
   select assigned_to,lead_id,'FOLLOW_UP','Appointment reminder','تذكير بالموعد',title,title,'/admin/tasks','task:'||id||':'||due_at
   from crm_tasks t where status='OPEN' and exists(select 1 from "user" u where u.id=t.assigned_to and u.is_active)
   and not exists(select 1 from business_requests b where b.id=t.lead_id and (b.is_archived or b.status in ('LOST','COMMISSION_COLLECTED','WON')))
   and due_at between (now() at time zone 'UTC')-interval '10 minutes' and (now() at time zone 'UTC')+interval '30 minutes'
   on conflict(reminder_key) do nothing;
  GET DIAGNOSTICS n_tasks = ROW_COUNT;

  insert into notifications(user_id,lead_id,type,title_en,title_ar,message_en,message_ar,link,reminder_key)
    select b.assigned_to,b.id,'FOLLOW_UP','Lead follow-up','متابعة عميل',b.name,b.name,'/admin/leads/'||b.id,'lead:'||b.id||':'||b.assigned_to||':'||b.follow_up_at
    from business_requests b join "user" u on u.id=b.assigned_to and u.is_active
    where not b.is_archived and b.status not in ('LOST','COMMISSION_COLLECTED','WON')
    and b.follow_up_at between (now() at time zone 'UTC')-interval '10 minutes' and (now() at time zone 'UTC')+interval '30 minutes'
    and not exists(select 1 from crm_tasks t where t.lead_id=b.id and t.assigned_to=b.assigned_to and t.due_at=b.follow_up_at)
    on conflict(reminder_key) do nothing;
  GET DIAGNOSTICS n_leads = ROW_COUNT;

  insert into notifications(user_id,type,title_en,title_ar,message_en,message_ar,link,reminder_key)
   select u.id,'FOLLOW_UP',case when d.late then 'Overdue payment' else 'Payment due soon' end,case when d.late then 'دفعة متأخرة' else 'اقترب موعد السداد' end,
   concat_ws(' · ',c.contract_no,i.due_date,i.amount,nullif(i.cheque_number,'')),concat_ws(' · ',c.contract_no,i.due_date,i.amount,nullif(i.cheque_number,'')),
   '/admin/finance-installments',(case when d.late then 'overdue:' else 'payment:' end)||i.id||':'||u.id||':'||i.due_date
   from finance_installments i join finance_contracts c on c.id=i.contract_id cross join "user" u
   cross join lateral (select i.due_date<to_char(now() at time zone 'Africa/Cairo','YYYY-MM-DD') or i.pdc_status='BOUNCED' as late) d
   where u.is_active and u.role in ('FINANCE','ADMIN','SUPER_ADMIN','DEV_ADMIN') and c.status<>'CANCELLED' and i.status<>'PAID'
   and i.due_date<=to_char((now() at time zone 'Africa/Cairo')+interval '3 days','YYYY-MM-DD')
   on conflict(reminder_key) do nothing;
  GET DIAGNOSTICS n_payments = ROW_COUNT;

  RETURN jsonb_build_object('tasks', n_tasks, 'followUps', n_leads, 'payments', n_payments);
END;
$operations$;

REVOKE ALL ON FUNCTION skylux_internal.run_operations() FROM PUBLIC, anon, authenticated;
SELECT cron.schedule('skylux-operations', '*/10 * * * *', 'SELECT skylux_internal.run_operations();');
