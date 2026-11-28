# KMES Admin Panel Wireframes & Operational Blueprint

**Project:** Kaseni Model Secondary English School (KMES), Belbari-3, Morang, Nepal  
**Design Level:** Operational CMS Dashboard Architecture  
**Standards:** High-density, professional workspace inspired by Linear and Notion with strict RBAC security.

---

## 1. Global Admin Layout Architecture

Desktop Workspace (1280px+ Viewports):

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ SIDEBAR (248px / Collapsed 72px) │ HEADER (Height 64px)                                │
│                                  │ Breadcrumbs: Dashboard > Content > Notices          │
│ [K] KMES ADMIN                   │ Search (Ctrl+K)   [Live Site]  [User Badge] Logout  │
│ ──────────────────────────────── ├─────────────────────────────────────────────────────┤
│ OVERVIEW                         │ PAGE HEADER                                         │
│ • Dashboard                      │ Notices                               [+ New Notice]│
│                                  │ Manage official school notices and announcements    │
│ WEBSITE                          ├─────────────────────────────────────────────────────┤
│ • Pages                          │ TOOLBAR                                             │
│ • Leadership                     │ [Search notices...]  [Status: All ▾]  [Category ▾]  │
│ • Site Settings                  ├─────────────────────────────────────────────────────┤
│                                  │ DATA TABLE                                          │
│ CONTENT                          │ ☐ TITLE          CATEGORY  DATE    STATUS   ACTIONS│
│ • Content Inbox                  │ ☐ First Terminal Exam      Oct 15  Published [...]  │
│ • Notices                        │ ☐ Winter Break   Admin     Nov 02  Draft     [...]  │
│ • Events                         ├─────────────────────────────────────────────────────┤
│ • Activities                     │ FOOTER & PAGINATION                                 │
│ • Achievements                   │ Showing 1 to 20 of 48 items      [< Previous] [Next >│
│ • Facilities                     └─────────────────────────────────────────────────────┘
│ • Gallery                        
│ • Review Queue                   
│                                  
│ COMMUNICATIONS                   
│ • WhatsApp Inquiries             
│ • Contact Messages               
│                                  
│ SYSTEM                           
│ • Users & Access                 
│ • Trash                          
│ • Activity Logs                  
└──────────────────────────────────┘
```

---

## 2. Dashboard Overview (`AdminDashboard.jsx`)

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Dashboard                                                 Last synced: Just now [↻]     │
│ Welcome to your KMES school administration workspace.                                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ KPI SUMMARY CARDS                                                                      │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│ │ TOTAL POSTS  │ │ NEW INQUIRY  │ │ MESSAGES     │ │ EVENTS       │ │ STAFF USERS  │   │
│ │ 48           │ │ 12           │ │ 7 Unread     │ │ 4 Upcoming   │ │ 3 Accounts   │   │
│ └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ MAIN WORKSPACE: TWO COLUMNS                                                            │
│                                                                                        │
│ LEFT COLUMN (65%): RECENT ACTIVITY AUDIT STREAM │ RIGHT COLUMN (35%): QUICK ACTIONS    │
│ • Admin created notice "Terminal Exam 2081"     │ [+ Create Official Notice]           │
│   12 minutes ago • Notices                      │ [+ Add Calendar Event]               │
│ • Teacher updated activity "District Quiz"      │ [🖼 Upload Media to Library]         │
│   2 hours ago • Activities                      │ [⚙ Manage Site Settings]             │
│ • Admin unlocked user "ivanbhattarai042..."     │ [💬 View 12 WhatsApp Inquiries]      │
│   Yesterday • Auth Lockout                      │ ───────────────────────────────────  │
│                                                 │ SYSTEM STATUS DOCK                   │
│ [View Full Audit History →]                     │ • Backend API: Connected             │
│                                                 │ • MongoDB Cluster: Healthy (v9.9.3)  │
│                                                 │ • R2 Storage: Active (Zero Egress)   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Content Resource Manager (`ResourceManager.jsx`)

Used consistently for Notices, Events, Facilities, Activities, Achievements, and Gallery.

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Notices Management                                        [+ Create New Notice]        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ FILTER & SEARCH TOOLBAR                                                                │
│ [🔍 Search by title, summary, or ID...]  [Status: All ▾]  [Category: All ▾]  [Refresh] │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ TABLE                                                                                  │
│ ☐ TITLE                     CATEGORY      DATE         STATUS        ACTIONS           │
│ ────────────────────────────────────────────────────────────────────────────────────── │
│ ☐ Terminal Examination      Examination   2026-10-15   [Published]   [Edit] [Delete]   │
│ ☐ Annual Sports Day 2081    Sports        2026-11-20   [Draft]       [Edit] [Delete]   │
│ ☐ Winter Vacation Routine   Holidays      2026-12-05   [Under Review][Edit] [Delete]   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ BULK ACTIONS (Appears when 1+ rows selected):                                          │
│ Selected 2 items • [Move to Trash] [Publish Selected] [Cancel Selection]               │
└────────────────────────────────────────────────────────────────────────────────────────┘

CREATE / EDIT SLIDE-OVER DRAWER (720px Width):
┌─────────────────────────────────────────────────────────────────────────┐
│ Edit Notice: "Terminal Examination 2081"                            [✕] │
├─────────────────────────────────────────────────────────────────────────┤
│ Title *                                                                 │
│ [ First Terminal Examination Routine 2081                             ] │
│                                                                         │
│ Short Summary / Description *                                           │
│ [ Routine for Grades Nursery through Grade 10. Admit cards mandatory. ] │
│                                                                         │
│ Category                  Target Date               Pinned Notice       │
│ [ Examination         ▾ ] [ 2026-10-15          ]   [✓] Pin to top      │
│                                                                         │
│ Full Notice Content (Optional)                                          │
│ [ Detailed instructions, exam rules, and section breakdown...         ] │
│                                                                         │
│ Document Attachments (PDF / DOCX / Image)                               │
│ • exam_routine_2081.pdf (240 KB) - [Remove]                             │
│ [+ Drag & drop or browse PDF file to upload]                            │
│                                                                         │
│ Publication Workflow Status                                             │
│ Status: [ Published ▾ ]  (Draft / Submitted for Review / Published)     │
├─────────────────────────────────────────────────────────────────────────┤
│ [Cancel]                                        [Save & Publish Notice] │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 4. WhatsApp & Inquiries Manager (`InquiryManager.jsx`)

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WhatsApp & Admission Inquiries Desk                        [Live Click-to-Chat] [↻]     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ KPI METRIC PILLS                                                                       │
│ [Total: 48]   [New: 12]   [In Progress: 8]   [Resolved: 24]   [Archived: 4]            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ TOOLBAR: [🔍 Search by student, parent, phone, ticket ID...]  [Filter: All Categories] │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ INQUIRY LIST TABLE                                                                     │
│ TICKET ID      STUDENT / GUARDIAN   PHONE           GRADE    STATUS      ACTIONS       │
│ INQ-2026-F4B2  Aayush Sharma        9817361024      Grade 9  [New]       [💬] [👁] [🗑]  │
│ INQ-2026-9A10  Rohan Adhikari       9842089044      Class 1  [Contacted] [💬] [👁] [🗑]  │
└────────────────────────────────────────────────────────────────────────────────────────┘

DETAIL MODAL & STAFF ACTION DOCK:
┌─────────────────────────────────────────────────────────────────────────┐
│ Ticket: INQ-2026-F4B2 • Aayush Sharma                               [✕] │
├─────────────────────────────────────────────────────────────────────────┤
│ Student: Aayush Sharma            Parent / Guardian: Bishal Sharma      │
│ Contact Phone: 9817361024 [Copy]  Email: aayush@example.com             │
│ Category: New Admission           Target Grade: Grade 9                 │
│                                                                         │
│ Inquiry Message:                                                        │
│ "Seeking admission guidelines and fee structure for Grade 9 for academic│
│ session 2081/82. Student completed Grade 8 from Belbari."               │
│                                                                         │
│ WhatsApp Handoff Audit:                                                 │
│ [✓] Parent initiated WhatsApp chat handoff at 2026-11-28 14:22:10        │
│                                                                         │
│ 1-Click WhatsApp Staff Reply:                                           │
│ [ Namaste Aayush, this is KMES Admissions regarding inquiry INQ-...   ] │
│ [💬 Send Official Message via WhatsApp]                                 │
│                                                                         │
│ Internal Staff Notes:                                                   │
│ • "Called parent on Nov 28. Invited for campus counseling on Sunday."   │
│ [+ Add internal follow-up note...]                                      │
├─────────────────────────────────────────────────────────────────────────┤
│ Status: [ In Progress ▾ ]                                       [Close] │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Structured Site Settings (`SiteSettingsManager.jsx`)

Replaces the 23-field vertical scroll with clean, tabbed operational categories:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Site Settings                                                            [Save Changes]│
├────────────────────────────────────────────────────────────────────────────────────────┤
│ NAVIGATION TABS:                                                                       │
│ [ 🏢 General Identity ] [ 📞 Contact & Social ] [ 🎓 Academics ] [ 🖼 Homepage Hero ]   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ TAB CONTENT: GENERAL IDENTITY                                                          │
│                                                                                        │
│ School Full Name *                               Short Name / Brand                    │
│ [ Kaseni Model Secondary English School        ] [ KMES                              ] │
│                                                                                        │
│ Establishment Year (e.g. 2059 B.S.)              Current Academic Session              │
│ [ 2059 B.S.                                    ] [ 2081/2082 B.S.                    ] │
│                                                                                        │
│ Official School Logo                             Favicon / App Icon                    │
│ [ Current Logo Preview: 80x80px ]                [ Favicon Preview: 32x32px ]          │
│ [Upload New Logo File]                           [Upload New Favicon]                  │
│                                                                                        │
│ Institutional Footer Summary                                                           │
│ [ An academic institution committed to quality English-medium education from...      ] │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Page Content Editor (`PageContentManager.jsx`)

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Page Content Editor                                                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ SELECT PAGE TO EDIT:                                                                   │
│ [ 📄 About Page ] [ 🎓 Academics Page ] [ 🏆 Admissions Page ] [ 📞 Contact Page ]      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ EDITING: ABOUT US PAGE CONTENT                                           [Save Content]│
│                                                                                        │
│ Eyebrow Badge Text                               Page Title                            │
│ [ About Us                                     ] [ Rooted in Educational Excellence  ] │
│                                                                                        │
│ Page Summary / Lead Narrative                                                          │
│ [ Kaseni Model English School was established in 2059 B.S. to serve the...           ] │
│                                                                                        │
│ School History & Heritage                                                              │
│ [ Detailed historical narrative from founding to present expansion...                 ] │
│                                                                                        │
│ Institutional Mission                            Institutional Vision                  │
│ [ To provide quality, values-based education...] [ To be a leading institution...    ] │
└────────────────────────────────────────────────────────────────────────────────────────┘
```
