# AMP National Talent Search (NTS) Web Application

## Release Notes — Version 0.3.5 (Exam Centre Stored Procedures, SMS OTP & JWT Tenant-Isolation)
**Release Date:** October 12, 2026

---

### 📌 Version 0.3.5 Overview
**AMP NTS Web Application (v0.3.5)** completes the full backend and frontend authentication pipeline for the **Exam Centre Portal** (`/portal/login?portal=exam-centre` and `/portal/exam-centre/dashboard`). This release achieves 100% adherence to `AMP-NTS-PROJECT-ARCHITECTURE-2026.pdf` by eliminating all inline/raw SQL queries in favor of pure Microsoft SQL Server **Stored Procedures**, connects the live `AMPWorld_team` database, introduces an automated **SMSJust DLT OTP verification workflow**, issues cryptographically signed **JWT authentication tokens**, and enforces strict **tenant isolation** across exam centres.

---

### 🚀 What's New in Version 0.3.5

#### 1. 100% Stored Procedures & Database Architecture
* **Connected to Live Team Database:** Pointed backend environment to `AMPWorld_team` containing 1,544 verified exam centres and 905 observers.
* **Eliminated Inline SQL:** Completely removed raw `.query(...)` calls from backend code, routing 100% of database access through stored procedures.
* **Dedicated Stored Procedures (`database/exam_centre_sp.sql`):**
  * `EXAMCENTRE.sp_ExamCentre_GetByMobile`: Unified lookup stored procedure that authenticates mobile numbers across both Centre In-charge (`EXAMCENTRE.ExamCentre`) and Observers (`EXAMCENTRE.ExamCentreObserver`).
  * `EXAMCENTRE.sp_ExamCentre_GetByCode`: Resolves alphanumeric centre code or numeric ID and reuses the official `EXAMCENTRE.sp_ExamCentre_GetById`.
* **Live Profile & Observers:** Full centre profile (Name, Address, District, State, Pincode, POC, Capacity) and Observer rosters are dynamically fetched via `EXAMCENTRE.sp_ExamCentre_GetById`.

#### 2. End-to-End SMS OTP Workflow
* **Database Stored Procedures Integration:**
  * `dbo.SP_MobileOtpVerification_Create`: Generates unique GUID `RequestId`, hashes the 6-digit OTP with SHA-256, and sets a 10-minute expiry window.
  * `dbo.SP_MobileOtpVerification_Verify`: Validates submitted OTP codes against the stored hash and enforces attempt limits.
* **SMS Gateway Integration (`sms.service.js`):**
  * Integrated SMSJust gateway API (`https://smsjust.com/sms/user/urlsms.php`) with `.env` credentials (`SMS_API_KEY`, `SMS_SENDER_ID=AMPNTS`, `SMS_DLT_TEMPLATE_ID=1107169951810880541`).
  * Configured exact DLT-approved template text:
    `"Your OTP is {#var#} to register/access AMP World App for the National Talent Search. OTP is valid for 10 minutes. Regards, Team AMP"`.
* **API Endpoints:**
  * `POST /api/web/exam-center/send-otp` (proxied by Next.js `/api/exam-center/send-otp`).
  * `POST /api/web/exam-center/verify-otp` (proxied by Next.js `/api/exam-center/verify-otp`).

#### 3. Cryptographic JWT Security & Tenant Isolation
* **Token Issuance:** Upon successful OTP verification, the server issues a signed JWT containing `{ id, centreCode, centreName, role, phone }`.
* **Strict Tenant Isolation:** In `examCenter.controller.js`, the dashboard endpoint strictly locks data retrieval to `req.user.centreCode` extracted from the verified token. URL parameters cannot override this, guaranteeing that Centre A cannot access Centre B's dashboard data.
* **Automatic Header Injection:** `ApiClient` automatically retrieves `amp_auth_token` from `localStorage` and appends `Authorization: Bearer <token>` to all subsequent requests.

#### 4. Frontend Login & Dashboard Modernization
* **Portal Sign-in (`ExamCentreLoginContent.tsx`):**
  * 10-digit mobile number input with real-time validation.
  * 600-second OTP countdown timer with dynamic resend and clean error/success banners.
  * Seamless session storage and redirect to the dashboard upon successful authentication.
* **Exam Centre Dashboard (`/portal/exam-centre/dashboard`):**
  * Displays live database details for the logged-in centre.
  * Top navigation bar dynamically syncs with `{centreName} - NTS overview`.
  * Preserves single-link sidebar with gold active indicator dot.

---

## Release Notes — Version 0.3.4 (Interactive Online Mock Papers & Mock Papers Page Refinements)
**Release Date:** October 7, 2026

---

### 📌 Version 0.3.4 Overview
**AMP NTS Web Application (v0.3.4)** introduces the new **Practice Mock Papers Online** interactive portal on the Mock Papers page (`/Mock_Papers`), providing students direct access to 79 verified Microsoft Forms practice tests across Schools, Junior Colleges, and Senior/Degree Colleges. This release also comprehensively refines and modernizes the Mock Papers page layout, hero statistics, category naming, pattern structure, and call-to-action sections.

---

### 🚀 What's New in Version 0.3.4

#### 1. Interactive Online Mock Papers Section (`/Mock_Papers`)
* **New Dedicated Section (`OnlineMockPapersSection.tsx`):** Added a streamlined **"Practice Mock Papers Online"** interactive module positioned directly above the PDF repository.
* **79 Practice Papers Integrated (`mockLinksData.ts`):** Complete collection of authentic online test links extracted and structured from `Mock Paper Links.xlsx`:
  * **Schools (Class 8th, 9th, 10th — 61 Papers):**
    * **Class 8th (19 papers):** English (6), Hindi (4), Urdu (4), Gujarati (3), Bengali (2)
    * **Class 9th (18 papers):** English (5), Hindi (4), Urdu (4), Gujarati (3), Bengali (2)
    * **Class 10th (24 papers):** English (7), Hindi (6), Urdu (6), Gujarati (3), Bengali (2)
  * **Junior / Intermediate Colleges — 11th & 12th (9 Papers):** English Medium
  * **Senior / Degree Colleges — Undergraduates (9 Papers):** English Medium
* **Multi-Tier Filtering & Compact Card Design:**
  * Interactive category tabs: *Schools (8th, 9th & 10th)*, *Junior / Intermediate Colleges (11th & 12th)*, and *Senior / Degree Colleges (Undergraduates)*.
  * For Schools, responsive sub-filter pills for Class (`8th`, `9th`, `10th`) and Medium (`English`, `Hindi`, `Urdu`, `Gujarati`, `Bengali`) with live paper counts.
  * Ultra-compact single-row card layout featuring bold `Mock Paper [number]` titles, medium indicators, and inline `Attempt Test →` external links opening safely in a new tab (`target="_blank"`, `rel="noopener noreferrer"`).

#### 2. Mock Papers Page Content & Layout Refinements (`MockPapersContent.tsx`)
* **Hero Cards Alignment:**
  * Updated Card 2 to **"3 Categories"** with single-line non-breaking layout for `Junior / Intermediate Colleges (11th & 12th)`.
  * Updated Card 3 to **"6 Mediums for schools"**.
  * Removed obsolete bottom tags across hero stat cards.
* **Archive & Category Heading Updates:**
  * Renamed official archive section to **"PDF Papers Available for Download"**.
  * Updated academic tier headings to **"Junior / Intermediate Colleges (11th & 12th)"** and **"Senior / Degree Colleges (Undergraduates)"**.
  * Updated 2025 edition card title to **"AMP NTS 2025 Latest Edition"**.
  * Updated exam pattern section heading to **"Standard Pattern for Practice"** (removed redundant "NTS").
* **Section Cleanup:**
  * Completely removed the legacy *Individual Question Papers & Keys* vault section, clearing unused state and arrays.
  * Streamlined Call-To-Action (CTA) section by removing the "Upcoming NTS 2026" badge and the redundant "Read Complete Syllabus" button.

#### 3. Update Distribution Archive
* **Standalone Update Archive:** Generated `AMP_NTS_Mock_Papers_Update.zip` containing all modified components, route pages, and the mock links dataset.

---

## Release Notes — Version 0.3.3 (Home Video, Exam Center Dashboard Map & Portal Login)
**Release Date:** October 7, 2026

---

### 📌 Version 0.3.3 Overview
**AMP NTS Web Application (v0.3.3)** introduces the Single Point of Contact & Map location integration for the Exam Center Dashboard (`/Exam_Center_Dashboard_Prewiew`), enhancements to SQL Server schema and Express API services for Exam Centre Google Map links, updates the global site navigation and route redirection to point directly to the Unified Portal (`/portal`), and embeds the official promotional video on the Home Page (`HomeVideoSection.tsx`).

---

### 🚀 What's New in Version 0.3.3

#### 1. Exam Center Dashboard (`/Exam_Center_Dashboard_Prewiew`)
* **Single Point of Contact:** Renamed the coordinator label from "Point of contact:" to **"Single Point of Contact:"** in `CentreDetailsSection.tsx`.
* **Map Option & External Navigation:** Added an optional **Map** field underneath Pincode. When a Google Map link is configured for an exam centre, users can click a styled **"View on Google Maps"** link that opens the location in a secure new browser tab (`target="_blank"`, `rel="noopener noreferrer"`). If no link is provided, the field remains empty.
* **Dashboard Data Types:** Extended `ExamCenterDashboardData` and `CentreDetails` interfaces in `dashboardData.ts` to support `mapUrl` and `googleMapLink`.

#### 2. SQL Server Database & Express Backend API
* **Schema Migration (`database/exam_center_dashboard_schema.sql`):** Added `GoogleMapLink NVARCHAR(500) NULL` column to `EXAMCENTRE.ExamCentre`.
* **Stored Procedure Enhancement:** Updated `EXAMCENTRE.GetExamCentreDashboardDetails` stored procedure to return `GoogleMapLink` in the centre details result set.
* **Express API Service (`API/src/services/examCenter.service.js`):** Mapped `GoogleMapLink` to `mapUrl` and `googleMapLink` in the API response payload.
* **Exam Centre Records:** Configured Google Map links for centres including Titan School (`AMPNTS25TG0644`).

#### 3. Global Navbar & Authentication Redirection
* **Header Login Navigation (`src/components/layout/navbar.tsx`):** Updated both desktop and mobile header **Login** buttons to link directly to `/portal`.
* **Next.js Config Redirection (`next.config.ts`):** Added route-level redirect from `/login` to `/portal` (`permanent: false`).

#### 4. Home Page Video Embed Update
* **Official Video Embed (`src/components/ui/HomeVideoSection.tsx`):** Updated the introductory YouTube embed to the official AMP National Talent Search introductory video (`https://www.youtube.com/embed/SL7EeShaX0Q`).

---

## Release Notes — Version 0.2.0 (CMS & Backend Architecture Release)
**Release Date:** September 16, 2026

---

### 📌 Version 0.2.0 Overview
**AMP NTS Web Application (v0.2.0)** introduces a production-ready, fully responsive **Headless Content Management System (CMS)**, a pure **MySQL Workbench database architecture**, and a standalone **Express.js Backend API** conforming strictly to `AMP-NTS-PROJECT-ARCHITECTURE-2026.pdf`.

This release completely eliminates temporary/mock file stores, enforces industry-standard **bcryptjs password hashing**, implements strict **Role-Based Access Control (RBAC)** between Administrators and Editors, supports **case-insensitive dynamic public routing**, provides **drag-and-drop visual page building** with 7 customizable components, and features an **integrated local image upload pipeline**.

---

### 🚀 What's New in Version 0.2.0

#### 1. Dynamic Headless CMS & Visual Block Builder (`/cms`)
* **Visual Page Builder (`/cms/builder/[id]`):**
  * Reorderable canvas supporting 7 production components: **Hero Banner**, **Rich Text**, **Media & Image**, **Cards Grid**, **Feature Highlights**, **FAQ Accordion**, and **Call to Action (CTA)**.
  * Instant auto-save upon toggling page publication status.
  * Drag-and-drop ordering, duplication, and visibility toggling for all blocks.
  * Replaced pre-filled dummy content with helpful contextual field placeholders.
* **All Pages Manager (`/cms/pages`):**
  * Search, filter by status (`ALL`, `PUBLISHED`, `DRAFT`), and direct shortcuts to page editor or live previews.
* **Case-Insensitive Dynamic Public Routing (`/[slug]`):**
  * Pages render dynamically from MySQL using the optimized `BlockRenderer`.
  * URL matching is 100% case-insensitive (`/Mock_Papers`, `/mock_papers`, or `/MOCK_PAPERS` resolve to the exact same record).
  * **Draft Preview Mode:** Non-published draft pages remain hidden from public search engines but can be previewed directly by team members with an ambient warning banner.
* **Local Media & Image Uploader (`/api/cms/upload`):**
  * Added direct image file uploads from the builder to `/public/uploads/` with 10MB limit and MIME validation.
  * Responsive uncropped display using `object-contain`, preserving natural image aspect ratios.

#### 2. Security & Role-Based Access Control (RBAC)
* **Two Granular CMS Roles:**
  * **Admin:** Complete permissions including user account creation, credential modification, and page deletion.
  * **Editor:** Content management and publishing access; strictly blocked from deleting pages and accessing `/cms/users`.
* **API & UI Barriers:** Server-side route handlers enforce 403 Forbidden checks for non-admin actions. The frontend dynamically hides destructive controls and renders administrative access warnings.
* **Password Hashing:** Industry-standard **bcryptjs** password hashing (10 salt rounds) implemented across both Next.js and Express services, with automatic transparent migration on login for existing accounts.
* **JWT Token Security:** Stateless JWT tokens (`accessToken`, `refreshToken`) stored in the Zustand store and secure HTTP cookies.

#### 3. Complete Mobile & Tablet Responsiveness
* **Mobile Topbar & Off-Canvas Drawer (`CmsSidebar.tsx`):**
  * On mobile viewports (`< md`), the desktop sidebar is hidden to provide 100% screen width to the editor.
  * A lightweight sticky topbar with a hamburger menu (`Menu` / `X`) triggers a slide-in navigation drawer with backdrop overlay.
* **Fluid Editor Canvas:**
  * Expanded container from `max-w-4xl` to `max-w-7xl mx-auto` with responsive padding (`p-4 sm:p-8 lg:p-10`), matching the All Pages table layout.
  * Responsive action bars with `flex-wrap` and compact button sizing to eliminate horizontal clipping.

#### 4. Standalone Express Backend (`/API/`)
* **Conforming Architecture Tree:**
  ```text
  API/
  ├── database/mysql_schema.sql
  ├── src/
  │   ├── config/database.js
  │   ├── controllers/ (auth, cms, user)
  │   ├── middleware/ (auth, error)
  │   ├── routes/web/ (auth, user, admin/cms)
  │   ├── services/ (cms.service.js)
  │   ├── validators/ (cms.validator.js)
  │   ├── utils/ (ApiError, ApiResponse, asyncHandler)
  │   └── server.js
  ├── package.json
  └── README.md
  ```
* Pure MySQL connection pool using `mysql2/promise` with dynamic database resolution (`process.env.DB_NAME || 'amp_nts'`).
* Clean merge instructions provided in `API/README.md`.

---

## Release Notes — Version 0.1.0

---

### 📌 Overview
**AMP NTS Web Application (v0.1.0)** is the official web portal built for the **Association of Muslim Professionals (AMP)** National Talent Search examination. It delivers a fast, responsive, and accessible experience for students across India (from Class 8 through Undergraduate degrees), educators, and institutional partners to discover exam syllabi, guidelines, important dates, and direct support channels.

---

### 🚀 Key Features & Implemented Pages

> **Route Architecture:** Publicly accessible pages without login requirements are organized cleanly under the `src/app/(public)/` Next.js route group, preserving canonical URL paths (`/About_NTS`, `/Contact`, `/Important_Dates`, `/FAQs`, etc.) while keeping them decoupled from authenticated routes (`src/app/(auth)/`).

#### 1. Landing & Home Page (`/`)
* **Hero Banner Section:** Engaging hero section highlighting the NTS mission, primary call-to-action buttons for student registration, and examination highlights.
* **NTS at a Glance:** Categorized overview of participating student tiers (School, Junior College, Senior/Degree College) highlighting key metrics (100 MCQs, 5 sections, zero negative marking).
* **Impact & Milestones:** Visual statistical counters showcasing national reach, scholarship impact, participating institutions, and student community empowerment.

#### 2. About NTS & Syllabus Guide (`/About_NTS`)
* **5 Structured Exam Sections:** Detailed breakdown of the 100-question exam syllabus:
  1. Quantitative Analysis (20 Qs)
  2. Data Interpretation & Logical Reasoning (20 Qs)
  3. Vocabulary & Reading Comprehension (20 Qs)
  4. Current Affairs (20 Qs)
  5. General Knowledge & Islamic Studies / Deeniyat (20 Qs)
* **Tier-Specific Academic Alignment:**
  * *School (Classes 8, 9, 10):* NCERT NTSE aligned (MAT & SAT).
  * *Junior College (Classes 11 & 12):* CUET (UG) and national entrance examination benchmarks.
  * *Senior College (Undergraduate):* UPSC (CSAT), CAT, GRE/GMAT, and corporate campus placement standards.
* **Official Guidelines:** Exam rules, single-attempt policy, marking schemes, and external links to the full official guidelines document.

#### 3. Contact & Student Helpdesk (`/Contact`)
* **Direct Category Helplines:**
  * *School Students (8th–10th):* Dedicated helpline with instant WhatsApp support.
  * *Junior College Students (11th–12th):* Dedicated helpline with instant WhatsApp support.
  * *Undergraduate Students:* Dedicated helpline with instant WhatsApp support.
* **Live Daily Doubt Resolution Session:** Schedule and direct link for daily Google Meet sessions (Monday to Saturday, 5:00 PM – 6:00 PM IST).
* **Official Email Support:** Direct channel to `nts@ampindia.org` with advisory response SLA.

#### 4. Important Dates & Examination Schedule (`/Important_Dates`)
* **Key Milestones Hero:** High-contrast highlight banners summarizing the daily info sessions, registration window (Sep–Nov 2026), confirmed examination date (December 2026), and merit list release (January 2027).
* **Chronological Roadmap (Phases 01–06):** Step-by-step visual cards with status indicators (`Daily Live`, `Tentative`, `Confirmed`), interactive links to the daily Google Meet and syllabus guide, and category-level instructions.
* **Important Notes for Students:** Actionable advisories for monitoring official announcements via [www.ampindia.org/national_talent_search](https://www.ampindia.org/national_talent_search) and the AMP World Mobile App, plus category helpline details.

#### 5. Frequently Asked Questions (FAQs) (`/FAQs`)
* **Hero Overview & Quick Metrics:** Highlights offline examination format, zero negative marking, December 2026 timeline, and ₹10 Cr+ scholarship pool.
* **40 Curated Questions Across 7 Categories:**
  1. *General Questions:* Background, reach across 400+ districts, timeline, and participation scale.
  2. *Eligibility & Categories:* Coverage for Schools (8th–10th), Junior Colleges (11th–12th), Undergraduates, NIOS, Madarsa, and boards (CBSE/ICSE/State).
  3. *Exam Mode & Format:* Clarification on offline physical OMR format, centre allocation, and exam day requirements.
  4. *Syllabus & Marking Scheme:* Breakdown of 5 sections, 100 MCQs, zero negative marking, and preparation resources.
  5. *Scholarships, Cash Prizes & Rewards:* Details on ₹10 Cr+ higher education scholarships, cash awards, certificates, and coaching fee waivers.
  6. *Registration, App & Helpdesk:* Step-by-step guidance on AMP World App, individual vs. institutional registration, and live daily support sessions.
  7. *Institutions & Exam Centres:* Process for schools and colleges to register as official NTS exam venues.
* **Interactive Category Filter & Dropdown:** Filter by specific topic using the custom `Dropdown` selector with smooth category navigation and expandable `Accordion` answers.

#### 6. Authentication Skeletons (`/login`, `/forget-password`)
* Clean foundation pages for student/partner sign-in and password recovery flows, ready for backend auth integration.

#### 7. Layout & Design System Components
* **Global Navigation Bar (`Navbar.tsx`):**
  * Sticky, responsive header with brand logo.
  * Desktop menu with active route indicators and prominent primary **Login** button.
  * Mobile drawer menu with touch-friendly navigation and dedicated full-width **Login** action.
* **Universal Footer (`Footer.tsx`):** Multi-column footer featuring quick links, AMP organizational details, social media connections, and copyright notices.
* **Reusable UI Component Suite (`src/components/common`):**
  * `Dropdown.tsx`: Accessible custom dropdown selector with keyboard support (Escape key), click-outside detection, option descriptions, and badges.
  * `Button.tsx`: Highly configurable button supporting 5 color variants (`primary`, `secondary`, `outline`, `frosted`, `ghost`), 3 sizes, external/internal link handling, and disabled states.
  * `Accordion.tsx`: Accessible collapsible accordion component with smooth animations and multi-item or single-item expand modes.
  * `Card.tsx`: Consistent container card wrapper.

---

### 🛠️ Technology Stack
* **Framework:** Next.js 16 (App Router)
* **Language:** TypeScript 5
* **Core Library:** React 19
* **Styling:** Tailwind CSS v4 (with custom maroon brand identity `#610D17`)
* **Optimization:** Next.js Image optimization and dynamic font rendering

---

### 📦 Setup & Installation Instructions

#### Prerequisites
* Node.js (version 18.18.0 or higher recommended)
* npm, pnpm, or yarn

#### Quick Start
1. **Unzip the project files** into your desired directory.
2. Open terminal in the project root:
   ```bash
   cd amp-nts-web-application
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Run development server:**
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.

#### Building for Production
```bash
npm run build
npm run start
```

---

### 📋 File Packaging Notice
When distributing this release via ZIP, the following build artifacts, dependencies, and temporary directories should be omitted:
* `node_modules/` (re-installable via `npm install`)
* `.next/` (build output)
* `.git/` (git history)

---
*Maintained by AMP Web Development Team.*