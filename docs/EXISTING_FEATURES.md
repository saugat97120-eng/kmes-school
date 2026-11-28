# KMES Existing Features & Architecture Inventory

**Project:** Kaseni Model Secondary English School (KMES)  
**Audit Stage:** Stage 1 — Repository Audit  
**Document Purpose:** Complete inventory of all functional pages, components, admin modules, API endpoints, and integrations.

---

## 1. Public Pages Inventory

| Route | Page Component | File Path | Key Data Sources / APIs | Primary Functionality |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `Home` | `src/pages/Home.jsx` | `/api/site-settings`, `/api/notices`, `/api/events` | Main landing page featuring 16 integrated sections, announcements, academics, and admission CTA. |
| `/about` | `About` | `src/pages/About.jsx` | `/api/page-content?slug=about`, `/api/leadership` | School profile, 2059 B.S. history, mission, vision, core values, and principal/director messages. |
| `/academics` | `Academics` | `src/pages/Academics.jsx` | Static academic data + `/api/site-settings` | Pre-primary, Basic (1-8), and Secondary (9-10 SEE) academic pathways, syllabus, and methodology. |
| `/facilities` | `Facilities` | `src/pages/Facilities.jsx` | `/api/facilities` | Science lab, computer lab, library, sports ground, transportation, and campus infrastructure. |
| `/activities` | `Activities` | `src/pages/Activities.jsx` | `/api/activities` | Extracurricular activities, sports meets, cultural programs, clubs, and competitions. |
| `/notices` | `Notices` | `src/pages/Notices.jsx` | `/api/notices` | Official school notices, examination routines, holiday announcements with category filter and search. |
| `/notices/:id` | `NoticeDetails` | `src/pages/NoticeDetails.jsx` | `/api/notices/:id` | Full notice text with downloadable PDF/doc attachments and metadata. |
| `/events` | `Events` | `src/pages/Events.jsx` | `/api/events` | Academic calendar, upcoming events, sports days, parent-teacher meetings with date sorting. |
| `/events/:id` | `EventDetails` | `src/pages/EventDetails.jsx` | `/api/events/:id` | Single event details with time, venue, description, and attached images/flyers. |
| `/gallery` | `Gallery` | `src/pages/Gallery.jsx` | `/api/gallery` | Filterable campus photo deck with lightbox preview and category pills. |
| `/achievements` | `Achievements` | `src/pages/Achievements.jsx` | `/api/achievements` | SEE board examination records, district accolades, academic distinctions, and sports trophies. |
| `/admissions` | `Admissions` | `src/pages/Admissions.jsx` | `/api/contact/admissions`, `/api/inquiries` | Admission criteria, required documents, digital inquiry form with printable slip and WhatsApp CTA. |
| `/contact` | `Contact` | `src/pages/Contact.jsx` | `/api/contact`, `/api/inquiries` | Direct inquiry form, WhatsApp quick desk, Google Maps embed, phone, email, and campus address. |
| `*` | `NotFound` | `src/pages/NotFound.jsx` | None | Friendly 404 recovery page with link back to home. |

---

## 2. Public Components Inventory

### Layout & Global Components
* **`TopBar.jsx` (`src/components/layout/TopBar.jsx`)**: Top announcement bar displaying contact phone, email, session info, Facebook link, and Staff Portal access link.
* **`Navbar.jsx` (`src/components/layout/Navbar.jsx`)**: Main navigation header with logo, multi-level dropdowns (About, Academics, School Life), mobile slide-out drawer, and Admission button.
* **`Footer.jsx` (`src/components/layout/Footer.jsx`)**: Institutional footer with campus address, quick links, curriculum deck, staff login link, and copyright notice.
* **`EmergencyAlertBar.jsx` (`src/components/common/EmergencyAlertBar.jsx`)**: Urgent banner for school closures, weather alerts, or admission openings with dismiss capability.
* **`FloatingQuickContact.jsx` (`src/components/common/FloatingQuickContact.jsx`)**: Floating action button with pop-up menu featuring direct phone calls, email, official inquiry modal trigger, and direct WhatsApp chat.
* **`WhatsAppInquiryModal.jsx` (`src/components/common/WhatsAppInquiryModal.jsx`)**: Client-side modal dialog for admission and general inquiries. Connects to `POST /api/inquiries`, generates unique reference ID, and opens WhatsApp Click-to-Chat.
* **`IStudentModal.jsx` (`src/components/common/IStudentModal.jsx`)**: Interactive portal for students/parents providing quick links to exam routines, fee inquiries, and notices.
* **`GalleryLightbox.jsx` (`src/components/common/GalleryLightbox.jsx`)**: Fullscreen image overlay with keyboard navigation and caption display.
* **`ErrorBoundary.jsx` (`src/components/common/ErrorBoundary.jsx`)**: React error boundary protecting the application against unhandled render crashes.

---

## 3. Admin Panel Modules Inventory

All admin routes are housed under the `/admin` path and guarded by `ProtectedRoute.jsx` and `PermissionRoute.jsx`.

| Route | Module Component | Required Permission | Primary Functionality |
| :--- | :--- | :--- | :--- |
| `/admin` | `AdminDashboard.jsx` | `DASHBOARD_VIEW` | KPI statistics overview, recent activity audit stream, quick actions, and message counters. |
| `/admin/login` | `AdminLogin.jsx` | Public | Password-based admin login + optional Clerk SSO with brute-force protection. |
| `/admin/inquiries` | `InquiryManager.jsx` | `MESSAGES_VIEW` | Manage WhatsApp and admission leads: KPI cards, search, status updater, staff notes, and 1-click WhatsApp reply. |
| `/admin/messages` | `AdminMessages.jsx` | `MESSAGES_VIEW` | Inbox for general contact messages with read, unread, archive, and delete actions. |
| `/admin/notices` | `ResourceManager.jsx` | `CONTENT_VIEW` | Notice CRUD with title, description, content, date, category, pinned status, and attachment manager. |
| `/admin/events` | `ResourceManager.jsx` | `CONTENT_VIEW` | Event CRUD with title, description, date, time, location, image upload, and attachment list. |
| `/admin/activities` | `ResourceManager.jsx` | `CONTENT_VIEW` | School activity CRUD with title, description, and publication status. |
| `/admin/achievements` | `ResourceManager.jsx` | `CONTENT_VIEW` | Academic and sports achievements with year, category, certificate URL, and image. |
| `/admin/facilities` | `ResourceManager.jsx` | `CONTENT_VIEW` | Campus facility items with photo upload and descriptive text. |
| `/admin/gallery` | `ResourceManager.jsx` | `CONTENT_VIEW` | Photo gallery manager with category assignment and image preview. |
| `/admin/pages` | `PageContentManager.jsx` | `PAGES_EDIT` | Rich content management for public pages (About, History, Mission, Vision, Messages). |
| `/admin/site-settings` | `SiteSettingsManager.jsx` | `SETTINGS_EDIT` | Central school configuration (school name, phone, email, academic session, working hours, logos). |
| `/admin/leadership` | `LeadershipManager.jsx` | `SETTINGS_EDIT` | Manage principal, director, and management committee profiles, bios, and portraits. |
| `/admin/inbox` | `Inbox.jsx` | `CONTENT_VIEW` | Content inbox displaying drafts and items submitted by staff for administrative review. |
| `/admin/review` | `ReviewQueue.jsx` | `CONTENT_REVIEW` | Approval queue for pending items with approve, reject, and return-for-revision actions. |
| `/admin/media` | `MediaLibrary.jsx` | `MEDIA_VIEW` | File and image asset browser with upload, copy URL, and delete functions. |
| `/admin/users` | `UsersManager.jsx` | `USERS_VIEW` | User account administration, role assignment (`admin`, `editor`), and unlock capabilities. |
| `/admin/activity-logs` | `ActivityLogs.jsx` | `ACTIVITY_LOGS_VIEW` | Immutable audit log of all create, update, delete, and security events. |
| `/admin/trash` | `Trash.jsx` | `TRASH_VIEW` | Soft-deleted items repository with 1-click restore or permanent delete options. |
| `/admin/integrations/facebook` | `FacebookIntegration.jsx` | `SOCIAL_VIEW` | Facebook page status, auto-publish configuration, and post sync tools. |

---

## 4. Backend Models & API Routes

### 4.1 Database Schemas
* **`User`**: Account credentials (bcrypt), role (`admin`, `editor`), failed attempt counter, lockout timestamp, and `authVersion`.
* **`Notice`**: Title, slug, description, content, category, pinned (bool), attachments array, status (`draft`, `published`, `archived`), soft-delete flag (`deletedAt`).
* **`Event`**: Title, description, date, time, location, image URL, attachments, status, soft-delete flag.
* **`Inquiry`**: Unique ticket ID (`INQ-YYYY-XXXX`), student/parent name, phone, email, category, grade, message, status (`New`, `Contacted`, `In Progress`, `Resolved`, `Archived`), handoff timestamp, and staff internal notes array.
* **`ContactMessage`**: Full name, email, phone, subject, message, status (`unread`, `read`, `archived`).
* **`SiteSettings`**: School identity metadata, address, contact numbers, working hours, academic session, social links.
* **`PageContent`**: Slug-based content records (About, History, Mission, Vision, Principal message).
* **`ActivityLog`**: User ID, action verb, target resource, affected ID, IP address, and timestamp.
* **`GalleryImage`, `Achievement`, `Facility`, `Activity`**: Media and content schemas supporting categorization and image URLs.

### 4.2 API Endpoint Map
* **Authentication**: `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/me`, `POST /api/auth/clerk-sync`.
* **Inquiries**: `POST /api/inquiries`, `POST /api/inquiries/:id/handoff`, `GET /api/inquiries`, `GET /api/inquiries/stats`, `GET /api/inquiries/:id`, `PATCH /api/inquiries/:id`, `DELETE /api/inquiries/:id`.
* **Resource CRUD**: `GET/POST /api/:resource`, `GET/PUT/DELETE /api/:resource/:id`, `PUT /api/:resource/:id/publish`, `PUT /api/:resource/:id/submit`, `PUT /api/:resource/:id/approve`, `PUT /api/:resource/:id/reject`.
* **Media & Storage**: `POST /api/upload`, `POST /api/attachments/upload/:resource/:id`, `DELETE /api/attachments/:resource/:id/:attachmentId`.
* **System & Audit**: `GET /api/health`, `GET /api/dashboard/stats`, `GET /api/activity-logs`, `GET /api/trash`, `POST /api/trash/:resource/:id/restore`.
