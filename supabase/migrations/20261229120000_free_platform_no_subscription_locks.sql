/*
  # HubVault Free Platform Migration (Non-Destructive, Forward-Only)

  Makes HubVault 100% free without deleting any historical tables, user accounts,
  or business data:
  - Unlocks any existing hub_admin profiles marked pending/expired/none.
  - Replaces process_expired_subscriptions() with a safe no-op returning 0 so
    any scheduled job can never lock out users.
  - Preserves all user roles, permissions, and operational payment records.
*/

UPDATE public.profiles
SET
  license_status = 'activated',
  license_expires_at = NULL,
  license_activated_at = COALESCE(license_activated_at, now()),
  plan_type = 'lifetime',
  subscription_status = 'active',
  subscription_expires_at = NULL,
  next_billing_at = NULL
WHERE role = 'hub_admin'
  AND (
    license_status IS DISTINCT FROM 'activated'
    OR license_expires_at IS NOT NULL
    OR subscription_status IS DISTINCT FROM 'active'
    OR subscription_expires_at IS NOT NULL
  );

CREATE OR REPLACE FUNCTION public.process_expired_subscriptions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- HubVault is 100% free. Never auto-expire user accounts.
  RETURN 0;
END;
$$;
