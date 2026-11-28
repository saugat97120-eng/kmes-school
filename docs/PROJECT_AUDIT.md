# KMES Project Audit Report

**Project:** Kaseni Model Secondary English School (KMES), Belbari-3, Morang, Nepal  
**Audit Date:** November 2026  
**Audited By:** Senior Product Designer & Principal Systems Engineer  
**Stage:** Stage 1 — Repository Audit & Architecture Assessment

---

## 1. Executive Summary

Kaseni Model Secondary English School (KMES) maintains a full-stack web application designed to serve as both the public face of the institution and the operational administration platform for school staff.

The application architecture is modern and well-structured, built on **React 19**, **Vite 8**, **Tailwind CSS v4**, **Node.js/Express 5**, and **MongoDB with Mongoose 9**. Over 154 unit, integration, and security tests verify core backend functionalities.

However, an audit of the user interface, design systems, and frontend components reveals critical opportunities for improvement:
1. **Design System Fragmentation:** Visual styling is applied ad-hoc across components rather than derived strictly from a centralized token system. Several Google fonts referenced in stylesheets are missing from `index.html`.
2. **Homepage Layout Fatigue:** The homepage renders 16 sequential sections stacked vertically, resulting in a repetitive card-based visual pattern without varied rhythm or hierarchy.
3. **Admin Dashboard Usability:** Admin forms (e.g. `PageContentManager`, `SiteSettingsManager`) present lengthy unstructured field lists without tabbed grouping or section navigation.
4. **Resilience & Fallback Architecture:** Recent enhancements (Clerk component guards, `ErrorBoundary`, and WhatsApp integrations) resolved critical white-screen vulnerabilities, but systematic error boundaries and loading skeletons must be unified across the frontend.

---

## 2. Technology Stack Audit

| Layer | Technologies & Libraries | Current Status | Assessment |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React 19.2.4, Vite 8.3.8 | Up to date | Excellent performance, fast HMR (<1s builds), modern React hooks. |
| **Routing** | React Router 7.3.0 | Up to date | Clean route code-splitting with `React.lazy()` for secondary public routes. |
| **Styling** | Tailwind CSS v4.0.0-beta.8 (`@tailwindcss/vite`) | Cutting edge | Uses new `@theme` block in `index.css`. CSS custom property tokens need consolidation. |
| **Icons** | Lucide React 1.16.0 | Active | High-quality vector icons; isolated into dedicated `vendor-lucide` bundle chunk. |
| **Authentication** | Clerk React 5.23.0 / Clerk Express 2.1.78 + Local JWT | Hybrid | Local JWT is backend-authoritative. Clerk is optional/hybrid. Guarded against missing provider keys. |
| **Backend Runtime** | Node.js >=20.19.0, Express 5.2.1 | Up to date | Express 5 offers native async error handling; middleware chain is robust. |
| **Database** | MongoDB Atlas, Mongoose 9.9.3 | Stable | Strong schema validation, compound indexes on status/dates, `.lean()` on reads. |
| **Storage** | Cloudflare R2 (`@aws-sdk/client-s3`) & Cloudinary | Hybrid | Zero-egress Cloudflare R2 is configured; Cloudinary serves as fallback. |
| **Integrations** | WhatsApp Click-to-Chat & Cloud API adapter, Facebook Graph API v21.0, Resend/SMTP | Active | Centralized WhatsApp number normalization, Facebook status verification, email abstraction. |
| **Hosting & CI** | Render (API), Vercel (SPA), GitHub Actions | Active | Keep-alive workflow (`keep-alive.yml`) prevents Render sleep every 10 min. |

---

## 3. Working vs. Broken Functionality

### 3.1 Working Functionality (100% Verified)
* **Backend API & Data Persistence:** All 35+ REST endpoints across Notices, Events, Gallery, Achievements, Facilities, Activities, Contact, Leadership, and Page Content respond with consistent JSON structures (`{ success: true, data: ... }`).
* **WhatsApp Business Integration:**
  * Public submissions to `POST /api/inquiries` validate required fields, enforce 10-digit Nepal mobile regex, generate unique ticket IDs (`INQ-YYYY-XXXX`), and format official `wa.me/` URLs.
  * Handoff audit logging via `POST /api/inquiries/:id/handoff`.
  * Staff inquiry dashboard (`/admin/inquiries`) with status updating, note history, and 1-click WhatsApp direct chat.
* **Security & Access Control:**
  * Strict RBAC permissions (`MESSAGES_VIEW`, `CONTENT_REVIEW`, `SETTINGS_EDIT`, etc.).
  * Account lockout: 5 consecutive failed login attempts trigger HTTP 423 Locked for 15 minutes.
  * Public registration gate: First-admin bootstrap gate strictly blocks unauthorized user creation.
  * Rate limiting: 300 req / 15 min globally, 20 req / 15 min on auth, 10 req / 15 min on inquiries.
  * Safe inputs: `sanitizeInput` middleware and Helmet headers (HSTS, CSP, X-Frame-Options).
* **Test Suite:** 154 passing tests across `tests/whatsapp.unit.mjs`, `phase-18c.unit.mjs`, `phase-18c.integration.mjs`, `phase-21.regression.mjs`, and `security-lockout-audit.test.mjs`.

### 3.2 Issues & Technical Debt Identified
* **Typography Assets:** `index.css` references `--font-serif: "Merriweather", "Georgia", serif`, but `Merriweather` is not linked in `index.html`. Devanagari font support for Nepali terms (`सत्र: २०८१/२०८२`, `भर्ना स्थिति`) lacks an explicit web font like `Noto Sans Devanagari`.
* **Clerk / Hybrid Auth Edge Cases:** Fixed in commit `841d29e` by guarding Clerk components with `HAS_CLERK`. Needs ongoing monitoring during deployment pipeline builds.
* **Domain Delegation:** `kmes.edu.np` is currently pending Mercantile DNS delegation; primary live traffic runs through Vercel and Render edge hosts.
* **Component Duplication:** Card components (`NoticeCard`, `EventCard`, `AchievementCard`, `FacilityCard`) share nearly identical styling and shadow rules with slight ad-hoc padding discrepancies.
* **Admin Form UX:** `SiteSettingsManager` renders 23 unstructured fields in a single column without category tabs, making it cumbersome for school administrators to navigate.

---

## 4. Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Render Free-Tier Spin Down** | Initial API requests may encounter 30-50s cold start latency. | Medium | Active GitHub Actions keep-alive workflow pings `/api/health` every 10 minutes. |
| **Uncompressed Image Uploads** | Large smartphone photos uploaded by staff could slow page loading. | Medium | Add client-side canvas downsampling / max-width cap before upload to R2/Cloudinary. |
| **Mobile Table Overflow in Admin** | Wide tables on small screens can cause horizontal layout breakages. | Medium | Implement responsive card summaries for mobile viewports while preserving desktop tables. |
| **Admin Route Unauthorized Access** | Sensitive routes accessed by unprivileged staff. | Low | Multi-layered defense: client-side `ProtectedRoute` + `PermissionRoute` + authoritative backend middleware. |

---

## 5. Strategic Recommendations

1. **Implement Unified Design System (Stage 2):**
   * Refine color tokens into an intentional palette: KMES Navy (`#071426`), Deep Slate (`#12243D`), School Gold (`#C9A227`), and Crisp Neutrals.
   * Standardize typographic scale using `Outfit` for display headings and `Plus Jakarta Sans` for body copy, with `Noto Sans Devanagari` for Nepali typography.
   * Replace ad-hoc margins with a strict 4px-based spacing rhythm.

2. **Transform Public Website Experience (Stage 3):**
   * Reorganize the homepage into an editorial narrative: Hero -> Identity & Quick Pillars -> Curated Academic Streams -> Facilities Split-Deck -> Principal's Perspective -> Real-Time Notice/Event Hub -> Conversion Admission CTA.
   * Eliminate generic "three-card template" fatigue by introducing asymmetrical grids, large photography compositions, and rich typography.

3. **Modernize Admin Panel Architecture (Stage 4):**
   * Redesign `AdminLayout` with a sleek, high-density CMS aesthetic inspired by Linear and Notion.
   * Organize `SiteSettingsManager` and `PageContentManager` into structured category tabs (General Identity, Academics, Contact, Social, SEO).
   * Elevate `InquiryManager` and `AdminMessages` into modern operational communication hubs.
