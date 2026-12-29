import AppLayout from '@/components/AppLayout';
import PublicLayout from '@/components/PublicLayout';
import { FullPageSpinner } from '@/components/ui/primitives';
import { ToastProvider } from '@/components/ui/Toast';
import { AuthProvider, useAuth } from '@/lib/auth';
import { HubProvider } from '@/lib/hubContext';
import { NotificationProvider } from '@/lib/notifications';
import { SyncProvider } from '@/lib/offline/SyncContext';
import { SettingsProvider } from '@/lib/settings';
import ForgotPassword from '@/pages/ForgotPassword';
import GuestDashboard from '@/pages/GuestDashboard';
import Login from '@/pages/Login';
import { lazy, Suspense, useEffect, useState } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter, HashRouter, Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

import About from '@/pages/public/About';
import BlogList from '@/pages/public/BlogList';
import BlogPost from '@/pages/public/BlogPost';
import CashCalculator from '@/pages/public/CashCalculator';
import CollectionReconciliationSoftware from '@/pages/public/CollectionReconciliationSoftware';
import CodReconciliationSoftware from '@/pages/public/CodReconciliationSoftware';
import DailyClosingSoftware from '@/pages/public/DailyClosingSoftware';
import LogisticsCashCollectionSoftware from '@/pages/public/LogisticsCashCollectionSoftware';
import CodReconciliationCalculator from '@/pages/public/CodReconciliationCalculator';
import OrganizationPage from '@/pages/public/OrganizationPage';
import Contact from '@/pages/public/Contact';
import FAQ from '@/pages/public/FAQ';
import Home from '@/pages/public/Home';
import Privacy from '@/pages/public/Privacy';
import Terms from '@/pages/public/Terms';
import TrialSignup from '@/pages/public/TrialSignup';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Reports = lazy(() => import('@/pages/Reports'));
const Hubs = lazy(() => import('@/pages/Hubs'));
const Collectors = lazy(() => import('@/pages/Collectors'));
const Users = lazy(() => import('@/pages/Users'));
const TrialUsers = lazy(() => import('@/pages/TrialUsers'));
const DuesBook = lazy(() => import('@/pages/DuesBook'));
const Dues = lazy(() => import('@/pages/Dues'));
const Recovery = lazy(() => import('@/pages/Recovery'));
const Messages = lazy(() => import('@/pages/Messages'));
const AuditLogs = lazy(() => import('@/pages/AuditLogs'));
const Deposits = lazy(() => import('@/pages/Deposits'));
const DailyClosing = lazy(() => import('@/pages/DailyClosing'));
const SettingsPage = lazy(() => import('@/pages/Settings'));
const MailCampaigns = lazy(() => import('@/pages/MailCampaigns'));
const BlogManager = lazy(() => import('@/pages/BlogManager'));

const KhataBookLayout = lazy(() => import('@/pages/khatabook/KhataBookLayout'));
const KhataBookDashboard = lazy(() => import('@/pages/khatabook/Dashboard'));
const KhataBookParties = lazy(() => import('@/pages/khatabook/Parties'));
const KhataBookLedger = lazy(() => import('@/pages/khatabook/Ledger'));
const KhataBookReports = lazy(() => import('@/pages/khatabook/Reports'));

const NDRLayout = lazy(() => import('@/pages/operations/ndr/NDRLayout'));
const NDRDashboard = lazy(() => import('@/pages/operations/ndr/NDRDashboard'));
const NDRAllShipments = lazy(() => import('@/pages/operations/ndr/NDRAllShipments'));
const NDRCallingQueue = lazy(() => import('@/pages/operations/ndr/NDRCallingQueue'));
const NDRFollowUpDue = lazy(() => import('@/pages/operations/ndr/NDRFollowUpDue'));
const NDRSupervisorReview = lazy(() => import('@/pages/operations/ndr/NDRSupervisorReview'));
const NDRReattemptQueue = lazy(() => import('@/pages/operations/ndr/NDRReattemptQueue'));
const NDRDeliveredAfterNDR = lazy(() => import('@/pages/operations/ndr/NDRDeliveredAfterNDR'));
const NDRRTOQueue = lazy(() => import('@/pages/operations/ndr/NDRRTOQueue'));
const NDRReports = lazy(() => import('@/pages/operations/ndr/NDRReports'));
const NDRImportHistory = lazy(() => import('@/pages/operations/ndr/NDRImportHistory'));
const DRSPerformanceReport = lazy(() => import('@/pages/operations/drs/DRSPerformanceReport'));
const RTOBulkUpload = lazy(() => import('@/pages/operations/rto/RTOBulkUpload'));
const RTOPreAlertMail = lazy(() => import('@/pages/operations/rto/RTOPreAlertMail'));
const RouteLoadDistributor = lazy(() => import('@/pages/operations/RouteLoadDistributor'));
const HubOperationsLayout = lazy(() => import('@/pages/operations/HubOperationsLayout'));


import { formatDateLong } from '@/lib/format';
import {
  AlertCircle,
  Banknote,
  BookOpen,
  Building2,
  Calendar,
  FileBarChart,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  RotateCcw,
  UserCog,
  Users as UsersIcon,
  Wallet,
} from 'lucide-react';

function ProtectedRoutes() {
  const { user, profile, loading, signOut } = useAuth();
  useEffect(() => {
    if (!loading && user && !profile) {
      const timer = setTimeout(() => signOut(), 2000);
      return () => clearTimeout(timer);
    }
  }, [loading, user, profile, signOut]);
  if (loading) return <FullPageSpinner message="Loading…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile) return <FullPageSpinner message="Loading…" />;
  if (profile.role === 'guest' || profile.role === 'trial_user') {
    return (
      <HubProvider>
        <GuestAppLayout />
      </HubProvider>
    );
  }
  return (
    <HubProvider>
      <AppLayout />
    </HubProvider>
  );
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner message="Loading…" />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  const isCleanPublicSeoUrl = window.location.pathname === '/blog' || window.location.pathname.startsWith('/blog/') || [
    '/buy-hubvault',
    '/about',
    '/tools/cash-calculator',
    '/tools/cod-reconciliation-calculator',
    '/collection-reconciliation-software',
    '/cod-reconciliation-software',
    '/daily-closing-software',
    '/logistics-cash-collection-software',
  ].includes(window.location.pathname);
  return (
    <HelmetProvider>
      <AuthProvider>
          <ToastProvider>
            <NotificationProvider>
              <SettingsProvider>
                <SyncProvider>
                  {isCleanPublicSeoUrl ? (
                    <BrowserRouter>
                      <Routes>
                        <Route element={<PublicLayout />}>
                          <Route path="/buy-hubvault" element={<Navigate to="/trial-signup" replace />} />
                          <Route path="/about" element={<OrganizationPage />} />
                          <Route path="/tools/cash-calculator" element={<CashCalculator />} />
                          <Route path="/tools/cod-reconciliation-calculator" element={<CodReconciliationCalculator />} />
                          <Route path="/collection-reconciliation-software" element={<CollectionReconciliationSoftware />} />
                          <Route path="/cod-reconciliation-software" element={<CodReconciliationSoftware />} />
                          <Route path="/daily-closing-software" element={<DailyClosingSoftware />} />
                          <Route path="/logistics-cash-collection-software" element={<LogisticsCashCollectionSoftware />} />
                          <Route path="/blog" element={<BlogList />} />
                          <Route path="/blog/:slug" element={<BlogPost />} />
                        </Route>
                        <Route path="*" element={<HashAppRedirect />} />
                      </Routes>
                    </BrowserRouter>
                  ) : (
                    <HashRouter>
                      <Routes>
                        {/* Public routes */}
                        <Route element={<PublicLayout />}>
                          <Route path="/" element={<Home />} />
                          <Route path="/about" element={<About />} />
                          <Route path="/contact" element={<Contact />} />
                          <Route path="/trial-signup" element={<TrialSignup />} />
                          <Route path="/buy-now" element={<Navigate to="/trial-signup" replace />} />
                          <Route path="/buy-hubvault" element={<Navigate to="/trial-signup" replace />} />
                          <Route path="/payment" element={<Navigate to="/dashboard" replace />} />
                          <Route path="/faq" element={<FAQ />} />
                          <Route path="/privacy" element={<Privacy />} />
                          <Route path="/terms" element={<Terms />} />
                          <Route path="/blog" element={<BlogList />} />
                          <Route path="/blog/:slug" element={<BlogPost />} />
                          <Route path="/tools/cash-calculator" element={<CashCalculator />} />
                        </Route>

                        {/* Login */}
                        <Route
                          path="/login"
                          element={
                            <PublicOnly>
                              <Login />
                            </PublicOnly>
                          }
                        />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/activate-license" element={<Navigate to="/dashboard" replace />} />

                        {/* Protected app routes */}
                        <Route element={<ProtectedRoutes />}>
                          <Route
                            path="/dashboard"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading dashboard…" />}>
                                <Dashboard />
                              </Suspense>
                            }
                          />
                          <Route path="/activation-status" element={<Navigate to="/dashboard" replace />} />
                          <Route
                            path="/khatabook"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading KhataBook…" />}>
                                <KhataBookLayout />
                              </Suspense>
                            }
                          >
                            <Route index element={<Navigate to="/khatabook/dashboard" replace />} />
                            <Route path="dashboard" element={<KhataBookDashboard />} />
                            <Route path="parties" element={<KhataBookParties />} />
                            <Route path="ledger" element={<KhataBookLedger />} />
                            <Route path="reports" element={<KhataBookReports />} />
                          </Route>

                          {/* Unified Hub Operations workspace */}
                          <Route
                            path="/operations"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading Hub Operations…" />}>
                                <HubOperationsLayout />
                              </Suspense>
                            }
                          >
                          <Route index element={<Navigate to="/operations/drs-performance" replace />} />
                          {/* NDR Operations Module Routes */}
                          <Route
                            path="/operations/ndr"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading NDR Operations…" />}>
                                <NDRLayout />
                              </Suspense>
                            }
                          >
                            <Route index element={<Navigate to="/operations/ndr/dashboard" replace />} />
                            <Route path="dashboard" element={<NDRDashboard />} />
                            <Route path="my-queue" element={<NDRCallingQueue />} />
                            <Route path="shipments" element={<NDRAllShipments />} />
                            <Route path="reports" element={<NDRReports />} />
                            <Route path="follow-up" element={<Navigate to="/operations/ndr/shipments?workflowStatus=Follow-up" replace />} />
                            <Route path="supervisor-review" element={<Navigate to="/operations/ndr/shipments?workflowStatus=Supervisor Pending" replace />} />
                            <Route path="reattempt-queue" element={<Navigate to="/operations/ndr/shipments?workflowStatus=Follow-up" replace />} />
                            <Route path="delivered" element={<Navigate to="/operations/ndr/shipments?workflowStatus=Delivered" replace />} />
                            <Route path="rto-queue" element={<Navigate to="/operations/ndr/shipments?workflowStatus=RTO" replace />} />
                            <Route path="import-history" element={<Navigate to="/operations/ndr/reports" replace />} />
                          </Route>

                          <Route
                            path="/operations/drs-performance"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading DRS Performance Analytics…" />}>
                                <DRSPerformanceReport />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/operations/rto-bulk-upload"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading RTO Bulk Upload…" />}>
                                <RTOBulkUpload />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/operations/rto-pre-alert-mail"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading RTO Pre-Alert Mail…" />}>
                                <RTOPreAlertMail />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/operations/route-load-distributor"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading Route Load Distributor…" />}>
                                <RouteLoadDistributor />
                              </Suspense>
                            }
                          />
                          <Route path="/operations/oda-shipments" element={<Navigate to="/operations/route-load-distributor" replace />} />
                          </Route>



                          <Route
                            path="/reports"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading reports…" />}>
                                <Reports />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/hubs"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading hubs…" />}>
                                <Hubs />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/collectors"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading employees…" />}>
                                <Collectors />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/dues-book"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading Dues Book…" />}>
                                <DuesBook />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/dues"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading dues…" />}>
                                <Dues />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/recovery"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading recovery…" />}>
                                <Recovery />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/users"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading users…" />}>
                                <Users />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/trial-users"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading trial users…" />}>
                                <TrialUsers />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/messages"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading messages…" />}>
                                <Messages />
                              </Suspense>
                            }
                          />
                          <Route path="/purchases" element={<Navigate to="/dashboard" replace />} />
                          <Route
                            path="/audit-logs"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading audit logs…" />}>
                                <AuditLogs />
                              </Suspense>
                            }
                          />
                          <Route path="/licenses" element={<Navigate to="/dashboard" replace />} />
                          <Route
                            path="/mail-campaigns"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading mail campaigns…" />}>
                                <MailCampaigns />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/blog-manager"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading Blog CMS…" />}>
                                <BlogManager />
                              </Suspense>
                            }
                          />
                          <Route path="/refer-earn" element={<Navigate to="/dashboard" replace />} />
                          <Route path="/payouts" element={<Navigate to="/dashboard" replace />} />
                          <Route
                            path="/settings"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading settings…" />}>
                                <SettingsPage />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/deposits"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading deposits…" />}>
                                <Deposits />
                              </Suspense>
                            }
                          />
                          <Route
                            path="/daily-closing"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading daily closing…" />}>
                                <DailyClosing />
                              </Suspense>
                            }
                          />
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </HashRouter>
                  )}
                </SyncProvider>
              </SettingsProvider>
            </NotificationProvider>
          </ToastProvider>
        </AuthProvider>
    </HelmetProvider>
  );
}

function HashAppRedirect() {
  const location = useLocation();
  useEffect(() => {
    const hashRoute = location.pathname === '/' ? '/' : `${location.pathname}${location.search}`;
    window.location.replace(`/#${hashRoute}`);
  }, [location.pathname, location.search]);
  return <FullPageSpinner message="Opening HubVault…" />;
}

function GuestAppLayout() {
  const { profile, loading, signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !profile)) {
      navigate('/login', { replace: true });
    }
  }, [loading, user, profile, navigate]);

  if (loading) return <FullPageSpinner message="Loading your workspace…" />;
  if (!profile) return null;
  const isKhataBookRoute = location.pathname === '/khatabook' || location.pathname.startsWith('/khatabook/');
  if (location.pathname !== '/dashboard' && !isKhataBookRoute) return <Navigate to="/dashboard" replace />;

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="app-shell flex h-dvh max-w-full overflow-hidden bg-[#F5F7FA]">
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-[#101D36]/45 lg:hidden animate-fade-in" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 z-40 h-dvh w-64 bg-[#101D36] text-white border-r border-[#172B4D] flex flex-col shrink-0 transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <Link to="/" className="flex items-center gap-2.5 h-16 px-4 border-b border-white/10 shrink-0" title="Go to homepage">
          <div className="rounded-lg bg-[#315B9A] p-2 text-white shrink-0">
            <Wallet className="h-4 w-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="font-bold text-white text-sm truncate">HubVault</p>
            <p className="text-[10px] text-white/55">Reconciliation Suite</p>
          </div>
        </Link>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">Menu</p>
          <Link to="/dashboard" onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${location.pathname === '/dashboard' ? 'bg-[#172B4D] text-white ring-1 ring-inset ring-white/10' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}>
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <Link to="/khatabook" onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${isKhataBookRoute ? 'bg-[#172B4D] text-white ring-1 ring-inset ring-white/10' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}>
            <BookOpen className="h-4 w-4" />
            <span>KhataBook</span>
          </Link>
          <a href="/tools/cash-calculator" className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors">
            <Banknote className="h-4 w-4" />
            <span>Cash Calculator</span>
          </a>
          <p className="px-2.5 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">Hub Features</p>
          {[
            { label: 'Reports', icon: FileBarChart },
            { label: 'Hub Management', icon: Building2 },
            { label: 'Employees', icon: UsersIcon },
            { label: 'Dues Book', icon: BookOpen },
            { label: 'Dues', icon: AlertCircle },
            { label: 'Recovery', icon: RotateCcw },
            { label: 'Users & Access', icon: UserCog },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium text-white/35 cursor-not-allowed">
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
              <Lock className="h-3.5 w-3.5 ml-auto" />
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3 shrink-0">
          <div className="flex items-center gap-2.5 rounded-lg bg-[#172B4D]/70 px-2.5 py-2">
            <div className="h-8 w-8 rounded-full bg-[#315B9A] text-white flex items-center justify-center font-semibold text-xs shrink-0">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-xs font-semibold text-white truncate">{profile.name}</p>
              <p className="text-[11px] text-white/55 truncate">Free Workspace</p>
            </div>
            <button onClick={handleSignOut} title="Sign out" aria-label="Sign out" className="text-white/60 hover:text-white p-1.5 rounded-md hover:bg-white/10">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
      <div className="app-frame flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E5EAF1] bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} aria-label="Open navigation" className="lg:hidden text-[#64748B] hover:text-[#101D36] p-2 -ml-2 rounded-lg hover:bg-[#F5F7FA]">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 leading-tight">
              <h1 className="text-base lg:text-lg font-semibold text-[#101D36] truncate tracking-tight">{isKhataBookRoute ? 'KhataBook' : 'Dashboard'}</h1>
              <p className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#64748B]">
                <Calendar className="h-3 w-3" />
                {formatDateLong(new Date())}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-2 py-1">
              <div className="h-8 w-8 rounded-full bg-[#101D36] text-white flex items-center justify-center font-semibold text-xs">
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-semibold text-[#172033] max-w-[140px] truncate">{profile.name}</p>
                <p className="text-[11px] text-[#64748B]">Free Workspace</p>
              </div>
            </div>
          </div>
        </header>
        <main className="app-content min-h-0 min-w-0 max-w-full overflow-x-hidden overflow-y-auto p-3 sm:p-5 lg:p-6">
          <div className="max-w-[1440px] mx-auto">
            {isKhataBookRoute ? <Outlet /> : <GuestDashboard />}
          </div>
        </main>
      </div>
    </div>
  );
}
