# HubVault — Architecture & Codebase Audit Report

**Project:** HubVault – Collection Reconciliation Suite (`https://hubvault.in`)  
**Audit Date:** 2026-12-29  
**Role:** Lead Software Architect  
**Scope:** Read-only full-stack discovery audit (no code, schema, subscription logic, or production data modified; nothing deployed)

> [!NOTE]
> **Environment Verification Note:** `node`, `npm`, and `git` are not available on the default Windows PowerShell `PATH` in this workspace session, so `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` could not be executed dynamically. All findings below are derived from direct inspection of the source code, configuration files, API handlers, Edge Functions, and all SQL migrations.

---

## 1. Existing Architecture

### 1.1 High-Level Stack

| Layer | Technology | Entry / Key Files |
|---|---|---|
| **Frontend SPA** | React 18.3, TypeScript 5.5, Vite 5.4, Tailwind CSS 3.4 | [index.html](file:///c:/Users/xpintus/Documents/GitHub/hubvault/index.html), [src/main.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/main.tsx), [src/App.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/App.tsx) |
| **Routing** | Dual router (`BrowserRouter` for clean SEO URLs, `HashRouter` for app & remaining public routes) | [src/App.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/App.tsx#L140-L185), [vercel.json](file:///c:/Users/xpintus/Documents/GitHub/hubvault/vercel.json) |
| **State / Context** | React Context (`ThemeProvider`, `AuthProvider`, `ToastProvider`, `NotificationProvider`, `SettingsProvider`, `SyncProvider`, `HubProvider`) | `src/lib/*.tsx`, [src/lib/offline/SyncContext.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/offline/SyncContext.tsx) |
| **Offline Storage** | Dexie 4.4 (IndexedDB), per-user DB names (`HubVaultDB_<userId>`) + manual sync queue & conflict resolver | `src/lib/offline/{db,syncQueue,syncEngine,SyncContext}.ts` |
| **PWA** | Custom Service Worker (`hubvault-cache-v8`), Web App Manifest, offline fallback page | [public/service-worker.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/public/service-worker.js), [public/manifest.webmanifest](file:///c:/Users/xpintus/Documents/GitHub/hubvault/public/manifest.webmanifest), [public/offline.html](file:///c:/Users/xpintus/Documents/GitHub/hubvault/public/offline.html) |
| **Backend / BaaS** | Supabase (Auth, PostgreSQL, RLS, Realtime, Storage, 1 Edge Function) | `supabase/migrations/*.sql`, [supabase/functions/manage-user/index.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/functions/manage-user/index.ts) |
| **Serverless Email API** | Vercel Node.js functions + Resend REST API | `api/send-campaign-email.js`, `api/send-license-email.js`, `api/send-payment-email.js` |
| **Document / Data Processing** | SheetJS (`xlsx` 0.18.5), `jspdf` 4.2, `pdfjs-dist` 4.10, `tesseract.js` 7.0 (local assets in `public/tesseract/`), `qrcode` 1.5, `recharts` 2.15 | `src/lib/{excel,dailyClosingExport,khatabookExport,rtoPreAlert}.ts`, `src/lib/drs/*`, `src/lib/ndr/*` |
| **SEO / Marketing Site** | Multi-page Vite HTML inputs (9 root HTML files) + React public pages | `vite.config.ts`, `*.html`, `src/pages/public/*` |
| **CI / Testing** | GitHub Actions (`tsc --noEmit`, `lint`, `test`, `build`), Vitest 4.1 (30 test files), Playwright 1.62 config | [.github/workflows/ci.yml](file:///c:/Users/xpintus/Documents/GitHub/hubvault/.github/workflows/ci.yml), `src/__tests__/`, `tests/` |

### 1.2 Folder Structure Summary

```text
hubvault/
├── api/                          # Vercel serverless email endpoints (Resend)
├── public/                       # Manifest, SW, icons, SEO files, 46 MB Tesseract WASM/JS
├── src/
│   ├── components/               # Shared layout, UI primitives, modals, module widgets
│   │   ├── cash-calculator/      # Public cash calculator tools
│   │   ├── dashboard/            # KPI cards, tables, mobile cards, DiwaliCelebration
│   │   ├── drs/                  # DRS leaderboard, employee drawer, recycle bin, reset modal
│   │   ├── dues/                 # Legacy dues components
│   │   ├── dues-book/            # Newer Rider Dues Book components
│   │   ├── home/                 # Diwali decorations/fireworks
│   │   ├── khatabook/            # Party/transaction/adjustment modals
│   │   ├── ndr/                  # NDR modals, badges, timeline drawer, import modal
│   │   ├── offline/              # SyncIndicator, ConflictResolver
│   │   ├── route-load/           # Executive setup & results dashboard
│   │   ├── rto/                  # RTO sort center directory
│   │   └── ui/                   # Modal, Toast, ConfirmDialog, AdSlot, ThemeToggle, primitives
│   ├── lib/                      # Auth, HubContext, Settings, Notifications, Supabase, services
│   │   ├── drs/                  # Parser, analytics engine, exporters, history, reset, snapshot
│   │   ├── ndr/                  # Service, auto-sync, Excel, reason normalizer, constants
│   │   ├── offline/              # Dexie DB, syncQueue, syncEngine, SyncContext
│   │   └── routeLoad/            # Parser, distribution engine, ODA local storage, export
│   ├── pages/                    # 25+ app routes, khatabook/, operations/, public/
│   ├── types/                    # index.ts (694 lines), drs.ts, ndr.ts
│   └── __tests__/                # 27 Vitest test files (many static source-assertion tests)
├── supabase/
│   ├── functions/manage-user/    # 2,296-line monolithic Deno Edge Function
│   └── migrations/               # ~69 SQL migrations (some named *.sql.sql)
├── tests/                        # 3 offline Vitest suites
└── *.html                        # 8 standalone SEO entry HTML pages + index.html
```

### 1.3 System Architecture Diagram

```mermaid
flowchart LR
  subgraph Client["Browser / PWA (Vercel CDN)"]
    SEO["Static SEO HTML & Public Pages"]
    SPA["React 18 App (HashRouter / BrowserRouter)"]
    Dexie["Dexie / IndexedDB (Per-User DB)"]
    SW["Service Worker (hubvault-cache-v8)"]
    OCR["pdfjs-dist + tesseract.js (46 MB local WASM)"]
  end

  subgraph Vercel["Vercel Serverless Functions"]
    EmailAPI["/api/send-campaign-email\n/api/send-license-email\n/api/send-payment-email"]
  end

  subgraph Supabase["Supabase Platform"]
    Auth["Supabase Auth"]
    PG["PostgreSQL (39 tables, 53 fns, 91 indexes)"]
    RT["Realtime (payment_requests, notifications, withdrawals)"]
    Storage["Storage (payment screenshots)"]
    Edge["Edge Function: manage-user (2,296 lines)"]
  end

  Resend["Resend Email API"]

  SEO --> SPA
  SPA <--> Dexie
  SPA --> SW
  SPA --> OCR
  SPA <--> Auth
  SPA <--> PG
  SPA <--> RT
  SPA <--> Storage
  SPA --> Edge
  Edge --> Auth
  Edge --> PG
  SPA --> EmailAPI
  EmailAPI --> Auth
  EmailAPI --> PG
  EmailAPI --> Resend
```

### 1.4 Frontend Architecture & Routing Notes
- **Dual Router Split:** `App.tsx` switches between `BrowserRouter` (for `/blog`, `/blog/:slug`, `/buy-hubvault`, `/about`, `/tools/*`, SEO landing pages) and `HashRouter` (for the authenticated workspace and `/login`, `/payment`, `/trial-signup`, etc.).
- **Lazy Loading & Chunking:** Most app pages are lazy-loaded via `React.lazy()`. `vite.config.ts` defines manual chunks for `react-vendor`, `charts`, `excel`, and `supabase`. Heavy libraries (`pdfjs-dist`, `tesseract.js`, `jspdf`, `dexie`) are not explicitly grouped into manual chunks.
- **Chunk Recovery:** [src/main.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/main.tsx) handles `vite:preloadError` and [src/components/ErrorBoundary.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/ErrorBoundary.tsx) detects stale chunk errors and clears `hubvault-cache-*` caches before reloading.

### 1.5 Backend Architecture Notes
- **Monolithic Edge Function:** [supabase/functions/manage-user/index.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/functions/manage-user/index.ts) (2,296 lines) handles **21+ unrelated actions** via `?action=...`: public trial signup, public buyer signup + hub creation, user CRUD, password reset, license generation/activation/checking, UPI payment requests/verification, gift card generation/redemption, hub creation + credits, referral stats/application, withdrawal requests, and admin payout management.
- **Direct Client-to-DB Queries:** Most business modules query Supabase directly from the browser via `@supabase/supabase-js` with RLS as the primary security boundary.
- **Role Hierarchy (6 roles):** `super_admin`, `hub_admin`, `supervisor`, `collector`, `guest`, `trial_user`.
- **Logistics Feature Gate:** [src/lib/logisticsCompany.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/logisticsCompany.ts) restricts the entire `/operations` workspace to hubs where `logistics_company === 'Valmo'` (case-insensitive).

---

## 2. Module Status Matrix

### 2.1 Working Modules (Functionally Implemented)

| Module | Route(s) | Notes |
|---|---|---|
| **Authentication & Session** | `/login`, `/forgot-password` | Email/password sign-in, trial approval gate, tab-focus reload guard in `auth.tsx`, offline unsynced-changes logout warning. |
| **Core Collection Dashboard** | `/dashboard` | Daily KPI cards, collection entry CRUD, denomination breakdown, Excel import/export, mobile table variant, offline queueing. |
| **Daily Closing System** | `/daily-closing` | Submit/revise amounts, approve/reject/reopen RPCs, dues auto-matching, day finalization lock, PDF print & Excel export, offline submit. |
| **CMS Deposition** | `/deposits` | Cash & online CMS deposit tracking, shortfall calculation, Excel export. |
| **KhataBook (Party Ledger)** | `/khatabook/*` | Dashboard, Parties, Ledger, Reports; private guest/trial RLS scoping; FIFO adjustments; print export (needs XSS fix). |
| **Hubs Management** | `/hubs` | Multi-hub CRUD, hub-add credit flow, permanent hub delete RPC for Super Admin. |
| **Users & Access** | `/users`, `/trial-users` | User creation/editing/deletion/password reset via `manage-user`, multi-hub access assignment, trial approval flow. |
| **License, Payments & Referrals** | `/licenses`, `/activate-license`, `/refer-earn`, `/payouts`, `/payment` | Manual UPI request/verification, gift cards, referral tracking, payout requests/processing. *(Subscription logic intentionally untouched.)* |
| **Admin Utilities** | `/messages`, `/purchases`, `/audit-logs`, `/blog-manager`, `/settings` | Contact inquiries, purchase leads, audit log viewer, Blog CMS (super_admin RLS), UPI/AdSense/grace-days settings. |
| **DRS Performance Analytics** | `/operations/drs-performance` | Valmo DRS Excel/CSV parser, employee leaderboard, snapshots, recycle bin, enterprise reset, Excel/PDF exports. |
| **NDR Operations** | `/operations/ndr/*` | Dashboard, Calling Queue, All Shipments, Reports, auto-sync from DRS, normalized AWB dedupe index. |
| **RTO Bulk Upload** | `/operations/rto-bulk-upload` | Paste/dedupe AWBs, bulk status/reason assignment, Excel export (draft persisted in `localStorage`). |
| **RTO Pre-Alert Mail** | `/operations/rto-pre-alert-mail` | Excel bag grouping, trip-sheet PDF/PNG/MHT OCR parsing, Sort Center Directory (DB-synced), formatted HTML copy / `mailto:`. |
| **Route Load Distributor** | `/operations/route-load-distributor` | Load Distribution + ODA Shipments + Route Master tabs (DB-backed routes). |
| **Public Site & Tools** | `/`, `/about`, `/contact`, `/faq`, `/blog`, `/tools/*` | SEO landing pages, Smart Cash Calculator (OCR, voice, thermal print, QR, PDF), COD Reconciliation Calculator. |

### 2.2 Broken / Critically Flawed Modules

| Module | Issue Summary | Root Cause / Location |
|---|---|---|
| **Dues & Recovery vs. Dues Book** | **Split-brain financial ledger** — dues & recoveries diverge silently between `/dues`+`/recovery` (`dues`/`recoveries` tables) and `/dues-book` (`rider_dues`/`rider_dues_recoveries` tables). | [src/lib/riderDuesService.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/riderDuesService.ts): `recordRiderRecovery` RPC path never mirrors to `dues`/`recoveries`; `/dues`, `/recovery`, `Dashboard`, and `DailyClosing` never write to `rider_dues*`; client fallback swallows RPC errors and writes invalid status `'pending'` to legacy `dues`. |
| **Guest Mobile Layout** | Mobile navigation sidebar is **permanently fixed over the screen** even when closed on viewports `< lg`. Also displays hardcoded `"Mumbai Central"` hub name. | [src/App.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/App.tsx#L422-L497) (`GuestAppLayout` missing `-translate-x-full lg:translate-x-0` toggle). |
| **Multi-Hub Reports & Collectors** | Multi-hub `hub_admin` switching hubs in the header does not update **Reports**; `Collectors` also falls back to `profile.hub_id`. | [src/pages/Reports.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Reports.tsx#L67), [src/pages/Collectors.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Collectors.tsx#L60-L72). |
| **Hub Operations for Super Admin** | Selecting **"All Hubs"** makes `selectedHub` `null`, hiding **Hub Operations** from the sidebar and redirecting `/operations/*` back to `/dashboard`. | [src/components/Sidebar.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/Sidebar.tsx#L125), [src/pages/operations/HubOperationsLayout.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/operations/HubOperationsLayout.tsx#L48). |
| **Mail Campaigns (Promotional)** | Editing Subject, Message, CTA label, or CTA URL in **Promotional** mode does nothing — both UI preview and server handler ignore them and render a hardcoded template. | [src/pages/MailCampaigns.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/MailCampaigns.tsx), [api/send-campaign-email.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/api/send-campaign-email.js#L50). |
| **License Email Copy** | Sends `"Your lifetime license is now ready"` even when the verified request is a **monthly** subscription plan. | [api/send-license-email.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/api/send-license-email.js#L35). |
| **Notifications State** | `markHubNotificationsRead()` clears `unreadBuyerNotifications` in local state without updating DB; non-super-admin reset skips `unreadBuyerNotifications` & `pendingPayouts`. | [src/lib/notifications.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/notifications.tsx#L106-L119). |
| **Automated Test Suite / CI Safety** | `debugLiveDelete.test.ts` runs live `INSERT`/`UPDATE`/`DELETE` mutations against the **production** Supabase project when `npm test` executes. | [src/__tests__/debugLiveDelete.test.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/__tests__/debugLiveDelete.test.ts) + hardcoded prod URL/anon key in [src/lib/config.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/config.ts). |
| **Social Share Preview Image** | `index.html` references `https://www.hubvault.in/og-image-v3.jpg` (OG, Twitter, JSON-LD), but only `public/og-image-v2.jpg` exists in the repository. | [index.html](file:///c:/Users/xpintus/Documents/GitHub/hubvault/index.html#L75). |
| **Offline Sync Engine Edge Cases** | `syncQueue.ts` `TableName` excludes `parties`/`party_transactions`; raw `payload` sent to Supabase without stripping offline-only fields (`client_id`, `created_offline`, nested relations); `merge` conflict action can spread `undefined`; `HubVaultDB_anonymous` created when signed out. | [src/lib/offline/syncQueue.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/offline/syncQueue.ts#L5), [src/lib/offline/syncEngine.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/offline/syncEngine.ts#L94-L163), [src/lib/offline/db.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/offline/db.ts#L215). |

### 2.3 Incomplete Features / Partial Implementations

1. **Offline Support Coverage:** Only `collection_entries`, `collectors`, `dues`, `recoveries`, `denominations`, and `daily_closings` (submit only) integrate with the offline queue. **Dues Book (`rider_dues*`), KhataBook (partial/no queue wiring), CMS Deposits, NDR, DRS, RTO, and Route Master** have no full offline sync queue support.
2. **ODA Shipments Persistence:** [src/pages/operations/ODAShipments.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/operations/ODAShipments.tsx) and [src/lib/routeLoad/oda.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/routeLoad/oda.ts) store ODA shipments strictly in `localStorage` (not synced to Supabase or shared across devices/users).
3. **RTO Bulk Upload Persistence:** Draft workspace is stored only in `localStorage` (`hubvault_rto_bulk_workspace_v1`).
4. **RTO Pre-Alert Mail Sending:** Only copies formatted HTML to clipboard or triggers `mailto:` (plain text only, manual file attachment); no direct server-side send integration.
5. **Email Payment Config Hardcoding:** [api/send-payment-email.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/api/send-payment-email.js) hardcodes `PAYMENT_AMOUNT = '999'` and `UPI_ID` instead of reading `app_settings`.
6. **6 Unused NDR Sub-Pages:** `NDRFollowUpDue`, `NDRSupervisorReview`, `NDRReattemptQueue`, `NDRDeliveredAfterNDR`, `NDRRTOQueue`, and `NDRImportHistory` are lazy-imported in `App.tsx` (lines 71–77), while their routes all `<Navigate>` to filtered `NDRAllShipments` or `NDRReports`.
7. **Header Route Titles:** `TITLES` map in [src/components/AppLayout.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/AppLayout.tsx#L21-L39) is missing `/dues-book`, `/khatabook/*`, `/operations/*`, `/refer-earn`, `/payouts`, `/settings`, and `/trial-users` (renders generic `"HubVault"`).
8. **Hub Switching for Supervisors:** `HubContext.canSwitchHub` allows only `super_admin` or `hub_admin` with >1 hub; supervisors with multiple `user_hub_access` rows cannot switch.
9. **SPA Rewrite Fallback in Vercel:** [vercel.json](file:///c:/Users/xpintus/Documents/GitHub/hubvault/vercel.json) only defines explicit rewrites for static SEO pages and `/blog/*` — no catch-all fallback for other clean paths if ever visited directly.
10. **Daily Closing Rejection UI:** Uses native browser `window.prompt()` instead of an in-app modal.
11. **RTO Trip Sheet OCR:** Hardcoded pixel-percentage bounding boxes in [src/lib/rtoPreAlert.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/rtoPreAlert.ts) tuned to one specific Valmo mobile screenshot layout; fragile across other devices/aspect ratios.

---

## 3. Database Structure (Supabase / PostgreSQL)

Derived from all SQL migrations under `supabase/migrations/` (note: ~20 files have a double `.sql.sql` extension).

### 3.1 Tables Overview (39 Tables)

| Domain | Tables |
|---|---|
| **Identity & Multi-Hub RBAC** | `profiles`, `hubs`, `user_hub_access`, `audit_logs`, `notifications` |
| **Core Collections & Reconciliation** | `collectors`, `collection_entries`, `denominations`, `cms_deposits` |
| **Daily Closing** | `daily_closings`, `daily_closing_history`, `daily_closing_finalizations` |
| **Dues & Recovery (Legacy)** | `dues`, `recoveries` |
| **Rider Dues Book (Newer, Overlapping)** | `rider_dues`, `rider_dues_recoveries`, `rider_dues_messages` |
| **KhataBook (Party Ledger)** | `parties`, `party_transactions`, `party_adjustments` |
| **Hub Operations (DRS / NDR / RTO / Routes)** | `drs_report_history`, `drs_reset_audit_logs`, `ndr_import_batches`, `ndr_shipments`, `ndr_call_logs`, `ndr_supervisor_actions`, `ndr_timeline_logs`, `delivery_routes`, `rto_sort_centers` |
| **Licensing, Billing & Referrals** | `license_keys`, `license_payment_requests`, `gift_cards`, `subscription_history`, `referrals`, `withdrawal_requests`, `app_settings` |
| **Marketing / Leads / CMS** | `contact_messages`, `purchase_requests`, `blog_posts` |

### 3.2 Key Relationships
- `profiles.hub_id` → `hubs.id`; many-to-many access via `user_hub_access(user_id, hub_id)`.
- `collectors.hub_id` → `hubs.id`; `collectors.profile_id` → `profiles.id` (unique index `collectors_profile_id_unique`).
- `collection_entries` links `collector_id` + `hub_id`; `denominations.collection_entry_id` → `collection_entries.id`.
- `dues` links `collector_id`, `hub_id`, optional `collection_entry_id`, optional `daily_closing_id` (unique partial index `uq_dues_daily_closing_channel`). `recoveries.due_id` → `dues.id`.
- `rider_dues` mirrors `collectors.id` (`rider_id`) and `hubs.id`; `rider_dues_recoveries.due_id` → `rider_dues.id` (nullable for advances); `rider_dues_messages.rider_id` → `collectors.id`.
- `daily_closings` → `daily_closing_history`; `daily_closing_finalizations` locks `(hub_id, closing_date)`.
- `parties` → `party_transactions` → `party_adjustments`. (`hub_id` is nullable for private guest/trial rows scoped by `created_by = auth.uid()`.)
- `ndr_shipments` → `ndr_call_logs`, `ndr_supervisor_actions`, `ndr_timeline_logs`. Partial unique index `uq_ndr_active_hub_awb` enforces one active case per `(hub_id, awb_normalized)`.
- `drs_report_history` has unique partial index `uq_drs_report_identity` on `(hub_id, report_date, file_name)` where `deleted_at IS NULL`.

### 3.3 Functions & RPCs (53 total definitions across migrations)
- **RBAC Helpers:** `user_role()`, `user_hub_id()`, `user_hub_ids()`, `user_can_access_hub(uuid)`, `user_can_manage_hub_users(uuid)` (latest repaired in `20260802010000_repair_profile_login_rls.sql` with `SECURITY DEFINER`, `search_path = public, pg_temp`, revoked from `public`/`anon`).
- **Atomic Financial Workflows (Legacy):** `save_collection_entry_atomic`, `record_shortage_atomic`, `record_recovery_atomic`, `delete_recovery_atomic` (`SECURITY INVOKER`), `record_employee_recovery_fifo` (`SECURITY DEFINER`).
- **Daily Closing RPCs:** `submit_daily_closing`, `submit_daily_closing_amounts`, `revise_submitted_daily_closing_amounts`, `review_daily_closing`, `reopen_daily_closing`, `sync_daily_closing_dues`, `finalize_daily_closing_day`, `guard_finalized_daily_closing`.
- **Rider Dues Book RPCs:** `record_rider_recovery_fifo`, `reverse_rider_recovery` (**critical security gaps — see Section 4**).
- **Licensing / Credits / Referrals:** `increment_hub_credit`, `decrement_hub_credit`, `decrement_referral_earnings`, `process_expired_subscriptions`, `generate_referral_code`.
- **Admin:** `permanently_delete_hub`.

### 3.4 Indexes (91 total)
Coverage is generally strong on foreign keys, dates, statuses, and AWB lookups, including GIN indexes on `collectors.delivery_areas`, `delivery_pincodes`, `delivery_routes`, and `delivery_routes.areas`, plus partial unique indexes `uq_ndr_active_hub_awb`, `uq_drs_report_identity`, `uq_dues_daily_closing_channel`, and `idx_withdrawal_one_pending_per_user`.

---

## 4. Security Issues

> [!CAUTION]
> Several **Critical** RLS and authorization flaws allow cross-tenant data access, tampering, or privilege escalation in the current migration history and Edge Function. Verify live DB policies in Supabase Dashboard before assuming any fix was manually applied out-of-band.

### 4.1 Critical

1. **Cross-Tenant RLS Bypass on `dues` and `recoveries`**
   - Migration `20260723215842_0003_dues_recoveries.sql` created `select_own_dues`, `insert_own_dues`, `update_own_dues`, `delete_own_dues` and `*_own_recoveries` with `USING (true)` / `WITH CHECK (true)` for `TO authenticated`.
   - Later migration `0004_rbac_multi_hub_access.sql` tried to drop `"dues_select_own_dues"` (wrong policy name!), so the permissive policies **remain active** alongside the stricter ones (8 policies per table). Because PostgreSQL ORs permissive RLS policies, **any authenticated user (including `guest` or `trial_user`) can read, edit, or delete every hub's dues and recoveries.**
2. **Wide-Open RLS on `rider_dues`, `rider_dues_recoveries`, `rider_dues_messages`**
   - [20261109120000_rider_dues_book.sql](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/migrations/20261109120000_rider_dues_book.sql#L88-L117) defines `USING (true)` / `WITH CHECK (true)` for `SELECT`/`INSERT`/`UPDATE`/`DELETE` across all authenticated users. Zero tenant isolation.
3. **Unprotected `SECURITY DEFINER` RPCs (`record_rider_recovery_fifo`, `reverse_rider_recovery`)**
   - In [20261109120000_rider_dues_book.sql](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/migrations/20261109120000_rider_dues_book.sql#L120-L327): both functions are `SECURITY DEFINER` with **no `SET search_path`**, **no `auth.uid()` check**, **no `user_can_access_hub()` check**, and **no `REVOKE EXECUTE FROM public, anon`**. Any caller can invoke them on arbitrary riders/hubs.
4. **Wide-Open `drs_report_history` UPDATE Policy**
   - [20260808000000_drs_ndr_integrity_and_tenant_rls.sql](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/migrations/20260808000000_drs_ndr_integrity_and_tenant_rls.sql) dropped `"Allow public update on drs_report_history"` but forgot to drop `"update_drs_report_history"` created in `20260807020000_fix_drs_report_history_update_rls.sql` (`FOR UPDATE TO authenticated USING (true) WITH CHECK (true)`). Any authenticated user can update any hub's DRS report history.
5. **Public / Anonymous Access to `drs_reset_audit_logs`**
   - [20260807010000_enterprise_reset_recycle_bin.sql](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/migrations/20260807010000_enterprise_reset_recycle_bin.sql#L40-L43) defines `SELECT USING (true)` and `INSERT WITH CHECK (true)` with **no role restriction** — even unauthenticated `anon` callers can read and insert audit records.
6. **Privilege Escalation in `manage-user` Edge Function (`reset-password` & `delete` & `update`)**
   - `reset-password` and `delete` ([supabase/functions/manage-user/index.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/functions/manage-user/index.ts#L761-L837)) check only `if (target.role === "super_admin")` — a `hub_admin` can **reset the password of or delete another `hub_admin`** in the same hub (unlike `update`, which blocks `hub_admin` targets).
   - `update` (line 714) checks `if (body.role && body.role !== "super_admin" && !canManageHub(body.hub_id))` — omitting `body.role` skips the `canManageHub(body.hub_id)` validation.

### 4.2 High

7. **PII Exposure on `contact_messages` & `purchase_requests`**
   - Both tables (`0007_contact_messages.sql`, `0008_purchase_requests.sql.sql`) grant `SELECT`, `UPDATE`, and `DELETE` `TO authenticated USING (true)`. Any logged-in user (including `guest` and `trial_user`) can read/modify/delete all customer inquiries and buyer leads (names, emails, phones, companies).
8. **XSS in KhataBook Print Export**
   - [src/lib/khatabookExport.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/khatabookExport.ts#L100-L155) interpolates `title`, `partyHeader`, `e.party?.name`, `partyInfo?.name`, and `e.status_label` into `printWindow.document.write(...)` without HTML escaping.
9. **Auth Bypass Risk & Open Relay in `/api/send-payment-email.js`**
   - [api/send-payment-email.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/api/send-payment-email.js#L51) wraps Supabase token verification inside `if (SUPABASE_ANON_KEY)`. If the env var is absent, any `Bearer <anything>` bypasses auth.
   - Any authenticated user (including `guest`/`trial_user`) can supply arbitrary `to` email addresses, enabling spam/phishing from `billing@hubvault.in`.
10. **Race Conditions in Gift Card Redemption & Referral Earnings**
    - `redeem-gift-card` in `manage-user` updates `gift_cards` with `.eq("status", "available")` without checking affected rows (`.select()`), allowing concurrent double-redemption.
    - `creditReferralCommission` and `admin-reject-withdrawal` do non-atomic read-modify-write on `profiles.referral_earnings`, risking lost updates or double-credits/refunds.
11. **`SECURITY DEFINER` Functions Missing `SET search_path`**
    - Found in: `decrement_hub_credit`, `increment_hub_credit`, `generate_referral_code`, `decrement_referral_earnings`, `record_employee_recovery_fifo`, `process_expired_subscriptions`, `record_rider_recovery_fifo`, `reverse_rider_recovery` (and earlier `record_recovery_atomic`, later replaced by `SECURITY INVOKER`).

### 4.3 Medium

12. **Audit Log Forgery:** `audit_logs` has `audit_insert` with `WITH CHECK (true)` (`0004_rbac_multi_hub_access.sql`), allowing any authenticated user to insert forged audit entries.
13. **Weak License Code Entropy:** `generateLicenseCode()` in `manage-user/index.ts` uses `Math.random()` instead of `crypto.getRandomValues()`.
14. **Hardcoded Production Supabase URL & Anon Key Fallback:** [src/lib/config.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/config.ts) (and hardcoded URLs in `api/*.js`) fall back to production project `vkawboukfltmebhpkuku`. Anon key is public by design, but defaulting to prod risks accidental dev/CI mutations (already happening in `debugLiveDelete.test.ts`).
15. **Unauthenticated Public Signup Endpoints Without Rate Limiting/CAPTCHA:** `create-trial-public` and `create-buyer` in `manage-user/index.ts` auto-confirm emails (`email_confirm: true`), create hubs, and mark `purchase_requests` complete solely by email match.
16. **Permissive CORS:** `manage-user/index.ts` sets `Access-Control-Allow-Origin: *`.
17. **SheetJS (`xlsx` `0.18.5`) Known Vulnerabilities:** The npm version `0.18.5` is affected by Prototype Pollution & ReDoS advisories when parsing untrusted spreadsheets.
18. **Unscoped `localStorage` Keys:** `cr_selected_hub` and local operational drafts (`hubvault_rto_bulk_workspace_v1`, ODA shipments) are not namespaced by user ID on shared devices.

---

## 5. Performance Issues

1. **46.07 MB of Tesseract Assets in `public/tesseract/`** (95% of the 48.38 MB `public/` folder). All 12 core WASM/JS variants (standard, lstm, simd, simd-lstm, relaxedsimd, relaxedsimd-lstm) are committed and deployed on every build.
2. **Eager Static Imports of `xlsx` Across 8 Modules:** `src/lib/excel.ts` and `dailyClosingExport.ts` lazy-load `xlsx` via `await import('xlsx')`, but `drsParser.ts`, `drsExcelExporter.ts`, `ndrExcel.ts`, `riderDuesService.ts`, `rtoPreAlert.ts`, `RTOBulkUpload.tsx`, `Deposits.tsx`, and `Recovery.tsx` import `xlsx` statically.
3. **Oversized React Components / Monolithic Files:** Heavy single-file pages increase parse cost, re-render blast radius, and maintenance friction:
   - `src/pages/Dues.tsx` (1,830 lines)
   - `src/pages/operations/drs/DRSPerformanceReport.tsx` (1,743 lines)
   - `src/pages/Deposits.tsx` (1,584 lines)
   - `src/pages/Dashboard.tsx` (1,280 lines)
   - `src/components/drs/EmployeePerformanceLeaderboard.tsx` (1,222 lines)
   - `src/lib/riderDuesService.ts` (1,191 lines)
   - `src/pages/Licenses.tsx` (1,017 lines)
   - `src/lib/drs/drsSnapshotRenderer.ts` (993 lines)
4. **Hidden Tab Mounting in Route Load Distributor:** [src/pages/operations/RouteLoadDistributor.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/operations/RouteLoadDistributor.tsx) toggles tabs via CSS `hidden`, keeping `Distributor`, `ODAShipments`, and `RouteMaster` mounted and fetching simultaneously.
5. **Double AdSense Script Loading:** Hardcoded `<script>` in [index.html](file:///c:/Users/xpintus/Documents/GitHub/hubvault/index.html#L118-L122) loads AdSense globally (even inside authenticated SaaS pages) and lacks `data-adsense`, so `SettingsProvider` ([src/lib/settings.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/settings.tsx#L63-L79)) injects a second copy when enabled.
6. **Notification Realtime Refetch Amplification:** `NotificationProvider` triggers a `COUNT(*)` query on every change event in 3 tables; `markHubNotificationsRead` leaves buyer notifications unread in DB.
7. **Unpaginated Admin Queries:** `manage-user` fetches up to 200–500 rows unpaginated (`list-payment-requests`, `list-gift-cards`, `admin-list-payouts`) and reads *all* rows of `withdrawal_requests` in `admin-list-earners`.
8. **Redundant Query in Reports:** [src/pages/Reports.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Reports.tsx#L82) fetches all `hubs` into an unused `_hubs` state on every filter change for Super Admin.
9. **Sync Queue Polling:** `SyncContext` runs `setInterval(refreshQueueCount, 10000)` unconditionally (even when logged out or idle, which also initializes `HubVaultDB_anonymous`).
10. **Service Worker Caching Gap:** `public/service-worker.js` caches `.js`, `.css`, fonts, and images dynamically, but does **not** exclude or cleanly version non-hashed assets vs. immutable hashed bundles, and skips caching `.wasm`/`.gz` OCR files for offline calculator use.
11. **Forced Page Reload on SW Controller Change:** [index.html](file:///c:/Users/xpintus/Documents/GitHub/hubvault/index.html#L230-L236) calls `window.location.reload()` once per session on `controllerchange`, which can interrupt users mid-form entry.

---

## 6. UI/UX & Mobile Responsiveness Issues

1. **Guest Sidebar Broken on Mobile (`GuestAppLayout`):** Fixed `w-64` sidebar lacks `-translate-x-full` when closed on mobile, covering the viewport.
2. **Inconsistent Native Dialogs:** Most of the app uses the custom `confirm()` / `Toast` system, while `DRSPerformanceReport.tsx`, `RouteMaster.tsx`, `public/RouteLoadDistributor.tsx`, and `DailyClosing.tsx` still use raw `alert()`, `confirm()`, `window.confirm()`, and `window.prompt()`.
3. **Header Titles Missing:** `AppLayout.tsx` `TITLES` dictionary omits newer routes (`/dues-book`, `/khatabook/*`, `/operations/*`, `/refer-earn`, `/payouts`, `/settings`, `/trial-users`).
4. **Ads Inside Operational Workspace:** Global AdSense script in `index.html` and `<AdSlot />` on `Dashboard.tsx` degrade focus and polish for paying SaaS users.
5. **Hardcoded Branding Artifacts:**
   - Guest header hardcodes `"Mumbai Central"`.
   - Default payment QR filename is `/ChatGPT_Image_Jul_28,_2026,_11_30_59_PM.png`.
   - Missing `public/og-image-v3.jpg` breaks social sharing previews.
6. **PWA Orientation Lock:** `manifest.webmanifest` sets `"orientation": "portrait"`, restricting landscape tablet use for wide tables/dashboards.
7. **Promotional Mail UX Trap:** `MailCampaigns.tsx` allows editing fields that are ignored in promotional mode.
8. **Seasonal Code in Core Bundle:** `DiwaliCelebration.tsx` (622 lines) is imported in `Dashboard.tsx`; `DiwaliDecorations.tsx` and `DiwaliFireworksCanvas.tsx` remain in `src/components/home/`.
9. **Dual Dues Entry Points Without Clear Distinction:** Both `"Dues Book"` and `"Dues"` + `"Recovery"` appear in the sidebar, confusing operators about which is the source of truth.

---

## 7. Technical Debt & Code Quality

- **Duplicate Helpers:** `safeAmount()` is defined identically in 3 files (`financeCalculations.ts`, `recoveryService.ts`, `riderDuesService.ts`); `escapeHtml` is reimplemented inline in `dailyClosingExport.ts`, `rtoPreAlert.ts`, `api/*.js`, and missing in `khatabookExport.ts`. `formatINRNumber` in `khatabook.ts` overlaps `format.ts`.
- **Dead / Orphaned Code:**
  - 6 unused `React.lazy()` NDR imports in `src/App.tsx` (`NDRFollowUpDue`, `NDRSupervisorReview`, `NDRReattemptQueue`, `NDRDeliveredAfterNDR`, `NDRRTOQueue`, `NDRImportHistory`).
  - Commented-out legacy formatter in `src/lib/rtoPreAlert.ts`.
  - Stray files in repo root: `.codex-temp-address-inspect/inspect.mjs`, `vite.config.ts.timestamp-1793952524814-af03e3b6d7179.mjs`.
  - Debug script inside unit tests: `src/__tests__/debugLiveDelete.test.ts`.
  - Double extensions on ~20 migration files (`*.sql.sql`).
- **Relaxed Static Analysis:** `tsconfig.app.json` has `noUnusedLocals: false` and `noUnusedParameters: false`; `eslint.config.js` disables `@typescript-eslint/no-explicit-any`.
- **Console Noise:** 112 `console.log`/`warn`/`error` calls across `src/`.
- **Brittle Test Strategy:** Many of the 27 tests in `src/__tests__/` use `readFileSync()` string assertions against source files rather than executing real logic or DB behavior.
- **Dependencies Check:** All 14 runtime dependencies in `package.json` are referenced in `src/` (zero completely unused packages), though `xlsx@0.18.5` needs a safer upgrade/alternative strategy and heavy packages should remain strictly lazy-loaded.
- **Duplicated SEO Content:** 8 standalone root `*.html` files mirror React pages under `src/pages/public/*`, creating two places to maintain copy, schema, and pricing.

---

## 8. Recommended Development Roadmap

*(Phased plan designed for incremental, zero-downtime hardening without rebuilding or deleting existing features; subscription logic remains untouched until separately approved.)*

### Phase 2 — Security, RLS & Data Integrity (Immediate Priority)
1. **Forward-only Supabase RLS hardening migration:**
   - Drop legacy permissive policies on `dues`, `recoveries`, `drs_report_history`, `drs_reset_audit_logs`, `contact_messages`, `purchase_requests`, `audit_logs`, and `rider_dues*`.
   - Replace with strict `super_admin` / `user_can_access_hub(hub_id)` policies (and `super_admin`-only for `contact_messages` / `purchase_requests`).
   - Add `SET search_path = public, pg_temp`, `auth.uid()`, hub authorization, and `REVOKE ALL FROM public, anon` on `record_rider_recovery_fifo`, `reverse_rider_recovery`, and remaining `SECURITY DEFINER` functions.
2. **Edge Function `manage-user` security fixes:**
   - Block `hub_admin` from resetting passwords or deleting other `hub_admin` accounts; fix missing `canManageHub(body.hub_id)` check in `update` when `body.role` is omitted.
   - Use `crypto.getRandomValues()` in `generateLicenseCode()`.
   - Make `redeem-gift-card` verify the updated row, and make referral credit/refund operations atomic via RPC.
3. **Email API hardening:**
   - Require `SUPABASE_ANON_KEY` unconditionally in `api/send-payment-email.js`, restrict recipient/rate-limit to prevent open relay abuse, and read UPI/amount from `app_settings` (or verified server config).
   - Fix `khatabookExport.ts` HTML escaping.
4. **Stop CI/tests from mutating production:**
   - Quarantine/remove live DB writes in `debugLiveDelete.test.ts` and remove prod fallback defaults in non-production environments (fail fast if env vars missing in tests/CI).

### Phase 3 — Core Correctness & Dues Unification
5. **Unify Dues & Recovery vs. Dues Book** *(design decision required before coding)*: choose one canonical schema (`dues`/`recoveries` vs. `rider_dues`/`rider_dues_recoveries`), build a single service layer with atomic RPCs, and eliminate split-brain mirroring.
6. **Fix critical functional bugs:**
   - `GuestAppLayout` mobile drawer transform + remove hardcoded `"Mumbai Central"`.
   - `Reports.tsx` & `Collectors.tsx` multi-hub `selectedHubId` scoping.
   - Super Admin `"All Hubs"` behavior for Hub Operations.
   - `notifications.tsx` mark-read and non-admin reset bugs.
   - `AppLayout.tsx` missing `TITLES`.
   - `MailCampaigns.tsx` promotional template mismatch & `send-license-email.js` lifetime copy for monthly plans *(copy only, no subscription logic changes)*.
   - Missing `og-image-v3.jpg` and rename `ChatGPT_Image_...png` QR asset.

### Phase 4 — Offline Sync & Operational Reliability
7. **Harden Dexie offline engine:**
   - Add `parties`/`party_transactions` support or clarify offline scope in `syncQueue.ts`.
   - Strip client-only fields (`client_id`, `created_offline`, nested join objects) before pushing to Supabase.
   - Fix `resolveConflict` `'merge'` guard and prevent creating `HubVaultDB_anonymous`.
   - Replace forced `controllerchange` reload with a non-disruptive "New version ready — Refresh" toast.
8. **Move `localStorage`-only operational data to Supabase** (starting with `ODAShipments`, optionally `RTOBulkUpload` drafts) and namespace `cr_selected_hub` by user ID.

### Phase 5 — Performance, Refactoring & DX
9. **Trim `public/tesseract/`** (keep only needed core variant or load lazily from CDN/subpath with caching) — cuts deployment payload by ~35–46 MB.
10. **Convert remaining static `xlsx` imports to dynamic `import('xlsx')`** and evaluate replacing/upgrading `xlsx@0.18.5`.
11. **Decompose god components** (`Dues.tsx`, `DRSPerformanceReport.tsx`, `Deposits.tsx`, `Dashboard.tsx`, `riderDuesService.ts`) and split `manage-user/index.ts` into domain modules/functions.
12. **Clean up technical debt:** consolidate `safeAmount`/`escapeHtml`, remove 6 dead NDR lazy imports & stray root files, replace raw `alert`/`confirm`/`prompt` with app modals, fix double AdSense loading, remove unused `_hubs` query in `Reports.tsx`, and tighten TypeScript/ESLint rules.
13. **Upgrade test coverage:** replace source-string regex checks with behavioral unit/integration tests against a local/staging Supabase instance.

---

## 9. Prioritized Issue List (Awaiting Approval for Phase 2)

| Priority | ID | Issue | Severity | Area |
|---|---|---|---|---|
| **P0** | SEC-01 | Active `USING (true)` policies on `dues`, `recoveries`, `rider_dues`, `rider_dues_recoveries`, `rider_dues_messages` | **Critical** | Database / RLS |
| **P0** | SEC-02 | `record_rider_recovery_fifo` & `reverse_rider_recovery` `SECURITY DEFINER` with no auth/hub check or `search_path` | **Critical** | Database / RPC |
| **P0** | SEC-03 | `drs_report_history` leftover `update_drs_report_history` `USING (true)` & `drs_reset_audit_logs` open to `anon` | **Critical** | Database / RLS |
| **P0** | SEC-04 | `hub_admin` can reset password / delete other `hub_admin`s in `manage-user`; `update` skips hub check when `role` omitted | **Critical** | Edge Function |
| **P0** | TST-01 | `debugLiveDelete.test.ts` mutates live production Supabase database on `npm test` | **Critical** | Testing / CI |
| **P1** | SEC-05 | `contact_messages` & `purchase_requests` readable/editable/deletable by any authenticated user | **High** | Database / RLS |
| **P1** | SEC-06 | `khatabookExport.ts` unescaped HTML XSS in `document.write()` | **High** | Frontend Security |
| **P1** | SEC-07 | `api/send-payment-email.js` skips auth if `SUPABASE_ANON_KEY` missing & allows open email relay | **High** | Serverless API |
| **P1** | SEC-08 | Race conditions in `redeem-gift-card` and non-atomic `referral_earnings` updates; `Math.random()` license codes | **High** | Edge Function |
| **P1** | BUG-01 | Split-brain ledger between legacy `dues`/`recoveries` and new `rider_dues*` tables | **High** | Architecture / Finance |
| **P1** | BUG-02 | `GuestAppLayout` mobile sidebar permanently covers viewport + hardcoded `"Mumbai Central"` | **High** | Mobile UI |
| **P1** | BUG-03 | `Reports.tsx` ignores `selectedHubId` for multi-hub `hub_admin`; `Collectors.tsx` fallback to `profile.hub_id` | **High** | Multi-Hub Logic |
| **P2** | SEC-09 | Remaining `SECURITY DEFINER` functions missing `SET search_path`; `audit_logs` forged insert policy | **Medium** | Database |
| **P2** | SEC-10 | `xlsx@0.18.5` known CVEs; permissive CORS `*`; unrate-limited public signup endpoints | **Medium** | Dependencies / API |
| **P2** | BUG-04 | Offline sync payload stripping, `syncQueue.ts` missing KhataBook tables, `merge` spread bug, `HubVaultDB_anonymous` | **Medium** | Offline / Dexie |
| **P2** | BUG-05 | Super Admin `"All Hubs"` hides Hub Operations; `notifications.tsx` mark-read/reset bugs | **Medium** | Frontend UX |
| **P2** | BUG-06 | `MailCampaigns.tsx` promo mode ignores editable fields; `send-license-email.js` says "lifetime" for monthly | **Medium** | Email |
| **P2** | PERF-01 | 46.07 MB `public/tesseract/` assets; 8 static `xlsx` imports; double AdSense script loading | **Medium** | Performance |
| **P2** | UX-01 | Raw `alert`/`confirm`/`prompt`; missing `AppLayout` `TITLES`; `og-image-v3.jpg` missing; forced SW reload | **Medium** | UI / PWA |
| **P3** | DEBT-01 | God components (1,000–1,830 lines), duplicate `safeAmount`/`escapeHtml`, 6 dead NDR imports, stray root files, `.sql.sql` filenames | **Low** | Tech Debt |
| **P3** | DEBT-02 | `ODAShipments` & RTO draft in `localStorage` only; `RouteLoadDistributor` hidden tabs; seasonal Diwali files; hardcoded QR filename | **Low** | Tech Debt / UX |

---

**Ready for your approval.** Please confirm which items (or if all of **Phase 2: P0/P1 Security & CI Safety**) you would like me to proceed with next. No application code, database records, or deployments have been modified.


---

## 10. Phase 2 Completed — 100% Free Platform Transition

**Date:** 2026-12-29  
**Objective:** Remove all subscription plans, license paywalls, trial expiration restrictions, upgrade/purchase CTAs, and subscription-payment dashboards while preserving authentication, user accounts, RBAC, business data, and all operational payment workflows (cash/online collections, CMS deposits, dues, recoveries, KhataBook, Rider Dues Book).  
**Deployment Status:** **NOT deployed** (awaiting approval). Database migration file created locally and **NOT applied** to production.

### 10.1 Frontend & Routing Changes
- **[src/lib/subscription.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/subscription.ts):** Converted into a no-lock compatibility helper always returning `'lifetime'` / `'Free Forever'` / `daysRemaining: null` / `isNearExpiry: false`.
- **[src/lib/auth.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/auth.tsx):** Removed monthly subscription expiry and 30-day free-access login blocks; `checkLicenseExpired()` always returns `false`; removed subscription-only columns from the profile `select()` query. Authentication (`signIn`, `signUp`, `signOut`, password reset) and role/approval checks preserved.
- **[src/components/AppLayout.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/AppLayout.tsx):** Removed `LicenseActivationModal`, expiry countdowns, renewal warning banners, expired logout redirect, and pending-UPI payment toast notifications. Added missing header `TITLES` entries (`/dues-book`, `/operations`, `/khatabook`, `/trial-users`, `/settings`).
- **[src/components/Sidebar.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/Sidebar.tsx):** Removed `/activation-status`, `/licenses`, `/purchases`, `/refer-earn`, and `/payouts` navigation items and payment/payout badges.
- **[src/App.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/App.tsx):** Removed expired-license redirect from `ProtectedRoutes`; redirected legacy subscription/checkout URLs (`/buy-now`, `/buy-hubvault` → `/trial-signup`; `/payment`, `/activate-license`, `/activation-status`, `/licenses`, `/purchases`, `/refer-earn`, `/payouts` → `/dashboard`).
- **[src/pages/Hubs.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Hubs.tsx):** Removed `RequestLicenseModal`, hub credit counter, and hub-add payment checks. Authorized Hub Admins (`can_create_hub`) and Super Admins can create unlimited hubs freely.
- **[src/pages/Users.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Users.tsx):** Removed License column, License modal, key regeneration handlers, and license popup on user creation. Preserved full user CRUD, role assignment, hub assignment, and password reset.
- **[src/pages/Settings.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Settings.tsx) & [src/lib/settings.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/settings.tsx):** Removed UPI payment details, license pricing, hub-add pricing, grace period settings, and QR live preview. Retained Google AdSense configuration and Offline Data clear controls.
- **[src/lib/notifications.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/lib/notifications.tsx):** Removed `license_payment_requests` and `withdrawal_requests` realtime listeners/counts (kept workspace `hub_created` and `buyer_registered` notifications; also fixed `markHubNotificationsRead()` and non-admin reset bugs).
- **[src/pages/GuestDashboard.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/GuestDashboard.tsx):** Removed recurring 3-second ₹999 Buy Now popup, `PurchaseFormModal`, and paid license copy; replaced with free KhataBook CTA while preserving role-based separation.

### 10.2 Backend, Email APIs & Forward-Only Migration
- **[supabase/functions/manage-user/index.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/functions/manage-user/index.ts):**
  - Removed ~1,400 lines of license, gift card, subscription renewal/conversion, referral, and payout logic and unused helpers (`generateLicenseCode`, `logSubscriptionHistory`, `createLicenseForUser`, `creditReferralCommission`).
  - Retired all paid/subscription `?action=` endpoints with HTTP `410 Gone`.
  - Updated `create-hub` to allow free hub creation without credit checks (role check preserved).
  - Updated `create-buyer` to grant immediate active free access without license keys or referral processing.
  - Updated `create` to mark new profiles active with no expiry.
  - Updated `check-license` to always return active/free with `null` expiry.
  - Preserved all user/account management actions (`create`, `update`, `reset-password`, `delete`, `create-trial`, `create-trial-public`, `approve-trial`).
- **[api/send-license-email.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/api/send-license-email.js) & [api/send-payment-email.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/api/send-payment-email.js):** Retired with HTTP `410 Gone`. (`api/send-campaign-email.js` retained.)
- **[supabase/migrations/20261229120000_free_platform_no_subscription_locks.sql](file:///c:/Users/xpintus/Documents/GitHub/hubvault/supabase/migrations/20261229120000_free_platform_no_subscription_locks.sql):** Created non-destructive forward-only migration (NOT applied) to unlock any existing `hub_admin` profiles marked pending/expired/none and turn `process_expired_subscriptions()` into a safe no-op returning `0`. No tables or business records are deleted.

### 10.3 Public Navigation, Landing Pages & Legal Updates
- Updated [PublicLayout.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/PublicLayout.tsx), [Home.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/Home.tsx), [TrialSignup.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/TrialSignup.tsx), [FAQ.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/FAQ.tsx), [About.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/About.tsx), [OrganizationPage.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/OrganizationPage.tsx), [CollectionReconciliationSoftware.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/CollectionReconciliationSoftware.tsx), [CodReconciliationSoftware.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/CodReconciliationSoftware.tsx), [DailyClosingSoftware.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/DailyClosingSoftware.tsx), [LogisticsCashCollectionSoftware.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/LogisticsCashCollectionSoftware.tsx), [CodReconciliationCalculator.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/CodReconciliationCalculator.tsx), [Privacy.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/Privacy.tsx), [Terms.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/Terms.tsx), [MailCampaigns.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/MailCampaigns.tsx), [SEO.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/SEO.tsx), [buy-hubvault.html](file:///c:/Users/xpintus/Documents/GitHub/hubvault/buy-hubvault.html), and [public/pay.html](file:///c:/Users/xpintus/Documents/GitHub/hubvault/public/pay.html) to remove pricing/purchase/subscription messaging and reflect **100% Free Forever**.

### 10.4 Obsolete Files Removed
Removed 11 unreferenced subscription/license/purchase/referral UI files after confirming zero imports remain:
- `src/pages/ActivateLicense.tsx`
- `src/pages/Licenses.tsx`
- `src/pages/PaymentPage.tsx`
- `src/pages/Payouts.tsx`
- `src/pages/Purchases.tsx`
- `src/pages/ReferEarn.tsx`
- `src/pages/public/BuyNow.tsx`
- `src/pages/public/BuyHubVault.tsx`
- `src/components/LicenseActivationModal.tsx`
- `src/components/RequestLicenseModal.tsx`
- `src/components/PurchaseFormModal.tsx`

### 10.5 Operational Payment Modules Verified Intact
All operational collection/reconciliation/payment-tracking files remain intact and unmodified:
- `src/pages/Dashboard.tsx`, `src/pages/Deposits.tsx`, `src/pages/DailyClosing.tsx`, `src/pages/Dues.tsx`, `src/pages/DuesBook.tsx`, `src/pages/Recovery.tsx`, `src/pages/khatabook/Ledger.tsx`
- `src/lib/recoveryService.ts`, `src/lib/riderDuesService.ts`, `src/lib/khatabook.ts`, `src/lib/dailyClosing.ts`

### 10.6 Tests Updated & Verification Results
- **Updated:** [src/__tests__/subscriptionSystem.test.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/__tests__/subscriptionSystem.test.ts) (verifies zero expiry, removed gates, retired 410 endpoints, preserved auth) and [src/__tests__/buyerHubCreation.test.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/__tests__/buyerHubCreation.test.ts) (updated to reference `TrialSignup.tsx`).
- **Static Verification Passed:**
  - Zero broken imports to any of the 11 removed files.
  - Zero remaining `₹999`, `₹99`, `₹499`, `Buy Now`, `Buy Lifetime`, `Start Free Trial`, `Start 14-Day`, `30-day free access`, `decrement_hub_credit`, or `hub_add_credits` references in active `src/` / `api/` / Edge Function code (only explicit route redirects in `App.tsx`, `410` retired action cases in `manage-user/index.ts`, and optional legacy TS type property `hub_add_credits?: number`).
  - Verified all operational payment modules remain present.
- **Dynamic Test / Build Execution (Environment Limitation):**
  - `node`, `npm`, and `git` are not installed on this shell's default `PATH`, so `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` must be executed on your local machine (or CI) before deployment.
- **Outstanding Security Items from Phase 1 (Still Recommended Next):**
  - P0 RLS hardening migration (`dues`, `recoveries`, `rider_dues*`, `drs_report_history`, `drs_reset_audit_logs`, `contact_messages`, `purchase_requests`), `SECURITY DEFINER` RPC hardening, `manage-user` `hub_admin` escalation fix (`reset-password`/`delete`/`update`), `khatabookExport.ts` XSS escape, and removing live prod writes from `src/__tests__/debugLiveDelete.test.ts`.


---

## 11. UI/UX Redesign Completed — Single Theme (White + Navy Blue)

**Date:** 2026-12-29  
**Design System:** Stripe / Linear inspired clean enterprise SaaS — single **White + Navy Blue** theme (dark mode completely removed).  
**Deployment Status:** **NOT deployed** (awaiting approval).

### 11.1 Dark Theme Completely Removed
- Deleted `src/lib/theme.tsx` and `src/components/ui/ThemeToggle.tsx`.
- Removed `darkMode: 'class'` from [tailwind.config.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/tailwind.config.js).
- Removed `.dark` CSS block, dark variables, and dark overrides from [src/index.css](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/index.css).
- Removed `ThemeProvider` / `ThemeToggle` / `useTheme` from `App.tsx`, `AppLayout.tsx`, `PublicLayout.tsx`, `Login.tsx`, `ForgotPassword.tsx`, `Reports.tsx`, and `CashCalculator.tsx`.
- Stripped `hubvault_theme` inline scripts and dark theme colors from all 9 root `*.html` files and [public/manifest.webmanifest](file:///c:/Users/xpintus/Documents/GitHub/hubvault/public/manifest.webmanifest).
- Stripped all Tailwind `dark:*` utility classes across **160 source files** in `src/`.
- Recolored **21 files** containing dark/purple hero gradients (`bg-slate-950`, `via-indigo-950`, `to-violet-900`, etc.) to solid Primary Navy (`#101D36`).
- Removed unused seasonal dark/festive files: `DiwaliCelebration.tsx`, `DiwaliDecorations.tsx`, `DiwaliFireworksCanvas.tsx`.

### 11.2 Design System Tokens Implemented
Configured in [src/index.css](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/index.css) and [tailwind.config.js](file:///c:/Users/xpintus/Documents/GitHub/hubvault/tailwind.config.js):
- Primary Navy: `#101D36` | Secondary Navy: `#172B4D` | Accent Blue: `#315B9A`
- Background: `#FFFFFF` | Secondary Background: `#F5F7FA` | Border: `#E5EAF1`
- Primary Text: `#172033` | Secondary Text: `#64748B`
- Success: `#16A36A` | Danger: `#DC4545` | Warning: `#E9A23B`
- Updated UI primitives (`Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `EmptyState`, `Modal`, `KPICard`) with crisp `#E5EAF1` borders, flat minimal shadows, Navy primary buttons, and zero glassmorphism/excessive gradients.

### 11.3 Redesigned Surfaces
- **[PublicLayout.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/PublicLayout.tsx):** Clean white header (`Product`, `Features`, `Solutions`, `About`, `Contact`, `Login`, `Get Started`) and structured enterprise footer.
- **[Home.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/public/Home.tsx):** Complete 15-section enterprise homepage featuring the exact requested hero headline/copy/CTAs, structural dashboard overview preview (zero fake logos, testimonials, or fabricated stats), logistics ops grid, collection management, COD reconciliation, cash & online tracking, rider dues & recovery, multi-hub management, reports & analytics, why HubVault, how it works, security, FAQ accordion, and final CTA.
- **[Sidebar.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/Sidebar.tsx):** Collapsible deep Navy (`#101D36`) sidebar grouped into `Main`, `Operations`, and `Admin` sections with crisp active highlights.
- **[AppLayout.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/components/AppLayout.tsx):** Clean white top header with breadcrumbs, page title, date, offline sync status, notifications indicator, hub selector, and user profile menu.
- **[App.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/App.tsx) (`GuestAppLayout`) & [GuestDashboard.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/GuestDashboard.tsx):** Fixed the mobile sidebar drawer bug (`-translate-x-full lg:translate-x-0`), removed hardcoded `"Mumbai Central"`, and redesigned in White + Navy Blue.
- **[Login.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Login.tsx) & [ForgotPassword.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/ForgotPassword.tsx):** Clean split Navy brand panel + crisp white auth card.
- **[Dashboard.tsx](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/pages/Dashboard.tsx):** Added the 8-card enterprise operational summary strip wired to live data (`Total FEs`, `Waybills Assigned`, `Delivered Shipments`, `Delivery Percentage`, `FAD Percentage`, `Cash Collected`, `Online Collection`, `Outstanding Dues`) — displays `—` honestly when no DRS snapshot exists.

### 11.4 Verification Status
- **Static verification passed:** Zero `dark:` Tailwind classes remaining in `src/`; zero `ThemeToggle`/`useTheme`/`ThemeProvider`/`hubvault_theme`/`prefers-color-scheme`/`darkMode` references in active app, HTML, Tailwind config, or manifest (only `qrcode`'s own `color.dark` library option in `CashCalculatorTools.tsx`); zero broken imports to removed theme/seasonal files.
- **Test file updated:** [src/__tests__/cashCalculator.test.ts](file:///c:/Users/xpintus/Documents/GitHub/hubvault/src/__tests__/cashCalculator.test.ts) updated to assert removal of `ThemeToggle` and `dark:` classes.
- **Dynamic build/test reminder:** `node`/`npm`/`git` are not on this shell's default `PATH`; run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` locally or in CI before deployment.
