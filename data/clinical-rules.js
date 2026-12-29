// ===== MR.PHARMA CLINICAL RULES & REFERENCE THRESHOLDS (v1.0.0) =====
// Externalized data layer loaded synchronously before inline application logic in index.html
// and precached in sw.js (CORE_ASSETS) for 100% offline availability.
// Zero clinical threshold, drug pair, severity, or bilingual wording changes from v18 baseline.
// Every rule/threshold entry carries structured metadata: source, lastReviewed ('2026-12'),
// and severity (where applicable).

// ── 1. OCR Plausibility Validation Ranges (32 analytes) ──────────────────────
var OCR_RANGES = {

    lipidTotal:    [50,   600],
    lipidLDL:      [10,   500],
    lipidHDL:      [5,    150],
    lipidTG:       [20,   1500],
    diabetesFBS:   [30,   800],
    diabetesHbA1c: [3,    20],
    diabetesRBS:   [30,   800],
    anemiaHb:      [3,    25],
    anemiaHct:     [10,   70],
    anemiaRBC:     [1.5,  9.0],
    anemiaMCV:     [40,   150],
    anemiaMCH:     [15,   45],
    anemiaMCHC:    [24,   42],
    anemiaRDW:     [8,    35],
    anemiaWBC:     [0.5,  100],
    anemiaPLT:     [10,   1500],
    anemiaFerritin:[1,    2000],
    anemiaIron:    [10,   400],
    uricValue:     [0.5,  20],
    thyroidTSH:    [0.001,100],
    thyroidT4:     [0.1,  10],
    vitaminD:      [1,    300],
    vitaminB12:    [50,   2500],
    mineralMg:     [0.5,  10],
    chemSodium:    [100,  180],
    chemPotassium: [1.5,  9.0],
    chemBUN:       [1,    180],
    chemCreatinine:[0.1,  25],
    chemALT:       [1,    3000],
    chemAST:       [1,    3000],
    chemAlbumin:   [1.0,  7.0],
    chemCRP:             [0.1,  500],
    hormoneProlactin:    [0.5,  500],
    hormonePSA:          [0.01, 200],
    hormoneTestosterone: [2,    2500],
    anemiaMPV:           [4.0,  20.0],
    anemiaANC:           [0.0,  80.0],
    anemiaALC:           [0.0,  80.0],
    anemiaMonocytes:     [0.0,  20.0],
    anemiaEosinophils:   [0.0,  30.0],
    anemiaBasophils:     [0.0,  5.0]

};

var OCR_RANGES_META = {
    lipidTotal:     { unit: 'mg/dL',     source: 'ACC/AHA',                     lastReviewed: '2026-12' },
    lipidLDL:       { unit: 'mg/dL',     source: 'ACC/AHA',                     lastReviewed: '2026-12' },
    lipidHDL:       { unit: 'mg/dL',     source: 'ACC/AHA',                     lastReviewed: '2026-12' },
    lipidTG:        { unit: 'mg/dL',     source: 'ACC/AHA / Endocrine Society', lastReviewed: '2026-12' },
    diabetesFBS:    { unit: 'mg/dL',     source: 'ADA',                         lastReviewed: '2026-12' },
    diabetesHbA1c:  { unit: '%',         source: 'ADA',                         lastReviewed: '2026-12' },
    diabetesRBS:    { unit: 'mg/dL',     source: 'ADA',                         lastReviewed: '2026-12' },
    anemiaHb:       { unit: 'g/dL',      source: 'WHO',                         lastReviewed: '2026-12' },
    anemiaHct:      { unit: '%',         source: 'WHO / UpToDate',              lastReviewed: '2026-12' },
    anemiaRBC:      { unit: '×10⁶/µL',   source: 'UpToDate',                    lastReviewed: '2026-12' },
    anemiaMCV:      { unit: 'fL',        source: 'BSH / UpToDate',              lastReviewed: '2026-12' },
    anemiaMCH:      { unit: 'pg',        source: 'BSH / UpToDate',              lastReviewed: '2026-12' },
    anemiaMCHC:     { unit: 'g/dL',      source: 'BSH / UpToDate',              lastReviewed: '2026-12' },
    anemiaRDW:      { unit: '%',         source: 'BSH / UpToDate',              lastReviewed: '2026-12' },
    anemiaWBC:      { unit: '×10³/µL',   source: 'UpToDate',                    lastReviewed: '2026-12' },
    anemiaPLT:      { unit: '×10³/µL',   source: 'ISTH / UpToDate',             lastReviewed: '2026-12' },
    anemiaFerritin: { unit: 'ng/mL',     source: 'WHO / BSH',                   lastReviewed: '2026-12' },
    anemiaIron:     { unit: 'µg/dL',     source: 'BSH / UpToDate',              lastReviewed: '2026-12' },
    uricValue:      { unit: 'mg/dL',     source: 'ACR',                         lastReviewed: '2026-12' },
    thyroidTSH:     { unit: 'mIU/L',     source: 'ATA',                         lastReviewed: '2026-12' },
    thyroidT4:      { unit: 'ng/dL',     source: 'ATA',                         lastReviewed: '2026-12' },
    vitaminD:       { unit: 'ng/mL',     source: 'Endocrine Society',           lastReviewed: '2026-12' },
    vitaminB12:     { unit: 'pg/mL',     source: 'BSH / UpToDate',              lastReviewed: '2026-12' },
    mineralMg:      { unit: 'mg/dL',     source: 'UpToDate',                    lastReviewed: '2026-12' },
    chemSodium:     { unit: 'mmol/L',    source: 'KDIGO / UpToDate',            lastReviewed: '2026-12' },
    chemPotassium:  { unit: 'mmol/L',    source: 'KDIGO / UpToDate',            lastReviewed: '2026-12' },
    chemBUN:        { unit: 'mg/dL',     source: 'KDIGO / UpToDate',            lastReviewed: '2026-12' },
    chemCreatinine: { unit: 'mg/dL',     source: 'KDIGO',                       lastReviewed: '2026-12' },
    chemALT:        { unit: 'U/L',       source: 'AASLD / UpToDate',            lastReviewed: '2026-12' },
    chemAST:        { unit: 'U/L',       source: 'AASLD / UpToDate',            lastReviewed: '2026-12' },
    chemAlbumin:    { unit: 'g/dL',      source: 'KDIGO / UpToDate',            lastReviewed: '2026-12' },
    chemCRP:             { unit: 'mg/L',    source: 'NICE / UpToDate',         lastReviewed: '2026-12' },
    hormoneProlactin:    { unit: 'ng/mL',   source: 'Endocrine Society',       lastReviewed: '2026-12' },
    hormonePSA:          { unit: 'ng/mL',   source: 'AUA / EAU',               lastReviewed: '2026-12' },
    hormoneTestosterone: { unit: 'ng/dL',   source: 'AUA / Endocrine Society', lastReviewed: '2026-12' },
    anemiaMPV:           { unit: 'fL',      source: 'BSH / UpToDate',          lastReviewed: '2026-12' },
    anemiaANC:           { unit: '×10³/µL', source: 'BSH / UpToDate',          lastReviewed: '2026-12' },
    anemiaALC:           { unit: '×10³/µL', source: 'BSH / UpToDate',          lastReviewed: '2026-12' },
    anemiaMonocytes:     { unit: '×10³/µL', source: 'BSH / UpToDate',          lastReviewed: '2026-12' },
    anemiaEosinophils:   { unit: '×10³/µL', source: 'BSH / UpToDate',          lastReviewed: '2026-12' },
    anemiaBasophils:     { unit: '×10³/µL', source: 'BSH / UpToDate',          lastReviewed: '2026-12' }
};

// ── 2. Sex-Stratified Reference Ranges (7 analytes) ──────────────────────────
var LAB_GENDER_RANGES = {
    male: {
        hb:         { danger: 13.0, warning: 13.5, min: 10,  max: 17.5, rangeText: '13.0–17.5', source: 'WHO',            lastReviewed: '2026-12' },
        hct:        { danger: 39,   warning: 39,   min: 30,  max: 54,   rangeText: '39–54%',    source: 'WHO / UpToDate', lastReviewed: '2026-12' },
        hdl:        { min: 40,      optimal: 60,                        rangeText: '≥40',       source: 'ACC/AHA',        lastReviewed: '2026-12' },
        rbc:        { min: 4.5,     max: 5.9, scaleMin: 3.0, scaleMax: 7.0, rangeText: '4.5–5.9', source: 'UpToDate',     lastReviewed: '2026-12' },
        ferritin:   { danger: 15,   warning: 30,   min: 0,   max: 300,  rangeText: '30–300',    source: 'WHO / BSH',      lastReviewed: '2026-12' },
        uric:       { min: 3.5,     max: 7.0,                           rangeText: '3.5–7.0',   source: 'ACR',            lastReviewed: '2026-12' },
        creatinine:   { min: 0.7,  max: 1.3,  lowWarn: 0.6, markedHigh: 2.0, scaleMin: 0.2, scaleMax: 3.0,  rangeText: '0.7–1.3',  source: 'KDIGO',                   lastReviewed: '2026-12' },
        prolactin:    { min: 2.0,  max: 18.0, scaleMin: 0,  scaleMax: 45,                                       rangeText: '2.0–18.0', source: 'Endocrine Society',       lastReviewed: '2026-12' },
        testosterone: { min: 300,  max: 1000, scaleMin: 50, scaleMax: 1200,                                     rangeText: '300–1000', source: 'AUA / Endocrine Society', lastReviewed: '2026-12' }
    },
    female: {
        hb:           { danger: 12.0, warning: 12.5, min: 9,   max: 15.5, rangeText: '12.0–15.5', source: 'WHO',            lastReviewed: '2026-12' },
        hct:          { danger: 36,   warning: 36,   min: 28,  max: 48,   rangeText: '36–48%',    source: 'WHO / UpToDate', lastReviewed: '2026-12' },
        hdl:          { min: 50,      optimal: 60,                        rangeText: '≥50',       source: 'ACC/AHA',        lastReviewed: '2026-12' },
        rbc:          { min: 4.1,     max: 5.1, scaleMin: 2.8, scaleMax: 6.5, rangeText: '4.1–5.1', source: 'UpToDate',     lastReviewed: '2026-12' },
        ferritin:     { danger: 15,   warning: 30,   min: 0,   max: 200,  rangeText: '30–200',    source: 'WHO / BSH',      lastReviewed: '2026-12' },
        uric:         { min: 2.5,     max: 6.0,                           rangeText: '2.5–6.0',   source: 'ACR',            lastReviewed: '2026-12' },
        creatinine:   { min: 0.6,     max: 1.1, lowWarn: 0.5, markedHigh: 1.8, scaleMin: 0.2, scaleMax: 2.8, rangeText: '0.6–1.1',  source: 'KDIGO',             lastReviewed: '2026-12' },
        prolactin:    { min: 2.0,     max: 29.0, scaleMin: 0, scaleMax: 60,                                  rangeText: '2.0–29.0', source: 'Endocrine Society', lastReviewed: '2026-12' },
        testosterone: { min: 15,      max: 70,   scaleMin: 0, scaleMax: 120,                                 rangeText: '15–70',    source: 'Endocrine Society', lastReviewed: '2026-12' }
    }
};

// ── 3. Clinical Lab Thresholds & Tier Bands (25 non-gender / tiered analytes) ─
var LAB_CLINICAL_THRESHOLDS = {
    totalCholesterol: {
        warningHigh: 200, dangerHigh: 240, unit: 'mg/dL',
        source: 'ACC/AHA', lastReviewed: '2026-12'
    },
    ldl: {
        unit: 'mg/dL',
        source: 'ACC/AHA', lastReviewed: '2026-12',
        tiers: [
            { minInclusive: 190, status: 'danger',  severity: 'danger',  color: '#e74c3c', ar: 'مرتفع جداً',      en: 'Very High' },
            { minInclusive: 160, status: 'danger',  severity: 'danger',  color: '#e74c3c', ar: 'مرتفع',           en: 'High' },
            { minInclusive: 130, status: 'warning', severity: 'warning', color: '#f39c12', ar: 'حدودي مرتفع',     en: 'Borderline High' },
            { minInclusive: 100, status: 'normal',  severity: 'normal',  color: '#27ae60', ar: 'قريب من المثالي', en: 'Near Optimal' },
            { minInclusive: null,status: 'normal',  severity: 'normal',  color: '#27ae60', ar: 'مثالي',           en: 'Optimal' }
        ]
    },
    tg: {
        borderlineHigh: 150, high: 200, veryHigh: 500, unit: 'mg/dL',
        source: 'ACC/AHA / Endocrine Society', lastReviewed: '2026-12'
    },
    diabetes: {
        source: 'ADA Standards of Care', lastReviewed: '2026-12',
        fbs: {
            unit: 'mg/dL',
            tiers: [
                { minInclusive: 126,  status: 'danger',  severity: 'danger',  color: '#e74c3c', tier: 'diabetes',    ar: 'مرتفع — مؤشر سكري (يحتاج تأكيد)', en: 'Elevated — Possible Diabetes (Confirm)' },
                { minInclusive: 100,  status: 'warning', severity: 'warning', color: '#f39c12', tier: 'prediabetes', ar: 'حدودي مرتفع — نطاق ما قبل السكري', en: 'Borderline — Pre-diabetes Range' },
                { minInclusive: null, status: 'normal',  severity: 'normal',  color: '#27ae60', tier: 'normal',      ar: 'طبيعي',                             en: 'Normal' }
            ]
        },
        hba1c: {
            unit: '%',
            tiers: [
                { minInclusive: 6.5,  status: 'danger',  severity: 'danger',  color: '#e74c3c', tier: 'diabetes',    ar: 'مرتفع — مؤشر سكري (يحتاج تأكيد)', en: 'Elevated — Possible Diabetes (Confirm)' },
                { minInclusive: 5.7,  status: 'warning', severity: 'warning', color: '#f39c12', tier: 'prediabetes', ar: 'حدودي مرتفع — نطاق ما قبل السكري', en: 'Borderline — Pre-diabetes Range' },
                { minInclusive: null, status: 'normal',  severity: 'normal',  color: '#27ae60', tier: 'normal',      ar: 'طبيعي',                             en: 'Normal' }
            ]
        },
        rbs: {
            unit: 'mg/dL',
            tiers: [
                { minInclusive: 200,  status: 'danger',  severity: 'danger',  color: '#e74c3c', tier: 'rbs_very_high', ar: 'مرتفع جداً — يحتاج تأكيد طبي',     en: 'Very High — Needs Medical Confirmation' },
                { minInclusive: 140,  status: 'warning', severity: 'warning', color: '#f39c12', tier: 'rbs_high',      ar: 'مرتفع — يحتاج متابعة',             en: 'Elevated — Follow-Up Advised' },
                { minInclusive: null, status: 'normal',  severity: 'normal',  color: '#27ae60', tier: 'normal',        ar: 'طبيعي',                             en: 'Normal' }
            ]
        }
    },
    ferritin: {
        unit: 'ng/mL',
        source: 'WHO / BSH', lastReviewed: '2026-12',
        tiers: {
            depleted:   { status: 'danger',  severity: 'danger',  color: '#e74c3c', tier: 'depleted',   ar: 'نقص مخزون الحديد',              en: 'Depleted Iron Stores' },
            borderline: { status: 'warning', severity: 'warning', color: '#f39c12', tier: 'borderline', ar: 'مخزون حديد منخفض / حدودي',     en: 'Low / Borderline Iron Stores' },
            elevated:   { status: 'warning', severity: 'warning', color: '#f39c12', tier: 'elevated',   ar: 'مرتفع (قيّم الالتهاب/المخزون)', en: 'Elevated (Assess Inflammation/Stores)' },
            adequate:   { status: 'normal',  severity: 'normal',  color: '#27ae60', tier: 'adequate',   ar: 'طبيعي (مخزون كافٍ)',            en: 'Normal (Adequate Stores)' }
        }
    },
    mcv: {
        microcyticCutoff: 75.0, mildMicrocyticCutoff: 80.0, macrocyticCutoff: 100.0, unit: 'fL',
        source: 'BSH / UpToDate', lastReviewed: '2026-12',
        tiers: {
            microcytic:      { status: 'danger',  severity: 'danger',  color: '#e74c3c', tier: 'microcytic',      ar: 'Microcytic (صغيرة)',            en: 'Microcytic' },
            mild_microcytic: { status: 'warning', severity: 'warning', color: '#f39c12', tier: 'mild_microcytic', ar: 'Microcytic خفيف (75–79.9 fL)',  en: 'Mildly Microcytic (75–79.9 fL)' },
            macrocytic:      { status: 'warning', severity: 'warning', color: '#f39c12', tier: 'macrocytic',      ar: 'Macrocytic (كبيرة)',            en: 'Macrocytic' },
            normocytic:      { status: 'normal',  severity: 'normal',  color: '#27ae60', tier: 'normocytic',      ar: 'Normocytic',                    en: 'Normocytic' }
        }
    },
    mch:       { dangerLow: 24.0, low: 27.0, high: 33.0, unit: 'pg', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    mchc:      { dangerLow: 30.0, low: 32.0, high: 36.0, unit: 'g/dL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    rdw:       { low: 11.5, high: 14.5, dangerHigh: 16.5, unit: '%', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    wbc:       { low: 4.0, high: 11.0, unit: '×10³/µL', source: 'UpToDate', lastReviewed: '2026-12' },
    plt:       { low: 150, high: 450, dangerHigh: 600, unit: '×10³/µL', source: 'ISTH / UpToDate', lastReviewed: '2026-12' },
    serumIron: { dangerLow: 45, low: 65, high: 175, unit: 'µg/dL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    tsh:       { low: 0.4, high: 4.5, unit: 'mIU/L', source: 'ATA', lastReviewed: '2026-12' },
    ft4:       { low: 0.8, high: 1.8, unit: 'ng/dL', source: 'ATA', lastReviewed: '2026-12' },
    vitaminD:  { severeLow: 20, insufficientLow: 30, unit: 'ng/mL', source: 'Endocrine Society', lastReviewed: '2026-12' },
    vitaminB12:{ low: 187, borderlineLow: 300, high: 883, unit: 'pg/mL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    magnesium: { dangerLow: 1.3, low: 1.6, high: 2.6, dangerHigh: 3.5, unit: 'mg/dL', source: 'UpToDate', lastReviewed: '2026-12' },
    sodium:    { dangerLow: 130, low: 136, high: 145, dangerHigh: 150, unit: 'mmol/L', source: 'KDIGO / UpToDate', lastReviewed: '2026-12' },
    potassium: { dangerLow: 3.0, low: 3.5, high: 5.1, dangerHigh: 5.5, unit: 'mmol/L', source: 'KDIGO / UpToDate', lastReviewed: '2026-12' },
    bun:       { low: 6, high: 20, dangerHigh: 35, unit: 'mg/dL', source: 'KDIGO / UpToDate', lastReviewed: '2026-12' },
    alt:       { high: 55, dangerHigh: 110, unit: 'U/L', source: 'AASLD / UpToDate', lastReviewed: '2026-12' },
    ast:       { high: 40, dangerHigh: 80, unit: 'U/L', source: 'AASLD / UpToDate', lastReviewed: '2026-12' },
    albumin:   { dangerLow: 2.8, low: 3.5, high: 5.0, unit: 'g/dL', source: 'KDIGO / UpToDate', lastReviewed: '2026-12' },
    crp:         { borderlineHigh: 5.0, dangerHigh: 10.0, unit: 'mg/L', source: 'NICE / UpToDate', lastReviewed: '2026-12' },
    psa:         { normalMax: 4.0, highAlert: 10.0, unit: 'ng/mL', maleOnly: true, source: 'AUA / EAU', lastReviewed: '2026-12' },
    mpv:         { low: 7.5, high: 11.5, unit: 'fL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    anc:         { severeLow: 0.5, low: 1.5, high: 7.5, markedHigh: 15.0, unit: '×10³/µL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    alc:         { low: 1.0, high: 4.0, unit: '×10³/µL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    monocytes:   { low: 0.2, high: 0.8, unit: '×10³/µL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    eosinophils: { low: 0.0, high: 0.5, markedHigh: 1.5, unit: '×10³/µL', source: 'BSH / UpToDate', lastReviewed: '2026-12' },
    basophils:   { low: 0.0, high: 0.2, unit: '×10³/µL', source: 'BSH / UpToDate', lastReviewed: '2026-12' }
};

// ── 3b. OCR Unit Conversion Factors & Unified Lab Unit System (with metadata) ─
var OCR_UNIT_CONVERSIONS = {
    vitaminD: {
        'nmol/L': {
            factor: 1 / 2.496,
            toUnit: 'ng/mL',
            decimals: 1,
            source: 'Endocrine Society',
            lastReviewed: '2026-12',
            noteEn: 'Converted from nmol/L to ng/mL (÷ 2.496)',
            noteAr: 'تم التحويل من nmol/L إلى ng/mL (÷ 2.496)'
        }
    },
    hormoneTestosterone: {
        'nmol/L': {
            factor: 28.84,
            toUnit: 'ng/dL',
            decimals: 1,
            source: 'AUA / Endocrine Society',
            lastReviewed: '2026-12',
            noteEn: 'Converted from nmol/L to ng/dL (× 28.84)',
            noteAr: 'تم التحويل من nmol/L إلى ng/dL (× 28.84)'
        }
    },
    chemCreatinine: {
        'µmol/L': {
            factor: 1 / 88.4,
            toUnit: 'mg/dL',
            decimals: 2,
            source: 'KDIGO',
            lastReviewed: '2026-12',
            noteEn: 'Converted from µmol/L to mg/dL (÷ 88.4)',
            noteAr: 'تم التحويل من µmol/L إلى mg/dL (÷ 88.4)'
        }
    },
    diabetesFBS: {
        'mmol/L': {
            factor: 18.018,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'ADA',
            lastReviewed: '2026-12',
            noteEn: 'Converted from mmol/L to mg/dL (× 18.018)',
            noteAr: 'تم التحويل من mmol/L إلى mg/dL (× 18.018)'
        }
    },
    diabetesRBS: {
        'mmol/L': {
            factor: 18.018,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'ADA',
            lastReviewed: '2026-12',
            noteEn: 'Converted from mmol/L to mg/dL (× 18.018, RBS/PPBS)',
            noteAr: 'تم التحويل من mmol/L إلى mg/dL (× 18.018، عشوائي/بعد الأكل)'
        }
    },
    lipidTotal: {
        'mmol/L': {
            factor: 38.67,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'ACC/AHA',
            lastReviewed: '2026-12',
            noteEn: 'Converted from mmol/L to mg/dL (× 38.67, cholesterol factor)',
            noteAr: 'تم التحويل من mmol/L إلى mg/dL (× 38.67، معامل الكوليسترول)'
        }
    },
    lipidLDL: {
        'mmol/L': {
            factor: 38.67,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'ACC/AHA',
            lastReviewed: '2026-12',
            noteEn: 'Converted from mmol/L to mg/dL (× 38.67, cholesterol factor)',
            noteAr: 'تم التحويل من mmol/L إلى mg/dL (× 38.67، معامل الكوليسترول)'
        }
    },
    lipidHDL: {
        'mmol/L': {
            factor: 38.67,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'ACC/AHA',
            lastReviewed: '2026-12',
            noteEn: 'Converted from mmol/L to mg/dL (× 38.67, cholesterol factor)',
            noteAr: 'تم التحويل من mmol/L إلى mg/dL (× 38.67، معامل الكوليسترول)'
        }
    },
    lipidTG: {
        'mmol/L': {
            factor: 88.57,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'ACC/AHA / Endocrine Society',
            lastReviewed: '2026-12',
            noteEn: 'Converted from mmol/L to mg/dL (× 88.57, triglycerides factor)',
            noteAr: 'تم التحويل من mmol/L إلى mg/dL (× 88.57، معامل الدهون الثلاثية)'
        }
    },
    hormoneProlactin: {
        'mIU/L': {
            factor: 1 / 21.2,
            toUnit: 'ng/mL',
            decimals: 1,
            source: 'Endocrine Society',
            lastReviewed: '2026-12',
            noteEn: 'Converted from mIU/L to ng/mL (÷ 21.2)',
            noteAr: 'تم التحويل من mIU/L إلى ng/mL (÷ 21.2)'
        },
        'µIU/mL': {
            factor: 1 / 21.2,
            toUnit: 'ng/mL',
            decimals: 1,
            source: 'Endocrine Society',
            lastReviewed: '2026-12',
            noteEn: 'Converted from µIU/mL to ng/mL (÷ 21.2)',
            noteAr: 'تم التحويل من µIU/mL إلى ng/mL (÷ 21.2)'
        }
    },
    chemBUN: {
        'mmol/L': {
            factor: 2.801,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'KDIGO / UpToDate',
            lastReviewed: '2026-12',
            noteEn: 'Converted from Urea/BUN mmol/L to BUN mg/dL (× 2.801)',
            noteAr: 'تم التحويل من mmol/L إلى BUN بوحدة mg/dL (× 2.801)'
        },
        'Urea mmol/L': {
            factor: 2.801,
            ureaMgDlFactor: 6.006,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'KDIGO / UpToDate',
            lastReviewed: '2026-12',
            noteEn: 'Converted from Urea mmol/L to BUN mg/dL (× 2.801; Urea mg/dL = × 6.006)',
            noteAr: 'تم التحويل من Urea mmol/L إلى BUN بوحدة mg/dL (× 2.801؛ Urea mg/dL = × 6.006)'
        },
        'Urea mg/dL': {
            factor: 1 / 2.14,
            toUnit: 'mg/dL',
            decimals: 1,
            source: 'KDIGO / UpToDate',
            lastReviewed: '2026-12',
            noteEn: 'Converted from Urea mg/dL to BUN mg/dL (÷ 2.14)',
            noteAr: 'تم التحويل من Urea mg/dL إلى BUN بوحدة mg/dL (÷ 2.14)'
        }
    }
};

var LAB_UNIT_SYSTEM = {
    vitaminD: {
        canonicalUnit: 'ng/mL',
        source: 'Endocrine Society',
        lastReviewed: '2026-12',
        options: [
            { unit: 'ng/mL',  labelEn: 'ng/mL',  labelAr: 'ng/mL',  toCanonicalFactor: 1,         fromCanonicalFactor: 1,     decimals: 1 },
            { unit: 'nmol/L', labelEn: 'nmol/L', labelAr: 'nmol/L', toCanonicalFactor: 1 / 2.496, fromCanonicalFactor: 2.496, decimals: 1 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'nmol/L', min: [50, 100], max: [150, 350] },
            { gender: 'any', unit: 'ng/mL',  min: [20, 40],  max: [60, 120] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 60,  max: 350, requireUnitUncertain: true,  altUnit: 'nmol/L', factor: 1 / 2.496, decimals: 1 },
            { gender: 'any', min: 150, max: 350, requireUnitUncertain: false, altUnit: 'nmol/L', factor: 1 / 2.496, decimals: 1 }
        ]
    },
    hormoneTestosterone: {
        canonicalUnit: 'ng/dL',
        source: 'AUA / Endocrine Society',
        lastReviewed: '2026-12',
        options: [
            { unit: 'ng/dL',  labelEn: 'ng/dL',  labelAr: 'ng/dL',  toCanonicalFactor: 1,     fromCanonicalFactor: 1,        decimals: 1 },
            { unit: 'nmol/L', labelEn: 'nmol/L', labelAr: 'nmol/L', toCanonicalFactor: 28.84, fromCanonicalFactor: 1 / 28.84, decimals: 1 }
        ],
        refRangeHints: [
            { gender: 'male',   unit: 'nmol/L', min: [5, 15],    max: [20, 45] },
            { gender: 'male',   unit: 'ng/dL',  min: [180, 400], max: [700, 1300] },
            { gender: 'female', unit: 'nmol/L', min: [0, 1.5],   max: [0.5, 4.0] },
            { gender: 'female', unit: 'ng/dL',  min: [5, 30],    max: [45, 100] }
        ],
        physiologicalGuard: [
            { gender: 'male', min: 3, max: 45, requireUnitUncertain: false, altUnit: 'nmol/L', factor: 28.84, decimals: 1 }
        ]
    },
    chemCreatinine: {
        canonicalUnit: 'mg/dL',
        source: 'KDIGO',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',  labelEn: 'mg/dL',  labelAr: 'mg/dL',  toCanonicalFactor: 1,        fromCanonicalFactor: 1,    decimals: 2 },
            { unit: 'µmol/L', labelEn: 'µmol/L', labelAr: 'µmol/L', toCanonicalFactor: 1 / 88.4, fromCanonicalFactor: 88.4, decimals: 1 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'µmol/L', min: [35, 80],   max: [85, 150] },
            { gender: 'any', unit: 'mg/dL',  min: [0.4, 1.0], max: [0.9, 1.6] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 30, max: 1500, requireUnitUncertain: false, altUnit: 'µmol/L', factor: 1 / 88.4, decimals: 2 }
        ]
    },
    diabetesFBS: {
        canonicalUnit: 'mg/dL',
        source: 'ADA',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',  labelEn: 'mg/dL',  labelAr: 'mg/dL',  toCanonicalFactor: 1,      fromCanonicalFactor: 1,          decimals: 1 },
            { unit: 'mmol/L', labelEn: 'mmol/L', labelAr: 'mmol/L', toCanonicalFactor: 18.018, fromCanonicalFactor: 1 / 18.018, decimals: 2 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'mmol/L', min: [2.5, 6.5], max: [4.5, 12.0] },
            { gender: 'any', unit: 'mg/dL',  min: [55, 115],  max: [85, 220] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 1.5, max: 35, requireUnitUncertain: false, altUnit: 'mmol/L', factor: 18.018, decimals: 1 }
        ]
    },
    diabetesRBS: {
        canonicalUnit: 'mg/dL',
        source: 'ADA',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',  labelEn: 'mg/dL',  labelAr: 'mg/dL',  toCanonicalFactor: 1,      fromCanonicalFactor: 1,          decimals: 1 },
            { unit: 'mmol/L', labelEn: 'mmol/L', labelAr: 'mmol/L', toCanonicalFactor: 18.018, fromCanonicalFactor: 1 / 18.018, decimals: 2 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'mmol/L', min: [2.5, 6.5], max: [4.5, 12.0] },
            { gender: 'any', unit: 'mg/dL',  min: [55, 115],  max: [85, 220] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 1.5, max: 35, requireUnitUncertain: false, altUnit: 'mmol/L', factor: 18.018, decimals: 1 }
        ]
    },
    lipidTotal: {
        canonicalUnit: 'mg/dL',
        source: 'ACC/AHA',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',  labelEn: 'mg/dL',  labelAr: 'mg/dL',  toCanonicalFactor: 1,     fromCanonicalFactor: 1,         decimals: 1 },
            { unit: 'mmol/L', labelEn: 'mmol/L', labelAr: 'mmol/L', toCanonicalFactor: 38.67, fromCanonicalFactor: 1 / 38.67, decimals: 2 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'mmol/L', min: [0, 5.5],  max: [0.5, 8.0] },
            { gender: 'any', unit: 'mg/dL',  min: [0, 180],  max: [35, 300] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 1.5, max: 15, requireUnitUncertain: false, altUnit: 'mmol/L', factor: 38.67, decimals: 1 }
        ]
    },
    lipidLDL: {
        canonicalUnit: 'mg/dL',
        source: 'ACC/AHA',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',  labelEn: 'mg/dL',  labelAr: 'mg/dL',  toCanonicalFactor: 1,     fromCanonicalFactor: 1,         decimals: 1 },
            { unit: 'mmol/L', labelEn: 'mmol/L', labelAr: 'mmol/L', toCanonicalFactor: 38.67, fromCanonicalFactor: 1 / 38.67, decimals: 2 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'mmol/L', min: [0, 4.0],  max: [0.5, 8.0] },
            { gender: 'any', unit: 'mg/dL',  min: [0, 130],  max: [35, 300] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 0.5, max: 12, requireUnitUncertain: false, altUnit: 'mmol/L', factor: 38.67, decimals: 1 }
        ]
    },
    lipidHDL: {
        canonicalUnit: 'mg/dL',
        source: 'ACC/AHA',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',  labelEn: 'mg/dL',  labelAr: 'mg/dL',  toCanonicalFactor: 1,     fromCanonicalFactor: 1,         decimals: 1 },
            { unit: 'mmol/L', labelEn: 'mmol/L', labelAr: 'mmol/L', toCanonicalFactor: 38.67, fromCanonicalFactor: 1 / 38.67, decimals: 2 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'mmol/L', min: [0, 2.5],  max: [0.5, 8.0] },
            { gender: 'any', unit: 'mg/dL',  min: [0, 80],   max: [35, 300] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 0.3, max: 4.5, requireUnitUncertain: false, altUnit: 'mmol/L', factor: 38.67, decimals: 1 }
        ]
    },
    lipidTG: {
        canonicalUnit: 'mg/dL',
        source: 'ACC/AHA / Endocrine Society',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',  labelEn: 'mg/dL',  labelAr: 'mg/dL',  toCanonicalFactor: 1,     fromCanonicalFactor: 1,         decimals: 1 },
            { unit: 'mmol/L', labelEn: 'mmol/L', labelAr: 'mmol/L', toCanonicalFactor: 88.57, fromCanonicalFactor: 1 / 88.57, decimals: 2 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'mmol/L', min: [0, 2.5],  max: [0.5, 8.0] },
            { gender: 'any', unit: 'mg/dL',  min: [0, 150],  max: [35, 300] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 0.2, max: 15, requireUnitUncertain: false, altUnit: 'mmol/L', factor: 88.57, decimals: 1 }
        ]
    },
    hormoneProlactin: {
        canonicalUnit: 'ng/mL',
        source: 'Endocrine Society',
        lastReviewed: '2026-12',
        options: [
            { unit: 'ng/mL', labelEn: 'ng/mL', labelAr: 'ng/mL', toCanonicalFactor: 1,        fromCanonicalFactor: 1,    decimals: 1 },
            { unit: 'mIU/L', labelEn: 'mIU/L', labelAr: 'mIU/L', toCanonicalFactor: 1 / 21.2, fromCanonicalFactor: 21.2, decimals: 1 }
        ],
        refRangeHints: [
            { gender: 'any', unit: 'mIU/L', min: [0, 150], max: [250, 800] },
            { gender: 'any', unit: 'ng/mL', min: [0, 8],   max: [12, 35] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 150, max: 5000, requireUnitUncertain: true,  altUnit: 'mIU/L', factor: 1 / 21.2, decimals: 1 },
            { gender: 'any', min: 500, max: 5000, requireUnitUncertain: false, altUnit: 'mIU/L', factor: 1 / 21.2, decimals: 1 }
        ]
    },
    chemBUN: {
        canonicalUnit: 'mg/dL',
        source: 'KDIGO / UpToDate',
        lastReviewed: '2026-12',
        options: [
            { unit: 'mg/dL',       labelEn: 'BUN mg/dL',   labelAr: 'BUN mg/dL',   toCanonicalFactor: 1,        fromCanonicalFactor: 1,          decimals: 1 },
            { unit: 'Urea mg/dL',  labelEn: 'Urea mg/dL',  labelAr: 'Urea mg/dL',  toCanonicalFactor: 1 / 2.14, fromCanonicalFactor: 2.14,       decimals: 1 },
            { unit: 'Urea mmol/L', labelEn: 'Urea mmol/L', labelAr: 'Urea mmol/L', toCanonicalFactor: 2.801,    fromCanonicalFactor: 1 / 2.801,  decimals: 2 }
        ],
        directFactors: {
            'Urea mmol/L->Urea mg/dL': 6.006,
            'Urea mg/dL->Urea mmol/L': 1 / 6.006
        },
        refRangeHints: [
            { gender: 'any', unit: 'Urea mmol/L', min: [1.5, 4.5], max: [6.0, 10.0] },
            { gender: 'any', unit: 'mg/dL',       min: [5, 10],    max: [18, 26] },
            { gender: 'any', unit: 'Urea mg/dL',  min: [10, 22],   max: [38, 55] }
        ],
        physiologicalGuard: [
            { gender: 'any', min: 1.5, max: 5.5, requireUnitUncertain: true, altUnit: 'Urea mmol/L', factor: 2.801, decimals: 1 }
        ]
    }
};

// ── 4. Medication Severity Metadata & Interaction Rules (50 pair + 8 timing) ─
var MED_SEVERITY_META = {

    warning: {
        rank: 1,
        icon: '⚠️',
        labelAr: 'تحذير تداخل دوائي',
        labelEn: 'Interaction Warning',
        color: '#c0392b',
        bg: '#fdecea',
        border: '#e74c3c'
    },
    spacing: {
        rank: 2,
        icon: '⏰',
        labelAr: 'فاصل زمني وتوقيت الجرعة',
        labelEn: 'Dosing Timing & Separation',
        color: '#856404',
        bg: '#fff8e1',
        border: '#f39c12'
    },
    note: {
        rank: 3,
        icon: 'ℹ️',
        labelAr: 'ملاحظة إكلينيكية ومتابعة',
        labelEn: 'Clinical & Monitoring Note',
        color: '#145a9e',
        bg: '#e8f4fd',
        border: '#1a6fc4'
    }
};

var MED_INTERACTION_RULES = [

    // --- Thyroid / Levothyroxine spacing & interactions ---
    {
        id: 'levo_iron',
        type: 'spacing',
        groupA: ['levothyroxine'],
        groupB: ['iron_polymaltose', 'iron_salt'],
        titleAr: 'ليفوثيروكسين + الحديد (فاصل 4 ساعات)',
        titleEn: 'Levothyroxine + Iron (4-Hour Separation)',
        detailAr: 'يرتبط الحديد بدواء الغدة الدرقية في الجهاز الهضمي ويقلل امتصاصه. يُنصح بتناول ليفوثيروكسين صباحاً على معدة فارغة قبل الإفطار بـ 30-60 دقيقة، والفصل عن الحديد بـ 4 ساعات على الأقل.',
        detailEn: 'Iron binds levothyroxine in the GI tract and markedly lowers absorption. Take levothyroxine in the morning on an empty stomach (30-60 min before breakfast) and separate from iron by at least 4 hours.',
        severity: 'spacing',
        source: 'ATA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'levo_calcium',
        type: 'spacing',
        groupA: ['levothyroxine'],
        groupB: ['calcium_vitd'],
        titleAr: 'ليفوثيروكسين + الكالسيوم وفيتامين د (فاصل 4 ساعات)',
        titleEn: 'Levothyroxine + Calcium/Vitamin D (4-Hour Separation)',
        detailAr: 'يقلل الكالسيوم امتصاص ليفوثيروكسين عند تناولهما معاً. افصل بين الجرعتين بـ 4 ساعات على الأقل (ليفوثيروكسين صباحاً، والكالسيوم مع الغداء أو العشاء).',
        detailEn: 'Calcium reduces levothyroxine absorption when co-administered. Separate doses by at least 4 hours (levothyroxine early morning, calcium with lunch or dinner).',
        severity: 'spacing',
        source: 'ATA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'levo_magnesium',
        type: 'spacing',
        groupA: ['levothyroxine'],
        groupB: ['magnesium'],
        titleAr: 'ليفوثيروكسين + المغنيسيوم (فاصل 4 ساعات)',
        titleEn: 'Levothyroxine + Magnesium (4-Hour Separation)',
        detailAr: 'قد تقلل أملاح المغنيسيوم امتصاص ليفوثيروكسين. يُفضل تناول ليفوثيروكسين صباحاً على الريق والمغنيسيوم مساءً بفاصل لا يقل عن 4 ساعات.',
        detailEn: 'Magnesium salts can impair levothyroxine absorption. Take levothyroxine in the morning on an empty stomach and magnesium in the evening (at least 4 hours apart).',
        severity: 'spacing',
        source: 'ATA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'levo_antithyroid',
        type: 'warning',
        groupA: ['levothyroxine'],
        groupB: ['carbimazole', 'ptu'],
        titleAr: 'ليفوثيروكسين + مضاد نشاط الغدة (تأكيد الخطة العلاجية)',
        titleEn: 'Levothyroxine + Antithyroid Agent (Confirm Regimen)',
        detailAr: 'للدواءين تأثيران متعاكسان على هرمون الغدة (قد يُجمعان أحياناً في بروتوكول علاجي محدد). يُنصح بتأكيد استمرار كليهما مع طبيب الغدد الصماء ومتابعة TSH و Free T4.',
        detailEn: 'These agents have opposing thyroid effects (occasionally paired intentionally in block-and-replace regimens). Confirm with your endocrinologist and monitor TSH/Free T4.',
        severity: 'warning',
        source: 'ATA / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'dup_antithyroid',
        type: 'warning',
        groupA: ['carbimazole'],
        groupB: ['ptu'],
        titleAr: 'تكرار مضادات نشاط الغدة (Carbimazole + PTU)',
        titleEn: 'Duplicate Antithyroid Therapy (Carbimazole + PTU)',
        detailAr: 'لا يُجمع عادة بين دواءين مثبطين للغدة معاً لزيادة خطر الآثار الجانبية على الكبد وكريات الدم. يرجى مراجعة الطبيب لتأكيد الدواء المعتمد حالياً.',
        detailEn: 'Concurrent use of two antithyroid drugs is generally avoided due to increased hepatic and hematologic risks. Verify your active prescription with your physician.',
        severity: 'warning',
        source: 'ATA / FDA',
        lastReviewed: '2026-12'
    },
    // --- Mineral / Antibiotic / Supplement spacing ---
    {
        id: 'iron_calcium',
        type: 'spacing',
        groupA: ['iron_polymaltose', 'iron_salt'],
        groupB: ['calcium_vitd'],
        titleAr: 'الحديد + الكالسيوم (فاصل ساعتين على الأقل)',
        titleEn: 'Iron + Calcium (At Least 2-Hour Separation)',
        detailAr: 'ينافس الكالسيوم امتصاص الحديد في الأمعاء. يُنصح بالفصل بين مكمل الحديد ومكمل الكالسيوم بـ 2 ساعة على الأقل لتحسين الاستفادة من كليهما.',
        detailEn: 'Calcium competes with iron for intestinal absorption. Separate iron and calcium supplements by at least 2 hours for optimal absorption.',
        severity: 'spacing',
        source: 'Lexicomp / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'cipro_cations',
        type: 'spacing',
        groupA: ['ciprofloxacin'],
        groupB: ['iron_polymaltose', 'iron_salt', 'calcium_vitd', 'magnesium'],
        titleAr: 'سيبروفلوكساسين + الحديد/الكالسيوم/المغنيسيوم (فاصل 2–6 ساعات)',
        titleEn: 'Ciprofloxacin + Iron/Calcium/Magnesium (2–6 Hour Separation)',
        detailAr: 'ترتبط المعادن (الحديد، الكالسيوم، المغنيسيوم) بـ Ciprofloxacin وتُضعف فعاليته بشكل ملحوظ. يُؤخذ Ciprofloxacin قبل المعادن بساعتين على الأقل أو بعدها بـ 6 ساعات.',
        detailEn: 'Polyvalent minerals (iron, calcium, magnesium) chelate ciprofloxacin and sharply reduce antibiotic absorption. Take ciprofloxacin at least 2 hours before or 6 hours after these supplements.',
        severity: 'spacing',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'azithro_magnesium',
        type: 'spacing',
        groupA: ['azithromycin'],
        groupB: ['magnesium'],
        titleAr: 'أزيثرومايسين + المغنيسيوم (فاصل ساعتين)',
        titleEn: 'Azithromycin + Magnesium (2-Hour Separation)',
        detailAr: 'قد يقلل المغنيسيوم أو مضادات الحموضة المحتوية عليه من قمة امتصاص Azithromycin. افصل بين الجرعتين بساعتين على الأقل.',
        detailEn: 'Magnesium-containing supplements or antacids may reduce peak azithromycin levels. Separate doses by at least 2 hours.',
        severity: 'spacing',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'cipro_azithro',
        type: 'warning',
        groupA: ['ciprofloxacin'],
        groupB: ['azithromycin'],
        titleAr: 'سيبروفلوكساسين + أزيثرومايسين (تحذير إطالة QT)',
        titleEn: 'Ciprofloxacin + Azithromycin (Additive QT-Prolongation Caution)',
        detailAr: 'قد يؤدي الجمع بين Ciprofloxacin و Azithromycin إلى زيادة خطر إطالة فترة QT واضطراب نظم القلب، خصوصاً مع أمراض القلب أو نقص البوتاسيوم/المغنيسيوم. يُنصح بمراجعة الطبيب قبل الجمع.',
        detailEn: 'Combining ciprofloxacin and azithromycin may increase additive QT-prolongation risk, especially with cardiac history or electrolyte disturbances. Confirm necessity with a physician.',
        severity: 'warning',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'cipro_nsaid',
        type: 'warning',
        groupA: ['ciprofloxacin'],
        groupB: ['ibuprofen', 'diclofenac'],
        titleAr: 'سيبروفلوكساسين + مسكنات NSAIDs (حذر عصبي)',
        titleEn: 'Ciprofloxacin + NSAIDs (CNS Stimulation Caution)',
        detailAr: 'الجمع بين الفلوروكينولونات (Ciprofloxacin) ومسكنات الالتهاب (Ibuprofen/Diclofenac) قد يزيد خطر التنبيه العصبي أو خفض عتبة التشنجات لدى المعرضين لذلك. يُفضل Paracetamol كبديل مسكن عند الحاجة.',
        detailEn: 'Combining fluoroquinolones (ciprofloxacin) with NSAIDs (ibuprofen/diclofenac) may increase CNS stimulation or lower seizure threshold in susceptible patients. Paracetamol is often a safer analgesic option.',
        severity: 'warning',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'semaglutide_insulin',
        type: 'warning',
        groupA: ['semaglutide'],
        groupB: ['insulin_glargine'],
        titleAr: 'أوزمبيك (Semaglutide) + لانتوس (مراقبة هبوط السكر)',
        titleEn: 'Ozempic (Semaglutide) + Lantus (Hypoglycemia Caution)',
        detailAr: 'الجمع بين Semaglutide والأنسولين القاعدي قد يرفع احتمالية هبوط السكر؛ قد يناقش الطبيب تعديل جرعة الأنسولين مع مراقبة سكر الدم بانتظام.',
        detailEn: 'Combining semaglutide with basal insulin increases hypoglycemia risk; physicians often review basal insulin dosing and advise closer blood-glucose monitoring.',
        severity: 'warning',
        source: 'ADA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'cipro_dysglycemia',
        type: 'note',
        groupA: ['ciprofloxacin'],
        groupB: ['metformin', 'empagliflozin', 'sitagliptin', 'insulin_glargine', 'semaglutide'],
        titleAr: 'سيبروفلوكساسين + أدوية السكري (متابعة تقلبات السكر)',
        titleEn: 'Ciprofloxacin + Diabetes Medications (Blood-Glucose Monitoring)',
        detailAr: 'قد يسبب Ciprofloxacin تقلبات في مستوى سكر الدم (هبوطاً أو ارتفاعاً) خاصة مع الأنسولين أو أدوية السكري. راقب قياسات السكر بصورة أقرب خلال فترة المضاد الحيوي.',
        detailEn: 'Fluoroquinolones such as ciprofloxacin can occasionally cause blood-glucose fluctuations (hypo- or hyperglycemia), especially with insulin or antidiabetics. Monitor glucose more closely during therapy.',
        severity: 'note',
        source: 'FDA / ADA',
        lastReviewed: '2026-12'
    },
    {
        id: 'semaglutide_oral_timing',
        type: 'spacing',
        groupA: ['semaglutide'],
        groupB: ['levothyroxine', 'ciprofloxacin', 'azithromycin'],
        titleAr: 'أوزمبيك (Semaglutide) + أدوية حساسة لتوقيت الامتصاص',
        titleEn: 'Ozempic (Semaglutide) + Timing-Sensitive Oral Drugs',
        detailAr: 'يبطئ Semaglutide تفريغ المعدة، ما قد يؤثر طفيفاً على سرعة امتصاص بعض الأدوية الفموية مثل Levothyroxine. التزم بجرعة الغدة صباحاً على الريق وراقب التحاليل الدورية.',
        detailEn: 'Semaglutide slows gastric emptying, which may subtly affect absorption timing of narrow-window oral medications such as levothyroxine. Keep fasting morning timing and monitor labs as scheduled.',
        severity: 'spacing',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    // --- Gout & Uric Acid interactions ---
    {
        id: 'colchicine_statins',
        type: 'warning',
        groupA: ['colchicine'],
        groupB: ['atorvastatin', 'rosuvastatin'],
        titleAr: 'كولشيسين + أدوية الستاتين (مراقبة آلام العضلات)',
        titleEn: 'Colchicine + Statins (Myopathy Risk Monitoring)',
        detailAr: 'قد يرفع الجمع بين Colchicine و Atorvastatin/Rosuvastatin احتمالية آلام أو ضعف العضلات، خاصة عند ضعف وظائف الكلى. راجع الطبيب أو الصيدلي فوراً عند ظهور ألم عضلي غير معتاد.',
        detailEn: 'Combining colchicine with atorvastatin or rosuvastatin increases the risk of muscle pain or myopathy, especially with reduced renal function. Promptly report unexplained muscle pain or weakness.',
        severity: 'warning',
        source: 'ACR / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'colchicine_azithromycin',
        type: 'warning',
        groupA: ['colchicine'],
        groupB: ['azithromycin'],
        titleAr: 'كولشيسين + أزيثرومايسين (تداخل استقلابي محتمل)',
        titleEn: 'Colchicine + Azithromycin (Potential Level Elevation)',
        detailAr: 'قد يرفع Azithromycin مستوى Colchicine في الدم ويزيد خطر أعراضه الجانبية الهضمية أو العضلية. يُنصح بمراجعة الطبيب أو الصيدلي لضبط الجرعة أو البديل المناسب.',
        detailEn: 'Azithromycin can raise colchicine exposure via P-gp interaction, increasing risk of GI or muscle toxicity. Consult a physician or pharmacist before combining.',
        severity: 'warning',
        source: 'ACR / FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'dup_gout_ult',
        type: 'warning',
        groupA: ['allopurinol'],
        groupB: ['febuxostat'],
        titleAr: 'تكرار خافضات اليوريك (Allopurinol + Febuxostat)',
        titleEn: 'Duplicate Urate-Lowering Therapy (Allopurinol + Febuxostat)',
        detailAr: 'يعمل الدواءان بنفس الآلية (مثبطات Xanthine Oxidase) ولا يُجمعان معاً. يُرجى مراجعة الطبيب لتأكيد الدواء الفعّال في خطتك العلاجية.',
        detailEn: 'Both medications inhibit xanthine oxidase and are not combined together. Confirm with your physician which single agent is intended.',
        severity: 'warning',
        source: 'ACR / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'allopurinol_augmentin',
        type: 'warning',
        groupA: ['allopurinol'],
        groupB: ['augmentin'],
        titleAr: 'ألوبيورينول + أوجمنتين (زيادة احتمالية الطفح الجلدي)',
        titleEn: 'Allopurinol + Augmentin (Increased Rash Risk)',
        detailAr: 'يزيد التزامن بين Allopurinol ومشتقات الأموكسيسيلين (Augmentin) من احتمالية ظهور طفح جلدي. راقب الجلد وأبلغ الطبيب عند ملاحظة أي طفح جديد.',
        detailEn: 'Co-administration of allopurinol with amoxicillin-containing antibiotics (Augmentin) increases the likelihood of skin rash. Monitor closely and seek advice if a rash appears.',
        severity: 'warning',
        source: 'Lexicomp / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'gout_codiovan',
        type: 'note',
        groupA: ['allopurinol', 'febuxostat'],
        groupB: ['codiovan'],
        titleAr: 'علاج اليوريك + كو-ديوفان (مدرّ الثيازيد)',
        titleEn: 'Urate-Lowering Therapy + Co-Diovan (Thiazide Component)',
        detailAr: 'يحتوي Co-Diovan على مدرّ بول ثيازيدي قد يرفع حمض اليوريك قليلاً ويقلل استجابة العلاج. يُنصح بمتابعة مستوى اليوريك أسيد دورياً مع الطبيب.',
        detailEn: 'Co-Diovan contains a thiazide diuretic that can elevate uric acid and attenuate urate-lowering therapy. Periodic uric acid follow-up is advisable.',
        severity: 'note',
        source: 'ACR / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'gout_ult_colchicine',
        type: 'note',
        groupA: ['allopurinol', 'febuxostat'],
        groupB: ['colchicine'],
        titleAr: 'خافض اليوريك + كولشيسين (توليفة وقائية شائعة)',
        titleEn: 'Urate-Lowering Agent + Colchicine (Common Prophylaxis)',
        detailAr: 'تُستخدم جرعة منخفضة من Colchicine أحياناً مع بداية Allopurinol أو Febuxostat لتقليل نوبات النقرس المبدئية. حافظ على شرب 2-3 لتر ماء يومياً وتابع مع طبيبك.',
        detailEn: 'Low-dose colchicine is commonly prescribed alongside newly started allopurinol or febuxostat to prevent flares. Stay well hydrated (2-3 L/day) and monitor GI tolerance.',
        severity: 'note',
        source: 'ACR / UpToDate',
        lastReviewed: '2026-12'
    },
    // --- Cardiovascular, Renal, Pain & Duplication Warnings ---
    {
        id: 'nsaid_arb',
        type: 'warning',
        groupA: ['ibuprofen', 'diclofenac'],
        groupB: ['losartan', 'codiovan'],
        titleAr: 'مسكنات NSAIDs + أدوية الضغط ARB/مدرّات البول',
        titleEn: 'NSAIDs + ARB / Diuretic Antihypertensives',
        detailAr: 'قد تقلل مسكنات الالتهاب (Ibuprofen/Diclofenac) فعالية Losartan أو Co-Diovan وتزيد الضغط على الكلى (خاصة مع وجود مدرّ البول). تجنّب الاستخدام المتكرر دون استشارة طبية.',
        detailEn: 'NSAIDs (ibuprofen/diclofenac) may blunt blood-pressure control from losartan or Co-Diovan and increase renal stress (especially with a diuretic). Avoid prolonged use without clinical review.',
        severity: 'warning',
        source: 'KDIGO / NICE / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'nsaid_sglt2',
        type: 'warning',
        groupA: ['ibuprofen', 'diclofenac'],
        groupB: ['empagliflozin'],
        titleAr: 'مسكنات NSAIDs + جارديانس (مراقبة السوائل والكلى)',
        titleEn: 'NSAIDs + Jardiance (Hydration & Renal Caution)',
        detailAr: 'الجمع بين مسكنات NSAIDs و Empagliflozin قد يزيد خطر الجفاف أو إجهاد الكلى خصوصاً أثناء المرض. حافظ على الترطيب وناقش البدائل المسكنة مع الصيدلي.',
        detailEn: 'Combining NSAIDs with empagliflozin may increase risk of dehydration or renal stress, especially during acute illness. Maintain hydration and review safer analgesic options.',
        severity: 'warning',
        source: 'KDIGO / NICE / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'dup_nsaids',
        type: 'warning',
        groupA: ['ibuprofen'],
        groupB: ['diclofenac'],
        titleAr: 'تكرار مسكنات الالتهاب (Ibuprofen + Diclofenac)',
        titleEn: 'Duplicate NSAIDs (Ibuprofen + Diclofenac)',
        detailAr: 'تناول نوعين من مسكنات NSAIDs معاً يضاعف خطر قرحة المعدة وإجهاد الكلى دون فائدة إضافية. يُنصح بالاكتفاء بمسكن واحد فقط حسب إرشاد الطبيب أو الصيدلي.',
        detailEn: 'Taking two systemic NSAIDs concurrently increases GI ulcer/bleeding and renal risks without added benefit. Avoid combining ibuprofen and diclofenac.',
        severity: 'warning',
        source: 'FDA / NICE / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'dup_statins',
        type: 'warning',
        groupA: ['atorvastatin'],
        groupB: ['rosuvastatin'],
        titleAr: 'تكرار أدوية الستاتين (Atorvastatin + Rosuvastatin)',
        titleEn: 'Duplicate Statin Therapy (Atorvastatin + Rosuvastatin)',
        detailAr: 'ينتمي الدواءان لنفس الفئة الخافضة للكوليسترول؛ الجمع بينهما يرفع خطر آلام العضلات وارتفاع إنزيمات الكبد. تأكد من الدواء الموصوف حالياً.',
        detailEn: 'Both medications are statins; taking two statins increases myopathy and liver-enzyme risks. Confirm that only one statin is active in your regimen.',
        severity: 'warning',
        source: 'ACC/AHA / FDA',
        lastReviewed: '2026-12'
    },
    {
        id: 'dup_arbs',
        type: 'warning',
        groupA: ['losartan'],
        groupB: ['codiovan'],
        titleAr: 'تكرار فئة ARB (Losartan + Co-Diovan)',
        titleEn: 'Duplicate ARB Therapy (Losartan + Co-Diovan)',
        detailAr: 'يحتوي Co-Diovan على Valsartan من نفس فئة Losartan؛ التكرار يزيد خطر هبوط الضغط وارتفاع البوتاسيوم. يُرجى مراجعة الوصفة مع الطبيب.',
        detailEn: 'Co-Diovan contains valsartan (same ARB class as losartan); dual ARB therapy increases risk of hypotension, hyperkalemia, and renal effects. Verify with your physician.',
        severity: 'warning',
        source: 'ACC/AHA / KDIGO',
        lastReviewed: '2026-12'
    },
    {
        id: 'dup_iron',
        type: 'warning',
        groupA: ['iron_polymaltose'],
        groupB: ['iron_salt'],
        titleAr: 'تكرار مكملات الحديد (Ferose + Ferrous Sulfate/Bisglycinate)',
        titleEn: 'Duplicate Iron Supplements (Ferose + Oral Iron Salt)',
        detailAr: 'تناول أكثر من مكمل حديد معاً يرفع احتمالية الإمساك واضطراب المعدة والجرعة الزائدة ما لم يوصِ الطبيب بخلاف ذلك.',
        detailEn: 'Using two iron supplements concurrently increases GI side effects (constipation, nausea) and excess iron intake unless specifically directed.',
        severity: 'warning',
        source: 'UpToDate / Lexicomp',
        lastReviewed: '2026-12'
    },
    // --- Clinical & Monitoring Notes ---
    {
        id: 'bb_insulin',
        type: 'note',
        groupA: ['bisoprolol'],
        groupB: ['insulin_glargine'],
        titleAr: 'كونكور (Bisoprolol) + لانتوس (مراقبة أعراض هبوط السكر)',
        titleEn: 'Concor (Bisoprolol) + Lantus (Hypoglycemia Awareness)',
        detailAr: 'قد تخفي حاصرات بيتا بعض أعراض هبوط السكر مثل تسارع نبضات القلب (بينما يبقى التعرّق ظاهراً). يُنصح بقياس سكر الدم بانتظام.',
        detailEn: 'Beta-blockers can blunt warning signs of hypoglycemia such as palpitations (sweating typically remains). Monitor blood glucose regularly.',
        severity: 'note',
        source: 'ADA / ACC/AHA',
        lastReviewed: '2026-12'
    },
    {
        id: 'metformin_b12',
        type: 'note',
        groupA: ['metformin'],
        groupB: ['vitamin_b12'],
        titleAr: 'ميتفورمين + فيتامين ب12 (دعم وقائي ملائم)',
        titleEn: 'Metformin + Vitamin B12 (Supportive Pairing)',
        detailAr: 'قد يقلل الاستخدام طويل الأمد لـ Metformin امتصاص فيتامين B12؛ لذا فإن المتابعة الدورية أو دعم B12 يُعد إجراءً وقائياً مفيداً.',
        detailEn: 'Long-term metformin therapy can reduce Vitamin B12 absorption; pairing or periodically checking B12 levels is clinically supportive.',
        severity: 'note',
        source: 'ADA Standards of Care',
        lastReviewed: '2026-12'
    },
    {
        id: 'vitd_calcium',
        type: 'note',
        groupA: ['vitamin_d3'],
        groupB: ['calcium_vitd'],
        titleAr: 'فيتامين د3 + كالسيوم مع فيتامين د (مراجعة إجمالي الجرعة)',
        titleEn: 'Vitamin D3 + Calcium/Vitamin D (Check Total Daily Vitamin D)',
        detailAr: 'يحتوي كلا المكملين على فيتامين د؛ راجع إجمالي الجرعة اليومية مع الصيدلي وتناولهما مع وجبة رئيسية لتحسين الامتصاص.',
        detailEn: 'Both supplements contain Vitamin D; review total daily Vitamin D intake with your pharmacist and take with a meal to optimize absorption.',
        severity: 'note',
        source: 'Endocrine Society / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'vitd_magnesium',
        type: 'note',
        groupA: ['vitamin_d3'],
        groupB: ['magnesium'],
        titleAr: 'فيتامين د3 + مغنيسيوم (توزيع توقيت مناسب)',
        titleEn: 'Vitamin D3 + Magnesium (Supportive Timing)',
        detailAr: 'يساعد المغنيسيوم في تنشيط فيتامين د. يُنصح بتناول فيتامين د3 مع وجبة غنية بالدهون نهاراً، والمغنيسيوم مساءً.',
        detailEn: 'Magnesium acts as a cofactor in Vitamin D activation. Take Vitamin D3 with a main meal earlier in the day and magnesium in the evening.',
        severity: 'note',
        source: 'UpToDate / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'nsaid_omega3',
        type: 'note',
        groupA: ['ibuprofen', 'diclofenac'],
        groupB: ['omega3'],
        titleAr: 'مسكنات NSAIDs + أوميغا 3 (متابعة السيولة والمعدة)',
        titleEn: 'NSAIDs + Omega-3 (Monitor Bruising & GI Tolerance)',
        detailAr: 'قد تزيد الجرعات العالية من أوميغا 3 مع مسكنات NSAIDs ميل الكدمات أو تهيج المعدة بشكل طفيف. يُفضل تناول كليهما مع الطعام.',
        detailEn: 'High-dose Omega-3 combined with NSAIDs may slightly increase bruising or GI irritation. Take both with food and monitor tolerance.',
        severity: 'note',
        source: 'Lexicomp / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'folic_b12',
        type: 'note',
        groupA: ['folic_acid'],
        groupB: ['vitamin_b12'],
        titleAr: 'حمض الفوليك + فيتامين ب12 (توازن فحوصات الدم)',
        titleEn: 'Folic Acid + Vitamin B12 (Balanced Hematologic Support)',
        detailAr: 'الجمع أو التأكد من كفاية فيتامين B12 عند استخدام حمض الفوليك بجرعات عالية مهم لتفادي إخفاء علامات نقص B12 العصبية.',
        detailEn: 'Ensuring adequate Vitamin B12 alongside high-dose folic acid helps prevent masking underlying B12 deficiency.',
        severity: 'note',
        source: 'BSH / UpToDate',
        lastReviewed: '2026-12'
    },
    // --- Anticoagulant & Antiplatelet Interactions ---
    {
        id: 'anticoag_nsaid',
        type: 'warning',
        groupA: ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran'],
        groupB: ['ibuprofen', 'diclofenac'],
        titleAr: 'مضادات التخثر + مسكنات NSAIDs (خطر نزيف مرتفع)',
        titleEn: 'Anticoagulants + NSAIDs (High Bleeding Risk)',
        detailAr: 'الجمع بين مسيلات الدم (Warfarin / DOACs) ومسكنات NSAIDs يرفع بشكل ملحوظ خطر النزيف المعدي والجهازي. يُفضل Paracetamol كبديل أكثر أماناً عند الحاجة وبإشراف طبي.',
        detailEn: 'Combining anticoagulants (Warfarin/DOACs) with NSAIDs significantly increases GI and systemic bleeding risk. Discuss safer analgesic alternatives such as Paracetamol with a physician.',
        severity: 'warning',
        source: 'ISTH / NICE / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'anticoag_antiplatelet',
        type: 'warning',
        groupA: ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran'],
        groupB: ['aspirin', 'clopidogrel'],
        titleAr: 'مضاد تخثر + مضاد صفائح (زيادة خطر النزيف)',
        titleEn: 'Anticoagulant + Antiplatelet (Additive Bleeding Risk)',
        detailAr: 'الجمع بين مضاد تخثر ومضاد صفائح (Aspirin/Clopidogrel) يرفع خطر النزيف؛ يجب التأكد أن الجمع مقصود طبياً مع تقييم الحاجة لحماية المعدة (مثل Pantoprazole).',
        detailEn: 'Concurrent anticoagulant and antiplatelet therapy raises bleeding risk; verify intentional physician co-therapy and assess gastroprotection (e.g., Pantoprazole).',
        severity: 'warning',
        source: 'ISTH / ACC/AHA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'anticoag_dup',
        type: 'warning',
        groupA: ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran'],
        groupB: ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran'],
        titleAr: 'تكرار مضادات التخثر (تحذير نزيف شديد)',
        titleEn: 'Duplicate Anticoagulant Therapy (Major Bleeding Alert)',
        detailAr: 'تم اختيار أكثر من مضاد تخثر في نفس الوقت؛ لا يُجمع بين مضادَّي تخثر فمويين معاً إلا في فترات التحويل المحددة بإشراف طبي دقيق.',
        detailEn: 'Multiple oral anticoagulants are selected together; concurrent use carries severe bleeding risk unless carefully supervised during a planned transition.',
        severity: 'warning',
        source: 'ISTH / FDA',
        lastReviewed: '2026-12'
    },
    {
        id: 'anticoag_cyp_pgp',
        type: 'warning',
        groupA: ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran'],
        groupB: ['clarithromycin'],
        titleAr: 'مضادات التخثر + كلاريثروميسين (تداخل CYP3A4 / P-gp)',
        titleEn: 'Anticoagulants + Clarithromycin (CYP3A4 / P-gp Interaction)',
        detailAr: 'يثبط Clarithromycin استقلاب ونقل مضادات التخثر مما يرفع مستواها وخطر النزيف (ويرفع INR مع Warfarin). راجع الطبيب لاختيار مضاد حيوي بديل أو مراقبة لصيقة.',
        detailEn: 'Clarithromycin strongly inhibits CYP3A4/P-gp, increasing anticoagulant exposure, INR (with Warfarin), and bleeding risk. Consult prescriber for an alternative antibiotic.',
        severity: 'warning',
        source: 'ISTH / FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'warfarin_cipro_azithro',
        type: 'warning',
        groupA: ['warfarin'],
        groupB: ['ciprofloxacin', 'azithromycin'],
        titleAr: 'وارفارين + سيبرو / أزيثرومايسين (ارتفاع محتمل في INR)',
        titleEn: 'Warfarin + Ciprofloxacin / Azithromycin (INR Elevation Risk)',
        detailAr: 'قد ترفع هذه المضادات الحيوية قيمة INR وميل النزيف لدى مستخدمي Warfarin؛ يُنصح بفحص INR بعد 3-5 أيام ومراقبة أي كدمات أو نزيف.',
        detailEn: 'These antibiotics can potentiate Warfarin and elevate INR; recheck INR within 3-5 days and monitor for bruising or bleeding.',
        severity: 'warning',
        source: 'ISTH / FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'warfarin_coq10',
        type: 'note',
        groupA: ['warfarin'],
        groupB: ['coq10'],
        titleAr: 'وارفارين + CoQ10 (متابعة استقرار INR)',
        titleEn: 'Warfarin + CoQ10 (Monitor INR Stability)',
        detailAr: 'يشبه CoQ10 فيتامين K بنيوياً وقد يقلل تأثير Warfarin لدى بعض المرضى؛ يُنصح بمتابعة INR عند البدء أو الإيقاف.',
        detailEn: 'CoQ10 is structurally related to vitamin K and may modestly reduce Warfarin effect in some patients; monitor INR when starting or stopping.',
        severity: 'note',
        source: 'Lexicomp / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'anticoag_omega3',
        type: 'note',
        groupA: ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran', 'aspirin', 'clopidogrel'],
        groupB: ['omega3'],
        titleAr: 'مسيلات الدم + أوميغا 3 (متابعة السيولة والكدمات)',
        titleEn: 'Anticoagulants/Antiplatelets + Omega-3 (Monitor Bruising)',
        detailAr: 'قد تزيد الجرعات العالية من أوميغا 3 (2-4 غ/يوم) ميل الكدمات الخفيفة عند الجمع مع مسيلات الدم؛ تناول أوميغا 3 مع الوجبات وراقب أي نزيف غير معتاد.',
        detailEn: 'High-dose Omega-3 (2-4 g/day) may slightly add to bruising risk alongside blood thinners; take with meals and monitor for unusual bleeding.',
        severity: 'note',
        source: 'ISTH / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'clopidogrel_omeprazole',
        type: 'warning',
        groupA: ['clopidogrel'],
        groupB: ['omeprazole'],
        titleAr: 'كلوبيدوجريل + أوميبرازول (انخفاض فعالية مضاد الصفائح)',
        titleEn: 'Clopidogrel + Omeprazole (Reduced Antiplatelet Activation)',
        detailAr: 'يثبط Omeprazole إنزيم CYP2C19 اللازم لتنشيط Clopidogrel؛ يُفضل استبداله بـ Pantoprazole أو Famotidine بعد مراجعة الطبيب.',
        detailEn: 'Omeprazole inhibits CYP2C19-mediated activation of Clopidogrel; Pantoprazole or Famotidine is preferred for gastroprotection — confirm with physician.',
        severity: 'warning',
        source: 'FDA / ACC/AHA / Lexicomp',
        lastReviewed: '2026-12'
    },
    // --- Antihypertensive, Diuretic & Electrolyte Rules ---
    {
        id: 'raas_dup',
        type: 'warning',
        groupA: ['lisinopril'],
        groupB: ['losartan', 'valsartan', 'codiovan'],
        titleAr: 'تكرار مثبطات RAAS (ACEI + ARB)',
        titleEn: 'Dual RAAS Blockade (ACEI + ARB)',
        detailAr: 'لا يُنصح بالجمع الروتيني بين Lisinopril و ARB (Losartan/Valsartan) لزيادة خطر ارتفاع البوتاسيوم وهبوط الضغط وتأثر الكلى.',
        detailEn: 'Combining an ACE inhibitor (Lisinopril) with an ARB (Losartan/Valsartan) increases hyperkalemia, hypotension, and renal injury risk; confirm regimen.',
        severity: 'warning',
        source: 'KDIGO / ACC/AHA / NICE',
        lastReviewed: '2026-12'
    },
    {
        id: 'raas_spiro_k',
        type: 'warning',
        groupA: ['lisinopril', 'losartan', 'valsartan', 'codiovan'],
        groupB: ['spironolactone', 'potassium'],
        titleAr: 'أدوية الضغط (ACEI/ARB) + سبيرونولاكتون أو بوتاسيوم (خطر ارتفاع البوتاسيوم)',
        titleEn: 'ACEI/ARB + Spironolactone or Potassium (Hyperkalemia Risk)',
        detailAr: 'يزيد الجمع من احتمال ارتفاع بوتاسيوم الدم (Hyperkalemia)؛ يُنصح بمراقبة البوتاسيوم ووظائف الكلى بانتظام وتجنب بدائل الملح الغنية بالبوتاسيوم.',
        detailEn: 'Co-administration increases hyperkalemia risk; monitor serum potassium and renal function closely and avoid potassium-based salt substitutes.',
        severity: 'warning',
        source: 'KDIGO / NICE / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'diuretic_nsaid',
        type: 'warning',
        groupA: ['lisinopril', 'valsartan', 'hctz', 'furosemide', 'spironolactone'],
        groupB: ['ibuprofen', 'diclofenac'],
        titleAr: 'أدوية الضغط/مدرات البول + مسكنات NSAIDs (حماية الكلى والضغط)',
        titleEn: 'Antihypertensives/Diuretics + NSAIDs (Renal & BP Caution)',
        detailAr: 'قد تقلل مسكنات NSAIDs فعالية خفض الضغط ومدرات البول وتزيد عبء الكلى (خصوصاً مع ACEI/ARB + مدر بول). يُنصح بتجنب الاستخدام المتكرر دون استشارة.',
        detailEn: 'NSAIDs blunt antihypertensive/diuretic efficacy and increase acute kidney injury risk (especially with ACEI/ARB + diuretic). Avoid regular use without advice.',
        severity: 'warning',
        source: 'KDIGO / NICE / Lexicomp',
        lastReviewed: '2026-12'
    },
    // --- Zinc, Doxycycline, Clarithromycin, PPI & Supplement Rules ---
    {
        id: 'zinc_antibiotics',
        type: 'spacing',
        groupA: ['zinc'],
        groupB: ['ciprofloxacin', 'doxycycline'],
        titleAr: 'زنك + سيبروفلوكساسين أو دوكسيسيكلين (فصل 2-6 ساعات)',
        titleEn: 'Zinc + Ciprofloxacin / Doxycycline (Separate by 2-6 Hours)',
        detailAr: 'يرتبط الزنك بالمضادات الحيوية (Fluoroquinolones / Tetracyclines) في الأمعاء ويقلل امتصاصها. تناول المضاد قبل الزنك بساعتين على الأقل أو بعده بـ 4-6 ساعات.',
        detailEn: 'Zinc chelates fluoroquinolones and tetracyclines in the GI tract, lowering absorption. Take the antibiotic at least 2 hours before or 4-6 hours after zinc.',
        severity: 'spacing',
        source: 'Lexicomp / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'doxy_cations',
        type: 'spacing',
        groupA: ['doxycycline'],
        groupB: ['iron_polymaltose', 'iron_salt', 'calcium_vitd', 'magnesium'],
        titleAr: 'دوكسيسيكلين + الحديد/الكالسيوم/المغنيسيوم (فصل 2-3 ساعات)',
        titleEn: 'Doxycycline + Iron / Calcium / Magnesium (Separate by 2-3 Hours)',
        detailAr: 'تقلل المعادن الثنائية (الحديد، الكالسيوم، المغنيسيوم) والألبان امتصاص Doxycycline؛ افصل بينها بـ 2-3 ساعات على الأقل مع شرب ماء كافٍ.',
        detailEn: 'Divalent cations (iron, calcium, magnesium) and dairy impair Doxycycline absorption; separate doses by at least 2-3 hours with plenty of water.',
        severity: 'spacing',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'zinc_iron',
        type: 'spacing',
        groupA: ['zinc'],
        groupB: ['iron_polymaltose', 'iron_salt'],
        titleAr: 'زنك + مكملات الحديد (فصل ساعتين لتحسين الامتصاص)',
        titleEn: 'Zinc + Iron Supplements (Separate by 2 Hours)',
        detailAr: 'يتنافس الحديد والزنك على الامتصاص المعوي عند تناولهما معاً بجرعات علاجية؛ يُفضل الفصل بينهما بساعتين على الأقل.',
        detailEn: 'Therapeutic doses of zinc and oral iron compete for intestinal uptake; separate administration by at least 2 hours.',
        severity: 'spacing',
        source: 'Lexicomp / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'clarithro_statin_colchicine',
        type: 'warning',
        groupA: ['clarithromycin'],
        groupB: ['atorvastatin', 'colchicine'],
        titleAr: 'كلاريثروميسين + أتورفاستاتين أو كولشيسين (تداخل CYP3A4 قوي)',
        titleEn: 'Clarithromycin + Atorvastatin / Colchicine (Strong CYP3A4 Alert)',
        detailAr: 'يرفع Clarithromycin مستويات Atorvastatin (خطر ألم/تلف العضلات) ومستويات Colchicine (خطر سمية عالية). راجع الطبيب أو الصيدلي فوراً لتعديل أو إيقاف مؤقت.',
        detailEn: 'Clarithromycin markedly increases Atorvastatin (myopathy risk) and Colchicine (toxicity risk). Consult prescriber before co-administration.',
        severity: 'warning',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'ppi_b12_mg',
        type: 'note',
        groupA: ['omeprazole', 'pantoprazole'],
        groupB: ['vitamin_b12', 'magnesium', 'iron_polymaltose', 'iron_salt'],
        titleAr: 'مثبطات الحموضة (PPI) + B12 / مغنيسيوم / حديد (ملاحظة امتصاص)',
        titleEn: 'PPI + Vitamin B12 / Magnesium / Iron (Absorption Monitoring)',
        detailAr: 'الاستخدام طويل الأمد لـ Omeprazole أو Pantoprazole قد يقلل امتصاص فيتامين B12 والمغنيسيوم والحديد؛ خذ PPI قبل الإفطار بـ 30-60 دقيقة وتابع التحاليل دورياً.',
        detailEn: 'Long-term PPI therapy can reduce Vitamin B12, magnesium, and iron absorption; take PPI 30-60 min before breakfast and monitor levels periodically.',
        severity: 'note',
        source: 'AGA / FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'gliclazide_insulin_sema',
        type: 'warning',
        groupA: ['gliclazide'],
        groupB: ['insulin_glargine', 'semaglutide'],
        titleAr: 'جليكلازيد + لانتوس أو أوزمبيك (خطر هبوط سكر الدم)',
        titleEn: 'Gliclazide + Insulin Glargine / Semaglutide (Hypoglycemia Risk)',
        detailAr: 'يزيد الجمع بين Sulfonylurea (Gliclazide) مع الأنسولين أو Semaglutide خطر هبوط سكر الدم؛ راقب قياسات السكر وراجع الطبيب لتقييم الجرعة.',
        detailEn: 'Combining Gliclazide with basal insulin or Semaglutide raises hypoglycemia risk; monitor blood glucose closely and review dose with physician.',
        severity: 'warning',
        source: 'ADA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'sglt2_dup',
        type: 'warning',
        groupA: ['empagliflozin'],
        groupB: ['dapagliflozin'],
        titleAr: 'تكرار مثبطات SGLT2 (جارديانس + فورسيجا)',
        titleEn: 'Duplicate SGLT2 Inhibitor (Jardiance + Forxiga)',
        detailAr: 'كلا الدواءين من نفس الفئة (SGLT2 inhibitors) ولا يُستخدمان معاً؛ تأكد من الدواء المعتمد في وصفتك.',
        detailEn: 'Both medications belong to the same SGLT2 inhibitor class and should not be taken together; verify active prescription.',
        severity: 'warning',
        source: 'ADA / FDA',
        lastReviewed: '2026-12'
    },
    {
        id: 'iron_vitc',
        type: 'note',
        groupA: ['iron_polymaltose', 'iron_salt'],
        groupB: ['vitamin_c'],
        titleAr: 'الحديد + فيتامين سي (اقتران مفيد لتحسين الامتصاص)',
        titleEn: 'Iron + Vitamin C (Beneficial Absorption Pairing)',
        detailAr: 'يعزز فيتامين C امتصاص الحديد الفموي؛ يمكن تناولهما معاً مع الالتزام بفصل الحديد عن الشاي والقهوة والكالسيوم.',
        detailEn: 'Vitamin C enhances oral iron absorption; taking them together is helpful while still separating iron from tea, coffee, and calcium.',
        severity: 'note',
        source: 'BSH / UpToDate',
        lastReviewed: '2026-12'
    }
];

var MED_SPECIAL_TIMING_RULES = [

    {
        id: 'timing_levo',
        key: 'levothyroxine',
        type: 'spacing',
        coveredByIds: ['levo_iron', 'levo_calcium', 'levo_magnesium'],
        titleAr: 'توقيت خاص: ليفوثيروكسين (على الريق)',
        titleEn: 'Special Timing: Levothyroxine (Fasting Morning Dose)',
        detailAr: 'يُؤخذ صباحاً على معدة فارغة قبل الإفطار والقهوة بـ 30-60 دقيقة، ويُفصل 4 ساعات عن الحديد والكالسيوم والمغنيسيوم ومضادات الحموضة.',
        detailEn: 'Take in the morning on an empty stomach 30-60 minutes before breakfast or coffee; keep at least 4 hours away from iron, calcium, magnesium, and antacids.',
        severity: 'spacing',
        source: 'ATA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'timing_cipro',
        key: 'ciprofloxacin',
        type: 'spacing',
        coveredByIds: ['cipro_cations', 'zinc_antibiotics'],
        titleAr: 'توقيت خاص: سيبروفلوكساسين (الفصل عن المعادن والألبان)',
        titleEn: 'Special Timing: Ciprofloxacin (Avoid Minerals & Dairy Together)',
        detailAr: 'يُؤخذ قبل مضادات الحموضة والحديد والزنك والكالسيوم ومنتجات الألبان بساعتين على الأقل أو بعدها بـ 6 ساعات لضمان فعالية المضاد الحيوي.',
        detailEn: 'Take at least 2 hours before or 6 hours after antacids, iron, zinc, calcium, magnesium, or dairy-heavy meals to preserve antibiotic efficacy.',
        severity: 'spacing',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'timing_iron',
        keys: ['iron_polymaltose', 'iron_salt'],
        type: 'spacing',
        coveredByIds: ['levo_iron', 'iron_calcium', 'cipro_cations', 'zinc_iron', 'doxy_cations'],
        titleAr: 'توقيت خاص: مكملات الحديد (الامتصاص والفصل)',
        titleEn: 'Special Timing: Oral Iron (Absorption & Spacing)',
        detailAr: 'افصل الحديد ساعتين عن الشاي والقهوة والألبان والكالسيوم والزنك، و4 ساعات عن دواء الغدة الدرقية؛ فيتامين C يدعم الامتصاص.',
        detailEn: 'Separate iron by 2 hours from tea, coffee, dairy, calcium, and zinc, and by 4 hours from thyroid medication; Vitamin C supports absorption.',
        severity: 'spacing',
        source: 'BSH / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'timing_azithro',
        key: 'azithromycin',
        type: 'spacing',
        coveredByIds: ['azithro_magnesium'],
        titleAr: 'توقيت خاص: أزيثرومايسين (قبل أو بعد الأكل)',
        titleEn: 'Special Timing: Azithromycin (Meal & Antacid Spacing)',
        detailAr: 'يُفضل تناوله قبل الطعام بساعة أو بعده بساعتين، والفصل عن مضادات الحموضة المحتوية على الألومنيوم أو المغنيسيوم بساعتين.',
        detailEn: 'Best taken 1 hour before or 2 hours after meals, and separated by 2 hours from aluminum/magnesium-containing antacids.',
        severity: 'spacing',
        source: 'FDA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'timing_zinc',
        key: 'zinc',
        type: 'spacing',
        coveredByIds: ['zinc_antibiotics', 'zinc_iron'],
        titleAr: 'توقيت خاص: مكمل الزنك (الفصل عن المضادات والحديد)',
        titleEn: 'Special Timing: Zinc (Spacing from Antibiotics & Iron)',
        detailAr: 'يُؤخذ قبل الطعام بساعة أو بعده بساعتين (أو مع وجبة خفيفة إذا سبب غثياناً)، ويُفصل 2-6 ساعات عن Ciprofloxacin و Doxycycline والحديد.',
        detailEn: 'Take 1h before or 2h after meals (or with a light snack if nauseous); separate by 2-6 hours from Ciprofloxacin, Doxycycline, and oral iron.',
        severity: 'spacing',
        source: 'Lexicomp / UpToDate',
        lastReviewed: '2026-12'
    },
    {
        id: 'timing_ppi',
        keys: ['omeprazole', 'pantoprazole'],
        type: 'spacing',
        coveredByIds: ['clopidogrel_omeprazole', 'ppi_b12_mg'],
        titleAr: 'توقيت خاص: مثبطات الحموضة PPI (قبل الإفطار)',
        titleEn: 'Special Timing: PPI (Before Breakfast)',
        detailAr: 'يُؤخذ صباحاً على معدة فارغة قبل وجبة الإفطار بـ 30-60 دقيقة لتحقيق أفضل تثبيط لحموضة المعدة.',
        detailEn: 'Take in the morning on an empty stomach 30-60 minutes before breakfast for optimal acid suppression.',
        severity: 'spacing',
        source: 'AGA / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'timing_rivaroxaban',
        key: 'rivaroxaban',
        type: 'spacing',
        coveredByIds: [],
        titleAr: 'توقيت خاص: ريفاروكسابان (مع الوجبة لجرعات 15-20 mg)',
        titleEn: 'Special Timing: Rivaroxaban (With Food for 15-20 mg)',
        detailAr: 'جرعات 15 mg و 20 mg من Rivaroxaban يجب تناولها مع وجبة رئيسية لضمان الامتصاص الكامل والفعالية الوقائية من الجلطات.',
        detailEn: 'Rivaroxaban 15 mg and 20 mg doses must be taken with a main meal to ensure optimal bioavailability and clot protection.',
        severity: 'spacing',
        source: 'FDA / ISTH / Lexicomp',
        lastReviewed: '2026-12'
    },
    {
        id: 'timing_omega3',
        key: 'omega3',
        type: 'note',
        coveredByIds: ['anticoag_omega3', 'nsaid_omega3'],
        titleAr: 'توقيت مفضّل: أوميغا 3 (مع وجبة رئيسية)',
        titleEn: 'Optimal Timing: Omega-3 (With a Main Meal)',
        detailAr: 'تناول كبسولات أوميغا 3 مع وجبة رئيسية تحتوي على دهون صحية يحسّن الامتصاص ويقلل التجشؤ بطعم السمك.',
        detailEn: 'Take Omega-3 capsules with a main fat-containing meal to maximize absorption and minimize fishy aftertaste.',
        severity: 'note',
        source: 'UpToDate / Lexicomp',
        lastReviewed: '2026-12'
    }
];

// ── 5. Lab-Medication Clinical Cross-Alert Rules (8 rules) ───────────────────
var LAB_MED_ALERT_FIELD_IDS = new Set([

    'chemCreatinine', 'chemBUN', 'chemPotassium', 'chemSodium',
    'chemALT', 'chemAST', 'mineralMg', 'vitaminB12', 'anemiaPLT', 'anemiaHb'

]);

var LAB_MED_ALERT_RULES = [
    {
        id: 'metformin_renal',
        severity: 'warning',
        source: 'ADA / KDIGO / FDA',
        lastReviewed: '2026-12',
        medKeys: ['metformin'],
        conditions: [
            { field: 'eGFR',           op: '<', threshold: 45,  label: 'eGFR', unit: 'mL/min/1.73m²' },
            { field: 'chemCreatinine', op: '>', threshold: 1.5, label: 'SCr',  unit: 'mg/dL' }
        ],
        titleAr: 'الميتفورمين مع ضعف وظائف الكلى (مراجعة الجرعة)',
        titleEn: 'Metformin with Impaired Renal Function (Dose Review)',
        detailArTemplate: 'تم رصد ({triggers}) مع الميتفورمين: يتطلب الميتفورمين مراجعة الجرعة الكلوية عند eGFR أقل من 45، ويُمنع استخدامه عند eGFR أقل من 30 mL/min/1.73m² لتفادي خطر الحماض اللاكتيكي — استشر الطبيب.',
        detailEnTemplate: 'Detected ({triggers}) with Metformin: requires renal dose review/reduction when eGFR < 45 and is contraindicated when eGFR < 30 mL/min/1.73m² due to lactic acidosis risk — consult a physician.'
    },
    {
        id: 'metformin_b12',
        severity: 'note',
        source: 'ADA Standards of Care',
        lastReviewed: '2026-12',
        medKeys: ['metformin'],
        conditions: [
            { field: 'vitaminB12', op: '<', threshold: 300, label: '', unit: 'pg/mL' }
        ],
        titleAr: 'الميتفورمين وانخفاض/حدّية فيتامين ب12',
        titleEn: 'Metformin & Low/Borderline Vitamin B12',
        detailArTemplate: 'فيتامين ب12 ({triggers}) منخفض أو حدودي (< 300 pg/mL) مع استخدام الميتفورمين: يرتبط الاستخدام طويل الأمد للميتفورمين بانخفاض امتصاص B12 — يُنصح بمناقشة المتابعة أو التعويض مع الطبيب.',
        detailEnTemplate: 'Vitamin B12 ({triggers}) is low/borderline (< 300 pg/mL) alongside Metformin: long-term Metformin therapy is associated with Vitamin B12 depletion — discuss monitoring or supplementation.'
    },
    {
        id: 'raas_k_hyperkalemia',
        severity: 'warning',
        source: 'KDIGO / NICE / Lexicomp',
        lastReviewed: '2026-12',
        medKeys: ['lisinopril', 'losartan', 'valsartan', 'codiovan', 'spironolactone', 'potassium'],
        conditions: [
            { field: 'chemPotassium', op: '>', threshold: 5.1, label: 'K⁺',   unit: 'mmol/L' },
            { field: 'eGFR',          op: '<', threshold: 30,  label: 'eGFR', unit: 'mL/min/1.73m²' }
        ],
        titleAr: 'أدوية RAAS / سبيرونولاكتون / البوتاسيوم وخطر فرط البوتاسيوم',
        titleEn: 'RAAS / Spironolactone / Potassium & Hyperkalemia Risk',
        detailArTemplate: 'تم رصد ({triggers}) مع أدوية قد ترفع البوتاسيوم (ACEi/ARB أو سبيرونولاكتون أو مكمل بوتاسيوم): يُنصح بمراقبة البوتاسيوم ووظائف الكلى ومراجعة الطبيب قريباً لتفادي فرط البوتاسيوم.',
        detailEnTemplate: 'Detected ({triggers}) alongside potassium-elevating therapy (ACEi/ARB, spironolactone, or potassium supplement): close potassium and renal monitoring with prompt physician review is advised.'
    },
    {
        id: 'loop_thiazide_electrolytes',
        severity: 'warning',
        source: 'KDIGO / UpToDate / Lexicomp',
        lastReviewed: '2026-12',
        medKeys: ['furosemide', 'hctz', 'codiovan'],
        conditions: [
            { field: 'chemPotassium', op: '<', threshold: 3.5, label: 'K⁺',  unit: 'mmol/L' },
            { field: 'chemSodium',    op: '<', threshold: 136, label: 'Na⁺', unit: 'mmol/L' },
            { field: 'mineralMg',     op: '<', threshold: 1.6, label: 'Mg',  unit: 'mg/dL' }
        ],
        titleAr: 'مدرات البول وانخفاض الشوارد (البوتاسيوم / الصوديوم / المغنيسيوم)',
        titleEn: 'Loop/Thiazide Diuretics & Electrolyte Depletion',
        detailArTemplate: 'تم رصد انخفاض في الشوارد ({triggers}) مع استخدام مدرات البول (فورسيميد أو ثيازيد): قد تسبب هذه الأدوية فقدان الشوارد — يُنصح بمراجعة الطبيب لتقييم التعويض أو تعديل الخطة العلاجية.',
        detailEnTemplate: 'Detected electrolyte depletion ({triggers}) with loop/thiazide diuretic therapy: diuretics commonly deplete K⁺, Na⁺, and Mg²⁺ — consult a physician for monitoring or replacement.'
    },
    {
        id: 'nsaid_renal',
        severity: 'warning',
        source: 'KDIGO / NICE',
        lastReviewed: '2026-12',
        medKeys: ['ibuprofen', 'diclofenac'],
        conditions: [
            { field: 'eGFR',           op: '<', threshold: 60,  label: 'eGFR', unit: 'mL/min/1.73m²' },
            { field: 'chemCreatinine', op: '>', threshold: 1.3, label: 'SCr',  unit: 'mg/dL' },
            { field: 'chemBUN',        op: '>', threshold: 20,  label: 'BUN',  unit: 'mg/dL' }
        ],
        titleAr: 'المسكنات المضادة للالتهاب (NSAIDs) وضعف/إجهاد الكلى',
        titleEn: 'Systemic NSAIDs with Impaired Renal Markers',
        detailArTemplate: 'تم رصد ({triggers}) مع استخدام مسكنات NSAIDs (إيبوبروفين أو ديكلوفيناك): يُنصح بتجنّب المسكنات الجهازية عند انخفاض eGFR أو ارتفاع الكرياتينين/BUN لتفادي تدهور وظائف الكلى، واستشارة الطبيب لاختيار بديل آمن.',
        detailEnTemplate: 'Detected ({triggers}) alongside systemic NSAID therapy (ibuprofen/diclofenac): avoid systemic NSAIDs in impaired renal function or elevated SCr/BUN due to AKI risk — consult a physician for safer analgesia.'
    },
    {
        id: 'statin_liver',
        severity: 'warning',
        source: 'ACC/AHA / Lexicomp / UpToDate',
        lastReviewed: '2026-12',
        medKeys: ['atorvastatin', 'rosuvastatin'],
        conditions: [
            { field: 'chemALT', op: '>', threshold: 55, label: 'ALT', unit: 'U/L' },
            { field: 'chemAST', op: '>', threshold: 40, label: 'AST', unit: 'U/L' }
        ],
        titleAr: 'أدوية الستاتين مع ارتفاع إنزيمات الكبد (ALT / AST)',
        titleEn: 'Statin Therapy with Elevated Liver Transaminases',
        detailArTemplate: 'تم رصد ارتفاع إنزيمات الكبد ({triggers}) مع استخدام الستاتين (أتورفاستاتين أو روزوفاستاتين): يُنصح بمراجعة الطبيب لتقييم سبب الارتفاع وتحديد ما إذا كانت الجرعة أو المتابعة بحاجة لتعديل — لا توقف الدواء فجأة دون استشارة.',
        detailEnTemplate: 'Detected elevated liver enzymes ({triggers}) alongside statin therapy (atorvastatin/rosuvastatin): advise medical review of transaminases before adjusting therapy; do not abruptly discontinue without physician guidance.'
    },
    {
        id: 'anticoag_bleeding_labs',
        severity: 'warning',
        source: 'ISTH / NICE / Lexicomp',
        lastReviewed: '2026-12',
        medKeys: ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran', 'aspirin', 'clopidogrel'],
        conditions: [
            { field: 'anemiaPLT', op: '<', threshold: 150, label: 'PLT', unit: '×10³/µL' },
            { field: 'anemiaHb',  op: '<', threshold: 10,  label: 'Hb',  unit: 'g/dL' }
        ],
        titleAr: 'مضادات التخثر / الصفائح مع نقص الصفائح أو فقر دم ملحوظ',
        titleEn: 'Antithrombotic Therapy with Thrombocytopenia or Significant Anemia',
        detailArTemplate: 'تم رصد ({triggers}) مع استخدام أدوية مسيّلة للدم أو مضادة للصفائح: قد يزيد ذلك خطر النزيف أو يشير لنزيف خفي — يُنصح بمراجعة الطبيب عاجلاً وتجنّب إيقاف أو تعديل الجرعة ذاتياً.',
        detailEnTemplate: 'Detected ({triggers}) alongside anticoagulant/antiplatelet therapy: thrombocytopenia (PLT < 150) or significant anemia (Hb < 10 g/dL) increases bleeding concern — prompt medical evaluation is advised.'
    },
    {
        id: 'ppi_b12_mg_low',
        severity: 'note',
        source: 'AGA / FDA / Lexicomp',
        lastReviewed: '2026-12',
        medKeys: ['omeprazole', 'pantoprazole'],
        conditions: [
            { field: 'vitaminB12', op: '<', threshold: 300, label: 'Vitamin B12', unit: 'pg/mL' },
            { field: 'mineralMg',  op: '<', threshold: 1.6, label: 'Mg',          unit: 'mg/dL' }
        ],
        titleAr: 'مثبطات مضخة البروتون (PPI) وانخفاض B12 أو المغنيسيوم',
        titleEn: 'Chronic PPI Therapy & Low Vitamin B12 / Magnesium',
        detailArTemplate: 'تم رصد ({triggers}) مع استخدام PPI (أوميبرازول أو بانتوبرازول): قد يرتبط الاستخدام طويل الأمد لـ PPI بانخفاض فيتامين ب12 أو المغنيسيوم — يُنصح بمراجعة الحاجة للاستمرار والمتابعة مع الطبيب.',
        detailEnTemplate: 'Detected ({triggers}) alongside PPI therapy (omeprazole/pantoprazole): chronic PPI use is associated with low Vitamin B12 and hypomagnesemia — discuss monitoring and ongoing need with a physician.'
    }
];

// ── 5. WHO Child Weight-for-Age Reference Tables (0–10 years / 0–120 months) ─
// Official WHO Simplified Field Tables (percentiles: P15, P50/Median, P85; values in kg):
//   • 0–60 months (0–5 years): WHO Child Growth Standards (2006)
//       - Weight-for-age BOYS:  Birth to 5 years (percentiles)
//       - Weight-for-age GIRLS: Birth to 5 years (percentiles)
//   • 61–120 months (5–10 years): WHO Growth Reference (2007)
//       - Weight-for-age BOYS:  5 to 10 years (percentiles)
//       - Weight-for-age GIRLS: 5 to 10 years (percentiles)
// Verified milestone anchors (p15 / p50 / p85 kg):
//   • 0m  (Newborn): Male 2.9 / 3.3 / 3.9   | Female 2.8 / 3.2 / 3.7
//   • 12m (1 year):  Male 8.6 / 9.6 / 10.8  | Female 7.9 / 8.9 / 10.2
//   • 60m (5 years): Male 16.0 / 18.3 / 21.1 | Female 15.7 / 18.2 / 21.3
//   • 120m (10 yrs): Male 26.6 / 31.2 / 37.3 | Female 26.9 / 31.9 / 38.5
// Note: WHO does not publish weight-for-age tables beyond 10 years (120 months) due to
// pubertal growth variability (WHO recommends BMI-for-age instead).
var WHO_CHILD_WEIGHT_FOR_AGE = {
    source: 'WHO Child Growth Standards (0–5y, 2006) & WHO Growth Reference (5–10y, 2007)',
    lastReviewed: '2026-12',
    unit: 'kg',
    minMonths: 0,
    maxMonths: 120,
    percentiles: ['p15', 'p50', 'p85'],
    male: [
        { months: 0,   p15: 2.9,  p50: 3.3,  p85: 3.9  },
        { months: 1,   p15: 3.9,  p50: 4.5,  p85: 5.1  },
        { months: 2,   p15: 4.9,  p50: 5.6,  p85: 6.3  },
        { months: 3,   p15: 5.6,  p50: 6.4,  p85: 7.2  },
        { months: 4,   p15: 6.2,  p50: 7.0,  p85: 7.9  },
        { months: 5,   p15: 6.7,  p50: 7.5,  p85: 8.4  },
        { months: 6,   p15: 7.1,  p50: 7.9,  p85: 8.9  },
        { months: 7,   p15: 7.4,  p50: 8.3,  p85: 9.3  },
        { months: 8,   p15: 7.7,  p50: 8.6,  p85: 9.6  },
        { months: 9,   p15: 7.9,  p50: 8.9,  p85: 10.0 },
        { months: 10,  p15: 8.2,  p50: 9.2,  p85: 10.3 },
        { months: 11,  p15: 8.4,  p50: 9.4,  p85: 10.5 },
        { months: 12,  p15: 8.6,  p50: 9.6,  p85: 10.8 },
        { months: 13,  p15: 8.8,  p50: 9.9,  p85: 11.1 },
        { months: 14,  p15: 9.0,  p50: 10.1, p85: 11.3 },
        { months: 15,  p15: 9.2,  p50: 10.3, p85: 11.6 },
        { months: 16,  p15: 9.4,  p50: 10.5, p85: 11.8 },
        { months: 17,  p15: 9.6,  p50: 10.7, p85: 12.0 },
        { months: 18,  p15: 9.7,  p50: 10.9, p85: 12.3 },
        { months: 19,  p15: 9.9,  p50: 11.1, p85: 12.5 },
        { months: 20,  p15: 10.1, p50: 11.3, p85: 12.7 },
        { months: 21,  p15: 10.3, p50: 11.5, p85: 13.0 },
        { months: 22,  p15: 10.5, p50: 11.8, p85: 13.2 },
        { months: 23,  p15: 10.6, p50: 12.0, p85: 13.4 },
        { months: 24,  p15: 10.8, p50: 12.2, p85: 13.7 },
        { months: 30,  p15: 11.8, p50: 13.3, p85: 15.0 },
        { months: 36,  p15: 12.7, p50: 14.3, p85: 16.3 },
        { months: 42,  p15: 13.5, p50: 15.3, p85: 17.5 },
        { months: 48,  p15: 14.3, p50: 16.3, p85: 18.7 },
        { months: 54,  p15: 15.2, p50: 17.3, p85: 19.9 },
        { months: 60,  p15: 16.0, p50: 18.3, p85: 21.1 },
        { months: 66,  p15: 17.0, p50: 19.4, p85: 22.3 },
        { months: 72,  p15: 17.9, p50: 20.5, p85: 23.6 },
        { months: 78,  p15: 18.9, p50: 21.7, p85: 25.0 },
        { months: 84,  p15: 19.9, p50: 22.9, p85: 26.5 },
        { months: 90,  p15: 21.0, p50: 24.1, p85: 28.1 },
        { months: 96,  p15: 22.0, p50: 25.4, p85: 29.7 },
        { months: 102, p15: 23.1, p50: 26.7, p85: 31.4 },
        { months: 108, p15: 24.2, p50: 28.1, p85: 33.2 },
        { months: 114, p15: 25.3, p50: 29.6, p85: 35.2 },
        { months: 120, p15: 26.6, p50: 31.2, p85: 37.3 }
    ],
    female: [
        { months: 0,   p15: 2.8,  p50: 3.2,  p85: 3.7  },
        { months: 1,   p15: 3.6,  p50: 4.2,  p85: 4.8  },
        { months: 2,   p15: 4.5,  p50: 5.1,  p85: 5.9  },
        { months: 3,   p15: 5.1,  p50: 5.8,  p85: 6.7  },
        { months: 4,   p15: 5.6,  p50: 6.4,  p85: 7.3  },
        { months: 5,   p15: 6.1,  p50: 6.9,  p85: 7.8  },
        { months: 6,   p15: 6.4,  p50: 7.3,  p85: 8.3  },
        { months: 7,   p15: 6.7,  p50: 7.6,  p85: 8.7  },
        { months: 8,   p15: 7.0,  p50: 7.9,  p85: 9.0  },
        { months: 9,   p15: 7.3,  p50: 8.2,  p85: 9.3  },
        { months: 10,  p15: 7.5,  p50: 8.5,  p85: 9.6  },
        { months: 11,  p15: 7.7,  p50: 8.7,  p85: 9.9  },
        { months: 12,  p15: 7.9,  p50: 8.9,  p85: 10.2 },
        { months: 13,  p15: 8.1,  p50: 9.2,  p85: 10.4 },
        { months: 14,  p15: 8.3,  p50: 9.4,  p85: 10.7 },
        { months: 15,  p15: 8.5,  p50: 9.6,  p85: 10.9 },
        { months: 16,  p15: 8.7,  p50: 9.8,  p85: 11.2 },
        { months: 17,  p15: 8.8,  p50: 10.0, p85: 11.4 },
        { months: 18,  p15: 9.0,  p50: 10.2, p85: 11.6 },
        { months: 19,  p15: 9.2,  p50: 10.4, p85: 11.9 },
        { months: 20,  p15: 9.4,  p50: 10.6, p85: 12.1 },
        { months: 21,  p15: 9.6,  p50: 10.9, p85: 12.4 },
        { months: 22,  p15: 9.8,  p50: 11.1, p85: 12.6 },
        { months: 23,  p15: 9.9,  p50: 11.3, p85: 12.8 },
        { months: 24,  p15: 10.1, p50: 11.5, p85: 13.1 },
        { months: 30,  p15: 11.2, p50: 12.7, p85: 14.5 },
        { months: 36,  p15: 12.1, p50: 13.9, p85: 15.9 },
        { months: 42,  p15: 13.1, p50: 15.0, p85: 17.3 },
        { months: 48,  p15: 14.0, p50: 16.1, p85: 18.6 },
        { months: 54,  p15: 14.8, p50: 17.2, p85: 20.0 },
        { months: 60,  p15: 15.7, p50: 18.2, p85: 21.3 },
        { months: 66,  p15: 16.5, p50: 19.1, p85: 22.4 },
        { months: 72,  p15: 17.4, p50: 20.2, p85: 23.7 },
        { months: 78,  p15: 18.2, p50: 21.2, p85: 25.0 },
        { months: 84,  p15: 19.2, p50: 22.4, p85: 26.5 },
        { months: 90,  p15: 20.2, p50: 23.6, p85: 28.1 },
        { months: 96,  p15: 21.3, p50: 25.0, p85: 29.8 },
        { months: 102, p15: 22.6, p50: 26.6, p85: 31.8 },
        { months: 108, p15: 23.9, p50: 28.2, p85: 33.9 },
        { months: 114, p15: 25.3, p50: 30.0, p85: 36.1 },
        { months: 120, p15: 26.9, p50: 31.9, p85: 38.5 }
    ]
};

if (typeof window !== 'undefined') {
    window.PHARMD_CLINICAL_RULES = {
        version: '1.0.0',
        lastReviewed: '2026-12',
        OCR_RANGES: OCR_RANGES,
        OCR_RANGES_META: OCR_RANGES_META,
        OCR_UNIT_CONVERSIONS: OCR_UNIT_CONVERSIONS,
        LAB_UNIT_SYSTEM: LAB_UNIT_SYSTEM,
        LAB_GENDER_RANGES: LAB_GENDER_RANGES,
        LAB_CLINICAL_THRESHOLDS: LAB_CLINICAL_THRESHOLDS,
        MED_SEVERITY_META: MED_SEVERITY_META,
        MED_INTERACTION_RULES: MED_INTERACTION_RULES,
        MED_SPECIAL_TIMING_RULES: MED_SPECIAL_TIMING_RULES,
        LAB_MED_ALERT_FIELD_IDS: LAB_MED_ALERT_FIELD_IDS,
        LAB_MED_ALERT_RULES: LAB_MED_ALERT_RULES,
        WHO_CHILD_WEIGHT_FOR_AGE: WHO_CHILD_WEIGHT_FOR_AGE
    };
}