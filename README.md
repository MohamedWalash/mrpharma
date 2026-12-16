# MR.Pharma — PharmD Smart Hub (`v18`)

Bilingual (**Arabic RTL** / **English LTR**) Progressive Web App (PWA) for clinical pharmacy lab interpretation, medication interaction & dosing-timing checks, clinical calculators, and offline OCR/PDF report parsing.

## Product Overview

- **32 Lab Parameters (`OCR_RANGES`) across 7 Panels:**
  - Lipids (`Total Cholesterol`, `LDL`, `HDL`, `Triglycerides`)
  - Diabetes (`FBS`, `HbA1c`, `RBS`)
  - Complete Blood Count & Iron Stores (`Hemoglobin`, `Hematocrit`, `RBC`, `MCV`, `MCH`, `MCHC`, `RDW-CV`, `WBC`, `Platelets`, `Ferritin`, `Serum Iron`)
  - Uric Acid (gender-aware reference ranges)
  - Thyroid (`TSH`, `Free T4`)
  - Vitamins & Minerals (`Vitamin D`, `Vitamin B12`, `Magnesium`)
  - Renal, Liver & Electrolytes (`Na⁺`, `K⁺`, `BUN`, `Serum Creatinine`, `ALT`, `AST`, `Serum Albumin`, `CRP`)
- **54-Drug Interaction & Timing Engine (`medicationDB`):** Drug monographs, interaction alerts, meal-timing guidance, and patient-friendly WhatsApp dosing templates.
- **4 Clinical Pharmacy Calculators:** Weight-based Liquid/Suspension Dosing, BMI, Renal Function (`eGFR` CKD-EPI 2021 & Cockcroft-Gault `CrCl`), and Albumin-Corrected Calcium, plus Menstrual Cycle tracking.
- **100% Client-Side Offline OCR & PDF Parsing:**
  - Multi-image batch upload (up to 6 photos) with canvas preprocessing (`preprocessImageForOcr`) and split-column CBC fallback (`pairSplitCbcColumnsFallback`).
  - `_loadLibraryWithFallback()` loads local bundles from `./vendor/` first before any CDN fallback, and `sw.js` (`v18`) precaches all core and vendor assets for offline PWA use:

| File | Library & Version | Purpose |
| --- | --- | --- |
| `./vendor/jspdf.umd.min.js` | jsPDF `2.5.1` | Arabic/English PDF export & English vector PDF fallback |
| `./vendor/html2canvas.min.js` | html2canvas `1.4.1` | Native RTL/LTR HTML-to-PDF rendering |
| `./vendor/tesseract.min.js` | Tesseract.js `5.0.4` | Client-side lab image OCR |
| `./vendor/pdf.min.js` | PDF.js `3.11.174` | Offline PDF lab report text extraction |
| `./vendor/pdf.worker.min.js` | PDF.js Worker `3.11.174` | Local background worker for offline PDF.js |

## Local Development & Testing

Because Service Workers (`sw.js`), Web Workers (`pdf.worker.min.js`), and `manifest.json` require an `http://localhost` or `https://` origin, serve the repository over a local static server rather than `file://`:

```powershell
# Using Python 3 from the repository root:
python -m http.server 8765 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8765/index.html?debug=1` in Chrome/Edge to load `./tests/smoke-checks.js` on demand (skipped on normal production loads) and run the built-in non-intrusive 50-check diagnostic suite in DevTools Console:

```js
runPharmDSmokeChecks();
```

GitHub Actions ([`.github/workflows/smoke-tests.yml`](.github/workflows/smoke-tests.yml)) also runs this full 50-check suite automatically in headless Chromium on every push to `dev` and pull request targeting `main`.

To verify offline PDF parsing:
1. Open DevTools **Network** tab and switch throttling to **Offline** (after initial page load or with `./vendor/` served locally).
2. Upload a lab PDF via **Upload Full Lab Report** (`loadPdfJs()` initializes `./vendor/pdf.min.js` and `./vendor/pdf.worker.min.js` without external network calls).

## Privacy & Local-First Data Architecture

- **Zero Server Uploads:** All lab entries, OCR/PDF extraction, medication selections, and reminders run locally in your browser.
- **Local Device Storage Only:** Only `savedMeds`, `reminders`, `pharmd_lang`, and `pharmdDarkMode` are stored in `localStorage` (plus session-only `pharmGender` in `sessionStorage`). Patient names are never persisted to `localStorage` and are omitted from OS/lock-screen reminder notifications.
- **Full Data Wipe Control:** Click **"Erase All My Data" / "مسح كل بياناتي"** (`eraseAllLocalData()`) on the dashboard or footer to permanently clear all local storage keys and reset active fields.
- **External Sharing Warning:** WhatsApp sharing actions (`shareWhatsApp`, `shareReportPdfWhatsApp`, `sharePatientDosingWhatsApp`) display a bilingual privacy confirmation warning before opening `wa.me`.
- **Medical Disclaimer:** For educational and clinical decision-support awareness only; does not replace physician or pharmacist consultation.

## Git Workflow & Netlify Configuration Rules

- **Branching Model:**
  - `dev`: Active development branch for small, atomic commits (`feat(...)`, `fix(...)`, `chore(...)`, `docs(...)`). **Never triggers production builds.**
  - `main`: Protected release branch. Updated **only** via reviewed Pull Requests from `dev` → `main`.
- **Recommended Netlify Dashboard Settings (Manual Setup):**
  - **Production branch:** `main`
  - **Branch deploys:** `None` (Deploy only the production branch)
  - **Deploy Previews:** `Disabled` (or "None" for automatic PR previews) so daily pushes and PRs on `dev` do not consume build minutes until merged to `main`.

## License

Licensed under the [MIT License](LICENSE).
