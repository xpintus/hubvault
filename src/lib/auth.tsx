import { Profile } from '@/types';
import { Session,User } from '@supabase/supabase-js';
import { createContext,ReactNode,useCallback,useContext,useEffect,useRef,useState } from 'react';
import { confirm } from './confirm';
import { setActiveUserId } from './offline/db';
import { getQueueCount } from './offline/syncQueue';
import { supabase, SUPABASE_ANON_KEY, SUPABASE_URL } from './supabase';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; needsLicense?: boolean }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  checkLicenseExpired: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

function getAccessBlockReason(prof: Profile): string | null {
  if (prof.role === 'trial_user' || prof.role === 'guest') {
    return 'Trial and guest access has been disabled. Please contact your administrator.';
  }
  if (prof.role === 'super_admin') return null;

  const now = Date.now();
  const licenseExpMs = prof.license_expires_at ? Date.parse(prof.license_expires_at) : NaN;
  const subExpMs = prof.subscription_expires_at ? Date.parse(prof.subscription_expires_at) : NaN;

  if (
    prof.license_status === 'expired' ||
    prof.subscription_status === 'expired' ||
    (Number.isFinite(licenseExpMs) && licenseExpMs < now) ||
    (Number.isFinite(subExpMs) && subExpMs < now)
  ) {
    return 'Your account access has expired. Please contact your administrator to renew.';
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const profileUserIdRef = useRef<string | null>(null);

  const fetchProfile = useCallback(async (uid: string): Promise<{ profile: Profile | null; error: any }> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, email, role, hub_id, can_create_hub, phone, company, location, created_at, is_approved, license_status, license_expires_at, subscription_status, subscription_expires_at, plan_type, hub: hubs!profiles_hub_id_fkey(*)')
      .eq('id', uid)
      .maybeSingle();
    if (error) {
      console.error('profile fetch error', error);
      return { profile: null, error };
    }
    const prof = data as Profile | null;
    profileUserIdRef.current = prof?.id ?? null;
    setProfile(prof);
    return { profile: prof, error: null };
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setActiveUserId(data.session?.user?.id ?? null);
      if (data.session?.user) {
        const { profile: fetched, error: fetchErr } = await fetchProfile(data.session.user.id);
        if (!mounted) return;
        if (!fetchErr && fetched && getAccessBlockReason(fetched)) {
          await supabase.auth.signOut();
          setActiveUserId(null);
          setSession(null);
          profileUserIdRef.current = null;
          setProfile(null);
        }
        setLoading(false);
      } else {
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setActiveUserId(newSession?.user?.id ?? null);
      if (event === 'SIGNED_OUT' || !newSession?.user) {
        profileUserIdRef.current = null;
        setProfile(null);
        setLoading(false);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        const isUserChange = profileUserIdRef.current !== newSession.user.id;
        if (!isUserChange) return;

        setLoading(true);
        (async () => {
          const { profile: fetched, error: fetchErr } = await fetchProfile(newSession.user.id);
          if (mounted && isUserChange) setLoading(false);
          if (!fetchErr && (!fetched || getAccessBlockReason(fetched))) {
            await supabase.auth.signOut();
            setActiveUserId(null);
            setSession(null);
            profileUserIdRef.current = null;
            setProfile(null);
          }
        })();
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoading(false);
      return { error: error.message };
    }
    if (data.session) {
      setSession(data.session);
      setActiveUserId(data.session.user.id);
      const { profile: fetched, error: fetchErr } = await fetchProfile(data.session.user.id);
      setLoading(false);
      if (fetchErr) {
        await supabase.auth.signOut();
        setActiveUserId(null);
        setSession(null);
        setProfile(null);
        return { error: `Failed to load profile: ${fetchErr.message}` };
      }
      if (!fetched) {
        await supabase.auth.signOut();
        setActiveUserId(null);
        setSession(null);
        setProfile(null);
        return { error: 'Your account has been removed. Please contact your administrator.' };
      }
      const blockReason = getAccessBlockReason(fetched);
      if (blockReason) {
        await supabase.auth.signOut();
        setActiveUserId(null);
        setSession(null);
        profileUserIdRef.current = null;
        setProfile(null);
        return { error: blockReason };
      }
    }
    return { error: null };
  }, [fetchProfile]);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/manage-user?action=register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setLoading(false);
        return { error: result.error || `Registration failed (${response.status})` };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoading(false);
        return { error: error.message };
      }
      if (data.session) {
        setSession(data.session);
        setActiveUserId(data.session.user.id);
        await fetchProfile(data.session.user.id);
      }
      setLoading(false);
      return { error: null };
    } catch (err) {
      setLoading(false);
      return { error: err instanceof Error ? err.message : 'Registration failed' };
    }
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    const uid = session?.user?.id;
    if (uid) {
      const pendingCount = await getQueueCount(uid);
      if (pendingCount > 0) {
        const ok = await confirm({
          title: 'Unsynced Changes Warning',
          message: `You have ${pendingCount} unsynced offline change${pendingCount > 1 ? 's' : ''}. Signing out will switch user context. Unsynced changes remain saved on this device for your account, but will not sync until you log back in. Are you sure you want to sign out?`,
          confirmLabel: 'Sign Out',
          danger: true,
        });
        if (!ok) return;
      }
    }
    await supabase.auth.signOut();
    setActiveUserId(null);
    setProfile(null);
    setSession(null);
  }, [session]);

  const refreshProfile = useCallback(async () => {
    if (session?.user) await fetchProfile(session.user.id);
  }, [session, fetchProfile]);

  const checkLicenseExpired = useCallback(async (): Promise<boolean> => {
    if (!profile) return false;
    return getAccessBlockReason(profile) !== null;
  }, [profile]);

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, profile, loading, signIn, signOut, refreshProfile, checkLicenseExpired, signUp }}>
      {children}
    </AuthContext.Provider>
  );
}
