# KMES Production Implementation Roadmap & Rollout Strategy

**Project:** Kaseni Model Secondary English School (KMES), Belbari-3, Morang, Nepal  
**Execution Strategy:** Multi-Stage Controlled Implementation with Zero-Breakage Guarantees  
**Status:** Stage 1 Complete (Audit & Architecture Blueprint). Pending user review to authorize Stage 2.

---

## 1. Guiding Principles & Zero-Breakage Rules

1. **Preserve All Backend Contracts:** No modifying REST schemas or endpoint signatures without updating all frontend consumers and unit/integration test suites simultaneously.
2. **Preserve Existing Routes:** Every public URL (`/`, `/about`, `/academics`, `/facilities`, `/activities`, `/notices`, `/events`, `/gallery`, `/achievements`, `/admissions`, `/contact`) and admin URL must remain functional.
3. **Preserve Integrations:** Zero disruption to WhatsApp Click-to-Chat, Facebook sync, Clerk/JWT authentication, Cloudflare R2 storage, or automated keep-alive workflows.
4. **Inspect Rendered Interfaces:** No component is considered finished until visually inspected in desktop and mobile viewports.
5. **Continuous Verification:** Every milestone must pass `npm run build`, `npx oxlint`, and the 154-test backend test suite before committing.

---

## 2. Phased Rollout Schedule

### STAGE 1: Repository Audit & Architectural Blueprint (CURRENT)
* **Milestone 1.1:** Comprehensive technical, UI/UX, and accessibility audit of the existing codebase.
* **Milestone 1.2:** Deliver core blueprint artifacts:
  * `docs/PROJECT_AUDIT.md`
  * `docs/EXISTING_FEATURES.md`
  * `docs/UI_UX_AUDIT.md`
  * `docs/DESIGN_SYSTEM.md`
  * `docs/PUBLIC_WEBSITE_WIREFRAME.md`
  * `docs/ADMIN_PANEL_WIREFRAME.md`
  * `docs/IMPLEMENTATION_ROADMAP.md`
* **Gate 1:** Submit Stage 1 audit to the user for formal review and approval before beginning Stage 2.

---

### STAGE 2: Design System & Core Primitives
* **Target Files:**
  * `frontend/index.html` (Google font imports: Outfit, Plus Jakarta Sans, Merriweather, Noto Sans Devanagari).
  * `frontend/src/index.css` (Consolidated `@theme` tokens, 4px spacing variables, elevation tokens).
  * `frontend/src/components/common/` (`Button.jsx`, `Container.jsx`, `PageHeader.jsx`, `SectionHeading.jsx`, `EmptyState.jsx`, `CardSkeleton.jsx`).
* **Deliverables:**
  * Verified typography loading across desktop and mobile.
  * Standardized button variants (Primary Gold, Solid Navy, Ghost, Destructive, WhatsApp).
  * Accessible input and select primitives with standard focus indicators.
* **Verification Gate:** `npm run build` + `npx oxlint` + verify tokens in rendered test DOM.

---

### STAGE 3: Public Website Transformation
* **Milestone 3.1: Global Header & Navigation:**
  * Refactor `TopBar.jsx` for clean typography and clear Staff Portal access.
  * Redesign `Navbar.jsx` with accessible dropdowns, active state indicators, and mobile drawer.
  * Refactor `Footer.jsx` with institutional contrast and organized columns.
* **Milestone 3.2: Editorial Homepage Redesign:**
  * Restructure `Home.jsx` from 16-card vertical stack into an editorial storytelling flow.
  * Update `HeroSection.jsx` to feature high-contrast photography and clear pillars.
  * Unify `NoticeBoard.jsx` and `EventsSection.jsx` into a cohesive live campus hub.
  * Enhance `LeadershipSection.jsx` with authentic Principal portrait and statement.
* **Milestone 3.3: Academic, Facilities & School Life Pages:**
  * Redesign `/about` (Heritage timeline and leadership messages).
  * Redesign `/academics` (Pre-Primary, Basic 1–8, Secondary 9–10 SEE curriculum tracks).
  * Redesign `/facilities` (Split photo-showcase of labs, library, grounds).
  * Redesign `/activities` and `/achievements` (Verified trophies and extracurricular clubs).
* **Milestone 3.4: Conversion & Communication Pages:**
  * Redesign `/notices` and `/events` (Searchable feeds with attachment badges and clean detail routes).
  * Redesign `/gallery` (Filterable masonry layout with accessible lightbox).
  * Polish `/admissions` (Dual-column enrollment with digital inquiry form and printable slip).
  * Polish `/contact` (Interactive map, WhatsApp desk card, and validated message form).
* **Verification Gate:** Verify all 12 public routes render without console warnings or layout shifts.

---

### STAGE 4: Admin Panel Engineering & Modern CMS UX
* **Milestone 4.1: Shell & Navigation Architecture:**
  * Modernize `AdminLayout.jsx` with collapsible sidebar (248px / 72px) and breadcrumb header.
  * Add quick action palette and live connection indicators.
* **Milestone 4.2: Overview Dashboard:**
  * Re-engineer `AdminDashboard.jsx` using live data from `/api/dashboard/stats`.
  * Display high-density metric cards, recent audit timeline, and quick-action shortcuts.
* **Milestone 4.3: Content Resource Management:**
  * Upgrade `ResourceManager.jsx` to support multi-select bulk actions, instant search debounce, and clean slide-over editing drawers (720px width).
* **Milestone 4.4: Tabbed Configuration Managers:**
  * Restructure `SiteSettingsManager.jsx` into 4 clean tabs (Identity, Academics, Contact & Social, Hero).
  * Restructure `PageContentManager.jsx` into a tabbed page-by-page editor.
* **Milestone 4.5: Communications & System Tools:**
  * Enhance `InquiryManager.jsx` and `AdminMessages.jsx` with split-pane inbox styling.
  * Verify `MediaLibrary.jsx` grid/list views with Cloudflare R2 upload progress.
  * Verify `UsersManager.jsx`, `ActivityLogs.jsx`, `Trash.jsx`, and `FacebookIntegration.jsx`.
* **Verification Gate:** Test full admin CRUD cycle (Create, Edit, Publish, Trash, Restore) across all resources.

---

### STAGE 5: Responsive & Accessibility Polishing
* **Viewport Testing:** Audit and verify layouts at 320px, 375px, 430px, 768px, 1024px, 1280px, and 1440px.
* **Touch Targets:** Ensure all buttons, pagination controls, and table actions have minimum 44px tap targets.
* **Accessibility (WCAG 2.2 AA):**
  * Verify all text contrast ratios meet or exceed 4.5:1.
  * Validate keyboard navigation across all dialogs, dropdowns, and drawers.
  * Ensure all icon-only buttons possess explicit `aria-label` attributes.
  * Implement reduced-motion media query wrappers.

---

### STAGE 6: Backend & Integration Verification
* Run full 154-test backend test suite (`npm test`).
* Verify rate limiting behavior on `/api/inquiries` and `/api/auth`.
* Test live database synchronization with MongoDB Atlas.
* Test Cloudflare R2 media upload and zero-egress public delivery.
* Test WhatsApp Click-to-Chat URL encoding and handoff timestamp recording.

---

### STAGE 7: Production Quality Assurance & Deployment
* Frontend production build: `npm run build` (<1s build, 0 warnings).
* Frontend code quality: `npx oxlint` (0 errors, 0 warnings across all files).
* Backend security check: `npm run test:security` (Pass).
* Sync and verify Vercel and Render production deployments.

---

## 3. Milestone Completion Criteria

| Milestone | Acceptance Condition |
| :--- | :--- |
| **Stage 1 (Audit)** | All 7 architectural blueprint documents committed to `docs/` and reviewed. |
| **Stage 2 (Design System)** | Fonts loaded in HTML, `@theme` tokens active, core UI primitives tested. |
| **Stage 3 (Public Website)** | All 12 public pages visually inspected, responsive, and connected to live APIs. |
| **Stage 4 (Admin Panel)** | Admin dashboard, tabbed settings, and resource drawers functional for staff. |
| **Stage 5 (A11y & Mobile)** | 0 horizontal overflow issues, WCAG AA contrast, keyboard accessible. |
| **Stage 6 (Backend & API)** | 100% test pass rate across all 154 test assertions. |
| **Stage 7 (Production)** | Clean Vercel and Render deployment with verified keep-alive ping. |
