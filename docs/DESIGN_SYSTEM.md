# KMES Global Design System Specification

**Project:** Kaseni Model Secondary English School (KMES), Belbari-3, Morang, Nepal  
**Design Version:** 2.0 (Production Design System)  
**Philosophy:** Academic, Premium, Modern, Human-Crafted, Highly Accessible (WCAG 2.2 AA)

---

## 1. Brand Color Palette & Tokens

The KMES palette is anchored by traditional academic navy and institutional gold, balanced with crisp neutrals and functional semantic colors.

### 1.1 Brand Colors

```
KMES Navy (Primary)         #071426  rgb(7, 20, 38)      Core identity, dark headers, authority
KMES Navy Light (Secondary) #12243D  rgb(18, 36, 61)     Card headers, hover states, sub-bars
School Gold (Primary Accent)#C9A227  rgb(201, 162, 39)   Highlights, primary badges, accents
School Gold Light           #E0BD45  rgb(224, 189, 69)   Hover states, subtle borders
Gold Wash                   #FAF5E8  rgb(250, 245, 232)  Subtle highlight card backgrounds
```

### 1.2 Neutral & Surface Scale

```
Base White                  #FFFFFF  rgb(255, 255, 255)  Cards, primary surfaces, inputs
Surface Light               #F8F9FA  rgb(248, 249, 250)  Page backgrounds, neutral containers
Surface Subtle              #F1F5F9  rgb(241, 245, 249)  Table headers, input backgrounds
Text Primary (Main)         #0F172A  rgb(15, 23, 42)     Headings, primary body text (14:1 contrast)
Text Secondary (Muted)      #475569  rgb(71, 85, 105)    Supporting copy, captions (6.5:1 contrast)
Text Subtle (Labels)        #64748B  rgb(100, 116, 139)  Metadata, placeholder text (4.8:1 contrast)
Border Standard             #E2E8F0  rgb(226, 232, 240)  Dividers, card outlines, input borders
Border Muted                #F1F5F9  rgb(241, 245, 249)  Inner table borders, subtle separators
```

### 1.3 Semantic & Functional Tokens

```
WhatsApp Green (Action)     #25D366  rgb(37, 211, 102)   WhatsApp CTAs only (never general school buttons)
Success Emerald             #059669  rgb(5, 150, 105)    Published status, positive vouchers
Warning Amber               #D97706  rgb(217, 119, 6)    Draft status, pending reviews, notices
Error / Destructive Red     #DC2626  rgb(220, 38, 38)    Delete actions, lockout notices, errors
Info Sky                    #0284C7  rgb(2, 132, 199)    Informational pills, external links
```

---

## 2. Typography System

### 2.1 Font Families

| Role | Font Family | Fallback Stack | Usage |
| :--- | :--- | :--- | :--- |
| **Display Headings** | **Outfit** | -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif | Hero titles, page headers, major section headers |
| **Body & UI Controls** | **Plus Jakarta Sans** | -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif | Body paragraphs, buttons, navigation, forms, tables |
| **Academic & Editorial** | **Merriweather** | "Georgia", serif | Principal's message, quotes, historical highlights |
| **Nepali / Devanagari**| **Noto Sans Devanagari**| "Mukti", "Kalimati", sans-serif | Academic session, official Nepali terms, notices |

### 2.2 Typographic Hierarchy Scale

| Element | Desktop Size / Line-Height | Mobile Size / Line-Height | Weight | Font Family | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | 56px / 64px (`3.5rem`) | 38px / 46px (`2.375rem`) | Extrabold (800) | Outfit | `-0.025em` |
| **Page Heading** | 44px / 52px (`2.75rem`) | 32px / 40px (`2.0rem`) | Bold (700) | Outfit | `-0.02em` |
| **Section Heading** | 34px / 42px (`2.125rem`) | 27px / 34px (`1.6875rem`) | Bold (700) | Outfit | `-0.015em` |
| **Card / Subheading** | 22px / 28px (`1.375rem`) | 19px / 26px (`1.1875rem`) | Semibold (600) | Outfit | `0` |
| **Lead / Intro Text** | 18px / 28px (`1.125rem`) | 16px / 24px (`1.0rem`) | Regular (400) | Plus Jakarta Sans | `0` |
| **Body Regular** | 16px / 26px (`1.0rem`) | 15px / 24px (`0.9375rem`) | Regular (400) | Plus Jakarta Sans | `0` |
| **Supporting / Table** | 14px / 22px (`0.875rem`) | 13px / 20px (`0.8125rem`) | Medium (500) | Plus Jakarta Sans | `0` |
| **Eyebrow / Badges** | 12px / 16px (`0.75rem`) | 11px / 15px (`0.6875rem`) | Bold (700) | Plus Jakarta Sans | `+0.05em` |
| **Micro Labels** | 11px / 14px (`0.6875rem`) | 10px / 13px (`0.625rem`) | Semibold (600) | Plus Jakarta Sans | `+0.025em` |

---

## 3. Spacing & Layout Rhythm

Based on a strict 4px grid system:

| Token | Pixels | Rem Equivalent | Purpose |
| :--- | :--- | :--- | :--- |
| `space-1` | 4px | 0.25rem | Icon gaps, tight badge padding |
| `space-2` | 8px | 0.5rem | Input internal padding (vertical), inline pill gaps |
| `space-3` | 12px | 0.75rem | Small component gaps, compact table cells |
| `space-4` | 16px | 1.0rem | Standard control padding, list spacing, mobile card margin |
| `space-5` | 20px | 1.25rem | Component internal padding, form row spacing |
| `space-6` | 24px | 1.5rem | Standard card padding, modal body padding |
| `space-8` | 32px | 2.0rem | Content block separation, admin page padding |
| `space-10` | 40px | 2.5rem | Large component gaps, desktop column gutters |
| `space-12` | 48px | 3.0rem | Standard section vertical padding |
| `space-16` | 64px | 4.0rem | Major section padding (About, Academics) |
| `space-20` | 80px | 5.0rem | Large transition spacing |
| `space-24` | 96px | 6.0rem | Hero section vertical padding |

### Container Widths & Breakpoints
* **Mobile Small:** `320px` to `375px` (Padding: `16px`)
* **Mobile Standard:** `376px` to `480px` (Padding: `20px`)
* **Tablet:** `768px` to `1023px` (Padding: `28px`)
* **Desktop Container:** `1200px` max-width (Padding: `40px`)
* **Wide Section Container:** `1320px` max-width (For hero compositions and image galleries)
* **Reading Width:** `720px` (For long-form notices, messages, and academic essays)
* **Admin Workspace:** Fluid width with `720px` max-width constraint on editing forms.

---

## 4. Elevation, Radii & Shadows

### Corner Radii
* `rounded-sm`: 4px (Checkboxes, small tags)
* `rounded-md`: 8px (Form inputs, table rows, buttons)
* `rounded-xl`: 12px (Cards, notification cards, dropdown menus)
* `rounded-2xl`: 16px (Modals, large highlight containers, hero docks)
* `rounded-full`: 9999px (Status pills, avatar circles, floating action buttons)

### Elevation Scale
* **Level 1 (Subtle / Card Outline):** `0 1px 2px 0 rgba(15, 23, 42, 0.05), border: 1px solid #E2E8F0`
* **Level 2 (Hover / Card Lift):** `0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)`
* **Level 3 (Dropdown & Popover):** `0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.05)`
* **Level 4 (Modal & Floating Action):** `0 25px 50px -12px rgba(7, 20, 38, 0.25)`

---

## 5. UI Component Specifications

### 5.1 Buttons
* **Primary Gold (High-Priority Action):** Background `#C9A227`, Text `#071426`, Font-weight 700, Hover `#E0BD45`.
* **Primary Navy (Solid Institutional):** Background `#071426`, Text `#FFFFFF`, Font-weight 600, Hover `#12243D`.
* **Secondary Outline:** Border `1px solid #E2E8F0`, Background `#FFFFFF`, Text `#0F172A`, Hover `#F8F9FA`.
* **WhatsApp Action:** Background `#25D366`, Text `#FFFFFF`, Hover `#20BA5A` (Strictly used for WhatsApp handoff actions).
* **Destructive:** Background `#DC2626`, Text `#FFFFFF`, Hover `#B91C1C`.
* **Dimensions:** Height `40px–44px` on desktop, minimum `44px` tap target on touch devices.

### 5.2 Form Inputs & Controls
* Height `42px–44px`, Padding `0 14px`, Border `1px solid #E2E8F0`, Radius `8px`.
* Focus state: `border-color: #071426, box-shadow: 0 0 0 3px rgba(7, 20, 38, 0.1)`.
* Error state: `border-color: #EF4444, background-color: #FEF2F2/30`.

### 5.3 Data Tables (Admin)
* Header: Background `#F8F9FA`, Height `44px`, Text `11px font-bold uppercase tracking-wider text-slate-500`.
* Body Row: Height `52px–60px`, Border bottom `1px solid #F1F5F9`, Hover `#F8F9FA/70`.
* Action Cell: Aligned right, icon buttons with minimum `36px` target and explicit `title` / `aria-label`.

### 5.4 Modals & Slide-over Drawers
* Overlay: Background `rgba(7, 20, 38, 0.65)` with subtle `backdrop-blur-sm`.
* Header: Background `#071426`, Text `#FFFFFF`, Height `60px`.
* Body: Max height `85vh`, smooth vertical overflow, padded `24px`.
* Actions: Fixed footer with cancel and primary save actions.

---

## 6. Motion & Accessibility

* **Transitions:** 150ms–200ms cubic-bezier(0.16, 1, 0.3, 1) for button hovers and dropdown reveals.
* **Reduced Motion:** Wrap all CSS animations in `@media (prefers-reduced-motion: reduce) { animation: none; transition: none; }`.
* **Keyboard Navigation:** Explicit visible focus ring (`focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2`).
