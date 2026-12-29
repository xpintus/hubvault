import LoginDrawer, { getSafeInternalRedirect } from '@/components/LoginDrawer';
import { SITE_NAME } from '@/components/SEO';
import { useAuth } from '@/lib/auth';
import { clsx } from 'clsx';
import { ArrowRight, ChevronRight, Mail, Menu, ShieldCheck, Wallet, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

interface PublicLoginPanelContextValue {
  isLoggedIn: boolean;
  openLoginPanel: (redirectTo?: string) => void;
}

const PublicLoginPanelContext = createContext<PublicLoginPanelContextValue>({
  isLoggedIn: false,
  openLoginPanel: () => {},
});

export function usePublicLoginPanel() {
  return useContext(PublicLoginPanelContext);
}

const NAV_LINKS = [
  { label: 'Product', path: '/#platform-overview' },
  { label: 'Features', path: '/#features' },
  { label: 'Solutions', path: '/#operations' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

const FOOTER_LINKS = {
  Product: [
    { label: 'Platform Overview', path: '/#platform-overview' },
    { label: 'Collection Reconciliation', path: '/collection-reconciliation-software' },
    { label: 'COD Reconciliation Software', path: '/cod-reconciliation-software' },
    { label: 'Daily Closing Software', path: '/daily-closing-software' },
    { label: 'Logistics Cash Management', path: '/logistics-cash-collection-software' },
  ],
  'Free Tools': [
    { label: 'Cash Denomination Calculator', path: '/tools/cash-calculator' },
    { label: 'COD Reconciliation Calculator', path: '/tools/cod-reconciliation-calculator' },
    { label: 'Create Account', path: '/trial-signup' },
    { label: 'Sign In', path: '/login' },
  ],
  Company: [
    { label: 'About HubVault', path: '/about' },
    { label: 'Contact', path: '/contact' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Blog & Articles', path: '/blog' },
  ],
  Legal: [
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms & Conditions', path: '/terms' },
    { label: 'Security & Data Protection', path: '/#security' },
  ],
};

const CLEAN_PUBLIC_LINKS = new Set([
  '/about',
  '/blog',
  '/tools/cash-calculator',
  '/tools/cod-reconciliation-calculator',
  '/collection-reconciliation-software',
  '/cod-reconciliation-software',
  '/daily-closing-software',
  '/logistics-cash-collection-software',
]);

function isHashLink(path: string) {
  return path.includes('#');
}

function handleNavClick(e: React.MouseEvent, path: string) {
  if (isHashLink(path)) {
    const id = path.split('#')[1];
    if (window.location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

export default function PublicLayout() {
  const { user, profile } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isMobileToolMode = location.pathname === '/tools/cash-calculator';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerRedirect, setDrawerRedirect] = useState('/dashboard');

  const isLoggedIn = Boolean(user && profile);

  const openLoginPanel = useCallback((redirectTo?: string) => {
    setMobileOpen(false);
    setDrawerRedirect(getSafeInternalRedirect(redirectTo));
    setDrawerOpen(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <PublicLoginPanelContext.Provider value={{ isLoggedIn, openLoginPanel }}>
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#0A0A0A] relative overflow-x-clip">
      <div className="bg-blue-blobs" aria-hidden="true">
        <div className="blue-blob blue-blob-1" />
        <div className="blue-blob blue-blob-2" />
      </div>
      {/* Glass White Header */}
      <header
        className={clsx(
          'sticky top-0 z-50 border-b transition-colors duration-200',
          isMobileToolMode && 'hidden md:block',
          scrolled ? 'border-[#E4E4E7] shadow-sm' : 'border-white'
        )}
        style={{
          background: 'rgba(255, 255, 255, 0.78)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand Logo */}
            <a href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A0A0A] text-white">
                <Wallet className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="text-[16px] font-bold tracking-tight text-[#0A0A0A] block">
                  HubVault
                </span>
                <span className="text-[11px] font-medium text-[#52525B] block">
                  Collection Reconciliation
                </span>
              </div>
            </a>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
              {NAV_LINKS.map((link) =>
                CLEAN_PUBLIC_LINKS.has(link.path) ? (
                  <a
                    key={link.path}
                    href={link.path}
                    className={clsx(
                      'rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-200',
                      location.pathname === link.path
                        ? 'text-[#2563EB] bg-[#EFF6FF]'
                        : 'text-[#52525B] hover:text-[#0A0A0A] hover:bg-white/80'
                    )}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={(e) => handleNavClick(e, link.path)}
                    className={clsx(
                      'rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-200',
                      location.pathname === link.path && !isHashLink(link.path)
                        ? 'text-[#2563EB] bg-[#EFF6FF]'
                        : 'text-[#52525B] hover:text-[#0A0A0A] hover:bg-white/80'
                    )}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {isLoggedIn ? (
                <Link
                  to="/dashboard"
                  className="hv-cta-glow inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 text-sm font-semibold shadow-sm"
                >
                  Open dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#D4D4D8] bg-white/80 hover:bg-white hover:border-[#2563EB] text-[#0A0A0A] hover:text-[#1D4ED8] px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.98]"
                  >
                    Create account
                  </Link>
                  <button
                    type="button"
                    onClick={() => openLoginPanel('/dashboard')}
                    className="hv-cta-glow inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 text-sm font-semibold shadow-sm"
                  >
                    Login to dashboard
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden rounded-xl p-2.5 text-[#0A0A0A] hover:bg-white/80 border border-[#E4E4E7] transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E4E4E7] bg-white/95 backdrop-blur-xl animate-slide-down">
            <nav className="mx-auto max-w-7xl px-4 py-4 space-y-1">
              {NAV_LINKS.map((link) =>
                CLEAN_PUBLIC_LINKS.has(link.path) ? (
                  <a
                    key={link.path}
                    href={link.path}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#0A0A0A] hover:bg-[#F5F7FB]"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-[#52525B]" />
                  </a>
                ) : (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={(e) => {
                      handleNavClick(e, link.path);
                      setMobileOpen(false);
                    }}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#0A0A0A] hover:bg-[#F5F7FB]"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-[#52525B]" />
                  </Link>
                )
              )}
              <div className="pt-3 mt-2 border-t border-[#E4E4E7] flex flex-col gap-2">
                {isLoggedIn ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="hv-cta-glow flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2.5 text-sm font-semibold"
                  >
                    Open dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openLoginPanel('/dashboard')}
                      className="hv-cta-glow flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2.5 text-sm font-semibold"
                    >
                      Login to dashboard
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#D4D4D8] bg-white hover:bg-[#F5F7FB] hover:border-[#2563EB] text-[#0A0A0A] hover:text-[#1D4ED8] px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98]"
                    >
                      Create account
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main */}
      <main className={clsx('flex-1 relative z-10', isHome && 'pb-24 md:pb-0')}>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className={clsx('relative z-10 border-t border-[#E4E4E7] bg-white/80 backdrop-blur-xl text-[#52525B]', isMobileToolMode && 'hidden')}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
            <div className="lg:col-span-2">
              <a href="/" className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A0A0A] text-white">
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="leading-tight">
                  <span className="text-[16px] font-bold tracking-tight text-[#0A0A0A] block">
                    HubVault
                  </span>
                  <span className="text-[11px] font-medium text-[#52525B] block">
                    Collection Reconciliation Suite
                  </span>
                </div>
              </a>
              <p className="text-sm leading-relaxed text-[#52525B] max-w-sm">
                A free, enterprise-grade platform for logistics and last-mile delivery teams to manage COD collections,
                online payments, daily closing, and rider dues across multiple hubs.
              </p>
              <div className="mt-5 space-y-2 text-sm">
                <a
                  href="mailto:hello@hubvault.in"
                  className="inline-flex items-center gap-2 text-[#0A0A0A] font-medium hover:text-[#2563EB] transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#2563EB]" />
                  hello@hubvault.in
                </a>
                <div className="flex items-center gap-2 text-xs text-[#52525B]">
                  <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                  Role-based access control &amp; multi-hub isolation
                </div>
              </div>
            </div>

            {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
              <div key={heading}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0A0A0A] mb-4">
                  {heading}
                </h3>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link.label}>
                      {CLEAN_PUBLIC_LINKS.has(link.path) ? (
                        <a
                          href={link.path}
                          className="text-sm text-[#52525B] hover:text-[#2563EB] transition-colors"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.path}
                          onClick={(e) => handleNavClick(e, link.path)}
                          className="text-sm text-[#52525B] hover:text-[#2563EB] transition-colors"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-6 border-t border-[#E4E4E7] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#52525B]">
            <p>&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved. 100% Free Platform.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy" className="hover:text-[#0A0A0A] transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-[#0A0A0A] transition-colors">Terms &amp; Conditions</Link>
              <Link to="/contact" className="hover:text-[#0A0A0A] transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
      {/* Mobile sticky bottom login CTA on Home (does not cover content) */}
      {isHome && !mobileOpen && !drawerOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-white/80 px-4 pt-3 shadow-[0_-8px_28px_rgba(10,10,10,0.08)]"
          style={{
            background: 'rgba(255, 255, 255, 0.90)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          }}
        >
          {isLoggedIn ? (
            <Link
              to="/dashboard"
              className="hv-cta-glow flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm"
            >
              Open dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openLoginPanel('/dashboard')}
              className="hv-cta-glow flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm"
            >
              Login to dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      <LoginDrawer open={drawerOpen} redirectTo={drawerRedirect} onClose={() => setDrawerOpen(false)} />
    </div>
    </PublicLoginPanelContext.Provider>
  );
}
