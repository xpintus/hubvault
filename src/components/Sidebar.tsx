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

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: UserRole[];
  section: 'Main' | 'Operations' | 'Admin';
}

const NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Main' },
  { to: '/daily-closing', label: 'Daily Closing', icon: CalendarCheck2, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Main' },
  { to: '/dues-book', label: 'Dues Book', icon: BookOpenText, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Main' },
  { to: '/dues', label: 'Dues', icon: AlertCircle, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Main' },
  { to: '/recovery', label: 'Recovery', icon: RotateCcw, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Main' },
  { to: '/deposits', label: 'CMS Deposition', icon: Landmark, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Main' },

  { to: '/operations', label: 'Hub Operations', icon: Truck, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Operations' },
  { to: '/khatabook', label: 'KhataBook', icon: BookOpen, roles: ['super_admin', 'hub_admin', 'supervisor', 'collector'], section: 'Operations' },
  { to: '/collectors', label: 'Employees', icon: Users, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Operations' },
  { to: '/hubs', label: 'Hub Management', icon: Building2, roles: ['super_admin', 'hub_admin'], section: 'Operations' },
  { to: '/reports', label: 'Reports', icon: FileBarChart, roles: ['super_admin', 'hub_admin', 'supervisor'], section: 'Operations' },

  { to: '/users', label: 'Users & Access', icon: UserCog, roles: ['super_admin', 'hub_admin'], section: 'Admin' },
  { to: '/trial-users', label: 'Trial Users', icon: UserPlus, roles: ['super_admin'], section: 'Admin' },
  { to: '/messages', label: 'Messages', icon: Mail, roles: ['super_admin'], section: 'Admin' },
  { to: '/mail-campaigns', label: 'Mail Campaigns', icon: Send, roles: ['super_admin'], section: 'Admin' },
  { to: '/blog-manager', label: 'Blog CMS', icon: BookOpenText, roles: ['super_admin'], section: 'Admin' },
  { to: '/audit-logs', label: 'Audit Logs', icon: ShieldAlert, roles: ['super_admin'], section: 'Admin' },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, roles: ['super_admin'], section: 'Admin' },
];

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
  const sections: Array<'Main' | 'Operations' | 'Admin'> = ['Main', 'Operations', 'Admin'];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#0D0722]/60 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed lg:sticky top-0 z-40 flex h-dvh flex-col text-[#F5F3FF] border-r border-white/[0.14] transition-all duration-300 ease-out shrink-0',
          collapsed ? 'lg:w-[76px] w-[264px]' : 'w-[264px]',
          open ? 'translate-x-0 shadow-dropdown' : '-translate-x-full lg:translate-x-0'
        )}
        style={{
          background: 'rgba(255, 255, 255, 0.055)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {/* Brand Header */}
        <div className={clsx('flex h-16 shrink-0 items-center border-b border-white/[0.12]', collapsed ? 'lg:justify-center px-3 justify-between' : 'px-4 justify-between')}>
          <Link to="/" className={clsx('flex items-center gap-3 min-w-0 group', collapsed && 'lg:hidden')} title="HubVault Home">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#6D28D9] to-[#22D3EE] text-[#F5F3FF] shadow-glow transition-transform duration-200 group-hover:scale-105">
              <Wallet className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold tracking-tight text-[#F5F3FF]">HubVault</p>
              <p className="text-[11px] font-medium text-[#C0B8E0]">Reconciliation Suite</p>
            </div>
          </Link>

          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden text-[#C0B8E0] hover:text-[#F5F3FF] p-1.5 rounded-xl hover:bg-white/[0.1] transition duration-200 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className={clsx('hidden lg:flex text-[#C0B8E0] hover:text-[#F5F3FF] p-1.5 rounded-xl hover:bg-white/[0.1] transition duration-200 active:scale-95', collapsed && 'lg:hidden')}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {collapsed && (
            <Link
              to="/"
              className="hidden lg:flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#6D28D9] to-[#22D3EE] text-[#F5F3FF] shadow-glow"
              title="HubVault Home"
            >
              <Wallet className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <button
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="hidden lg:flex absolute -right-3 top-20 z-10 h-6 w-6 items-center justify-center rounded-full bg-[#24194A] border border-white/20 text-[#F5F3FF] hover:border-[#22D3EE]/60 hover:bg-[#8B5CF6]/40 shadow-soft transition duration-200 active:scale-95"
          >
            <ChevronLeft className="h-3.5 w-3.5 rotate-180" />
          </button>
        )}

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Workspace navigation">
          {sections.map((section) => {
            const sectionItems = items.filter((item) => item.section === section);
            if (sectionItems.length === 0) return null;
            return (
              <div key={section} className="space-y-1">
                <p className={clsx('px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-[#C0B8E0]/60', collapsed && 'lg:hidden')}>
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
                          'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-all duration-200 active:scale-[0.98]',
                          collapsed && 'lg:justify-center lg:px-0',
                          isActive
                            ? 'bg-gradient-to-r from-[#8B5CF6]/35 via-[#8B5CF6]/18 to-[#22D3EE]/15 text-[#F5F3FF] ring-1 ring-inset ring-[#8B5CF6]/50 shadow-glow'
                            : needsDailyClose
                              ? 'bg-[#F87171]/15 text-[#FCA5A5] ring-1 ring-inset ring-[#F87171]/40 hover:bg-[#F87171]/22'
                              : 'text-[#C0B8E0] hover:bg-white/[0.08] hover:text-[#F5F3FF]'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && !collapsed && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-[#22D3EE] via-[#8B5CF6] to-[#F472B6]" />
                          )}
                          <item.icon
                            className={clsx(
                              'h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105',
                              isActive ? 'text-[#22D3EE]' : needsDailyClose ? 'text-[#F87171]' : 'text-[#C0B8E0]/80 group-hover:text-[#F5F3FF]'
                            )}
                            strokeWidth={1.9}
                          />
                          <span className={clsx('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                          {needsDailyClose && (
                            <span className={clsx('ml-auto rounded-md bg-[#FBBF24]/20 border border-[#FBBF24]/40 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#FBBF24]', collapsed && 'lg:absolute lg:right-1 lg:top-1 lg:h-2 lg:w-2 lg:p-0 lg:text-transparent')}>
                              Due
                            </span>
                          )}
                          {item.to === '/hubs' && unreadHubNotifications > 0 && (
                            <span className={clsx('ml-auto inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#F472B6] text-[#F5F3FF] text-[10px] font-semibold tabular-nums', collapsed && 'lg:absolute lg:top-0.5 lg:right-0.5')}>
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

        {/* User Footer */}
        <div className="shrink-0 border-t border-white/[0.12] p-3">
          <div className={clsx('flex items-center gap-2.5 rounded-2xl bg-white/[0.06] border border-white/[0.1] px-2.5 py-2', collapsed && 'lg:justify-center lg:px-0')}>
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#F472B6] text-[#F5F3FF] flex items-center justify-center font-semibold text-xs shrink-0 shadow-sm">
              {profile?.name?.charAt(0).toUpperCase() ?? 'U'}
            </div>
            <div className={clsx('min-w-0 flex-1 leading-tight', collapsed && 'lg:hidden')}>
              <p className="text-xs font-semibold text-[#F5F3FF] truncate">{profile?.name}</p>
              <p className="text-[11px] text-[#C0B8E0] truncate">{profile ? ROLE_LABELS[profile.role] : ''}</p>
            </div>
            <button
              onClick={handleSignOut}
              title="Sign out"
              aria-label="Sign out"
              className={clsx('text-[#C0B8E0] hover:text-[#F87171] p-1.5 rounded-lg hover:bg-[#F87171]/15 transition duration-200 active:scale-95', collapsed && 'lg:hidden')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
