// ===== MR.PHARMA CLINICAL CALCULATORS MODULE (js/calculators.js) =====
// Extracted verbatim from index.html (Step 11 — Modularization Phase 1).
// Loaded synchronously after ./data/clinical-rules.js and precached in sw.js (CORE_ASSETS).
// Zero clinical logic, formula, DOM ID, or bilingual wording changes.
//
// Exported globals:
//   State & presets: CALC_INPUT_IDS, activeCalculatorResults, liquidDoseWeightEstimateMeta, LIQUID_DOSE_PRESETS
//   Pure functions:  calculateLiquidDoseMetrics, calculateChildWeightForAge, calculateBmiMetrics,
//                    calculateRenalFunction, calculateCorrectedCalciumMetrics
//   UI & transfer:   buildChemCalcTransferBarHtml, syncChemCalcTransferBar, transferChemistryToCalculators,
//                    collectActiveCalculatorSummary, buildActiveCalculatorSummaryHtml, syncCalculatorGenderNote,
//                    runRenalCalculator, runBmiCalculator, runCorrectedCalciumCalculator,
//                    syncLiquidDoseInputLabels, applyLiquidDosePreset, runLiquidDoseCalculator,
//                    syncLiquidWeightEstimatedBadge, clearLiquidWeightEstimateGuard, handleLiquidWeightManualEdit,
//                    scrollToBmiFromChildEstimator, runChildWeightEstimator, transferChildWeightEstimateToLiquidDose

// ===== CLINICAL PHARMACY CALCULATORS (eGFR/CrCl, BMI, Albumin-Corrected Calcium) =====
var CALC_INPUT_IDS = [
    'calcRenalAge', 'calcRenalScr', 'calcRenalWeight', 'calcRenalHeight',
    'calcBmiWeight', 'calcBmiHeight',
    'calcTotalCa', 'calcAlbumin',
    'calcLiquidWeight', 'calcLiquidDoseMgKg', 'calcLiquidStrength',
    'calcChildYears'
];

// Optional in-memory snapshot of calculator results computed during the active session (cleared by resetApp)
var activeCalculatorResults = {
    liquid: null,
    childWeight: null,
    bmi: null,
    renal: null,
    calcium: null
};

// Persistent guard flag when liquid-dose weight was filled from the WHO child estimator
var liquidDoseWeightEstimateMeta = null;

function collectActiveCalculatorSummary(isEn, snapshotOverride) {
    const snap = snapshotOverride || activeCalculatorResults;
    if (!snap || typeof snap !== 'object') return { items: [], line: '' };
    const items = [];

    if (snap.liquid && typeof snap.liquid.singleDoseMl === 'number') {
        const r = snap.liquid;
        const name = isEn ? (r.presetNameEn || 'Liquid Dose') : (r.presetNameAr || 'جرعة الشراب');
        items.push(isEn
            ? `Liquid Dose (${name}): ${r.singleDoseMl} mL/dose (${r.singleDoseMg} mg, ${r.dosesPerDay}×/day = ${r.dailyDoseMl} mL/day)`
            : `جرعة الشراب (${name}): ${r.singleDoseMl} mL/جرعة (${r.singleDoseMg} mg، ${r.dosesPerDay}× يومياً = ${r.dailyDoseMl} mL/يوم)`);
    }
    if (snap.bmi && typeof snap.bmi.bmi === 'number') {
        const r = snap.bmi;
        const cls = isEn ? (r.labelEn || '') : (r.labelAr || '');
        items.push(isEn
            ? `BMI: ${r.bmi} kg/m²${cls ? ` (${cls})` : ''}`
            : `مؤشر كتلة الجسم (BMI): ${r.bmi} kg/m²${cls ? ` (${cls})` : ''}`);
    }
    if (snap.renal && typeof snap.renal.egfr === 'number') {
        const r = snap.renal;
        const crclPart = r.crclActual !== null && r.crclActual !== undefined
            ? ` · CrCl ${r.crclActual} mL/min`
            : '';
        items.push(isEn
            ? `Renal eGFR: ${r.egfr} mL/min/1.73m² (${r.stage || ''})${crclPart}`
            : `وظائف الكلى (eGFR): ${r.egfr} mL/min/1.73m² (${r.stage || ''})${crclPart}`);
    }
    if (snap.calcium && typeof snap.calcium.correctedCa === 'number') {
        const r = snap.calcium;
        const cls = isEn ? (r.labelEn || '') : (r.labelAr || '');
        items.push(isEn
            ? `Corrected Ca: ${r.correctedCa} mg/dL${cls ? ` (${cls})` : ''}`
            : `الكالسيوم المصحّح: ${r.correctedCa} mg/dL${cls ? ` (${cls})` : ''}`);
    }

    return { items, line: items.join(' | ') };
}

function buildActiveCalculatorSummaryHtml(isEn, forPrint, snapshotOverride) {
    const summary = collectActiveCalculatorSummary(isEn, snapshotOverride);
    if (!summary.items.length) return '';
    const align = isEn ? 'left' : 'right';
    const title = isEn ? '🧮 Active Clinical Calculators:' : '🧮 ملخص الحاسبات السريرية المحسوبة:';
    const sep = ' &nbsp;|&nbsp; ';
    const itemsHtml = summary.items.map(txt => `<span dir="${isEn ? 'ltr' : 'rtl'}" style="unicode-bidi:isolate;">${formatBidiSafeHtml(txt, isEn)}</span>`).join(sep);

    if (forPrint) {
        return `<div class="report-calc-snapshot" style="margin-top:16px;padding:11px 14px;background:#f0f9ff;border:1px solid #bae6fd;border-${align}:4px solid #0284c7;border-radius:8px;font-size:12.5px;line-height:1.65;color:#0c4a6e;text-align:${align};break-inside:avoid;page-break-inside:avoid;">
            <strong>${_escHtml(title)}</strong> ${itemsHtml}
        </div>`;
    }
    return `<div class="report-calc-snapshot" style="margin-top:14px;padding:10px 14px;background:#f0f9ff;border:1px solid #bae6fd;border-inline-start:4px solid #0284c7;border-radius:10px;font-size:0.84rem;line-height:1.6;color:#0c4a6e;text-align:start;break-inside:avoid;page-break-inside:avoid;">
        <strong>${_escHtml(title)}</strong> ${itemsHtml}
    </div>`;
}

var LIQUID_DOSE_PRESETS = {
    paracetamol_120: {
        nameAr: 'باراسيتامول شراب 120 mg/5 mL',
        nameEn: 'Paracetamol Suspension 120 mg/5 mL',
        drugClass: 'paracetamol',
        defaultMgKg: 15,
        rangeMgKg: [10, 15],
        strengthMg: 120,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 4,
        maxSingleMg: 1000,
        maxDailyMgKg: 60,
        hardDailyMgKg: 75,
        maxDailyMg: 4000
    },
    paracetamol_250: {
        nameAr: 'باراسيتامول شراب 250 mg/5 mL',
        nameEn: 'Paracetamol Suspension 250 mg/5 mL',
        drugClass: 'paracetamol',
        defaultMgKg: 15,
        rangeMgKg: [10, 15],
        strengthMg: 250,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 4,
        maxSingleMg: 1000,
        maxDailyMgKg: 60,
        hardDailyMgKg: 75,
        maxDailyMg: 4000
    },
    paracetamol_drops: {
        nameAr: 'باراسيتامول نقط 100 mg/mL',
        nameEn: 'Paracetamol Drops 100 mg/mL',
        drugClass: 'paracetamol',
        defaultMgKg: 15,
        rangeMgKg: [10, 15],
        strengthMg: 100,
        strengthUnit: 'mg/mL',
        dosesPerDay: 4,
        maxSingleMg: 1000,
        maxDailyMgKg: 60,
        hardDailyMgKg: 75,
        maxDailyMg: 4000
    },
    ibuprofen_100: {
        nameAr: 'إيبوبروفين شراب 100 mg/5 mL',
        nameEn: 'Ibuprofen Suspension 100 mg/5 mL',
        drugClass: 'ibuprofen',
        defaultMgKg: 10,
        rangeMgKg: [5, 10],
        strengthMg: 100,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 3,
        maxSingleMg: 400,
        maxDailyMgKg: 40,
        hardDailyMgKg: 40,
        maxDailyMg: 1200
    },
    amoxicillin_125_std: {
        nameAr: 'أموكسيسيلين شراب 125 mg/5 mL — جرعة قياسية',
        nameEn: 'Amoxicillin 125 mg/5 mL — Standard',
        drugClass: 'amoxicillin',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'standard',
        defaultDailyMgKg: 45,
        rangeDailyMgKg: [40, 50],
        strengthMg: 125,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 3,
        allowedFrequencies: [3, 2],
        maxDailyMg: 1500,
        adultWeightThresholdKg: 40,
        clinicalNoteEn: 'Standard regimen: 40–50 mg/kg/day divided q8h (3 doses/day) or q12h (2 doses/day); typical adult max 1500 mg/day.',
        clinicalNoteAr: 'النظام القياسي: 40–50 mg/kg/day مقسّمة كل 8 ساعات (q8h) أو كل 12 ساعة (q12h)؛ الحد الأقصى المعتاد للبالغين 1500 mg/day.'
    },
    amoxicillin_250_std: {
        nameAr: 'أموكسيسيلين شراب 250 mg/5 mL — جرعة قياسية',
        nameEn: 'Amoxicillin 250 mg/5 mL — Standard',
        drugClass: 'amoxicillin',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'standard',
        defaultDailyMgKg: 45,
        rangeDailyMgKg: [40, 50],
        strengthMg: 250,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 3,
        allowedFrequencies: [3, 2],
        maxDailyMg: 1500,
        adultWeightThresholdKg: 40,
        clinicalNoteEn: 'Standard regimen: 40–50 mg/kg/day divided q8h (3 doses/day) or q12h (2 doses/day); typical adult max 1500 mg/day.',
        clinicalNoteAr: 'النظام القياسي: 40–50 mg/kg/day مقسّمة كل 8 ساعات (q8h) أو كل 12 ساعة (q12h)؛ الحد الأقصى المعتاد للبالغين 1500 mg/day.'
    },
    amoxicillin_250_high: {
        nameAr: 'أموكسيسيلين شراب 250 mg/5 mL — جرعة عالية (AOM)',
        nameEn: 'Amoxicillin 250 mg/5 mL — High-Dose (AOM)',
        drugClass: 'amoxicillin',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'high_dose',
        defaultDailyMgKg: 90,
        rangeDailyMgKg: [80, 90],
        strengthMg: 250,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 2,
        allowedFrequencies: [2],
        maxDailyMg: 3000,
        adultWeightThresholdKg: 40,
        clinicalNoteEn: 'High-dose regimen (e.g., acute otitis media / AOM): 80–90 mg/kg/day divided q12h (2 doses/day); typical adult max 3000 mg/day.',
        clinicalNoteAr: 'الجرعة العالية (مثل التهاب الأذن الوسطى الحاد AOM): 80–90 mg/kg/day مقسّمة كل 12 ساعة (q12h)؛ الحد الأقصى المعتاد للبالغين 3000 mg/day.'
    },
    coamoxiclav_156: {
        nameAr: 'كو-أموكسيكلاف 156 mg/5 mL (125/31.25 — نسبة 4:1)',
        nameEn: 'Co-amoxiclav 156 mg/5 mL (125/31.25 — 4:1)',
        drugClass: 'coamoxiclav',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'standard',
        defaultDailyMgKg: 40,
        rangeDailyMgKg: [25, 45],
        strengthMg: 125,
        strengthUnit: 'mg/5mL',
        clavulanateMgPer5Ml: 31.25,
        clavulanateRatio: 4,
        clavulanateRatioLabel: '4:1',
        totalLabelStrengthEn: '156 mg/5 mL (125 mg amoxicillin + 31.25 mg clavulanate — 4:1)',
        totalLabelStrengthAr: '156 mg/5 mL (125 mg أموكسيسيلين + 31.25 mg كلافولانات — نسبة 4:1)',
        dosesPerDay: 3,
        allowedFrequencies: [3],
        maxDailyMg: 1500,
        adultWeightThresholdKg: 40,
        clinicalNoteEn: 'Calculated strictly on the amoxicillin component (125 mg/5 mL). Standard 25–45 mg/kg/day divided q8h. For high-dose (80–90 mg/kg/day), switch to a 14:1 formulation (600/42.9 mg/5 mL, e.g., Augmentin ES).',
        clinicalNoteAr: 'يُحسب حصرياً على مكوّن الأموكسيسيلين (125 mg/5 mL). الجرعة القياسية 25–45 mg/kg/day مقسّمة كل 8 ساعات (q8h). للجرعة العالية (80–90 mg/kg/day) يجب التحويل إلى تركيبة 14:1 (600/42.9 mg/5 mL مثل أوغمنتين ES).'
    },
    coamoxiclav_228: {
        nameAr: 'كو-أموكسيكلاف 228 mg/5 mL (200/28.5 — نسبة 7:1)',
        nameEn: 'Co-amoxiclav 228 mg/5 mL (200/28.5 — 7:1)',
        drugClass: 'coamoxiclav',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'standard',
        defaultDailyMgKg: 45,
        rangeDailyMgKg: [25, 45],
        strengthMg: 200,
        strengthUnit: 'mg/5mL',
        clavulanateMgPer5Ml: 28.5,
        clavulanateRatio: 7,
        clavulanateRatioLabel: '7:1',
        totalLabelStrengthEn: '228 mg/5 mL (200 mg amoxicillin + 28.5 mg clavulanate — 7:1)',
        totalLabelStrengthAr: '228 mg/5 mL (200 mg أموكسيسيلين + 28.5 mg كلافولانات — نسبة 7:1)',
        dosesPerDay: 2,
        allowedFrequencies: [2],
        maxDailyMg: 1750,
        adultWeightThresholdKg: 40,
        clinicalNoteEn: 'Calculated strictly on the amoxicillin component (200 mg/5 mL). Standard 25–45 mg/kg/day divided q12h. For high-dose (80–90 mg/kg/day), switch to a 14:1 formulation (600/42.9 mg/5 mL, e.g., Augmentin ES).',
        clinicalNoteAr: 'يُحسب حصرياً على مكوّن الأموكسيسيلين (200 mg/5 mL). الجرعة القياسية 25–45 mg/kg/day مقسّمة كل 12 ساعة (q12h). للجرعة العالية (80–90 mg/kg/day) يجب التحويل إلى تركيبة 14:1 (600/42.9 mg/5 mL مثل أوغمنتين ES).'
    },
    coamoxiclav_457: {
        nameAr: 'كو-أموكسيكلاف 457 mg/5 mL (400/57 — نسبة 7:1)',
        nameEn: 'Co-amoxiclav 457 mg/5 mL (400/57 — 7:1)',
        drugClass: 'coamoxiclav',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'standard',
        defaultDailyMgKg: 45,
        rangeDailyMgKg: [25, 45],
        strengthMg: 400,
        strengthUnit: 'mg/5mL',
        clavulanateMgPer5Ml: 57,
        clavulanateRatio: 7,
        clavulanateRatioLabel: '7:1',
        totalLabelStrengthEn: '457 mg/5 mL (400 mg amoxicillin + 57 mg clavulanate — 7:1)',
        totalLabelStrengthAr: '457 mg/5 mL (400 mg أموكسيسيلين + 57 mg كلافولانات — نسبة 7:1)',
        dosesPerDay: 2,
        allowedFrequencies: [2],
        maxDailyMg: 1750,
        adultWeightThresholdKg: 40,
        clinicalNoteEn: 'Calculated strictly on the amoxicillin component (400 mg/5 mL). Standard 25–45 mg/kg/day divided q12h. For high-dose (80–90 mg/kg/day), switch to a 14:1 formulation (600/42.9 mg/5 mL, e.g., Augmentin ES).',
        clinicalNoteAr: 'يُحسب حصرياً على مكوّن الأموكسيسيلين (400 mg/5 mL). الجرعة القياسية 25–45 mg/kg/day مقسّمة كل 12 ساعة (q12h). للجرعة العالية (80–90 mg/kg/day) يجب التحويل إلى تركيبة 14:1 (600/42.9 mg/5 mL مثل أوغمنتين ES).'
    },
    coamoxiclav_600_es: {
        nameAr: 'كو-أموكسيكلاف ES 600/42.9 mg/5 mL — جرعة عالية (نسبة 14:1)',
        nameEn: 'Co-amoxiclav ES 600/42.9 mg/5 mL — High-Dose (14:1)',
        drugClass: 'coamoxiclav',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'high_dose',
        defaultDailyMgKg: 90,
        rangeDailyMgKg: [80, 90],
        strengthMg: 600,
        strengthUnit: 'mg/5mL',
        clavulanateMgPer5Ml: 42.9,
        clavulanateRatio: 14,
        clavulanateRatioLabel: '14:1',
        totalLabelStrengthEn: '642.9 mg/5 mL (600 mg amoxicillin + 42.9 mg clavulanate — 14:1 ES)',
        totalLabelStrengthAr: '642.9 mg/5 mL (600 mg أموكسيسيلين + 42.9 mg كلافولانات — نسبة 14:1 ES)',
        dosesPerDay: 2,
        allowedFrequencies: [2],
        maxDailyMg: 3000,
        adultWeightThresholdKg: 40,
        clinicalNoteEn: 'High-dose 14:1 formulation (e.g., Augmentin ES, 600/42.9 mg/5 mL): delivers 80–90 mg/kg/day amoxicillin q12h while keeping clavulanate ≤ 6.4 mg/kg/day (< 10 mg/kg/day). Indicated for pediatric patients < 40 kg.',
        clinicalNoteAr: 'تركيبة الجرعة العالية بنسبة 14:1 (مثل أوغمنتين ES 600/42.9 mg/5 mL): توفّر 80–90 mg/kg/day أموكسيسيلين كل 12 ساعة مع إبقاء الكلافولانات ≤ 6.4 mg/kg/day (أقل من 10 mg/kg/day). مخصّصة للأطفال بوزن < 40 kg.'
    },
    azithromycin_200: {
        nameAr: 'أزيثرومايسين شراب 200 mg/5 mL',
        nameEn: 'Azithromycin Suspension 200 mg/5 mL',
        drugClass: 'azithromycin',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'standard',
        defaultDailyMgKg: 10,
        rangeDailyMgKg: [10, 10],
        strengthMg: 200,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 1,
        allowedFrequencies: [1],
        maxDailyMg: 500,
        adultWeightThresholdKg: null,
        minAgeNoteEn: 'Minimum age: Typically for children ≥ 6 months; consult a physician for younger infants.',
        minAgeNoteAr: 'العمر الأدنى: يُستخدم عادةً للأطفال بعمر ≥ 6 أشهر؛ يُرجى استشارة الطبيب للرضّع الأصغر سناً.',
        clinicalNoteEn: 'Standard 3-day regimen: 10 mg/kg/day once daily (q24h) for 3 days (max 500 mg/day). Alternative 5-day regimen: 10 mg/kg on Day 1 (max 500 mg), then 5 mg/kg once daily on Days 2–5 (max 250 mg/day).',
        clinicalNoteAr: 'النظام القياسي لمدة 3 أيام: 10 mg/kg/day مرة واحدة يومياً (q24h) لمدة 3 أيام (بحد أقصى 500 mg/day). البديل لمدة 5 أيام: 10 mg/kg في اليوم الأول (بحد أقصى 500 mg) ثم 5 mg/kg مرة يومياً في الأيام 2–5 (بحد أقصى 250 mg/day).'
    },
    cefixime_100: {
        nameAr: 'سيفيكسيم شراب 100 mg/5 mL',
        nameEn: 'Cefixime Suspension 100 mg/5 mL',
        drugClass: 'cefixime',
        isAntibiotic: true,
        doseBasis: 'perDay',
        regimenType: 'standard',
        defaultDailyMgKg: 8,
        rangeDailyMgKg: [8, 8],
        strengthMg: 100,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 1,
        allowedFrequencies: [1, 2],
        maxDailyMg: 400,
        adultWeightThresholdKg: null,
        minAgeNoteEn: 'Minimum age: Typically for children ≥ 6 months; consult a physician for younger infants.',
        minAgeNoteAr: 'العمر الأدنى: يُستخدم عادةً للأطفال بعمر ≥ 6 أشهر؛ يُرجى استشارة الطبيب للرضّع الأصغر سناً.',
        clinicalNoteEn: 'Standard regimen: 8 mg/kg/day once daily (q24h) or divided q12h (2 doses/day, 4 mg/kg/dose); max 400 mg/day.',
        clinicalNoteAr: 'النظام القياسي: 8 mg/kg/day مرة واحدة يومياً (q24h) أو مقسّمة كل 12 ساعة (q12h بمعدل 4 mg/kg للجرعة)؛ بحد أقصى 400 mg/day.'
    },
    custom: {
        nameAr: 'شراب مخصّص',
        nameEn: 'Custom Liquid / Suspension',
        drugClass: 'custom',
        defaultMgKg: null,
        rangeMgKg: null,
        strengthMg: null,
        strengthUnit: 'mg/5mL',
        dosesPerDay: 3,
        maxSingleMg: null,
        maxDailyMgKg: null,
        hardDailyMgKg: null,
        maxDailyMg: null
    }
};

function syncCalculatorGenderNote() {
    const note = document.getElementById('calcRenalGenderNote');
    if (!note) return;
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const g = getEffectiveGender();
    const defaulted = isUsingDefaultGender(false);
    const gLabel = g === 'female' ? (isEn ? 'Female' : 'أنثى') : (isEn ? 'Male' : 'ذكر');
    note.style.display = 'block';
    if (defaulted) {
        note.innerHTML = isEn
            ? `⚠️ Gender not specified — defaulting to <strong>${_escHtml(gLabel)}</strong> via <code>getEffectiveGender()</code> until explicitly selected below or in session profile.`
            : `⚠️ لم يتم تحديد الجنس — يتم استخدام الافتراضي <strong>(${_escHtml(gLabel)})</strong> تلقائياً لحساب eGFR و CrCl حتى يتم تحديد الجنس أدناه أو في الجلسة.`;
    } else {
        note.innerHTML = isEn
            ? `👤 Active session sex via <code>getEffectiveGender()</code>: <strong>${_escHtml(gLabel)}</strong> (applied automatically unless overridden below).`
            : `👤 الجنس المعتمد للجلسة تلقائياً: <strong>${_escHtml(gLabel)}</strong> (يُستخدم في حساب eGFR و CrCl ما لم يتم تغييره أدناه).`;
    }
    syncDefaultGenderNotices();
}

// Pure calculation helper: CKD-EPI 2021 eGFR (mL/min/1.73 m²) + Cockcroft-Gault CrCl (mL/min) + optional IBW/AdjBW
function calculateRenalFunction(params) {
    const p = params || {};
    const age = Number(p.age);
    const rawScr = Number(p.scr);
    const scrUnit = p.scrUnit === 'umol/L' ? 'umol/L' : 'mg/dL';
    const sex = (p.sex === 'female' || p.sex === 'male') ? p.sex : getEffectiveGender();
    const weightKg = (p.weightKg !== undefined && p.weightKg !== null && p.weightKg !== '') ? Number(p.weightKg) : NaN;
    const heightCm = (p.heightCm !== undefined && p.heightCm !== null && p.heightCm !== '') ? Number(p.heightCm) : NaN;

    if (!Number.isFinite(age) || age < 18 || age > 120 || !Number.isFinite(rawScr) || rawScr <= 0) {
        return null;
    }

    const scrMgDl = scrUnit === 'umol/L' ? (rawScr / 88.4) : rawScr;
    if (!Number.isFinite(scrMgDl) || scrMgDl <= 0) return null;

    // CKD-EPI 2021 race-free creatinine equation
    const isFemale = sex === 'female';
    const kappa = isFemale ? 0.7 : 0.9;
    const alpha = isFemale ? -0.241 : -0.302;
    const sexMult = isFemale ? 1.012 : 1.0;
    const ratio = scrMgDl / kappa;
    const egfrRaw = 142 * Math.pow(Math.min(ratio, 1), alpha) * Math.pow(Math.max(ratio, 1), -1.200) * Math.pow(0.9938, age) * sexMult;
    const egfr = Math.round(egfrRaw * 10) / 10;

    let stage = 'G1', status = 'normal';
    let stageAr = 'G1 — وظيفة كلوية طبيعية أو مرتفعة (≥ 90)', stageEn = 'G1 — Normal or High (≥ 90)';
    let dosingAr = 'عادةً لا يلزم تعديل جرعات معظم الأدوية الكلوية (تُراجع دائماً نشرة كل دواء وحالة المريض).';
    let dosingEn = 'Usually no renal dose reduction needed for most agents (always verify individual drug labeling and clinical context).';

    if (egfr < 15) {
        stage = 'G5'; status = 'danger';
        stageAr = 'G5 — قصور كلوي متقدم (< 15)';
        stageEn = 'G5 — Kidney Failure (< 15)';
        dosingAr = 'تتطلب معظم الأدوية المطروحة كلوياً تعديلاً جوهرياً للجرعة أو بديلاً آمناً، مع تجنب الأدوية السامة للكلى والمتابعة المباشرة مع طبيب الكلى.';
        dosingEn = 'Most renally cleared drugs require major dose adjustment or alternatives; avoid nephrotoxins and coordinate closely with nephrology.';
    } else if (egfr < 30) {
        stage = 'G4'; status = 'danger';
        stageAr = 'G4 — انخفاض شديد في وظائف الكلى (15–29)';
        stageEn = 'G4 — Severely Decreased (15–29)';
        dosingAr = 'العديد من الأدوية (مثل الميتفورمين، مضادات الالتهاب غير الستيرويدية، وبعض المضادات الحيوية ومميعات الدم) قد تكون ممنوعة أو تتطلب خفضاً للجرعة.';
        dosingEn = 'Many medications (e.g., metformin, NSAIDs, certain antibiotics and DOACs) may be contraindicated or require substantial dose reduction.';
    } else if (egfr < 45) {
        stage = 'G3b'; status = 'warning';
        stageAr = 'G3b — انخفاض متوسط إلى شديد (30–44)';
        stageEn = 'G3b — Moderately to Severely Decreased (30–44)';
        dosingAr = 'يُنصح بمراجعة الجرعات الكلوية بعناية (مثل الميتفورمين، SGLT2i، المضادات الحيوية، ومميعات الدم) ومراقبة الكهارل ووظائف الكلى.';
        dosingEn = 'Carefully review renal dosing thresholds (e.g., metformin, SGLT2i, antimicrobials, anticoagulants) and monitor electrolytes/SCr.';
    } else if (egfr < 60) {
        stage = 'G3a'; status = 'warning';
        stageAr = 'G3a — انخفاض طفيف إلى متوسط (45–59)';
        stageEn = 'G3a — Mildly to Moderately Decreased (45–59)';
        dosingAr = 'بعض الأدوية ذات النافذة العلاجية الضيقة أو الإطراح الكلوي العالي تحتاج التحقق من الحد الكلوي للجرعة وتجنب الاستخدام المزمن لـ NSAIDs.';
        dosingEn = 'Verify renal dosing cutoffs for narrow-therapeutic-index or renally cleared drugs and avoid chronic NSAID exposure.';
    } else if (egfr < 90) {
        stage = 'G2'; status = 'normal';
        stageAr = 'G2 — انخفاض طفيف (60–89)';
        stageEn = 'G2 — Mildly Decreased (60–89)';
        dosingAr = 'مقبولة لمعظم الجرعات القياسية، مع مراعاة تقييم CrCl للمرضى كبار السن أو ذوي الكتلة العضلية المنخفضة.';
        dosingEn = 'Generally acceptable for standard adult dosing; still consider CrCl in elderly patients or low muscle mass.';
    }

    // Cockcroft-Gault CrCl (mL/min) using actual weight when provided
    let crclActual = null;
    if (Number.isFinite(weightKg) && weightKg > 0) {
        const rawCg = ((140 - age) * weightKg) / (72 * scrMgDl) * (isFemale ? 0.85 : 1.0);
        crclActual = Math.round(rawCg * 10) / 10;
    }

    // Optional Devine IBW & Adjusted Body Weight (AdjBW) helper
    let ibwKg = null;
    let adjBwKg = null;
    let crclIbw = null;
    let crclAdj = null;
    if (Number.isFinite(heightCm) && heightCm >= 100 && heightCm <= 240) {
        const heightInches = heightCm / 2.54;
        const inchesOver60 = Math.max(0, heightInches - 60);
        const rawIbw = (isFemale ? 45.5 : 50.0) + (2.3 * inchesOver60);
        ibwKg = Math.round(rawIbw * 10) / 10;
        if (ibwKg > 0) {
            crclIbw = Math.round((((140 - age) * ibwKg) / (72 * scrMgDl) * (isFemale ? 0.85 : 1.0)) * 10) / 10;
        }
        if (Number.isFinite(weightKg) && weightKg > ibwKg * 1.2) {
            adjBwKg = Math.round((ibwKg + 0.4 * (weightKg - ibwKg)) * 10) / 10;
            crclAdj = Math.round((((140 - age) * adjBwKg) / (72 * scrMgDl) * (isFemale ? 0.85 : 1.0)) * 10) / 10;
        }
    }

    const warningsAr = [];
    const warningsEn = [];
    const possibleUnitMismatch = (scrUnit === 'mg/dL' && rawScr > 20);

    if (possibleUnitMismatch) {
        warningsAr.push(`تنبيه وحدة الكرياتينين (${rawScr} mg/dL): القيمة تتجاوز 20 mg/dL وقد تكون بوحدة µmol/L — يرجى التحقق من وحدة المختبر قبل اعتماد النتيجة.`);
        warningsEn.push(`Creatinine unit alert (${rawScr} mg/dL): value exceeds 20 mg/dL and may actually be in µmol/L — please check the lab unit before relying on this result.`);
    }
    if (Number.isFinite(weightKg) && weightKg > 0 && (weightKg < 30 || weightKg > 250)) {
        warningsAr.push(`تنبيه وزن خارج النطاق المعتاد للبالغين (${weightKg} kg): النطاق المرجعي للحاسبة هو 30–250 kg — يرجى التأكد من دقة الوزن والوحدة (kg).`);
        warningsEn.push(`Weight sanity alert (${weightKg} kg): outside the typical adult range (30–250 kg) — please verify weight accuracy and unit (kg).`);
    }
    if (Number.isFinite(heightCm) && heightCm > 0 && (heightCm < 100 || heightCm > 240)) {
        warningsAr.push(`تنبيه طول خارج النطاق المعتاد للبالغين (${heightCm} cm): النطاق المرجعي هو 100–240 cm — يرجى التأكد من إدخال الطول بالسنتيمتر (cm).`);
        warningsEn.push(`Height sanity alert (${heightCm} cm): outside the typical adult range (100–240 cm) — please verify height was entered in centimeters (cm).`);
    }
    if (age > 100) {
        warningsAr.push(`تنبيه فئة كبار السن جداً (${age} سنة): معادلتا CKD-EPI 2021 وCockcroft-Gault تقديريتان في الأعمار فوق 100 سنة وتتطلبان تفسيراً سريرياً حذراً.`);
        warningsEn.push(`Very elderly age alert (${age} y): CKD-EPI 2021 and Cockcroft-Gault are approximate estimates above 100 years and require careful clinical correlation.`);
    }

    return {
        age,
        sex,
        scrInput: rawScr,
        scrUnit,
        scrMgDl: Math.round(scrMgDl * 100) / 100,
        egfr,
        stage,
        status,
        stageAr,
        stageEn,
        dosingAr,
        dosingEn,
        weightKg: Number.isFinite(weightKg) && weightKg > 0 ? weightKg : null,
        heightCm: Number.isFinite(heightCm) && heightCm > 0 ? heightCm : null,
        crclActual,
        ibwKg,
        adjBwKg,
        crclIbw,
        crclAdj,
        possibleUnitMismatch,
        warningsAr,
        warningsEn
    };
}

function runRenalCalculator() {
    const isEn = currentLang === 'en';
    const age = parseFloat(document.getElementById('calcRenalAge').value);
    const sexSel = document.getElementById('calcRenalSex').value;
    const scr = parseFloat(document.getElementById('calcRenalScr').value);
    const scrUnit = document.getElementById('calcRenalScrUnit').value;
    const weightVal = document.getElementById('calcRenalWeight').value;
    const heightVal = document.getElementById('calcRenalHeight').value;

    const res = calculateRenalFunction({
        age,
        sex: sexSel === 'auto' ? getEffectiveGender() : sexSel,
        scr,
        scrUnit,
        weightKg: weightVal,
        heightCm: heightVal
    });

    if (!res) {
        showAlert(
            T('alert_warn'),
            isEn ? 'Please enter a valid adult Age (18–120 years) and Serum Creatinine (> 0).' : 'الرجاء إدخال عمر بالغ صحيح (18–120 سنة) وقيمة كرياتينين المصل (> 0).'
        );
        return;
    }

    const sexLabel = res.sex === 'female' ? (isEn ? 'Female' : 'أنثى') : (isEn ? 'Male' : 'ذكر');
    const usedDefaultSex = sexSel === 'auto' && isUsingDefaultGender(false);
    const crclStatus = res.crclActual === null ? '' : (res.crclActual < 30 ? 'danger' : (res.crclActual < 60 ? 'warning' : 'normal'));

    let html = usedDefaultSex ? buildDefaultGenderNoticeHtml(isEn, false, true) : '';
    const renalWarns = isEn ? (res.warningsEn || []) : (res.warningsAr || []);
    if (renalWarns.length > 0) {
        html += `<div class="recommendation-box calc-guard-warning" style="border-inline-start:4px solid #d97706;background:rgba(245,158,11,0.10);margin-bottom:12px;">
            <h4>${isEn ? '⚠️ Unit & Input Sanity Alerts — Verify Before Relying on Result' : '⚠️ تنبيهات التحقق من الوحدات والمدخلات — يرجى المراجعة قبل اعتماد النتيجة'}</h4>
            <ul>${renalWarns.map(w => `<li><strong>⚠️ ${_escHtml(w)}</strong></li>`).join('')}</ul>
        </div>`;
    }
    html += `<div class="calc-kpi-grid">
        <div class="calc-kpi-card ${res.status}">
            <div class="calc-kpi-label">${isEn ? 'CKD-EPI 2021 eGFR' : 'معدل الترشيح eGFR'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${res.egfr}</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">mL/min/1.73 m² (${_escHtml(res.stage)})</div>
        </div>`;

    if (res.crclActual !== null) {
        html += `<div class="calc-kpi-card ${crclStatus}">
            <div class="calc-kpi-label">${isEn ? 'Cockcroft-Gault CrCl' : 'تصفية الكرياتينين CrCl'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${res.crclActual}</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">mL/min (${isEn ? 'Actual Wt' : 'الوزن الفعلي'})</div>
        </div>`;
    }
    if (res.crclAdj !== null) {
        html += `<div class="calc-kpi-card ${res.crclAdj < 30 ? 'danger' : (res.crclAdj < 60 ? 'warning' : 'normal')}">
            <div class="calc-kpi-label">${isEn ? 'CrCl (Adjusted BW)' : 'CrCl (بالوزن المعدّل)'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${res.crclAdj}</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">mL/min (AdjBW ${res.adjBwKg} kg)</div>
        </div>`;
    }
    html += `</div>`;

    html += `<div class="result-item">
        <span class="result-label">${isEn ? 'KDIGO Stage' : 'التصنيف الكلوي (KDIGO)'}</span>
        <span class="result-value ${res.status}">${_escHtml(isEn ? res.stageEn : res.stageAr)}</span>
    </div>`;

    if (res.scrUnit === 'umol/L') {
        html += `<div class="result-item">
            <span class="result-label">${isEn ? 'Converted Creatinine' : 'الكرياتينين بعد التحويل'}</span>
            <span class="result-value" dir="ltr" style="unicode-bidi:isolate;">${res.scrInput} µmol/L ÷ 88.4 = ${res.scrMgDl} mg/dL</span>
        </div>`;
    }

    if (res.ibwKg !== null) {
        const bwDetail = res.adjBwKg !== null
            ? (isEn
                ? `IBW: ${res.ibwKg} kg (CrCl ${res.crclIbw} mL/min) • AdjBW (>120% IBW): ${res.adjBwKg} kg (CrCl ${res.crclAdj} mL/min)`
                : `الوزن المثالي IBW: ${res.ibwKg} kg (CrCl ${res.crclIbw} mL/min) • الوزن المعدّل AdjBW: ${res.adjBwKg} kg (CrCl ${res.crclAdj} mL/min)`)
            : (isEn
                ? `Devine IBW: ${res.ibwKg} kg (CrCl using IBW: ${res.crclIbw} mL/min)`
                : `الوزن المثالي IBW: ${res.ibwKg} kg (CrCl بالوزن المثالي: ${res.crclIbw} mL/min)`);
        html += `<div class="result-item">
            <span class="result-label">${isEn ? 'Weight Basis (IBW / AdjBW)' : 'مرجع الوزن (IBW / AdjBW)'}</span>
            <span class="result-value" dir="ltr" style="unicode-bidi:isolate;font-size:0.84rem;">${_escHtml(bwDetail)}</span>
        </div>`;
    }

    html += `<div class="recommendation-box">
        <h4>${isEn ? '💊 Renal Dosing Awareness' : '💊 ملاحظة التعديل الدوائي الكلوي'}</h4>
        <ul>
            <li>${_escHtml(isEn ? res.dosingEn : res.dosingAr)}</li>
            <li>${_escHtml(isEn
                ? 'Cockcroft-Gault weight tip: use Actual Body Weight if underweight (< IBW), Ideal Body Weight (IBW) if normal weight, or Adjusted Body Weight (AdjBW = IBW + 0.4 × [ABW − IBW]) if weight > 120% IBW for most renally adjusted medications.'
                : 'إرشاد الوزن في كوكروفت-غولت: يُستخدم الوزن الفعلي عند نقص الوزن (< IBW)، والوزن المثالي (IBW) في الوزن الطبيعي، والوزن المعدّل (AdjBW = IBW + 0.4 × [الفعلي − المثالي]) عند السمنة (> 120% من IBW) لمعظم الأدوية.')}</li>
            <li>${_escHtml(isEn
                ? 'Special populations: Adult reference equations only — pregnancy and pediatric patients require specialist equations and reference ranges.'
                : 'الفئات الخاصة: هذه المعادلات والنطاقات المرجعية للبالغين فقط — تتطلب حالات الحمل والأطفال معادلات ونطاقات مرجعية متخصصة.')}</li>
        </ul>
    </div>`;

    html += `<div class="calc-formula-box">
        <strong>${isEn ? 'Inputs & Formula:' : 'المدخلات والمعادلات:'}</strong>
        <span dir="ltr" style="unicode-bidi:isolate;">Age ${res.age} y, ${_escHtml(sexLabel)}, SCr ${res.scrMgDl} mg/dL${res.weightKg ? `, Wt ${res.weightKg} kg` : ''}</span><br>
        <span dir="ltr" style="unicode-bidi:isolate;">CKD-EPI 2021: 142 × min(SCr/κ,1)^α × max(SCr/κ,1)^−1.200 × 0.9938^Age${res.sex === 'female' ? ' × 1.012' : ''}</span><br>
        <span dir="ltr" style="unicode-bidi:isolate;">Cockcroft-Gault: [(140 − Age) × Weight(kg)] / (72 × SCr)${res.sex === 'female' ? ' × 0.85' : ''}</span>
    </div>`;

    activeCalculatorResults.renal = res;
    document.getElementById('calcRenalResultContent').innerHTML = html;
    const box = document.getElementById('calcRenalResult');
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
    if (typeof renderMedInteractionSummary === 'function' && typeof getActiveSessionMedications === 'function' && getActiveSessionMedications().length > 0) {
        renderMedInteractionSummary();
    }
}

// Pure calculation helper: BMI (kg/m²) supporting cm or m
function calculateBmiMetrics(params) {
    const p = params || {};
    const weightKg = Number(p.weightKg);
    const rawHeight = Number(p.height);
    const heightUnit = p.heightUnit === 'm' ? 'm' : 'cm';

    if (!Number.isFinite(weightKg) || weightKg <= 0 || !Number.isFinite(rawHeight) || rawHeight <= 0) {
        return null;
    }

    const heightM = heightUnit === 'm' ? rawHeight : (rawHeight / 100);
    if (!Number.isFinite(heightM) || heightM < 0.4 || heightM > 2.8) return null;

    const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
    const healthyMinKg = Math.round((18.5 * heightM * heightM) * 10) / 10;
    const healthyMaxKg = Math.round((24.9 * heightM * heightM) * 10) / 10;

    let categoryKey = 'normal', status = 'normal';
    let labelAr = 'وزن طبيعي (Normal)', labelEn = 'Normal Weight';
    let noteAr = 'مؤشر كتلة الجسم ضمن النطاق الصحي العام (18.5–24.9 kg/m²). حافظ على النشاط البدني والتغذية المتوازنة.';
    let noteEn = 'BMI is within the standard healthy range (18.5–24.9 kg/m²). Maintain balanced nutrition and regular physical activity.';

    if (bmi < 18.5) {
        categoryKey = 'underweight'; status = 'warning';
        labelAr = 'نقص الوزن (Underweight)'; labelEn = 'Underweight (< 18.5)';
        noteAr = 'نقص الوزن قد يترافق مع نقص غذائي أو حاجة لمراجعة جرعات الأدوية المعتمدة على الوزن مع الطبيب أو الصيدلي.';
        noteEn = 'Underweight status may warrant nutritional assessment and weight-based dosing review with a clinician.';
    } else if (bmi < 25) {
        categoryKey = 'normal'; status = 'normal';
    } else if (bmi < 30) {
        categoryKey = 'overweight'; status = 'warning';
        labelAr = 'زيادة وزن (Overweight)'; labelEn = 'Overweight (25.0–29.9)';
        noteAr = 'تُفيد التعديلات التدريجية في نمط الحياة (النشاط البدني وتنظيم السعرات) في خفض المخاطر القلبية والأيضية.';
        noteEn = 'Gradual lifestyle optimization (physical activity and balanced nutrition) helps lower cardiometabolic risk.';
    } else if (bmi < 35) {
        categoryKey = 'obesity_1'; status = 'danger';
        labelAr = 'سمنة — الدرجة الأولى (Obesity Class I)'; labelEn = 'Obesity Class I (30.0–34.9)';
        noteAr = 'تُنصح بخطة متابعة طبية وتغذوية منظمة، ومراعاة الوزن المثالي/المعدّل عند حساب بعض الجرعات الدوائية.';
        noteEn = 'Structured medical/nutritional follow-up is advised; consider IBW/AdjBW when dosing select medications.';
    } else if (bmi < 40) {
        categoryKey = 'obesity_2'; status = 'danger';
        labelAr = 'سمنة — الدرجة الثانية (Obesity Class II)'; labelEn = 'Obesity Class II (35.0–39.9)';
        noteAr = 'يرتبط هذا النطاق بزيادة خطر السكري وارتفاع الضغط واضطراب الدهون؛ يُنصح بالتقييم الطبي الشامل.';
        noteEn = 'Associated with higher cardiometabolic risk (diabetes, hypertension, dyslipidemia); comprehensive medical evaluation is recommended.';
    } else {
        categoryKey = 'obesity_3'; status = 'danger';
        labelAr = 'سمنة — الدرجة الثالثة (Obesity Class III)'; labelEn = 'Obesity Class III (≥ 40.0)';
        noteAr = 'يُنصح بمتابعة طبية متخصصة لخيارات إنقاص الوزن ومراجعة جرعات الأدوية الحساسة للوزن (مثل مميعات الدم والمضادات الحيوية).';
        noteEn = 'Specialized medical follow-up is recommended for weight management and dosing review of weight-sensitive medications.';
    }

    return {
        weightKg,
        heightInput: rawHeight,
        heightUnit,
        heightM: Math.round(heightM * 100) / 100,
        bmi,
        categoryKey,
        status,
        labelAr,
        labelEn,
        noteAr,
        noteEn,
        healthyMinKg,
        healthyMaxKg
    };
}

function runBmiCalculator() {
    const isEn = currentLang === 'en';
    const weightKg = parseFloat(document.getElementById('calcBmiWeight').value);
    const height = parseFloat(document.getElementById('calcBmiHeight').value);
    const heightUnit = document.getElementById('calcBmiHeightUnit').value;

    const res = calculateBmiMetrics({ weightKg, height, heightUnit });
    if (!res) {
        showAlert(
            T('alert_warn'),
            isEn ? 'Please enter a valid Weight (kg) and Height (cm or m).' : 'الرجاء إدخال وزن صحيح (kg) وطول صحيح (cm أو m).'
        );
        return;
    }

    let html = `<div class="calc-kpi-grid">
        <div class="calc-kpi-card ${res.status}">
            <div class="calc-kpi-label">${isEn ? 'Body Mass Index (BMI)' : 'مؤشر كتلة الجسم (BMI)'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${res.bmi}</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">kg/m²</div>
        </div>
        <div class="calc-kpi-card normal">
            <div class="calc-kpi-label">${isEn ? 'Reference Healthy Weight' : 'نطاق الوزن الصحي المرجعي'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;font-size:1.15rem;">${res.healthyMinKg} – ${res.healthyMaxKg}</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">kg (BMI 18.5–24.9)</div>
        </div>
    </div>`;

    html += `<div class="result-item">
        <span class="result-label">${isEn ? 'WHO Classification' : 'تصنيف منظمة الصحة العالمية'}</span>
        <span class="result-value ${res.status}">${_escHtml(isEn ? res.labelEn : res.labelAr)}</span>
    </div>`;

    html += `<div class="recommendation-box">
        <h4>${isEn ? '💡 Clinical Note' : '💡 ملاحظة إكلينيكية'}</h4>
        <ul><li>${_escHtml(isEn ? res.noteEn : res.noteAr)}</li></ul>
    </div>`;

    html += `<div class="calc-formula-box">
        <strong>${isEn ? 'Formula:' : 'المعادلة:'}</strong>
        <span dir="ltr" style="unicode-bidi:isolate;">BMI = ${res.weightKg} kg / (${res.heightM} m)² = ${res.bmi} kg/m²</span>
    </div>`;

    activeCalculatorResults.bmi = res;
    document.getElementById('calcBmiResultContent').innerHTML = html;
    const box = document.getElementById('calcBmiResult');
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
}

// Pure calculation helper: Albumin-Corrected Calcium (mg/dL), supporting Albumin in g/dL or g/L (÷10)
function calculateCorrectedCalciumMetrics(params) {
    const p = params || {};
    const totalCa = Number(p.totalCa);
    const rawAlb = Number(p.albumin);
    const albuminUnit = p.albuminUnit === 'g/L' ? 'g/L' : 'g/dL';

    if (!Number.isFinite(totalCa) || totalCa <= 0 || !Number.isFinite(rawAlb) || rawAlb <= 0) {
        return null;
    }

    const albuminGdL = albuminUnit === 'g/L' ? (rawAlb / 10) : rawAlb;
    if (!Number.isFinite(albuminGdL) || albuminGdL <= 0) return null;

    const correctedCaRaw = totalCa + 0.8 * (4.0 - albuminGdL);
    const correctedCa = Math.round(correctedCaRaw * 100) / 100;
    const adjustment = Math.round((correctedCaRaw - totalCa) * 100) / 100;

    let status = 'normal';
    let labelAr = 'طبيعي (8.5–10.5 mg/dL)', labelEn = 'Normal (8.5–10.5 mg/dL)';
    let noteAr = 'قيمة الكالسيوم المصحّح تقع ضمن النطاق المرجعي الطبيعي للبالغين (8.5–10.5 mg/dL). يُفسّر دائماً ضمن السياق السريري ومستوى فيتامين د وPTH.';
    let noteEn = 'Corrected calcium falls within the typical adult reference range (8.5–10.5 mg/dL). Always interpret alongside clinical symptoms, Vitamin D, and PTH.';

    if (correctedCa < 7.5) {
        status = 'danger';
        labelAr = 'انخفاض ملحوظ في الكالسيوم المصحّح (< 7.5 mg/dL)';
        labelEn = 'Marked Hypocalcemia (< 7.5 mg/dL)';
        noteAr = 'انخفاض ملحوظ يتطلب تقييماً طبياً عاجلاً والتحقق من الأعراض (تنميل، تشنج عضلي) مع فحص الكالسيوم المتأين والمغنيسيوم وفيتامين د.';
        noteEn = 'Markedly low corrected calcium warrants prompt physician evaluation, symptom review, and checking ionized calcium, magnesium, and Vitamin D.';
    } else if (correctedCa < 8.5) {
        status = 'warning';
        labelAr = 'انخفاض الكالسيوم المصحّح (Hypocalcemia)';
        labelEn = 'Low Corrected Calcium (< 8.5 mg/dL)';
        noteAr = 'انخفاض الكالسيوم المصحّح يُنصح بمتابعته بهدوء مع الطبيب إلى جانب المغنيسيوم وفيتامين د ومراجعة الأدوية المؤثرة (مثل PPIs أو مدرات العروة).';
        noteEn = 'Low corrected calcium should be reviewed calmly with a physician alongside magnesium, Vitamin D, and contributing medications.';
    } else if (correctedCa >= 12.0) {
        status = 'danger';
        labelAr = 'ارتفاع ملحوظ في الكالسيوم المصحّح (≥ 12.0 mg/dL)';
        labelEn = 'Marked Hypercalcemia (≥ 12.0 mg/dL)';
        noteAr = 'ارتفاع ملحوظ يتطلب مراجعة طبية عاجلة وتقييم الأسباب ومراجعة مكملات الكالسيوم وفيتامين د ومدرات الثيازيد.';
        noteEn = 'Marked hypercalcemia warrants prompt medical evaluation and review of calcium/Vitamin D supplements and thiazide diuretics.';
    } else if (correctedCa > 10.5) {
        status = 'warning';
        labelAr = 'ارتفاع الكالسيوم المصحّح (Hypercalcemia)';
        labelEn = 'Elevated Corrected Calcium (> 10.5 mg/dL)';
        noteAr = 'ارتفاع الكالسيوم المصحّح يُنصح بمراجعته مع الطبيب وتقييم مستوى PTH وفيتامين د ومكملات الكالسيوم.';
        noteEn = 'Elevated corrected calcium should be discussed with a physician along with PTH, Vitamin D, and calcium supplementation review.';
    }

    const possibleUnitMismatch = (albuminUnit === 'g/dL' && rawAlb >= 15);
    const totalCaUnitWarning = totalCa > 20;
    const warningsAr = [];
    const warningsEn = [];

    if (totalCaUnitWarning) {
        warningsAr.push(`تنبيه وحدة الكالسيوم الكلي (${totalCa} mg/dL): القيمة تتجاوز 20 mg/dL وقد تكون خطأ إدخال أو بوحدة mmol/L — يرجى التحقق من وحدة المختبر قبل اعتماد النتيجة.`);
        warningsEn.push(`Total calcium unit alert (${totalCa} mg/dL): value exceeds 20 mg/dL and likely reflects a unit error (e.g., mmol/L) — please verify the lab unit before relying on this result.`);
    }
    if (possibleUnitMismatch) {
        warningsAr.push(`تنبيه وحدة الألبومين (${rawAlb} g/dL): القيمة تبدو مرتفعة لوحدة g/dL — إذا كان المختبر يستخدم g/L يرجى اختيار وحدة g/L أعلاه.`);
        warningsEn.push(`Albumin unit alert (${rawAlb} g/dL): value looks high for g/dL — if your lab reports albumin in g/L, switch the unit selector to g/L.`);
    }
    return {
        totalCa,
        albuminInput: rawAlb,
        albuminUnit,
        albuminGdL: Math.round(albuminGdL * 100) / 100,
        correctedCa,
        adjustment,
        status,
        labelAr,
        labelEn,
        noteAr,
        noteEn,
        possibleUnitMismatch,
        totalCaUnitWarning,
        warningsAr,
        warningsEn
    };
}

function runCorrectedCalciumCalculator() {
    const isEn = currentLang === 'en';
    const totalCa = parseFloat(document.getElementById('calcTotalCa').value);
    const albumin = parseFloat(document.getElementById('calcAlbumin').value);
    const albuminUnit = document.getElementById('calcAlbuminUnit').value;

    const res = calculateCorrectedCalciumMetrics({ totalCa, albumin, albuminUnit });
    if (!res) {
        showAlert(
            T('alert_warn'),
            isEn ? 'Please enter valid Total Serum Calcium (mg/dL) and Albumin values (> 0).' : 'الرجاء إدخال قيم صحيحة للكالسيوم الكلي (mg/dL) والألبومين (> 0).'
        );
        return;
    }

    const sign = res.adjustment >= 0 ? '+' : '';
    const caWarns = isEn ? (res.warningsEn || []) : (res.warningsAr || []);
    let html = '';
    if (caWarns.length > 0) {
        html += `<div class="recommendation-box calc-guard-warning" style="border-inline-start:4px solid #d97706;background:rgba(245,158,11,0.10);margin-bottom:12px;">
            <h4>${isEn ? '⚠️ Unit & Input Sanity Alerts — Verify Before Relying on Result' : '⚠️ تنبيهات التحقق من الوحدات والمدخلات — يرجى المراجعة قبل اعتماد النتيجة'}</h4>
            <ul>${caWarns.map(w => `<li><strong>⚠️ ${_escHtml(w)}</strong></li>`).join('')}</ul>
        </div>`;
    }
    html += `<div class="calc-kpi-grid">
        <div class="calc-kpi-card ${res.status}">
            <div class="calc-kpi-label">${isEn ? 'Corrected Calcium' : 'الكالسيوم المصحّح'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${res.correctedCa}</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">mg/dL (${sign}${res.adjustment})</div>
        </div>
        <div class="calc-kpi-card">
            <div class="calc-kpi-label">${isEn ? 'Measured Total Ca' : 'الكالسيوم الكلي المقاس'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${res.totalCa}</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">mg/dL • Alb ${res.albuminGdL} g/dL</div>
        </div>
    </div>`;

    html += `<div class="result-item">
        <span class="result-label">${isEn ? 'Interpretation' : 'التفسير السريري'}</span>
        <span class="result-value ${res.status}">${_escHtml(isEn ? res.labelEn : res.labelAr)}</span>
    </div>`;

    if (res.albuminUnit === 'g/L') {
        html += `<div class="result-item">
            <span class="result-label">${isEn ? 'Albumin Unit Conversion' : 'تحويل وحدة الألبومين'}</span>
            <span class="result-value" dir="ltr" style="unicode-bidi:isolate;">${res.albuminInput} g/L ÷ 10 = ${res.albuminGdL} g/dL</span>
        </div>`;
    }

    html += `<div class="recommendation-box">
        <h4>${isEn ? '💡 Calm Clinical Guidance' : '💡 ملاحظة سريرية مطمئنة'}</h4>
        <ul>
            <li>${_escHtml(isEn ? res.noteEn : res.noteAr)}</li>
            <li>${_escHtml(isEn
                ? 'Clinical caveat: Albumin correction is most useful in hypoalbuminemia (albumin < 4.0 g/dL). In critical illness, severe acid–base disturbances, or advanced CKD, direct ionized calcium is preferred.'
                : 'ملاحظة سريرية: يفيد تصحيح الكالسيوم بشكل أساسي عند انخفاض الألبومين (< 4.0 g/dL). وفي الحالات الحرجة أو اضطرابات الحموضة والقلوية يُفضّل قياس الكالسيوم المتأين (Ionized Calcium) مباشرة.')}</li>
            <li>${_escHtml(isEn
                ? 'Special populations: Adult reference ranges and equations only — pregnancy and pediatric patients require specialist ranges.'
                : 'الفئات الخاصة: هذه المعادلة والنطاقات المرجعية للبالغين فقط — تتطلب حالات الحمل والأطفال نطاقات مرجعية متخصصة.')}</li>
        </ul>
    </div>`;

    html += `<div class="calc-formula-box">
        <strong>${isEn ? 'Formula:' : 'المعادلة:'}</strong>
        <span dir="ltr" style="unicode-bidi:isolate;">Corrected Ca = ${res.totalCa} + 0.8 × (4.0 − ${res.albuminGdL}) = ${res.correctedCa} mg/dL</span>
    </div>`;

    activeCalculatorResults.calcium = res;
    document.getElementById('calcCalciumResultContent').innerHTML = html;
    const box = document.getElementById('calcCalciumResult');
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
}

function syncLiquidDoseInputLabels() {
    const presetSel = document.getElementById('calcLiquidPreset');
    if (!presetSel) return;
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const presetKey = presetSel.value || 'paracetamol_120';
    const spec = LIQUID_DOSE_PRESETS[presetKey] || LIQUID_DOSE_PRESETS.custom;
    const labelEl = document.getElementById('calcLiquidDoseLabel');
    const doseEl = document.getElementById('calcLiquidDoseMgKg');
    const hintEl = document.getElementById('calcLiquidPresetHint');

    if (spec.doseBasis === 'perDay') {
        const rng = Array.isArray(spec.rangeDailyMgKg)
            ? (spec.rangeDailyMgKg[0] === spec.rangeDailyMgKg[1]
                ? `${spec.rangeDailyMgKg[0]}`
                : `${spec.rangeDailyMgKg[0]}–${spec.rangeDailyMgKg[1]}`)
            : `${spec.defaultDailyMgKg}`;
        if (labelEl) {
            labelEl.dataset.ar = 'الجرعة اليومية بالوزن (mg/kg/day)';
            labelEl.dataset.en = 'Total Daily Dose (mg/kg/day)';
            labelEl.textContent = isEn ? labelEl.dataset.en : labelEl.dataset.ar;
        }
        if (doseEl && spec.defaultDailyMgKg != null) {
            doseEl.dataset.phAr = `افتراضي: ${spec.defaultDailyMgKg} (${rng} mg/kg/day)`;
            doseEl.dataset.phEn = `Default: ${spec.defaultDailyMgKg} (${rng} mg/kg/day)`;
            doseEl.placeholder = isEn ? doseEl.dataset.phEn : doseEl.dataset.phAr;
        }
        if (hintEl) {
            const freqLabelMap = { 4: 'q6h', 3: 'q8h', 2: 'q12h', 1: 'q24h' };
            const freqList = Array.isArray(spec.allowedFrequencies) && spec.allowedFrequencies.length > 0
                ? spec.allowedFrequencies.map(f => freqLabelMap[f] || `${f}×/day`).join(' / ')
                : (freqLabelMap[spec.dosesPerDay] || `${spec.dosesPerDay}×/day`);
            const strengthLabel = isEn
                ? (spec.totalLabelStrengthEn || `${spec.strengthMg} ${spec.strengthUnit === 'mg/mL' ? 'mg/mL' : 'mg/5 mL'}`)
                : (spec.totalLabelStrengthAr || `${spec.strengthMg} ${spec.strengthUnit === 'mg/mL' ? 'mg/mL' : 'mg/5 mL'}`);
            const maxPart = spec.maxDailyMg != null
                ? (isEn ? ` · Adult max ${spec.maxDailyMg} mg/day` : ` · الحد الأقصى ${spec.maxDailyMg} mg/day`)
                : '';
            const summaryText = `${strengthLabel} · ${rng} mg/kg/day · ${freqList}${maxPart}`;
            const parts = [`<div style="margin-bottom:4px;"><strong>${formatBidiSafeHtml(summaryText, isEn)}</strong></div>`];
            if (isEn ? spec.clinicalNoteEn : spec.clinicalNoteAr) {
                parts.push(`<div>💊 ${formatBidiSafeHtml(isEn ? spec.clinicalNoteEn : spec.clinicalNoteAr, isEn)}</div>`);
            }
            if (isEn ? spec.minAgeNoteEn : spec.minAgeNoteAr) {
                parts.push(`<div style="margin-top:4px;"><strong>👶 ${formatBidiSafeHtml(isEn ? spec.minAgeNoteEn : spec.minAgeNoteAr, isEn)}</strong></div>`);
            }
            hintEl.innerHTML = parts.join('');
            hintEl.style.display = 'block';
        }
    } else {
        if (labelEl) {
            labelEl.dataset.ar = 'الجرعة بالوزن (mg/kg لكل جرعة)';
            labelEl.dataset.en = 'Dose per Administration (mg/kg/dose)';
            labelEl.textContent = isEn ? labelEl.dataset.en : labelEl.dataset.ar;
        }
        if (doseEl) {
            doseEl.dataset.phAr = 'افتراضي: 15 (10–15 للباراسيتامول)';
            doseEl.dataset.phEn = 'Default: 15 (10–15 for Paracetamol)';
            doseEl.placeholder = isEn ? doseEl.dataset.phEn : doseEl.dataset.phAr;
        }
        if (hintEl) {
            if (spec.drugClass !== 'custom' && spec.strengthMg != null && Array.isArray(spec.rangeMgKg)) {
                const freqLabelMap = { 4: 'q6h', 3: 'q8h', 2: 'q12h', 1: 'q24h' };
                const unitLabel = spec.strengthUnit === 'mg/mL' ? 'mg/mL' : 'mg/5 mL';
                const interval = freqLabelMap[spec.dosesPerDay] || `${spec.dosesPerDay}×/day`;
                const rng = spec.rangeMgKg[0] === spec.rangeMgKg[1]
                    ? `${spec.rangeMgKg[0]}`
                    : `${spec.rangeMgKg[0]}–${spec.rangeMgKg[1]}`;
                const maxParts = [];
                if (spec.maxDailyMgKg != null) maxParts.push(`${spec.maxDailyMgKg} mg/kg/day`);
                if (spec.maxDailyMg != null) maxParts.push(`${spec.maxDailyMg} mg/day`);
                const maxText = maxParts.length > 0
                    ? (isEn ? ` · Max ${maxParts.join(' / ')}` : ` · الحد الأقصى ${maxParts.join(' / ')}`)
                    : '';
                const summaryText = `${spec.strengthMg} ${unitLabel} · ${rng} mg/kg/dose · ${interval}${maxText}`;
                hintEl.innerHTML = `<div><strong>💊 ${formatBidiSafeHtml(summaryText, isEn)}</strong></div>`;
                hintEl.style.display = 'block';
            } else {
                hintEl.style.display = 'none';
                hintEl.innerHTML = '';
            }
        }
    }
}

function applyLiquidDosePreset() {
    const presetSel = document.getElementById('calcLiquidPreset');
    const presetKey = presetSel ? presetSel.value : 'paracetamol_120';
    const spec = LIQUID_DOSE_PRESETS[presetKey] || LIQUID_DOSE_PRESETS.custom;
    const doseEl = document.getElementById('calcLiquidDoseMgKg');
    const strEl = document.getElementById('calcLiquidStrength');
    const unitEl = document.getElementById('calcLiquidStrengthUnit');
    const freqEl = document.getElementById('calcLiquidFreq');

    if (spec.drugClass !== 'custom') {
        const defaultDoseVal = spec.doseBasis === 'perDay' ? spec.defaultDailyMgKg : spec.defaultMgKg;
        if (doseEl && defaultDoseVal != null) doseEl.value = String(defaultDoseVal);
        if (strEl && spec.strengthMg != null) strEl.value = String(spec.strengthMg);
        if (unitEl && spec.strengthUnit) unitEl.value = spec.strengthUnit;
        if (freqEl && spec.dosesPerDay) freqEl.value = String(spec.dosesPerDay);
    } else {
        if (doseEl) doseEl.value = '';
        if (strEl) strEl.value = '';
    }
    syncLiquidDoseInputLabels();
}

// Pure calculation helper: Weight-Based Liquid / Suspension Dose (mL per dose & daily total + safety guards)
function calculateLiquidDoseMetrics(params) {
    const p = params || {};
    const presetKey = (p.preset && LIQUID_DOSE_PRESETS[p.preset]) ? p.preset : 'custom';
    const spec = LIQUID_DOSE_PRESETS[presetKey];
    const isAntibiotic = Boolean(spec.isAntibiotic);
    const isPerDay = spec.doseBasis === 'perDay';

    const weightKg = Number(p.weightKg);
    const hasDailyParam = p.dailyMgPerKg !== undefined && p.dailyMgPerKg !== null && p.dailyMgPerKg !== '';
    const hasDoseParam = p.doseMgPerKg !== undefined && p.doseMgPerKg !== null && p.doseMgPerKg !== '';
    const rawStrength = (p.strengthMg !== undefined && p.strengthMg !== null && p.strengthMg !== '')
        ? Number(p.strengthMg)
        : (spec.strengthMg != null ? spec.strengthMg : NaN);
    const strengthUnit = p.strengthUnit === 'mg/mL' ? 'mg/mL' : 'mg/5mL';
    const dosesPerDay = Math.max(1, Math.min(8, parseInt(p.dosesPerDay, 10) || spec.dosesPerDay || 4));

    let doseMgPerKgRaw;
    let dailyMgPerKgRaw;
    if (isPerDay) {
        if (hasDailyParam) {
            dailyMgPerKgRaw = Number(p.dailyMgPerKg);
            doseMgPerKgRaw = dailyMgPerKgRaw / dosesPerDay;
        } else if (hasDoseParam) {
            doseMgPerKgRaw = Number(p.doseMgPerKg);
            dailyMgPerKgRaw = doseMgPerKgRaw * dosesPerDay;
        } else {
            dailyMgPerKgRaw = spec.defaultDailyMgKg != null ? spec.defaultDailyMgKg : NaN;
            doseMgPerKgRaw = dailyMgPerKgRaw / dosesPerDay;
        }
    } else {
        doseMgPerKgRaw = hasDoseParam
            ? Number(p.doseMgPerKg)
            : (spec.defaultMgKg != null ? spec.defaultMgKg : NaN);
        dailyMgPerKgRaw = doseMgPerKgRaw * dosesPerDay;
    }

    if (!Number.isFinite(weightKg) || weightKg <= 0 ||
        !Number.isFinite(doseMgPerKgRaw) || doseMgPerKgRaw <= 0 ||
        !Number.isFinite(dailyMgPerKgRaw) || dailyMgPerKgRaw <= 0 ||
        !Number.isFinite(rawStrength) || rawStrength <= 0) {
        return null;
    }

    const mgPerMl = strengthUnit === 'mg/5mL' ? (rawStrength / 5) : rawStrength;
    if (!Number.isFinite(mgPerMl) || mgPerMl <= 0) return null;

    const singleDoseMgRaw = weightKg * doseMgPerKgRaw;
    const dailyDoseMgRaw = weightKg * dailyMgPerKgRaw;
    const singleDoseMlRaw = singleDoseMgRaw / mgPerMl;
    const dailyDoseMlRaw = dailyDoseMgRaw / mgPerMl;
    const roundMl = (v) => v < 2 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10;

    const singleDoseMg = Math.round(singleDoseMgRaw * 10) / 10;
    const singleDoseMl = roundMl(singleDoseMlRaw);
    const dailyDoseMg = Math.round(dailyDoseMgRaw * 10) / 10;
    const dailyDoseMl = roundMl(dailyDoseMlRaw);
    const doseMgPerKg = Math.round(doseMgPerKgRaw * 100) / 100;
    const dailyMgPerKg = Math.round(dailyMgPerKgRaw * 10) / 10;
    const frequencyCode = dosesPerDay === 1
        ? 'q24h'
        : (dosesPerDay === 2 ? 'q12h' : (dosesPerDay === 3 ? 'q8h' : (dosesPerDay === 4 ? 'q6h' : `q${Math.round(24 / dosesPerDay)}h`)));

    let rangeMinMl = null, rangeMaxMl = null;
    if (Array.isArray(spec.rangeMgKg) && spec.rangeMgKg.length === 2) {
        rangeMinMl = roundMl((weightKg * spec.rangeMgKg[0]) / mgPerMl);
        rangeMaxMl = roundMl((weightKg * spec.rangeMgKg[1]) / mgPerMl);
    } else if (Array.isArray(spec.rangeDailyMgKg) && spec.rangeDailyMgKg.length === 2) {
        rangeMinMl = roundMl((weightKg * (spec.rangeDailyMgKg[0] / dosesPerDay)) / mgPerMl);
        rangeMaxMl = roundMl((weightKg * (spec.rangeDailyMgKg[1] / dosesPerDay)) / mgPerMl);
    }

    let status = 'normal';
    const warningsAr = [];
    const warningsEn = [];
    let clavulanateDailyMgKg = null;
    let clavulanateDailyMg = null;
    let clavulanateRiskWarning = false;
    let adultMaxCeilingWarning = false;
    let adultWeightWarning = false;

    if (!isAntibiotic) {
        if (spec.maxSingleMg && singleDoseMgRaw > spec.maxSingleMg) {
            status = 'danger';
            const cappedMl = roundMl(spec.maxSingleMg / mgPerMl);
            warningsAr.push(`الجرعة المفردة المحسوبة (${singleDoseMg} mg) تتجاوز السقف المعتاد للجرعة الواحدة (${spec.maxSingleMg} mg ≈ ${cappedMl} mL) — لا تتجاوز الحد الأقصى للبالغين.`);
            warningsEn.push(`Calculated single dose (${singleDoseMg} mg) exceeds the usual single-dose ceiling (${spec.maxSingleMg} mg ≈ ${cappedMl} mL) — cap at the adult maximum.`);
        }
        if (Array.isArray(spec.rangeMgKg) && (doseMgPerKgRaw < spec.rangeMgKg[0] || doseMgPerKgRaw > spec.rangeMgKg[1])) {
            if (status === 'normal') status = 'warning';
            warningsAr.push(`الجرعة المختارة (${doseMgPerKg} mg/kg) خارج النطاق المرجعي المعتاد (${spec.rangeMgKg[0]}–${spec.rangeMgKg[1]} mg/kg للجرعة).`);
            warningsEn.push(`Selected dose (${doseMgPerKg} mg/kg) is outside the typical reference range (${spec.rangeMgKg[0]}–${spec.rangeMgKg[1]} mg/kg/dose).`);
        }
        if ((spec.maxDailyMg && dailyDoseMg > spec.maxDailyMg) || (spec.hardDailyMgKg && dailyMgPerKg > spec.hardDailyMgKg)) {
            status = 'danger';
            warningsAr.push(`إجمالي الجرعة اليومية (${dailyDoseMg} mg/day = ${dailyMgPerKg} mg/kg/day) يتجاوز الحد اليومي الآمن (${spec.maxDailyMgKg}–${spec.hardDailyMgKg} mg/kg/day أو ${spec.maxDailyMg} mg/day).`);
            warningsEn.push(`Total daily dose (${dailyDoseMg} mg/day = ${dailyMgPerKg} mg/kg/day) exceeds the safe daily ceiling (${spec.maxDailyMgKg}–${spec.hardDailyMgKg} mg/kg/day or ${spec.maxDailyMg} mg/day).`);
        } else if (spec.maxDailyMgKg && dailyMgPerKg > spec.maxDailyMgKg) {
            if (status === 'normal') status = 'warning';
            warningsAr.push(`إجمالي الجرعة اليومية (${dailyMgPerKg} mg/kg/day) يتجاوز السقف الوقائي المعتاد (${spec.maxDailyMgKg} mg/kg/day) — يُفضّل مراجعة الصيدلي أو الطبيب.`);
            warningsEn.push(`Total daily dose (${dailyMgPerKg} mg/kg/day) exceeds the conservative daily target (${spec.maxDailyMgKg} mg/kg/day) — verify with a clinician.`);
        }
        if (spec.drugClass === 'ibuprofen' && weightKg < 7) {
            if (status === 'normal') status = 'warning';
            warningsAr.push('تنبيه عمري: لا يُستخدم الإيبوبروفين عادةً للرضّع دون 6 أشهر إلا بتوجيه طبي مباشر.');
            warningsEn.push('Age precaution: Ibuprofen is generally avoided in infants under 6 months unless specifically directed by a physician.');
        }
    } else {
        // Daily mg/kg/day range check (non-blocking warning, no silent capping)
        if (Array.isArray(spec.rangeDailyMgKg) && spec.rangeDailyMgKg.length === 2) {
            const [minD, maxD] = spec.rangeDailyMgKg;
            if (dailyMgPerKgRaw < minD - 1e-6 || dailyMgPerKgRaw > maxD + 1e-6) {
                if (status === 'normal') status = 'warning';
                const rangeStr = minD === maxD ? `${minD}` : `${minD}–${maxD}`;
                warningsAr.push(`الجرعة اليومية المختارة (${dailyMgPerKg} mg/kg/day) خارج النطاق المرجعي المعتاد لهذا النظام (${rangeStr} mg/kg/day).`);
                warningsEn.push(`Selected daily dose (${dailyMgPerKg} mg/kg/day) is outside the typical reference range for this regimen (${rangeStr} mg/kg/day).`);
            }
        }

        // Recommended dosing interval check (q8h / q12h / q24h)
        if (Array.isArray(spec.allowedFrequencies) && spec.allowedFrequencies.length > 0 && !spec.allowedFrequencies.includes(dosesPerDay)) {
            if (status === 'normal') status = 'warning';
            const recFreqLabels = spec.allowedFrequencies.map(f => f === 1 ? 'q24h' : (f === 2 ? 'q12h' : (f === 3 ? 'q8h' : `q${Math.round(24 / f)}h`))).join(' / ');
            warningsAr.push(`تنبيه تكرار الجرعة: التكرار المختار (${frequencyCode}) يختلف عن المعتاد لهذا التركيز (${recFreqLabels}).`);
            warningsEn.push(`Frequency alert: selected interval (${frequencyCode}) differs from the recommended interval for this formulation (${recFreqLabels}).`);
        }

        // Co-amoxiclav clavulanate exposure & ratio safety guard (strictly amoxicillin-component dosing)
        if (spec.drugClass === 'coamoxiclav' && spec.clavulanateMgPer5Ml && spec.strengthMg) {
            const clavFactor = spec.clavulanateMgPer5Ml / spec.strengthMg;
            clavulanateDailyMgKg = Math.round((dailyMgPerKgRaw * clavFactor) * 10) / 10;
            clavulanateDailyMg = Math.round((dailyDoseMgRaw * clavFactor) * 10) / 10;
            const isLowRatioHighDose = (spec.clavulanateRatio === 4 || spec.clavulanateRatio === 7) && dailyMgPerKgRaw > 45;
            const isClavOver10 = clavulanateDailyMgKg > 10;
            if (isLowRatioHighDose || isClavOver10) {
                clavulanateRiskWarning = true;
                status = 'danger';
                const ratioTxt = spec.clavulanateRatioLabel || `${spec.clavulanateRatio}:1`;
                warningsAr.push(`تحذير أمان الكلافولانات (نسبة ${ratioTxt}): استخدام جرعة عالية (${dailyMgPerKg} mg/kg/day أموكسيسيلين) بهذه التركيبة يرفع الكلافولانات إلى ${clavulanateDailyMgKg} mg/kg/day (يتجاوز الحد الأقصى الآمن 10 mg/kg/day — خطر مرتفع للإسهال الشديد). يُوصى بالتحويل إلى تركيبة 14:1 (600/42.9 mg/5 mL مثل أوغمنتين ES).`);
                warningsEn.push(`Clavulanate safety alert (${ratioTxt} ratio): high-dose amoxicillin (${dailyMgPerKg} mg/kg/day) with this formulation delivers ${clavulanateDailyMgKg} mg/kg/day of clavulanate (exceeds 10 mg/kg/day — high risk of severe diarrhea). Switch to a 14:1 formulation (600/42.9 mg/5 mL, e.g., Augmentin ES).`);
            }
        }

        // Typical adult max daily ceiling check (warning only — never silently caps)
        if (spec.maxDailyMg && dailyDoseMgRaw > spec.maxDailyMg) {
            adultMaxCeilingWarning = true;
            status = 'danger';
            const compEn = spec.drugClass === 'coamoxiclav' ? 'amoxicillin component ' : '';
            const compAr = spec.drugClass === 'coamoxiclav' ? 'لمكوّن الأموكسيسيلين ' : '';
            warningsAr.push(`تحذير تجاوز سقف الجرعة اليومية: الجرعة اليومية المحسوبة ${compAr}(${dailyDoseMg} mg/day) تتجاوز الحد الأقصى المعتاد للبالغين (${spec.maxDailyMg} mg/day) — يُرجى مراجعة الجرعة وعدم تجاوز السقف بدون توجيه طبي.`);
            warningsEn.push(`Adult daily ceiling alert: calculated ${compEn}daily dose (${dailyDoseMg} mg/day) exceeds the typical adult maximum (${spec.maxDailyMg} mg/day) — verify dosing and do not exceed adult max without clinician direction.`);
        }

        // Adult weight threshold check (>= 40 kg for Amoxicillin & Co-amoxiclav)
        if (spec.adultWeightThresholdKg && weightKg >= spec.adultWeightThresholdKg) {
            adultWeightWarning = true;
            if (status === 'normal') status = 'warning';
            warningsAr.push(`تنبيه وزن المريض (≥ ${spec.adultWeightThresholdKg} kg): عند وزن ${weightKg} kg يُنصح بتقييم الجرعة على أساس البالغين وعدم تجاوز الحد الأقصى اليومي (${spec.maxDailyMg} mg/day).`);
            warningsEn.push(`Adult weight threshold alert (≥ ${spec.adultWeightThresholdKg} kg): at ${weightKg} kg, evaluate adult dosing rather than uncapped weight-based dosing (typical adult max ${spec.maxDailyMg} mg/day).`);
        }
    }

    const weightUnitWarning = weightKg > 80 || weightKg < 2;
    if (weightUnitWarning) {
        if (status === 'normal') status = 'warning';
        warningsAr.push(`تنبيه وزن غير معتاد (${weightKg} kg): يرجى التأكد أن الوزن مُدخل بالكيلوجرام (kg) وليس بالباوند (lb) قبل اعتماد الجرعة.`);
        warningsEn.push(`Unusual weight alert (${weightKg} kg): please confirm the weight was entered in kilograms (kg), not pounds (lb), before relying on this dose.`);
    }

    return {
        presetKey,
        drugClass: spec.drugClass,
        isAntibiotic,
        doseBasis: spec.doseBasis || 'perDose',
        presetNameAr: spec.nameAr,
        presetNameEn: spec.nameEn,
        weightKg,
        doseMgPerKg,
        strengthMg: rawStrength,
        strengthUnit,
        mgPerMl: Math.round(mgPerMl * 100) / 100,
        dosesPerDay,
        frequencyCode,
        singleDoseMg,
        singleDoseMl,
        dailyDoseMg,
        dailyDoseMl,
        dailyMgPerKg,
        rangeMinMl,
        rangeMaxMl,
        clavulanateRatio: spec.clavulanateRatio || null,
        clavulanateRatioLabel: spec.clavulanateRatioLabel || null,
        clavulanateDailyMgKg,
        clavulanateDailyMg,
        clavulanateRiskWarning,
        adultMaxCeilingWarning,
        adultWeightWarning,
        minAgeNoteAr: spec.minAgeNoteAr || null,
        minAgeNoteEn: spec.minAgeNoteEn || null,
        clinicalNoteAr: spec.clinicalNoteAr || null,
        clinicalNoteEn: spec.clinicalNoteEn || null,
        status,
        weightUnitWarning,
        warningsAr,
        warningsEn
    };
}

function runLiquidDoseCalculator() {
    const isEn = currentLang === 'en';
    const preset = document.getElementById('calcLiquidPreset').value;
    const spec = LIQUID_DOSE_PRESETS[preset] || LIQUID_DOSE_PRESETS.custom;
    const weightKg = parseFloat(document.getElementById('calcLiquidWeight').value);
    const doseVal = document.getElementById('calcLiquidDoseMgKg').value;
    const strengthVal = document.getElementById('calcLiquidStrength').value;
    const strengthUnit = document.getElementById('calcLiquidStrengthUnit').value;
    const dosesPerDay = parseInt(document.getElementById('calcLiquidFreq').value, 10);

    const calcParams = {
        preset,
        weightKg,
        strengthMg: strengthVal,
        strengthUnit,
        dosesPerDay
    };
    if (spec.doseBasis === 'perDay') {
        calcParams.dailyMgPerKg = doseVal;
    } else {
        calcParams.doseMgPerKg = doseVal;
    }
    const res = calculateLiquidDoseMetrics(calcParams);

    if (!res) {
        showAlert(
            T('alert_warn'),
            isEn
                ? 'Please enter valid Patient Weight (kg), Dose (mg/kg), and Bottle Concentration.'
                : 'الرجاء إدخال قيم صحيحة للوزن (kg) والجرعة (mg/kg) وتركيز الزجاجة.'
        );
        return;
    }

    const strengthLabel = res.drugClass === 'coamoxiclav' && spec.totalLabelStrengthEn
        ? (isEn ? spec.totalLabelStrengthEn : spec.totalLabelStrengthAr)
        : (res.strengthUnit === 'mg/5mL'
            ? `${res.strengthMg} mg / 5 mL (${res.mgPerMl} mg/mL)`
            : `${res.strengthMg} mg / mL`);

    const warns = isEn ? res.warningsEn : res.warningsAr;
    let html = '';

    if (liquidDoseWeightEstimateMeta && liquidDoseWeightEstimateMeta.isEstimated) {
        const estBadge = isEn ? 'Estimated Weight — Verify on Scale' : 'وزن تقديري — تأكد بالميزان';
        const estRange = (Number.isFinite(liquidDoseWeightEstimateMeta.p15Kg) && Number.isFinite(liquidDoseWeightEstimateMeta.p85Kg))
            ? ` (${liquidDoseWeightEstimateMeta.p15Kg.toFixed(1)}–${liquidDoseWeightEstimateMeta.p85Kg.toFixed(1)} kg)`
            : '';
        const estNote = isEn
            ? `Calculated using WHO estimated median weight (${res.weightKg} kg${estRange}). Always verify actual measured weight on a scale before administering any dose.`
            : `تم الحساب باستخدام الوزن التقديري الوسيط من WHO (${res.weightKg} kg${estRange}). يجب التحقق من الوزن الفعلي بالميزان دائماً قبل إعطاء أي جرعة.`;
        html += `<div id="calcLiquidResultEstimatedTag" class="recommendation-box calc-guard-warning" style="border-inline-start:4px solid #d97706;background:rgba(245,158,11,0.12);margin-bottom:12px;">
            <h4>⚠️ ${_escHtml(estBadge)}</h4>
            <p style="margin:0;font-size:0.84rem;line-height:1.5;">${formatBidiSafeHtml(estNote, isEn)}</p>
        </div>`;
    }

    if (warns.length > 0) {
        const isDanger = res.status === 'danger';
        const borderColor = isDanger ? '#dc2626' : '#d97706';
        const bgColor = isDanger ? 'rgba(220,38,38,0.10)' : 'rgba(245,158,11,0.10)';
        html += `<div class="recommendation-box calc-guard-warning" style="border-inline-start:4px solid ${borderColor};background:${bgColor};margin-bottom:12px;">
            <h4>${isEn ? '⚠️ Safety Alerts — Verify Before Relying on Result' : '⚠️ تنبيهات السلامة — يرجى المراجعة قبل اعتماد الجرعة'}</h4>
            <ul>${warns.map(w => `<li><strong>⚠️ ${formatBidiSafeHtml(w, isEn)}</strong></li>`).join('')}</ul>
        </div>`;
    }

    html += `<div class="calc-kpi-grid">
        <div class="calc-kpi-card ${res.status}">
            <div class="calc-kpi-label">${isEn ? `Single Dose (${res.frequencyCode})` : `الجرعة المفردة (${res.frequencyCode})`}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${res.singleDoseMl} mL</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">${res.singleDoseMg} mg (${res.doseMgPerKg} mg/kg/dose)</div>
        </div>
        <div class="calc-kpi-card ${res.status === 'danger' ? 'danger' : 'normal'}">
            <div class="calc-kpi-label">${isEn ? `Daily Total (${res.frequencyCode} · ${res.dosesPerDay}×/day)` : `الإجمالي اليومي (${res.frequencyCode} · ${res.dosesPerDay}×/يوم)`}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;font-size:1.22rem;">${res.dailyDoseMl} mL</div>
            <div class="calc-kpi-unit" dir="ltr" style="unicode-bidi:isolate;">${res.dailyDoseMg} mg/day (${res.dailyMgPerKg} mg/kg/day)</div>
        </div>
    </div>`;

    html += `<div class="result-item">
        <span class="result-label">${isEn ? 'Dosing Frequency' : 'تكرار الجرعات'}</span>
        <span class="result-value" dir="ltr" style="unicode-bidi:isolate;">${_escHtml(res.frequencyCode)} (${res.dosesPerDay} ${isEn ? (res.dosesPerDay === 1 ? 'dose/day' : 'doses/day') : (res.dosesPerDay === 1 ? 'جرعة/يوم' : (res.dosesPerDay === 2 ? 'جرعتان/يوم' : 'جرعات/يوم'))})</span>
    </div>`;

    if (res.isAntibiotic) {
        html += `<div class="result-item">
            <span class="result-label">${isEn ? 'Weight-Based Summary' : 'ملخص الجرعة بالوزن'}</span>
            <span class="result-value" dir="ltr" style="unicode-bidi:isolate;">${res.dailyMgPerKg} mg/kg/day → ${res.doseMgPerKg} mg/kg/dose</span>
        </div>`;
    }

    if (res.rangeMinMl !== null && res.rangeMaxMl !== null) {
        if (Array.isArray(spec.rangeDailyMgKg)) {
            const [minD, maxD] = spec.rangeDailyMgKg;
            const rangeDoseTxt = minD === maxD ? `${minD} mg/kg/day` : `${minD}–${maxD} mg/kg/day`;
            const rangeMlTxt = res.rangeMinMl === res.rangeMaxMl
                ? `${res.rangeMinMl} mL`
                : `${res.rangeMinMl} – ${res.rangeMaxMl} mL`;
            html += `<div class="result-item">
                <span class="result-label">${isEn ? `Reference Range (${rangeDoseTxt})` : `النطاق المرجعي (${rangeDoseTxt})`}</span>
                <span class="result-value normal" dir="ltr" style="unicode-bidi:isolate;">${rangeMlTxt} / ${isEn ? 'dose' : 'جرعة'}</span>
            </div>`;
        } else if (Array.isArray(spec.rangeMgKg)) {
            const rng = spec.rangeMgKg;
            html += `<div class="result-item">
                <span class="result-label">${isEn ? `Standard Range (${rng[0]}–${rng[1]} mg/kg)` : `النطاق المعتاد (${rng[0]}–${rng[1]} mg/kg)`}</span>
                <span class="result-value normal" dir="ltr" style="unicode-bidi:isolate;">${res.rangeMinMl} – ${res.rangeMaxMl} mL / ${isEn ? 'dose' : 'جرعة'}</span>
            </div>`;
        }
    }

    html += `<div class="result-item">
        <span class="result-label">${isEn ? 'Verified Bottle Strength' : 'تركيز الزجاجة المعتمد بالحساب'}</span>
        <span class="result-value" ${res.drugClass === 'coamoxiclav' ? '' : 'dir="ltr" style="unicode-bidi:isolate;"'}>${formatBidiSafeHtml(strengthLabel, isEn)}</span>
    </div>`;

    if (res.drugClass === 'coamoxiclav' && res.clavulanateDailyMgKg !== null) {
        const clavCls = res.clavulanateRiskWarning ? 'danger' : 'normal';
        html += `<div class="result-item">
            <span class="result-label">${isEn ? `Clavulanate Exposure (${res.clavulanateRatioLabel})` : `إجمالي الكلافولانات (${res.clavulanateRatioLabel})`}</span>
            <span class="result-value ${clavCls}" dir="ltr" style="unicode-bidi:isolate;">${res.clavulanateDailyMg} mg/day (${res.clavulanateDailyMgKg} mg/kg/day)</span>
        </div>`;
    }

    if (isEn ? res.minAgeNoteEn : res.minAgeNoteAr) {
        html += `<div class="recommendation-box" style="border-inline-start:4px solid #0284c7;background:rgba(2,132,199,0.08);margin-top:10px;">
            <h4>${isEn ? '👶 Minimum Age Precaution' : '👶 تنبيه العمر الأدنى'}</h4>
            <p style="margin:0;font-size:0.86rem;">${formatBidiSafeHtml(isEn ? res.minAgeNoteEn : res.minAgeNoteAr, isEn)}</p>
        </div>`;
    }

    const safetyTips = res.isAntibiotic
        ? (isEn
            ? [
                'Shake the reconstituted antibiotic suspension thoroughly before every dose and measure with a calibrated oral syringe (never household spoons).',
                'Verify the active-ingredient concentration on the bottle label (for Co-amoxiclav, doses are calculated strictly on the amoxicillin component).',
                'Advise caregivers to complete the full prescribed course and follow storage/expiry instructions after reconstitution (typically refrigerated and discarded per label).'
            ]
            : [
                'يجب رجّ زجاجة المضاد الحيوي المُحلّل جيداً قبل كل جرعة والقياس بسرنجة فموية مدرّجة (وليس بملعقة منزلية).',
                'تحقّق بدقة من تركيز المادة الفعالة على العبوة (في الكو-أموكسيكلاف تُحسب الجرعة حصرياً على مكوّن الأموكسيسيلين).',
                'أكمل كامل مدة العلاج الموصوفة والتزم بتعليمات الحفظ والصلاحية بعد الحلّ (غالباً بالتبريد مع التخلص من المتبقي حسب النشرة).'
            ])
        : (isEn
            ? [
                'Always double-check the exact bottle concentration on the label (mg/5 mL syrup vs. concentrated mg/mL infant drops) before drawing the dose.',
                'Measure using a calibrated oral syringe (never kitchen teaspoons) and shake suspensions well before every dose.',
                'Never exceed the maximum daily dose and check other fever/cold products to avoid accidental duplicate ingredients (especially Paracetamol).'
            ]
            : [
                'تحقّق دائماً من تركيز الزجاجة المكتوب على العبوة بدقة (شراب mg/5 mL مقابل نقط الرضّع المركّزة mg/mL) قبل سحب الجرعة.',
                'استخدم سرنجة فموية مدرّجة (وليس ملعقة منزلية) مع رجّ زجاجة الشراب جيداً قبل كل جرعة.',
                'لا تتجاوز الحد اليومي الأقصى، وتأكّد من عدم تكرار نفس المادة الفعالة في أدوية أخرى للبرد أو الحرارة (خصوصاً الباراسيتامول).'
            ]);

    const clinicalNote = isEn ? res.clinicalNoteEn : res.clinicalNoteAr;
    html += `<div class="recommendation-box">
        <h4>${isEn ? '🛡️ Safety & Measurement Reminder' : '🛡️ تذكير السلامة والتحقق من الزجاجة'}</h4>
        <ul>
            ${clinicalNote ? `<li>${formatBidiSafeHtml(clinicalNote, isEn)}</li>` : ''}
            ${safetyTips.map(tip => `<li>${formatBidiSafeHtml(tip, isEn)}</li>`).join('')}
        </ul>
    </div>`;

    if (res.doseBasis === 'perDay') {
        html += `<div class="calc-formula-box">
            <strong>${isEn ? 'Formula:' : 'المعادلة:'}</strong>
            <span dir="ltr" style="unicode-bidi:isolate;">Daily = ${res.weightKg} kg × ${res.dailyMgPerKg} mg/kg/day = ${res.dailyDoseMg} mg/day → ÷ ${res.dosesPerDay} (${res.frequencyCode}) = ${res.singleDoseMg} mg/dose ÷ ${res.mgPerMl} mg/mL = ${res.singleDoseMl} mL</span>
        </div>`;
    } else {
        html += `<div class="calc-formula-box">
            <strong>${isEn ? 'Formula:' : 'المعادلة:'}</strong>
            <span dir="ltr" style="unicode-bidi:isolate;">Dose = ${res.weightKg} kg × ${res.doseMgPerKg} mg/kg = ${res.singleDoseMg} mg → ${res.singleDoseMg} mg ÷ ${res.mgPerMl} mg/mL = ${res.singleDoseMl} mL</span>
        </div>`;
    }

    if (res.isAntibiotic) {
        const disclaimerText = isEn
            ? 'Clinical disclaimer: Antibiotic choice, treatment duration, and renal dose adjustment require physician or pharmacist verification.'
            : 'تنبيه سريري: اختيار المضاد الحيوي ومدة العلاج وتعديل الجرعة الكلوية تتطلب مراجعة الطبيب أو الصيدلي.';
        html += `<p style="margin-top:10px;font-size:0.78rem;color:var(--gray);line-height:1.45;"><em>${formatBidiSafeHtml(disclaimerText, isEn)}</em></p>`;
    }

    activeCalculatorResults.liquid = res;
    document.getElementById('calcLiquidResultContent').innerHTML = html;
    const box = document.getElementById('calcLiquidResult');
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
}

// ===== WHO CHILD WEIGHT-FOR-AGE ESTIMATOR (0–10 YEARS) & DOSING SAFETY GUARD =====
function calculateChildWeightForAge(params) {
    if (!params || typeof params !== 'object') return null;
    const sex = params.sex === 'female' ? 'female' : (params.sex === 'male' ? 'male' : null);
    if (!sex) return null;

    const rawY = params.years;
    const rawM = params.months;
    const emptyY = rawY === undefined || rawY === null || String(rawY).trim() === '';
    const emptyM = rawM === undefined || rawM === null || String(rawM).trim() === '';
    if (emptyY && emptyM) return null;

    const y = emptyY ? 0 : Number(rawY);
    const m = emptyM ? 0 : Number(rawM);
    if (!Number.isFinite(y) || !Number.isFinite(m) || y < 0 || m < 0) return null;

    const tableRoot = (typeof WHO_CHILD_WEIGHT_FOR_AGE === 'object' && WHO_CHILD_WEIGHT_FOR_AGE)
        ? WHO_CHILD_WEIGHT_FOR_AGE
        : null;
    if (!tableRoot || !Array.isArray(tableRoot[sex]) || tableRoot[sex].length === 0) return null;

    const totalMonths = Math.round((y * 12 + m) * 100) / 100;
    const maxMonths = Number.isFinite(tableRoot.maxMonths) ? tableRoot.maxMonths : 120;
    const source = tableRoot.source || 'WHO Child Growth Standards (0–5y, 2006) & WHO Growth Reference (5–10y, 2007)';
    const lastReviewed = tableRoot.lastReviewed || '2026-12';

    if (totalMonths > maxMonths) {
        return {
            medianKg: null,
            p15Kg: null,
            p85Kg: null,
            totalMonths,
            years: y,
            months: m,
            sex,
            outOfRange: true,
            interpolated: false,
            source,
            lastReviewed
        };
    }

    const rows = tableRoot[sex];
    const round1 = (v) => Math.round(v * 10) / 10;

    for (let i = 0; i < rows.length; i++) {
        if (rows[i].months === totalMonths) {
            return {
                medianKg: round1(rows[i].p50),
                p15Kg: round1(rows[i].p15),
                p85Kg: round1(rows[i].p85),
                totalMonths,
                years: y,
                months: m,
                sex,
                outOfRange: false,
                interpolated: false,
                source,
                lastReviewed
            };
        }
    }

    let low = rows[0];
    let high = rows[rows.length - 1];
    for (let i = 0; i < rows.length - 1; i++) {
        if (rows[i].months < totalMonths && totalMonths < rows[i + 1].months) {
            low = rows[i];
            high = rows[i + 1];
            break;
        }
    }
    const span = high.months - low.months;
    const frac = span > 0 ? (totalMonths - low.months) / span : 0;
    const lerp = (a, b) => round1(a + (b - a) * frac);

    return {
        medianKg: lerp(low.p50, high.p50),
        p15Kg: lerp(low.p15, high.p15),
        p85Kg: lerp(low.p85, high.p85),
        totalMonths,
        years: y,
        months: m,
        sex,
        outOfRange: false,
        interpolated: true,
        source,
        lastReviewed
    };
}

function syncLiquidWeightEstimatedBadge() {
    const weightEl = document.getElementById('calcLiquidWeight');
    const badgeEl = document.getElementById('calcLiquidWeightEstimatedBadge');
    const isEn = currentLang === 'en';
    const active = Boolean(liquidDoseWeightEstimateMeta && liquidDoseWeightEstimateMeta.isEstimated);
    if (weightEl) {
        weightEl.classList.toggle('is-estimated-weight', active);
    }
    if (badgeEl) {
        if (active) {
            const label = isEn ? 'Estimated Weight — Verify on Scale' : 'وزن تقديري — تأكد بالميزان';
            badgeEl.textContent = `⚠️ ${label}`;
            badgeEl.style.display = 'inline-flex';
        } else {
            badgeEl.textContent = '';
            badgeEl.style.display = 'none';
        }
    }
}

function clearLiquidWeightEstimateGuard(refreshResult) {
    const hadGuard = Boolean(liquidDoseWeightEstimateMeta && liquidDoseWeightEstimateMeta.isEstimated);
    liquidDoseWeightEstimateMeta = null;
    syncLiquidWeightEstimatedBadge();
    if (!refreshResult) return;

    const resBox = document.getElementById('calcLiquidResult');
    const isShown = Boolean(resBox && resBox.classList.contains('show'));
    if (!isShown) return;

    const weightEl = document.getElementById('calcLiquidWeight');
    const val = weightEl ? parseFloat(weightEl.value) : NaN;
    if (hadGuard && Number.isFinite(val) && val > 0 && typeof runLiquidDoseCalculator === 'function') {
        runLiquidDoseCalculator();
    } else {
        const tagEl = document.getElementById('calcLiquidResultEstimatedTag');
        if (tagEl && tagEl.parentNode) tagEl.parentNode.removeChild(tagEl);
    }
}

function handleLiquidWeightManualEdit() {
    clearLiquidWeightEstimateGuard(true);
}

function scrollToBmiFromChildEstimator() {
    const bmiCard = document.getElementById('calcBmiCard');
    if (bmiCard && typeof bmiCard.scrollIntoView === 'function') {
        bmiCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function runChildWeightEstimator() {
    const isEn = currentLang === 'en';
    const yearsEl = document.getElementById('calcChildYears');
    const monthsEl = document.getElementById('calcChildMonths');
    const sexEl = document.getElementById('calcChildSex');

    const yearsRaw = yearsEl ? String(yearsEl.value || '').trim() : '';
    const monthsRaw = monthsEl ? String(monthsEl.value || '0').trim() : '0';
    const sex = sexEl ? sexEl.value : 'male';

    if (yearsRaw === '' && Number(monthsRaw) === 0) {
        showAlert(
            T('alert_warn'),
            isEn
                ? 'Please enter the child\'s age in years (0–10) or select months (0–11).'
                : 'الرجاء إدخال عمر الطفل بالسنوات (0–10) أو اختيار الأشهر (0–11).'
        );
        return;
    }

    const yearsVal = yearsRaw === '' ? 0 : Number(yearsRaw);
    const monthsVal = Number(monthsRaw);
    const res = calculateChildWeightForAge({ years: yearsVal, months: monthsVal, sex });

    if (!res) {
        showAlert(
            T('alert_warn'),
            isEn
                ? 'Please enter a valid non-negative age in years and months.'
                : 'الرجاء إدخال عمر صحيح غير سالب بالسنوات والأشهر.'
        );
        return;
    }

    activeCalculatorResults.childWeight = res;
    const contentEl = document.getElementById('calcChildWeightResultContent');
    const box = document.getElementById('calcChildWeightResult');
    if (!contentEl || !box) return;

    const ageText = isEn
        ? `${res.years} y ${res.months} m (${res.totalMonths} months)`
        : `${res.years} سنة و ${res.months} شهر (${res.totalMonths} شهراً)`;
    const sexText = res.sex === 'female'
        ? (isEn ? 'Girl (Female)' : 'أنثى / بنت')
        : (isEn ? 'Boy (Male)' : 'ذكر / ولد');

    if (res.outOfRange) {
        const title = isEn
            ? '⚠️ Out of Range (> 10 years / > 120 months)'
            : '⚠️ خارج النطاق (> 10 سنوات / > 120 شهراً)';
        const body = isEn
            ? 'WHO does not publish Weight-for-Age reference tables beyond 10 years (120 months) due to wide pubertal growth variability (WHO recommends BMI-for-age instead). Do not estimate weight from age for dosing — always use actual measured scale weight (and/or the BMI calculator below).'
            : 'لا تنشر منظمة الصحة العالمية (WHO) جداول الوزن مقابل العمر بعد سن 10 سنوات (120 شهراً) بسبب التفاوت الكبير في نمو البلوغ (وتوصي باستخدام مؤشر كتلة الجسم مقابل العمر بدلاً من ذلك). لا تُقدّر الوزن من العمر للجرعات — استخدم الوزن الفعلي المقاس بالميزان دائماً (و/أو حاسبة BMI أدناه).';
        const bmiBtn = isEn ? '⚖️ Go to BMI Calculator' : '⚖️ الانتقال إلى حاسبة BMI';
        contentEl.innerHTML = `<div id="calcChildWeightOutOfRange" class="recommendation-box calc-guard-warning" style="border-inline-start:4px solid #dc2626;background:rgba(220,38,38,0.10);margin-bottom:10px;">
            <h4>${_escHtml(title)}</h4>
            <p style="margin:0 0 8px;font-size:0.86rem;line-height:1.55;">${formatBidiSafeHtml(body, isEn)}</p>
            <p style="margin:0 0 10px;font-size:0.8rem;color:var(--gray);">${isEn ? 'Entered Age:' : 'العمر المدخل:'} ${formatBidiSafeHtml(ageText, isEn)}</p>
            <button type="button" class="btn btn-secondary" onclick="scrollToBmiFromChildEstimator()">${_escHtml(bmiBtn)}</button>
        </div>
        <div class="calc-formula-box"><strong>${isEn ? 'Source:' : 'المصدر:'}</strong> ${_escHtml(res.source)}</div>`;
        box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
        return;
    }

    const warningText = isEn
        ? 'Warning: This estimate is for orientation only; actual measured scale weight must be used for drug dosing. If measured weight differs, always trust the scale.'
        : 'تنبيه: هذا التقدير للاسترشاد فقط؛ يجب استخدام الوزن الفعلي المقاس بالميزان عند حساب جرعات الأدوية. إذا اختلف الوزن المقاس عن التقدير، اعتمد الميزان دائماً.';
    const transferLabel = isEn
        ? '🧴 Use this estimate in Liquid-Dose Calculator'
        : '🧴 استخدام هذا التقدير في حاسبة الشراب';
    const rangeText = `${res.p15Kg.toFixed(1)} – ${res.p85Kg.toFixed(1)} kg`;
    const medianText = `${res.medianKg.toFixed(1)} kg`;

    let html = `<div class="calc-kpi-grid">
        <div class="calc-kpi-card warning">
            <div class="calc-kpi-label">${isEn ? 'Estimated Weight Range (15th–85th percentile)' : 'النطاق التقديري للوزن (المئين 15–85)'}</div>
            <div class="calc-kpi-value calc-child-range-value" dir="ltr" style="unicode-bidi:isolate;">${_escHtml(rangeText)}</div>
            <div class="calc-kpi-unit">${isEn ? 'Typical healthy reference band (orientation only)' : 'نطاق مرجعي استرشادي (وليس وزناً دقيقاً)'}</div>
        </div>
        <div class="calc-kpi-card normal">
            <div class="calc-kpi-label">${isEn ? 'WHO Median (50th percentile)' : 'الوسيط حسب WHO (المئين 50)'}</div>
            <div class="calc-kpi-value" dir="ltr" style="unicode-bidi:isolate;">${_escHtml(medianText)}</div>
            <div class="calc-kpi-unit">${isEn ? 'Midpoint of reference range' : 'منتصف النطاق المرجعي'}</div>
        </div>
    </div>`;

    html += `<div id="calcChildWeightWarning" class="recommendation-box calc-guard-warning" style="border-inline-start:4px solid #d97706;background:rgba(245,158,11,0.12);margin-bottom:10px;">
        <p style="margin:0;font-size:0.86rem;font-weight:700;line-height:1.55;">⚠️ ${formatBidiSafeHtml(warningText, isEn)}</p>
    </div>`;

    html += `<div class="result-item">
        <span class="result-label">${isEn ? 'Child Age &amp; Sex' : 'عمر وجنس الطفل'}</span>
        <span class="result-value">${formatBidiSafeHtml(sexText, isEn)} · ${formatBidiSafeHtml(ageText, isEn)}</span>
    </div>`;

    html += `<button type="button" id="calcChildTransferToLiquidBtn" class="calc-child-transfer-btn" onclick="transferChildWeightEstimateToLiquidDose()">${_escHtml(transferLabel)}</button>`;

    const interpNote = res.interpolated
        ? (isEn
            ? ' (linearly interpolated between WHO anchor ages)'
            : ' (قيمة مُستوفاة خطياً بين أعمار WHO المرجعية)')
        : '';
    html += `<div class="calc-formula-box">
        <strong>${isEn ? 'Source:' : 'المصدر:'}</strong> ${_escHtml(res.source)}${_escHtml(interpNote)}
    </div>`;

    contentEl.innerHTML = html;
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
}

function transferChildWeightEstimateToLiquidDose() {
    const isEn = currentLang === 'en';
    let est = activeCalculatorResults.childWeight;

    if (!est) {
        const yearsEl = document.getElementById('calcChildYears');
        const monthsEl = document.getElementById('calcChildMonths');
        const sexEl = document.getElementById('calcChildSex');
        const yearsRaw = yearsEl ? String(yearsEl.value || '').trim() : '';
        const monthsRaw = monthsEl ? String(monthsEl.value || '0').trim() : '0';
        const sex = sexEl ? sexEl.value : 'male';
        if (yearsRaw !== '' || Number(monthsRaw) > 0) {
            est = calculateChildWeightForAge({
                years: yearsRaw === '' ? 0 : Number(yearsRaw),
                months: Number(monthsRaw),
                sex
            });
        }
    }

    if (!est || est.outOfRange || !Number.isFinite(est.medianKg)) {
        return { transferred: false, reason: est && est.outOfRange ? 'out_of_range' : 'missing_estimate' };
    }

    const weightEl = document.getElementById('calcLiquidWeight');
    const doseEl = document.getElementById('calcLiquidDoseMgKg');
    const strEl = document.getElementById('calcLiquidStrength');
    if (!weightEl) return { transferred: false, reason: 'missing_target' };

    weightEl.value = String(est.medianKg);
    liquidDoseWeightEstimateMeta = {
        isEstimated: true,
        medianKg: est.medianKg,
        p15Kg: est.p15Kg,
        p85Kg: est.p85Kg,
        totalMonths: est.totalMonths,
        sex: est.sex,
        source: est.source
    };
    syncLiquidWeightEstimatedBadge();

    if ((!doseEl || String(doseEl.value || '').trim() === '' || !strEl || String(strEl.value || '').trim() === '')
        && typeof applyLiquidDosePreset === 'function') {
        applyLiquidDosePreset();
    }

    if (typeof runLiquidDoseCalculator === 'function') {
        runLiquidDoseCalculator();
    }

    const liquidCard = document.getElementById('calcLiquidDoseCard');
    if (liquidCard && typeof liquidCard.scrollIntoView === 'function') {
        liquidCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    showStatusToast(
        isEn
            ? `⚠️ Transferred WHO median (${est.medianKg} kg) — verify actual weight on scale`
            : `⚠️ تم نقل وسيط WHO التقديري (${est.medianKg} kg) — تأكد من الوزن بالميزان`,
        3800
    );
    return {
        transferred: true,
        medianKg: est.medianKg,
        p15Kg: est.p15Kg,
        p85Kg: est.p85Kg
    };
}

// ===== LAB-TO-CALCULATOR QUICK TRANSFER (CHEMISTRY -> eGFR / CORRECTED CALCIUM) =====
function buildChemCalcTransferBarHtml(creatinine, albumin, isEn) {
    const hasCr = typeof creatinine === 'number' && !isNaN(creatinine) && creatinine > 0;
    const hasAlb = typeof albumin === 'number' && !isNaN(albumin) && albumin > 0;
    if (!hasCr && !hasAlb) return '';
    const btns = [];
    if (hasCr) {
        btns.push(`<button type="button" class="chem-calc-transfer-btn" onclick="transferChemistryToCalculators('renal')">${isEn
            ? `🧮 Send Creatinine (<span dir="ltr" style="unicode-bidi:isolate;">${_escHtml(creatinine)} mg/dL</span>) to eGFR / CrCl Calculator`
            : `🧮 نقل الكرياتينين (<span dir="ltr" style="unicode-bidi:isolate;">${_escHtml(creatinine)} mg/dL</span>) إلى حاسبة eGFR / CrCl`}</button>`);
    }
    if (hasAlb) {
        btns.push(`<button type="button" class="chem-calc-transfer-btn" onclick="transferChemistryToCalculators('calcium')">${isEn
            ? `🦴 Send Albumin (<span dir="ltr" style="unicode-bidi:isolate;">${_escHtml(albumin)} g/dL</span>) to Corrected Calcium Calculator`
            : `🦴 نقل الألبومين (<span dir="ltr" style="unicode-bidi:isolate;">${_escHtml(albumin)} g/dL</span>) إلى حاسبة الكالسيوم المصحح`}</button>`);
    }
    return `<div class="chem-calc-transfer-bar" role="region" aria-label="${isEn ? 'Quick Lab-to-Calculator Transfer' : 'نقل سريع إلى الحاسبات السريرية'}">
        <div class="chem-calc-transfer-title">${isEn ? '⚡ 1-Tap Lab-to-Calculator Transfer' : '⚡ نقل سريع إلى الحاسبات السريرية'}</div>
        <div class="chem-calc-transfer-actions">${btns.join('')}</div>
    </div>`;
}

function syncChemCalcTransferBar() {
    const bar = (typeof document !== 'undefined') ? document.getElementById('chemCalcTransferBar') : null;
    if (!bar) return;
    const cr = readLabNumber('chemCreatinine');
    const alb = readLabNumber('chemAlbumin');
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const html = buildChemCalcTransferBarHtml(cr.valid ? cr.value : null, alb.valid ? alb.value : null, isEn);
    if (!html) {
        bar.style.display = 'none';
        bar.innerHTML = '';
    } else {
        bar.innerHTML = html;
        bar.style.display = 'block';
    }
}

function transferChemistryToCalculators(target) {
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const mode = (target === 'calcium') ? 'calcium' : 'renal';

    if (mode === 'renal') {
        const cr = readLabNumber('chemCreatinine');
        if (!cr.valid) {
            showAlert(T('alert_warn'), isEn
                ? 'Enter a valid Serum Creatinine value first to transfer it to the eGFR / CrCl Calculator.'
                : 'أدخل قيمة صحيحة للكرياتينين أولاً لنقلها إلى حاسبة eGFR / CrCl.');
            return { transferred: false, target: 'renal', reason: 'missing_creatinine' };
        }
        const scrEl = document.getElementById('calcRenalScr');
        const unitEl = document.getElementById('calcRenalScrUnit');
        if (scrEl) scrEl.value = String(cr.value);
        if (unitEl) unitEl.value = 'mg/dL';

        if (typeof switchModule === 'function') switchModule('calculators');
        const card = document.getElementById('calcRenalCard');
        if (card && typeof card.scrollIntoView === 'function') {
            card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        const ageEl = document.getElementById('calcRenalAge');
        const ageVal = ageEl ? parseFloat(ageEl.value) : NaN;
        let autoRan = false;
        if (!isNaN(ageVal) && ageVal >= 18 && ageVal <= 120 && typeof runRenalCalculator === 'function') {
            runRenalCalculator();
            autoRan = true;
        } else {
            if (ageEl && typeof ageEl.focus === 'function') {
                try { ageEl.focus({ preventScroll: true }); } catch (e) { ageEl.focus(); }
            }
            showStatusToast(isEn
                ? `✅ Creatinine (${cr.value} mg/dL) sent — enter Age to calculate eGFR / CrCl`
                : `✅ تم نقل الكرياتينين (${cr.value} mg/dL) — أدخل العمر لحساب eGFR / CrCl`, 3600);
        }
        return { transferred: true, target: 'renal', value: cr.value, autoRan };
    }

    // mode === 'calcium'
    const alb = readLabNumber('chemAlbumin');
    if (!alb.valid) {
        showAlert(T('alert_warn'), isEn
            ? 'Enter a valid Serum Albumin value first to transfer it to the Corrected Calcium Calculator.'
            : 'أدخل قيمة صحيحة للألبومين أولاً لنقلها إلى حاسبة الكالسيوم المصحح.');
        return { transferred: false, target: 'calcium', reason: 'missing_albumin' };
    }
    const albEl = document.getElementById('calcAlbumin');
    const albUnitEl = document.getElementById('calcAlbuminUnit');
    if (albEl) albEl.value = String(alb.value);
    if (albUnitEl) albUnitEl.value = 'g/dL';

    if (typeof switchModule === 'function') switchModule('calculators');
    const caCard = document.getElementById('calcCalciumCard');
    if (caCard && typeof caCard.scrollIntoView === 'function') {
        caCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const totalCaEl = document.getElementById('calcTotalCa');
    const totalCaVal = totalCaEl ? parseFloat(totalCaEl.value) : NaN;
    let autoRan = false;
    if (!isNaN(totalCaVal) && totalCaVal > 0 && typeof runCorrectedCalciumCalculator === 'function') {
        runCorrectedCalciumCalculator();
        autoRan = true;
    } else {
        if (totalCaEl && typeof totalCaEl.focus === 'function') {
            try { totalCaEl.focus({ preventScroll: true }); } catch (e) { totalCaEl.focus(); }
        }
        showStatusToast(isEn
            ? `✅ Albumin (${alb.value} g/dL) sent — enter Total Calcium to calculate Corrected Calcium`
            : `✅ تم نقل الألبومين (${alb.value} g/dL) — أدخل الكالسيوم الكلي لحساب الكالسيوم المصحح`, 3600);
    }
    return { transferred: true, target: 'calcium', value: alb.value, autoRan };
}
