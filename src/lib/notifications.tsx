import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './auth';
import { supabase } from './supabase';

interface NotificationContextValue {
  pendingPayments: number;
  unreadHubNotifications: number;
  unreadBuyerNotifications: number;
  pendingPayouts: number;
  totalUnread: number;
  refreshPayments: () => Promise<void>;
  refreshHubNotifications: () => Promise<void>;
  markHubNotificationsRead: () => Promise<void>;
  markBuyerNotificationsRead: () => Promise<void>;
  refreshPayouts: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const isSuperAdmin = profile?.role === 'super_admin';
  const [unreadHubNotifications, setUnreadHubNotifications] = useState(0);
  const [unreadBuyerNotifications, setUnreadBuyerNotifications] = useState(0);

  // Subscription payments and referral payouts are retired (HubVault is 100% free).
  const refreshPayments = useCallback(async () => {}, []);
  const refreshPayouts = useCallback(async () => {}, []);

  const refreshHubNotifications = useCallback(async () => {
    if (!isSuperAdmin) {
      setUnreadHubNotifications(0);
      return;
    }
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false)
      .eq('type', 'hub_created');
    if (!error && count !== null) {
      setUnreadHubNotifications(count);
    }
  }, [isSuperAdmin]);

  const refreshBuyerNotifications = useCallback(async () => {
    if (!isSuperAdmin) {
      setUnreadBuyerNotifications(0);
      return;
    }
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false)
      .eq('type', 'buyer_registered');
    if (!error && count !== null) setUnreadBuyerNotifications(count);
  }, [isSuperAdmin]);

  const markBuyerNotificationsRead = useCallback(async () => {
    if (!isSuperAdmin) return;
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('is_read', false)
      .eq('type', 'buyer_registered');
    if (!error) setUnreadBuyerNotifications(0);
  }, [isSuperAdmin]);

  const markHubNotificationsRead = useCallback(async () => {
    if (!isSuperAdmin) return;
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('is_read', false)
      .eq('type', 'hub_created');
    if (!error) {
      setUnreadHubNotifications(0);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    if (!isSuperAdmin) {
      setUnreadHubNotifications(0);
      setUnreadBuyerNotifications(0);
      return;
    }

    refreshHubNotifications();
    refreshBuyerNotifications();

    const channel = supabase
      .channel('workspace-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        () => { refreshHubNotifications(); refreshBuyerNotifications(); }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notifications' },
        () => { refreshHubNotifications(); refreshBuyerNotifications(); }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isSuperAdmin, refreshHubNotifications, refreshBuyerNotifications]);

  const totalUnread = unreadHubNotifications + unreadBuyerNotifications;

  return (
    <NotificationContext.Provider value={{
      pendingPayments: 0,
      unreadHubNotifications,
      unreadBuyerNotifications,
      pendingPayouts: 0,
      totalUnread,
      refreshPayments,
      refreshHubNotifications,
      markHubNotificationsRead,
      markBuyerNotificationsRead,
      refreshPayouts,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}
