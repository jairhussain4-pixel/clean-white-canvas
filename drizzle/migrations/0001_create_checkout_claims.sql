CREATE TABLE public.checkout_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  whop_payment_id text NOT NULL UNIQUE CHECK (whop_payment_id ~ '^pay_[A-Za-z0-9]{6,60}$'),
  session_id uuid NOT NULL REFERENCES public.tracking_sessions(id) ON DELETE CASCADE
);
CREATE INDEX checkout_claims_session_id_idx ON public.checkout_claims (session_id);
GRANT ALL ON public.checkout_claims TO service_role;
ALTER TABLE public.checkout_claims ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER checkout_claims_set_updated_at BEFORE UPDATE ON public.checkout_claims
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.whop_sales DROP CONSTRAINT whop_sales_matched_by_check;
ALTER TABLE public.whop_sales ADD CONSTRAINT whop_sales_matched_by_check
  CHECK (matched_by IN ('metadata','email','ip','return'));