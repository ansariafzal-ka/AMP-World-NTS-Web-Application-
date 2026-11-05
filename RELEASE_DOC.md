# AMP NTS Web Application — Release Document

**Release Name:** Public Exam Centres Directory & Dynamic Search Feature Release  
**Release Version:** v0.4.0  
**Release Date:** November 02, 2026  
**Target Database:** AMPWorld (MSSQL)  

---

## 1. Executive Summary & Key Highlights (v0.4.0)

This feature release introduces the public, read-only **Exam Centres List Directory** (`/Exam_Centre_List`) allowing candidates, parents, and institutions nationwide to view exam centre venues, city locations, and appointed AMP Observers for the offline National Talent Search (NTS) 2026 examination.

### Key Highlights:
1. **Public Exam Centres Directory Page (`/Exam_Centre_List`)**:
   - **Header & Official Branding**: Displays the official NTS 2026 logo, clean title, and official subtitle (*"List of examination centres, locations, and appointed observers for AMP National Talent Search 2026."*).
   - **Category & Exam Date Ribbon**: Displays the official maroon (`#610D17`) category banner covering Schools (8th, 9th & 10th), Junior / Intermediate Colleges (11th & 12th), Senior / Degree Colleges (Undergraduate), and the exam date (**05th Dec 2026**).
   - **Real-Time Dynamic Debounced Search**: Automatically queries results as the user types (with a 300ms debounce) across Centre Code, Centre Name, City, or Observer without requiring a manual search button click. Includes a one-click clear button (`×`).
   - **State Filter Dropdown**: Dynamic dropdown loaded directly with all participating Indian States (e.g. Maharashtra, Bihar, Uttar Pradesh, etc.) with instant filter application.
   - **Clean Table Layout**: Displays Centre Code (clean monospace font), bold Exam Centre Name, City, State, and Appointed AMP Observer (with *"To be appointed"* fallback for pending assignments).
   - **Indexed Server-Side Pagination**: Clean 25 records per page with next/previous controls and total entry counts.
   - **Clean Layout Integration**: Streamlined footer with `hidePreFooter={true}` to prevent unrelated promotional blocks.

2. **Navigation Integration**:
   - **Navbar (`src/components/layout/navbar.tsx`)**: Added **"Exam Centres List"** directly under the **"About NTS"** dropdown menu for both desktop navigation and responsive mobile drawers.

3. **Backend API & Next.js Proxy (Strict Stored Procedure Execution - Zero Inline SQL)**:
   - **`src/app/api/exam-center/public-list/route.ts`**: Edge proxy route forwarding search query, state filter, and pagination parameters to the backend API.
   - **`API/src/routes/web/examCenter.routes.js`**: Registered public route `/api/web/exam-center/public-list`.
   - **`API/src/controllers/examCenter.controller.js`**: Added controller handler `getPublicList`.
   - **`API/src/services/examCenter.service.js`**: Added service method `getPublicExamCentresList` executing strictly via `EXAMCENTRE.sp_Public_GetExamCentresList`. Both the paginated results and active filter states are returned via multi-result-set stored procedure execution (`recordsets[0]` and `recordsets[1]`) with **zero inline SQL queries**.

4. **Database Stored Procedures (`EXAMCENTRE.sp_Public_GetExamCentresList` & `EXAMCENTRE.sp_Public_GetExamCentresStates`)**:
   - Stored procedure supporting parameterized `@Search`, `@State`, `@City`, `@PageNumber`, and `@PageSize`.
   - Employs `COUNT(DISTINCT ec.Id)` and indexed offset pagination for high performance.
   - Returns Result Set 1 (Exam Centres) and Result Set 2 (Distinct Active States) in a single atomic call.
   - Standalone patch script: `database/patch_v0.4.0_sp_Public_GetExamCentresList.sql`.

5. **Static Assets**:
   - Bundles `public/nts-logo-2026.webp` ensuring the official NTS logo renders cleanly in production.

---

## 2. File Manifest (v0.4.0)

### Frontend Public Page & Routing
```text
src/app/(public)/Exam_Centre_List/page.tsx
src/app/api/exam-center/public-list/route.ts
src/components/layout/navbar.tsx
```

### Backend API (Express)
```text
API/src/routes/web/examCenter.routes.js
API/src/controllers/examCenter.controller.js
API/src/services/examCenter.service.js
```

### Database Scripts
```text
database/patch_v0.4.0_sp_Public_GetExamCentresList.sql
database/02_stored_procedures.sql
```

### Public Static Assets
```text
public/nts-logo-2026.webp
```

### Release Documentation
```text
RELEASE_DOC.md
RELEASE_DOC.html
RELEASE_DOC.pdf
RELEASE_NOTES.md
```

---

## 3. Database Deployment Instructions

1. Connect to Microsoft SQL Server targeting the **`AMPWorld`** database:
   ```sql
   USE [AMPWorld];
   GO
   ```
2. Execute the standalone patch script:
   ```text
   database/patch_v0.4.0_sp_Public_GetExamCentresList.sql
   ```
3. Verification query:
   ```sql
   EXEC EXAMCENTRE.sp_Public_GetExamCentresList @PageNumber = 1, @PageSize = 5;
   ```

---

## 4. Application Deployment Instructions

1. Extract `AMP_NTS_Update_v0.4.0.zip` into your web application root directory.
2. In the `API/` directory, restart the Express API process (e.g. `pm2 restart amp-api`).
3. In the root Next.js project, rebuild and restart Next.js:
   ```bash
   npm run build
   pm2 restart amp-web
   ```
4. Verify the new page in your browser:
   - Navigate to `/Exam_Centre_List`
   - Test searching for a centre name, selecting a state from the dropdown, and verifying pagination.
   - Verify that **Exam Centres List** appears in the **About NTS** dropdown on the Navbar.
