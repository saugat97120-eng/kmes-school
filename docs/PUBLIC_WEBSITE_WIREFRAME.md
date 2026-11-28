# KMES Public Website Wireframes & Layout Blueprint

**Project:** Kaseni Model Secondary English School (KMES), Belbari-3, Morang, Nepal  
**Design Level:** Production Architecture & Wireframes  
**Target:** High-credibility educational institution website with editorial storytelling.

---

## 1. Global Header & Navigation Wireframe

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TOP BAR: +977-9817361024 • ivanbhattarai042@gmail.com • सत्र: २०८१/८२ | Facebook • Staff │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│ [KMES LOGO]  KASENI MODEL                                    NAVBAR LINKS              │
│              SECONDARY ENGLISH SCHOOL   Home  About ▾  Academics ▾  Notices  Events     │
│              Est. 2059 B.S. • Belbari-3                       School Life ▾  Contact    │
│                                                                                        │
│                                              [iStudent Portal]  [Apply for Admission]  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Key Elements & Behaviors
* **Top Bar:** Dark Navy (`#12243D`). Displays official contact numbers, institutional email, establishment year, current academic session in Devanagari, and 1-click Staff Portal link.
* **Main Header:** Sticky with subtle border (`border-b border-gray-150 bg-white/95 backdrop-blur-md`).
* **Branding:** Official school seal with school name in Outfit font, subtitle indicating municipality and establishment year.
* **Desktop Navigation:** Balanced links with animated hover underlines; dropdown menus for multi-page categories.
* **Header CTAs:**
  * `[iStudent Portal]`: Ghost button with graduation icon triggering the student quick-links dialog.
  * `[Apply for Admission]`: High-priority gold button linking directly to `/admissions`.
* **Mobile Drawer:** Slide-in drawer with accessible close button, expandable category accordions, direct phone dialer, and staff access button.

---

## 2. Restructured Homepage Wireframe

The redesigned homepage breaks the 16-card vertical stack into a rhythmic, editorial narrative:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. EDITORIAL HERO SECTION                                                              │
│                                                                                        │
│  [Verified Nepal Board Badge] Est. 2059 B.S.                                           │
│  EMPOWERING FUTURE LEADERS THROUGH                                                     │
│  HOLISTIC & DIGITAL EDUCATION                                                          │
│  Nurturing moral values, academic distinction, and science literacy from              │
│  Nursery through Grade 10 SEE in Kaseni, Morang.                                       │
│                                                                                        │
│  [Apply for Admission 2083]  [WhatsApp Counseling]                                    │
│                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │ REAL PHOTOGRAPH: KMES School Campus & Morning Assembly                           │  │
│  │ Highlight Ribbon: 100% SEE Success • Science & Computer Labs • Sports Excellence │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. SCHOOL IDENTITY & STATISTICAL HIGHLIGHTS                                            │
│                                                                                        │
│  [22+ Years] Established 2059 B.S.    [100%] SEE First Division & Distinction          │
│  [35+ Faculty] Experienced Educators   [15:1] Student-to-Teacher Ratio                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. ACADEMIC EXCELLENCE & CURRICULAR STREAMS                                            │
│                                                                                        │
│  ┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────┐    │
│  │ Pre-Primary Wing       │  │ Basic Education (1–8)  │  │ Secondary Wing (9–10)  │    │
│  │ Playgroup, Nursery,    │  │ English medium NEP     │  │ SEE board prep,        │    │
│  │ KG with activity care  │  │ curriculum + computer  │  │ Science & Mathematics  │    │
│  └────────────────────────┘  └────────────────────────┘  └────────────────────────┘    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 4. REAL-TIME CAMPUS HUB: NOTICES & UPCOMING EVENTS                                     │
│                                                                                        │
│  NOTICES BOARD (Left 60%)              │ UPCOMING EVENTS (Right 40%)                   │
│  • Terminal Exam Routine 2081 [PDF]    │ • Annual Sports Meet 2081                     │
│  • Winter Vacation Notice              │   Date: Poush 15 • Sports Ground              │
│  • Parent-Teacher Conference           │ • District Level Science Exhibition           │
│  [View All Official Notices →]         │   Date: Magh 02 • Main Auditorium             │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 5. PRINCIPAL'S PERSPECTIVE & INSTITUTIONAL VISION                                      │
│                                                                                        │
│  ┌───────────────────────────┐  "Education at KMES is not merely textbook rote         │
│  │ PRINCIPAL PORTRAIT        │   learning. We cultivate curious minds, moral           │
│  │ Ivan Bhattarai            │   integrity, and practical skills for modern Nepal."    │
│  │ Principal, KMES School    │                                                         │
│  └───────────────────────────┘  — Ivan Bhattarai, Principal, Kaseni Model English      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 6. CAMPUS INFRASTRUCTURE & FACILITIES (Interactive Split Layout)                       │
│                                                                                        │
│  [Large Main Photo: Modern Science Lab]                                                │
│  Thumbnails: Computer Lab • Library & Digital Resource • Transportation Fleet          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 7. EXTENDED SCHOOL LIFE: ACTIVITIES & RECENT ACHIEVEMENTS                              │
│                                                                                        │
│  Asymmetrical 4-block editorial gallery celebrating student achievements and ECA.      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 8. DIRECT ADMISSIONS CALL-TO-ACTION                                                    │
│                                                                                        │
│  Admissions Open for Academic Session 2081/2082 (Playgroup to Grade 9)                 │
│  [Submit Online Inquiry]  [Chat with Admissions on WhatsApp]                           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ GLOBAL FOOTER                                                                          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Individual Pages Wireframes

### 3.1 About Us (`/about`)
```text
[Page Header: About Us • Rooted in Academic Tradition Since 2059 B.S.]
----------------------------------------------------------------------------------------
Section 1: The KMES Story & Institutional Heritage (2-column editorial layout)
Section 2: Vision, Mission & Moral Foundations (Three distinct thematic blocks)
Section 3: Executive Leadership (Principal & School Management portraits + messages)
Section 4: Core Educational Pillars (English immersion, discipline, community service)
```

### 3.2 Academics (`/academics`)
```text
[Page Header: Academics • Structured Pathways from Nursery to SEE]
----------------------------------------------------------------------------------------
Section 1: Academic Philosophy & National Curriculum Alignment
Section 2: Interactive Stream Breakdown:
  • Pre-Primary (Montessori-inspired play-way approach)
  • Primary & Lower Secondary (Grades 1–8: Foundation literacy, numeracy, digital skills)
  • Secondary Level (Grades 9–10 SEE: Advanced laboratory work, coaching, test series)
Section 3: Assessment System & Evaluation Schedule (Terminal examinations, continuous grading)
Section 4: Academic Resources (Library access, digital audio-visual classrooms)
```

### 3.3 Facilities (`/facilities`)
```text
[Page Header: Campus & Facilities • Modern Learning Spaces in Belbari]
----------------------------------------------------------------------------------------
Editorial showcase featuring large photos and concise narrative descriptions:
• Science Laboratories (Physics, Chemistry, Biology equipment)
• Information Technology Lab (Internet-enabled modern workstations)
• The Reading Library (Academic textbooks, reference encyclopedia, literature)
• Safe Transportation (School bus service covering Belbari and surrounding corridors)
• Playground & Sports Court (Volleyball, football, badminton, table tennis)
```

### 3.4 Notices (`/notices` & `/notices/:id`)
```text
[Page Header: Notice Board • Official Announcements & Circulars]
----------------------------------------------------------------------------------------
Filter & Search Bar: [Search notices...] [Category Filter: All | Exams | Holidays | Admin]
Notice Feed:
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ [PINNED] First Terminal Examination Routine 2081                    Date: 2026-10-15  │
│ Routine for Grades Nursery through 10. Students must bring admit cards.              │
│ [Download PDF Attachment (240 KB)]  [Read Full Circular →]                            │
└──────────────────────────────────────────────────────────────────────────────────────┘
Notice Details Page: Reading-width layout (720px) with date, category badge, full body,
attachment viewer/downloader, and "Back to Notices" button.
```

### 3.5 Events (`/events` & `/events/:id`)
```text
[Page Header: School Events & Academic Calendar]
----------------------------------------------------------------------------------------
Filter Tabs: [Upcoming Events] [Past Highlights]
Event Card Structure:
• Big Date Block: [15 POUSH / DEC 30]
• Event Title & Venue: "Annual Sports Meet 2081 • School Ground"
• Time: "10:00 AM – 4:00 PM"
• Summary & Event Flyer Image
Event Details Page: Hero image, calendar schedule, participant guidelines, and directions.
```

### 3.6 Gallery (`/gallery`)
```text
[Page Header: School Life in Pictures • Moments at KMES]
----------------------------------------------------------------------------------------
Category Filter Pills: [All Photos] [Campus & Facilities] [Sports & ECA] [Celebrations]
Asymmetrical Masonry Grid with high-resolution images, hover captions, and full Lightbox.
```

### 3.7 Admissions (`/admissions`)
```text
[Page Header: Admissions 2081/2082 • Join the KMES Community]
----------------------------------------------------------------------------------------
Top Alert: [Current Status: Open for Nursery to Grade 9] • Baishakh to Chaitra
Step-by-Step Admission Procedure:
  1. Submit Inquiry (Online or Campus) → 2. Counseling & Assessment → 3. Enrollment
Dual-Column Conversion Section:
Left Column: Digital Application Form (Student Name, Parent, Mobile, Grade, Prior School)
Right Column: Required Documents Checklist (Birth certificate, prior marksheet, photos)
Success Voucher: Printable tracking slip with [Send Slip & Chat on WhatsApp] button.
```

### 3.8 Contact Us (`/contact`)
```text
[Page Header: Contact Us • Visit or Message Our Administration]
----------------------------------------------------------------------------------------
Left Column:
• Physical Address: Belbari-3, Morang, Province 1, Nepal
• Phone Numbers: +977-9817361024 / +977-9842089044
• Email: ivanbhattarai042@gmail.com
• Working Hours: Sunday – Friday, 9:00 AM – 4:00 PM
• Official WhatsApp Quick Card with 1-click chat
• Embedded Interactive Google Map
Right Column: Direct Contact Form (Name, Phone, Email, Subject, Message, Send Button).
```
