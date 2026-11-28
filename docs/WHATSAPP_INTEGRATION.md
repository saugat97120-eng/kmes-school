# KMES WhatsApp Business & Inquiry Management System

**Project:** Kaseni Model Secondary English School (KMES), Belbari-3, Morang, Nepal  
**System Architecture:** Production-Ready WhatsApp Click-to-Chat + MongoDB Persistence + Staff Admin Dashboard + Optional Meta Cloud API Adapter  
**Status:** Deployed & Verified

---

## 1. Overview & Workflow

The KMES WhatsApp Business integration combines instant, accessible parent communication via WhatsApp with reliable database storage and administrative oversight.

```
PARENT / VISITOR
       │
       ▼
KMES Website Form (Admissions / Contact / Floating Quick Help)
       │
       ▼ Client Validation (10-digit Nepal mobile 98/97, required fields)
       │
       ▼ POST /api/inquiries (Rate-limited: 10 per 15 min per IP)
       │
 ┌─────┴───────────────────────────┐
 │                                 │
 ▼                                 ▼
MongoDB Database             wa.me/9779817361024 Click-to-Chat URL
Unique Ticket ID Generated   Pre-filled with official KMES template
Status: "New"                URL-encoded UTF-8
 │                                 │
 │                                 ▼
 │                           Parent opens WhatsApp (App / Web)
 │                           Parent presses Send
 │                                 │
 └─────────────────┬───────────────┘
                   ▼
         KMES Admissions Desk
       Staff Admin Dashboard (/admin/inquiries)
       - Real-time KPI Stats (Total, New, In Progress, Resolved)
       - Search & Filter by Grade, Status, Category
       - 1-Click WhatsApp Staff Reply
       - Internal Staff Notes & Audit Trail
```

> **Important Distinction:** WhatsApp Click-to-Chat does not confirm message delivery. The system records the inquiry as submitted to the database and marks the handoff as initiated (`whatsappHandoffAt`), ensuring that even if a parent closes WhatsApp, their inquiry and contact information remain accessible to school administrators.

---

## 2. Centralized Configuration

All phone numbers and WhatsApp parameters are centralized. School contact numbers are never scattered or hardcoded across multiple components.

### Environment Variables

#### Backend (`backend/.env` & `backend/.env.example`)
```env
# Centralized WhatsApp Business phone number (Nepal country code 977, digits only)
WHATSAPP_PHONE_NUMBER=9779817361024
WHATSAPP_BUSINESS_NAME=Kaseni Model Secondary English School
WHATSAPP_DEFAULT_MESSAGE=Namaste! I would like to make an inquiry through the KMES official website.

# Optional / Future Upgrade: Meta WhatsApp Business Cloud API
WHATSAPP_CLOUD_API_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_BUSINESS_ACCOUNT_ID=
WHATSAPP_CLOUD_API_VERSION=v20.0
```

#### Frontend (`frontend/.env` / `frontend/src/config.js`)
```javascript
export const WHATSAPP_PHONE = (import.meta.env.VITE_WHATSAPP_PHONE_NUMBER || "9779817361024").trim();
```

---

## 3. Data Model (`Inquiry.js`)

Each submission creates an `Inquiry` document in MongoDB with a clean, human-readable reference ID:

```javascript
{
  inquiryId: "INQ-2026-F4B201",         // Unique indexed reference ID
  fullName: "Aayush Sharma",             // Student or parent name
  guardianName: "Bishal Sharma",         // Optional guardian name
  phone: "9817361024",                   // Contact phone
  email: "aayush@example.com",           // Optional contact email
  inquiryType: "New Admission",          // New Admission | Fees | Exam | General | etc.
  grade: "Grade 9",                      // Target class / grade
  subject: "Class 9 Admission Query",    // Summary
  message: "Detailed question text...",  // Full inquiry body
  status: "New",                         // New | Contacted | In Progress | Resolved | Archived
  source: "website_inquiry",
  consent: true,
  whatsappHandoffAt: ISODate("..."),     // Recorded when parent launches WhatsApp
  notes: [                               // Staff internal history
    {
      text: "Called parent; requested BLE marksheet copy.",
      addedByName: "Staff Admin",
      addedAt: ISODate("...")
    }
  ]
}
```

Compound index: `{ status: 1, deletedAt: 1, createdAt: -1 }` for sub-millisecond filtering and sorting.

---

## 4. API Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/inquiries` | Public (Rate-limited) | Submits inquiry, saves to DB, returns `inquiryId` and pre-filled `whatsappUrl` |
| `POST` | `/api/inquiries/:id/handoff` | Public | Records timestamp when user opens WhatsApp Click-to-Chat |
| `GET` | `/api/inquiries/stats` | Admin (`MESSAGES_VIEW`) | Returns counts for Total, New, In Progress, Resolved, Archived |
| `GET` | `/api/inquiries` | Admin (`MESSAGES_VIEW`) | Paginated listing with search (`q`), `status`, and `inquiryType` filters |
| `GET` | `/api/inquiries/:id` | Admin (`MESSAGES_VIEW`) | Retrieves full single inquiry record |
| `PATCH` | `/api/inquiries/:id` | Admin (`MESSAGES_MANAGE`) | Updates status, assigns staff, or appends internal notes |
| `DELETE` | `/api/inquiries/:id` | Admin (`MESSAGES_MANAGE`) | Soft-deletes inquiry record |

---

## 5. Frontend User Interface

1. **Floating Quick Contact (`FloatingQuickContact.jsx`)**:
   - Always visible floating action pill on public pages.
   - Dual actions:
     - **Official Inquiry Form**: Launches the interactive modal, saves to MongoDB, and hands off to WhatsApp.
     - **Direct Chat**: Instantly opens WhatsApp with the school administration.
     - Direct phone call and office hours info.

2. **Interactive Inquiry Modal (`WhatsAppInquiryModal.jsx`)**:
   - Responsive modal with clean KMES styling (Navy `#071426` + Gold `#C9A227` + WhatsApp Green `#25D366` for WhatsApp CTAs).
   - Validates student/parent name, Nepali mobile number (10 digits starting with `98` or `97`), message length, and consent.
   - On submission:
     - Saves inquiry to MongoDB via `POST /api/inquiries`.
     - Automatically launches `wa.me/` with pre-filled message.
     - Displays success screen with Reference ID (`INQ-2026-XXXX`), 1-click Copy ID button, and fallback Copy Message button.

3. **Admissions Page Integration (`Admissions.jsx`)**:
   - Prominent **Direct WhatsApp Admission Desk** banner at the top of the admissions section.
   - Digital voucher generation includes an **"Send Slip & Chat on WhatsApp"** button, allowing parents to directly send their voucher tracking ID to school staff.

4. **Contact Page Integration (`Contact.jsx`)**:
   - **Official WhatsApp Desk** card under School Information with direct WhatsApp chat and formal inquiry form triggers.

5. **Staff Admin Dashboard (`InquiryManager.jsx`)**:
   - Registered under `/admin/inquiries` and accessible from the **Communications** navigation group.
   - **KPI Metric Cards**: Total, New / Unread, In Progress, Resolved, Archived.
   - **Search & Filters**: Instant full-text search across applicant name, guardian name, phone, subject, and ticket ID, plus category and status filters.
   - **Detail Modal & Staff Action Center**:
     - Full inquiry metadata and WhatsApp handoff status.
     - 1-click **Official WhatsApp Response** button with customizable reply text that opens WhatsApp chat directly with the parent's phone number.
     - Internal staff notes log with timestamp and author name.
     - Status workflow dropdown (`New` -> `Contacted` -> `In Progress` -> `Resolved` -> `Archived`).

---

## 6. Pre-filled WhatsApp Message Template

```text
Hello Kaseni Model English School,
I would like to make an inquiry through your official website.

INQUIRY DETAILS
Inquiry ID: INQ-2026-F4B201
Name: Aayush Sharma
Parent / Guardian: Bishal Sharma
Contact Number: 9817361024
Email: aayush@example.com
Inquiry Type: New Admission
Interested Class: Grade 9

SUBJECT:
Class 9 Admission Query

MESSAGE:
Seeking admission details for academic year 2026/27.

Thank you.
I look forward to hearing from you.
KMES Website Inquiry
```

---

## 7. Future Meta Cloud API Integration

The architecture contains an adapter in `backend/src/integrations/whatsapp/whatsappService.js`:
- `isCloudApiConfigured()` checks for `WHATSAPP_CLOUD_API_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID`.
- `sendCloudApiMessage({ to, templateName, components })` provides a ready-to-use Meta Graph API adapter.
- Upgrading to automated Cloud API notifications requires zero schema changes and does not disrupt the existing Click-to-Chat workflow.

---

## 8. Verification & QA Status

- **Unit Tests**: `node tests/whatsapp.unit.mjs` — 8/8 PASS
- **Backend Test Suite**: `npm test` — 154/154 PASS across all regression, security lockout, and CMS suites.
- **Frontend Code Quality**: `npx oxlint` — 0 errors, 0 warnings across 101 files.
- **Frontend Production Build**: `npm run build` — 100% successful in 571ms.
