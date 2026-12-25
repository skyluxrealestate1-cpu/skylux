-- Use only verified lead/unit matches. Preserve historical signed and settled amounts.
BEGIN;
UPDATE finance_contracts c SET developer_id=u.developer_id,unit_code=u.unit_code
FROM re_units u,business_requests l
WHERE c.unit_id=u.id AND c.lead_id=l.id AND l.linked_unit_id=u.id
  AND c.status <> 'CANCELLED'
  AND (c.developer_id IS DISTINCT FROM u.developer_id OR c.unit_code IS DISTINCT FROM u.unit_code);
UPDATE finance_contracts c SET commission_rate=d.commission_rate,
  commission_amount=round(c.unit_price*d.commission_rate/100),
  agent_share_percent=s.default_agent_share_percent
FROM re_developers d,skylux_settings s
WHERE c.developer_id=d.id AND s.id='default' AND c.status <> 'CANCELLED'
  AND c.deal_stage IN ('OFFER_EOI','RESERVED') AND d.commission_rate BETWEEN 0 AND 100
  AND (c.commission_rate IS DISTINCT FROM d.commission_rate OR
       c.commission_amount IS DISTINCT FROM round(c.unit_price*d.commission_rate/100) OR
       c.agent_share_percent IS DISTINCT FROM s.default_agent_share_percent);
COMMIT;
