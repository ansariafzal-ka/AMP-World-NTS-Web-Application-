# AMP NTS Web Application — Release Document

**Release Name:** NTS 2026 Official Results Coming Soon Page  
**Release Version:** v0.4.3  
**Release Date:** December 12, 2026  
**Target Application:** AMP National Talent Search (NTS) 2026 Web Application  

---

## 1. Executive Summary & Key Highlights (v0.4.3)

This release introduces the public **NTS 2026 Result** landing page (`/NTS_2026_Result`) displaying the official results announcement date ahead of the release of National Talent Search 2026 results.

### Key Highlights:
* **Dedicated Public Route (`/NTS_2026_Result`)**:
  * Styled with the official AMP NTS maroon gradient hero banner and luminous ambient accents.
  * **Official Badge:** `OFFICIAL RESULTS - NTS 2026`
  * **Main Title:** `National Talent Search 2026 Results Coming Soon`
  * **Announcement Notice:** `Results will be announced on 26 January 2027.`
  * Clean centered layout without result lookup tabs or input forms until results go live.
  * Includes the standard Navbar, **"About the AMP World App"** pre-footer section, and site Footer.
  * SEO page metadata configured (`NTS 2026 Result - Coming Soon | AMP National Talent Search`).
  * No changes made to the Navbar navigation menu.

---

## 2. File Manifest (v0.4.3 Patch)

```text
src/app/(public)/NTS_2026_Result/page.tsx
RELEASE_DOC.md
RELEASE_DOC.html
RELEASE_DOC.pdf
RELEASE_NOTES.md
```

---

## 3. Deployment Instructions

1. **Extract Patch Files:**
   Extract `AMP_NTS_2026_Result_Page_v0.4.3.zip` into the web application root directory to add `src/app/(public)/NTS_2026_Result/page.tsx`.

2. **Rebuild Application:**
   Run the Next.js production build:
   ```bash
   npm run build
   ```

3. **Restart Service:**
   Restart the Next.js production process:
   ```bash
   pm2 restart amp-web
   ```

4. **Verification:**
   * Navigate to `/NTS_2026_Result` in your browser.
   * Verify the badge (`OFFICIAL RESULTS - NTS 2026`), title (`National Talent Search 2026 Results Coming Soon`), and description (`Results will be announced on 26 January 2027.`).
   * Verify the **"About the AMP World App"** section and Footer render cleanly below the Hero section.
