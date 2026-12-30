/*
# HubVault — Hardstop Check Module
Schema Migration: hardstop_upload_batches, hardstop_shipments
Tenant-safe RLS matching HubVault's hub access helpers.
*/

CREATE TABLE IF NOT EXISTS public.hardstop_upload_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hub_id uuid NOT NULL REFERENCES public.hubs(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  uploaded_by_name text NOT NULL DEFAULT 'Hub Staff',
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  total_rows integer NOT NULL DEFAULT 0,
  valid_count integer NOT NULL DEFAULT 0,
  invalid_count integer NOT NULL DEFAULT 0,
  excluded_del_count integer NOT NULL DEFAULT 0,
  duplicate_count integer NOT NULL DEFAULT 0,
  normal_count integer NOT NULL DEFAULT 0,
  hardstop_count integer NOT NULL DEFAULT 0,
  detected_columns jsonb NOT NULL DEFAULT '{}'::jsonb,
  invalid_rows_sample jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hardstop_shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.hardstop_upload_batches(id) ON DELETE CASCADE,
  hub_id uuid NOT NULL REFERENCES public.hubs(id) ON DELETE CASCADE,
  waybill_no text NOT NULL,
  waybill_normalized text NOT NULL,
  status text NOT NULL DEFAULT 'UNSPECIFIED',
  location text NOT NULL DEFAULT '',
  lm_inscan_date date,
  last_delivery_attempt_date date,
  last_scan_date date NOT NULL,
  last_scan_source text NOT NULL DEFAULT 'lm_inscan_date'
    CHECK (last_scan_source IN ('last_scan_date', 'last_delivery_attempt_date', 'lm_inscan_date', 'missing')),
  reported_age integer,
  consignee_name text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  source_row integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (batch_id, waybill_normalized)
);

CREATE INDEX IF NOT EXISTS idx_hardstop_batches_hub_uploaded
  ON public.hardstop_upload_batches (hub_id, uploaded_at DESC);

CREATE INDEX IF NOT EXISTS idx_hardstop_shipments_batch
  ON public.hardstop_shipments (batch_id);

CREATE INDEX IF NOT EXISTS idx_hardstop_shipments_hub_status
  ON public.hardstop_shipments (hub_id, status);

CREATE INDEX IF NOT EXISTS idx_hardstop_shipments_last_scan_date
  ON public.hardstop_shipments (batch_id, last_scan_date);

-- Normalize waybill before insert/update
CREATE OR REPLACE FUNCTION public.normalize_hardstop_waybill()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  new.waybill_no := btrim(new.waybill_no);
  new.waybill_normalized := upper(new.waybill_no);
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS trg_normalize_hardstop_waybill ON public.hardstop_shipments;
CREATE TRIGGER trg_normalize_hardstop_waybill
  BEFORE INSERT OR UPDATE OF waybill_no ON public.hardstop_shipments
  FOR EACH ROW EXECUTE FUNCTION public.normalize_hardstop_waybill();

-- Enable RLS
ALTER TABLE public.hardstop_upload_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hardstop_shipments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_hardstop_upload_batches" ON public.hardstop_upload_batches;
CREATE POLICY "tenant_hardstop_upload_batches" ON public.hardstop_upload_batches
  FOR ALL TO authenticated
  USING (public.user_role() = 'super_admin' OR public.user_can_access_hub(hub_id))
  WITH CHECK (public.user_role() = 'super_admin' OR public.user_can_access_hub(hub_id));

DROP POLICY IF EXISTS "tenant_hardstop_shipments" ON public.hardstop_shipments;
CREATE POLICY "tenant_hardstop_shipments" ON public.hardstop_shipments
  FOR ALL TO authenticated
  USING (public.user_role() = 'super_admin' OR public.user_can_access_hub(hub_id))
  WITH CHECK (public.user_role() = 'super_admin' OR public.user_can_access_hub(hub_id));
