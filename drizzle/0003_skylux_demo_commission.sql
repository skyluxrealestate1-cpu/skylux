-- Reconcile a historical demo payslip only when all amounts and identities match.
WITH candidates AS (
 SELECT c.id, c.broker_id, c.unit_price, c.agent_share_percent, p.sales_commission, p.payroll_run_id,r.paid_at,
 count(*) OVER (PARTITION BY p.id) matches
 FROM public.finance_contracts c JOIN public.hr_payslips p ON c.broker_id=p.employee_id
 JOIN public.hr_payroll_runs r ON r.id=p.payroll_run_id
 WHERE c.deal_stage='COMMISSION_COLLECTED' AND c.status<>'CANCELLED' AND p.payment_status='PAID'
 AND round(c.commission_amount*c.agent_share_percent/100,2)=p.sales_commission
 AND p.period_month='2026-12' AND p.sales_commission=74000
)
INSERT INTO public.finance_commissions(contract_id,employee_id,deal_value,rate_percent,commission_amount,status,payroll_run_id,paid_at)
 SELECT id,broker_id,unit_price,agent_share_percent,sales_commission,'PAID_IN_PAYROLL',payroll_run_id,paid_at
 FROM candidates c WHERE matches=1 AND NOT EXISTS(SELECT FROM public.finance_commissions f WHERE f.contract_id=c.id OR (f.payroll_run_id=c.payroll_run_id AND f.employee_id=c.broker_id));
