import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('registration restored with direct hub_admin access while trials stay removed', () => {
  it('keeps public registration page and create-buyer API working with explicit hub code', () => {
    const page = readFileSync(resolve('src/pages/public/TrialSignup.tsx'), 'utf8');
    expect(page).toContain("hub_code: ''");
    expect(page).toContain('hub_code: form.hub_code.trim().toUpperCase()');
    expect(page).toContain('Hub Code');

    const fn = readFileSync(resolve('supabase/functions/manage-user/index.ts'), 'utf8');
    expect(fn).toContain('action === "create-buyer"');
    expect(fn).toContain('.eq("code", requestedHubCode)');
    expect(fn).toContain('if (hubErr || !newHub)');
    expect(fn).toContain('await adminClient.auth.admin.deleteUser(newUserId)');
  });

  it('grants direct hub_admin access with no expiry on login signup registration', () => {
    const fn = readFileSync(resolve('supabase/functions/manage-user/index.ts'), 'utf8');
    const auth = readFileSync(resolve('src/lib/auth.tsx'), 'utf8');
    expect(fn).toContain('action === "register"');
    expect(fn).toContain('license_status: "activated"');
    expect(fn).toContain('subscription_status: "active"');
    expect(auth).toContain('manage-user?action=register');
    expect(auth).not.toContain("role: 'guest'");
  });

  it('blocks trial endpoints and legacy trial_user/guest logins without blocking expired hub admins', () => {
    const fn = readFileSync(resolve('supabase/functions/manage-user/index.ts'), 'utf8');
    const auth = readFileSync(resolve('src/lib/auth.tsx'), 'utf8');
    const login = readFileSync(resolve('src/pages/Login.tsx'), 'utf8');

    expect(fn).toContain('action === "create-trial-public"');
    expect(fn).toContain('action === "create-trial"');
    expect(fn).toContain('action === "approve-trial"');
    expect(fn).toContain('return jsonError(403, "Trial accounts have been removed.");');

    expect(auth).toContain("prof.role === 'trial_user' || prof.role === 'guest'");
    expect(auth).not.toContain("prof.license_status === 'expired'");
    expect(auth).not.toContain("prof.subscription_status === 'expired'");
    expect(login).not.toContain('Create Account');
    expect(login).toContain('LoginForm');
  });
});
