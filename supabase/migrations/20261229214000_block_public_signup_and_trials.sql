/*
  # Disable Public Self-Signup & Trial Creation (Non-Destructive)

  - Does NOT delete any users, companies, collection data, tables, or columns.
  - Restores a server-side check inside public.handle_new_user() so direct
    Supabase /auth/v1/signup calls are rejected unless created by an admin
    via the manage-user Edge Function (which sets created_by_admin: true).
  - Explicitly rejects 'trial_user' and 'guest' role creation.
  - Does NOT modify or unlock any existing expired/paid/trial profile rows.
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_hub_id uuid;
  new_role text;
BEGIN
  new_role := coalesce(new.raw_user_meta_data->>'role', '');

  -- Block direct public self-signup and trial/guest role creation.
  IF coalesce((new.raw_user_meta_data->>'created_by_admin')::boolean, false) IS FALSE THEN
    RAISE EXCEPTION 'Public self-signup is disabled. Please contact your administrator.'
      USING ERRCODE = 'check_violation';
  END IF;

  IF new_role IN ('trial_user', 'guest') THEN
    RAISE EXCEPTION 'Trial and guest account creation is disabled.'
      USING ERRCODE = 'check_violation';
  END IF;

  new_hub_id := nullif(new.raw_user_meta_data->>'hub_id', '')::uuid;

  INSERT INTO public.profiles (id, name, email, role, hub_id, can_create_hub)
  VALUES (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(nullif(new_role, '')::user_role, 'collector'),
    new_hub_id,
    coalesce((new.raw_user_meta_data->>'can_create_hub')::boolean, false)
  )
  ON CONFLICT (id) DO NOTHING;

  IF new_hub_id IS NOT NULL THEN
    INSERT INTO public.user_hub_access (user_id, hub_id)
    VALUES (new.id, new_hub_id)
    ON CONFLICT (user_id, hub_id) DO NOTHING;
  END IF;

  RETURN new;
END;
$$;
