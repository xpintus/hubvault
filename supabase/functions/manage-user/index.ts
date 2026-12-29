import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CreateUserBody {
  email: string;
  password: string;
  name: string;
  role: "super_admin" | "hub_admin" | "supervisor" | "collector";
  hub_id: string | null;
  can_create_hub?: boolean;
  hub_ids?: string[];
}

interface CreateTrialUserBody {
  email: string;
  password: string;
  name: string;
  phone: string;
  company: string;
  hub_code: string;
  location?: string;
}

interface CreateBuyerBody {
  name: string;
  email: string;
  password: string;
  phone: string;
  company?: string;
  hub_name?: string;
  hub_code?: string;
  hub_location?: string;
  logistics_company?: string;
  referral_code?: string;
  plan_type?: "lifetime" | "monthly";
}

interface ResetPasswordBody {
  user_id: string;
  new_password: string;
}

interface DeleteUserBody {
  user_id: string;
}

interface UpdateUserBody {
  user_id: string;
  name?: string;
  role?: "super_admin" | "hub_admin" | "supervisor" | "collector";
  hub_id?: string | null;
  can_create_hub?: boolean;
  hub_ids?: string[];
}

const VALID_ROLES = ["super_admin", "hub_admin", "supervisor", "collector"];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") as string;

  const url = new URL(req.url);
  const action = url.searchParams.get("action") || "create";

  // Public action: create trial user without authentication
  if (action === "create-trial-public") {
    if (req.method !== "POST") return jsonError(405, "Method not allowed");

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    try {
      const body = await req.json() as CreateTrialUserBody;

      if (!body.name || !body.email || !body.password || !body.phone || !body.company || !body.hub_code || !body.location) {
        return jsonError(400, "All fields are required");
      }
      if (!body.location.trim()) {
        return jsonError(400, "Location is required");
      }
      if (body.name.trim().length < 2) {
        return jsonError(400, "Name must be at least 2 characters");
      }
      if (!/^\d{10}$/.test(body.phone.trim())) {
        return jsonError(400, "Phone number must be exactly 10 digits");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
        return jsonError(400, "Invalid email address");
      }
      if (body.password.length < 6) {
        return jsonError(400, "Password must be at least 6 characters");
      }
      const validCompanies = ["Valmo", "Amazon", "Flipkart", "Shadowfax", "Delhivery"];
      if (!validCompanies.includes(body.company)) {
        return jsonError(400, "Invalid company selected");
      }

      // Check if email already exists
      const { data: existing } = await adminClient
        .from("profiles")
        .select("id")
        .eq("email", body.email.trim())
        .maybeSingle();
      if (existing) {
        return jsonError(409, "An account with this email already exists");
      }

      const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
        email: body.email.trim(),
        password: body.password,
        email_confirm: true,
        user_metadata: {
          name: body.name.trim(),
          role: "trial_user",
          company: body.company,
          hub_code: body.hub_code.trim(),
          phone: body.phone.trim(),
          location: body.location.trim(),
        },
      });

      if (createErr || !newUser.user) {
        return jsonError(400, createErr?.message || "Failed to create trial user");
      }

      const newUserId = newUser.user.id;

      await adminClient.from("profiles").upsert({
        id: newUserId,
        name: body.name.trim(),
        email: body.email.trim(),
        role: "trial_user",
        hub_id: null,
        can_create_hub: false,
        phone: body.phone.trim(),
        company: body.company,
        hub_code: body.hub_code.trim(),
        location: body.location.trim(),
        is_approved: false,
      }, { onConflict: "id" });

      await adminClient.from("audit_logs").insert({
        action: "user_created",
        performed_by: null,
        target_user_id: newUserId,
        details: `Public trial signup: ${body.name} (${body.company}, hub: ${body.hub_code}, loc: ${body.location.trim()})`,
      });

      return jsonResponse(200, { user_id: newUserId, message: "Trial user created" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      return jsonError(500, msg);
    }
  }

  // Public action: create buyer (hub_admin) without authentication
  if (action === "create-buyer") {
    if (req.method !== "POST") return jsonError(405, "Method not allowed");

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    try {
      const body = await req.json() as CreateBuyerBody;

      if (!body.name || !body.email || !body.password || !body.phone || !body.hub_name || !body.hub_code) {
        return jsonError(400, "Name, email, password, phone, hub name, and hub code are required");
      }
      // Backward compatibility for an older cached signup form. New forms always
      // send logistics_company; older clients remain able to create an account
      // but do not receive Valmo-only Hub Operations access by default.
      const logisticsCompany = body.logistics_company?.trim() || body.company?.trim() || "Other";
      if (body.name.trim().length < 2) {
        return jsonError(400, "Name must be at least 2 characters");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
        return jsonError(400, "Invalid email address");
      }
      if (body.password.length < 6) {
        return jsonError(400, "Password must be at least 6 characters");
      }
      if (!/^[+]?[\d\s()-]{7,15}$/.test(body.phone.trim())) {
        return jsonError(400, "Please enter a valid phone number");
      }

      const requestedHubCode = body.hub_code.trim().toUpperCase();
      if (!/^[A-Z0-9-]{3,16}$/.test(requestedHubCode)) {
        return jsonError(400, "Hub code must contain 3–16 letters, numbers, or hyphens");
      }

      // Check if email already exists
      const { data: existing } = await adminClient
        .from("profiles")
        .select("id")
        .eq("email", body.email.trim())
        .maybeSingle();
      if (existing) {
        return jsonError(409, "An account with this email already exists");
      }

      const { data: existingHub } = await adminClient
        .from("hubs")
        .select("id")
        .eq("code", requestedHubCode)
        .maybeSingle();
      if (existingHub) {
        return jsonError(409, "This hub code is already in use. Please choose another code");
      }

      const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
        email: body.email.trim(),
        password: body.password,
        email_confirm: true,
        user_metadata: {
          name: body.name.trim(),
          role: "hub_admin",
          can_create_hub: true,
        },
      });

      if (createErr || !newUser.user) {
        return jsonError(400, createErr?.message || "Failed to create account");
      }

      const newUserId = newUser.user.id;

      await adminClient.from("profiles").upsert({
        id: newUserId,
        name: body.name.trim(),
        email: body.email.trim(),
        role: "hub_admin",
        hub_id: null,
        can_create_hub: true,
        phone: body.phone.trim(),
        company: body.company?.trim() || null,
        is_approved: true,
      }, { onConflict: "id" });

      await adminClient.from("audit_logs").insert({
        action: "buyer_account_created",
        performed_by: null,
        target_user_id: newUserId,
        details: `Free workspace signup: ${body.name} (${body.email.trim()})${body.company ? ` — ${body.company.trim()}` : ""}`,
      });

      // Mark the purchase request as completed if one exists
      await adminClient.from("purchase_requests")
        .update({ status: "completed", is_read: true })
        .eq("email", body.email.trim());

      // Create the buyer's first hub and auto-assign them
      const hubName = body.hub_name.trim();
      const hubCode = requestedHubCode;
      const hubLocation = body.hub_location?.trim() || null;

      const { data: newHub, error: hubErr } = await adminClient.from("hubs").insert({
        name: hubName,
        code: hubCode,
        location: hubLocation,
        logistics_company: logisticsCompany,
        status: "active",
        created_by: newUserId,
      }).select().single();

      if (hubErr || !newHub) {
        await adminClient.auth.admin.deleteUser(newUserId);
        const duplicateCode = hubErr?.code === "23505";
        return jsonError(duplicateCode ? 409 : 500, duplicateCode ? "This hub code is already in use. Please choose another code" : `Account was not created because the hub could not be created: ${hubErr?.message || "Unknown hub error"}`);
      }
      const hubId = newHub.id;

      const { error: accessErr } = await adminClient.from("user_hub_access").upsert({
        user_id: newUserId,
        hub_id: hubId,
      }, { onConflict: "user_id,hub_id" });
      const { error: profileHubErr } = await adminClient.from("profiles").update({ hub_id: hubId }).eq("id", newUserId);
      if (accessErr || profileHubErr) {
        await adminClient.from("hubs").delete().eq("id", hubId);
        await adminClient.auth.admin.deleteUser(newUserId);
        return jsonError(500, `Account was not created because hub assignment failed: ${accessErr?.message || profileHubErr?.message}`);
      }

      await adminClient.from("audit_logs").insert({
        action: "hub_created",
        performed_by: null,
        target_user_id: newUserId,
        target_hub_id: hubId,
        details: `Auto-created hub "${hubName}" (${hubCode}) for buyer ${body.name}`,
      });

      // Notify every super admin about the newly registered workspace owner.
      await adminClient.from("notifications").insert({
        user_id: null,
        type: "buyer_registered",
        title: "New Hub Workspace Registered",
        message: `${body.name.trim()} created a free HubVault workspace with hub ${hubName} (${hubCode}).`,
        link: "/hubs",
        is_read: false,
        metadata: { user_id: newUserId, hub_id: hubId, email: body.email.trim() },
      });

      // HubVault is 100% free — grant immediate access with no license key or expiry.
      await adminClient.from("profiles").update({
        license_status: "activated",
        license_activated_at: new Date().toISOString(),
        license_expires_at: null,
        plan_type: "lifetime",
        subscription_status: "active",
        subscription_expires_at: null,
      }).eq("id", newUserId);

      return jsonResponse(200, { user_id: newUserId, hub_id: hubId, message: "Free Hub Admin account created" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      return jsonError(500, msg);
    }
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return jsonError(401, "Missing authorization header");
  }

  // Client with the CALLER'S token — used for authorization checks (RLS applies)
  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: authHeader } },
  });

  // Service-role client — bypasses RLS, used only AFTER authorization passes
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Get the caller's profile to determine role and accessible hubs
  const { data: callerUser, error: callerErr } = await userClient.auth.getUser();
  if (callerErr || !callerUser.user) {
    return jsonError(401, "Invalid session");
  }

  const { data: callerProfile, error: profileErr } = await userClient
    .from("profiles")
    .select("id, role, hub_id")
    .eq("id", callerUser.user.id)
    .maybeSingle();

  if (profileErr || !callerProfile) {
    return jsonError(403, "Could not verify your account");
  }

  const callerRole = callerProfile.role as string;
  const isSuperAdmin = callerRole === "super_admin";
  const isHubAdmin = callerRole === "hub_admin";
  const _isHubManager = isSuperAdmin || isHubAdmin;

  if (!isSuperAdmin && !isHubAdmin) {
    return jsonError(403, "You do not have permission to manage users");
  }

  // Fetch the caller's accessible hub IDs for authorization
  let callerHubIds: string[] = [];
  if (!isSuperAdmin) {
    const { data: accessRows } = await userClient
      .from("user_hub_access")
      .select("hub_id")
      .eq("user_id", callerUser.user.id);
    callerHubIds = (accessRows ?? []).map((r: { hub_id: string }) => r.hub_id);
    if (callerProfile.hub_id && !callerHubIds.includes(callerProfile.hub_id)) {
      callerHubIds.push(callerProfile.hub_id);
    }
  }

  const canManageHub = (hubId: string | null): boolean => {
    if (!hubId) return false;
    if (isSuperAdmin) return true;
    return callerHubIds.includes(hubId);
  };

  try {
    switch (action) {
      case "create": {
        if (req.method !== "POST") return jsonError(405, "Method not allowed");
        const body = await req.json() as CreateUserBody;

        if (!body.email || !body.password || !body.name) {
          return jsonError(400, "Name, email, and password are required");
        }
        if (body.password.length < 6) {
          return jsonError(400, "Password must be at least 6 characters");
        }
        if (!VALID_ROLES.includes(body.role)) {
          return jsonError(400, "Invalid role");
        }

        // Prevent non-super_admin from creating super_admin or hub_admin accounts
        if (body.role === "super_admin" && !isSuperAdmin) {
          return jsonError(403, "Only Super Admins can create Super Admin accounts");
        }
        if (body.role === "hub_admin" && !isSuperAdmin) {
          return jsonError(403, "Only Super Admins can create Hub Admin accounts");
        }

        // Validate hub assignments
        const hubIds = body.hub_ids && body.hub_ids.length > 0 ? body.hub_ids : (body.hub_id ? [body.hub_id] : []);
        if (body.role !== "super_admin") {
          if (hubIds.length === 0) {
            return jsonError(400, "At least one hub must be assigned");
          }
          for (const hid of hubIds) {
            if (!canManageHub(hid)) {
              return jsonError(403, "You can only assign hubs you manage");
            }
          }
          if (body.role === "supervisor" && hubIds.length > 1) {
            return jsonError(400, "A supervisor can only be assigned one hub");
          }
        }

        const primaryHubId = body.role === "super_admin" ? null : hubIds[0] ?? null;

        // Create auth user with service role
        const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
          email: body.email.trim(),
          password: body.password,
          email_confirm: true,
          user_metadata: {
            name: body.name.trim(),
            role: body.role,
            hub_id: primaryHubId ?? "",
            can_create_hub: body.role === "hub_admin" ? !!body.can_create_hub : false,
          },
        });

        if (createErr || !newUser.user) {
          return jsonError(400, createErr?.message || "Failed to create user");
        }

        const newUserId = newUser.user.id;

        // Upsert profile (the trigger should have created it, but ensure it's correct)
        await adminClient.from("profiles").upsert({
          id: newUserId,
          name: body.name.trim(),
          email: body.email.trim(),
          role: body.role,
          hub_id: primaryHubId,
          can_create_hub: body.role === "hub_admin" ? !!body.can_create_hub : false,
          license_status: "activated",
          license_expires_at: null,
          plan_type: "lifetime",
          subscription_status: "active",
          subscription_expires_at: null,
        }, { onConflict: "id" });

        // Set hub access
        if (body.role !== "super_admin" && hubIds.length > 0) {
          const accessRows = hubIds.map((hid) => ({ user_id: newUserId, hub_id: hid }));
          await adminClient.from("user_hub_access").upsert(accessRows, { onConflict: "user_id,hub_id" });
        }

        // Audit log
        await adminClient.from("audit_logs").insert({
          action: "user_created",
          performed_by: callerUser.user.id,
          target_user_id: newUserId,
          details: `Created ${body.name} as ${body.role} with ${hubIds.length} hub(s)`,
        });

        return jsonResponse(200, { user_id: newUserId, message: "User created" });
      }

      case "create-trial": {
        if (req.method !== "POST") return jsonError(405, "Method not allowed");
        if (!isSuperAdmin) {
          return jsonError(403, "Only Super Admins can create trial users");
        }
        const body = await req.json() as CreateTrialUserBody;

        if (!body.name || !body.email || !body.password || !body.phone || !body.company || !body.hub_code) {
          return jsonError(400, "All fields are required");
        }
        if (!/^\d{10}$/.test(body.phone.trim())) {
          return jsonError(400, "Phone number must be exactly 10 digits");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
          return jsonError(400, "Invalid email address");
        }
        if (body.password.length < 6) {
          return jsonError(400, "Password must be at least 6 characters");
        }
        const validCompanies = ["Valmo", "Amazon", "Flipkart", "Shadowfax", "Delhivery"];
        if (!validCompanies.includes(body.company)) {
          return jsonError(400, "Invalid company selected");
        }
        if (!body.location || !body.location.trim()) {
          return jsonError(400, "Location is required");
        }

        const { data: newUser, error: createErr } = await adminClient.auth.admin.createUser({
          email: body.email.trim(),
          password: body.password,
          email_confirm: true,
          user_metadata: {
            name: body.name.trim(),
            role: "trial_user",
            company: body.company,
            hub_code: body.hub_code.trim(),
            phone: body.phone.trim(),
            location: body.location.trim(),
          },
        });

        if (createErr || !newUser.user) {
          return jsonError(400, createErr?.message || "Failed to create trial user");
        }

        const newUserId = newUser.user.id;

        await adminClient.from("profiles").upsert({
          id: newUserId,
          name: body.name.trim(),
          email: body.email.trim(),
          role: "trial_user",
          hub_id: null,
          can_create_hub: false,
          phone: body.phone.trim(),
          company: body.company,
          hub_code: body.hub_code.trim(),
          location: body.location.trim(),
          is_approved: false,
        }, { onConflict: "id" });

        await adminClient.from("audit_logs").insert({
          action: "user_created",
          performed_by: callerUser.user.id,
          target_user_id: newUserId,
          details: `Created trial user ${body.name} (${body.company}, hub: ${body.hub_code}, loc: ${body.location.trim()})`,
        });

        return jsonResponse(200, { user_id: newUserId, message: "Trial user created" });
      }

      case "update": {
        if (req.method !== "POST") return jsonError(405, "Method not allowed");
        const body = await req.json() as UpdateUserBody;

        if (!body.user_id) return jsonError(400, "user_id is required");

        // Fetch the target user's current profile
        const { data: target, error: targetErr } = await userClient
          .from("profiles")
          .select("id, role, hub_id, email, name")
          .eq("id", body.user_id)
          .maybeSingle();

        if (targetErr || !target) {
          return jsonError(404, "User not found or you do not have access");
        }

        // Authorization: super_admin can edit anyone; hub_admin/supervisor
        // can only edit users in their accessible hubs
        if (!isSuperAdmin) {
          if (!canManageHub(target.hub_id)) {
            return jsonError(403, "You can only manage users in your assigned hubs");
          }
          // Prevent editing a super_admin or hub_admin
          if (target.role === "super_admin" || target.role === "hub_admin") {
            return jsonError(403, "You cannot modify another admin account");
          }
          // Prevent escalating to super_admin or hub_admin
          if (body.role === "super_admin") {
            return jsonError(403, "Only Super Admins can assign the Super Admin role");
          }
          if (body.role === "hub_admin") {
            return jsonError(403, "Only Super Admins can assign the Hub Admin role");
          }
        }

        const updates: Record<string, unknown> = {};
        if (body.name !== undefined) updates.name = body.name.trim();
        if (body.role !== undefined) {
          if (!VALID_ROLES.includes(body.role)) return jsonError(400, "Invalid role");
          updates.role = body.role;
        }
        if (body.hub_id !== undefined) {
          if (body.role && body.role !== "super_admin" && !canManageHub(body.hub_id)) {
            return jsonError(403, "You can only assign hubs you manage");
          }
          updates.hub_id = body.role === "super_admin" ? null : body.hub_id;
        }
        if (body.can_create_hub !== undefined) {
          updates.can_create_hub = body.role === "hub_admin" ? !!body.can_create_hub : false;
        }

        const { error: updateErr } = await adminClient.from("profiles")
          .update(updates).eq("id", body.user_id);
        if (updateErr) {
          return jsonError(500, "Failed to update user: " + updateErr.message);
        }

        // Sync hub access if provided
        if (body.hub_ids !== undefined && (body.role ?? target.role) !== "super_admin") {
          for (const hid of body.hub_ids) {
            if (!canManageHub(hid)) {
              return jsonError(403, "You can only assign hubs you manage");
            }
          }
          const { data: existing } = await adminClient.from("user_hub_access")
            .select("id, hub_id").eq("user_id", body.user_id);
          const existingHubIds = (existing ?? []).map((r: { hub_id: string }) => r.hub_id);
          const toAdd = body.hub_ids.filter((hid) => !existingHubIds.includes(hid));
          const toRemove = (existing ?? []).filter(
            (r: { id: string; hub_id: string }) => !body.hub_ids!.includes(r.hub_id)
          );

          if (toAdd.length > 0) {
            await adminClient.from("user_hub_access").insert(
              toAdd.map((hid) => ({ user_id: body.user_id, hub_id: hid }))
            );
          }
          if (toRemove.length > 0) {
            await adminClient.from("user_hub_access").delete()
              .in("id", toRemove.map((r: { id: string }) => r.id));
          }
        }

        await adminClient.from("audit_logs").insert({
          action: "user_role_changed",
          performed_by: callerUser.user.id,
          target_user_id: body.user_id,
          details: `Updated ${body.name ?? target.name}`,
        });

        return jsonResponse(200, { message: "User updated" });
      }

      case "reset-password": {
        if (req.method !== "POST") return jsonError(405, "Method not allowed");
        const body = await req.json() as ResetPasswordBody;

        if (!body.user_id || !body.new_password) {
          return jsonError(400, "user_id and new_password are required");
        }
        if (body.new_password.length < 6) {
          return jsonError(400, "Password must be at least 6 characters");
        }

        // Verify the caller can manage this user
        const { data: target } = await userClient
          .from("profiles")
          .select("role, hub_id, name")
          .eq("id", body.user_id)
          .maybeSingle();

        if (!target) {
          return jsonError(404, "User not found or you do not have access");
        }

        if (!isSuperAdmin) {
          if (!canManageHub(target.hub_id)) {
            return jsonError(403, "You can only manage users in your assigned hubs");
          }
          if (target.role === "super_admin") {
            return jsonError(403, "You cannot modify a Super Admin account");
          }
        }

        const { error: resetErr } = await adminClient.auth.admin.updateUserById(
          body.user_id,
          { password: body.new_password }
        );
        if (resetErr) {
          return jsonError(500, "Failed to reset password: " + resetErr.message);
        }

        await adminClient.from("audit_logs").insert({
          action: "permissions_changed",
          performed_by: callerUser.user.id,
          target_user_id: body.user_id,
          details: `Reset password for ${target.name}`,
        });

        return jsonResponse(200, { message: "Password reset" });
      }

      case "delete": {
        if (req.method !== "POST") return jsonError(405, "Method not allowed");
        const body = await req.json() as DeleteUserBody;

        if (!body.user_id) return jsonError(400, "user_id is required");
        if (body.user_id === callerUser.user.id) {
          return jsonError(400, "You cannot delete your own account");
        }

        const { data: target } = await userClient
          .from("profiles")
          .select("role, hub_id, name")
          .eq("id", body.user_id)
          .maybeSingle();

        if (!target) {
          return jsonError(404, "User not found or you do not have access");
        }

        if (!isSuperAdmin) {
          if (!canManageHub(target.hub_id)) {
            return jsonError(403, "You can only manage users in your assigned hubs");
          }
          if (target.role === "super_admin") {
            return jsonError(403, "You cannot delete a Super Admin account");
          }
        }

        // Delete the auth user. Operational history retains a nullable actor.
        const { error: delErr } = await adminClient.auth.admin.deleteUser(body.user_id);
        if (delErr) {
          return jsonError(500, "Failed to delete user: " + delErr.message);
        }

        await adminClient.from("audit_logs").insert({
          action: "user_deactivated",
          performed_by: callerUser.user.id,
          target_user_id: null,
          details: `Deleted user ${target.name} (${body.user_id})`,
        });

        return jsonResponse(200, { message: "User deleted" });
      }

      case "approve-trial": {
        if (req.method !== "POST") return jsonError(405, "Method not allowed");
        if (!isSuperAdmin) {
          return jsonError(403, "Only Super Admins can approve trial users");
        }
        const body = await req.json() as { user_id: string; approved: boolean };
        if (!body.user_id) return jsonError(400, "user_id is required");

        const { data: target } = await userClient
          .from("profiles")
          .select("role, name")
          .eq("id", body.user_id)
          .maybeSingle();

        if (!target) return jsonError(404, "User not found");
        if (target.role !== "trial_user") return jsonError(400, "Only trial users can be approved/rejected");

        const { error: updErr } = await adminClient.from("profiles")
          .update({ is_approved: body.approved }).eq("id", body.user_id);
        if (updErr) return jsonError(500, "Failed to update approval status");

        await adminClient.from("audit_logs").insert({
          action: "permissions_changed",
          performed_by: callerUser.user.id,
          target_user_id: body.user_id,
          details: `${body.approved ? "Approved" : "Revoked"} trial access for ${target.name}`,
        });

        return jsonResponse(200, { message: body.approved ? "Trial user approved" : "Trial access revoked" });
      }

      case "check-license": {
        // HubVault is 100% free — always report active access with no expiry.
        return jsonResponse(200, {
          role: callerRole,
          plan_type: "lifetime",
          license_status: "activated",
          subscription_status: "active",
          subscription_expires_at: null,
          license_expires_at: null,
          license_activated_at: null,
        });
      }

      case "create-hub": {
        // Hub admin creates a new hub — 100% free (no credit or payment checks).
        if (req.method !== "POST") return jsonError(405, "Method not allowed");
        if (callerRole !== "hub_admin") return jsonError(403, "Only Hub Admins can create hubs");

        const body = await req.json() as { name: string; code: string; location?: string; logistics_company?: string };
        if (!body.name?.trim() || !body.code?.trim() || !body.logistics_company?.trim()) {
          return jsonError(400, "Hub name, code and logistics company are required");
        }

        const { data: newHub, error: hubErr } = await adminClient.from("hubs").insert({
          name: body.name.trim(),
          code: body.code.trim().toUpperCase(),
          location: body.location?.trim() || null,
          logistics_company: body.logistics_company.trim(),
          status: "active",
          created_by: callerUser.user.id,
        }).select().single();

        if (hubErr) {
          return jsonError(500, "Failed to create hub: " + hubErr.message);
        }

        await adminClient.from("user_hub_access").upsert({
          user_id: callerUser.user.id,
          hub_id: newHub.id,
        }, { onConflict: "user_id,hub_id" });

        const { data: callerInfo } = await adminClient
          .from("profiles")
          .select("name")
          .eq("id", callerUser.user.id)
          .maybeSingle();

        const hubLabel = `${body.name.trim()} (${body.code.trim().toUpperCase()})`;

        await adminClient.from("audit_logs").insert({
          action: "hub_created_by_hub_admin",
          performed_by: callerUser.user.id,
          target_user_id: callerUser.user.id,
          target_hub_id: newHub.id,
          details: `Hub Admin created hub "${body.name.trim()}"`,
        });

        await adminClient.from("notifications").insert({
          user_id: null,
          type: "hub_created",
          title: "New Hub Created",
          message: `${callerInfo?.name ?? "A Hub Admin"} created a new hub: ${hubLabel}`,
          link: "/hubs",
          is_read: false,
          metadata: { hub_id: newHub.id, created_by: callerUser.user.id },
        });

        return jsonResponse(200, { hub_id: newHub.id, message: "Hub created" });
      }

      case "activate-license":
      case "generate-license":
      case "regenerate-license":
      case "request-license-upi":
      case "redeem-gift-card":
      case "check-payment-status":
      case "generate-gift-cards":
      case "list-gift-cards":
      case "list-payment-requests":
      case "verify-upi-payment":
      case "admin-convert-plan":
      case "admin-renew-subscription":
      case "disable-gift-card":
      case "apply-referral-code":
      case "get-referral-stats":
      case "request-withdrawal":
      case "get-withdrawals":
      case "admin-list-payouts":
      case "admin-list-earners":
      case "admin-process-withdrawal":
      case "admin-reject-withdrawal": {
        return jsonError(410, "HubVault is now 100% free. Subscription, license, payment, gift card, and referral actions are retired.");
      }

      default:
        return jsonError(400, "Unknown action");
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return jsonError(500, msg);
  }
});

function jsonResponse(status: number, data: unknown) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function jsonError(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
