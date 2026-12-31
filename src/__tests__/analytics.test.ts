import {
  buildPageLocation,
  GA4_MEASUREMENT_ID,
  getRouteMetadata,
  GTM_CONTAINER_ID,
  isKnownBrowserRoute,
  resetAnalyticsState,
  sanitizeSearch,
  trackPageView,
} from '@/lib/analytics';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const HTML_ENTRYPOINTS = [
  'index.html',
  'about.html',
  'buy-hubvault.html',
  'cash-calculator.html',
  'cod-reconciliation-calculator.html',
  'cod-reconciliation.html',
  'daily-closing-software.html',
  'hubvault-software.html',
  'logistics-cash-collection-software.html',
];

describe('GTM + GA4 HTML Installation', () => {
  it('installs GTM-NGW8ZBZ4 exactly once in head and noscript immediately after body across all Vite entrypoints', () => {
    expect(GTM_CONTAINER_ID).toBe('GTM-NGW8ZBZ4');
    expect(GA4_MEASUREMENT_ID).toBe('G-E01KE536DD');

    for (const file of HTML_ENTRYPOINTS) {
      const html = readFileSync(resolve(file), 'utf8');

      // GTM container script appears once in <head> and initializes dataLayer
      const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
      expect(headMatch, `${file} missing <head>`).toBeTruthy();
      const head = headMatch![1];

      expect(head, `${file} missing dataLayer init`).toContain('window.dataLayer = window.dataLayer || [];');
      expect((head.match(/googletagmanager\.com\/gtm\.js/g) ?? []).length, `${file} duplicate gtm.js`).toBe(1);
      expect((head.match(/GTM-NGW8ZBZ4/g) ?? []).length, `${file} head GTM ID count`).toBe(1);

      // No standalone GA4 gtag.js script (must be configured inside GTM to prevent duplicates)
      expect(html, `${file} must not load standalone gtag.js`).not.toContain('googletagmanager.com/gtag/js');
      expect(html, `${file} must not hardcode GA4 Measurement ID`).not.toContain('G-E01KE536DD');
      expect(html, `${file} must not call gtag(`).not.toMatch(/\bgtag\s*\(/);

      // GTM noscript iframe immediately after opening <body> tag
      expect(
        html,
        `${file} missing GTM noscript immediately after <body>`
      ).toMatch(/<body>\s*<!--\s*Google Tag Manager \(noscript\)\s*-->\s*<noscript><iframe src="https:\/\/www\.googletagmanager\.com\/ns\.html\?id=GTM-NGW8ZBZ4"/i);
      expect((html.match(/googletagmanager\.com\/ns\.html/g) ?? []).length, `${file} duplicate ns.html`).toBe(1);
    }
  });
});

describe('SPA Page-View Tracking & Deduplication', () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;

  beforeEach(() => {
    resetAnalyticsState();
    (globalThis as unknown as Record<string, unknown>).window = {
      location: { origin: 'https://www.hubvault.in' },
      dataLayer: [],
    };
    (globalThis as unknown as Record<string, unknown>).document = {
      title: 'HubVault | Collection Reconciliation Software',
      referrer: 'https://www.google.com/',
    };
  });

  afterEach(() => {
    resetAnalyticsState();
    if (originalWindow === undefined) {
      delete (globalThis as unknown as Record<string, unknown>).window;
    } else {
      globalThis.window = originalWindow;
    }
    if (originalDocument === undefined) {
      delete (globalThis as unknown as Record<string, unknown>).document;
    } else {
      globalThis.document = originalDocument;
    }
  });

  it('tracks key application routes with clean URLs, titles, sections, and referrers', () => {
    const flow = [
      { path: '/', search: '', router: 'hash' as const, section: 'public', title: 'HubVault | Collection Reconciliation Software' },
      { path: '/login', search: '', router: 'hash' as const, section: 'auth', title: 'Login | HubVault' },
      { path: '/trial-signup', search: '', router: 'hash' as const, section: 'auth', title: 'HubVault | Collection Reconciliation Software' },
      { path: '/dashboard', search: '', router: 'hash' as const, section: 'dashboard', title: 'Dashboard | HubVault' },
      { path: '/operations/drs-performance', search: '', router: 'hash' as const, section: 'hub_operations', title: 'Hub Operations — DRS Performance | HubVault' },
      { path: '/operations/ndr/shipments', search: '?workflowStatus=Follow-up', router: 'hash' as const, section: 'hub_operations', title: 'Hub Operations — NDR Shipments | HubVault' },
      { path: '/reports', search: '', router: 'hash' as const, section: 'reports', title: 'Reports & Analytics | HubVault' },
      { path: '/khatabook/ledger', search: '', router: 'hash' as const, section: 'khatabook', title: 'KhataBook — Ledger | HubVault' },
    ];

    for (const step of flow) {
      const event = trackPageView(step.path, step.search, step.router);
      expect(event).not.toBeNull();
      expect(event?.event).toBe('page_view');
      expect(event?.page_path).toBe(`${step.path}${step.search}`);
      expect(event?.page_location).toBe(`https://www.hubvault.in${step.path}${step.search}`);
      expect(event?.page_section).toBe(step.section);
      expect(event?.page_title).toBe(step.title);
      expect(event?.router_type).toBe(step.router);
    }

    const dl = globalThis.window.dataLayer!;
    expect(dl).toHaveLength(flow.length);
    expect(dl[0].page_referrer).toBe('https://www.google.com/');
    expect(dl[1].page_referrer).toBe('https://www.hubvault.in/');
    expect(dl[3].page_referrer).toBe('https://www.hubvault.in/trial-signup');
    expect(dl[4].page_referrer).toBe('https://www.hubvault.in/dashboard');
  });

  it('prevents duplicate consecutive page_view events including trailing slashes', () => {
    expect(trackPageView('/dashboard', '', 'hash')).not.toBeNull();
    expect(trackPageView('/dashboard', '', 'hash')).toBeNull();
    expect(trackPageView('/dashboard/', '', 'hash')).toBeNull();
    expect(globalThis.window.dataLayer).toHaveLength(1);

    // Navigating away and returning should track again
    expect(trackPageView('/reports', '', 'hash')).not.toBeNull();
    expect(trackPageView('/dashboard', '', 'hash')).not.toBeNull();
    expect(globalThis.window.dataLayer).toHaveLength(3);
  });

  it('skips redirect-only routes and classifies auth-gated routes correctly', () => {
    expect(trackPageView('/operations', '', 'hash')).toBeNull();
    expect(trackPageView('/operations/ndr', '', 'hash')).toBeNull();
    expect(trackPageView('/khatabook', '', 'hash')).toBeNull();
    expect(trackPageView('/buy-now', '', 'hash')).toBeNull();
    expect(globalThis.window.dataLayer).toHaveLength(0);

    expect(getRouteMetadata('/dashboard').isAuthGated).toBe(true);
    expect(getRouteMetadata('/login').isAuthGated).toBe(true);
    expect(getRouteMetadata('/operations/drs-performance').isAuthGated).toBe(true);
    expect(getRouteMetadata('/').isAuthGated).toBe(false);
    expect(getRouteMetadata('/tools/cash-calculator').isAuthGated).toBe(false);
    expect(getRouteMetadata('/signup').isAuthGated).toBe(false);
  });

  it('strips sensitive auth and PII query parameters from tracked URLs', () => {
    expect(
      sanitizeSearch('?workflowStatus=Follow-up&access_token=secret&email=test@example.com&code=1234&refresh_token=abc')
    ).toBe('?workflowStatus=Follow-up');

    const event = trackPageView(
      '/forgot-password',
      '?token=xyz&email=user@hubvault.in&source=mail',
      'hash'
    );
    expect(event?.page_path).toBe('/forgot-password?source=mail');
    expect(event?.page_location).toBe('https://www.hubvault.in/forgot-password?source=mail');
  });

  it('validates clean browser routes and builds canonical page locations', () => {
    expect(isKnownBrowserRoute('/about')).toBe(true);
    expect(isKnownBrowserRoute('/blog')).toBe(true);
    expect(isKnownBrowserRoute('/blog/cod-reconciliation-guide')).toBe(true);
    expect(isKnownBrowserRoute('/tools/cash-calculator')).toBe(true);
    expect(isKnownBrowserRoute('/dashboard')).toBe(false);
    expect(buildPageLocation('https://www.hubvault.in/', '/reports')).toBe('https://www.hubvault.in/reports');
  });

  it('mounts AnalyticsTracker in both BrowserRouter and HashRouter inside App.tsx', () => {
    const app = readFileSync(resolve('src/App.tsx'), 'utf8');
    expect(app).toContain('<AnalyticsTracker routerType="browser" />');
    expect(app).toContain('<AnalyticsTracker routerType="hash" />');
  });
});
