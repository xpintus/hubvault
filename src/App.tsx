import AnalyticsTracker from '@/components/AnalyticsTracker';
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
import Login from '@/pages/Login';
import { lazy, Suspense, useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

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
const HardstopCheck = lazy(() => import('@/pages/operations/hardstop/HardstopCheck'));
const HubOperationsLayout = lazy(() => import('@/pages/operations/HubOperationsLayout'));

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
    return <Navigate to="/login" replace />;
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
                      <AnalyticsTracker routerType="browser" />
                      <Routes>
                        <Route element={<PublicLayout />}>
                          <Route path="/buy-hubvault" element={<Navigate to="/trial-signup" replace />} />
                          <Route path="/trial-signup" element={<TrialSignup />} />
                          <Route path="/signup" element={<TrialSignup />} />
                          <Route path="/register" element={<TrialSignup />} />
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
                      <AnalyticsTracker routerType="hash" />
                      <Routes>
                        {/* Public routes */}
                        <Route element={<PublicLayout />}>
                          <Route path="/" element={<Home />} />
                          <Route path="/about" element={<About />} />
                          <Route path="/contact" element={<Contact />} />
                          <Route path="/trial-signup" element={<TrialSignup />} />
                          <Route path="/signup" element={<TrialSignup />} />
                          <Route path="/register" element={<TrialSignup />} />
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
                          <Route
                            path="/operations/hardstop-check"
                            element={
                              <Suspense fallback={<FullPageSpinner message="Loading Hardstop Check…" />}>
                                <HardstopCheck />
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
                          <Route path="/dues-book" element={<Navigate to="/dashboard" replace />} />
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
                          <Route path="/trial-users" element={<Navigate to="/dashboard" replace />} />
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
