CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.tracking_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  src text,
  sck text,
  fbclid text,
  fbp text,
  fbc text,
  email text,
  first_name text,
  ip text,
  user_agent text,
  landing_url text
);
CREATE INDEX tracking_sessions_email_idx ON public.tracking_sessions (email, updated_at DESC);
CREATE INDEX tracking_sessions_ip_idx ON public.tracking_sessions (ip, updated_at DESC);
GRANT ALL ON public.tracking_sessions TO service_role;
ALTER TABLE public.tracking_sessions ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER tracking_sessions_set_updated_at BEFORE UPDATE ON public.tracking_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.tracking_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  session_id uuid REFERENCES public.tracking_sessions(id) ON DELETE CASCADE,
  event_name text NOT NULL,
  event_id text NOT NULL UNIQUE,
  status text NOT NULL CHECK (status IN ('sent','failed','not_configured')),
  detail text
);
CREATE INDEX tracking_events_session_id_idx ON public.tracking_events (session_id);
GRANT ALL ON public.tracking_events TO service_role;
ALTER TABLE public.tracking_events ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER tracking_events_set_updated_at BEFORE UPDATE ON public.tracking_events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.whop_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  whop_payment_id text NOT NULL UNIQUE,
  session_id uuid REFERENCES public.tracking_sessions(id) ON DELETE SET NULL,
  matched_by text CHECK (matched_by IN ('metadata','email','ip')),
  email text,
  amount_cents integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  paid_at timestamptz,
  meta_sent_at timestamptz,
  meta_error text,
  utmify_sent_at timestamptz,
  utmify_error text,
  raw jsonb NOT NULL
);
CREATE INDEX whop_sales_session_id_idx ON public.whop_sales (session_id);
GRANT ALL ON public.whop_sales TO service_role;
ALTER TABLE public.whop_sales ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER whop_sales_set_updated_at BEFORE UPDATE ON public.whop_sales
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();