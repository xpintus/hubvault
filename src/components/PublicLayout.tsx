import { SITE_NAME } from '@/components/SEO';
import { clsx } from 'clsx';
import { ArrowRight, ChevronRight, Mail, Menu, ShieldCheck, Wallet, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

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
    { label: 'Create Free Account', path: '/trial-signup' },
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
  const location = useLocation();
  const isMobileToolMode = location.pathname === '/tools/cash-calculator';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
    <div className="min-h-screen flex flex-col bg-white text-[#172033]">
      {/* Clean White Header */}
      <header
        className={clsx(
          'sticky top-0 z-50 bg-white border-b transition-colors',
          isMobileToolMode && 'hidden md:block',
          scrolled ? 'border-[#E5EAF1] shadow-sm' : 'border-[#E5EAF1]'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand Logo */}
            <a href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101D36] text-white">
                <Wallet className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="text-[16px] font-bold tracking-tight text-[#101D36] block">
                  HubVault
                </span>
                <span className="text-[10px] font-medium text-[#64748B] block">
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
                      'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                      location.pathname === link.path
                        ? 'text-[#101D36] bg-[#F5F7FA]'
                        : 'text-[#64748B] hover:text-[#101D36] hover:bg-[#F5F7FA]'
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
                      'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                      location.pathname === link.path && !isHashLink(link.path)
                        ? 'text-[#101D36] bg-[#F5F7FA]'
                        : 'text-[#64748B] hover:text-[#101D36] hover:bg-[#F5F7FA]'
                    )}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#172B4D] hover:bg-[#F5F7FA] transition-colors"
              >
                Login
              </Link>
              <Link
                to="/trial-signup"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D36] hover:bg-[#172B4D] text-white px-4 py-2 text-sm font-semibold transition-colors"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden rounded-lg p-2 text-[#172033] hover:bg-[#F5F7FA] border border-[#E5EAF1]"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E5EAF1] bg-white">
            <nav className="mx-auto max-w-7xl px-4 py-4 space-y-1">
              {NAV_LINKS.map((link) =>
                CLEAN_PUBLIC_LINKS.has(link.path) ? (
                  <a
                    key={link.path}
                    href={link.path}
                    className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F5F7FA]"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-[#64748B]" />
                  </a>
                ) : (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={(e) => {
                      handleNavClick(e, link.path);
                      setMobileOpen(false);
                    }}
                    className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F5F7FA]"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-[#64748B]" />
                  </Link>
                )
              )}
              <div className="pt-3 mt-2 border-t border-[#E5EAF1] flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#101D36] text-center border border-[#E5EAF1] hover:bg-[#F5F7FA]"
                >
                  Login
                </Link>
                <Link
                  to="/trial-signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-[#101D36] hover:bg-[#172B4D] text-white px-4 py-2.5 text-sm font-semibold"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1 bg-white">
        <Outlet />
      </main>

      {/* Enterprise Footer */}
      <footer className={clsx('border-t border-[#E5EAF1] bg-[#F5F7FA] text-[#64748B]', isMobileToolMode && 'hidden')}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
            <div className="lg:col-span-2">
              <a href="/" className="flex items-center gap-2.5 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101D36] text-white">
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="leading-tight">
                  <span className="text-[16px] font-bold tracking-tight text-[#101D36] block">
                    HubVault
                  </span>
                  <span className="text-[10px] font-medium text-[#64748B] block">
                    Collection Reconciliation Suite
                  </span>
                </div>
              </a>
              <p className="text-sm leading-relaxed text-[#64748B] max-w-sm">
                A free, enterprise-grade platform for logistics and last-mile delivery teams to manage COD collections,
                online payments, daily closing, and rider dues across multiple hubs.
              </p>
              <div className="mt-5 space-y-2 text-sm">
                <a
                  href="mailto:hello@hubvault.in"
                  className="inline-flex items-center gap-2 text-[#172B4D] font-medium hover:text-[#315B9A] transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  hello@hubvault.in
                </a>
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
                  Role-based access control &amp; multi-hub isolation
                </div>
              </div>
            </div>

            {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
              <div key={heading}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101D36] mb-4">
                  {heading}
                </h3>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link.label}>
                      {CLEAN_PUBLIC_LINKS.has(link.path) ? (
                        <a
                          href={link.path}
                          className="text-sm text-[#64748B] hover:text-[#101D36] transition-colors"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.path}
                          onClick={(e) => handleNavClick(e, link.path)}
                          className="text-sm text-[#64748B] hover:text-[#101D36] transition-colors"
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

          <div className="mt-12 pt-6 border-t border-[#E5EAF1] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
            <p>&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved. 100% Free Platform.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy" className="hover:text-[#101D36] transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-[#101D36] transition-colors">Terms &amp; Conditions</Link>
              <Link to="/contact" className="hover:text-[#101D36] transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
