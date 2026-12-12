# AMP NTS Web Application — Release Document

**Release Name:** Home Hero Section Month Names Format Update  
**Release Version:** v0.4.2  
**Release Date:** November 17, 2026  
**Target Application:** AMP National Talent Search (NTS) 2026 Web Application  

---

## 1. Executive Summary & Key Highlights (v0.4.2)

This maintenance release standardizes the date formatting within the **Important Dates** section on the Home Page Hero component, expanding abbreviated month names (`Sep` and `Dec`) to their official full month names (`September` and `December`).

### Updated Date Formats:
* **Registration Open Date:** **Monday, 21 September 2026** *(expanded from "21 Sep 2026")*
* **Registration Close Date:** **Monday, 07 December 2026** *(expanded from "07 Dec 2026")*

All other dates and milestone entries remain unchanged and aligned with the official v0.4.1 schedule:
* **New Exam Date:** Saturday, 19th December 2026
* **Hall Ticket Release:** Monday, 14th December 2026
* **Result Declaration:** Tuesday, 26th January 2027

---

## 2. File Manifest (v0.4.2 Patch)

```text
src/components/ui/hero-section.tsx
RELEASE_DOC.md
RELEASE_DOC.html
RELEASE_DOC.pdf
RELEASE_NOTES.md
```

---

## 3. Deployment Instructions

1. **Extract Patch Files:**
   Extract `AMP_NTS_Hero_Month_Names_Update.zip` into the web application root directory to replace `src/components/ui/hero-section.tsx`.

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
   * Open the homepage `/` and verify under the **Important Dates** hero card:
     * `Monday, 21 September 2026`
     * `Monday, 07 December 2026`
