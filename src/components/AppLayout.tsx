import { useAuth } from '@/lib/auth';
import { formatDateLong } from '@/lib/format';
import { useHub } from '@/lib/hubContext';
import { useNotifications } from '@/lib/notifications';
import { ROLE_LABELS } from '@/types';
import { clsx } from 'clsx';
import { Bell, Building2, Calendar, Check, ChevronDown, ChevronRight, Layers, LogOut, Menu } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import ConflictResolver from './offline/ConflictResolver';
import SyncIndicator from './offline/SyncIndicator';
import Sidebar from './Sidebar';
import { FullPageSpinner } from './ui/primitives';
import { useToast } from './ui/Toast';

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dues-book': 'Dues Book',
  '/reports': 'Reports & Analytics',
  '/hubs': 'Hub Management',
  '/collectors': 'Employee Management',
  '/dues': 'Dues Management',
  '/recovery': 'Recovery Management',
  '/deposits': 'CMS Deposition',
  '/daily-closing': 'Daily Closing',
  '/users': 'User & Access Management',
  '/trial-users': 'Trial Users',
  '/messages': 'Messages',
  '/audit-logs': 'Audit Logs',
  '/operations': 'Hub Operations',
  '/khatabook': 'KhataBook',
  '/mail-campaigns': 'Mail Campaigns',
  '/blog-manager': 'Blog CMS',
  '/settings': 'Settings',
};

export default function AppLayout() {
  const { profile, loading, signOut, user } = useAuth();
  const hub = useHub();
  const { unreadBuyerNotifications, unreadHubNotifications, totalUnread } = useNotifications();
  const toast = useToast();
  const navigate = useNavigate();
  const prevBuyerRef = useRef<number | null>(null);
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hubMenuOpen, setHubMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const hubMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && (!user || !profile)) {
      navigate('/login', { replace: true });
    }
  }, [loading, user, profile, navigate]);

  useEffect(() => {
    if (prevBuyerRef.current !== null && unreadBuyerNotifications > prevBuyerRef.current) {
      toast.info('A new hub workspace account was registered.');
    }
    prevBuyerRef.current = unreadBuyerNotifications;
  }, [unreadBuyerNotifications, toast]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (hubMenuRef.current && !hubMenuRef.current.contains(e.target as Node)) setHubMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (loading) return <FullPageSpinner message="Loading your workspace…" />;
  if (!profile) return <FullPageSpinner message="Preparing your workspace…" />;

  const title = TITLES[location.pathname]
    ?? (location.pathname.startsWith('/operations') ? 'Hub Operations' : undefined)
    ?? (location.pathname.startsWith('/khatabook') ? 'KhataBook' : undefined)
    ?? 'HubVault';

  const breadcrumbSegments = location.pathname.split('/').filter(Boolean);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const showHubSelector = hub.accessibleHubs.length > 0;
  const isSuperAdmin = profile.role === 'super_admin';

  return (
    <div className="app-shell flex h-dvh max-w-full overflow-hidden bg-[#170F35]">
      {/* Soft slow-moving blurred ambient blobs */}
      <div className="aurora-bg" aria-hidden="true">
        <div className="aurora-blob aurora-blob-violet" />
        <div className="aurora-blob aurora-blob-cyan" />
        <div className="aurora-blob aurora-blob-pink" />
      </div>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
      <div className="app-frame flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Glass Top Header */}
        <header
          className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.12] px-4 lg:px-6"
          style={{
            background: 'rgba(23, 15, 53, 0.55)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden text-[#C0B8E0] hover:text-[#F5F3FF] p-2 -ml-2 rounded-xl hover:bg-white/[0.08] transition duration-200 active:scale-95"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 leading-tight">
              <div className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-[#C0B8E0]/80 mb-0.5">
                <Link to="/dashboard" className="hover:text-[#F5F3FF] transition-colors">HubVault</Link>
                {breadcrumbSegments.map((seg, idx) => (
                  <span key={`${seg}-${idx}`} className="inline-flex items-center gap-1 capitalize">
                    <ChevronRight className="h-3 w-3 text-[#C0B8E0]/45" />
                    <span className={idx === breadcrumbSegments.length - 1 ? 'text-[#22D3EE]' : ''}>
                      {seg.replace(/-/g, ' ')}
                    </span>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <h1 className="truncate text-base lg:text-lg font-semibold tracking-tight text-[#F5F3FF]">{title}</h1>
                <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-[#C0B8E0]">
                  <Calendar className="h-3 w-3 text-[#8B5CF6]" />
                  {formatDateLong(new Date())}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-3">
            {/* Offline Sync Status */}
            <div className="hidden sm:block"><SyncIndicator /></div>

            {/* Notifications Indicator (Super Admin) */}
            {isSuperAdmin && (
              <Link
                to="/hubs"
                title={unreadHubNotifications > 0 ? `${unreadHubNotifications} new hub notification(s)` : 'Notifications'}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-[#C0B8E0] hover:bg-white/[0.12] hover:text-[#F5F3FF] hover:border-[#8B5CF6]/50 transition duration-200 active:scale-95"
              >
                <Bell className="h-4 w-4" />
                {totalUnread > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#F472B6] px-1 text-[9px] font-bold text-[#F5F3FF] tabular-nums">
                    {totalUnread}
                  </span>
                )}
              </Link>
            )}

            {/* Hub Selector */}
            {showHubSelector && (
              <div className="relative hidden min-[480px]:block" ref={hubMenuRef}>
                <button
                  onClick={() => hub.canSwitchHub && setHubMenuOpen((o) => !o)}
                  disabled={!hub.canSwitchHub}
                  className={clsx(
                    'flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition duration-200 bg-white/[0.06] backdrop-blur-md active:scale-[0.98]',
                    hub.canSwitchHub
                      ? 'border-white/[0.14] hover:border-[#22D3EE]/55 hover:bg-white/[0.1] cursor-pointer'
                      : 'border-white/[0.1] cursor-default'
                  )}
                >
                  {hub.isAllHubs ? (
                    <Layers className="h-4 w-4 text-[#22D3EE]" />
                  ) : (
                    <Building2 className="h-4 w-4 text-[#22D3EE]" />
                  )}
                  <div className="text-left leading-tight">
                    <p className="text-[9px] text-[#C0B8E0] uppercase tracking-wider font-semibold">
                      {isSuperAdmin ? 'View' : 'Hub'}
                    </p>
                    <p className="text-xs font-semibold text-[#F5F3FF] max-w-[100px] sm:max-w-[150px] truncate">
                      {hub.isAllHubs ? 'All Hubs' : hub.selectedHub?.name ?? 'Select Hub'}
                    </p>
                  </div>
                  {hub.canSwitchHub && (
                    <ChevronDown className={clsx('h-3.5 w-3.5 text-[#C0B8E0] transition-transform duration-200', hubMenuOpen && 'rotate-180')} />
                  )}
                </button>
                {hubMenuOpen && hub.canSwitchHub && (
                  <div className="absolute right-0 mt-2 w-64 glass-dropdown overflow-hidden animate-scale-in origin-top-right max-h-96 overflow-y-auto z-50">
                    {isSuperAdmin && (
                      <button
                        onClick={() => { hub.selectAllHubs(); setHubMenuOpen(false); }}
                        className={clsx(
                          'w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-white/[0.08]',
                          hub.isAllHubs ? 'text-[#F5F3FF] bg-[#8B5CF6]/20' : 'text-[#C0B8E0]'
                        )}
                      >
                        <Layers className="h-4 w-4 text-[#22D3EE]" />
                        All Hubs
                        {hub.isAllHubs && <Check className="h-4 w-4 ml-auto text-[#22D3EE]" />}
                      </button>
                    )}
                    <div className={clsx(isSuperAdmin && 'border-t border-white/[0.1]')}>
                      {hub.accessibleHubs.map((h) => (
                        <button
                          key={h.id}
                          onClick={() => { hub.selectHub(h.id); setHubMenuOpen(false); }}
                          className={clsx(
                            'w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-white/[0.08]',
                            hub.selectedHubId === h.id && !hub.isAllHubs ? 'text-[#F5F3FF] bg-[#8B5CF6]/20' : 'text-[#C0B8E0]'
                          )}
                        >
                          <Building2 className="h-4 w-4 text-[#C0B8E0]/80" />
                          <div className="min-w-0 flex-1 text-left">
                            <p className="truncate">{h.name}</p>
                            <p className="text-[11px] text-[#C0B8E0]/75 font-mono">{h.code}</p>
                          </div>
                          {hub.selectedHubId === h.id && !hub.isAllHubs && <Check className="h-4 w-4 text-[#22D3EE]" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl border border-transparent hover:border-white/[0.14] hover:bg-white/[0.08] px-2 py-1 transition duration-200 active:scale-[0.98]"
              >
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#F472B6] text-[#F5F3FF] flex items-center justify-center font-semibold text-xs shadow-sm">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-[#F5F3FF] max-w-[130px] truncate">{profile.name}</p>
                  <p className="text-[11px] text-[#C0B8E0]">{ROLE_LABELS[profile.role]}</p>
                </div>
                <ChevronDown className={clsx('hidden md:block h-3.5 w-3.5 text-[#C0B8E0] transition-transform duration-200', menuOpen && 'rotate-180')} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 glass-dropdown overflow-hidden animate-scale-in origin-top-right z-50">
                  <div className="px-4 py-3 border-b border-white/[0.1] bg-white/[0.04]">
                    <p className="text-sm font-semibold text-[#F5F3FF] truncate">{profile.name}</p>
                    <p className="text-xs text-[#C0B8E0] truncate">{profile.email}</p>
                    <span className="mt-2 inline-flex items-center rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#C4B5FD] px-2 py-0.5 text-[10px] font-semibold">
                      {ROLE_LABELS[profile.role]}
                    </span>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F87171] hover:bg-[#F87171]/15 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Scroll Area */}
        <main className="app-content min-h-0 min-w-0 w-full max-w-full overflow-x-hidden overflow-y-auto p-3 sm:p-5 lg:p-6">
          <div key={location.pathname} className="mx-auto w-full min-w-0 max-w-[1440px] animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <ConflictResolver />
    </div>
  );
}
