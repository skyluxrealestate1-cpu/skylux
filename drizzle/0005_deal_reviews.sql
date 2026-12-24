-- Apply once in a transaction. Server-only review queue.
CREATE TABLE public.deal_reviews (
 id serial PRIMARY KEY,
 contract_id integer NOT NULL REFERENCES public.finance_contracts(id),
 kind text NOT NULL CHECK(kind IN ('DISCOUNT','CANCEL')),
 requested_by text NOT NULL,
 assigned_agent text,
 reason text NOT NULL CHECK(length(trim(reason))>0),
 previous_price numeric(16,2) NOT NULL,
 proposed_price numeric(16,2),
 previous_stage text NOT NULL,
 status text NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','APPROVED','REJECTED','SUPERSEDED')),
 reviewed_by text,
 created_at timestamp NOT NULL DEFAULT now(),
 reviewed_at timestamp,
 CHECK(kind='CANCEL' OR (proposed_price IS NOT NULL AND proposed_price>0 AND proposed_price<previous_price)),
 CHECK(status<>'APPROVED' OR (reviewed_by IS NOT NULL AND reviewed_by<>requested_by AND reviewed_by IS DISTINCT FROM assigned_agent))
);
CREATE UNIQUE INDEX deal_reviews_pending ON public.deal_reviews(contract_id) WHERE status='PENDING';
ALTER TABLE public.deal_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.deal_reviews FROM PUBLIC,anon,authenticated;
