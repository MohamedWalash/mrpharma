# Changelog

All notable changes to **MR.Pharma (PharmD Smart Hub)** are documented in this file.

## [Unreleased] — 2026-12-28

### Prolactin & Total PSA Clinical Notes Refinement
- **Neutral Arabic Prolactin Wording (`index.html`):** Replaced `هرمون الحليب` with **`هرمون البرولاكتين`** across `OCR_FIELD_LABELS` and `getProlactinClinicalNote()` so male patients never see "هرمون الحليب" in UI labels or reports. Existing gender awareness (pregnancy/lactation hidden for Male, shown only for Female) is preserved.
- **Elevation-Only Display Across All 4 Outputs (`index.html`):** Gated Prolactin and Total PSA clinical notes inside both `analyzeThyroid()` and `getClinicalResponses()` (covering live UI, Report modal, Printable/PDF, and WhatsApp exports):
  - **Prolactin:** Shown **only** when elevated above sex-specific upper limit (`> 18.0 ng/mL` Male, `> 29.0 ng/mL` Female, per `LAB_GENDER_RANGES.prolactin`).
  - **Total PSA (Male only):** Shown **only** when elevated (`>= 4.0 ng/mL`, matching `< 4.0 ng/mL` normal cutoff).
- **Regression Tests & CI (`tests/smoke-checks.js`, `.github/workflows/smoke-tests.yml`):** Updated `step9_prolactin_gender_aware_notes` fixture to elevated Prolactin (`45 ng/mL`), added `prolactin_psa_notes_elevation_gated_and_wording` covering normal vs elevated AR & EN outputs across all 4 surfaces (**65/65** smoke checks + **48/48** golden cases), and raised the CI minimum smoke-check threshold from `64` to **`65`**.

### Unread-Unit Guard Hardening & Interactive Unit Selector UI
- **Hard-Block Judgment on Unread Unit + Implausible Value (`index.html`):** Added `isFieldUnitUnread()` and `isFieldUnitUnverifiedBlocked()` helpers. When OCR reads a convertible analyte with an unread/unconfirmed unit AND a physiologically implausible value under the canonical default, live badges show a neutral warning (`Unit unverified — confirm unit` / `الوحدة غير مؤكدة — تأكد من الوحدة`) instead of Low/High, `readLabFieldsMap()` / module analyzers (`analyzeLipids`, `analyzeDiabetes`, `analyzeThyroid`, `analyzeVitaminD`, `analyzeChemistry`) pause judgment with an amber alert card, `collectReportData()` excludes the unverified field, and `generateReport()` remains blocked until confirmed or converted.
- **Prominent One-Click Bilingual Conversion CTA (`index.html`):** Added `buildSuggestedUnitConvertBtnHtml()` across inline field notices, module analyzer pause cards, OCR verify banners, and the OCR split-review drawer (`Is X in unit? (Convert to ~Y canon)` / `X دي unit؟ (تحويل إلى ~Y canon)`). Clicking converts transparently, refreshes open module analysis boxes to Normal, clears the review lock, and unlocks report generation.
- **Clearly Clickable Unit Selector & Unread Highlight (`index.html`):** Wrapped all 11 lab unit `<select>` toggles inside `.lab-unit-wrap` with a compact bilingual `.lab-unit-tag` (`الوحدة` / `Unit`), visible bordered pill tint, custom dropdown chevron, dark-mode styling, and an amber `.lab-unit-unread` warning highlight (`aria-invalid="true"`) whenever OCR failed to read the unit — clearing immediately on confirmation, manual edit, unit toggle, or conversion.
- **Conservative Multi-Line Unit Continuation (`index.html`):** Added `detectTrailingStandaloneUnitForBlock()` to capture standalone unit-only lines within the same multi-line PDF analyte row (stopping immediately at headers, footers, or neighboring analyte keywords) without leaking units across rows.
- **PWA, Synthetic Tests & CI (`sw.js`, `tests/smoke-checks.js`, `.github/workflows/smoke-tests.yml`):** Bumped `sw.js` caches `v18.6 → v18.7`. Added 3 100% synthetic regression checks (`step9_hard_guard_unread_unit_testosterone`, `step9_unit_selector_ui_and_unread_highlight`, `step9_hard_guard_unread_glucose_and_creatinine`) bringing the suite to **64/64** smoke checks + **48/48** golden cases, and raised the CI minimum smoke-check threshold to **`64`**.

### BiDi Numeric Ratio Isolation Fix
- **Atomic Numeric Ratios in Arabic RTL (`index.html`):** Updated `tokenAtom` in `formatBidiSafeHtml()` to keep numeric ratios (`\d+(?:\.\d+)?:\d+(?:\.\d+)?`, e.g., `4:1`, `7:1`, `14:1`, `1:1`) together inside a single `<span dir="ltr" style="unicode-bidi:isolate;">...</span>` element so ratios no longer render backwards (`1:7`, `1:14`) inside Co-amoxiclav hints and clavulanate warnings. Normal Arabic label colons (`الجرعة: 15 mg`, `الأصلي: 17.2 nmol/L`) and `_escHtml()` XSS escaping remain untouched.
- **Regression Test & CI (`tests/smoke-checks.js`, `.github/workflows/smoke-tests.yml`):** Added `bidi_numeric_ratios_atomic_in_arabic` covering `4:1`/`7:1`/`14:1`, label colons, XSS escaping, and live AR Co-amoxiclav UI (`#calcLiquidPresetHint` and high-dose warning), raising the CI minimum smoke-check threshold from `60` to **`61`** (golden cases remain `48`).

### Unified Lab Units System, Physiological Guard & Gender-Aware Notes (Step 9)
- **Centralized Conversion Table & Unit System (`data/clinical-rules.js`):** Expanded `OCR_UNIT_CONVERSIONS` and added `LAB_UNIT_SYSTEM` (all entries tagged with `source` & `lastReviewed: '2026-12'`) covering **11 analytes**: Vitamin D (`nmol/L ÷ 2.496 → ng/mL`), Total Testosterone (`nmol/L × 28.84 → ng/dL`), Creatinine (`µmol/L ÷ 88.4 → mg/dL`), Glucose FBS & RBS/PPBS (`mmol/L × 18.018 → mg/dL`), Total Cholesterol/LDL/HDL (`mmol/L × 38.67 → mg/dL`), Triglycerides (`mmol/L × 88.57 → mg/dL`, strictly separate from Cholesterol), Prolactin (`mIU/L` & `µIU/mL ÷ 21.2 → ng/mL`), and Urea/BUN (`Urea mmol/L × 6.006 = Urea mg/dL`, `× 2.801 = BUN mg/dL`, `Urea mg/dL ÷ 2.14 = BUN mg/dL`).
- **OCR / PDF Unit, Reference-Range Inference & Transparent Provenance (`index.html`):** Captures value + unit + printed reference range (`originalValue`, `originalUnit`, `printedRefRange`), supports `PPBS` and `Urea` labels, infers missing units **only** when the printed reference range is unambiguous for the active sex (e.g., `8.6–29.0` → `nmol/L` for Male Total Testosterone), and renders sanitized bilingual conversion provenance (`Original: X unit = Y canon` / `الأصلي: ...`) across review notices/banner, Report modal, Printable/PDF, and WhatsApp exports.
- **Physiological Plausibility Guard (`index.html`):** Detects likely unit mismatches (e.g., Male Testosterone `17.2` as `ng/dL`/unitless, Glucose `5.5`, Creatinine `88`, ambiguous Vitamin D `75`/`120`, Prolactin `> 150`, Urea `1.5–5.5`) without falsely judging values as abnormal; routes them into the Step 6 OCR review gate (`needsReview: true`) with a one-click bilingual conversion action while leaving Female Testosterone `17.2 ng/dL` unflagged.
- **Manual Unit Toggles & Privacy-Safe Preferences (`index.html`):** Added compact unit `<select>` toggles and live `#<field>UnitEquiv` readouts beside all 11 inputs (converting entered values visibly and storing **only** unit strings in `localStorage` key `pharmd_unit_prefs` — zero patient/health values persisted). Added all 11 `<field>Unit` selects to `SELECT_DEFAULTS` and synced OCR fills to canonical DOM unit to prevent double conversion.
- **Gender-Aware Prolactin Clinical Notes (`index.html`):** Added `getProlactinClinicalNote()` so pregnancy and lactation guidance is **hidden for Male** and shown only for Female across live UI, Report modal, Printable/PDF, and WhatsApp outputs (AR & EN).
- **PWA, Tests & CI (`sw.js`, `tests/smoke-checks.js`, `.github/workflows/smoke-tests.yml`):** Bumped `sw.js` caches `v18.5 → v18.6`, updated Step 7 Male Prolactin assertion, added **5** Step 9 regression checks (**60/60** smoke checks + **48/48** golden cases), and raised the CI minimum smoke-check assertion to `60`.

### Liquid-Dose Preset Menu UX Cleanup (Step 8)
- **Grouped Bilingual `<optgroup>` Headers (`index.html`):** Reorganized `#calcLiquidPreset` into 3 concise bilingual `<optgroup>` sections using `data-label-ar` / `data-label-en` (`مسكنات وخافض حرارة` / `Analgesics & Antipyretics`, `مضادات حيوية` / `Antibiotics`, `مخصص` / `Custom`), preserving all 14 `<option value="...">` IDs and default `paracetamol_120` unchanged.
- **Shortened Dropdown Labels (`index.html`):** Trimmed every option label to drug name + strength/regimen tag only (e.g., `أموكسكلاف 457` / `Co-amoxiclav 457`, `أموكسيسيلين 250 (قياسي)` / `Amoxicillin 250 (Standard)`, `أموكسيسيلين 250 (جرعة عالية)` / `Amoxicillin 250 (High-Dose)`), keeping all labels concise and readable on `360px` mobile screens in both AR (RTL) and EN (LTR).
- **Rich Regimen Summary Info Box (`index.html`):** Enhanced `syncLiquidDoseInputLabels()` so `#calcLiquidPresetHint` displays a bold regimen summary line (strength/clavulanate ratio `4:1`/`7:1`/`14:1`, `mg/kg/day` or `mg/kg/dose`, `q6h`/`q8h`/`q12h`/`q24h`, and adult/daily max) plus full clinical & minimum-age notes for antibiotics and a concise 1-line summary for antipyretics, sanitized via `formatBidiSafeHtml()`, and hidden for `custom`.
- **Zero Clinical/Logic Changes:** Dosing formulas, `LIQUID_DOSE_PRESETS` numeric rules, `data/clinical-rules.js`, `tests/smoke-checks.js` (**55/55**), `tests/golden-cases.js` (**48/48**), and `sw.js` remain completely untouched.

## [Unreleased] — 2026-12-27

### Expanded Lab Analytes: Hormones, MPV & Absolute WBC Differential (Step 7)
- **9 New Clinical Analytes (`data/clinical-rules.js`, `32 → 41` total; all tagged with `source` & `lastReviewed: '2026-12'`):**
  - **Prolactin (`hormoneProlactin`, `ng/mL`):** Sex-stratified adult ranges (Male `2.0–18.0`, Female non-pregnant `2.0–29.0 ng/mL`) with bilingual pregnancy/lactation note and automatic OCR unit conversion from `mIU/L` (`÷ 21.2`).
  - **Total PSA (`hormonePSA`, `ng/mL` / `µg/L`):** Male-specific `< 4.0 ng/mL` screening cutoff (`> 10.0` markedly elevated) with age-specific & non-cancer (BPH/prostatitis/manipulation) note; hidden/marked N/A for females.
  - **Total Testosterone (`hormoneTestosterone`, `ng/dL`):** Sex-stratified adult ranges (Male `300–1000`, Female `15–70 ng/dL`) with morning sample note and automatic OCR unit conversion from `nmol/L` (`× 28.84`).
  - **MPV (`anemiaMPV`, `fL`):** Standard adult range `7.5–11.5 fL`.
  - **Absolute WBC Differential (`×10³/µL` / `10^9/L` 1:1 equivalent):** ANC (`1.5–7.5`, flags `< 1.5` neutropenia & `< 0.5` severe neutropenia urgent alert), ALC (`1.0–4.0`), Monocytes (`0.2–0.8`), Eosinophils (`0.0–0.5`), and Basophils (`0.0–0.2`).
- **OCR Disambiguation & Unit Conversion (`index.html`, `data/clinical-rules.js`):** Added `OCR_UNIT_CONVERSIONS`, `convertOcrUnitIfSupported()`, and `10^9/L → ×10³/µL` normalization; strictly rejects `%` and bare ambiguous WBC differential lines into `excludedLines` (never mapped to absolute fields); excludes `Macroprolactin`, `Free PSA`, and `Free Testosterone`; removed `'fL'` and `'ng/dL'` from `GLOBAL_UNAMBIGUOUS_UNITS` and disabled `uniqueInModule` on `anemiaMCV` to prevent MCV↔MPV and Free T4↔Testosterone collisions. Surfaced conversion notes in `renderOcrVerifyBanner()`.
- **UI, Analyzers, Reports & Zero-Value Badge Fix (`index.html`):** Added bilingual inputs, `syncHormoneGenderUI()` for PSA visibility, live `updateBadge()` support (fixing `0` value handling for Eosinophils/Basophils/ANC), analyzer cards/gauges, `getReportReferenceBand()`, `getClinicalResponses()`, and `collectReportData()` rows preserving Step 6 `fieldId` OCR provenance tagging across modal, printable/PDF, and WhatsApp exports.
- **PWA, Tests & CI (`sw.js`, `tests/smoke-checks.js`, `.github/workflows/smoke-tests.yml`):** Bumped `sw.js` cache keys `v18.4 → v18.5` so offline clients refresh updated `data/clinical-rules.js`. Added 2 synthetic regression checks (`step7_new_analytes_ocr_and_units`, `step7_new_analytes_clinical_and_report`) bringing the suite to **55 smoke checks + 48 golden cases**, and raised the CI minimum smoke-check assertion to `55`.

### OCR Report Provenance Tagging & Pre-Report Review Gate (Step 6)
- **Pre-Report OCR Review Gate (`index.html`):** Added `isFieldOcrOrigin()`, `getUnreviewedOcrFields()`, `confirmOcrField()`, and `confirmAllOcrReviewFields()`. `generateReport()` now checks for populated, valid lab fields still flagged as unreviewed in `ocrFieldMeta` and blocks report generation with a clear bilingual AR/EN notice listing the count and field names/values while expanding the OCR Review drawer for quick action. Manually editing a flagged field OR explicitly confirming it clears the review lock immediately.
- **OCR Review UI Confirm Controls (`index.html`):** Added safe `data-*` per-field `✓ Confirm` / `✓ تأكيد` and bulk `✓ Confirm All Flagged` / `✓ تأكيد كل القيم المعلّمة` controls inside `buildOcrSplitReviewHtml()` and `renderOcrVerifyBanner()`, plus refreshed `global` split-review mode on manual input edits.
- **Provenance Tagging Across All Report Outputs (`index.html`):** Added `getOcrProvenanceLabel()` / `buildOcrProvenanceTagHtml()` and passed `fieldId` into all 32 `pushRow()` calls inside `collectReportData()` to set `fromOcr` and `ocrReviewed`. OCR-origin values (even after confirmation, unless manually edited/cleared) now render a sanitized bilingual badge (`[OCR]` / `مستخرج آلياً (OCR)`) via `_escHtml()` / `formatBidiSafeHtml()` in the Report modal (`generateReport()`), Printable/PDF report (`buildPrintableReportBody()` and `_doEnglishVectorPdf()`), and WhatsApp export text (`extractTextFromReport()`). Manually entered values never receive the OCR tag.
- **Regression Test & CI (`tests/smoke-checks.js`, `.github/workflows/smoke-tests.yml`):** Added `ocr_report_review_gate_and_provenance_tags` (side-effect free, covering AR & EN gating, confirm unlock, manual edit unlock, and modal/printable/WhatsApp tagging) bringing the suite to **53 smoke checks + 48 golden cases**, and raised the CI minimum smoke-check assertion from `52` to `53`.

### Externalized Clinical Rules & Reference Thresholds (Step 5)
- **External Data Layer (`data/clinical-rules.js`, `77,048` bytes):** Extracted all clinical rule tables and lab reference thresholds verbatim from `index.html` into `./data/clinical-rules.js`, exposed both as legacy top-level globals (zero caller breakage) and on `window.PHARMD_CLINICAL_RULES` (`version: '1.0.0'`, `lastReviewed: '2026-12'`), with **zero** numeric cutoff, drug pair, severity, or AR/EN wording changes:
  - **50** drug-drug interaction rules (`MED_INTERACTION_RULES`), each enriched with `severity`, `source`, and `lastReviewed`.
  - **8** single-medication special timing/spacing rules (`MED_SPECIAL_TIMING_RULES`), each enriched with `severity`, `source`, and `lastReviewed`.
  - **3** severity metadata definitions (`MED_SEVERITY_META`).
  - **8** lab-medication cross-alert rules (`LAB_MED_ALERT_RULES` + `LAB_MED_ALERT_FIELD_IDS`, 10 field IDs), each enriched with `severity`, `source`, and `lastReviewed`.
  - **32** OCR plausibility validation ranges (`OCR_RANGES` + `OCR_RANGES_META` with `unit`, `source`, `lastReviewed`).
  - **7** sex-stratified lab reference ranges (`LAB_GENDER_RANGES` for `male` and `female`), each enriched with `source` and `lastReviewed`.
  - **24** top-level clinical threshold/tier definitions (`LAB_CLINICAL_THRESHOLDS`, covering **26** analyte definitions including `diabetes.fbs`, `diabetes.hba1c`, and `diabetes.rbs`), each enriched with `source` and `lastReviewed`.
- **Synchronous Load & Size Reduction (`index.html`):** Added `<script src="./data/clinical-rules.js"></script>` synchronously before the main inline application `<script>`, removed duplicated inline tables, and wired `getGenderRanges()`, `evaluateLdlStatus()`, `evaluateDiabetesStatus()`, `evaluateFerritinStatus()`, `evaluateMcvStatus()`, `getStatusBadge()`, and `evaluateLabMedicationAlerts()` to consume the externalized data. Reduced `index.html` by **`62,758` bytes** (`948,601` → `885,843` bytes).
- **Offline PWA Precaching (`sw.js`):** Added `'./data/clinical-rules.js'` to `CORE_ASSETS` and bumped `CORE_CACHE` and `RUNTIME_CACHE` from `v18.3` to **`v18.4`**.

### Pediatric Antibiotic Dosing Presets & Safety Guards (Step 4)
- **Pediatric Antibiotic Suspension Presets (`LIQUID_DOSE_PRESETS` in `index.html`):** Added 9 explicit presets organized under `<optgroup>` headers while keeping existing antipyretic presets (`paracetamol_120`, `paracetamol_250`, `paracetamol_drops`, `ibuprofen_100`) and default (`paracetamol_120`, no silent default antibiotic) untouched:
  - **Amoxicillin:** `125 mg/5 mL` & `250 mg/5 mL` standard (`40–50 mg/kg/day` `q8h`/`q12h`, adult max `1500 mg/day`), plus `250 mg/5 mL` high-dose AOM (`80–90 mg/kg/day` `q12h`, adult max `3000 mg/day`).
  - **Co-amoxiclav (amoxicillin component only):** `156 mg/5 mL` (`125/31.25`, `4:1`, `q8h`, max `1500 mg/day`), `228 mg/5 mL` (`200/28.5`, `7:1`, `q12h`, max `1750 mg/day`), `457 mg/5 mL` (`400/57`, `7:1`, `q12h`, max `1750 mg/day`), and `600/42.9 mg/5 mL` (`14:1` Augmentin ES high-dose, `80–90 mg/kg/day` `q12h`, max `3000 mg/day`).
  - **Azithromycin:** `200 mg/5 mL` (`10 mg/kg/day` `q24h` × 3 days, 5-day alternative noted, max `500 mg/day`, minimum age `≥ 6 months` note).
  - **Cefixime:** `100 mg/5 mL` (`8 mg/kg/day` `q24h` or `q12h`, max `400 mg/day`, minimum age `≥ 6 months` note).
- **Clinical Safety Guards (`calculateLiquidDoseMetrics` & `runLiquidDoseCalculator`):** Added non-blocking daily `mg/kg/day` calculation & frequency-interval validation (`q8h`/`q12h`/`q24h`), Co-amoxiclav daily clavulanate calculation with a prominent `danger` warning when `4:1`/`7:1` is used at high dose (`> 45 mg/kg/day`, clavulanate `> 10 mg/kg/day` severe diarrhea risk recommending `14:1` ES), adult daily ceiling alerts, weight `≥ 40 kg` alerts, and preserved implausible weight (`< 2 kg` / `> 80 kg`) warnings — always displaying calculated values without silent capping or conversion. All bilingual AR/EN strings and alerts are sanitized via `_escHtml()` / `formatBidiSafeHtml()`, and antibiotic results include a concise bilingual physician/pharmacist verification disclaimer.
- **Expanded Golden Suite & CI (`tests/golden-cases.js`, `.github/workflows/smoke-tests.yml`):** Added 14 hand-verified pediatric antibiotic golden cases (**34 → 48 total**) and raised the CI minimum golden-case assertion from `34` to `48`.

### Multi-Page Lab PDF Extraction & `Hb`/`HbA1c` Fix (Step 3)
- **PDF Page Deduplication Before Cap (`index.html`):** Added `normalizePdfPageTextForDedup()`, `computePdfPageTextSignature()`, and `createPdfPageDeduplicator()` to normalize selectable-text pages (stripping variable page counters and print timestamps) and skip duplicate section pages before applying the page cap. Empty/image-only scanned pages (`< 30` alphanumeric chars) are never deduplicated against each other prior to OCR fallback.
- **Unique-Page Cap & Honest UI Reporting (`index.html`):** Raised `MAX_PDF_PAGES` from `6` to `20` unique pages (with a `MAX_PDF_SCAN_PAGES = 100` safety ceiling for pathological duplicates), updated `extractLabTextFromPdf()` and `renderGlobalLabUploadSummary()` / `handleOCR()` to report unique pages processed, duplicate pages skipped, and honest unique-page truncation notices (`truncatedPages`), while keeping `sw.js`, calculators, and clinical thresholds untouched.
- **`Hb` vs `HbA1c` Disambiguation (`index.html`):** Added `maskHbA1cTokensForHb()`, cleaned up `OCR_KEYWORDS.anemia` (`hb`), tightened `OCR_FIELD_EXCLUSIONS.anemiaHb`, and updated `extractOcrLocalLabelContext()` so `Hb` lines are never falsely excluded as near-misses against `HbA1c` (both extract cleanly on separate lines, multi-page reports, or same-line PDF-reconstructed rows).
- **Synthetic Regression Tests & CI (`tests/smoke-checks.js`, `.github/workflows/smoke-tests.yml`):** Added 2 synthetic regression checks (`ocr_multipage_pdf_dedup_and_cap` and `ocr_hb_vs_hba1c_distinction`, zero real patient data) bringing the suite to **52 smoke checks + 34 golden cases**, and raised the CI minimum smoke-check assertion to `52`.

## [Unreleased] — 2026-12-24

### Unit & Special-Population Calculator Guards (Step 2)
- **Liquid Dose (`calculateLiquidDoseMetrics`):** Added an implausible weight guard (`weight < 2 kg` or `> 80 kg`) emitting a bilingual AR/EN warning asking to confirm `kg` (not `lb`) without silent conversion, while preserving the existing ibuprofen `< 7 kg` age precaution.
- **Renal Function (`calculateRenalFunction` + `runRenalCalculator`):** Added non-blocking bilingual sanity warnings for weight outside `30–250 kg`, height outside `100–240 cm`, `SCr > 20 mg/dL` (possible `µmol/L` unit mismatch), and age `> 100` (approximate estimate warning), rendered in a prominent `.calc-guard-warning` banner above KPI results while keeping `age < 18` blocked (`null`).
- **Corrected Calcium (`calculateCorrectedCalciumMetrics` + `runCorrectedCalciumCalculator`):** Added a bilingual warning for `total Ca > 20 mg/dL` (possible `mmol/L` or unit error) and surfaced both total-Ca and albumin `possibleUnitMismatch` warnings prominently in a top `.calc-guard-warning` banner without duplicating them below.
- **Special Populations Notice:** Added one concise bilingual line to both renal and corrected-calcium result cards noting that equations and reference ranges are adult-based and pregnancy/children require specialist ranges.
- **Expanded Golden Suite & CI (`tests/golden-cases.js`, `.github/workflows/smoke-tests.yml`):** Added 11 new guard golden cases (**23 → 34 total**) and raised the CI minimum golden-case assertion to `34`.

### Clinical Calculator Golden Cases & CI Coverage
- **Golden Test Suite (`tests/golden-cases.js`):** Added 23 baseline known-value clinical golden cases covering `calculateLiquidDoseMetrics()` (+ `LIQUID_DOSE_PRESETS`, 8 cases), `calculateRenalFunction()` (CKD-EPI 2021, Cockcroft-Gault 1976, SI `µmol/L` parity, age 17/18 boundaries, Devine IBW/AdjBW, and invalid inputs — 9 cases), and `calculateCorrectedCalciumMetrics()` (Payne 1973, `g/L` parity, unit-mismatch flag, and invalid inputs — 6 cases). Each case carries `name`, `inputs`, `expected`, float `tolerance`, and a one-line clinical reference.
- **Debug-Only Loading:** Extended the `?debug=1` loader in `index.html` and `runPharmDSmokeChecks()` in `tests/smoke-checks.js` to load and execute `runClinicalGoldenCases()` alongside the 50 smoke checks without affecting production loads or `sw.js` precaching.
- **CI Workflow (`.github/workflows/smoke-tests.yml`):** Extended the headless Chromium workflow to assert `tests/golden-cases.js` is never fetched or defined in production and that all **50 smoke checks + 23 clinical golden cases** pass on `dev` pushes and PRs to `main`.

## [Unreleased] — 2026-12-16

### Testing & CI Automation (Audit Batch 2)
- **Externalized Smoke Suite (`tests/smoke-checks.js`):** Extracted the 50-check `runPharmDSmokeChecks()` suite out of production `index.html` into `./tests/smoke-checks.js` (`window.runPharmDSmokeChecks`) loaded on demand only when `?debug=1` is present, reducing `index.html` by `121,997` bytes (`1,020,504` → `898,507` bytes) while excluding test code from `sw.js` precaching.
- **GitHub Actions CI (`.github/workflows/smoke-tests.yml`):** Added automated headless Chromium verification on pushes to `dev` and PRs targeting `main`, verifying both clean production loads (`0` `pageerror`s, `typeof window.runPharmDSmokeChecks === 'undefined'`) and `?debug=1` smoke checks (`50/50` passing).

### Security & Cleanliness Hardening (Audit Batch 1)
- **WhatsApp Share Hardening:** Consolidated all 5 `wa.me` share calls into `_openWhatsAppUrl()` passing `'noopener,noreferrer'` while preserving `confirmWhatsAppPatientPrivacy()` gating on every share flow.
- **CDN Fallback SRI:** Added verified `SHA-384` `integrity` hashes and `crossOrigin="anonymous"` to `EXTERNAL_LIB_CONFIG` and `_loadScriptOnce()` for all 4 `cdnjs.cloudflare.com` `<script>` fallback bundles (`tesseract.js`, `pdf.js`, `jspdf`, `html2canvas`).
- **Safe `data-*` Attribute Bindings:** Replaced inline-JS string interpolation inside HTML event attributes with `data-*` attributes in `renderOcrVerifyBanner`, `buildOcrSplitReviewHtml`, `renderGlobalLabUploadSummary`, and `showDrugInfo`.
- **Dead Code & Storage Cleanup:** Removed unused `shareReport()`, `applyGenderTheme()`, and `buildReportFilename()`; aligned `clearAllReminders()` to remove `localStorage.reminders` via `_safeStorageRemove()`.
- **Offline OCR Runtime Caching:** Added `tessdata.projectnaptha.com` to `CACHEABLE_CDN_HOSTS` in `sw.js` and bumped `CORE_CACHE` / `RUNTIME_CACHE` to `v18.3`.

## [Unreleased] — 2026-12-15

### Branding & PWA Icons
- **Full-Bleed App Icon Fix:** Replaced `icons/icon-192.png`, `icons/icon-512.png`, and `icons/icon-maskable-512.png` with full-bleed versions to remove white corners on Android home-screen icons, and bumped `sw.js` cache keys to `v18.2`.

## [Unreleased] — 2026-12-14

### Branding & PWA Icons
- **New MR.Pharma App Icon (M Capsule with Blood Drop):** Added PNG icon assets under `./icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`), replaced the base64-embedded icon in `manifest.json` and `index.html` (`favicon` and `apple-touch-icon`), precached all icon assets in `sw.js` (bumping cache keys to `v18.1`), and updated `security_pwa_icon_hygiene` in `runPharmDSmokeChecks()`.

## [v18] — 2026-12-12

### Stabilization, Privacy & Accessibility Hardening (51 Updates Baseline)
- **Offline PDF.js 3.11.174 Bundling:** Added official `pdf.min.js` and `pdf.worker.min.js` (`3.11.174`) under `./vendor/` and registered both in `LOCAL_VENDOR_ASSETS` inside `sw.js` (`CORE_CACHE = 'pharmd-smart-hub-v18'`) so `loadPdfJs()` and `extractLabTextFromPdf()` operate 100% offline.
- **Version Unification & Legacy Cleanup:** Unified version identifiers across `index.html` (HTML comment, header `#appVersionBadge`, footer, inline `file://` manifest fallback), `manifest.json` (`18.0.0`), and `sw.js` (`v18`), and removed the unused legacy `patch.js`.
- **Local-First Privacy Controls:**
  - Added a bilingual local-first privacy notice (`#localPrivacyNotice`) explaining that lab values, medications, and reminders remain strictly on-device.
  - Added the **"Erase All My Data" / "مسح كل بياناتي"** button (`eraseAllLocalData()`) in both the dashboard and footer with explicit bilingual confirmation, wiping `savedMeds`, `reminders`, `pharmd_lang`, `pharmdDarkMode`, and session `pharmGender` while resetting active UI inputs.
  - Hardened `confirmWhatsAppPatientPrivacy()` so every external WhatsApp sharing action (`shareWhatsApp`, `shareReportPdfWhatsApp`, `sharePatientDosingWhatsApp`) requires explicit bilingual user confirmation before opening `wa.me`.
- **Accessibility & Mobile UX:**
  - Removed `user-scalable=no` and `maximum-scale=1.0` from `<meta name="viewport">` to restore mobile pinch-to-zoom.
  - Bound all 41 previously unlinked `<label>` elements via `for="..."` / `id="..."` across Lipids, Diabetes, CBC, Uric Acid, Thyroid, Vitamins & Minerals, Renal/Liver/Electrolytes, Cycle, and Medications/Reminders.
  - Added bilingual `aria-label` attributes (`data-aria-ar` / `data-aria-en` synced in `applyLanguage()`) for unit selects, file/camera inputs, language toggle, and modal close buttons.
  - Refined mobile header layout (`<= 640px`) into a single non-overlapping row by hiding `#headerSubtitle` on small screens, switching theme and language toggles to compact icon-only controls (preserving `aria-label`s), keeping `#appVersionBadge` beside `<h1>MR.Pharma</h1>`, and preserving sticky `.nav-tabs` top offset across AR/EN viewports (`360–430px`).
- **OCR, CBC & Diagnostic Enhancements:**
  - Multi-image batch lab report upload (up to 6 photos) and global PDF parsing.
  - Canvas-based `preprocessImageForOcr()` preprocessing pipeline for improved Tesseract.js recognition.
  - `pairSplitCbcColumnsFallback()` for split-column CBC lab reports, decimal-drop review flagging, and 11 bilingual CBC layman hints (`CBC_LAYMAN_HINTS`).
  - Added `v18_privacy_a11y_version_hardening` contract check to `runPharmDSmokeChecks()`.

## [v13 – v17] — 2026

### Core Clinical Platform, Offline PWA & Exports
- **32-Parameter Clinical Lab Engine (`OCR_RANGES`):** Bilingual (Arabic RTL / English LTR) reference interpretation and visual range gauges across 7 modules (Lipids, Diabetes, CBC & Iron Stores, Uric Acid, Thyroid, Vitamins & Minerals, and Renal/Liver/Electrolytes).
- **54-Drug Interaction & Timing Engine (`medicationDB`):** Specialty-grouped medication selector, saved medication list, drug-drug/drug-lab interaction alerts, dosing timing guidance, and patient-friendly WhatsApp dosing templates.
- **Clinical Pharmacy Calculators:** Weight-based liquid/suspension dosing, BMI, Renal Function (`eGFR` CKD-EPI 2021 & Cockcroft-Gault `CrCl` with IBW/AdjBW), and Albumin-Corrected Calcium.
- **Offline Vendor Bundles & Service Worker:** Bundled `jsPDF 2.5.1`, `html2canvas 1.4.1`, and `Tesseract.js 5.0.4` under `./vendor/` with `_loadLibraryWithFallback()` and `sw.js` stale-while-revalidate caching.
- **Bilingual Safety & Session Integrity:** Full `applyLanguage('ar' | 'en')` switching, `_escHtml()` and `formatBidiSafeHtml()` XSS/BiDi sanitization, `userEdited` manual-edit protection, `startNewPatientSession()` reset, lock-screen-safe medication reminders, compact PDF/print pagination, and `runPharmDSmokeChecks()` automated test suite.
