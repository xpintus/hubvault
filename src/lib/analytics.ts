export const GTM_CONTAINER_ID = 'GTM-NGW8ZBZ4';
export const GA4_MEASUREMENT_ID = 'G-E01KE536DD';

export type RouterType = 'hash' | 'browser';

export interface RouteMetadata {
  pageTitle: string;
  pageSection: string;
  isAuthGated: boolean;
  isRedirectOnly: boolean;
  preferDocumentTitle?: boolean;
}

export interface PageViewEventPayload {
  event: 'page_view';
  page_path: string;
  page_location: string;
  page_title: string;
  page_referrer: string;
  page_section: string;
  router_type: RouterType;
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

const ROUTE_TITLES: Record<string, { title: string; section: string }> = {
  '/': { title: 'Home | HubVault', section: 'public' },
  '/about': { title: 'About HubVault | HubVault', section: 'public' },
  '/contact': { title: 'Contact | HubVault', section: 'public' },
  '/trial-signup': { title: 'Create Account | HubVault', section: 'auth' },
  '/signup': { title: 'Sign Up | HubVault', section: 'auth' },
  '/register': { title: 'Register | HubVault', section: 'auth' },
  '/faq': { title: 'FAQ | HubVault', section: 'public' },
  '/privacy': { title: 'Privacy Policy | HubVault', section: 'public' },
  '/terms': { title: 'Terms & Conditions | HubVault', section: 'public' },
  '/blog': { title: 'Blog | HubVault', section: 'public' },
  '/tools/cash-calculator': { title: 'Smart Cash Calculator | HubVault', section: 'public_tools' },
  '/tools/cod-reconciliation-calculator': { title: 'COD Reconciliation Calculator | HubVault', section: 'public_tools' },
  '/collection-reconciliation-software': { title: 'Collection Reconciliation Software | HubVault', section: 'public' },
  '/cod-reconciliation-software': { title: 'COD Reconciliation Software | HubVault', section: 'public' },
  '/daily-closing-software': { title: 'Daily Closing Software | HubVault', section: 'public' },
  '/logistics-cash-collection-software': { title: 'Logistics Cash Collection Software | HubVault', section: 'public' },
  '/login': { title: 'Login | HubVault', section: 'auth' },
  '/forgot-password': { title: 'Forgot Password | HubVault', section: 'auth' },
  '/dashboard': { title: 'Dashboard | HubVault', section: 'dashboard' },
  '/reports': { title: 'Reports & Analytics | HubVault', section: 'reports' },
  '/hubs': { title: 'Hub Management | HubVault', section: 'management' },
  '/collectors': { title: 'Employee Management | HubVault', section: 'management' },
  '/dues': { title: 'Dues Management | HubVault', section: 'finance' },
  '/recovery': { title: 'Recovery Management | HubVault', section: 'finance' },
  '/deposits': { title: 'CMS Deposition | HubVault', section: 'finance' },
  '/daily-closing': { title: 'Daily Closing | HubVault', section: 'finance' },
  '/users': { title: 'User & Access Management | HubVault', section: 'admin' },
  '/messages': { title: 'Messages | HubVault', section: 'communication' },
  '/audit-logs': { title: 'Audit Logs | HubVault', section: 'admin' },
  '/mail-campaigns': { title: 'Mail Campaigns | HubVault', section: 'admin' },
  '/blog-manager': { title: 'Blog CMS | HubVault', section: 'admin' },
  '/settings': { title: 'Settings | HubVault', section: 'settings' },
  '/khatabook/dashboard': { title: 'KhataBook — Dashboard | HubVault', section: 'khatabook' },
  '/khatabook/parties': { title: 'KhataBook — Parties | HubVault', section: 'khatabook' },
  '/khatabook/ledger': { title: 'KhataBook — Ledger | HubVault', section: 'khatabook' },
  '/khatabook/reports': { title: 'KhataBook — Reports | HubVault', section: 'khatabook' },
  '/operations/drs-performance': { title: 'Hub Operations — DRS Performance | HubVault', section: 'hub_operations' },
  '/operations/ndr/dashboard': { title: 'Hub Operations — NDR Dashboard | HubVault', section: 'hub_operations' },
  '/operations/ndr/my-queue': { title: 'Hub Operations — NDR Calling Queue | HubVault', section: 'hub_operations' },
  '/operations/ndr/shipments': { title: 'Hub Operations — NDR Shipments | HubVault', section: 'hub_operations' },
  '/operations/ndr/reports': { title: 'Hub Operations — NDR Reports | HubVault', section: 'hub_operations' },
  '/operations/rto-bulk-upload': { title: 'Hub Operations — RTO Bulk Upload | HubVault', section: 'hub_operations' },
  '/operations/rto-pre-alert-mail': { title: 'Hub Operations — RTO Pre-Alert Mail | HubVault', section: 'hub_operations' },
  '/operations/route-load-distributor': { title: 'Hub Operations — Load Distributor | HubVault', section: 'hub_operations' },
  '/operations/hardstop-check': { title: 'Hub Operations — Hardstop Check | HubVault', section: 'hub_operations' },
};

const REDIRECT_ONLY_PATHS = new Set([
  '/buy-now',
  '/buy-hubvault',
  '/payment',
  '/activate-license',
  '/activation-status',
  '/khatabook',
  '/operations',
  '/operations/ndr',
  '/operations/ndr/follow-up',
  '/operations/ndr/supervisor-review',
  '/operations/ndr/reattempt-queue',
  '/operations/ndr/delivered',
  '/operations/ndr/rto-queue',
  '/operations/ndr/import-history',
  '/operations/oda-shipments',
  '/dues-book',
  '/trial-users',
  '/purchases',
  '/licenses',
  '/refer-earn',
  '/payouts',
]);

const AUTH_GATED_PREFIXES = [
  '/login',
  '/dashboard',
  '/khatabook',
  '/operations',
  '/reports',
  '/hubs',
  '/collectors',
  '/dues',
  '/recovery',
  '/users',
  '/messages',
  '/audit-logs',
  '/mail-campaigns',
  '/blog-manager',
  '/settings',
  '/deposits',
  '/daily-closing',
];

const PUBLIC_SEO_PATHS = new Set([
  '/',
  '/about',
  '/contact',
  '/trial-signup',
  '/signup',
  '/register',
  '/faq',
  '/privacy',
  '/terms',
  '/blog',
  '/tools/cash-calculator',
  '/tools/cod-reconciliation-calculator',
  '/collection-reconciliation-software',
  '/cod-reconciliation-software',
  '/daily-closing-software',
  '/logistics-cash-collection-software',
]);

const SENSITIVE_QUERY_PARAMS = new Set([
  'access_token',
  'refresh_token',
  'provider_token',
  'provider_refresh_token',
  'token',
  'token_hash',
  'code',
  'email',
  'phone',
  'password',
  'recovery_token',
]);

let lastTrackedPath: string | null = null;
let lastTrackedLocation: string | null = null;

function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const withLeadingSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (withLeadingSlash.length > 1 && withLeadingSlash.endsWith('/')) {
    return withLeadingSlash.slice(0, -1);
  }
  return withLeadingSlash;
}

export function sanitizeSearch(search: string): string {
  if (!search || search === '?') return '';
  const params = new URLSearchParams(search);
  const safeParams = new URLSearchParams();
  params.forEach((value, key) => {
    if (!SENSITIVE_QUERY_PARAMS.has(key.toLowerCase())) {
      safeParams.append(key, value);
    }
  });
  const result = safeParams.toString();
  return result ? `?${result}` : '';
}

export function getRouteMetadata(pathname: string): RouteMetadata {
  const normalized = normalizePathname(pathname);

  if (REDIRECT_ONLY_PATHS.has(normalized)) {
    return {
      pageTitle: 'HubVault',
      pageSection: 'redirect',
      isAuthGated: false,
      isRedirectOnly: true,
    };
  }

  const isAuthGated = AUTH_GATED_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );

  if (normalized.startsWith('/blog/')) {
    return {
      pageTitle: 'Blog Article | HubVault',
      pageSection: 'public',
      isAuthGated: false,
      isRedirectOnly: false,
      preferDocumentTitle: true,
    };
  }

  const known = ROUTE_TITLES[normalized];
  if (known) {
    return {
      pageTitle: known.title,
      pageSection: known.section,
      isAuthGated,
      isRedirectOnly: false,
      preferDocumentTitle: PUBLIC_SEO_PATHS.has(normalized),
    };
  }

  if (normalized.startsWith('/operations')) {
    return {
      pageTitle: 'Hub Operations | HubVault',
      pageSection: 'hub_operations',
      isAuthGated: true,
      isRedirectOnly: false,
    };
  }

  if (normalized.startsWith('/khatabook')) {
    return {
      pageTitle: 'KhataBook | HubVault',
      pageSection: 'khatabook',
      isAuthGated: true,
      isRedirectOnly: false,
    };
  }

  return {
    pageTitle: 'HubVault',
    pageSection: 'app',
    isAuthGated,
    isRedirectOnly: false,
  };
}

export function isKnownBrowserRoute(pathname: string): boolean {
  const normalized = normalizePathname(pathname);
  if (normalized.startsWith('/blog/')) return true;
  return (
    normalized === '/blog' ||
    normalized === '/about' ||
    normalized === '/trial-signup' ||
    normalized === '/signup' ||
    normalized === '/register' ||
    normalized === '/tools/cash-calculator' ||
    normalized === '/tools/cod-reconciliation-calculator' ||
    normalized === '/collection-reconciliation-software' ||
    normalized === '/cod-reconciliation-software' ||
    normalized === '/daily-closing-software' ||
    normalized === '/logistics-cash-collection-software'
  );
}

export function ensureDataLayer(): Array<Record<string, unknown>> {
  if (typeof window === 'undefined') return [];
  if (!Array.isArray(window.dataLayer)) {
    window.dataLayer = [];
  }
  return window.dataLayer;
}

export function buildPageLocation(origin: string, pagePath: string): string {
  const cleanOrigin = origin.endsWith('/') ? origin.slice(0, -1) : origin;
  return `${cleanOrigin}${pagePath}`;
}

export function trackPageView(
  pathname: string,
  search: string,
  routerType: RouterType
): PageViewEventPayload | null {
  if (typeof window === 'undefined') return null;

  const normalizedPath = normalizePathname(pathname);
  const metadata = getRouteMetadata(normalizedPath);
  if (metadata.isRedirectOnly) return null;

  const safeSearch = sanitizeSearch(search);
  const pagePath = `${normalizedPath}${safeSearch}`;

  // Deduplicate identical consecutive page views (StrictMode remounts, auth refreshes, anchor scrolling).
  if (lastTrackedPath === pagePath) return null;

  const pageLocation = buildPageLocation(window.location.origin, pagePath);
  const docTitle = typeof document !== 'undefined' ? document.title.trim() : '';
  const pageTitle = metadata.preferDocumentTitle && docTitle ? docTitle : metadata.pageTitle;
  const pageReferrer =
    lastTrackedLocation ?? (typeof document !== 'undefined' ? document.referrer : '');

  const payload: PageViewEventPayload = {
    event: 'page_view',
    page_path: pagePath,
    page_location: pageLocation,
    page_title: pageTitle,
    page_referrer: pageReferrer,
    page_section: metadata.pageSection,
    router_type: routerType,
  };

  lastTrackedPath = pagePath;
  lastTrackedLocation = pageLocation;

  const dataLayer = ensureDataLayer();
  dataLayer.push(payload as unknown as Record<string, unknown>);

  return payload;
}

/**
 * Resets internal deduplication state. Intended for automated tests only.
 */
export function resetAnalyticsState(): void {
  lastTrackedPath = null;
  lastTrackedLocation = null;
}
