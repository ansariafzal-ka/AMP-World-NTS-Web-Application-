# AMP National Talent Search (NTS) Web Application

## Release Notes — Version 0.4.3 (NTS 2026 Official Results Coming Soon Page)
**Release Date:** December 12, 2026

---

### 📌 Version 0.4.3 Overview
**AMP NTS Web Application (v0.4.3)** adds the dedicated public **NTS 2026 Result** coming soon page (`/NTS_2026_Result`) announcing the official result declaration date.

### 🚀 What's New in Version 0.4.3
* **New Public Page (`src/app/(public)/NTS_2026_Result/page.tsx`):**
  * **Route:** `/NTS_2026_Result` (no Navbar changes).
  * **Hero Section:** Official maroon gradient hero with badge (`OFFICIAL RESULTS - NTS 2026`), title (`National Talent Search 2026 Results Coming Soon`), and description (`Results will be announced on 26 January 2027.`).
  * **Standard Layout:** Includes Navbar, **"About the AMP World App"** pre-footer section, and Footer without tabs or lookup fields.

---

## Release Notes — Version 0.4.2 (Home Hero Section Month Names Format Update)
**Release Date:** November 17, 2026

---

### 📌 Version 0.4.2 Overview
**AMP NTS Web Application (v0.4.2)** updates the date formatting within the **Important Dates** section of the Home Page Hero component, expanding abbreviated month names (`Sep` and `Dec`) into full month names (`September` and `December`) for consistent styling and readability.

### 🚀 What's New in Version 0.4.2
* **Registration Open Date:** Expanded to **Monday, 21 September 2026** *(from "21 Sep 2026")*.
* **Registration Close Date:** Expanded to **Monday, 07 December 2026** *(from "07 Dec 2026")*.
* **Modified Component:** `src/components/ui/hero-section.tsx`.

---

## Release Notes — Version 0.4.1 (Nationwide Exam Date & Registration Deadline Extension)
**Release Date:** November 13, 2026

---

### 📌 Version 0.4.1 Overview
**AMP NTS Web Application (v0.4.1)** applies the official schedule extension for the **AMP National Talent Search (NTS) 2026** across all public web pages, informational sections, portal dashboards, guidelines, and PDF export generators.

### 🚀 What's New in Version 0.4.1

#### 1. Official Schedule Updates
* **Exam Date:** **Saturday, 19th December 2026** *(extended from Saturday, 5th December 2026; labeled as New Exam Date on Home)*.
* **Registration Deadline:** **Monday, 7th December 2026**.
* **Hall Ticket Release:** **Monday, 14th December 2026** *(prominently added on Home hero dates & Timeline)*.
* **OMR Sheet Distribution Start:** **Monday, 23rd November 2026** *(dispatched between 23rd Nov to 19th Dec 2026)*.
* **Question Papers 24-hr Unlock:** **Friday, 18th December 2026 by 12:00 noon** *(Printing: 18th December 2026)*.
* **Result Declaration:** **Tuesday, 26th January 2027** *(labeled cleanly as "Result")*.
* **Attendance Sheet PDF Export:** Date aligned to **Date : Saturday, 19th December 2026**.

#### 2. Modified Components & Files
* **Landing & Hero:** `src/components/ui/hero-section.tsx`
* **Exam Centre Directory:** `src/app/(public)/Exam_Centre_List/page.tsx`
* **Important Dates Page & Components:** `src/app/(public)/Important_Dates/page.tsx`, `src/components/ui/DatesHero.tsx`, `src/components/ui/DatesTimeline.tsx`
* **Global CTA Banner:** `src/components/ui/CtaBanner.tsx`
* **FAQs:** `src/app/(public)/FAQs/page.tsx`, `src/components/faqs/FaqData.tsx`
* **NTS Details:** `src/components/nts-details/NTSDetailsContent.tsx`
* **Guidelines & Overview:** `src/components/ui/ExamDayGuidelines.tsx`, `src/components/ui/NTSAtAGlance.tsx`
* **Mobile App Info:** `src/app/(public)/AMP_World_App/page.tsx`
* **Exam Centre Dashboard:** `src/components/exam-center-dashboard/QuestionPapersSection.tsx`, `src/components/exam-center-dashboard/OmrSheetSection.tsx`
* **Attendance Sheet PDF Generator:** `src/lib/pdf/generateAttendanceSheetPdf.ts`

---

## Release Notes — Version 0.4.0 (Public Exam Centres Directory, Dynamic Instant Search & Active Status Integration)
**Release Date:** November 06, 2026

---

### 📌 Version 0.4.0 Overview
**AMP NTS Web Application (v0.4.0)** introduces the public, read-only **Exam Centres List Directory** (`/Exam_Centre_List`) allowing candidates, parents, and institutions nationwide to view exam centre venues, district locations, and appointed AMP Observers for the offline National Talent Search (NTS) 2026 examination. It features real-time dynamic debounced search, participating state filters, strict active-only centre filtering (`Status = 'active'`), automatic test/dummy record exclusion, standardized District column mapping, responsive table layout, server-side indexed pagination, zero-inline-SQL architecture, and direct integration into the public Navbar under "About NTS".

---

### 🚀 What's New in Version 0.4.0

#### 1. Public Exam Centres Directory (`/Exam_Centre_List`)
* **Dedicated Route (`src/app/(public)/Exam_Centre_List/page.tsx`)**:
  * Clean public read-only directory page accessible at `/Exam_Centre_List`.
  * Official NTS 2026 branding with enlarged logo and official subtitle (*"List of examination centres, locations, and appointed observers for AMP National Talent Search 2026."*).
  * Category and exam date ribbon (`#610D17`) displaying Schools (8th, 9th & 10th), Junior / Intermediate Colleges (11th & 12th), Senior / Degree Colleges (Undergraduate), and the exam date (**05th Dec 2026**).
* **Real-Time Dynamic Debounced Search**:
  * Automatic search execution as user types (300ms debounce) across Centre Code, Centre Name, District, or Observer.
  * No manual search button required.
  * Inline one-click clear button (`×`) when text is entered.
* **Strict Active-Only Filtering (`Status = 'active'`)**:
  * Strictly displays only active centres. Centres newly activated by administrators become visible on the public page automatically and immediately in real time.
* **Comprehensive Test/Dummy Exclusion**:
  * Automatically filters out all test/dummy centres across all columns (`UPPER(...) NOT LIKE '%TEST%'`) in both the listings and the state dropdown.
* **District Column Standardized**:
  * Renamed from City to **District** across the table header, search placeholder, and API mapping (`DistrictMaster.DistrictName`).
* **Dynamic State Filter**:
  * Dropdown populated with all active Indian states hosting exam centres, updating results immediately upon selection.
* **Responsive Data Table**:
  * Modern beige/zinc header (`#FAF8F5`) matching approved design specifications.
  * Columns: Centre Code (clean monospace font), bold Exam Centre Name, District, State, and Appointed AMP Observer.
  * Observer fallback indicator (*"To be appointed"* in muted text) when unassigned.
* **Paginated Navigation**:
  * Server-side pagination with 25 records per page, page counters, and previous/next controls.
* **Streamlined Page Footer**:
  * Integrated with `Footer` using `hidePreFooter={true}` to hide promotional app sections and keep focus on exam centre directory data.

#### 2. Navbar Integration
* **Navigation Header (`src/components/layout/navbar.tsx`)**:
  * Added **"Exam Centres List"** linking to `/Exam_Centre_List` under the **"About NTS"** dropdown menu for both desktop and mobile layouts.

#### 3. Backend API & Next.js Proxy Route (Strict Stored Procedure Execution - Zero Inline SQL)
* **Next.js Proxy Route (`src/app/api/exam-center/public-list/route.ts`)**:
  * Proxies public requests securely to the backend Express API.
* **Express API Route (`API/src/routes/web/examCenter.routes.js`)**:
  * Added public route `GET /api/web/exam-center/public-list`.
* **Controller & Service Layer (`API/src/controllers/examCenter.controller.js` & `API/src/services/examCenter.service.js`)**:
  * Added `getPublicList` and `getPublicExamCentresList`.
  * **Strict zero inline SQL query architecture**: All data and distinct state lists are returned directly via multi-result-set stored procedure execution (`EXAMCENTRE.sp_Public_GetExamCentresList`).

#### 4. Database Stored Procedures
* **Stored Procedures (`EXAMCENTRE.sp_Public_GetExamCentresList` & `EXAMCENTRE.sp_Public_GetExamCentresStates`)**:
  * Stored procedure supporting parameterized `@Search`, `@State`, `@City`, `@PageNumber`, and `@PageSize`.
  * Filters strictly for `LOWER(ISNULL(ec.Status, '')) = 'active'` and `ISNULL(ec.IsDeleted, 0) = 0`.
  * Excludes test records across all columns.
  * Employs `COUNT(DISTINCT ec.Id)` to ensure strictly accurate counts when multiple observers exist.
  * Delivers Result Set 1 (centres with District) and Result Set 2 (distinct active states).
  * Standardized patch script: `database/patch_v0.4.0_sp_Public_GetExamCentresList.sql`.

---

## Release Notes — Version 0.3.9 (Exam Centre Portal Frame, Sidebar Layout & Return Address Slip Asset Patch)
**Release Date:** October 22, 2026

---

### 📌 Version 0.3.9 Overview
**AMP NTS Web Application (v0.3.9)** is a focused frontend and static asset patch providing the missing **Exam Centre Portal Layout** (`layout.tsx`), the responsive maroon sidebar navigation (`ExamCentreSidebar.tsx`), the portal top navbar (`ExamCentreTopBar.tsx`), and the official return dispatch address slip PDF (`public/PlainAddress.pdf`), fixing the 404 download issue in production.

---

### 🚀 What's New in Version 0.3.9

#### 1. Exam Centre Portal Layout & Navigation Frame
* **App Router Layout (`src/app/portal/exam-centre/layout.tsx`)**:
  * Wraps the Exam Centre dashboard in the two-pane portal shell.
  * Restores the desktop side navigation drawer and responsive mobile menu.
* **Exam Centre Sidebar (`src/components/exam-centre/ExamCentreSidebar.tsx`)**:
  * AMP-branded maroon sidebar (`#4A0D15`) with the official AMP logo, active "Dashboard" route link under "OVERVIEW", collapse toggle, and system health status badge.
* **Exam Centre Top Bar (`src/components/exam-centre/ExamCentreTopBar.tsx`)**:
  * Top bar displaying live session data (contact person name, centre name, centre code, profile dropdown, and sign-out action).

#### 2. Return Address Slip PDF Asset
* **Asset (`public/PlainAddress.pdf`)**:
  * Added the official physical address slip PDF to the `public/` directory.
  * **Fixes Production 404**: Clicking "Download Address Slip" on the Exam Centre Dashboard (`AmpOfficeAddressSection.tsx`) now directly opens/downloads the address slip without errors.
* **Sidebar Logo Asset (`public/amp_LogoNew.png`)**:
  * Bundled the official logo referenced in the portal sidebar.

---

## Release Notes — Version 0.3.8 (Exam Centre Operations, Question Papers Matrix 5x6, Mandatory Dispatch Validations, Dynamic OMR Links & Two-Script Database Packaging)
**Release Date:** October 20, 2026

---

### 📌 Version 0.3.8 Overview
**AMP NTS Web Application (v0.3.8)** brings major operational refinements to the **Exam Centre Dashboard** and **Admin Exam Centre Operations**, adds an interactive 5×6 Question Papers Matrix Manager, enforces frontend mandatory validations on Head Office dispatch/receipt, dynamically connects OMR download buttons to CMS, standardizes database packaging according to client infrastructure standards (**Target Database: `AMPWorld`**), secures all backend admin routes, and aligns web attendance default states to Absent.

---

### 🚀 What's New in Version 0.3.8

#### 1. Question Papers Matrix (5x6) Manager & Dynamic Filtering
* **Admin CMS Interactive Table (Tab 3)**:
  * Restructured Global Settings drawer into a 3-tab layout: Guidelines/Video, OMR Links, and Question Papers Matrix.
  * Direct per-cell input table for 5 Class rows × 6 Medium columns with a live `X / 20 Papers Linked` progress counter.
  * Backed by `QUESTION_PAPERS_MATRIX` in `EXAMCENTRE.ExamCentreGlobalConfig` via `sp_ExamCentre_SaveGlobalConfig`.
* **Exam Centre Dashboard Question Papers Downloads**:
  * Dynamic class allocation filtering: only shows paper download rows for classes that have registered candidates at the exam centre.
  * Standardized column order: `Class`, `English`, `Hindi`, `Urdu`, `Gujarati`, `Bengali`, `Tamil`.
  * Direct download links opening in a new tab (`target="_blank"`), with in-card schedule notice fallback when links are pending.

#### 2. Dynamic OMR Sheet Section & Admin Validations
* **Dynamic OMR Download Links**:
  * Both **"Download Sample"** and **"Download OMR Sheet"** are dynamically connected to CMS keys `SAMPLE_OMR_URL` and `ACTUAL_OMR_URL`.
  * Opens Google Drive links directly in a new tab; cleanly falls back to the in-card "available soon" banner if unconfigured.
  * Required sheet count (`Total number of OMR Sheet required: 36`) dynamically loads live from database allocations.
* **Admin Operations Modal Mandatory Validations**:
  * Enforced frontend mandatory validation for Tab 1 (OMR Dispatch: Date, Dispatched Count > 0, SPOC Name, Vendor Name, Tracking No., Remarks) and Tab 3 (HO Receipt: Date, Received Count >= 0, Receiving Officer Name, Verification Remarks) with dynamic red asterisks and error highlight borders.
  * One-click download of official Single-Sheet Attendance Excel reports (`.xlsx`).

#### 3. Exam Centre Dashboard Polish & Attendance Default to Absent
* **Orientation Video & Clean In-Card Alerts**:
  * Restored Orientation Video row in `ExamGuidelinesSection.tsx` with a `[ 📹 Watch Video ]` button and dedicated in-card notice banner.
  * Removed redundant bottom-right floating pill toasts across all dashboard sections.
* **Attendance Sheet Standardization & Default to Absent**:
  * Defaulted unrecorded student attendance records to **Absent** (`0` / `false`) instead of Present (`1`) across `EXAMCENTRE.sp_ExamCentre_GetStudentsForAttendance`, table schema default, and frontend sample rosters.
  * Invigilators can physically verify and mark present students individually or use the "Mark All Present" shortcut.
  * Cleaned up obsolete notes and relocated operational time limit warning directly into the Important Note card.

#### 4. Client Standard Compliance & Two-Script Database Packaging
* **Target Database:** Formatted all release scripts to target **`AMPWorld`**.
* **Zero Inline SQL:** 100% of database interactions call parameterized stored procedures under `EXAMCENTRE.sp_...`.
* **Two Consolidated Scripts (`database/`)**:
  * `database/01_tables_schema.sql`: Clean DDL creating and updating tables, indexes, and seeded config keys (including `ORIENTATION_VIDEO_URL`, OMR links, and `QUESTION_PAPERS_MATRIX`).
  * `database/02_stored_procedures.sql`: All 16 stored procedures consolidated under a single `USE AMPWorld;` header, strictly formatted with `DROP PROCEDURE IF EXISTS ...; GO CREATE PROCEDURE ...; GO`.

#### 5. Security & Admin Routing
* **Standardized Admin URL**: Created `/admin/exam-centre-operations` matching production URL routing requirements.
* **Secured Admin API Routes**: Attached `verifyJWT` and `authorizeRoles('Admin', 'SuperAdmin')` across all admin exam centre endpoints in `API/src/routes/web/admin/examCenter.routes.js`.

---

## Release Notes — Version 0.3.7 (Hall Ticket Terminology Standardization, Exam Centre Operations & Modal Styling Alignment)
**Release Date:** October 15, 2026

---

### 📌 Version 0.3.7 Overview
**AMP NTS Web Application (v0.3.7)** completes platform-wide terminology standardization by renaming all legacy references to "Admit Card" / "Admit Cards" across the entire public web application and navigation timeline to **"Hall Ticket" / "Hall Tickets"**. Additionally, this release harmonizes typography and input weight styling across the **Exam Centre Operations** administrative control portal and modals, ensuring clean, normal font weights for inputs and consistent portal styling.

---

### 🚀 What's New in Version 0.3.7

#### 1. Platform-Wide "Hall Ticket" Terminology Standardization
* **Important Dates Timeline (`src/components/ui/DatesTimeline.tsx`)**:
  * Updated key milestone card title from `"Admit Card Release"` to **"Hall Ticket Release"**.
  * Updated card navigation anchor ID from `#admit-card` to `#hall-ticket`.
* **Important Dates Student Notes (`src/components/ui/DatesStudentNotes.tsx`)**:
  * Updated instructions to direct students to check **"hall ticket download links"** on their registered mobile numbers and emails.
* **Contact Support Desk (`src/app/(public)/Contact/page.tsx`)**:
  * Renamed the primary support inquiry card from `"Admit Card & Exam Day Guidelines"` to **"Hall Ticket & Exam Day Guidelines"**.
* **About NTS Overview (`src/app/(public)/About_NTS/page.tsx`)**:
  * Updated registered student alerts bullet to **"hall ticket alerts"**.
* **AMP World Mobile App Showcase (`src/app/(public)/AMP_World_App/page.tsx`)**:
  * Updated digital exam feature badge to **"Digital Hall Ticket"**.
* **Zero Residual References**:
  * Performed project-wide deep search verifying 0 remaining occurrences of "admit card" or "admit cards".

#### 2. Exam Centre Operations & Modal Styling Alignment
* **Input Font Weight Normalization**:
  * Standardized modal input text and placeholders to `font-normal` (regular weight) rather than bold text in `AdminExamCentreOperationsModal.tsx`, keeping field labels bold and prominent.
* **Typography Alignment with Exam Centre Dashboard**:
  * Aligned font hierarchy, spacing, badge styling, and layout structure between `/portal/admin/exam-centre-operations` and `/portal/exam-centre/dashboard`.

#### 3. Single-Sheet Attendance Excel Export (`exceljs`)
* Integrated branded single-sheet attendance list export with maroon `#610D17` header, auto-fit column widths, and Excel auto-filters.

---

## Release Notes — Version 0.3.6 (Exam Centre OMR Lifecycle Tracking, Attendance Sheet PDF & Portal Header Synchronization)
**Release Date:** October 13, 2026

---

### 📌 Version 0.3.6 Overview
**AMP NTS Web Application (v0.3.6)** delivers full-cycle operational readiness for the **Exam Centre Portal** (`/portal/exam-centre/dashboard`). This release introduces complete 2-stage OMR tracking (Head Office inbound dispatch confirmation & Exam Centre outbound return shipment), integrates official MSSQL stored procedures (`EXAMCENTRE.sp_ExamCentre_GetOmrTracking`, `sp_ExamCentre_SaveOmrReceipt`, `sp_ExamCentre_SaveOmrReturnDispatch`), adds dynamic branded **Attendance Sheet PDF generation** with multi-page physical stamp & authority signatory blocks, enforces empty default counts until entered, and harmonizes UI and header branding across the portal.

---

### 🚀 What's New in Version 0.3.6

#### 1. Two-Stage OMR Tracking Lifecycle
* **Stage 1 (Head Office ➔ Exam Centre - Inbound)**:
  * View-only details for OMR Dispatch from Head Office: Dispatched Status, Dispatch Date, Total OMR Sheets Dispatched (`HoDispatchedCount`), SPOC Name, Vendor Name, Tracking AWB Number, and Remarks.
  * Interactive Exam Centre confirmation: `OMR Received` checkbox validation, Received Date, SPOC Person Name, and Remark.
  * Direct Google Drive link integration for official "Important Instructions".
* **Stage 2 (Exam Centre ➔ Head Office - Outbound Return)**:
  * AMP Head Office physical delivery address card with complete courier instructions.
  * Return dispatch form: `OMR Dispatched` checkbox, Dispatch Date, Total OMR Sheets Dispatched (`CentreDispatchedCount` editable number input), SPOC Name, Vendor Name, Tracking Number, and Remark.
  * View-only receipt confirmation card: displays status and verified count (`HoReceivedCount`) when Head Office logs receipt.
* **Accurate Count Defaulting**:
  * Eliminated unintended fallbacks to `capacityAllocated`.
  * Total OMR sheets dispatched and received fields remain completely blank (`""`) until an actual count is recorded in the database.

#### 2. Official Multi-Page Attendance Sheet PDF Generator
* **Client-Side Generation (`src/lib/pdf/generateAttendanceSheetPdf.ts`)**:
  * Generates high-resolution, print-ready A4 PDF directly in the browser via `jspdf` and `jspdf-autotable`.
  * Dual official header branding with intrinsic aspect ratio matching for AMP World and NTS 2026 logos.
  * Exam Centre summary table displaying Centre Name, Code, and Total Candidates.
  * 8-column candidate attendance table with dedicated blank physical signature cells.
* **All-Page Stamp & Authority Signatory Block**:
  * Official stamping box labeled `"Exam Centre / College Stamp & Authority Signatory"` rendered at the bottom right of **every single page**.
  * Reserved `48mm` bottom table margin in `autoTable`, creating over `32mm` of clear vertical clearance above the stamp block for physical stamping and signing.
  * Corrected candidate count summary typo (*"Number of Candidates Present"*).
  * Running footer with copyright `© 2026 - AMP World` and dynamic pagination `Page X of Y`.

#### 3. Database Schema & Stored Procedures
* **Unified Tracking Table (`database/omr_tracking_sp.sql` / `API/database/omr_tracking_sp.sql`)**:
  * Created `EXAMCENTRE.ExamCentreOmrTracking` on `AMPWorld_team` supporting both inbound and outbound tracking stages:
    * `HoDispatched`, `HoDispatchDate`, `HoSpocName`, `HoVendorName`, `HoTrackingNumber`, `HoRemark`, `HoDispatchedCount`
    * `CentreReceived`, `CentreReceivedDate`, `CentreReceivedSpocName`, `CentreReceivedRemark`
    * `CentreDispatched`, `CentreDispatchDate`, `CentreSpocName`, `CentreVendorName`, `CentreTrackingNumber`, `CentreRemark`, `CentreDispatchedCount`
    * `HoReceived`, `HoReceivedDate`, `HoReceivedSpocName`, `HoReceivedRemark`, `HoReceivedCount`
    * Audit columns: `UpdatedByPhone`, `UpdatedAt`
* **Dedicated Stored Procedures**:
  * `EXAMCENTRE.sp_ExamCentre_GetOmrTracking`: Retrieves unified OMR lifecycle tracking data by `ExamCentreCode`.
  * `EXAMCENTRE.sp_ExamCentre_SaveOmrReceipt`: Records physical receipt confirmation by the Exam Centre.
  * `EXAMCENTRE.sp_ExamCentre_SaveOmrReturnDispatch`: Records outbound return courier details and sheet counts by the Exam Centre.

#### 4. UI & Portal Synchronization
* **Header & Sidebar Alignment**:
  * Updated sidebar logo to `/amp_LogoNew.png` in a rounded white squircle across `ExamCentreSidebar.tsx` and `CmsSidebar.tsx`.
  * Standardized header height to `h-[60px]`, added vertical hairline separator (`h-6 w-[1px] bg-white/20`), and standardized subtitle styling matching the Institution Portal.
* **Guidelines Cleanup**:
  * Removed outdated orientation video row from `ExamGuidelinesSection.tsx`.

---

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