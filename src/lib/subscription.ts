import { Profile } from '@/types';

export type SubscriptionStatusType = 'lifetime' | 'active' | 'expired';

/**
 * HubVault is 100% free for all authenticated users.
 * Retained as a lightweight compatibility helper with no expiry or plan gates.
 */
export function getSubscriptionStatus(
  profile: Profile | null | undefined,
  _graceDays = 0
): SubscriptionStatusType {
  if (!profile) return 'active';
  return 'lifetime';
}

export function getDaysRemaining(
  _profile: Profile | null | undefined
): number | null {
  return null;
}

export function getSubscriptionDetails(
  _profile: Profile | null | undefined,
  _graceDays = 0
) {
  return {
    status: 'lifetime' as SubscriptionStatusType,
    label: 'Free Forever',
    daysRemaining: null as number | null,
    expiresAt: null as string | null,
    isNearExpiry: false,
  };
}
