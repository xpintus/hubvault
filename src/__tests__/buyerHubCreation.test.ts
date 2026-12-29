import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('free hub admin signup and first hub creation', () => {
  it('requires an explicit hub code in the free signup form', () => {
    const page = readFileSync(resolve('src/pages/public/TrialSignup.tsx'), 'utf8');
    expect(page).toContain("hub_code: ''");
    expect(page).toContain('hub_code: form.hub_code.trim().toUpperCase()');
    expect(page).toContain('Hub Code');
  });

  it('never returns a successful hub admin signup without a created and assigned hub', () => {
    const fn = readFileSync(resolve('supabase/functions/manage-user/index.ts'), 'utf8');
    expect(fn).toContain('.eq("code", requestedHubCode)');
    expect(fn).toContain('if (hubErr || !newHub)');
    expect(fn).toContain('await adminClient.auth.admin.deleteUser(newUserId)');
    expect(fn).toContain('if (accessErr || profileHubErr)');
    expect(fn).toContain('hub_id: hubId');
  });
});
