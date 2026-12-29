import { useAuth } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
import { toISODate } from '@/lib/format';
import { useHub } from '@/lib/hubContext';
import { supportsHubOperations } from '@/lib/logisticsCompany';
import { useNotifications } from '@/lib/notifications';
import { supabase } from '@/lib/supabase';
import { ROLE_LABELS, UserRole } from '@/types';
import { clsx } from 'clsx';
import {
  AlertCircle,
  BookOpen,
  BookOpenText,
  Building2,
  CalendarCheck2,
  ChevronLeft,
  FileBarChart,
  FileText,
  Landmark,
  LayoutDashboard,
  LogOut,
  Mail,
  RotateCcw,
  Send,
  Settings as SettingsIcon,
  ShieldAlert,
  Truck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

type NavSection = 'Main' | 'Collections' | 'Reports & Management' | 'Admin';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: UserRole[];
  section: NavSection;
}

const NAV: NavItem[] = [
  // Main (most used daily)
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Main' },
  { to: '/daily-closing', label: 'Daily Closing', icon: CalendarCheck2, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Main' },
  { to: '/operations', label: 'Hub Operations', icon: Truck, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Main' },

  // Collections
  { to: '/dues-book', label: 'Dues Book', icon: BookOpenText, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Collections' },
  { to: '/dues', label: 'Dues', icon: AlertCircle, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Collections' },
  { to: '/recovery', label: 'Recovery', icon: RotateCcw, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Collections' },
  { to: '/deposits', label: 'CMS Deposition', icon: Landmark, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Collections' },
  { to: '/khatabook', label: 'KhataBook', icon: BookOpen, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Collections' },

  // Reports & Management
  { to: '/reports', label: 'Reports', icon: FileBarChart, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Reports & Management' },
  { to: '/collectors', label: 'Employees', icon: Users, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Reports & Management' },
  { to: '/hubs', label: 'Hub Management', icon: Building2, roles: ['super_admin', 'hub_admin'], section: 'Reports & Management' },
  { to: '/users', label: 'Users & Access', icon: UserCog, roles: ['super_admin', 'hub_admin'], section: 'Reports & Management' },

  // Admin
  { to: '/trial-users', label: 'Trial Users', icon: UserPlus, roles: ['super_admin'], section: 'Admin' },
  { to: '/messages', label: 'Messages', icon: Mail, roles: ['super_admin'], section: 'Admin' },
  { to: '/mail-campaigns', label: 'Mail Campaigns', icon: Send, roles: ['super_admin'], section: 'Admin' },
  { to: '/blog-manager', label: 'Blog CMS', icon: FileText, roles: ['super_admin'], section: 'Admin' },
  { to: '/audit-logs', label: 'Audit Logs', icon: ShieldAlert, roles: ['super_admin'], section: 'Admin' },
];

const SECTIONS: NavSection[] = ['Main', 'Collections', 'Reports & Management', 'Admin'];

const SETTINGS_ITEM = {
  to: '/settings',
  label: 'Settings',
  icon: SettingsIcon,
  roles: ['super_admin'] as UserRole[],
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({ open, onClose, collapsed, onToggleCollapse }: SidebarProps) {
  const { profile, signOut } = useAuth();
  const { selectedHub } = useHub();
  const { unreadHubNotifications } = useNotifications();
  const navigate = useNavigate();
  const [dailyClosingPending, setDailyClosingPending] = useState(false);

  useEffect(() => {
    if (!profile || profile.role !== 'hub_admin') {
      setDailyClosingPending(false);
      return;
    }
    const hubId = selectedHub?.id || profile.hub_id;
    if (!hubId) return;
    let cancelled = false;
    const today = toISODate(new Date());
    const checkDailyClosing = async () => {
      const [{ count: codEntries }, { data: finalization }] = await Promise.all([
        supabase.from('collection_entries').select('id', { count: 'exact', head: true }).eq('hub_id', hubId).eq('collection_date', today).gt('expected_cod', 0),
        supabase.from('daily_closing_finalizations').select('id').eq('hub_id', hubId).eq('closing_date', today).maybeSingle(),
      ]);
      if (!cancelled) setDailyClosingPending((codEntries ?? 0) > 0 && !finalization);
    };
    void checkDailyClosing();
    const refresh = () => { void checkDailyClosing(); };
    window.addEventListener('hubvault:daily-closing-finalized', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('hubvault:daily-closing-finalized', refresh);
    };
  }, [profile, selectedHub?.id]);

  const handleSignOut = async () => {
    const ok = await confirm({
      title: 'Sign out?',
      message: 'You will be returned to the login screen.',
      confirmLabel: 'Sign out',
    });
    if (!ok) return;
    await signOut();
    navigate('/login');
  };

  const items = NAV.filter((i) => profile && i.roles.includes(profile.role) && (i.to !== '/operations' || supportsHubOperations(selectedHub?.logistics_company)));
  const canSeeSettings = Boolean(profile && SETTINGS_ITEM.roles.includes(profile.role));

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#0A0A0A]/55 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed lg:sticky top-0 z-40 flex h-dvh flex-col bg-[#0A0A0A] text-white border-r border-white/10 transition-all duration-200 ease-out shrink-0',
          collapsed ? 'lg:w-[80px] w-[85vw] max-w-[320px] lg:max-w-none' : 'w-[85vw] max-w-[320px] lg:w-[270px] lg:max-w-none',
          open ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div
          className={clsx(
            'flex shrink-0 items-center border-b border-white/10 pt-6 pb-5',
            collapsed ? 'lg:justify-center px-4 justify-between' : 'px-5 justify-between'
          )}
        >
          <Link
            to="/"
            onClick={onClose}
            className={clsx('flex items-center gap-3 min-w-0 group', collapsed && 'lg:hidden')}
            title="HubVault Home"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Wallet className="h-[22px] w-[22px]" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[20px] font-bold tracking-tight text-white">HubVault</p>
              <p className="text-xs font-medium text-[var(--sidebar-muted)] mt-0.5">Reconciliation Suite</p>
            </div>
          </Link>

          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[var(--sidebar-muted)] hover:bg-white/10 hover:text-[var(--sidebar-text)] transition-colors duration-200 active:scale-95"
          >
            <X className="h-[22px] w-[22px]" />
          </button>

          <button
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className={clsx(
              'hidden lg:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--sidebar-muted)] hover:bg-white/10 hover:text-[var(--sidebar-text)] transition-colors duration-200 active:scale-95',
              collapsed && 'lg:hidden'
            )}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {collapsed && (
            <Link
              to="/"
              onClick={onClose}
              className="hidden lg:flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm"
              title="HubVault Home"
            >
              <Wallet className="h-[22px] w-[22px]" strokeWidth={2.2} />
            </Link>
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <button
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="hidden lg:flex absolute -right-3.5 top-24 z-10 h-7 w-7 items-center justify-center rounded-full bg-[#0A0A0A] border border-white/25 text-white hover:bg-[#2563EB] hover:border-[#2563EB] transition-colors duration-200"
          >
            <ChevronLeft className="h-4 w-4 rotate-180" />
          </button>
        )}

        {/* Scrollable Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 pt-6 pb-4 space-y-6" aria-label="Workspace navigation">
          {SECTIONS.map((section) => {
            const sectionItems = items.filter((item) => item.section === section);
            if (sectionItems.length === 0) return null;
            return (
              <div key={section} className="space-y-1.5">
                <p
                  className={clsx(
                    'px-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-[var(--sidebar-muted)]',
                    collapsed && 'lg:hidden'
                  )}
                >
                  {section}
                </p>
                {sectionItems.map((item) => {
                  const needsDailyClose = item.to === '/daily-closing' && dailyClosingPending;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/dashboard'}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        clsx(
                          'relative flex min-h-[48px] h-12 items-center gap-3 rounded-xl px-3 text-[16px] font-medium transition-colors duration-200 active:scale-[0.98]',
                          collapsed && 'lg:justify-center lg:px-0',
                          isActive
                            ? 'bg-[var(--primary)] text-[var(--sidebar-text)] shadow-sm'
                            : 'text-[var(--sidebar-text)] hover:bg-white/10 hover:text-[var(--sidebar-text)]'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            className={clsx(
                              'h-[22px] w-[22px] shrink-0 transition-colors duration-200',
                              isActive ? 'text-[var(--sidebar-text)]' : 'text-[var(--sidebar-muted)]'
                            )}
                            strokeWidth={1.9}
                          />
                          <span className={clsx('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                          {needsDailyClose && (
                            <span
                              className={clsx(
                                'ml-auto rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase',
                                isActive ? 'bg-white text-[#2563EB]' : 'bg-[#DC2626] text-white',
                                collapsed && 'lg:absolute lg:right-2 lg:top-2 lg:h-2 lg:w-2 lg:p-0 lg:text-transparent'
                              )}
                            >
                              Due
                            </span>
                          )}
                          {item.to === '/hubs' && unreadHubNotifications > 0 && (
                            <span
                              className={clsx(
                                'ml-auto inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums',
                                isActive ? 'bg-white text-[#2563EB]' : 'bg-[#2563EB] text-white',
                                collapsed && 'lg:absolute lg:top-1.5 lg:right-1.5'
                              )}
                            >
                              {unreadHubNotifications}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Fixed Bottom Footer: Settings & Sign out */}
        <div className="shrink-0 border-t border-white/10 px-3 py-3 space-y-1.5">
          {canSeeSettings && (
            <NavLink
              to={SETTINGS_ITEM.to}
              onClick={onClose}
              title={collapsed ? SETTINGS_ITEM.label : undefined}
              className={({ isActive }) =>
                clsx(
                  'relative flex min-h-[48px] h-12 items-center gap-3 rounded-xl px-3 text-[16px] font-medium transition-colors duration-200 active:scale-[0.98]',
                  collapsed && 'lg:justify-center lg:px-0',
                  isActive
                    ? 'bg-[var(--primary)] text-[var(--sidebar-text)] shadow-sm'
                    : 'text-[var(--sidebar-text)] hover:bg-white/10 hover:text-[var(--sidebar-text)]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <SETTINGS_ITEM.icon
                    className={clsx(
                      'h-[22px] w-[22px] shrink-0 transition-colors duration-200',
                      isActive ? 'text-[var(--sidebar-text)]' : 'text-[var(--sidebar-muted)]'
                    )}
                    strokeWidth={1.9}
                  />
                  <span className={clsx('truncate', collapsed && 'lg:hidden')}>{SETTINGS_ITEM.label}</span>
                </>
              )}
            </NavLink>
          )}

          <div
            className={clsx(
              'flex min-h-[48px] items-center gap-3 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2',
              collapsed && 'lg:justify-center lg:px-0'
            )}
          >
            <div className="h-8 w-8 rounded-full bg-[var(--primary)] text-[var(--sidebar-text)] flex items-center justify-center font-semibold text-xs shrink-0">
              {profile?.name?.charAt(0).toUpperCase() ?? 'U'}
            </div>
            <div className={clsx('min-w-0 flex-1 leading-tight', collapsed && 'lg:hidden')}>
              <p className="text-sm font-medium text-[var(--sidebar-text)] truncate">{profile?.name}</p>
              <p className="text-[11px] text-[var(--sidebar-muted)] truncate">{profile ? ROLE_LABELS[profile.role] : ''}</p>
            </div>
            <button
              onClick={handleSignOut}
              title="Sign out"
              aria-label="Sign out"
              className={clsx(
                'flex h-12 w-12 -my-1 -mr-1.5 shrink-0 items-center justify-center rounded-xl text-[var(--sidebar-muted)] hover:bg-white/15 hover:text-[var(--sidebar-text)] transition-colors duration-200 active:scale-95',
                collapsed && 'lg:hidden'
              )}
            >
              <LogOut className="h-[22px] w-[22px]" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
