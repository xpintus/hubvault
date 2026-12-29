import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('public signup and trial removal safeguards', () => {
  it('blocks all public signup and trial actions in manage-user edge function', () => {
    const fn = readFileSync(resolve('supabase/functions/manage-user/index.ts'), 'utf8');
    expect(fn).toContain('action === "create-trial-public"');
    expect(fn).toContain('action === "create-buyer"');
    expect(fn).toContain('action === "create-trial"');
    expect(fn).toContain('action === "approve-trial"');
    expect(fn).toContain('return jsonError(403, "Public signup and trial accounts are disabled.');
    expect(fn).toContain('created_by_admin: true');
  });

  it('redirects legacy signup and trial routes to /login and removes self-signup from Login', () => {
    const app = readFileSync(resolve('src/App.tsx'), 'utf8');
    const login = readFileSync(resolve('src/pages/Login.tsx'), 'utf8');
    const auth = readFileSync(resolve('src/lib/auth.tsx'), 'utf8');

    expect(app).toContain('path="/trial-signup" element={<Navigate to="/login" replace />}');
    expect(app).toContain('path="/signup" element={<Navigate to="/login" replace />}');
    expect(app).toContain('path="/register" element={<Navigate to="/login" replace />}');
    expect(app).toContain('path="/trial-users" element={<Navigate to="/dashboard" replace />}');
    expect(login).not.toContain('Create Account');
    expect(login).not.toContain('handleSignUp');
    expect(auth).not.toContain('supabase.auth.signUp');
    expect(auth).toContain("prof.role === 'trial_user' || prof.role === 'guest'");
    expect(auth).toContain("prof.license_status === 'expired'");
    expect(auth).toContain("prof.subscription_status === 'expired'");
  });
});
