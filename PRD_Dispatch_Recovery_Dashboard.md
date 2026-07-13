# Product Requirements Document: Dispatch & Recovery Dashboard

> **Version**: 1.0  
> **Date**: July 13, 2026  
> **Status**: Draft

---

## 1. Executive Summary

A web-based dashboard for Indian manufacturing companies to track total material dispatched to distributors and total payments recovered. The system uses AI-powered OCR to extract invoice data from uploaded screenshots/PDFs, making it dead-simple for non-technical factory owners and accountants to use. Shareholders get real-time visibility; accountants get a fast data-entry tool.

**Tagline**: *Upload an invoice. Know your recovery. Grow your business.*

---

## 2. Problem Statement

- Factory owners in India rely on manual Excel/notebook tracking for dispatch vs recovery
- Distributor payments are delayed with no systematic follow-up or aging visibility
- Shareholders have no real-time view of business health
- Accounting software (Tally, Busy, Marg) exists but doesn't provide a consolidated recovery dashboard
- Existing ERP solutions are over-engineered and not designed for non-technical users

---

## 3. Target Users

| User | Role | Needs |
|---|---|---|
| **Accountant** | Data entry operator | Fast invoice upload, payment logging, minimal clicks |
| **Owner / Shareholder** | Decision maker | Real-time dashboard, recovery %, top defaulters, trends |
| **Sales Team** (future) | Distributor management | Distributor onboarding, credit limits, follow-ups |

---

## 4. User Personas

### Persona 1: Ramesh (Accountant)
- Age 40-55, comfortable with basic smartphone/computer use
- Works in Tally/Busy daily
- Wants to upload invoices in under 10 seconds each
- Prefers Hindi interface
- **Key phrase**: "I just want to upload and move on"

### Persona 2: Mr. Sharma (Factory Owner)
- Age 50-70, not technically strong
- Has 3-5 shareholders who also need visibility
- Checks numbers on phone while traveling
- Wants to know: "How much is pending? Who isn't paying?"
- **Key phrase**: "Show me red numbers first"

---

## 5. Features & Modules

### 5.1 Authentication
- **Password-based login** (email + password)
- Role-based access: `admin` (accountant — can add/edit data), `viewer` (shareholder — read-only)
- Multi-user: one factory = multiple viewers
- JWT-based session management with secure HttpOnly cookies
- Password hashing with bcrypt

### 5.2 Distributor Management
- Add distributor: Name, GSTIN, Phone, Address, Credit Limit, Payment Terms (30/60/90 days)
- List view with search + status indicators
- Distributor profile: invoice history, payment history, outstanding amount, credit limit utilization

### 5.3 Invoice Upload & OCR

#### Input Methods
- Upload **image** (screenshot from Tally/Busy, phone camera photo)
- Upload **PDF** (exported from accounting software)

#### Auto-Extraction (via AI Vision/OCR)
| Field | Example |
|---|---|
| Invoice Number | INV-2024-001 |
| Invoice Date | 12-Mar-2026 |
| Distributor Name / GST | Sharma Traders / 27AACPS1234H1Z5 |
| Total Amount | ₹1,85,000.00 |
| Tax Amount (CGST/SGST/IGST) | CGST ₹8,250, SGST ₹8,250 |
| Due Date | 11-Apr-2026 |

#### User Flow
1. Accountant clicks **+ Upload Invoice**
2. Selects image/PDF file
3. System shows extracted data in a review form
4. Accountant confirms OR edits incorrect fields
5. Single tap to save — invoice is logged

#### Fallback
- If OCR fails or confidence is low, show blank form with the image displayed alongside for manual entry reference

### 5.4 Payment Entry
- Simple form: Select Distributor → Enter Amount → Select Payment Date → Payment Mode (UPI/Cheque/Cash/RTGS) → Save
- Option to mark as "Full Payment" (auto-allocates to oldest invoice) or partial
- Payment auto-updates recovery metrics on dashboard

### 5.5 Dashboard (Main Screen)

> Designed for **glanceability**. Large fonts, color-coded cards, minimal clutter.

#### Top Cards (Row 1)
| Card | Description |
|---|---|
| **Total Dispatched** | Sum of all invoice amounts (this month / selected period) |
| **Total Recovered** | Sum of all payments received |
| **Pending Amount** | Total dispatched - total recovered |
| **Recovery %** | (Recovered / Dispatched) × 100 |

#### Middle Section (Row 2)
- **Overdue Distributors** — List of distributors with pending beyond due date
  - Name | Amount Overdue | Days Overdue (color-coded: 30/60/90+)
  - Red highlight for 90+ days, Amber for 60+, Yellow for 30+
- **Recovery Trend** — Simple line/bar chart: dispatched vs recovered month-over-month

#### Bottom Section
- **Recent Activity** — Last 10 invoices uploaded + last 10 payments (reverse chronological)

### 5.6 Reports
- **Aging Report**: Distributor-wise breakup: 0-30 days | 31-60 | 61-90 | 91+ days overdue
- **Distributor Statement**: All invoices + payments for a selected distributor + running balance
- **Monthly Summary**: Dispatched vs recovered per month (export to PDF)
- **GST Report**: Invoice-wise GST break-up for compliance

### 5.7 Alerts & Notifications
- **Dashboard alerts**: "5 invoices overdue by 60+ days"
- **WhatsApp reminders** (future): Auto-send payment reminder to distributors with overdue
- **Email summary**: Weekly email to shareholders with key numbers

---

## 6. Non-Functional Requirements

| Requirement | Detail |
|---|---|
| **Language** | English + Hindi (toggle). Regional language support extensible |
| **Mobile-friendliness** | Fully responsive — works on phone browsers |
| **Performance** | Dashboard loads under 2 seconds even with 10,000 invoices |
| **Offline support** | Basic read of cached dashboard data without internet |
| **Security** | Data encrypted (AES-256 at rest, TLS in transit). No sensitive data in logs |
| **Backup** | Daily automated database backups |
| **OCR accuracy** | Target > 90% extraction accuracy for standard Indian invoice formats |
| **Uptime** | 99.5% SLA |

---

## 7. User Interface Principles

1. **Big buttons, big fonts** — minimum 16px body text, 20px+ for data
2. **Minimal clicks** — every action ≤ 3 clicks/taps
3. **Color-first design** — Red (overdue), Green (paid/completed), Amber (approaching due)
4. **No empty states** — Show guidance text when no data exists ("Upload your first invoice to get started")
5. **One primary action per screen** — Don't overwhelm
6. **Hindi-first optional** — Default to English but one-tap switch to Hindi

---

## 8. Tech Stack (Proposed)

| Layer | Technology |
|---|---|
| **Monorepo** | Turborepo |
| **Frontend** | Next.js (App Router) — responsive, SSR for performance |
| **UI Framework** | Tailwind CSS + ShadCN — clean, modern, accessible |
| **Backend** | Express.js + TypeScript |
| **Database** | Neon (Serverless PostgreSQL) |
| **ORM** | Prisma |
| **OCR/AI** | GPT-4o Vision API or Google Gemini — fine-tuned prompts for Indian invoices |
| **File Storage** | AWS S3 / Cloudinary (for invoice images) |
| **Auth** | Custom auth (bcrypt + JWT + HttpOnly cookies) |
| **Hosting** | Vercel (frontend) + Railway / Render (backend) |
| **Charts** | Chart.js or Recharts |

---

## 9. MVP Scope (Phase 1 — Ship in 6-8 weeks)

### Must Have
- [ ] Password-based auth with role separation (admin + viewer)
- [ ] Distributor CRUD (add/edit/list)
- [ ] Invoice upload with OCR extraction (image + PDF)
- [ ] Manual invoice entry (fallback if OCR fails)
- [ ] Payment entry (full/partial)
- [ ] Dashboard: 4 metric cards + overdue list + recent activity
- [ ] Basic reports: aging report + distributor statement
- [ ] Hindi language toggle
- [ ] Mobile-responsive web

### Nice to Have (Phase 2)
- [ ] WhatsApp payment reminders to distributors
- [ ] Email weekly summary to shareholders
- [ ] GST compliance report export
- [ ] Multi-factory support (owner has multiple factories)
- [ ] Dark mode
- [ ] Bulk invoice upload (drag & drop multiple)

---

## 10. Success Metrics

| Metric | Target (3 months) |
|---|---|
| Invoices uploaded / week | > 50 per factory |
| OCR acceptance rate | > 85% (user accepts without editing) |
| Active users | > 80% of invited users log in weekly |
| Time saved per invoice | < 30 seconds (vs 3-5 mins manually) |
| Recovery improvement | 15% reduction in 90+ day overdue |

---

## 11. Risks & Mitigation

| Risk | Mitigation |
|---|---|
| OCR fails on low-quality images | Show image alongside editable form; accept all image qualities |
| Users forget to log payments | Add "Pending Payments" quick-entry from dashboard |
| Low adoption (non-technical owners) | Onboarding call + Hindi interface + 2-minute video tutorial |
| Data accuracy concerns | Audit log showing who entered what and when |
| Multi-device confusion | Simple login links device to account; session management |

---

## 12. Future Roadmap

**Phase 2 (Months 3-4)**
- WhatsApp integration for collection reminders
- Tally/Busy direct integration (export from software → auto-sync)
- Inventory tracking: link dispatch to stock levels
- Payment gateway: collect payments via UPI link

**Phase 3 (Months 5-6)**
- AI-powered insights: "Distributor X is 45 days late, 20% over credit limit"
- Multiple factories under one account
- Distributor self-serve portal (view their own outstanding)
- Mobile app (Android/iOS)

---

## 13. Design Mockups (Description)

> *Actual mockups to be created in Figma. Below is the screen layout description.*

### Dashboard Screen Layout (Desktop)

```
┌──────────────────────────────────────────────────┐
│  🏭  My Factory      [Hindi]  [User ▼]           │
├──────────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────┐ │
│ │Total Dsp. │ │Recovered │ │Pending   │ │ 78%  │ │
│ │₹12,50,000│ │ ₹9,80,000│ │₹2,70,000 │ │Recov │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────┘ │
├──────────────────────────────────────────────────┤
│ Overdue Distributors                     See All │
│ ⚠️ Sharma Traders     ₹85,000   62 days overdue │
│ ⚠️ Gupta & Sons       ₹1,20,000 45 days overdue │
│ 🔴 Rajesh Steel       ₹2,10,000 120 days overdue│
├──────────────────────────────────────────────────┤
│ Recovery Trend (₹ in Lakhs)                      │
│ 📊 [Bar chart: Dispatched vs Recovered per month]│
├──────────────────────────────────────────────────┤
│ Recent Activity                                  │
│ 📄 INV-024  ₹45,000  Sharma Traders   Just now   │
│ 💰 Paid    ₹50,000  Gupta & Sons     2hr ago     │
│ 📄 INV-025  ₹32,000  Rajesh Steel     5hr ago    │
└──────────────────────────────────────────────────┘
```

### Invoice Upload Screen

```
┌──────────────────────────────────────────────────┐
│ ← Back to Dashboard                              │
├──────────────────────────────────────────────────┤
│ 📤 Upload Invoice                                │
│                                                  │
│  ┌──────────────────────────────────────────┐    │
│  │                                          │    │
│  │       Drag & Drop or Click to Upload     │    │
│  │          (JPG, PNG, PDF)                 │    │
│  │                                          │    │
│  └──────────────────────────────────────────┘    │
│                                                  │
├──────────────────────────────────────────────────┤
│ 📋 Extracted Data (Review & Confirm)             │
│                                                  │
│ Invoice #:  [INV-2026-0421  ⚡ Auto-detected]    │
│ Date:       [12-Jul-2026     ⚡ Auto-detected]    │
│ Distributor: [Sharma Traders ▼  ⚡ Auto-detected] │
│ Amount:     [₹1,85,000       ⚡ Auto-detected]    │
│ GST:        [27AACPS1234H1Z5 ⚡ Auto-detected]    │
│ Due Date:   [11-Aug-2026     ⚡ Auto-detected]    │
│                                                  │
│         [✏️ Edit]    [✅ Confirm & Save]         │
└──────────────────────────────────────────────────┘
```

---

## 14. Glossary

| Term | Meaning |
|---|---|
| **Dispatch** | Goods/material sent to distributor (invoice raised) |
| **Recovery** | Payment received from distributor against invoices |
| **Overdue** | Invoice crossed its due date without full payment |
| **Aging** | How long an amount has been overdue (30/60/90+ days) |
| **Credit Limit** | Maximum outstanding allowed for a distributor |
| **Payment Terms** | Net 30/45/60 days — standard credit period given |

---

*End of PRD — Next Step: Create Figma mockups + technical architecture document*
