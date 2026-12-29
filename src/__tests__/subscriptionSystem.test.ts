import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getDaysRemaining, getSubscriptionDetails, getSubscriptionStatus } from '../lib/subscription';
import { Profile } from '../types';

describe('HubVault Free Platform Access (No Subscription Locks)', () => {
  const makeProfile = (overrides: Partial<Profile> = {}): Profile => ({
    id: 'user-1',
    name: 'Test User',
    email: 'test@hubvault.in',
    role: 'hub_admin',
    hub_id: 'hub-1',
    can_create_hub: true,
    created_at: '2026-01-01T00:00:00Z',
    ...overrides,
  });

  it('never marks any role or legacy expired profile as expired', () => {
    const expiredMonthly = makeProfile({
      plan_type: 'monthly',
      subscription_status: 'expired',
      subscription_expires_at: '2025-01-01T00:00:00Z',
      license_status: 'expired',
      license_expires_at: '2025-01-01T00:00:00Z',
    });

    expect(getSubscriptionStatus(expiredMonthly)).toBe('lifetime');
    expect(getDaysRemaining(expiredMonthly)).toBeNull();
    expect(getSubscriptionDetails(expiredMonthly)).toMatchObject({
      status: 'lifetime',
      label: 'Free Forever',
      daysRemaining: null,
      expiresAt: null,
      isNearExpiry: false,
    });
  });

  it('removes license/subscription gates from App.tsx, AppLayout.tsx, and auth.tsx', () => {
    const app = readFileSync(resolve('src/App.tsx'), 'utf8');
    const layout = readFileSync(resolve('src/components/AppLayout.tsx'), 'utf8');
    const auth = readFileSync(resolve('src/lib/auth.tsx'), 'utf8');
    const sidebar = readFileSync(resolve('src/components/Sidebar.tsx'), 'utf8');

    expect(app).not.toContain("license_status === 'expired'");
    expect(layout).not.toContain('LicenseActivationModal');
    expect(layout).not.toContain('Subscription Expired');
    expect(auth).not.toContain('Your monthly subscription has expired');
    expect(auth).not.toContain('30-day free access period has ended');
    expect(sidebar).not.toContain("'/licenses'");
    expect(sidebar).not.toContain("'/purchases'");
    expect(sidebar).not.toContain("'/payouts'");
    expect(sidebar).not.toContain("'/refer-earn'");
    expect(sidebar).not.toContain("'/activation-status'");
  });

  it('removes hub-add credit walls and retires paid Edge Function actions', () => {
    const hubs = readFileSync(resolve('src/pages/Hubs.tsx'), 'utf8');
    const edgeFn = readFileSync(resolve('supabase/functions/manage-user/index.ts'), 'utf8');
    const licenseEmail = readFileSync(resolve('api/send-license-email.js'), 'utf8');
    const paymentEmail = readFileSync(resolve('api/send-payment-email.js'), 'utf8');

    expect(hubs).not.toContain('RequestLicenseModal');
    expect(hubs).not.toContain('hub_add_credits');
    expect(edgeFn).not.toContain('decrement_hub_credit');
    expect(edgeFn).not.toContain('createLicenseForUser');
    expect(edgeFn).toContain('return jsonError(410,');
    expect(licenseEmail).toContain('410');
    expect(paymentEmail).toContain('410');
  });

  it('preserves user auth and operational payment workflows', () => {
    const auth = readFileSync(resolve('src/lib/auth.tsx'), 'utf8');
    const edgeFn = readFileSync(resolve('supabase/functions/manage-user/index.ts'), 'utf8');
    expect(auth).toContain('signInWithPassword');
    expect(auth).toContain('signUp');
    expect(edgeFn).toContain('case "create":');
    expect(edgeFn).toContain('case "update":');
    expect(edgeFn).toContain('case "reset-password":');
    expect(edgeFn).toContain('case "delete":');
    expect(edgeFn).toContain('case "create-hub":');
  });
});
