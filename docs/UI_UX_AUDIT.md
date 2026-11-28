# KMES Comprehensive UI/UX Audit

**Project:** Kaseni Model Secondary English School (KMES)  
**Evaluation Scope:** Public-Facing Website & Staff Administration Dashboard  
**Standards:** WCAG 2.2 AA Accessibility, Modern Educational Web Standards, Editorial Information Architecture

---

## 1. Visual & Interaction Design Overview

The current KMES website features strong foundational brand elements (Navy `#071426` and Gold `#C9A227`), but suffers from several common website design pitfalls:
* **Template Card Fatigue:** Information across five distinct content domains (Notices, Events, Facilities, Activities, Achievements) is presented using repetitive three-card grids with nearly identical border-radius and shadow values.
* **Homepage Pacing & Overload:** The homepage stacks 16 individual sections vertically, requiring extensive scrolling without meaningful variation in layout density or visual resting points.
* **Typographic Hierarchy Gaps:** While headings use bold weights, font sizing jumps abruptly between display sizes and body copy. Serif fonts referenced in CSS are missing from HTML font imports.
* **Admin Operational Density:** The admin dashboard feels disconnected from modern CMS workflows (such as Linear or Notion), presenting sparse layouts in some views and overwhelming, non-tabbed 20+ field forms in others.

---

## 2. Public Website UI/UX Audit

### 2.1 Header, Navigation & Global Elements
* **Issue 1 (TopBar Clutter):** Contact phone, email, session info, and social links compete for attention. The session info (`सत्र: २०८१/२०८२`) lacks a dedicated Nepali font fallback and can render inconsistently on older devices.
* **Issue 2 (Navbar Hierarchy):** Nav links are all capitalized with small font sizes (`text-xs font-bold uppercase tracking-wider`). The multi-level dropdowns lack smooth enter/exit transitions and have small touch targets on mobile viewports.
* **Issue 3 (CTA Clashes):** Both the "iStudent" button and the "Apply for Admission" button fight for visual priority in the header.
* **Issue 4 (Footer Density):** The footer contains four columns of small text with low contrast ratios against the dark navy background (`text-slate-300` on `#071426` meets minimum contrast, but links lack clear hover underline indicators).

### 2.2 Homepage Structure & Section Flow
* **Current Order:** Hero -> ClassDeckHub -> QuickFacts -> NoticeBoard -> AcademicSection -> AboutSection -> LeadershipSection -> EventsSection -> MissionVisionSection -> ValuesSection -> FacilitiesSection -> ActivitiesSection -> GallerySection -> AchievementsSection -> AdmissionSection -> ContactSection.
* **Critique:**
  1. *Redundancy:* `ClassDeckHub` duplicates links found immediately below in `NoticeBoard`, `AcademicSection`, and `EventsSection`.
  2. *Narrative Disruption:* Having `MissionVisionSection` and `ValuesSection` placed after `EventsSection` breaks the logical story of the school. Institutional identity belongs near the top alongside the About & Leadership sections.
  3. *Repetitive Visual Blocks:* Notice cards, event cards, achievement cards, and facility cards all use standard rectangular white boxes with slight rounded corners and subtle shadows.
  4. *Lack of Real Photography Focus:* Hero sections and facility cards frequently rely on placeholder Unsplash imagery rather than showcasing the authentic Belbari campus and students.

### 2.3 Individual Public Pages
* **About Us (`/about`):** Contains extensive blocks of text wrapped in multiple separate cards. Needs an editorial magazine-style two-column layout combining historical timeline milestones, campus imagery, and leadership statements.
* **Academics (`/academics`):** Lists curriculum details as bullet points. Needs structured educational streams (Pre-Primary, Basic Education Grades 1–8, Secondary SEE Grades 9–10) with clear subject outlines and teaching methodologies.
* **Admissions (`/admissions`):** Strong online inquiry workflow, but the voucher slip print design needs cleaner margins and high-contrast typography for physical printing.
* **Notices & Events (`/notices`, `/events`):** Date badges vary in layout; notices lack quick document download indicators for attachments.
* **Gallery (`/gallery`):** Simple uniform tile grid. Would benefit from dynamic masonry or an asymmetrical editorial photo wall to give emotional weight to campus life.
* **Contact (`/contact`):** Google Map iframe has an arbitrary aspect ratio that pushes the inquiry form below the fold on tablet screens.

---

## 3. Admin Panel UI/UX Audit

### 3.1 Global Shell & Navigation
* **Issue 1 (Sidebar Real Estate):** The sidebar uses a static 248px width that cannot be collapsed to icon-only mode on desktop, reducing usable screen width for large data tables.
* **Issue 2 (Header Hierarchy):** The top header in `AdminLayout` lacks breadcrumbs (`Dashboard > Content > Notices > Edit`), leaving administrators disoriented when deep inside a sub-view.
* **Issue 3 (Status Clarity):** Status badges (Draft, Submitted, Approved, Published, Archived) use inconsistent color intensities across different resource tables.

### 3.2 Dashboard (`AdminDashboard.jsx`)
* **Weaknesses:**
  * Quick action buttons are plain text pills that lack descriptive subtitles.
  * Recent activity list only shows the last few items without rich user avatars or filtering by action type.
  * No visual graph or trend line showing monthly inquiry submissions or notice views.

### 3.3 Resource Management (`ResourceManager.jsx`)
* **Weaknesses:**
  * The create/edit form opens as a basic modal overlay that feels cramped for resources with multiple attachments and long descriptions.
  * Search and status filters cause re-renders without visual debounce feedback.
  * Bulk selection lacks quick multi-item actions (e.g. "Move 5 items to Trash").

### 3.4 Site Settings & Page Content Managers
* **Major Usability Issue:** `SiteSettingsManager.jsx` presents 23 fields in a continuous vertical scroll. School administrators must scroll through Principal bio, Director bio, and social links just to change a phone number.
* **Solution Required:** Multi-tab layout (General Identity | Academic Session | Contacts & Social | Homepage Hero | SEO).

---

## 4. Accessibility & Responsive Deficiencies

| Dimension | Identified Issue | Impact | Required Remediation |
| :--- | :--- | :--- | :--- |
| **Color Contrast** | Some secondary labels use `text-gray-400` on white backgrounds (contrast ~2.8:1). | Fails WCAG AA (requires 4.5:1 for normal text). | Replace with `text-slate-600` or `text-gray-500` for 5.2:1+ ratio. |
| **Touch Targets** | Mobile pagination arrows and table action buttons are 28px by 28px. | Fails mobile target size (requires minimum 44px by 44px). | Expand tap targets with padding (`p-2.5` / `min-h-[44px]`). |
| **Focus Indicators** | Custom buttons have `focus:outline-none` without visible replacement focus rings. | Keyboard-only users lose focus position. | Add high-contrast focus rings (`focus-visible:ring-2 focus-visible:ring-gold`). |
| **Table Scrolling** | Admin data tables overflow viewport width on phones under 400px. | Horizontal page jank. | Implement responsive mobile card layouts that replace tables on screens <768px. |
| **Screen Readers** | Icon-only buttons (Trash, Edit, Eye) lack `aria-label` attributes. | Inaccessible to assistive technologies. | Add explicit `aria-label` attributes to all icon controls. |

---

## 5. Prioritized Design Interventions

1. **Phase 1: Design System Standardization**
   * Enforce strict typography scale: Outfit (Display Headings), Plus Jakarta Sans (Body & UI), Merriweather (Editorial / Academic quotes), and Noto Sans Devanagari (Nepali terms).
   * Define 4px spacing scale and strict 8px/12px border radius standards.

2. **Phase 2: Public Homepage & Page Restructuring**
   * Eliminate section clutter: merge ClassDeckHub and QuickFacts into a unified Hero Pillars ribbon.
   * Reorder homepage into an editorial storytelling flow.
   * Redesign individual public pages with distinctive layouts instead of repeated card grids.

3. **Phase 3: Admin Workspace Modernization**
   * Introduce collapsible sidebar and breadcrumb header.
   * Split monolithic settings forms into structured tabbed groups.
   * Enhance table responsiveness with mobile summary cards and slide-over editing drawers.
