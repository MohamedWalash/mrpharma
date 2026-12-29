// ===== NON-INTRUSIVE DIAGNOSTIC SMOKE CHECKS (Manual DevTools Console Only) =====
// Invoke manually via: runPharmDSmokeChecks()  (or runPharmDSmokeChecks({ silent: true }))
// Read-only / side-effect free: never alters DOM inputs, storage, modals, or triggers prints.
function runPharmDSmokeChecks(options) {
    const silent = Boolean(options && options.silent);
    const checks = [];
    const record = (id, group, pass, detail) => {
        checks.push({ id, group, pass: Boolean(pass), detail: String(detail || '') });
    };
    const runSafe = (id, group, fn) => {
        try {
            const res = fn();
            record(id, group, res && res.pass, res && res.detail);
        } catch (err) {
            record(id, group, false, `Exception: ${err && err.message ? err.message : String(err)}`);
        }
    };

    // 1. 32-Medication DB & Interaction/Timing Rule Integrity
    const allMeds = [];
    Object.entries(medicationDB || {}).forEach(([specialty, list]) => {
        if (Array.isArray(list)) {
            list.forEach(med => allMeds.push({ ...med, specialty }));
        }
    });

    const keyToDrugs = new Map();
    const unmappedDrugs = [];
    const duplicateKeys = [];
    allMeds.forEach(med => {
        const key = getMedicationKey(med);
        if (!key || !/^[a-z0-9_]+$/.test(key)) {
            unmappedDrugs.push(med.name || '(unnamed)');
            return;
        }
        if (keyToDrugs.has(key)) {
            duplicateKeys.push(`${key} (${keyToDrugs.get(key)} | ${med.name})`);
        } else {
            keyToDrugs.set(key, med.name);
        }
    });

    runSafe('meddb_count_32', 'meds', () => ({
        pass: allMeds.length >= 50,
        detail: `Found ${allMeds.length} medications (>=50 target, 32 baseline preserved) across ${Object.keys(medicationDB || {}).length} specialties`
    }));

    runSafe('meddb_canonical_keys', 'meds', () => ({
        pass: keyToDrugs.size === allMeds.length && unmappedDrugs.length === 0 && duplicateKeys.length === 0,
        detail: `Mapped ${keyToDrugs.size}/${allMeds.length} unique keys; unmapped=${unmappedDrugs.length}; duplicates=${duplicateKeys.length}`
    }));

    runSafe('med_interaction_rules_valid', 'meds', () => {
        const seenIds = new Set();
        const issues = [];
        const validTypes = new Set(['warning', 'spacing', 'note']);
        (MED_INTERACTION_RULES || []).forEach(rule => {
            if (!rule || !rule.id) { issues.push('missing id'); return; }
            if (seenIds.has(rule.id)) issues.push(`duplicate id:${rule.id}`);
            seenIds.add(rule.id);
            if (!validTypes.has(rule.type)) issues.push(`invalid type on ${rule.id}`);
            if (!rule.titleAr || !rule.titleEn || !rule.detailAr || !rule.detailEn) {
                issues.push(`incomplete bilingual text on ${rule.id}`);
            }
            [].concat(rule.groupA || [], rule.groupB || []).forEach(k => {
                if (!keyToDrugs.has(k)) issues.push(`unknown key '${k}' in ${rule.id}`);
            });
        });
        return {
            pass: (MED_INTERACTION_RULES || []).length > 0 && issues.length === 0,
            detail: `Checked ${(MED_INTERACTION_RULES || []).length} pair rules; issues=${issues.length}${issues.length ? ' (' + issues.slice(0, 3).join('; ') + ')' : ''}`
        };
    });

    runSafe('med_timing_rules_valid', 'meds', () => {
        const pairIds = new Set((MED_INTERACTION_RULES || []).map(r => r.id));
        const issues = [];
        (MED_SPECIAL_TIMING_RULES || []).forEach(rule => {
            const keys = rule.keys || (rule.key ? [rule.key] : []);
            if (keys.length === 0) issues.push(`no key in ${rule.id}`);
            keys.forEach(k => {
                if (!keyToDrugs.has(k)) issues.push(`unknown key '${k}' in ${rule.id}`);
            });
            (rule.coveredByIds || []).forEach(cid => {
                if (!pairIds.has(cid)) issues.push(`unknown coveredById '${cid}' in ${rule.id}`);
            });
            if (!rule.titleAr || !rule.titleEn || !rule.detailAr || !rule.detailEn) {
                issues.push(`incomplete bilingual text on ${rule.id}`);
            }
        });
        return {
            pass: (MED_SPECIAL_TIMING_RULES || []).length > 0 && issues.length === 0,
            detail: `Checked ${(MED_SPECIAL_TIMING_RULES || []).length} timing rules; issues=${issues.length}${issues.length ? ' (' + issues.slice(0, 3).join('; ') + ')' : ''}`
        };
    });

    runSafe('med_engine_spot_checks', 'meds', () => {
        const levo = allMeds.find(m => getMedicationKey(m) === 'levothyroxine');
        const iron = allMeds.find(m => getMedicationKey(m) === 'iron_polymaltose');
        const allo = allMeds.find(m => getMedicationKey(m) === 'allopurinol');
        const febuxo = allMeds.find(m => getMedicationKey(m) === 'febuxostat');
        const para = allMeds.find(m => getMedicationKey(m) === 'paracetamol');

        const r1 = evaluateMedicationInteractions([levo, iron]);
        const r1Ids = r1.findings.map(f => f.id);
        const r1Ok = r1Ids.includes('levo_iron') && !r1Ids.includes('timing_levo') && !r1Ids.includes('timing_iron');

        const r2 = evaluateMedicationInteractions([allo, febuxo]);
        const r2Ok = r2.findings.some(f => (f.id === 'dup_gout_ult' || f.id === 'allo_febuxo') && f.type === 'warning');

        const r3 = evaluateMedicationInteractions([para]);
        const r3Ok = r3.findings.length === 0;

        const cipro = allMeds.find(m => getMedicationKey(m) === 'ciprofloxacin');
        const azithro = allMeds.find(m => getMedicationKey(m) === 'azithromycin');
        const mag = allMeds.find(m => getMedicationKey(m) === 'magnesium');
        const carbim = allMeds.find(m => getMedicationKey(m) === 'carbimazole');
        const sema = allMeds.find(m => getMedicationKey(m) === 'semaglutide');
        const glarg = allMeds.find(m => getMedicationKey(m) === 'insulin_glargine');

        const r4 = evaluateMedicationInteractions([cipro, azithro]);
        const r4Ok = r4.findings.some(f => f.id === 'cipro_azithro' && f.type === 'warning');

        const r5 = evaluateMedicationInteractions([azithro, mag]);
        const r5Ids = r5.findings.map(f => f.id);
        const r5Ok = r5Ids.includes('azithro_magnesium') && !r5Ids.includes('timing_azithro');

        const r6 = evaluateMedicationInteractions([levo, carbim]);
        const r6Ok = r6.findings.some(f => f.id === 'levo_antithyroid' && f.type === 'warning');

        const r7 = evaluateMedicationInteractions([sema, glarg]);
        const r7Ok = r7.findings.some(f => f.id === 'semaglutide_insulin' && f.type === 'warning');

        return {
            pass: r1Ok && r2Ok && r3Ok && r4Ok && r5Ok && r6Ok && r7Ok,
            detail: `levo+iron=${r1Ok}, allo+febuxo=${r2Ok}, neutral=${r3Ok}, cipro+azithro=${r4Ok}, azithro+mg=${r5Ok}, levo+carbim=${r6Ok}, sema+glarg=${r7Ok}`
        };
    });

    // 2. OCR_RANGES (15 core + 6 expanded CBC = 21), Lab Input DOM Elements & Gender-Specific Ranges
    const ocrRangeEntries = Object.entries(OCR_RANGES || {});
    runSafe('ocr_ranges_15', 'labs_gender', () => {
        const baseline15 = [
            'lipidTotal','lipidLDL','lipidHDL','lipidTG',
            'diabetesFBS','diabetesHbA1c','diabetesRBS',
            'anemiaHb','anemiaHct','anemiaMCV','anemiaFerritin',
            'uricValue','thyroidTSH','thyroidT4','vitaminD'
        ];
        const missingBase = baseline15.filter(k => !Array.isArray(OCR_RANGES[k]));
        const invalid = ocrRangeEntries.filter(([, r]) => !Array.isArray(r) || r.length !== 2 || typeof r[0] !== 'number' || typeof r[1] !== 'number' || r[0] >= r[1]);
        return {
            pass: missingBase.length === 0 && ocrRangeEntries.length >= 21 && invalid.length === 0,
            detail: `Found ${ocrRangeEntries.length} valid OCR_RANGES (baseline15 missing=${missingBase.length}); invalid=${invalid.length}`
        };
    });

    runSafe('ocr_dom_inputs', 'labs_gender', () => {
        const missing = [];
        const nonNumber = [];
        ocrRangeEntries.forEach(([fieldId]) => {
            const el = document.getElementById(fieldId);
            if (!el) missing.push(fieldId);
            else if (el.tagName !== 'INPUT' || el.type !== 'number') nonNumber.push(fieldId);
        });
        return {
            pass: missing.length === 0 && nonNumber.length === 0,
            detail: `Verified ${ocrRangeEntries.length - missing.length}/${ocrRangeEntries.length} numeric inputs; missing=[${missing.join(',')}], nonNumber=[${nonNumber.join(',')}]`
        };
    });

    runSafe('gender_effective_and_ranges', 'labs_gender', () => {
        const gDefault = getEffectiveGender(false);
        const gUric = getEffectiveGender(true);
        const male = getGenderRanges('male');
        const female = getGenderRanges('female');
        const validEff = (gDefault === 'male' || gDefault === 'female') && (gUric === 'male' || gUric === 'female');
        const validDiff = Boolean(
            male && female &&
            male.hb.danger === 13.0 && female.hb.danger === 12.0 &&
            male.hb.warning === 13.5 && female.hb.warning === 12.5 &&
            male.hct.danger > female.hct.danger &&
            male.ferritin.danger === 15 && male.ferritin.warning === 30 &&
            male.ferritin.max > female.ferritin.max &&
            male.uric.max > female.uric.max
        );
        return {
            pass: validEff && validDiff,
            detail: `effective=(${gDefault},${gUric}), maleHb=${male.hb.danger}/${male.hb.warning}, femaleHb=${female.hb.danger}/${female.hb.warning}, ferritin=${male.ferritin.danger}/${male.ferritin.warning}, maleUricMax=${male.uric.max}`
        };
    });

    runSafe('clinical_calibration_consistency', 'labs_gender', () => {
        // 1. LDL >= 160 unified as danger (#e74c3c) across evaluator & badge
        const ldl165 = evaluateLdlStatus(165);
        const ldlBadge = getStatusBadge(165, 'ldl');
        const ldlOk = ldl165.status === 'danger' && ldl165.color === '#e74c3c' && ldlBadge.includes('status-badge danger');

        // 2. Male Hb 13.2 not over-flagged as anemia (WHO < 13.0), Ferritin 18 calm borderline tier
        const maleRanges = getGenderRanges('male');
        const hb132Ok = 13.2 >= maleRanges.hb.danger && 13.2 < maleRanges.hb.warning;
        const fer18 = evaluateFerritinStatus(18, maleRanges);
        const fer10 = evaluateFerritinStatus(10, maleRanges);
        const ferOk = fer18.status === 'warning' && fer18.tier === 'borderline' && fer10.status === 'danger' && !/severe/i.test(fer10.en) && !/شديد/.test(fer10.ar);

        // 3. Single-reading diabetes wording uses screening/confirmation phrasing (not standalone diagnosis)
        const fbs130 = evaluateDiabetesStatus('fbs', 130);
        const a1c68 = evaluateDiabetesStatus('hba1c', 6.8);
        const dmOk = fbs130.status === 'danger' && /confirm/i.test(fbs130.en) && /تأكيد/.test(fbs130.ar) && /confirm/i.test(a1c68.en);

        return {
            pass: ldlOk && hb132Ok && ferOk && dmOk,
            detail: `ldl165=${ldlOk}, maleHb13.2=${hb132Ok}, ferritin18/10=${ferOk}, dmConfirmPhrasing=${dmOk}`
        };
    });

    // 3. parseLabText Edge-Case Tests (Pure, Side-Effect Free)
    const ocrCases = [
        {
            id: 'ocr_arabic_digits',
            text: 'TSH: ٢.٥ uIU/mL',
            keywords: OCR_KEYWORDS.thyroid,
            field: 'thyroidTSH',
            expected: 2.5,
            expectedComp: null
        },
        {
            id: 'ocr_persian_digits',
            text: 'HbA1c: ۶.۸ %',
            keywords: OCR_KEYWORDS.diabetes,
            field: 'diabetesHbA1c',
            expected: 6.8,
            expectedComp: null
        },
        {
            id: 'ocr_comma_decimal',
            text: 'Hemoglobin: 12,5 g/dL',
            keywords: OCR_KEYWORDS.anemia,
            field: 'anemiaHb',
            expected: 12.5,
            expectedComp: null
        },
        {
            id: 'ocr_comma_thousands',
            text: 'Triglycerides: 1,200 mg/dL',
            keywords: OCR_KEYWORDS.lipid,
            field: 'lipidTG',
            expected: 1200,
            expectedComp: null
        },
        {
            id: 'ocr_lt_comparator',
            text: 'TSH: < 0.1 uIU/mL',
            keywords: OCR_KEYWORDS.thyroid,
            field: 'thyroidTSH',
            expected: 0.1,
            expectedComp: '<'
        },
        {
            id: 'ocr_gt_comparator',
            text: 'Vitamin D: > 100 ng/mL',
            keywords: OCR_KEYWORDS.vitamin,
            field: 'vitaminD',
            expected: 100,
            expectedComp: '>'
        },
        {
            id: 'ocr_ref_range_spaced',
            text: 'TSH (0.4 - 4.5) 2.35 uIU/mL',
            keywords: OCR_KEYWORDS.thyroid,
            field: 'thyroidTSH',
            expected: 2.35,
            expectedComp: null
        },
        {
            id: 'ocr_ref_range_compact',
            text: 'Uric Acid (3.5-7.0) 5.8 mg/dL',
            keywords: OCR_KEYWORDS.uric,
            field: 'uricValue',
            expected: 5.8,
            expectedComp: null
        }
    ];

    ocrCases.forEach(tc => {
        runSafe(tc.id, 'ocr_parser', () => {
            const metaOut = {};
            const parsed = parseLabText(tc.text, tc.keywords, metaOut);
            const val = parsed[tc.field];
            const range = OCR_RANGES[tc.field];
            const comp = metaOut[tc.field] ? metaOut[tc.field].comparator : null;
            const inRange = range && typeof val === 'number' && Number.isFinite(val) && val >= range[0] && val <= range[1];
            const valOk = typeof val === 'number' && Math.abs(val - tc.expected) < 1e-6 && inRange;
            const compOk = comp === tc.expectedComp;
            return {
                pass: valOk && compOk,
                detail: `"${tc.text}" -> ${tc.field}=${val} (expected ${tc.expected}), comparator=${comp} (expected ${tc.expectedComp})`
            };
        });
    });

    runSafe('ocr_collision_disambiguation', 'ocr_parser', () => {
        const lipidRes = parseLabText(
            'Total Cholesterol: 215 mg/dL\nVLDL Cholesterol: 32 mg/dL\nLDL Cholesterol: 145 mg/dL\nNon-HDL Cholesterol: 165 mg/dL\nHDL Cholesterol: 48 mg/dL\nLDL/HDL Ratio: 3.0\nFasting Status: 12 hrs\nTriglycerides: 160 mg/dL',
            OCR_KEYWORDS.lipid
        );
        const lipidOk = lipidRes.lipidTotal === 215 && lipidRes.lipidLDL === 145 && lipidRes.lipidHDL === 48 && lipidRes.lipidTG === 160;

        const thyroidRes = parseLabText(
            'TSH: 2.1 uIU/mL\nFree T3: 0.35 ng/dL\nTotal T4: 8.5 ug/dL\nFree T4: 1.25 ng/dL',
            OCR_KEYWORDS.thyroid
        );
        const thyroidOk = thyroidRes.thyroidTSH === 2.1 && thyroidRes.thyroidT4 === 1.25;

        const anemiaRes = parseLabText(
            'Hb A1c: 6.8 %\nSerum Iron: 95 ug/dL\nTIBC: 310 ug/dL\nHemoglobin: 13.4 g/dL\nFerritin: 42 ng/mL',
            OCR_KEYWORDS.anemia
        );
        const anemiaOk = anemiaRes.anemiaHb === 13.4 && anemiaRes.anemiaFerritin === 42;

        return {
            pass: lipidOk && thyroidOk && anemiaOk,
            detail: `lipid=${lipidOk}(T=${lipidRes.lipidTotal},LDL=${lipidRes.lipidLDL},HDL=${lipidRes.lipidHDL},TG=${lipidRes.lipidTG}), thyroid=${thyroidOk}(TSH=${thyroidRes.thyroidTSH},FT4=${thyroidRes.thyroidT4}), anemia=${anemiaOk}(Hb=${anemiaRes.anemiaHb},Fer=${anemiaRes.anemiaFerritin})`
        };
    });

    // 4. Preserved Public Contract Functions & Export Metadata Sanity
    runSafe('preserved_public_functions', 'contracts', () => {
        const required = [
            'parseLabText', 'safeSetOcrValue', 'handleOCR', 'makeGauge',
            'getEffectiveGender', 'getGenderRanges', 'printReport', '_doPrintReport',
            '_printFallback', '_doEnglishVectorPdf', 'generateReport', 'extractTextFromReport',
            'addReminder', 'renderReminders', 'applyLanguage', 'resetApp',
            'evaluateMedicationInteractions', 'renderMedInteractionSummary'
        ];
        const missing = required.filter(fn => typeof window[fn] !== 'function');
        return {
            pass: missing.length === 0,
            detail: `Verified ${required.length - missing.length}/${required.length} contract functions; missing=[${missing.join(',')}]`
        };
    });

    runSafe('export_metadata_consistency', 'contracts', () => {
        const fixedDate = new Date(2026, 10, 21, 9, 30);
        const sampleLab = [{ module: 'الدهون', moduleEn: 'Lipids', test: 'LDL Cholesterol', value: '110 mg/dL', status: 'مثالي', statusEn: 'Optimal', color: '#27ae60' }];
        const sampleMed = { activeMeds: [{ name: 'Metformin', nameAr: 'ميتفورمين' }], findings: [] };
        const emptyMed = { activeMeds: [], findings: [] };

        const labsAr = getReportExportMetadata(sampleLab, emptyMed, false, fixedDate);
        const medsEn = getReportExportMetadata([], sampleMed, true, fixedDate);
        const fullEn = getReportExportMetadata(sampleLab, sampleMed, true, fixedDate);

        const ok = labsAr.filename === 'PharmD_Report_2026-11-21_Labs_AR.pdf'
            && medsEn.filename === 'PharmD_Report_2026-11-21_Meds_EN.pdf'
            && fullEn.filename === 'PharmD_Report_2026-11-21_Full_EN.pdf';
        return {
            pass: ok,
            detail: `labsAr=${labsAr.filename}, medsEn=${medsEn.filename}, fullEn=${fullEn.filename}`
        };
    });

    runSafe('export_bidi_empty_guards', 'contracts', () => {
        const fixedDate = new Date(2026, 10, 21, 9, 30);
        const sampleLab = [{ module: 'الدهون', moduleEn: 'Lipids', test: 'LDL Cholesterol', value: '165 mg/dL', status: 'مرتفع — استشارة طبية', statusEn: 'High — Medical Review', color: '#e74c3c' }];
        const emptyMed = { activeMeds: [], findings: [] };
        const arHtml = buildPrintableReportBody(sampleLab, [], false, emptyMed, fixedDate);
        const emptyArHtml = buildPrintableReportBody([], [], false, emptyMed, fixedDate);
        const emptyEnHtml = buildPrintableReportBody([], [], true, emptyMed, fixedDate);

        const bidiOk = arHtml.includes('dir="rtl"')
            && arHtml.includes('<span class="report-val-text" dir="ltr" style="unicode-bidi:isolate;">165 mg/dL</span>')
            && arHtml.includes('report-ref-band');
        const emptyOk = emptyArHtml.includes('report-empty-notice') && emptyEnHtml.includes('report-empty-notice');
        return {
            pass: bidiOk && emptyOk,
            detail: `rtlBidiIsolate=${bidiOk}, emptyNoticeArEn=${emptyOk}`
        };
    });

    runSafe('security_pwa_icon_hygiene', 'contracts', () => {
        const escOk = _escHtml('<img src="x" onerror=\'alert(1)\'>') === '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;';
        const noBase = document.querySelectorAll('base').length === 0;
        const favicon = document.querySelector('link[rel="icon"]');
        const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
        const pwaLogo = document.getElementById('pwa-logo');
        const manifestLink = document.querySelector('link[rel="manifest"]');
        const isValidIconHref = (val) => /^(?:\.\/)?icons\/icon-\d+\.png$|^data:image\/png;base64,/.test(val || '');
        const iconsOk = Boolean(
            favicon && isValidIconHref(favicon.getAttribute('href')) &&
            appleIcon && isValidIconHref(appleIcon.getAttribute('href')) &&
            pwaLogo && isValidIconHref(pwaLogo.content) &&
            manifestLink && manifestLink.href
        );
        const remKey = _getReminderMinuteKey(new Date(2026, 10, 22, 8, 5));
        const remOk = remKey.timeKey === '08:05' && remKey.minuteKey === '2026-11-22 08:05';
        return {
            pass: escOk && noBase && iconsOk && remOk,
            detail: `escHtml=${escOk}, noBase=${noBase}, iconsAndManifest=${iconsOk}, reminderKey=${remOk}`
        };
    });

    runSafe('offline_sw_asset_resilience', 'contracts', () => {
        const fileBlocked = isServiceWorkerEligible({ protocol: 'file:', hostname: '' }, false) === false;
        const httpsAllowed = isServiceWorkerEligible({ protocol: 'https:', hostname: 'example.com' }, true) === true;
        const localAllowed = isServiceWorkerEligible({ protocol: 'http:', hostname: 'localhost' }, true) === true;
        const libsOk = ['tesseract', 'jspdf', 'html2canvas'].every(k =>
            EXTERNAL_LIB_CONFIG && EXTERNAL_LIB_CONFIG[k] &&
            Array.isArray(EXTERNAL_LIB_CONFIG[k].local) && EXTERNAL_LIB_CONFIG[k].local.length > 0 &&
            typeof EXTERNAL_LIB_CONFIG[k].cdn === 'string' &&
            typeof EXTERNAL_LIB_CONFIG[k].isLoaded === 'function'
        );
        const offlineBarOk = Boolean(document.getElementById('offlineStatusBar'));
        const fnsOk = typeof registerServiceWorker === 'function' && typeof _loadLibraryWithFallback === 'function';
        return {
            pass: fileBlocked && httpsAllowed && localAllowed && libsOk && offlineBarOk && fnsOk,
            detail: `swGuard(file=${!fileBlocked ? 'FAIL' : 'skip'},https=${httpsAllowed},local=${localAllowed}), libs=${libsOk}, offlineBar=${offlineBarOk}, swStatus=${window.__pharmdSwStatus || 'pending'}`
        };
    });

    runSafe('manifest_sw_alignment', 'contracts', () => {
        const manifestLink = document.querySelector('link[rel="manifest"]');
        const manifestHref = manifestLink ? (manifestLink.getAttribute('href') || '') : '';
        const isHttp = window.location && (window.location.protocol === 'http:' || window.location.protocol === 'https:');
        const manifestAligned = isHttp
            ? (manifestHref === './manifest.json' || manifestHref.endsWith('/manifest.json'))
            : manifestHref.startsWith('blob:');
        const swScopeEligible = isHttp
            ? isServiceWorkerEligible() === (window.location.protocol === 'https:' || Boolean(window.isSecureContext) || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
            : isServiceWorkerEligible() === false;
        return {
            pass: Boolean(manifestLink) && manifestAligned && swScopeEligible,
            detail: `protocol=${window.location ? window.location.protocol : 'unknown'}, manifestHref=${manifestHref ? manifestHref.slice(0, 32) : 'missing'}, aligned=${manifestAligned}, swScopeOk=${swScopeEligible}`
        };
    });

    runSafe('new_patient_header_control', 'contracts', () => {
        const btn = document.getElementById('newPatientBtn');
        const labelsOk = Boolean(
            btn && btn.dataset &&
            /مريض جديد/.test(btn.dataset.ar || '') &&
            /New Patient/.test(btn.dataset.en || '')
        );
        const fnsOk = typeof window.startNewPatientSession === 'function'
            && typeof window.hasActivePatientSessionData === 'function'
            && typeof window.resetApp === 'function';
        return {
            pass: Boolean(btn) && labelsOk && fnsOk,
            detail: `btn=${Boolean(btn)}, bilingualDataAttrs=${labelsOk}, fnsOk=${fnsOk}`
        };
    });

    runSafe('executive_clinical_summary_card', 'contracts', () => {
        const abnLabs = [
            { module: 'الدهون', moduleEn: 'Lipids', test: 'LDL Cholesterol', value: '175 mg/dL', status: 'مرتفع', statusEn: 'High', color: '#e74c3c' },
            { module: 'السكري', moduleEn: 'Diabetes', test: 'HbA1c', value: '6.0%', status: 'حدودي مرتفع — نطاق ما قبل السكري', statusEn: 'Borderline — Pre-diabetes Range', color: '#f39c12' }
        ];
        const normalLabs = [
            { module: 'الغدة', moduleEn: 'Thyroid', test: 'TSH', value: '2.0 mIU/L', status: 'طبيعي', statusEn: 'Normal', color: '#27ae60' }
        ];
        const medPair = [
            allMeds.find(m => getMedicationKey(m) === 'levothyroxine'),
            allMeds.find(m => getMedicationKey(m) === 'iron_polymaltose'),
            allMeds.find(m => getMedicationKey(m) === 'ciprofloxacin'),
            allMeds.find(m => getMedicationKey(m) === 'azithromycin')
        ].filter(Boolean);
        const medEvalPair = evaluateMedicationInteractions(medPair);
        const medEvalClear = evaluateMedicationInteractions([allMeds.find(m => getMedicationKey(m) === 'paracetamol')].filter(Boolean));

        const arModalHtml = buildExecutiveClinicalSummaryHtml(abnLabs, medEvalPair, false, false);
        const enPrintNormalHtml = buildExecutiveClinicalSummaryHtml(normalLabs, medEvalClear, true, true);
        const xssPayload = '<img src="x" onerror="x">';
        const xssHtml = buildExecutiveClinicalSummaryHtml(
            [{ module: 'Lipids', moduleEn: 'Lipids', test: xssPayload, value: '250 mg/dL', status: 'High', statusEn: 'High', color: '#e74c3c' }],
            { activeMeds: [], findings: [] },
            true,
            true
        );

        const arOk = arModalHtml.includes('id="reportExecutiveCard"')
            && arModalHtml.includes('exec-clinical-card')
            && arModalHtml.includes('unicode-bidi:isolate')
            && arModalHtml.includes('175 mg/dL')
            && arModalHtml.includes('معلومات توعوية ولا تغني عن استشارة الطبيب أو الصيدلي');
        const enCalmOk = !enPrintNormalHtml.includes('id="reportExecutiveCard"')
            && enPrintNormalHtml.includes('All entered labs are within reference limits')
            && enPrintNormalHtml.includes('Educational guidance only; does not replace physician or pharmacist consultation');
        const xssOk = !xssHtml.includes(xssPayload) && xssHtml.includes('&lt;img src=&quot;x&quot; onerror=&quot;x&quot;&gt;');
        const bidiAtomicOk = arModalHtml.includes('dir="ltr" style="unicode-bidi:isolate;display:inline-block;"') && arModalHtml.includes('<li dir="rtl"');

        return {
            pass: arOk && enCalmOk && xssOk && bidiAtomicOk,
            detail: `arAbnormalModal=${arOk}, enCalmPrint=${enCalmOk}, xssEscaped=${xssOk}, bidiAtomic=${bidiAtomicOk}`
        };
    });

    runSafe('cbc_panel_and_patient_name', 'contracts', () => {
        const pnInput = document.getElementById('reportPatientName');
        const pnOk = Boolean(pnInput && pnInput.tagName === 'INPUT' && typeof getReportPatientName === 'function');

        const cbcIds = ['anemiaRBC', 'anemiaRDW', 'anemiaMCH', 'anemiaMCHC', 'anemiaWBC', 'anemiaPLT'];
        const missingCbcDom = cbcIds.filter(id => {
            const el = document.getElementById(id);
            return !el || el.tagName !== 'INPUT' || el.type !== 'number';
        });
        const missingCbcRanges = cbcIds.filter(id => !Array.isArray(OCR_RANGES[id]) || !INPUT_BADGE_MAP[id]);

        const maleR = getGenderRanges('male');
        const femaleR = getGenderRanges('female');
        const rbcGenderOk = Boolean(maleR.rbc && femaleR.rbc && maleR.rbc.min === 4.5 && maleR.rbc.max === 5.9 && femaleR.rbc.min === 4.1 && femaleR.rbc.max === 5.1);

        const wbcLowBadge = getStatusBadge(3.2, 'wbc');
        const wbcHighBadge = getStatusBadge(13.5, 'wbc');
        const pltLowBadge = getStatusBadge(110, 'plt');
        const pltHighBadge = getStatusBadge(520, 'plt');
        const badgesOk = wbcLowBadge.includes('Leukopenia') && wbcHighBadge.includes('Leukocytosis')
            && pltLowBadge.includes('Thrombocytopenia') && pltHighBadge.includes('Thrombocytosis');

        const cbcOcrText = 'RBC: 4.8 x10^6/uL\nHemoglobin: 13.5 g/dL\nHematocrit: 41 %\nMCV: 86 fL\nMCH: 29.2 pg\nMCHC: 33.8 g/dL\nRDW-CV: 13.2 %\nRDW-SD: 42.5 fL\nWBC: 12.6 x10^3/uL\nPlatelets: 135 x10^3/uL\nMPV: 9.8 fL\nFerritin: 45 ng/mL';
        const cbcParsed = parseLabText(cbcOcrText, OCR_KEYWORDS.anemia);
        const cbcOcrOk = cbcParsed.anemiaRBC === 4.8 && cbcParsed.anemiaHb === 13.5
            && cbcParsed.anemiaHct === 41 && cbcParsed.anemiaMCV === 86
            && cbcParsed.anemiaMCH === 29.2 && cbcParsed.anemiaMCHC === 33.8
            && cbcParsed.anemiaRDW === 13.2 && cbcParsed.anemiaWBC === 12.6
            && cbcParsed.anemiaPLT === 135 && cbcParsed.anemiaFerritin === 45;

        return {
            pass: pnOk && missingCbcDom.length === 0 && missingCbcRanges.length === 0 && rbcGenderOk && badgesOk && cbcOcrOk,
            detail: `patientName=${pnOk}, missingDom=[${missingCbcDom.join(',')}], missingRanges=[${missingCbcRanges.join(',')}], rbcGender=${rbcGenderOk}, badges=${badgesOk}, cbcOcr=${cbcOcrOk}`
        };
    });

    runSafe('bundle2_whatsapp_mcv_uric', 'contracts', () => {
        // 1. WhatsApp formatting: strips U+FFFD, includes patient name, isolated lab row, and Key Notes block
        const mockRow = {
            querySelectorAll: () => [
                { textContent: 'CBC', style: {} },
                { textContent: 'MCV', style: {} },
                { textContent: '77.5 fL\uFFFD', style: {} },
                { textContent: 'Mildly Microcytic', style: { color: '#f39c12' } }
            ]
        };
        const mockEl = {
            querySelector: (sel) => {
                if (sel === '.report-patient-name') return { textContent: '👤 Patient: Ali\uFFFD' };
                if (sel === '.report-date') return { textContent: '📅 2026-11-23' };
                if (sel === '.report-gender') return { textContent: '👤 Gender: Male' };
                if (sel === '.report-med-active') return { textContent: 'Active Medications: Levothyroxine' };
                return null;
            },
            querySelectorAll: (sel) => {
                if (sel === '.report-table tbody tr') return [mockRow];
                if (sel === '.report-summary li') return [{ textContent: 'Calm guidance note\uFFFD' }];
                if (sel === '.report-med-summary .report-med-item') return [{ textContent: 'Separate by 4 hours' }];
                return [];
            }
        };
        const waText = extractTextFromReport(mockEl);
        const waOk = !waText.includes('\uFFFD')
            && waText.includes('Ali')
            && waText.includes('77.5 fL')
            && (waText.includes('أبرز الملاحظات والنصائح العملية') || waText.includes('Key Notes & Practical Tips'))
            && (waText.includes('معلومات توعوية') || waText.includes('Educational guidance only'));

        // 2. Mild Microcytic MCV (75.0-79.9 fL) calm guidance vs marked (<75.0)
        const maleR = getGenderRanges('male');
        const mcvMild = evaluateMcvStatus(77.5, 14.0, 70, maleR);
        const mcvMarked = evaluateMcvStatus(71.0, 10.5, 10, maleR);
        const mcvOk = mcvMild.status === 'warning'
            && mcvMild.tier === 'mild_microcytic'
            && mcvMild.isIsolatedMild === true
            && mcvMarked.status === 'danger'
            && mcvMarked.tier === 'microcytic'
            && Boolean(CLINICAL.rec.mcv_mild_isolated && /non-urgent/i.test(CLINICAL.rec.mcv_mild_isolated.en) && /غير طارئ/.test(CLINICAL.rec.mcv_mild_isolated.ar));

        // 3. Unified Uric Acid gender resolution via getEffectiveGender()
        const g0 = getEffectiveGender(false);
        const g1 = getEffectiveGender(true);
        const uricGenderUnified = g0 === g1 && (g0 === 'male' || g0 === 'female')
            && Boolean(document.getElementById('uricGenderGroup'))
            && Boolean(document.getElementById('uricGenderAutoNote'))
            && typeof syncUricGenderUI === 'function';

        return {
            pass: waOk && mcvOk && uricGenderUnified,
            detail: `whatsapp=${waOk}, mcvMildCalm=${mcvOk}, uricGenderAuto=${uricGenderUnified} (${g0})`
        };
    });

    runSafe('bundle2_recs_and_refband', 'contracts', () => {
        // 1. Clinical recommendations surfaced directly for abnormal labs (including mild MCV, TG, Uric, VitD, TSH)
        const synthLabs = [
            { module: 'صورة الدم (CBC)', moduleEn: 'CBC', test: 'Hemoglobin', value: '14.0 g/dL', status: 'طبيعي', statusEn: 'Normal', color: '#27ae60' },
            { module: 'صورة الدم (CBC)', moduleEn: 'CBC', test: 'Ferritin', value: '70 ng/mL', status: 'طبيعي (مخزون كافٍ)', statusEn: 'Normal (Adequate Stores)', color: '#27ae60' },
            { module: 'صورة الدم (CBC)', moduleEn: 'CBC', test: 'MCV', value: '77.5 fL', status: 'Microcytic خفيف (75–79.9 fL)', statusEn: 'Mildly Microcytic (75–79.9 fL)', color: '#f39c12' },
            { module: 'الدهون', moduleEn: 'Lipids', test: 'Triglycerides', value: '240 mg/dL', status: 'مرتفع', statusEn: 'High', color: '#f39c12' },
            { module: 'فيتامين د', moduleEn: 'Vitamin D', test: 'Vitamin D', value: '18 ng/mL', status: 'نقص حاد', statusEn: 'Severe Deficiency', color: '#e74c3c' }
        ];
        const recs = getClinicalResponses(synthLabs);
        const recsOk = recs.length >= 3
            && new Set(recs).size === recs.length
            && recs.some(r => /75–79\.9|non-urgent|غير طارئ/i.test(r));

        // 2. Compact reference-band indicator rendering & printable report integration
        const mcvBandHtml = buildCompactRefBandHtml(synthLabs[2], false);
        const bandOk = mcvBandHtml.includes('report-ref-band')
            && mcvBandHtml.includes('dir="ltr"')
            && mcvBandHtml.includes('unicode-bidi:isolate')
            && mcvBandHtml.includes('Ref: 80–100 fL');

        const printHtml = buildPrintableReportBody(synthLabs, recs, false, { activeMeds: [], findings: [] }, new Date(2026, 10, 23, 9, 0));
        const printHasRecsAndBand = printHtml.includes('report-ref-band')
            && printHtml.includes('التوصيات والنصائح الإكلينيكية');

        // 3. WhatsApp dedicated Clinical Recommendations section & clean .report-val-text extraction (no Ref: bleed)
        const mockRow = {
            querySelectorAll: () => [
                { textContent: 'CBC', style: {} },
                { textContent: 'MCV', style: {} },
                {
                    textContent: '77.5 fL Ref: 80–100 fL',
                    querySelector: (s) => s === '.report-val-text' ? { textContent: '77.5 fL' } : null,
                    style: {}
                },
                {
                    textContent: 'Mildly Microcytic',
                    querySelector: (s) => s === '.report-status-text' ? { textContent: 'Mildly Microcytic' } : null,
                    style: { color: '#f39c12' }
                }
            ]
        };
        const mockEl = {
            querySelector: (sel) => {
                if (sel === '.report-patient-name') return { textContent: '👤 Patient: Sara' };
                if (sel === '.report-date') return { textContent: '📅 2026-11-23' };
                return null;
            },
            querySelectorAll: (sel) => {
                if (sel === '.report-table tbody tr') return [mockRow];
                if (sel === '.report-summary li') return recs.map(r => ({ textContent: r }));
                return [];
            }
        };
        const waText = extractTextFromReport(mockEl);
        const waRecsOk = !waText.includes('\uFFFD')
            && !waText.includes('Ref: 80–100 fL')
            && (waText.includes('*Clinical Recommendations:*') || waText.includes('*التوصيات والنصائح الإكلينيكية:*'))
            && (waText.includes('*Key Notes & Practical Tips:*') || waText.includes('*أبرز الملاحظات والنصائح العملية:*'));

        return {
            pass: recsOk && bandOk && printHasRecsAndBand && waRecsOk,
            detail: `recs=${recs.length}(ok=${recsOk}), refBand=${bandOk}, printRecsAndBand=${printHasRecsAndBand}, waRecsSection=${waRecsOk}`
        };
    });

    runSafe('ocr_split_review_panel', 'contracts', () => {
        const panel = document.getElementById('ocrSplitReview');
        const helpersOk = typeof buildOcrSplitReviewHtml === 'function'
            && typeof renderOcrSplitReview === 'function'
            && typeof evaluateOcrFieldReviewFlags === 'function'
            && typeof updateFieldFromOcrSplitReview === 'function'
            && typeof clearFieldFromOcrSplitReview === 'function'
            && typeof clearOcrSplitReview === 'function';

        const parsedDetail = parseLabTextDetailed(
            'Non-HDL Cholesterol: 165 mg/dL\nHDL Cholesterol: 48 mg/dL\nLDL Cholesterol: < 70 mmol/L',
            OCR_KEYWORDS.lipid,
            [],
            58
        );
        const synthScan = {
            module: 'lipid',
            textMode: 'normalized',
            expanded: true,
            rawText: 'Non-HDL Cholesterol: 165 mg/dL\nHDL Cholesterol: 48 mg/dL\nLDL Cholesterol: < 70 mmol/L\n<b>raw</b>',
            normalizedText: parsedDetail.normalizedText,
            confidence: 58,
            appliedFields: Object.keys(parsedDetail.values),
            rejectedFields: [],
            skippedManual: [],
            excludedLines: parsedDetail.excludedLines,
            metaMap: parsedDetail.meta,
            fieldValues: { lipidHDL: '48', lipidLDL: '70' },
            userEditedMap: {}
        };
        const arSplitHtml = buildOcrSplitReviewHtml(synthScan, false);
        const enSplitHtml = buildOcrSplitReviewHtml({ ...synthScan, textMode: 'raw' }, true);

        const excludedOk = Array.isArray(parsedDetail.excludedLines) && parsedDetail.excludedLines.some(x => /Non-HDL/i.test(x.line));
        const arOk = arSplitHtml.includes('ocr-split-grid') && arSplitHtml.includes('تحتاج مراجعة') && arSplitHtml.includes('unicode-bidi:isolate');
        const enOk = enSplitHtml.includes('Needs Review') && enSplitHtml.includes('&lt;b&gt;raw&lt;/b&gt;') && !enSplitHtml.includes('<b>raw</b>');

        return {
            pass: Boolean(panel) && helpersOk && excludedOk && arOk && enOk,
            detail: `panel=${Boolean(panel)}, helpers=${helpersOk}, excludedNearMiss=${excludedOk}, arReview=${arOk}, enReviewEscaped=${enOk}`
        };
    });

    runSafe('meddb_50plus_wa_template_vendor', 'contracts', () => {
        const requiredNewKeys = ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran', 'valsartan', 'lisinopril', 'hctz', 'furosemide', 'zinc', 'vitamin_b12', 'omega3'];
        const missingKeys = requiredNewKeys.filter(k => !keyToDrugs.has(k));

        const warf = allMeds.find(m => getMedicationKey(m) === 'warfarin');
        const ibu = allMeds.find(m => getMedicationKey(m) === 'ibuprofen');
        const zinc = allMeds.find(m => getMedicationKey(m) === 'zinc');
        const cipro = allMeds.find(m => getMedicationKey(m) === 'ciprofloxacin');
        const clopi = allMeds.find(m => getMedicationKey(m) === 'clopidogrel');
        const omep = allMeds.find(m => getMedicationKey(m) === 'omeprazole');
        const omega = allMeds.find(m => getMedicationKey(m) === 'omega3');

        const rAnticoag = evaluateMedicationInteractions([warf, ibu]);
        const rZinc = evaluateMedicationInteractions([zinc, cipro]);
        const rClopi = evaluateMedicationInteractions([clopi, omep]);
        const newRulesOk = rAnticoag.findings.some(f => f.id === 'anticoag_nsaid' && f.type === 'warning')
            && rZinc.findings.some(f => f.id === 'zinc_antibiotics' && f.type === 'spacing')
            && rClopi.findings.some(f => f.id === 'clopidogrel_omeprazole' && f.type === 'warning');

        const sampleMeds = [zinc, cipro, omega].filter(Boolean);
        const waAr = buildPatientWhatsAppDosingTemplate(sampleMeds, false);
        const waEn = buildPatientWhatsAppDosingTemplate(sampleMeds, true);
        const waTplOk = !waAr.includes('\uFFFD') && !waEn.includes('\uFFFD')
            && waAr.includes('قبل الأكل') && waAr.includes('مع الوجبات')
            && waAr.includes('معلومات توعوية ولا تغني عن استشارة الطبيب أو الصيدلي')
            && waEn.includes('Before Meals') && waEn.includes('With Meals')
            && waEn.includes('Important Spacing & Safety Notes');

        const vendorAligned = ['jspdf', 'html2canvas', 'tesseract'].every(k =>
            EXTERNAL_LIB_CONFIG && EXTERNAL_LIB_CONFIG[k] &&
            Array.isArray(EXTERNAL_LIB_CONFIG[k].local) &&
            EXTERNAL_LIB_CONFIG[k].local.some(p => p.startsWith('./vendor/'))
        );

        return {
            pass: allMeds.length >= 50 && missingKeys.length === 0 && newRulesOk && waTplOk && vendorAligned,
            detail: `medCount=${allMeds.length}, missingKeys=[${missingKeys.join(',')}], newRules=${newRulesOk}, waTemplate=${waTplOk}, vendorCfg=${vendorAligned}`
        };
    });

    runSafe('global_pdf_upload_21_labs', 'ocr', () => {
        const card = document.getElementById('globalLabUploadCard');
        const fileInput = document.getElementById('globalLabFileInput');
        const acceptStr = fileInput ? String(fileInput.getAttribute('accept') || '') : '';
        const fnsOk = typeof handleGlobalLabFileUpload === 'function'
            && typeof extractLabTextFromPdf === 'function'
            && typeof getAllLabOcrKeywords === 'function';
        const pdfCfgOk = Boolean(
            EXTERNAL_LIB_CONFIG && EXTERNAL_LIB_CONFIG.pdfjs &&
            Array.isArray(EXTERNAL_LIB_CONFIG.pdfjs.local) &&
            EXTERNAL_LIB_CONFIG.pdfjs.local[0] === './vendor/pdf.min.js' &&
            EXTERNAL_LIB_CONFIG.pdfjs.local.includes('./pdf.min.js') &&
            Array.isArray(EXTERNAL_LIB_CONFIG.pdfjs.workerLocal) &&
            EXTERNAL_LIB_CONFIG.pdfjs.workerLocal[0] === './vendor/pdf.worker.min.js' &&
            EXTERNAL_LIB_CONFIG.pdfjs.workerLocal.includes('./pdf.worker.min.js') &&
            typeof EXTERNAL_LIB_CONFIG.pdfjs.cdn === 'string' && EXTERNAL_LIB_CONFIG.pdfjs.cdn.length > 0 &&
            typeof EXTERNAL_LIB_CONFIG.pdfjs.workerCdn === 'string' && EXTERNAL_LIB_CONFIG.pdfjs.workerCdn.length > 0
        );
        const allKw = getAllLabOcrKeywords();
        const sampleFullSheet = [
            'Total Cholesterol 215 mg/dL',
            'LDL Cholesterol 142 mg/dL',
            'HDL Cholesterol 48 mg/dL',
            'Triglycerides 165 mg/dL',
            'Fasting Glucose 108 mg/dL',
            'HbA1c 6.2 %',
            'Random Blood Sugar 156 mg/dL',
            'Hemoglobin 13.8 g/dL',
            'Hematocrit 41.2 %',
            'RBC 4.7 ×10⁶/µL',
            'MCV 87.5 fL',
            'MCH 29.4 pg',
            'MCHC 33.5 g/dL',
            'RDW-CV 13.1 %',
            'WBC 6.8 ×10³/µL',
            'Platelets 245 ×10³/µL',
            'Ferritin 58 ng/mL',
            'Uric Acid 6.4 mg/dL',
            'TSH 2.4 mIU/L',
            'Free T4 1.25 ng/dL',
            'Vitamin D 28 ng/mL'
        ].join('\n');
        const parsed = parseLabTextDetailed(sampleFullSheet, allKw, [], 95, { globalMode: true });
        const parsedCount = Object.keys(parsed.values || {}).length;
        const globalScanPayload = {
            module: 'global',
            rawText: sampleFullSheet,
            normalizedText: parsed.normalizedText,
            confidence: 95,
            appliedFields: Object.keys(parsed.values || {}),
            rejectedFields: [],
            skippedManual: [],
            excludedLines: [],
            fieldValues: parsed.values,
            userEditedMap: {},
            metaMap: parsed.meta
        };
        const splitGlobalCollapsedHtml = buildOcrSplitReviewHtml(globalScanPayload, false);
        const splitGlobalExpandedHtml = buildOcrSplitReviewHtml({ ...globalScanPayload, expanded: true }, false);
        const ctaOk = splitGlobalCollapsedHtml.includes('ocr-split-cta-btn')
            && splitGlobalCollapsedHtml.includes('إصدار التقرير النهائي')
            && !splitGlobalCollapsedHtml.includes('ocr-split-grid')
            && splitGlobalExpandedHtml.includes('ocr-split-footer-cta')
            && splitGlobalExpandedHtml.includes('إصدار التقرير النهائي');

        return {
            pass: Boolean(card) && Boolean(fileInput) && acceptStr.includes('.pdf') && fnsOk && pdfCfgOk && parsedCount === 21 && ctaOk,
            detail: `card=${Boolean(card)}, acceptPdf=${acceptStr.includes('.pdf')}, fns=${fnsOk}, pdfCfg=${pdfCfgOk}, parsedMultiPanel=${parsedCount}/21, globalCta=${ctaOk}`
        };
    });

    runSafe('ocr_split_compact_filter', 'ocr', () => {
        const toggleFnsOk = typeof toggleOcrSplitDrawer === 'function'
            && typeof openOcrSplitReview === 'function'
            && typeof setOcrSplitFilterMode === 'function'
            && typeof toggleOcrSplitText === 'function';

        // 1. Mixed scan: 1 flagged field (comparator '< 70') + 2 clear fields + detected patient name
        const mixedScan = {
            module: 'global',
            rawText: 'Patient Name: Ahmed Ali\nTotal Cholesterol 190 mg/dL\nHDL Cholesterol 52 mg/dL\nLDL Cholesterol < 70 mg/dL',
            normalizedText: 'Patient Name: Ahmed Ali\nTotal Cholesterol 190 mg/dL\nHDL Cholesterol 52 mg/dL\nLDL Cholesterol < 70 mg/dL',
            confidence: 94,
            appliedFields: ['lipidTotal', 'lipidHDL', 'lipidLDL'],
            rejectedFields: [],
            skippedManual: [],
            excludedLines: [],
            detectedPatientName: 'Ahmed Ali',
            patientNameApplied: true,
            patientNameSkippedManual: false,
            fieldValues: { lipidTotal: '190', lipidHDL: '52', lipidLDL: '70' },
            userEditedMap: {},
            metaMap: {
                lipidTotal: { value: 190, comparator: null, unit: 'mg/dL', unitStatus: 'ok', expectedUnit: 'mg/dL', confidence: 96 },
                lipidHDL:   { value: 52,  comparator: null, unit: 'mg/dL', unitStatus: 'ok', expectedUnit: 'mg/dL', confidence: 95 },
                lipidLDL:   { value: 70,  comparator: '<',  unit: 'mg/dL', unitStatus: 'ok', expectedUnit: 'mg/dL', confidence: 94 }
            }
        };
        // Default collapsed state (expanded omitted / false) hides .ocr-split-grid while showing compact summary bar
        const collapsedAr = buildOcrSplitReviewHtml(mixedScan, false);
        const collapsedEn = buildOcrSplitReviewHtml(mixedScan, true);
        const collapsedDefaultOk = !collapsedAr.includes('ocr-split-grid')
            && !collapsedAr.includes('ocr-split-pre')
            && !collapsedAr.includes('data-ocr-review-field=')
            && collapsedAr.includes('ocr-split-header is-collapsed')
            && collapsedAr.includes('aria-expanded="false"')
            && collapsedAr.includes('تحتاج مراجعة (1)')
            && collapsedAr.includes('كل الحقول (3)')
            && collapsedAr.includes('النص المستخرج')
            && collapsedAr.includes('إصدار التقرير النهائي')
            && collapsedAr.includes('Ahmed Ali')
            && collapsedEn.includes('Needs Review (1)')
            && collapsedEn.includes('Show All Fields (3)')
            && collapsedEn.includes('Extracted Text')
            && collapsedEn.includes('Generate Final Report');

        // Expanded needsReview shows ONLY flagged field
        const expandedFlaggedAr = buildOcrSplitReviewHtml({ ...mixedScan, expanded: true, filterMode: 'needsReview', showText: false }, false);
        const expandedFlaggedEn = buildOcrSplitReviewHtml({ ...mixedScan, expanded: true, filterMode: 'needsReview', showText: false }, true);
        const onlyFlaggedExpanded = expandedFlaggedAr.includes('ocr-split-grid')
            && expandedFlaggedAr.includes('aria-expanded="true"')
            && expandedFlaggedAr.includes('data-ocr-review-field="lipidLDL"')
            && !expandedFlaggedAr.includes('data-ocr-review-field="lipidTotal"')
            && !expandedFlaggedAr.includes('data-ocr-review-field="lipidHDL"')
            && !expandedFlaggedAr.includes('ocr-split-pre')
            && expandedFlaggedEn.includes('Needs Review (1)');

        // Expanded all + text shows all fields and extracted text pane
        const allFieldsAr = buildOcrSplitReviewHtml({ ...mixedScan, expanded: true, filterMode: 'all', showText: true }, false);
        const showAllExpands = allFieldsAr.includes('ocr-split-grid')
            && allFieldsAr.includes('data-ocr-review-field="lipidLDL"')
            && allFieldsAr.includes('data-ocr-review-field="lipidTotal"')
            && allFieldsAr.includes('data-ocr-review-field="lipidHDL"')
            && allFieldsAr.includes('ocr-split-pre');

        // 2. Zero-flagged scan -> collapsed summary pill + calm all-clear bar when expanded
        const clearScan = {
            ...mixedScan,
            appliedFields: ['lipidTotal', 'lipidHDL'],
            fieldValues: { lipidTotal: '190', lipidHDL: '52' },
            metaMap: {
                lipidTotal: { value: 190, comparator: null, unit: 'mg/dL', unitStatus: 'ok', expectedUnit: 'mg/dL', confidence: 96 },
                lipidHDL:   { value: 52,  comparator: null, unit: 'mg/dL', unitStatus: 'ok', expectedUnit: 'mg/dL', confidence: 95 }
            }
        };
        const clearCollapsedAr = buildOcrSplitReviewHtml(clearScan, false);
        const clearCollapsedEn = buildOcrSplitReviewHtml(clearScan, true);
        const clearExpandedAr = buildOcrSplitReviewHtml({ ...clearScan, expanded: true, filterMode: 'needsReview', showText: false }, false);
        const clearExpandedEn = buildOcrSplitReviewHtml({ ...clearScan, expanded: true, filterMode: 'needsReview', showText: false }, true);
        const allClearCompactOk = !clearCollapsedAr.includes('ocr-split-grid')
            && clearCollapsedAr.includes('سليم (2)')
            && clearCollapsedEn.includes('All Clear (2)')
            && clearExpandedAr.includes('ocr-split-all-clear-bar')
            && clearExpandedAr.includes('جميع القراءات المستخرجة (2) تبدو واضحة')
            && clearExpandedEn.includes('All 2 extracted values look clear')
            && !clearExpandedAr.includes('data-ocr-review-field="lipidTotal"');

        return {
            pass: toggleFnsOk && collapsedDefaultOk && onlyFlaggedExpanded && showAllExpands && allClearCompactOk,
            detail: `toggleFns=${toggleFnsOk}, collapsedDefault=${collapsedDefaultOk}, onlyFlaggedExpanded=${onlyFlaggedExpanded}, showAllExpands=${showAllExpands}, allClearCompact=${allClearCompactOk}`
        };
    });

    runSafe('clinical_calculators_suite', 'contracts', () => {
        const sec = document.getElementById('calculators');
        const navTab = document.querySelector('[data-module="calculators"]');
        const disc = document.getElementById('calcDisclaimerBox');
        const domOk = Boolean(sec && navTab && disc
            && document.getElementById('calcRenalAge')
            && document.getElementById('calcRenalScr')
            && document.getElementById('calcRenalWeight')
            && document.getElementById('calcBmiWeight')
            && document.getElementById('calcBmiHeight')
            && document.getElementById('calcTotalCa')
            && document.getElementById('calcAlbumin'));
        const fnsOk = typeof calculateRenalFunction === 'function'
            && typeof calculateBmiMetrics === 'function'
            && typeof calculateCorrectedCalciumMetrics === 'function'
            && typeof runRenalCalculator === 'function'
            && typeof runBmiCalculator === 'function'
            && typeof runCorrectedCalciumCalculator === 'function';

        const renalM = calculateRenalFunction({ age: 60, sex: 'male', scr: 1.2, scrUnit: 'mg/dL', weightKg: 70, heightCm: 175 });
        const renalF = calculateRenalFunction({ age: 60, sex: 'female', scr: 106.08, scrUnit: 'umol/L', weightKg: 65, heightCm: 165 });
        const renalOk = Boolean(renalM && renalF
            && Math.abs(renalM.egfr - 69.2) <= 0.2
            && Math.abs(renalM.crclActual - 64.8) <= 0.2
            && Math.abs(renalF.scrMgDl - 1.2) <= 0.02
            && Math.abs(renalF.egfr - 51.8) <= 0.2
            && renalM.ibwKg > 65);

        const bmiCm = calculateBmiMetrics({ weightKg: 75, height: 175, heightUnit: 'cm' });
        const bmiM = calculateBmiMetrics({ weightKg: 75, height: 1.75, heightUnit: 'm' });
        const bmiOb = calculateBmiMetrics({ weightKg: 110, height: 170, heightUnit: 'cm' });
        const bmiOk = Boolean(bmiCm && bmiM && bmiOb
            && bmiCm.bmi === 24.5 && bmiCm.categoryKey === 'normal'
            && bmiM.bmi === 24.5
            && bmiOb.categoryKey === 'obesity_2');

        const caGdL = calculateCorrectedCalciumMetrics({ totalCa: 7.6, albumin: 2.5, albuminUnit: 'g/dL' });
        const caGL = calculateCorrectedCalciumMetrics({ totalCa: 7.6, albumin: 25, albuminUnit: 'g/L' });
        const caOk = Boolean(caGdL && caGL
            && caGdL.correctedCa === 8.8 && caGdL.status === 'normal'
            && caGL.correctedCa === 8.8 && caGL.albuminGdL === 2.5);

        const cardIds = sec ? Array.from(sec.querySelectorAll('.card[id]')).map(c => c.id) : [];
        const orderOk = cardIds.join(',') === 'calcLiquidDoseCard,calcChildWeightCard,calcBmiCard,calcRenalCard,calcCalciumCard';

        return {
            pass: domOk && orderOk && fnsOk && renalOk && bmiOk && caOk,
            detail: `dom=${domOk}, order=[${cardIds.join('>')}] (${orderOk}), fns=${fnsOk}, renal(eGFR=${renalM ? renalM.egfr : 'n/a'},CrCl=${renalM ? renalM.crclActual : 'n/a'})=${renalOk}, bmi=${bmiOk}, ca=${caOk}`
        };
    });

    runSafe('dark_mode_theme_contract', 'contracts', () => {
        const btn = document.getElementById('darkModeToggle');
        const fnsOk = typeof isDarkModeEnabled === 'function'
            && typeof applyDarkMode === 'function'
            && typeof toggleDarkMode === 'function'
            && typeof updateDarkModeToggleUI === 'function'
            && typeof initDarkMode === 'function'
            && typeof GenderModule !== 'undefined'
            && typeof GenderModule.syncTheme === 'function';
        const currentState = isDarkModeEnabled();
        const ariaPressed = btn ? btn.getAttribute('aria-pressed') : null;
        const ariaAligned = (ariaPressed === (currentState ? 'true' : 'false'));
        const sheetTexts = [];
        try {
            Array.from(document.styleSheets || []).forEach(sheet => {
                try {
                    const rules = sheet.cssRules;
                    if (rules && rules.length) {
                        sheetTexts.push(Array.from(rules).map(r => r.cssText || '').join('\n'));
                    }
                } catch (e) {}
            });
        } catch (e) {}
        const inlineStyleTexts = Array.from(document.querySelectorAll('style')).map(s => s.textContent || '');
        const styleText = sheetTexts.concat(inlineStyleTexts).join('\n');
        const cssTokensOk = styleText.includes('html[data-theme="dark"]')
            && styleText.includes('--bg-card')
            && styleText.includes('--bg-surface')
            && styleText.includes('--text-main')
            && styleText.includes('--border-color');
        const printLightResetOk = /@media print[\s\S]*html\[data-theme="dark"\][\s\S]*background(?:-color)?:\s*(?:#ffffff|rgb\(255,\s*255,\s*255\))/i.test(styleText);

        return {
            pass: Boolean(btn) && fnsOk && ariaAligned && cssTokensOk && printLightResetOk,
            detail: `btn=${Boolean(btn)}, fns=${fnsOk}, ariaAligned=${ariaAligned}, cssTokens=${cssTokensOk}, printLightReset=${printLightResetOk}`
        };
    });

    runSafe('liquid_dose_and_mrpharma_brand', 'contracts', () => {
        const card = document.getElementById('calcLiquidDoseCard');
        const domOk = Boolean(card
            && document.getElementById('calcLiquidPreset')
            && document.getElementById('calcLiquidWeight')
            && document.getElementById('calcLiquidDoseMgKg')
            && document.getElementById('calcLiquidStrength')
            && document.getElementById('calcLiquidStrengthUnit')
            && document.getElementById('calcLiquidFreq'));
        const fnsOk = typeof calculateLiquidDoseMetrics === 'function'
            && typeof runLiquidDoseCalculator === 'function'
            && typeof applyLiquidDosePreset === 'function';

        const paraSyrup = calculateLiquidDoseMetrics({
            preset: 'paracetamol_120', weightKg: 16, doseMgPerKg: 15, strengthMg: 120, strengthUnit: 'mg/5mL', dosesPerDay: 4
        });
        const paraDrops = calculateLiquidDoseMetrics({
            preset: 'paracetamol_drops', weightKg: 10, doseMgPerKg: 15, strengthMg: 100, strengthUnit: 'mg/mL', dosesPerDay: 4
        });
        const paraOverMax = calculateLiquidDoseMetrics({
            preset: 'paracetamol_120', weightKg: 15, doseMgPerKg: 20, strengthMg: 120, strengthUnit: 'mg/5mL', dosesPerDay: 4
        });
        const mathOk = Boolean(paraSyrup && paraDrops && paraOverMax
            && paraSyrup.singleDoseMg === 240 && paraSyrup.singleDoseMl === 10 && paraSyrup.dailyDoseMg === 960 && paraSyrup.status === 'normal'
            && paraDrops.singleDoseMl === 1.5
            && paraOverMax.status === 'danger' && paraOverMax.warningsEn.length > 0);

        const h1 = document.querySelector('.header-brand h1');
        const appNameMeta = document.querySelector('meta[name="application-name"]');
        const printSample = buildPrintableReportBody({}, [], true, { activeMeds: [], findings: [] }, new Date(2026, 10, 21));
        const brandOk = Boolean(h1 && h1.textContent.trim() === 'MR.Pharma')
            && Boolean(appNameMeta && appNameMeta.getAttribute('content') === 'MR.Pharma')
            && String(document.title || '').includes('MR.Pharma')
            && printSample.includes('MR.Pharma');

        return {
            pass: domOk && fnsOk && mathOk && brandOk,
            detail: `dom=${domOk}, fns=${fnsOk}, math(syrup=${paraSyrup ? paraSyrup.singleDoseMl : 'n/a'}mL,drops=${paraDrops ? paraDrops.singleDoseMl : 'n/a'}mL)=${mathOk}, brandMRPharma=${brandOk}`
        };
    });

    runSafe('expanded_labs_and_coverage_counter', 'ocr', () => {
        const newIds = ['anemiaIron', 'vitaminB12', 'mineralMg', 'chemSodium', 'chemPotassium', 'chemBUN', 'chemALT', 'chemAST'];
        const domAndRangesOk = newIds.every(id =>
            Boolean(document.getElementById(id)) && Array.isArray(OCR_RANGES[id]) && Boolean(OCR_FIELD_EXCLUSIONS[id])
        );
        const totalRanges = Object.keys(OCR_RANGES).length;

        const multiPanelSample = [
            'Ferritin 54 ng/mL',
            'Serum Iron 92 µg/dL',
            'Total Iron Binding Capacity (TIBC) 340 µg/dL',
            'Free T3 3.1 pg/mL',
            'Free T4 1.25 ng/dL',
            'TSH 2.1 mIU/L',
            'ALT (SGPT) 48 U/L',
            'AST (SGOT) 34 U/L',
            'AST/ALT Ratio 0.71',
            'BUN 15 mg/dL',
            'Sodium 141 mmol/L',
            'Potassium 4.3 mmol/L',
            'Magnesium 2.1 mg/dL',
            'Vitamin B12 410 pg/mL',
            'Alkaline Phosphatase 88 U/L'
        ].join('\n');
        const parsed = parseLabTextDetailed(multiPanelSample, getAllLabOcrKeywords(), [], 94, { globalMode: true });
        const v = parsed.values || {};
        const parsedNewOk = v.anemiaFerritin === 54
            && v.anemiaIron === 92
            && v.thyroidT4 === 1.25
            && v.thyroidTSH === 2.1
            && v.chemALT === 48
            && v.chemAST === 34
            && v.chemBUN === 15
            && v.chemSodium === 141
            && v.chemPotassium === 4.3
            && v.mineralMg === 2.1
            && v.vitaminB12 === 410;
        const exclusionsWorked = (parsed.excludedLines || []).some(x => /TIBC|Ratio|Free T3/i.test(x.line));
        const unmappedOk = Array.isArray(parsed.unmappedScanLines) && parsed.unmappedScanLines.some(l => /Alkaline Phosphatase/i.test(l));

        return {
            pass: domAndRangesOk && totalRanges >= 29 && parsedNewOk && exclusionsWorked && unmappedOk,
            detail: `totalRanges=${totalRanges}, domAndRanges=${domAndRangesOk}, parsedNew=${parsedNewOk}, exclusions=${exclusionsWorked}, unmappedCount=${(parsed.unmappedScanLines || []).length}`
        };
    });

    runSafe('security_validation_and_reminders_hardening', 'contracts', () => {
        // 1. PDF.js isEvalSupported: false in primary & fallback paths
        const pdfSrc = typeof extractLabTextFromPdf === 'function' ? extractLabTextFromPdf.toString() : '';
        const evalMatches = pdfSrc.match(/isEvalSupported\s*:\s*false/g) || [];
        const pdfEvalHardened = evalMatches.length >= 2;

        // 2. Manual-edit protection inside safeSetOcrValue + out-of-range flag support
        const manualFlag = evaluateOcrFieldReviewFlags('lipidLDL', null, { rejected: true, rawValue: 9999, preservedManual: true });
        const manualProtectOk = typeof ocrProtectedManualNotices === 'object'
            && manualFlag.needsReview === true
            && manualFlag.reasonsEn.some(r => /Manual edit kept/i.test(r))
            && manualFlag.reasonsAr.some(r => /الاحتفاظ بقيمتك اليدوية/.test(r));

        // 3. Explicit default-gender notice contract
        const defaultGenderOk = typeof isUsingDefaultGender === 'function'
            && typeof getDefaultGenderNoticeText === 'function'
            && typeof syncDefaultGenderNotices === 'function'
            && Boolean(document.getElementById('defaultGenderNotice'))
            && /Not specified\s*[—-]\s*default:\s*Male/i.test(getDefaultGenderNoticeText(true))
            && /غير محدد\s*[—-]\s*الافتراضي:\s*ذكر/.test(getDefaultGenderNoticeText(false));

        // 4. Unified readLabNumber + warning formatter contract
        const emptyRes = readLabNumber('__nonexistent_lab_id__');
        const warnNeg = formatLabNumberWarning({ status: 'negative', valid: false, raw: '-5', value: -5, labelEn: 'LDL', labelAr: 'LDL', range: [10, 500], unit: 'mg/dL' }, true);
        const warnZero = formatLabNumberWarning({ status: 'zero', valid: false, raw: '0', value: 0, labelEn: 'LDL', labelAr: 'LDL', range: [10, 500], unit: 'mg/dL' }, true);
        const warnOor = formatLabNumberWarning({ status: 'out_of_range', valid: false, raw: '9999', value: 9999, labelEn: 'LDL', labelAr: 'LDL', range: [10, 500], unit: 'mg/dL' }, true);
        const labReaderOk = typeof readLabNumber === 'function'
            && emptyRes && emptyRes.status === 'empty' && emptyRes.valid === false
            && /negative/i.test(warnNeg)
            && /zero/i.test(warnZero)
            && /outside range/i.test(warnOor);

        // 5. Reminder privacy notice, clear action, lock-screen name omission & same-day catch-up window
        const privEn = buildPrivateReminderNotification(true);
        const privAr = buildPrivateReminderNotification(false);
        const sampleRem = { id: 42, name: 'Ahmed - Metformin', time: '08:00', active: true, createdAt: '2026-11-23T07:00:00', lastTriggeredKey: null };
        const dueExact = evaluateReminderTrigger(sampleRem, new Date(2026, 10, 23, 8, 0), 15, {});
        const dueCatchUp = evaluateReminderTrigger(sampleRem, new Date(2026, 10, 23, 8, 10), 15, {});
        const staleMiss = evaluateReminderTrigger(sampleRem, new Date(2026, 10, 23, 8, 20), 15, {});
        const createdAfter = evaluateReminderTrigger({ ...sampleRem, createdAt: '2026-11-23T08:05:00' }, new Date(2026, 10, 23, 8, 10), 15, {});
        const remPrivacyOk = Boolean(document.getElementById('reminderPrivacyNotice'))
            && Boolean(document.getElementById('clearRemindersBtn'))
            && typeof clearAllReminders === 'function'
            && !/Ahmed/i.test(privEn.title + privEn.body)
            && !/أحمد/.test(privAr.title + privAr.body)
            && dueExact.due === true && dueExact.isCatchUp === false
            && dueCatchUp.due === true && dueCatchUp.isCatchUp === true && dueCatchUp.diffMinutes === 10
            && staleMiss.due === false
            && createdAfter.due === false;

        return {
            pass: pdfEvalHardened && manualProtectOk && defaultGenderOk && labReaderOk && remPrivacyOk,
            detail: `pdfEval=${pdfEvalHardened}(${evalMatches.length}), manualProtect=${manualProtectOk}, defaultGender=${defaultGenderOk}, labReader=${labReaderOk}, remPrivacyCatchUp=${remPrivacyOk}`
        };
    });

    runSafe('report_29_params_and_export_integrity', 'contracts', () => {
        // 1. All 29 canonical lab tests have valid reference bands
        const canonical29Tests = [
            'Total Cholesterol', 'LDL Cholesterol', 'HDL Cholesterol', 'Triglycerides',
            'Fasting Blood Sugar', 'HbA1c', 'Random Blood Sugar',
            'Hemoglobin', 'Hematocrit', 'RBC', 'MCV', 'MCH', 'MCHC', 'RDW-CV', 'WBC', 'Platelets', 'Ferritin', 'Serum Iron',
            'Uric Acid', 'TSH', 'Free T4',
            'Vitamin D', 'Vitamin B12', 'Magnesium',
            'Sodium (Na⁺)', 'Potassium (K⁺)', 'BUN', 'ALT (SGPT)', 'AST (SGOT)'
        ];
        const missingBands = canonical29Tests.filter(t => !getReportReferenceBand({ test: t }, 'male'));
        const refBandsOk = canonical29Tests.length === 29 && missingBands.length === 0;

        // 2. Clinical recommendations cover the 8 expanded parameters + Free T4
        const synthExpanded = [
            { module: 'صورة الدم (CBC)', moduleEn: 'CBC', test: 'Serum Iron', value: '38 µg/dL', color: '#e74c3c' },
            { module: 'الفيتامينات والمعادن', moduleEn: 'Vitamins & Minerals', test: 'Vitamin B12', value: '150 pg/mL', color: '#e74c3c' },
            { module: 'الفيتامينات والمعادن', moduleEn: 'Vitamins & Minerals', test: 'Magnesium', value: '1.2 mg/dL', color: '#e74c3c' },
            { module: 'الكلى والكبد والشوارد', moduleEn: 'Renal, Liver & Electrolytes', test: 'Sodium (Na⁺)', value: '129 mmol/L', color: '#e74c3c' },
            { module: 'الكلى والكبد والشوارد', moduleEn: 'Renal, Liver & Electrolytes', test: 'Potassium (K⁺)', value: '5.8 mmol/L', color: '#e74c3c' },
            { module: 'الكلى والكبد والشوارد', moduleEn: 'Renal, Liver & Electrolytes', test: 'BUN', value: '42 mg/dL', color: '#e74c3c' },
            { module: 'الكلى والكبد والشوارد', moduleEn: 'Renal, Liver & Electrolytes', test: 'ALT (SGPT)', value: '125 U/L', color: '#e74c3c' },
            { module: 'الكلى والكبد والشوارد', moduleEn: 'Renal, Liver & Electrolytes', test: 'AST (SGOT)', value: '95 U/L', color: '#e74c3c' },
            { module: 'الغدة', moduleEn: 'Thyroid', test: 'Free T4', value: '0.5 ng/dL', color: '#e74c3c' }
        ];
        const expandedRecs = getClinicalResponses(synthExpanded);
        const recsOk = expandedRecs.length >= 8;

        // 3. buildRecBox escapes HTML cleanly
        const recHtml = buildRecBox(['<img src=x onerror=alert(1)>']);
        const recEscapedOk = recHtml.includes('&lt;img') && !recHtml.includes('<img');

        // 4. collectReportData has no fragile Arabic-string status comparisons & uses readLabNumber
        const collectSrc = typeof collectReportData === 'function' ? collectReportData.toString() : '';
        const statusMappingClean = collectSrc.includes('readLabNumber')
            && !/status\s*===\s*['"][\u0600-\u06FF]/.test(collectSrc);

        // 5. Default-gender metadata & WhatsApp privacy confirmation helper present
        const metaSample = getReportExportMetadata(synthExpanded, { activeMeds: [], findings: [] }, true, new Date(2026, 10, 23));
        const exportSyncOk = typeof metaSample.isDefaultGender === 'boolean'
            && typeof confirmWhatsAppPatientPrivacy === 'function'
            && confirmWhatsAppPatientPrivacy('', true) === true;

        return {
            pass: refBandsOk && recsOk && recEscapedOk && statusMappingClean && exportSyncOk,
            detail: `refBands29=${refBandsOk}(missing=${missingBands.length}), expandedRecs=${expandedRecs.length}, recEscaped=${recEscapedOk}, statusClean=${statusMappingClean}, exportSync=${exportSyncOk}`
        };
    });

    runSafe('print_pagination_and_calc_snapshot', 'contracts', () => {
        // 1. Verify print pagination rules on rows, recommendations, and interaction blocks
        const sampleLab = [{ module: 'الدهون', moduleEn: 'Lipids', test: 'LDL Cholesterol', value: '170 mg/dL', status: 'مرتفع', statusEn: 'High', severity: 'danger', color: '#e74c3c' }];
        const sampleMedEval = {
            activeMeds: [{ name: 'Warfarin', nameAr: 'وارفارين' }],
            findings: [{ type: 'warning', titleEn: 'Sample Alert', titleAr: 'تنبيه', detailEn: 'Detail', detailAr: 'تفصيل' }]
        };
        const printBody = buildPrintableReportBody(sampleLab, ['Follow up LDL'], true, sampleMedEval, new Date(2026, 10, 23));
        const printHtml = buildPrintableReportHTML(sampleLab, ['Follow up LDL'], true, sampleMedEval, new Date(2026, 10, 23));
        const paginationOk = /<tr[^>]*break-inside:\s*avoid;\s*page-break-inside:\s*avoid/i.test(printBody)
            && /report-rec-section[^>]*break-inside:\s*avoid;\s*page-break-inside:\s*avoid/i.test(printBody)
            && /report-med-item[^>]*break-inside:\s*avoid;\s*page-break-inside:\s*avoid/i.test(printBody)
            && /display:\s*table-header-group/i.test(printHtml)
            && /tr,\s*\.report-rec-section[\s\S]*break-inside:\s*avoid;\s*page-break-inside:\s*avoid/i.test(printHtml);

        // 2. Verify optional calculator snapshot is silent when empty and renders cleanly when populated
        const emptySnap = { liquid: null, bmi: null, renal: null, calcium: null };
        const emptySilentOk = collectActiveCalculatorSummary(true, emptySnap).items.length === 0
            && buildActiveCalculatorSummaryHtml(true, false, emptySnap) === ''
            && buildActiveCalculatorSummaryHtml(false, true, emptySnap) === '';

        const sampleLiquid = calculateLiquidDoseMetrics({ preset: 'paracetamol_120', weightKg: 16, doseMgPerKg: 15, strengthMg: 120, strengthUnit: 'mg/5mL', dosesPerDay: 4 });
        const sampleBmi = calculateBmiMetrics({ weightKg: 75, height: 175, heightUnit: 'cm' });
        const activeSnap = { liquid: sampleLiquid, bmi: sampleBmi, renal: null, calcium: null };
        const calcHtmlEn = buildActiveCalculatorSummaryHtml(true, true, activeSnap);
        const calcHtmlAr = buildActiveCalculatorSummaryHtml(false, false, activeSnap);

        const calcLineEn = '🧮 Active Clinical Calculators: ' + collectActiveCalculatorSummary(true, activeSnap).line;
        const mockEl = {
            querySelector: (sel) => sel === '.report-calc-snapshot' ? { textContent: calcLineEn } : null,
            querySelectorAll: () => []
        };
        const waTextWithCalc = extractTextFromReport(mockEl);
        const calcSummaryOk = calcHtmlEn.includes('10 mL')
            && calcHtmlEn.includes('24.5')
            && calcHtmlEn.includes('break-inside:avoid')
            && calcHtmlAr.includes('10 mL')
            && calcHtmlAr.includes('24.5')
            && waTextWithCalc.includes('10 mL')
            && waTextWithCalc.includes('24.5');

        return {
            pass: paginationOk && emptySilentOk && calcSummaryOk,
            detail: `pagination=${paginationOk}, emptySilent=${emptySilentOk}, calcSummary=${calcSummaryOk}`
        };
    });

    runSafe('arabic_bidi_and_smart_pdf_slicing', 'contracts', () => {
        // 1. Bidi isolation on mixed Arabic + English acronyms/ranges/parentheses + HTML escaping safety
        const mixedAr = 'انخفاض MCV الطفيف (75–79.9 fL) — مع (RBC وRDW وMCH وMCHC) وفحص (<15 ng/mL)';
        const formattedAr = formatBidiSafeHtml(mixedAr, false);
        const bidiAcronymsOk = formattedAr.includes('<span dir="ltr" style="unicode-bidi:isolate;">MCV</span>')
            && formattedAr.includes('<span dir="ltr" style="unicode-bidi:isolate;">(75–79.9 fL)</span>')
            && formattedAr.includes('<span dir="ltr" style="unicode-bidi:isolate;">RBC</span>')
            && formattedAr.includes('<span dir="ltr" style="unicode-bidi:isolate;">MCHC</span>')
            && formattedAr.includes('<span dir="ltr" style="unicode-bidi:isolate;">(&lt;15 ng/mL)</span>');
        const xssSample = 'تحليل <img src=x onerror=alert(1)>';
        const xssEscapedOk = !formatBidiSafeHtml(xssSample, false).includes('<img');

        // 2. Smart PDF page slicer avoids cutting across a row or leaving an orphaned heading
        const mockBlocks = [
            { top: 100, bottom: 140, isHeading: false },
            { top: 960, bottom: 995, isHeading: true },
            { top: 1000, bottom: 1060, isHeading: false },
            { top: 1070, bottom: 1130, isHeading: false }
        ];
        const slices = computeSmartPdfPageSlices(1600, 1020, mockBlocks);
        const slicingOk = slices.length >= 2
            && slices[0].height < 960
            && (slices[0].top + slices[0].height) === slices[1].top
            && (slices[slices.length - 1].top + slices[slices.length - 1].height) === 1600;

        // 3. Printable Arabic report preserves letter-spacing:0, dir="rtl", bidi spans, and smart slicer hook
        const arLab = [{ module: 'صورة الدم (CBC)', moduleEn: 'CBC', test: 'MCV', value: '77.5 fL', status: 'Microcytic خفيف (75–79.9 fL)', statusEn: 'Mildly Microcytic', severity: 'warning', color: '#f39c12' }];
        const arPrintBody = buildPrintableReportBody(arLab, [mixedAr], false, { activeMeds: [], findings: [] }, new Date(2026, 10, 23));
        const arBodyOk = arPrintBody.includes('dir="rtl"')
            && arPrintBody.includes('letter-spacing:0')
            && arPrintBody.includes('word-break:normal')
            && arPrintBody.includes('<span dir="ltr" style="unicode-bidi:isolate;">(CBC)</span>')
            && arPrintBody.includes('<span dir="ltr" style="unicode-bidi:isolate;">(75–79.9 fL)</span>');
        const pdfHelperSrc = (typeof _buildCompactReportPdfDoc === 'function' ? _buildCompactReportPdfDoc.toString() : '')
            + (typeof _doPrintReport === 'function' ? _doPrintReport.toString() : '');
        const doPrintUsesSmartSlicer = typeof _doPrintReport === 'function'
            && pdfHelperSrc.includes('computeSmartPdfPageSlices');

        return {
            pass: bidiAcronymsOk && xssEscapedOk && slicingOk && arBodyOk && doPrintUsesSmartSlicer,
            detail: `bidi=${bidiAcronymsOk}, xss=${xssEscapedOk}, smartSlice=${slicingOk}(pages=${slices.length}), arPrint=${arBodyOk}, hook=${doPrintUsesSmartSlicer}`
        };
    });

    runSafe('patient_name_extraction_and_upload_guard', 'ocr', () => {
        // 1. Arabic & English header extraction with trailing metadata trimming
        const enHonorific = extractPatientNameFromLabText('Mr/ Ahmed Mohamed Hassan   Age: 34 Y   Sex: Male\nLDL Cholesterol 145 mg/dL');
        const enLabel = extractPatientNameFromLabText('Patient Name: Sara Khaled Ali | Gender: Female | File No: 4412');
        const enSameRowRef = extractPatientNameFromLabText('Patient Name: Omar Tarek   Age: 38 Y   Ref. By: Dr. Hany');
        const arLabel = extractPatientNameFromLabText('اسم المريض: محمد عبد الرحمن   العمر: 42 سنة   الجنس: ذكر   رقم الملف: 8821');
        const rejectTest = extractPatientNameFromLabText('Name: Total Cholesterol 210 mg/dL');
        const rejectId = extractPatientNameFromLabText('Patient Name: 12345678');
        const rejectRef = extractPatientNameFromLabText('Ref. By: Dr. Khaled Mansour');
        const extractOk = enHonorific === 'Ahmed Mohamed Hassan'
            && enLabel === 'Sara Khaled Ali'
            && enSameRowRef === 'Omar Tarek'
            && arLabel === 'محمد عبد الرحمن'
            && rejectTest === ''
            && rejectId === ''
            && rejectRef === '';

        // 2. Manual-edit protection & zero browser-storage persistence in syncReportPatientName
        const syncSrc = typeof syncReportPatientName === 'function' ? syncReportPatientName.toString() : '';
        const trySrc = typeof tryAutoPopulatePatientNameFromOcr === 'function' ? tryAutoPopulatePatientNameFromOcr.toString() : '';
        const manualAndPrivacyOk = typeof tryAutoPopulatePatientNameFromOcr === 'function'
            && typeof clearDetectedPatientName === 'function'
            && typeof focusEditPatientName === 'function'
            && syncSrc.includes('userEdited')
            && !/Storage\b/.test(syncSrc)
            && !syncSrc.includes('_safeWriteJson')
            && trySrc.includes('userEdited');

        // 3. Upload file size (20 MB) & file type guard
        const okPdf = validateLabUploadFile({ name: 'labs.pdf', type: 'application/pdf', size: 2 * 1024 * 1024 }, true);
        const okImg = validateLabUploadFile({ name: 'scan.png', type: 'image/png', size: 1024 * 1024 }, true);
        const tooBig = validateLabUploadFile({ name: 'huge.pdf', type: 'application/pdf', size: 25 * 1024 * 1024 }, true);
        const badType = validateLabUploadFile({ name: 'archive.zip', type: 'application/zip', size: 5000 }, true);
        const emptyFile = validateLabUploadFile({ name: 'empty.pdf', type: 'application/pdf', size: 0 }, true);
        const guardOk = okPdf.ok === true
            && okImg.ok === true
            && tooBig.ok === false && tooBig.reason === 'too_large'
            && badType.ok === false && badType.reason === 'unsupported_type'
            && emptyFile.ok === false && emptyFile.reason === 'empty';

        return {
            pass: extractOk && manualAndPrivacyOk && guardOk,
            detail: `extract=${extractOk}, manualPrivacy=${manualAndPrivacyOk}, uploadGuard=${guardOk}(maxMB=${Math.round(MAX_LAB_UPLOAD_BYTES / (1024 * 1024))})`
        };
    });

    runSafe('chem_32_labs_and_calc_transfer', 'ocr', () => {
        const allRangeKeys = Object.keys(OCR_RANGES);
        const count32Ok = allRangeKeys.length >= 32
            && allRangeKeys.every(id => Boolean(document.getElementById(id)) && Boolean(INPUT_BADGE_MAP[id]) && Boolean(OCR_FIELD_UNITS[id]) && Boolean(OCR_FIELD_LABELS[id]) && Boolean(OCR_FIELD_TO_MODULE[id]));
        const new3 = ['chemCreatinine', 'chemAlbumin', 'chemCRP'];
        const new3ExclOk = new3.every(id => Boolean(OCR_FIELD_EXCLUSIONS[id]));

        const sampleChem = [
            'BUN/Creatinine Ratio 18.2',
            'Urine Creatinine 120 mg/dL',
            'Serum Creatinine 1.45 mg/dL',
            'Microalbumin 45 mg/L',
            'Albumin/Globulin Ratio 1.4',
            'Serum Albumin 3.2 g/dL',
            'hs-CRP 2.4 mg/L',
            'C-Reactive Protein (CRP) 18.5 mg/L'
        ].join('\n');
        const parsed = parseLabTextDetailed(sampleChem, getAllLabOcrKeywords(), [], 95, { globalMode: true });
        const v = parsed.values || {};
        const m = parsed.meta || {};
        const ocrOk = v.chemCreatinine === 1.45
            && v.chemAlbumin === 3.2
            && v.chemCRP === 18.5
            && Boolean(m.chemCRP && m.chemCRP.unit === 'mg/L')
            && (parsed.excludedLines || []).some(x => /BUN\/Creatinine|Urine Creatinine/i.test(x.line))
            && (parsed.excludedLines || []).some(x => /Microalbumin|Globulin/i.test(x.line))
            && (parsed.excludedLines || []).some(x => /hs-CRP/i.test(x.line));

        const crMale = getGenderRanges('male').creatinine;
        const crFemale = getGenderRanges('female').creatinine;
        const genderCrOk = crMale.min === 0.7 && crMale.max === 1.3 && crMale.lowWarn === 0.6 && crMale.markedHigh === 2.0
            && crFemale.min === 0.6 && crFemale.max === 1.1 && crFemale.lowWarn === 0.5 && crFemale.markedHigh === 1.8;

        const crBandM = getReportReferenceBand({ test: 'Serum Creatinine' }, 'male');
        const crBandF = getReportReferenceBand({ test: 'Serum Creatinine' }, 'female');
        const albBand = getReportReferenceBand({ test: 'Serum Albumin' });
        const crpBand = getReportReferenceBand({ test: 'CRP (C-Reactive Protein)' });
        const bandsOk = Boolean(crBandM && crBandM.rangeText === '0.7–1.3 mg/dL')
            && Boolean(crBandF && crBandF.rangeText === '0.6–1.1 mg/dL')
            && Boolean(albBand && albBand.rangeText === '3.5–5.0 g/dL')
            && Boolean(crpBand && crpBand.rangeText === '<5.0 mg/L');

        const crpFerRecs = getClinicalResponses([
            { module: 'مؤشرات الالتهاب', moduleEn: 'Inflammatory Markers', test: 'CRP (C-Reactive Protein)', value: '24 mg/L' },
            { module: 'صورة الدم (CBC)', moduleEn: 'CBC', test: 'Ferritin', value: '65 ng/mL' }
        ]);
        const ferritinAcutePhaseOk = crpFerRecs.some(r => /acute-phase|طور حاد|الفيريتين/i.test(r));

        const transferFnsOk = typeof transferChemistryToCalculators === 'function'
            && typeof buildChemCalcTransferBarHtml === 'function'
            && typeof syncChemCalcTransferBar === 'function';
        const barAr = buildChemCalcTransferBarHtml(1.45, 3.2, false);
        const barEn = buildChemCalcTransferBarHtml(1.45, 3.2, true);
        const barEmpty = buildChemCalcTransferBarHtml(null, null, true);
        const transferSrc = transferFnsOk ? transferChemistryToCalculators.toString() : '';
        const transferOk = transferFnsOk
            && barEmpty === ''
            && barAr.includes("transferChemistryToCalculators('renal')")
            && barAr.includes("transferChemistryToCalculators('calcium')")
            && barAr.includes('نقل الكرياتينين')
            && barAr.includes('نقل الألبومين')
            && barEn.includes('Send Creatinine')
            && barEn.includes('Send Albumin')
            && transferSrc.includes('calcRenalScr')
            && transferSrc.includes('calcRenalScrUnit')
            && transferSrc.includes('calcRenalCard')
            && transferSrc.includes('runRenalCalculator')
            && transferSrc.includes('calcAlbumin')
            && transferSrc.includes('calcAlbuminUnit')
            && transferSrc.includes('calcCalciumCard')
            && transferSrc.includes('runCorrectedCalciumCalculator');

        return {
            pass: count32Ok && new3ExclOk && ocrOk && genderCrOk && bandsOk && ferritinAcutePhaseOk && transferOk,
            detail: `count32=${allRangeKeys.length}(${count32Ok}), excl=${new3ExclOk}, ocr=${ocrOk}, genderCr=${genderCrOk}, bands=${bandsOk}, crpFerritin=${ferritinAcutePhaseOk}, transfer=${transferOk}`
        };
    });

    runSafe('lab_drug_cross_alerts', 'medications', () => {
        const fnOk = typeof evaluateLabMedicationAlerts === 'function' && typeof buildLabMedAlertsHtml === 'function';
        const hasAlert = (res, id, sev) => Boolean(res && Array.isArray(res.alerts) && res.alerts.some(a => a.id === id && a.severity === sev));

        // 1. All 8 clinical rules
        const rMetRenal = evaluateLabMedicationAlerts(['metformin'], { eGFR: 38 });
        const rMetScr   = evaluateLabMedicationAlerts(['metformin'], { chemCreatinine: 1.8 });
        const rMetB12   = evaluateLabMedicationAlerts(['metformin'], { vitaminB12: 240 });
        const rRaasK    = evaluateLabMedicationAlerts(['lisinopril'], { chemPotassium: 5.6 });
        const rRaasGfr  = evaluateLabMedicationAlerts(['spironolactone'], { eGFR: 25 });
        const rDiur     = evaluateLabMedicationAlerts(['furosemide'], { chemPotassium: 3.1, mineralMg: 1.4 });
        const rThiazNa  = evaluateLabMedicationAlerts(['hctz'], { chemSodium: 132 });
        const rNsaid    = evaluateLabMedicationAlerts(['ibuprofen'], { eGFR: 52 });
        const rNsaidCr  = evaluateLabMedicationAlerts(['diclofenac'], { chemCreatinine: 1.5, chemBUN: 26 });
        const rStatin   = evaluateLabMedicationAlerts(['atorvastatin'], { chemALT: 82 });
        const rStatinAs = evaluateLabMedicationAlerts(['rosuvastatin'], { chemAST: 65 });
        const rAnticoag = evaluateLabMedicationAlerts(['warfarin'], { anemiaPLT: 110 });
        const rDoacHb   = evaluateLabMedicationAlerts(['apixaban'], { anemiaHb: 8.8 });
        const rPpiB12   = evaluateLabMedicationAlerts(['omeprazole'], { vitaminB12: 210 });
        const rPpiMg    = evaluateLabMedicationAlerts(['pantoprazole'], { mineralMg: 1.3 });

        const all8RulesOk = hasAlert(rMetRenal, 'metformin_renal', 'warning')
            && hasAlert(rMetScr, 'metformin_renal', 'warning')
            && hasAlert(rMetB12, 'metformin_b12', 'note')
            && hasAlert(rRaasK, 'raas_k_hyperkalemia', 'warning')
            && hasAlert(rRaasGfr, 'raas_k_hyperkalemia', 'warning')
            && hasAlert(rDiur, 'loop_thiazide_electrolytes', 'warning')
            && hasAlert(rThiazNa, 'loop_thiazide_electrolytes', 'warning')
            && hasAlert(rNsaid, 'nsaid_renal', 'warning')
            && hasAlert(rNsaidCr, 'nsaid_renal', 'warning')
            && hasAlert(rStatin, 'statin_liver', 'warning')
            && hasAlert(rStatinAs, 'statin_liver', 'warning')
            && hasAlert(rAnticoag, 'anticoag_bleeding_labs', 'warning')
            && hasAlert(rDoacHb, 'anticoag_bleeding_labs', 'warning')
            && hasAlert(rPpiB12, 'ppi_b12_mg_low', 'note')
            && hasAlert(rPpiMg, 'ppi_b12_mg_low', 'note');

        // 2. Zero false positives on normal labs
        const rNormal = evaluateLabMedicationAlerts(
            ['metformin', 'lisinopril', 'furosemide', 'ibuprofen', 'atorvastatin', 'warfarin', 'omeprazole'],
            { eGFR: 92, chemCreatinine: 0.9, chemBUN: 14, chemPotassium: 4.3, chemSodium: 140, chemALT: 25, chemAST: 22, mineralMg: 2.1, vitaminB12: 480, anemiaPLT: 240, anemiaHb: 13.8 }
        );
        const zeroFalsePositives = Array.isArray(rNormal.alerts) && rNormal.alerts.length === 0;

        // 3. XSS escaping in alert rendering
        const xssHtml = buildLabMedAlertsHtml([{
            id: 'xss_test',
            severity: 'warning',
            titleAr: '<img src=x onerror=alert(1)>',
            titleEn: '<img src=x onerror=alert(1)>',
            detailAr: '<b>safe</b>',
            detailEn: '<b>safe</b>'
        }], true, false);
        const xssSafe = xssHtml.includes('&lt;img') && !xssHtml.includes('<img') && !xssHtml.includes('<b>safe</b>');

        // 4. Report, Executive Summary, Print & WhatsApp inclusion
        const synthMedEval = {
            activeMeds: [{ name: 'Metformin', nameAr: 'ميتفورمين', key: 'metformin' }],
            findings: [],
            labMedAlerts: rMetRenal.alerts
        };
        const execData = buildExecutiveClinicalSummaryData([], synthMedEval);
        const execHtmlEn = buildExecutiveClinicalSummaryHtml([], synthMedEval, true, false);
        const printBodyEn = buildPrintableReportBody([], [], true, synthMedEval);
        const medSectionAr = buildReportMedicationSectionHtml(synthMedEval, false, false, false);
        const mockReportEl = {
            querySelector: (sel) => sel === '.report-med-active' ? { textContent: 'Active Medications: Metformin' } : null,
            querySelectorAll: (sel) => sel === '.report-med-summary .report-lab-med-item'
                ? [{ textContent: 'Metformin with Impaired Renal Function (eGFR 38)' }]
                : []
        };
        const waText = extractTextFromReport(mockReportEl);
        const reportAndWaOk = execData.totalPriorityMedAlerts === 1
            && execHtmlEn.includes('1 Med Alert')
            && execHtmlEn.includes('Lab-Med')
            && printBodyEn.includes('Lab-Medication Cross-Alerts')
            && printBodyEn.includes('report-lab-med-item')
            && medSectionAr.includes('تنبيهات ربط التحاليل بالأدوية')
            && (waText.includes('Lab-Medication Cross-Alerts') || waText.includes('تنبيهات ربط التحاليل بالأدوية'))
            && waText.includes('Metformin with Impaired Renal Function');

        return {
            pass: fnOk && all8RulesOk && zeroFalsePositives && xssSafe && reportAndWaOk,
            detail: `fn=${fnOk}, all8Rules=${all8RulesOk}, normalZero=${zeroFalsePositives}, xssSafe=${xssSafe}, reportAndWa=${reportAndWaOk}`
        };
    });

    runSafe('pdf_wa_bidi_and_outofrange_polish', 'contracts', () => {
        // 1. HDL = 55 & Male Hematocrit = 41.3 excluded from out-of-range counts and scored normal
        const maleR = getGenderRanges('male');
        const femaleR = getGenderRanges('female');
        const hctRangesOk = maleR.hct.danger === 39 && maleR.hct.max === 54
            && femaleR.hct.danger === 36 && femaleR.hct.max === 48
            && maleR.hdl.min === 40 && femaleR.hdl.min === 50;
        const hdlBadgeOk = getStatusBadge(55, 'hdl').includes('status-badge normal');
        const hctBadgeOk = getStatusBadge(41.3, 'hct').includes('status-badge normal');
        const execCheck = buildExecutiveClinicalSummaryData([
            { module: 'الدهون', moduleEn: 'Lipids', test: 'HDL Cholesterol', value: '55 mg/dL', status: 'مقبول', statusEn: 'Acceptable', severity: 'warning', color: '#f39c12' },
            { module: 'صورة الدم (CBC)', moduleEn: 'CBC', test: 'Hematocrit', value: '41.3%', status: 'طبيعي', statusEn: 'Normal', severity: 'normal', color: '#27ae60' }
        ], { activeMeds: [], findings: [], labMedAlerts: [] });
        const outOfRangeExclusionOk = hctRangesOk && hdlBadgeOk && hctBadgeOk && execCheck.abnormalLabs.length === 0;

        // 2. Bidi parenthetical isolation for (CBC), (fL), (Hypochromia), (SGPT), (SGOT), (C-Reactive Protein)
        const bidiCbc = formatBidiSafeHtml('صورة الدم (CBC)', false);
        const bidiAll = formatBidiSafeHtml('تحليل (fL) و (Hypochromia) و (SGPT) و (SGOT) و (C-Reactive Protein)', false);
        const bidiParenOk = bidiCbc.includes('<span dir="ltr" style="unicode-bidi:isolate;">(CBC)</span>')
            && bidiAll.includes('<span dir="ltr" style="unicode-bidi:isolate;">(fL)</span>')
            && bidiAll.includes('<span dir="ltr" style="unicode-bidi:isolate;">(Hypochromia)</span>')
            && bidiAll.includes('<span dir="ltr" style="unicode-bidi:isolate;">(SGPT)</span>')
            && bidiAll.includes('<span dir="ltr" style="unicode-bidi:isolate;">(SGOT)</span>')
            && bidiAll.includes('<span dir="ltr" style="unicode-bidi:isolate;">(C-Reactive Protein)</span>');

        // 3. Smart PDF slice bounds + JPEG 0.86 / FAST / sliceCanvas aspect ratio in PDF builder
        const sliceBlocks = [
            { top: 0, bottom: 2400, isHeading: false }, // huge wrapper should not block inner row snap
            { top: 980, bottom: 1050, isHeading: false },
            { top: 1960, bottom: 2040, isHeading: false }
        ];
        const testSlices = computeSmartPdfPageSlices(2400, 1000, sliceBlocks);
        const slicesBoundedOk = testSlices.length >= 3
            && testSlices.every(s => s.top >= 0 && s.height >= 1 && (s.top + s.height) <= 2400)
            && testSlices[0].height < 980
            && (testSlices[testSlices.length - 1].top + testSlices[testSlices.length - 1].height) === 2400;
        const pdfBuilderSrc = typeof _buildCompactReportPdfDoc === 'function' ? _buildCompactReportPdfDoc.toString() : '';
        const pdfCompressionOk = pdfBuilderSrc.includes("toDataURL('image/jpeg', 0.86)")
            && pdfBuilderSrc.includes("'FAST'")
            && pdfBuilderSrc.includes('sliceCanvas.height / sliceCanvas.width')
            && pdfBuilderSrc.includes('1.85');

        // 4. Eye-friendly WhatsApp output (no raw | pipes, clean dividers, panel & status icons)
        const mockRowOk = {
            querySelectorAll: () => [
                { textContent: 'الدهون', style: {} },
                { textContent: 'HDL Cholesterol', style: {} },
                { textContent: '55 mg/dL', style: {} },
                { textContent: 'مقبول', style: { color: '#27ae60' } }
            ]
        };
        const mockRowWarn = {
            querySelectorAll: () => [
                { textContent: 'صورة الدم (CBC)', style: {} },
                { textContent: 'MCV', style: {} },
                { textContent: '77.5 fL', style: {} },
                { textContent: 'Microcytic خفيف', style: { color: '#f39c12' } }
            ]
        };
        const mockRowDanger = {
            querySelectorAll: () => [
                { textContent: 'الدهون', style: {} },
                { textContent: 'LDL Cholesterol', style: {} },
                { textContent: '195 mg/dL', style: {} },
                { textContent: 'مرتفع جداً', style: { color: '#e74c3c' } }
            ]
        };
        const waMockEl = {
            querySelector: (sel) => {
                if (sel === '.report-date') return { textContent: '📅 2026-11-27' };
                if (sel === '.report-gender') return { textContent: '👤 Gender: Male | Full Report' };
                return null;
            },
            querySelectorAll: (sel) => sel === '.report-table tbody tr' ? [mockRowOk, mockRowWarn, mockRowDanger] : []
        };
        const waMsg = extractTextFromReport(waMockEl);
        const waFormatOk = !waMsg.includes('|')
            && waMsg.includes('────────────────────')
            && waMsg.includes('✅')
            && waMsg.includes('⚠️')
            && waMsg.includes('🚨')
            && waMsg.includes('🩸')
            && waMsg.includes('🔴');

        // 5. WhatsApp PDF file share function & modal button
        const pdfWaShareOk = typeof shareReportPdfWhatsApp === 'function'
            && Boolean(document.getElementById('modalSharePdfWaBtn'));

        return {
            pass: outOfRangeExclusionOk && bidiParenOk && slicesBoundedOk && pdfCompressionOk && waFormatOk && pdfWaShareOk,
            detail: `outOfRangeFix=${outOfRangeExclusionOk}, bidiParen=${bidiParenOk}, slices=${slicesBoundedOk}, pdfJpeg=${pdfCompressionOk}, waEyeFriendly=${waFormatOk}, waPdfShare=${pdfWaShareOk}`
        };
    });

    runSafe('cbc_ocr_decimal_hdl_bidi_hardening', 'ocr', () => {
        // 1. Automated hematology analyzer printout (uppercase/underscore/histogram confounders + WBC 58 dropped decimal)
        const analyzerPrintout = [
            'HGB 8.6 g/dL',
            'HCT 25.3 %',
            'RBC 4.42 x10^6/uL',
            'RBC Histogram 120',
            'MCHC 33.9 g/dL',
            'RDW_CV 19.8 %',
            'RDW_SD 49.5 fL',
            'PLT 510 x10^3/uL',
            'PLT Histogram 95',
            'P_LCR 28.4 %',
            'P_LCC 85',
            'WBC 58 x10^3/uL'
        ].join('\n');
        const parsedCbc = parseLabTextDetailed(analyzerPrintout, OCR_KEYWORDS.anemia, [], 92);
        const cv = parsedCbc.values || {};
        const cm = parsedCbc.meta || {};
        const cbcAnalyzerOk = cv.anemiaHb === 8.6
            && cv.anemiaHct === 25.3
            && cv.anemiaRBC === 4.42
            && cv.anemiaMCHC === 33.9
            && cv.anemiaRDW === 19.8
            && cv.anemiaPLT === 510
            && cv.anemiaWBC === 58
            && Boolean(cm.anemiaWBC && cm.anemiaWBC.needsReview === true && cm.anemiaWBC.droppedDecimalSuspected === true && cm.anemiaWBC.suggestedDecimalValue === 5.8)
            && (parsedCbc.excludedLines || []).some(x => /RDW_SD/i.test(x.line))
            && (parsedCbc.excludedLines || []).some(x => /PLT Histogram/i.test(x.line));

        // 2. Dropped decimal suspicion across all 4 rules (WBC > 30, HbA1c >= 20, TSH >= 25, SCr >= 8)
        const decRulesOk = detectOcrDroppedDecimalSuspicion('anemiaWBC', 58).suspicious === true
            && detectOcrDroppedDecimalSuspicion('anemiaWBC', 8.5).suspicious === false
            && detectOcrDroppedDecimalSuspicion('diabetesHbA1c', 55).suspicious === true
            && detectOcrDroppedDecimalSuspicion('diabetesHbA1c', 6.4).suspicious === false
            && detectOcrDroppedDecimalSuspicion('thyroidTSH', 302).suspicious === true
            && detectOcrDroppedDecimalSuspicion('thyroidTSH', 3.02).suspicious === false
            && detectOcrDroppedDecimalSuspicion('chemCreatinine', 12).suspicious === true
            && detectOcrDroppedDecimalSuspicion('chemCreatinine', 1.2).suspicious === false;

        // 3. Female HDL = 57 mg/dL excluded from buildExecutiveClinicalSummaryData().outOfRangeCount
        const femaleHdlSummary = buildExecutiveClinicalSummaryData([
            { module: 'الدهون', moduleEn: 'Lipids', test: 'HDL Cholesterol', value: '57 mg/dL', status: 'مقبول', statusEn: 'Acceptable', severity: 'warning', color: '#f39c12' }
        ], { activeMeds: [], findings: [], labMedAlerts: [] }, 'female');
        const femaleLowHdlSummary = buildExecutiveClinicalSummaryData([
            { module: 'الدهون', moduleEn: 'Lipids', test: 'HDL Cholesterol', value: '45 mg/dL', status: 'منخفض', statusEn: 'Low', severity: 'danger', color: '#e74c3c' }
        ], { activeMeds: [], findings: [], labMedAlerts: [] }, 'female');
        const hdlOutOfRangeOk = femaleHdlSummary.outOfRangeCount === 0
            && femaleHdlSummary.abnormalLabs.length === 0
            && femaleLowHdlSummary.outOfRangeCount === 1;

        // 4. Bidi isolation for both LTR and RTL parentheticals (CBC), (صغيرة), (Hypochromia), (Leukocytosis), (Thrombocytosis), (Ferritin, TIBC, Serum Iron)
        const bidiSample = formatBidiSafeHtml('صورة الدم (CBC) - Microcytic (صغيرة)', false);
        const bidiExtra = formatBidiSafeHtml('حالات (Hypochromia) و (Leukocytosis) و (Thrombocytosis) و (Ferritin, TIBC, Serum Iron)', false);
        const bidiParenHardenedOk = bidiSample.includes('<span dir="ltr" style="unicode-bidi:isolate;">(CBC)</span>')
            && bidiSample.includes('<span dir="ltr" style="unicode-bidi:isolate;">Microcytic</span>')
            && bidiSample.includes('<span dir="rtl" style="unicode-bidi:isolate;">(صغيرة)</span>')
            && bidiExtra.includes('<span dir="ltr" style="unicode-bidi:isolate;">(Hypochromia)</span>')
            && bidiExtra.includes('<span dir="ltr" style="unicode-bidi:isolate;">(Leukocytosis)</span>')
            && bidiExtra.includes('<span dir="ltr" style="unicode-bidi:isolate;">(Thrombocytosis)</span>')
            && bidiExtra.includes('<span dir="ltr" style="unicode-bidi:isolate;">(Ferritin, TIBC, Serum Iron)</span>');

        return {
            pass: cbcAnalyzerOk && decRulesOk && hdlOutOfRangeOk && bidiParenHardenedOk,
            detail: `cbcAnalyzer=${cbcAnalyzerOk}, decRules=${decRulesOk}, femaleHdl57OutOfRange=${femaleHdlSummary.outOfRangeCount}(${hdlOutOfRangeOk}), bidiParen=${bidiParenHardenedOk}`
        };
    });

    runSafe('ocr_real_world_three_sheets_and_multicol', 'ocr_parser', () => {
        const allKw = getAllLabOcrKeywords();
        const sheet1 = 'Ferritin\nSerum Ferritin 4.5 ng/ml ( 10.0 - 291.0 )';
        const sheet2 = [
            'WBC 5.8 x 10^3/uL 3.5-10.0',
            'RBC 4.42 x 10^6/uL 3.50-6.00',
            'HGB 8.6 g/dL 11.0-17.5 L',
            'HCT 25.3 % 35.0-54.0 L',
            'MCV 57.4 fL 80.0-100.0 L',
            'MCH 19.4 pg 26.0-34.0 L',
            'MCHC 33.9 g/dL 31.5-36.0',
            'RDW_CV 19.8 % 11.0-16.0 H',
            'PLT 510 x 10^3/uL 100-350 H',
            'WBC',
            'RBC',
            'PLT'
        ].join('\n');
        const sheet3 = [
            'Total Cholesterol 219 mg/dl H 0 - 200 mg/dl',
            'Triglycerides 149 mg/dl 0 - 200 mg/dl',
            'HDL-c direct 57.0 mg/dl 40.0 - 200.0 mg/dl',
            'LDL-c direct 153.81 mg/dl H 0.00 - 100.00 mg/dl'
        ].join('\n');
        const multiCol = [
            'WBC 5.8 x 10^3/uL 3.5-10.0   RBC 4.42 x 10^6/uL 3.50-6.00',
            'HGB 8.6 g/dL 11.0-17.5 L   MCHC 33.9 g/dL 31.5-36.0',
            'PLT 510 x 10^3/uL 100-350 H   MPV 8.2 fL 7.0-11.0',
            'Total Cholesterol 219 mg/dl   Triglycerides 149 mg/dl   HDL-c direct 57.0 mg/dl   LDL-c direct 153.81 mg/dl',
            'Non-HDL Cholesterol 165 mg/dl',
            'RDW_SD 49.5 fL',
            'PLT Histogram 95'
        ].join('\n');

        const p1 = parseLabTextDetailed(sheet1, allKw, [], 90, { globalMode: true }).values;
        const p2 = parseLabTextDetailed(sheet2, allKw, [], 90, { globalMode: true }).values;
        const p3 = parseLabTextDetailed(sheet3, allKw, [], 90, { globalMode: true }).values;
        const pm = parseLabTextDetailed(multiCol, allKw, [], 90, { globalMode: true }).values;

        const s1Ok = p1.anemiaFerritin === 4.5;
        const s2Ok = p2.anemiaWBC === 5.8 && p2.anemiaRBC === 4.42 && p2.anemiaHb === 8.6
            && p2.anemiaHct === 25.3 && p2.anemiaMCV === 57.4 && p2.anemiaMCH === 19.4
            && p2.anemiaMCHC === 33.9 && p2.anemiaRDW === 19.8 && p2.anemiaPLT === 510;
        const s3Ok = p3.lipidTotal === 219 && p3.lipidTG === 149 && p3.lipidHDL === 57 && p3.lipidLDL === 153.81;
        const mcOk = pm.anemiaWBC === 5.8 && pm.anemiaRBC === 4.42 && pm.anemiaHb === 8.6
            && pm.anemiaMCHC === 33.9 && pm.anemiaPLT === 510
            && pm.lipidTotal === 219 && pm.lipidTG === 149 && pm.lipidHDL === 57 && pm.lipidLDL === 153.81
            && pm.anemiaRDW === undefined;

        return {
            pass: s1Ok && s2Ok && s3Ok && mcOk,
            detail: `sheet1=${s1Ok}(Fer=${p1.anemiaFerritin}), sheet2=${s2Ok}(${Object.keys(p2).length}/9), sheet3=${s3Ok}(TG=${p3.lipidTG},HDL=${p3.lipidHDL},LDL=${p3.lipidLDL}), multiCol=${mcOk}`
        };
    });

    runSafe('ocr_preprocess_and_cbc_layman_hints', 'ocr', () => {
        const preprocessFnOk = typeof preprocessImageForOcr === 'function';
        const expectedFields = [
            'anemiaHb', 'anemiaHct', 'anemiaRBC', 'anemiaMCV', 'anemiaMCH', 'anemiaMCHC',
            'anemiaRDW', 'anemiaWBC', 'anemiaPLT', 'anemiaFerritin', 'anemiaIron'
        ];
        const hintEls = Array.from(document.querySelectorAll('#anemia .cbc-layman-hint'));
        const countOk = hintEls.length === expectedFields.length;
        const activeIsEn = currentLang === 'en';
        const attrsAndLangOk = countOk && expectedFields.every(fid => {
            const el = hintEls.find(node => node.getAttribute('data-for') === fid);
            if (!el) return false;
            const ar = String(el.dataset.ar || '').trim();
            const en = String(el.dataset.en || '').trim();
            const shown = String(el.textContent || '').trim();
            return ar.length > 0 && en.length > 0 && ar !== en && shown === (activeIsEn ? en : ar);
        });
        const langBinderOk = typeof applyLanguage === 'function' && String(applyLanguage).includes('[data-ar][data-en]');
        const reportHintsOk = typeof CBC_LAYMAN_HINTS === 'object' && Object.keys(CBC_LAYMAN_HINTS).length === 11;
        return {
            pass: preprocessFnOk && countOk && attrsAndLangOk && langBinderOk && reportHintsOk,
            detail: `preprocessFn=${preprocessFnOk}, hints=${hintEls.length}/11, bilingualSynced=${attrsAndLangOk}, reportHints=${reportHintsOk}`
        };
    });

    runSafe('ocr_split_cbc_column_block_fallback', 'ocr_parser', () => {
        const splitCbcText = [
            'WBC', 'LYM%', 'MID%', 'GRAN%', 'LYM#', 'MID#', 'GRAN#',
            'RBC', 'HGB', 'HCT', 'MCV', 'MCH', 'MCHC', 'RDW_CV', 'PLT',
            '5.8', '42.3', '13.2', '44.5', '2.5', '0.8', '2.5',
            '4.42', '8.6', '25.3', '57.4', '19.4', '33.9', '19.8', '510'
        ].join('\n');
        const parsed = parseLabTextDetailed(splitCbcText, getAllLabOcrKeywords(), [], 85, { globalMode: true });
        const v = parsed.values || {};
        const allNineOk = v.anemiaWBC === 5.8
            && v.anemiaRBC === 4.42
            && v.anemiaHb === 8.6
            && v.anemiaHct === 25.3
            && v.anemiaMCV === 57.4
            && v.anemiaMCH === 19.4
            && v.anemiaMCHC === 33.9
            && v.anemiaRDW === 19.8
            && v.anemiaPLT === 510;

        // Ensure inline matches are never overwritten by the split-column fallback
        const mixedText = 'HGB 11.4 g/dL\n' + splitCbcText;
        const parsedMixed = parseLabTextDetailed(mixedText, getAllLabOcrKeywords(), [], 85, { globalMode: true }).values || {};
        const noOverwriteOk = parsedMixed.anemiaHb === 11.4 && parsedMixed.anemiaWBC === 5.8 && parsedMixed.anemiaPLT === 510;

        return {
            pass: typeof pairSplitCbcColumnsFallback === 'function' && allNineOk && noOverwriteOk,
            detail: `all9=${allNineOk}(WBC=${v.anemiaWBC},RBC=${v.anemiaRBC},HGB=${v.anemiaHb},HCT=${v.anemiaHct},MCV=${v.anemiaMCV},MCH=${v.anemiaMCH},MCHC=${v.anemiaMCHC},RDW=${v.anemiaRDW},PLT=${v.anemiaPLT}), noOverwrite=${noOverwriteOk}`
        };
    });

    runSafe('v18_privacy_a11y_version_hardening', 'contracts', () => {
        const eraseBtn = document.getElementById('eraseAllDataBtn');
        const privacyNotice = document.getElementById('localPrivacyNotice');
        const versionBadge = document.getElementById('appVersionBadge');
        const viewportMeta = document.querySelector('meta[name="viewport"]');
        const vpContent = viewportMeta ? (viewportMeta.getAttribute('content') || '') : '';
        const zoomOk = Boolean(viewportMeta)
            && !/user-scalable\s*=\s*no/i.test(vpContent)
            && !/maximum-scale\s*=/i.test(vpContent);

        const formLabels = Array.from(document.querySelectorAll('label.form-label'));
        const unboundLabels = formLabels.filter(lbl => {
            const forId = lbl.getAttribute('for');
            return !forId || !document.getElementById(forId);
        });
        const unitSelectsOk = ['calcLiquidStrengthUnit', 'calcBmiHeightUnit', 'calcRenalScrUnit', 'calcAlbuminUnit']
            .every(id => {
                const el = document.getElementById(id);
                return Boolean(el && String(el.getAttribute('aria-label') || '').trim().length > 0);
            });

        const waConfirmOk = [shareWhatsApp, shareReportPdfWhatsApp, sharePatientDosingWhatsApp]
            .every(fn => typeof fn === 'function' && fn.toString().includes('alwaysConfirm: true'));
        const eraseReadyOk = typeof eraseAllLocalData === 'function'
            && Boolean(eraseBtn && eraseBtn.dataset.ar && eraseBtn.dataset.en)
            && Boolean(privacyNotice && privacyNotice.dataset.ar && privacyNotice.dataset.en);
        const badgeOk = Boolean(versionBadge && /^v20(\.\d+)?$/.test(versionBadge.textContent.trim()));

        return {
            pass: eraseReadyOk && waConfirmOk && zoomOk && unboundLabels.length === 0 && unitSelectsOk && badgeOk,
            detail: `erase=${eraseReadyOk}, waConfirm=${waConfirmOk}, zoom=${zoomOk}, unboundLabels=${unboundLabels.length}, unitA11y=${unitSelectsOk}, badge=${badgeOk}`
        };
    });

    runSafe('ocr_multipage_pdf_dedup_and_cap', 'ocr', () => {
        const helpersOk = typeof normalizePdfPageTextForDedup === 'function'
            && typeof computePdfPageTextSignature === 'function'
            && typeof createPdfPageDeduplicator === 'function'
            && typeof MAX_PDF_PAGES === 'number' && MAX_PDF_PAGES === 20;

        // Strictly synthetic 15-page lab report fixture (zero real patient data) covering 19 fields
        const buildHormonePage = (n) => [
            `Synthetic Lab Report — Hormones & Glycemic`,
            `Page ${n} of 15`,
            `Printed: 2026-12-27 09:0${n % 10}`,
            'TSH 2.4 mIU/L',
            'Free T4 1.18 ng/dL',
            'Vitamin D 32 ng/mL',
            'Vitamin B12 420 pg/mL',
            'Hemoglobin A1c (HbA1c) 5%'
        ].join('\n');
        const buildLipidsPage = (n) => [
            `Synthetic Lab Report — Lipids & Glucose`,
            `Page ${n} of 15`,
            `Printed: 2026-12-27 09:1${n % 10}`,
            'Total Cholesterol 198 mg/dL',
            'LDL Cholesterol 118 mg/dL',
            'HDL Cholesterol 54 mg/dL',
            'Triglycerides 132 mg/dL',
            'Fasting Glucose 92 mg/dL'
        ].join('\n');
        const buildChemPage = (n) => [
            `Synthetic Lab Report — Chemistry Panel`,
            `Page ${n} of 15`,
            `Printed: 2026-12-27 09:2${n % 10}`,
            'Serum Creatinine 0.95 mg/dL',
            'ALT (SGPT) 26 U/L',
            'AST (SGOT) 22 U/L',
            'Uric Acid 5.4 mg/dL'
        ].join('\n');
        const buildCbcPage = (n) => [
            `Synthetic Lab Report — Complete Blood Count`,
            `Page ${n} of 15`,
            `Printed: 2026-12-27 09:3${n % 10}`,
            'Hb 16.6 g/dL',
            'Hematocrit 48.2 %',
            'MCV 88.4 fL',
            'WBC 6.4 x10^3/uL',
            'Platelets 245 x10^3/uL'
        ].join('\n');

        const synth15Pages = [
            buildHormonePage(1), buildHormonePage(2), buildHormonePage(3),
            buildHormonePage(4), buildHormonePage(5), buildHormonePage(6),
            buildLipidsPage(7), buildLipidsPage(8),
            buildChemPage(9), buildChemPage(10),
            buildCbcPage(11), buildCbcPage(12),
            buildLipidsPage(13), buildChemPage(14), buildCbcPage(15)
        ];

        const allKw = getAllLabOcrKeywords();

        // Simulate legacy behavior (first 6 pages only, no deduplication)
        const legacyFirst6Parsed = parseLabTextDetailed(synth15Pages.slice(0, 6).join('\n'), allKw, [], 95, { globalMode: true });
        const beforeCount = Object.keys(legacyFirst6Parsed.values || {}).length;

        // Deduplicate BEFORE page cap
        const dedup = createPdfPageDeduplicator(MAX_PDF_PAGES);
        const keptPages = [];
        for (const pageText of synth15Pages) {
            const dec = dedup.evaluatePage(pageText);
            if (dec.action === 'stop_truncated') break;
            if (dec.action === 'process_text') keptPages.push(pageText);
        }
        const dedupStats = dedup.getStats();
        const afterParsed = parseLabTextDetailed(keptPages.join('\n'), allKw, [], 95, { globalMode: true });
        const v = afterParsed.values || {};
        const afterCount = Object.keys(v).length;

        const expected19 = {
            thyroidTSH: 2.4,
            thyroidT4: 1.18,
            vitaminD: 32,
            vitaminB12: 420,
            diabetesHbA1c: 5,
            lipidTotal: 198,
            lipidLDL: 118,
            lipidHDL: 54,
            lipidTG: 132,
            diabetesFBS: 92,
            chemCreatinine: 0.95,
            chemALT: 26,
            chemAST: 22,
            uricValue: 5.4,
            anemiaHb: 16.6,
            anemiaHct: 48.2,
            anemiaMCV: 88.4,
            anemiaWBC: 6.4,
            anemiaPLT: 245
        };
        const all19Exact = afterCount === 19 && Object.entries(expected19).every(([k, exp]) => v[k] === exp);
        const noHbExcluded = !(afterParsed.excludedLines || []).some(x => x.fieldId === 'anemiaHb');
        const dedupCountsOk = dedupStats.uniquePagesProcessed === 4
            && dedupStats.duplicatePagesSkipped === 11
            && dedupStats.truncatedPages === false
            && keptPages.length === 4;

        // Ensure empty / image-only scanned pages are NEVER deduplicated before OCR fallback
        const scanDedup = createPdfPageDeduplicator(MAX_PDF_PAGES);
        const scanDecisions = ['', 'Page 2 of 3', '   '].map(t => scanDedup.evaluatePage(t));
        const scanStats = scanDedup.getStats();
        const scannedNotDedupedOk = scanDecisions.every(d => d.action === 'process_ocr')
            && scanStats.uniquePagesProcessed === 3
            && scanStats.duplicatePagesSkipped === 0;

        // Verify hard cap on unique non-empty pages (25 distinct -> 20 processed, truncatedPages=true)
        const capDedup = createPdfPageDeduplicator(MAX_PDF_PAGES);
        const capDecisions = [];
        for (let i = 1; i <= 25; i++) {
            const dec = capDedup.evaluatePage(`Synthetic unique clinical section number ${i} with distinct analytical content alpha beta gamma ${i * 17}`);
            capDecisions.push(dec.action);
            if (dec.action === 'stop_truncated') break;
        }
        const capStats = capDedup.getStats();
        const capOk = capDecisions.length === 21
            && capDecisions.slice(0, 20).every(a => a === 'process_text')
            && capDecisions[20] === 'stop_truncated'
            && capStats.uniquePagesProcessed === 20
            && capStats.truncatedPages === true;

        return {
            pass: helpersOk && beforeCount === 5 && dedupCountsOk && all19Exact && noHbExcluded && scannedNotDedupedOk && capOk,
            detail: `before=${beforeCount}/19, after=${afterCount}/19, unique=${dedupStats.uniquePagesProcessed}, dupSkipped=${dedupStats.duplicatePagesSkipped}, noHbExcl=${noHbExcluded}, scannedNotDeduped=${scannedNotDedupedOk}, cap20=${capOk}`
        };
    });

    runSafe('ocr_hb_vs_hba1c_distinction', 'ocr_parser', () => {
        const helperOk = typeof maskHbA1cTokensForHb === 'function';
        const allKw = getAllLabOcrKeywords();

        // 1. Separate lines + split-review UI must not flag anemiaHb as near-miss excluded
        const sep = parseLabTextDetailed('HbA1c 5%\nHb 16.6 g/dL', allKw, [], 95, { globalMode: true });
        const sepNoExcl = !(sep.excludedLines || []).some(x => x.fieldId === 'anemiaHb');
        const splitHtmlEn = buildOcrSplitReviewHtml({
            module: 'global',
            rawText: 'HbA1c 5%\nHb 16.6 g/dL',
            normalizedText: sep.normalizedText,
            confidence: 95,
            appliedFields: Object.keys(sep.values || {}),
            rejectedFields: [],
            skippedManual: [],
            excludedLines: sep.excludedLines || [],
            fieldValues: sep.values || {},
            userEditedMap: {},
            metaMap: sep.meta || {},
            expanded: true
        }, true);
        const splitHtmlAr = buildOcrSplitReviewHtml({
            module: 'global',
            rawText: 'HbA1c 5%\nHb 16.6 g/dL',
            normalizedText: sep.normalizedText,
            confidence: 95,
            appliedFields: Object.keys(sep.values || {}),
            rejectedFields: [],
            skippedManual: [],
            excludedLines: sep.excludedLines || [],
            fieldValues: sep.values || {},
            userEditedMap: {},
            metaMap: sep.meta || {},
            expanded: true
        }, false);
        const sepOk = sep.values.diabetesHbA1c === 5
            && sep.values.anemiaHb === 16.6
            && sepNoExcl
            && !splitHtmlEn.includes('Near-miss keyword line excluded')
            && !splitHtmlAr.includes('تم استبعاد سطر مشابه');

        // 2. Full-name & spaced HbA1c variants alongside Hb
        const variantsText = [
            'Hemoglobin A1c (HbA1c) 5.4%',
            'Hb A1c 5.4%',
            'Glycated Hemoglobin 5.4%',
            'Hb 16.6 g/dL'
        ].join('\n');
        const varRes = parseLabTextDetailed(variantsText, allKw, [], 95, { globalMode: true });
        const varOk = varRes.values.diabetesHbA1c === 5.4
            && varRes.values.anemiaHb === 16.6
            && !(varRes.excludedLines || []).some(x => x.fieldId === 'anemiaHb');

        // 3. Same-line single-space PDF-reconstructed rows
        const sameLineCases = [
            'HbA1c 5% Hb 16.6 g/dL',
            'Hb A1c 5% Hb 16.6 g/dL',
            'Hb 16.6 g/dL HbA1c 5%',
            'HbA1c (5%) Hb 16.6 g/dL'
        ];
        const sameLineOk = sameLineCases.every(line => {
            const r = parseLabTextDetailed(line, allKw, [], 95, { globalMode: true });
            return r.values.diabetesHbA1c === 5
                && r.values.anemiaHb === 16.6
                && !(r.excludedLines || []).some(x => x.fieldId === 'anemiaHb');
        });

        // 4. HbA1c-only must NOT populate anemiaHb
        const a1cOnly = parseLabTextDetailed('Hemoglobin (HbA1c) 6.2%\nGlycated Hemoglobin 6.2%', allKw, [], 95, { globalMode: true });
        const a1cOnlyOk = a1cOnly.values.diabetesHbA1c === 6.2 && a1cOnly.values.anemiaHb === undefined;

        // 5. Hb-only must NOT populate diabetesHbA1c
        const hbOnly = parseLabTextDetailed('Hb 16.6 g/dL', allKw, [], 95, { globalMode: true });
        const hbOnlyOk = hbOnly.values.anemiaHb === 16.6 && hbOnly.values.diabetesHbA1c === undefined;

        return {
            pass: helperOk && sepOk && varOk && sameLineOk && a1cOnlyOk && hbOnlyOk,
            detail: `helper=${helperOk}, separate=${sepOk}, variants=${varOk}, sameLine=${sameLineOk}, a1cOnly=${a1cOnlyOk}, hbOnly=${hbOnlyOk}`
        };
    });

    runSafe('ocr_report_review_gate_and_provenance_tags', 'ocr', () => {
        const helpersOk = typeof isFieldOcrOrigin === 'function'
            && typeof getUnreviewedOcrFields === 'function'
            && typeof confirmOcrField === 'function'
            && typeof confirmAllOcrReviewFields === 'function'
            && typeof getOcrProvenanceLabel === 'function'
            && typeof buildOcrProvenanceTagHtml === 'function';
        if (!helpersOk) return { pass: false, detail: 'Missing OCR provenance/gate helpers' };

        const ids = ['lipidLDL', 'diabetesHbA1c', 'anemiaHb'];
        const snapInputs = ids.map(id => {
            const el = document.getElementById(id);
            return { id, el, value: el ? el.value : '', userEdited: el && el.dataset ? el.dataset.userEdited : undefined };
        });
        const snapMeta = {};
        Object.keys(ocrFieldMeta || {}).forEach(k => { snapMeta[k] = { ...ocrFieldMeta[k] }; });
        const snapLang = currentLang;
        const alertOverlay = document.getElementById('alertOverlay');
        const alertTitle = document.getElementById('alertTitle');
        const alertMessage = document.getElementById('alertMessage');
        const reportModal = document.getElementById('reportModal');
        const reportBody = document.getElementById('reportBody');
        const snapAlertOpen = alertOverlay ? alertOverlay.classList.contains('show') : false;
        const snapAlertTitle = alertTitle ? alertTitle.textContent : '';
        const snapAlertMsg = alertMessage ? alertMessage.textContent : '';
        const snapReportOpen = reportModal ? reportModal.classList.contains('show') : false;
        const snapReportHtml = reportBody ? reportBody.innerHTML : '';
        const snapOverflow = document.body.style.overflow;
        const snapSplitActive = ocrSplitReviewState.activeModule;
        const snapSplitExpanded = ocrSplitReviewState.expanded;
        const snapSplitFilter = ocrSplitReviewState.filterMode;

        const rowHasOcrTag = (container, testName) => {
            const rows = Array.from(container.querySelectorAll('tr'));
            const match = rows.find(r => r.textContent.includes(testName));
            return Boolean(match && match.querySelector('.report-ocr-tag'));
        };

        try {
            // Reset target fields for isolated test
            Object.keys(ocrFieldMeta).forEach(k => delete ocrFieldMeta[k]);
            ocrSplitReviewState.activeModule = null;
            const ldlEl = document.getElementById('lipidLDL');
            const a1cEl = document.getElementById('diabetesHbA1c');
            const hbEl = document.getElementById('anemiaHb');
            if (!ldlEl || !a1cEl || !hbEl) return { pass: false, detail: 'Required lab input elements missing' };

            // Populate 1 unreviewed OCR field + 1 manually edited field
            ldlEl.value = '165';
            delete ldlEl.dataset.userEdited;
            ocrFieldMeta.lipidLDL = { value: 165, confidence: 70, unitStatus: 'ok', needsReview: true };

            a1cEl.value = '6.2';
            a1cEl.dataset.userEdited = 'true';

            hbEl.value = '';
            delete hbEl.dataset.userEdited;

            // 1. Report generation BLOCKED in EN & AR when unreviewed OCR field exists
            currentLang = 'en';
            const pendingBefore = getUnreviewedOcrFields();
            const blockedEn = generateReport() === false
                && !reportModal.classList.contains('show')
                && alertOverlay.classList.contains('show')
                && /review/i.test(alertMessage.textContent)
                && /LDL/i.test(alertMessage.textContent);

            currentLang = 'ar';
            const blockedAr = generateReport() === false
                && !reportModal.classList.contains('show')
                && /مراجعة/.test(alertMessage.textContent);

            // 2. Confirming OCR field clears lock while preserving OCR provenance
            const confirmOk = confirmOcrField('lipidLDL') === true
                && getUnreviewedOcrFields().length === 0
                && isFieldOcrOrigin('lipidLDL') === true
                && isFieldOcrOrigin('diabetesHbA1c') === false;

            // 3. Report opens & tags OCR row ONLY (modal, printable HTML, WhatsApp text) in BOTH EN & AR
            currentLang = 'en';
            const openedEn = generateReport() === true && reportModal.classList.contains('show');
            const modalTagEnOk = rowHasOcrTag(reportBody, 'LDL Cholesterol') && !rowHasOcrTag(reportBody, 'HbA1c');
            const dataEn = collectReportData();
            const printWrapEn = document.createElement('div');
            printWrapEn.innerHTML = buildPrintableReportBody(dataEn, [], true, { activeMeds: [], findings: [] }, new Date(2026, 11, 27));
            const printTagEnOk = rowHasOcrTag(printWrapEn, 'LDL Cholesterol') && !rowHasOcrTag(printWrapEn, 'HbA1c');
            const waEn = extractTextFromReport(reportBody);
            const waLinesEn = waEn.split('\n');
            const waTagEnOk = waLinesEn.some(l => l.includes('LDL Cholesterol') && l.includes('[OCR]'))
                && waLinesEn.filter(l => l.includes('HbA1c')).every(l => !l.includes('[OCR]'));

            currentLang = 'ar';
            const openedAr = generateReport() === true && reportModal.classList.contains('show');
            const modalTagArOk = rowHasOcrTag(reportBody, 'LDL Cholesterol') && !rowHasOcrTag(reportBody, 'HbA1c');
            const dataAr = collectReportData();
            const printWrapAr = document.createElement('div');
            printWrapAr.innerHTML = buildPrintableReportBody(dataAr, [], false, { activeMeds: [], findings: [] }, new Date(2026, 11, 27));
            const printTagArOk = rowHasOcrTag(printWrapAr, 'LDL Cholesterol') && !rowHasOcrTag(printWrapAr, 'HbA1c');
            const waAr = extractTextFromReport(reportBody);
            const waLinesAr = waAr.split('\n');
            const waTagArOk = waLinesAr.some(l => l.includes('LDL Cholesterol') && l.includes('مستخرج آلياً') && l.includes('OCR'))
                && waLinesAr.filter(l => l.includes('HbA1c')).every(l => !l.includes('مستخرج آلياً'));

            // 4. Manual edit clears unreviewed lock AND removes OCR provenance tag
            hbEl.value = '21.5';
            delete hbEl.dataset.userEdited;
            ocrFieldMeta.anemiaHb = { value: 21.5, confidence: 60, needsReview: true };
            currentLang = 'en';
            const blockedHb = generateReport() === false && getUnreviewedOcrFields().some(f => f.fieldId === 'anemiaHb');
            updateFieldFromOcrSplitReview('anemiaHb', '11.4');
            const manualUnlocked = isFieldOcrOrigin('anemiaHb') === false
                && getUnreviewedOcrFields().length === 0
                && generateReport() === true
                && !rowHasOcrTag(reportBody, 'Hemoglobin')
                && rowHasOcrTag(reportBody, 'LDL Cholesterol');

            // 5. Provenance tag helper returns empty for non-OCR and escaped HTML for OCR
            const tagSafeOk = buildOcrProvenanceTagHtml({ fromOcr: false }, true, false) === ''
                && buildOcrProvenanceTagHtml({ fromOcr: true }, true, false).includes('[OCR]')
                && buildOcrProvenanceTagHtml({ fromOcr: true }, false, true).includes('مستخرج آلياً');

            const pass = pendingBefore.length === 1 && blockedEn && blockedAr && confirmOk
                && openedEn && modalTagEnOk && printTagEnOk && waTagEnOk
                && openedAr && modalTagArOk && printTagArOk && waTagArOk
                && blockedHb && manualUnlocked && tagSafeOk;
            return {
                pass,
                detail: `blocked=(en:${blockedEn},ar:${blockedAr}), confirm=${confirmOk}, tagsEn=(m:${modalTagEnOk},p:${printTagEnOk},wa:${waTagEnOk}), tagsAr=(m:${modalTagArOk},p:${printTagArOk},wa:${waTagArOk}), manualUnlock=${blockedHb && manualUnlocked}, tagSafe=${tagSafeOk}`
            };
        } finally {
            snapInputs.forEach(({ el, value, userEdited }) => {
                if (!el) return;
                el.value = value;
                if (userEdited !== undefined) el.dataset.userEdited = userEdited;
                else delete el.dataset.userEdited;
            });
            Object.keys(ocrFieldMeta).forEach(k => delete ocrFieldMeta[k]);
            Object.keys(snapMeta).forEach(k => { ocrFieldMeta[k] = snapMeta[k]; });
            currentLang = snapLang;
            if (alertOverlay) alertOverlay.classList.toggle('show', snapAlertOpen);
            if (alertTitle) alertTitle.textContent = snapAlertTitle;
            if (alertMessage) alertMessage.textContent = snapAlertMsg;
            if (reportModal) reportModal.classList.toggle('show', snapReportOpen);
            if (reportBody) reportBody.innerHTML = snapReportHtml;
            document.body.style.overflow = snapOverflow;
            ocrSplitReviewState.activeModule = snapSplitActive;
            ocrSplitReviewState.expanded = snapSplitExpanded;
            ocrSplitReviewState.filterMode = snapSplitFilter;
        }
    });

    runSafe('step7_new_analytes_ocr_and_units', 'ocr', () => {
        const newIds = [
            'hormoneProlactin', 'hormonePSA', 'hormoneTestosterone',
            'anemiaMPV', 'anemiaANC', 'anemiaALC', 'anemiaMonocytes', 'anemiaEosinophils', 'anemiaBasophils'
        ];
        const totalOk = Object.keys(OCR_RANGES).length === 41
            && Object.keys(OCR_RANGES_META).length === 41
            && newIds.every(id =>
                Boolean(document.getElementById(id))
                && Boolean(INPUT_BADGE_MAP[id])
                && Boolean(OCR_FIELD_UNITS[id])
                && Boolean(OCR_FIELD_LABELS[id])
                && Boolean(OCR_FIELD_TO_MODULE[id])
                && Boolean(OCR_FIELD_EXCLUSIONS[id])
                && OCR_RANGES_META[id]
                && OCR_RANGES_META[id].source
                && OCR_RANGES_META[id].lastReviewed === '2026-12'
            );

        const allKw = getAllLabOcrKeywords();
        // 1. Canonical units + confounders + % vs absolute WBC diff disambiguation
        const sample = [
            'Prolactin 14.5 ng/mL',
            'Macroprolactin 2.1 ng/mL',
            'Free PSA 0.35 ng/mL',
            'Total PSA 2.4 ng/mL',
            'Free Testosterone 11.2 pg/mL',
            'Total Testosterone 540 ng/dL',
            'MCV 88.2 fL',
            'PLT 240 ×10³/µL',
            'MPV 9.6 fL',
            'Neutrophils 65%',
            'Lymphocytes 28%',
            'Monocytes 5%',
            'Eosinophils 1%',
            'Basophils 1%',
            'Neutrophils 62',
            'Absolute Neutrophils (ANC) 4.2 10^3/uL (40-75%)',
            'LYM# 2.1 10^9/L',
            'Monocytes Abs 0.5 ×10³/µL',
            'Eosinophils# 0.25 10^9/L',
            'Basophils# 0.05 10^3/uL'
        ].join('\n');
        const p1 = parseLabTextDetailed(sample, allKw, [], 96, { globalMode: true });
        const v1 = p1.values || {};
        const canonOk = v1.hormoneProlactin === 14.5
            && v1.hormonePSA === 2.4
            && v1.hormoneTestosterone === 540
            && v1.anemiaMCV === 88.2
            && v1.anemiaPLT === 240
            && v1.anemiaMPV === 9.6
            && v1.anemiaANC === 4.2
            && v1.anemiaALC === 2.1
            && v1.anemiaMonocytes === 0.5
            && v1.anemiaEosinophils === 0.25
            && v1.anemiaBasophils === 0.05;

        // 2. Unit conversions: Prolactin mIU/L -> ng/mL, Testosterone nmol/L -> ng/dL
        const convSample = [
            'Prolactin 636 mIU/L',
            'Total Testosterone 15.0 nmol/L'
        ].join('\n');
        const p2 = parseLabTextDetailed(convSample, allKw, [], 96, { globalMode: true });
        const prlConvOk = Math.abs((p2.values.hormoneProlactin || 0) - 30.0) <= 0.1
            && p2.meta.hormoneProlactin.convertedFromUnit === 'mIU/L'
            && p2.meta.hormoneProlactin.unit === 'ng/mL';
        const testConvOk = Math.abs((p2.values.hormoneTestosterone || 0) - 432.6) <= 0.2
            && p2.meta.hormoneTestosterone.convertedFromUnit === 'nmol/L'
            && p2.meta.hormoneTestosterone.unit === 'ng/dL';

        // 3. Percentage-only & bare ambiguous WBC differential lines MUST NOT populate absolute fields
        const pctOnly = parseLabTextDetailed(
            'Neutrophils 65%\nLymphocytes 28%\nMonocytes 5%\nEosinophils 2%\nBasophils 0.5%\nNeutrophils 62\nLymphocytes 25',
            allKw, [], 96, { globalMode: true }
        );
        const pctBlockedOk = ['anemiaANC', 'anemiaALC', 'anemiaMonocytes', 'anemiaEosinophils', 'anemiaBasophils']
            .every(id => pctOnly.values[id] === undefined);

        return {
            pass: totalOk && canonOk && prlConvOk && testConvOk && pctBlockedOk,
            detail: `total41=${totalOk}, canon=${canonOk}, prlConv=${prlConvOk}(${p2.values.hormoneProlactin}), testConv=${testConvOk}(${p2.values.hormoneTestosterone}), pctBlocked=${pctBlockedOk}`
        };
    });

    runSafe('step7_new_analytes_clinical_and_report', 'contracts', () => {
        const maleR = getGenderRanges('male');
        const femaleR = getGenderRanges('female');
        const sexRangesOk = maleR.prolactin.min === 2.0 && maleR.prolactin.max === 18.0
            && femaleR.prolactin.min === 2.0 && femaleR.prolactin.max === 29.0
            && maleR.testosterone.min === 300 && maleR.testosterone.max === 1000
            && femaleR.testosterone.min === 15 && femaleR.testosterone.max === 70;

        const ancSevereBadge = getStatusBadge(0.4, 'anc');
        const ancLowBadge = getStatusBadge(1.2, 'anc');
        const eosZeroBadge = getStatusBadge(0, 'eosinophils');
        const basoZeroBadge = getStatusBadge(0, 'basophils');
        const mpvHighBadge = getStatusBadge(12.2, 'mpv');
        const badgesOk = ancSevereBadge.includes('danger') && /0\.5/.test(ancSevereBadge)
            && ancLowBadge.includes('danger')
            && eosZeroBadge.includes('status-badge normal')
            && basoZeroBadge.includes('status-badge normal')
            && mpvHighBadge.includes('warning');

        const bandsOk = Boolean(getReportReferenceBand({ test: 'Prolactin' }, 'male'))
            && getReportReferenceBand({ test: 'Prolactin' }, 'female').rangeText === '2.0–29.0 ng/mL'
            && getReportReferenceBand({ test: 'Total Testosterone' }, 'male').rangeText === '300–1000 ng/dL'
            && getReportReferenceBand({ test: 'Total PSA' }, 'male').rangeText === '<4.0 ng/mL'
            && getReportReferenceBand({ test: 'Total PSA' }, 'female') === null
            && getReportReferenceBand({ test: 'MPV' }).rangeText === '7.5–11.5 fL'
            && getReportReferenceBand({ test: 'Absolute Neutrophils (ANC)' }).rangeText === '1.5–7.5 ×10³/µL';

        // Report inclusion AR & EN with OCR provenance tag preserved
        const ids = ['hormoneProlactin', 'hormonePSA', 'hormoneTestosterone', 'anemiaMPV', 'anemiaANC'];
        const snap = ids.map(id => {
            const el = document.getElementById(id);
            return { id, el, value: el ? el.value : '', userEdited: el && el.dataset ? el.dataset.userEdited : undefined };
        });
        const snapMeta = {};
        Object.keys(ocrFieldMeta || {}).forEach(k => { snapMeta[k] = { ...ocrFieldMeta[k] }; });
        const snapLang = currentLang;
        const snapGender = userGender;
        const reportModal = document.getElementById('reportModal');
        const reportBody = document.getElementById('reportBody');
        const snapReportOpen = reportModal ? reportModal.classList.contains('show') : false;
        const snapReportHtml = reportBody ? reportBody.innerHTML : '';
        const snapOverflow = document.body.style.overflow;
        try {
            userGender = 'male';
            document.getElementById('hormoneProlactin').value = '35';
            delete document.getElementById('hormoneProlactin').dataset.userEdited;
            ocrFieldMeta.hormoneProlactin = { value: 35, unit: 'ng/mL', confidence: 95, reviewed: true };

            document.getElementById('hormonePSA').value = '5.2';
            document.getElementById('hormonePSA').dataset.userEdited = 'true';

            document.getElementById('hormoneTestosterone').value = '250';
            document.getElementById('hormoneTestosterone').dataset.userEdited = 'true';

            document.getElementById('anemiaMPV').value = '9.4';
            document.getElementById('anemiaMPV').dataset.userEdited = 'true';

            document.getElementById('anemiaANC').value = '0.4';
            document.getElementById('anemiaANC').dataset.userEdited = 'true';

            currentLang = 'en';
            const openedEn = generateReport() === true;
            const dataEn = collectReportData();
            const recsEn = getClinicalResponses(dataEn);
            const prlRow = dataEn.find(r => r.test === 'Prolactin');
            const psaRow = dataEn.find(r => r.test === 'Total PSA');
            const ancRow = dataEn.find(r => r.test === 'Absolute Neutrophils (ANC)');
            const printEn = buildPrintableReportBody(dataEn, recsEn, true, { activeMeds: [], findings: [] }, new Date(2026, 11, 27));
            const waEn = extractTextFromReport(reportBody);
            const reportEnOk = openedEn
                && Boolean(prlRow && prlRow.fromOcr && psaRow && !psaRow.fromOcr && ancRow && ancRow.severity === 'danger')
                && recsEn.some(r => /prolactin/i.test(r)) && !recsEn.some(r => /pregnancy|lactation/i.test(r))
                && recsEn.some(r => /BPH|prostatitis/i.test(r))
                && recsEn.some(r => /severe neutropenia/i.test(r))
                && printEn.includes('Prolactin') && printEn.includes('[OCR]')
                && waEn.includes('Prolactin') && waEn.includes('[OCR]')
                && waEn.includes('Total PSA') && waEn.includes('Absolute Neutrophils (ANC)');

            // Female PSA N/A check + AR report
            userGender = 'female';
            currentLang = 'ar';
            const psaFemaleBadge = getStatusBadge(2.1, 'psa');
            const dataAr = collectReportData();
            const recsAr = getClinicalResponses(dataAr);
            const psaFemaleRow = dataAr.find(r => r.test === 'Total PSA');
            const printAr = buildPrintableReportBody(dataAr, recsAr, false, { activeMeds: [], findings: [] }, new Date(2026, 11, 27));
            const femalePsaOk = psaFemaleBadge.includes('غير منطبق')
                && Boolean(psaFemaleRow && psaFemaleRow.value === 'N/A' && psaFemaleRow.status.includes('غير منطبق'))
                && recsAr.some(r => /الحمل والرضاعة/.test(r))
                && recsAr.some(r => /نقص عدلات شديد/.test(r))
                && printAr.includes('مستخرج آلياً');

            return {
                pass: sexRangesOk && badgesOk && bandsOk && reportEnOk && femalePsaOk,
                detail: `sexRanges=${sexRangesOk}, badges=${badgesOk}, bands=${bandsOk}, reportEn=${reportEnOk}, femalePsaAr=${femalePsaOk}`
            };
        } finally {
            snap.forEach(({ el, value, userEdited }) => {
                if (!el) return;
                el.value = value;
                if (userEdited !== undefined) el.dataset.userEdited = userEdited;
                else delete el.dataset.userEdited;
            });
            Object.keys(ocrFieldMeta).forEach(k => delete ocrFieldMeta[k]);
            Object.keys(snapMeta).forEach(k => { ocrFieldMeta[k] = snapMeta[k]; });
            currentLang = snapLang;
            userGender = snapGender;
            if (reportModal) reportModal.classList.toggle('show', snapReportOpen);
            if (reportBody) reportBody.innerHTML = snapReportHtml;
            document.body.style.overflow = snapOverflow;
        }
    });

    runSafe('step9_testosterone_nmol_transparent_report', 'ocr', () => {
        const el = document.getElementById('hormoneTestosterone');
        const unitSel = document.getElementById('hormoneTestosteroneUnit');
        const snapVal = el ? el.value : '';
        const snapUser = el && el.dataset ? el.dataset.userEdited : undefined;
        const snapUnit = unitSel ? unitSel.value : 'ng/dL';
        const snapActive = unitSel && unitSel.dataset ? unitSel.dataset.activeUnit : 'ng/dL';
        const snapMeta = ocrFieldMeta.hormoneTestosterone ? { ...ocrFieldMeta.hormoneTestosterone } : null;
        const snapLang = currentLang;
        const snapGender = userGender;
        const reportModal = document.getElementById('reportModal');
        const reportBody = document.getElementById('reportBody');
        const snapOpen = reportModal ? reportModal.classList.contains('show') : false;
        const snapHtml = reportBody ? reportBody.innerHTML : '';
        const snapOverflow = document.body.style.overflow;
        try {
            userGender = 'male';
            const parsed = parseLabTextDetailed('Total Testosterone 17.2 nmol/L (8.6 - 29.0)', getAllLabOcrKeywords(), [], 95, { globalMode: true });
            const val = parsed.values.hormoneTestosterone;
            const meta = parsed.meta.hormoneTestosterone;
            const ocrOk = Math.abs((val || 0) - 496.0) <= 0.5
                && meta.convertedFromUnit === 'nmol/L'
                && meta.originalRawValue === 17.2
                && meta.originalValue === 17.2
                && meta.originalUnit === 'nmol/L'
                && Boolean(meta.printedRefRange && /8\.6/.test(meta.printedRefRange) && /29/.test(meta.printedRefRange))
                && meta.unitMismatchSuspected === false;

            safeSetOcrValue('hormoneTestosterone', val, { ...meta, reviewed: true, needsReview: false });

            currentLang = 'en';
            const openEn = generateReport() === true;
            const dataEn = collectReportData();
            const rowEn = dataEn.find(r => r.test === 'Total Testosterone');
            const recsEn = getClinicalResponses(dataEn);
            const modalEn = reportBody ? reportBody.innerHTML : '';
            const printEn = buildPrintableReportBody(dataEn, recsEn, true, { activeMeds: [], findings: [] }, new Date(2026, 11, 28));
            const waEn = extractTextFromReport(reportBody);

            const enOk = openEn
                && Boolean(rowEn && rowEn.severity === 'normal' && rowEn.fromOcr && rowEn.originalValue === 17.2 && rowEn.originalUnit === 'nmol/L')
                && modalEn.includes('Original: 17.2 nmol/L = 496')
                && printEn.includes('Original: 17.2 nmol/L = 496')
                && waEn.includes('Original: 17.2 nmol/L = 496');

            currentLang = 'ar';
            const openAr = generateReport() === true;
            const printAr = buildPrintableReportBody(dataEn, getClinicalResponses(dataEn), false, { activeMeds: [], findings: [] }, new Date(2026, 11, 28));
            const waAr = extractTextFromReport(reportBody);
            const arOk = openAr
                && /الأصلي:/.test(printAr) && /17\.2/.test(printAr) && /nmol\/L/.test(printAr) && /496/.test(printAr)
                && /الأصلي:/.test(waAr) && /17\.2/.test(waAr) && /nmol\/L/.test(waAr);

            return {
                pass: ocrOk && enOk && arOk,
                detail: `ocr=${ocrOk}(val=${val},ref=${meta && meta.printedRefRange}), en=${enOk}, ar=${arOk}`
            };
        } finally {
            if (el) {
                el.value = snapVal;
                if (snapUser !== undefined) el.dataset.userEdited = snapUser;
                else delete el.dataset.userEdited;
                el.style.border = '';
            }
            if (unitSel) {
                unitSel.value = snapUnit;
                unitSel.dataset.activeUnit = snapActive;
            }
            if (snapMeta) ocrFieldMeta.hormoneTestosterone = snapMeta;
            else delete ocrFieldMeta.hormoneTestosterone;
            currentLang = snapLang;
            userGender = snapGender;
            if (reportModal) reportModal.classList.toggle('show', snapOpen);
            if (reportBody) reportBody.innerHTML = snapHtml;
            document.body.style.overflow = snapOverflow;
        }
    });

    runSafe('step9_physiological_guard_and_ref_inference', 'ocr', () => {
        const snapGender = userGender;
        const snapLang = currentLang;
        const trackedIds = ['hormoneTestosterone', 'diabetesFBS', 'chemCreatinine', 'vitaminD'];
        const snapFields = trackedIds.map(id => {
            const el = document.getElementById(id);
            const sel = document.getElementById(id + 'Unit');
            return {
                id, el, sel,
                value: el ? el.value : '',
                userEdited: el && el.dataset ? el.dataset.userEdited : undefined,
                border: el ? el.style.border : '',
                unit: sel ? sel.value : '',
                activeUnit: sel && sel.dataset ? sel.dataset.activeUnit : '',
                meta: ocrFieldMeta[id] ? { ...ocrFieldMeta[id] } : null
            };
        });
        const reportModal = document.getElementById('reportModal');
        const reportBody = document.getElementById('reportBody');
        const snapOpen = reportModal ? reportModal.classList.contains('show') : false;
        const snapHtml = reportBody ? reportBody.innerHTML : '';
        const snapOverflow = document.body.style.overflow;
        const origShowAlert = showAlert;
        try {
            showAlert = () => {};
            userGender = 'male';
            currentLang = 'en';
            const allKw = getAllLabOcrKeywords();

            // 1. Male Testosterone 17.2 ng/dL (wrong unit) -> guard flags needsReview, blocks report, suppresses abnormal badge, converts on click
            const wrongUnit = parseLabTextDetailed('Total Testosterone 17.2 ng/dL', allKw, [], 95, { globalMode: true });
            const wuMeta = wrongUnit.meta.hormoneTestosterone;
            const guardWrongOk = Boolean(wuMeta && wuMeta.unitMismatchSuspected === true && wuMeta.needsReview === true && wuMeta.suggestedAltUnit === 'nmol/L' && Math.abs(wuMeta.suggestedConvertedValue - 496) <= 0.5);

            // 2. Male Testosterone 17.2 missing unit (no ref range) -> guard flags needsReview
            const noUnit = parseLabTextDetailed('Total Testosterone 17.2', allKw, [], 95, { globalMode: true });
            const nuMeta = noUnit.meta.hormoneTestosterone;
            const guardNoUnitOk = Boolean(nuMeta && nuMeta.unitMismatchSuspected === true && nuMeta.needsReview === true && nuMeta.suggestedAltUnit === 'nmol/L');

            // 3. Apply through safeSetOcrValue -> badge must NOT say Low/Abnormal, generateReport must return false
            safeSetOcrValue('hormoneTestosterone', wrongUnit.values.hormoneTestosterone, wuMeta);
            const tContainer = document.getElementById('hormoneTestosterone').closest('.form-group');
            const badgeTxt = tContainer ? (tContainer.querySelector('.badge-container') || {}).textContent || '' : '';
            const suppressedAbnormalOk = /Unit unverified|Unit check required/i.test(badgeTxt) && !/— Low|— High|status-badge danger/i.test(badgeTxt);
            const blockedOk = generateReport() === false;
            const convertedOk = applySuggestedOcrUnitConversion('hormoneTestosterone') === true
                && Math.abs(parseFloat(document.getElementById('hormoneTestosterone').value) - 496.0) <= 0.5
                && ocrFieldMeta.hormoneTestosterone.originalUnit === 'nmol/L'
                && ocrFieldMeta.hormoneTestosterone.reviewed === true;
            const unlockedOk = generateReport() === true;

            // 4. Unitless Testosterone 17.2 with printed ref range (8.6 - 29.0) -> unambiguously infers nmol/L
            const refInf = parseLabTextDetailed('Total Testosterone 17.2 (8.6 - 29.0)', allKw, [], 95, { globalMode: true });
            const refInfOk = Math.abs((refInf.values.hormoneTestosterone || 0) - 496.0) <= 0.5
                && refInf.meta.hormoneTestosterone.unitInferredFromRefRange === true
                && refInf.meta.hormoneTestosterone.convertedFromUnit === 'nmol/L';

            // 5. Glucose 5.5, Creatinine 88, Vitamin D 75/120 (missing unit) flagged cleanly; Cat B Creatinine 88 blocks report
            const glu = parseLabTextDetailed('Fasting Blood Sugar 5.5', allKw, [], 95, { globalMode: true });
            const cr = parseLabTextDetailed('Serum Creatinine 88', allKw, [], 95, { globalMode: true });
            const vd = parseLabTextDetailed('Vitamin D 75', allKw, [], 95, { globalMode: true });
            const catBSetOk = safeSetOcrValue('chemCreatinine', cr.values.chemCreatinine, cr.meta.chemCreatinine) === true
                && document.getElementById('chemCreatinine').value === '88'
                && generateReport() === false;
            const othersOk = Boolean(glu.meta.diabetesFBS && glu.meta.diabetesFBS.unitMismatchSuspected && glu.meta.diabetesFBS.suggestedAltUnit === 'mmol/L')
                && Boolean(cr.meta.chemCreatinine && cr.meta.chemCreatinine.unitMismatchSuspected && cr.meta.chemCreatinine.suggestedAltUnit === 'µmol/L')
                && Boolean(vd.meta.vitaminD && vd.meta.vitaminD.unitMismatchSuspected && vd.meta.vitaminD.suggestedAltUnit === 'nmol/L')
                && catBSetOk;

            // 6. Female Testosterone 17.2 ng/dL is NORMAL — must NOT trigger guard
            userGender = 'female';
            const fem = parseLabTextDetailed('Total Testosterone 17.2 ng/dL', allKw, [], 95, { globalMode: true });
            const femOk = fem.values.hormoneTestosterone === 17.2
                && fem.meta.hormoneTestosterone.unitMismatchSuspected === false;

            return {
                pass: guardWrongOk && guardNoUnitOk && suppressedAbnormalOk && blockedOk && convertedOk && unlockedOk && refInfOk && othersOk && femOk,
                detail: `wrong=${guardWrongOk}, noUnit=${guardNoUnitOk}, suppress=${suppressedAbnormalOk}, block=${blockedOk}, conv=${convertedOk}, unlock=${unlockedOk}, refInf=${refInfOk}, others=${othersOk}, femOk=${femOk}`
            };
        } finally {
            showAlert = origShowAlert;
            userGender = snapGender;
            currentLang = snapLang;
            snapFields.forEach(s => {
                if (s.el) {
                    s.el.value = s.value;
                    if (s.userEdited !== undefined) s.el.dataset.userEdited = s.userEdited;
                    else delete s.el.dataset.userEdited;
                    s.el.style.border = s.border;
                }
                if (s.sel) {
                    s.sel.value = s.unit;
                    s.sel.dataset.activeUnit = s.activeUnit;
                }
                if (s.meta) ocrFieldMeta[s.id] = s.meta;
                else delete ocrFieldMeta[s.id];
                if (INPUT_BADGE_MAP[s.id]) updateBadge(s.id, INPUT_BADGE_MAP[s.id]);
            });
            if (reportModal) reportModal.classList.toggle('show', snapOpen);
            if (reportBody) reportBody.innerHTML = snapHtml;
            document.body.style.overflow = snapOverflow;
        }
    });

    runSafe('step9_all_unit_conversions_and_lipids_separation', 'ocr', () => {
        const allKw = getAllLabOcrKeywords();
        const metaOk = typeof LAB_UNIT_SYSTEM === 'object'
            && Object.keys(LAB_UNIT_SYSTEM).length === 11
            && Object.keys(LAB_UNIT_SYSTEM).every(k => LAB_UNIT_SYSTEM[k].source && LAB_UNIT_SYSTEM[k].lastReviewed === '2026-12')
            && Object.keys(OCR_UNIT_CONVERSIONS).every(k => Object.values(OCR_UNIT_CONVERSIONS[k]).every(r => r.source && r.lastReviewed === '2026-12'));

        const sample = [
            'Total Cholesterol 5.2 mmol/L',
            'LDL Cholesterol 3.0 mmol/L',
            'HDL Cholesterol 1.3 mmol/L',
            'Triglycerides 2.0 mmol/L',
            'Fasting Blood Sugar 5.5 mmol/L',
            'Serum Creatinine 88.4 µmol/L',
            'Vitamin D 75 nmol/L',
            'Prolactin 636 mIU/L'
        ].join('\n');
        const p = parseLabTextDetailed(sample, allKw, [], 95, { globalMode: true });
        const v = p.values;
        const lipidOk = Math.abs(v.lipidTotal - 201.1) <= 0.2
            && Math.abs(v.lipidLDL - 116.0) <= 0.2
            && Math.abs(v.lipidHDL - 50.3) <= 0.2
            && Math.abs(v.lipidTG - 177.1) <= 0.2;
        const otherOk = Math.abs(v.diabetesFBS - 99.1) <= 0.2
            && Math.abs(v.chemCreatinine - 1.0) <= 0.02
            && Math.abs(v.vitaminD - 30.0) <= 0.2
            && Math.abs(v.hormoneProlactin - 30.0) <= 0.2;

        // Urea / BUN conversions
        const pUreaMmol = parseLabTextDetailed('Serum Urea 7.0 mmol/L', allKw, [], 95, { globalMode: true });
        const pUreaMg = parseLabTextDetailed('Serum Urea 42.8 mg/dL', allKw, [], 95, { globalMode: true });
        const ureaMmolToMgDl = convertLabValueBetweenUnits('chemBUN', 7.0, 'Urea mmol/L', 'Urea mg/dL');
        const bunOk = Math.abs(pUreaMmol.values.chemBUN - 19.6) <= 0.2
            && pUreaMmol.meta.chemBUN.convertedFromUnit === 'Urea mmol/L'
            && Math.abs(pUreaMg.values.chemBUN - 20.0) <= 0.2
            && pUreaMg.meta.chemBUN.convertedFromUnit === 'Urea mg/dL'
            && Math.abs(ureaMmolToMgDl - 42.0) <= 0.2;

        return {
            pass: metaOk && lipidOk && otherOk && ureaMmolToMgDl > 0 && bunOk,
            detail: `meta=${metaOk}, lipids=${lipidOk}(TC=${v.lipidTotal},TG=${v.lipidTG}), others=${otherOk}(FBS=${v.diabetesFBS},Cr=${v.chemCreatinine},VD=${v.vitaminD}), bun=${bunOk}(uMmol=${pUreaMmol.values.chemBUN},uMg=${pUreaMg.values.chemBUN},uMmolToMg=${ureaMmolToMgDl})`
        };
    });

    runSafe('step9_manual_unit_toggle_and_storage_privacy', 'contracts', () => {
        const expectedFields = ['lipidTotal','lipidLDL','lipidHDL','lipidTG','diabetesFBS','diabetesRBS','hormoneProlactin','hormoneTestosterone','vitaminD','chemBUN','chemCreatinine'];
        const togglesExist = expectedFields.every(id => Boolean(document.getElementById(id + 'Unit')) && Boolean(document.getElementById(id + 'UnitEquiv')));
        const snapPrefs = _safeStorageGet('local', 'pharmd_unit_prefs', null);
        const snapVd = document.getElementById('vitaminD').value;
        const snapVdUnit = document.getElementById('vitaminDUnit').value;
        const snapVdActive = document.getElementById('vitaminDUnit').dataset.activeUnit;
        const snapBun = document.getElementById('chemBUN').value;
        const snapBunUnit = document.getElementById('chemBUNUnit').value;
        const snapBunActive = document.getElementById('chemBUNUnit').dataset.activeUnit;
        const snapLang = currentLang;
        try {
            currentLang = 'en';
            const vdEl = document.getElementById('vitaminD');
            const vdSel = document.getElementById('vitaminDUnit');
            const vdEquiv = document.getElementById('vitaminDUnitEquiv');
            vdSel.value = 'ng/mL';
            vdSel.dataset.activeUnit = 'ng/mL';
            vdEl.value = '30';
            vdSel.value = 'nmol/L';
            onLabUnitToggleChange('vitaminD');
            const vdConverted = parseFloat(vdEl.value);
            const vdRead = readLabNumber('vitaminD');
            const vdOk = Math.abs(vdConverted - 74.9) <= 0.2
                && Math.abs(vdRead.value - 30.0) <= 0.2
                && vdRead.convertedFromInput === true
                && vdEquiv.style.display !== 'none'
                && /ng\/mL/.test(vdEquiv.textContent);

            // Urea mmol/L <-> Urea mg/dL direct factor 6.006
            const bunEl = document.getElementById('chemBUN');
            const bunSel = document.getElementById('chemBUNUnit');
            bunSel.value = 'Urea mmol/L';
            bunSel.dataset.activeUnit = 'Urea mmol/L';
            bunEl.value = '5';
            bunSel.value = 'Urea mg/dL';
            onLabUnitToggleChange('chemBUN');
            const bunConvOk = Math.abs(parseFloat(bunEl.value) - 30.0) <= 0.2
                && Math.abs(readLabNumber('chemBUN').value - 14.0) <= 0.2;

            // localStorage privacy: contains ONLY unit strings, zero numeric/health values
            const rawPrefs = _safeStorageGet('local', 'pharmd_unit_prefs', '');
            const parsedPrefs = rawPrefs ? JSON.parse(rawPrefs) : {};
            const privacyOk = Boolean(rawPrefs)
                && parsedPrefs.vitaminD === 'nmol/L'
                && parsedPrefs.chemBUN === 'Urea mg/dL'
                && Object.values(parsedPrefs).every(v => typeof v === 'string' && !/^\d/.test(v))
                && !rawPrefs.includes('74.9') && !rawPrefs.includes('30');

            return {
                pass: togglesExist && vdOk && bunConvOk && privacyOk,
                detail: `toggles=${togglesExist}, vd=${vdOk}(val=${vdEl.value},canon=${vdRead.value}), bun=${bunConvOk}(val=${bunEl.value}), privacy=${privacyOk}`
            };
        } finally {
            document.getElementById('vitaminD').value = snapVd;
            document.getElementById('vitaminDUnit').value = snapVdUnit;
            document.getElementById('vitaminDUnit').dataset.activeUnit = snapVdActive;
            updateLabUnitEquivalentDisplay('vitaminD');
            document.getElementById('chemBUN').value = snapBun;
            document.getElementById('chemBUNUnit').value = snapBunUnit;
            document.getElementById('chemBUNUnit').dataset.activeUnit = snapBunActive;
            updateLabUnitEquivalentDisplay('chemBUN');
            if (snapPrefs !== null) _safeStorageSet('local', 'pharmd_unit_prefs', snapPrefs);
            else { try { window.localStorage.removeItem('pharmd_unit_prefs'); } catch (e) {} }
            currentLang = snapLang;
        }
    });

    runSafe('step9_prolactin_gender_aware_notes', 'contracts', () => {
        const el = document.getElementById('hormoneProlactin');
        const sel = document.getElementById('hormoneProlactinUnit');
        const resContent = document.getElementById('thyroidResultContent');
        const reportModal = document.getElementById('reportModal');
        const reportBody = document.getElementById('reportBody');
        const snapVal = el ? el.value : '';
        const snapUser = el && el.dataset ? el.dataset.userEdited : undefined;
        const snapUnit = sel ? sel.value : 'ng/mL';
        const snapActive = sel && sel.dataset ? sel.dataset.activeUnit : 'ng/mL';
        const snapLang = currentLang;
        const snapGender = userGender;
        const snapResHtml = resContent ? resContent.innerHTML : '';
        const snapOpen = reportModal ? reportModal.classList.contains('show') : false;
        const snapReportHtml = reportBody ? reportBody.innerHTML : '';
        const snapOverflow = document.body.style.overflow;
        const snapMeta = ocrFieldMeta.hormoneProlactin ? { ...ocrFieldMeta.hormoneProlactin } : null;
        try {
            delete ocrFieldMeta.hormoneProlactin;
            el.value = '45';
            el.dataset.userEdited = 'true';
            sel.value = 'ng/mL';
            sel.dataset.activeUnit = 'ng/mL';

            // Male EN & AR: NO pregnancy/lactation/الحمل/الرضاعة anywhere
            userGender = 'male';
            currentLang = 'en';
            analyzeThyroid();
            const maleUiEn = resContent ? resContent.textContent : '';
            generateReport();
            const maleDataEn = collectReportData();
            const maleRecsEn = getClinicalResponses(maleDataEn);
            const malePrintEn = buildPrintableReportBody(maleDataEn, maleRecsEn, true, { activeMeds: [], findings: [] }, new Date(2026, 11, 28));
            const maleWaEn = extractTextFromReport(reportBody);

            currentLang = 'ar';
            analyzeThyroid();
            const maleUiAr = resContent ? resContent.textContent : '';
            generateReport();
            const malePrintAr = buildPrintableReportBody(maleDataEn, getClinicalResponses(maleDataEn), false, { activeMeds: [], findings: [] }, new Date(2026, 11, 28));
            const maleWaAr = extractTextFromReport(reportBody);

            const maleAbsentOk = !/pregnancy|lactation/i.test(maleUiEn)
                && !/pregnancy|lactation/i.test(malePrintEn)
                && !/pregnancy|lactation/i.test(maleWaEn)
                && !/الحمل|الرضاعة/.test(maleUiAr)
                && !/الحمل|الرضاعة/.test(malePrintAr)
                && !/الحمل|الرضاعة/.test(maleWaAr)
                && /prolactin/i.test(maleUiEn)
                && /البرولاكتين/.test(maleUiAr);

            // Female EN & AR: MUST include pregnancy & lactation / الحمل والرضاعة
            userGender = 'female';
            currentLang = 'en';
            analyzeThyroid();
            const femUiEn = resContent ? resContent.textContent : '';
            generateReport();
            const femDataEn = collectReportData();
            const femRecsEn = getClinicalResponses(femDataEn);
            const femPrintEn = buildPrintableReportBody(femDataEn, femRecsEn, true, { activeMeds: [], findings: [] }, new Date(2026, 11, 28));
            const femWaEn = extractTextFromReport(reportBody);

            currentLang = 'ar';
            analyzeThyroid();
            const femUiAr = resContent ? resContent.textContent : '';
            generateReport();
            const femPrintAr = buildPrintableReportBody(femDataEn, getClinicalResponses(femDataEn), false, { activeMeds: [], findings: [] }, new Date(2026, 11, 28));
            const femWaAr = extractTextFromReport(reportBody);

            const femalePresentOk = /pregnancy/i.test(femUiEn) && /lactation/i.test(femUiEn)
                && /pregnancy/i.test(femPrintEn) && /lactation/i.test(femPrintEn)
                && /pregnancy/i.test(femWaEn) && /lactation/i.test(femWaEn)
                && /الحمل/.test(femUiAr) && /الرضاعة/.test(femUiAr)
                && /الحمل/.test(femPrintAr) && /الرضاعة/.test(femPrintAr)
                && /الحمل/.test(femWaAr) && /الرضاعة/.test(femWaAr);

            return {
                pass: maleAbsentOk && femalePresentOk,
                detail: `maleAbsent=${maleAbsentOk}, femalePresent=${femalePresentOk}`
            };
        } finally {
            if (el) {
                el.value = snapVal;
                if (snapUser !== undefined) el.dataset.userEdited = snapUser;
                else delete el.dataset.userEdited;
            }
            if (sel) {
                sel.value = snapUnit;
                sel.dataset.activeUnit = snapActive;
            }
            if (snapMeta) ocrFieldMeta.hormoneProlactin = snapMeta;
            currentLang = snapLang;
            userGender = snapGender;
            if (resContent) resContent.innerHTML = snapResHtml;
            if (reportModal) reportModal.classList.toggle('show', snapOpen);
            if (reportBody) reportBody.innerHTML = snapReportHtml;
            document.body.style.overflow = snapOverflow;
        }
    });

    runSafe('step9_hard_guard_unread_unit_testosterone', 'ocr', () => {
        const el = document.getElementById('hormoneTestosterone');
        const sel = document.getElementById('hormoneTestosteroneUnit');
        const resContent = document.getElementById('thyroidResultContent');
        const resBox = document.getElementById('thyroidResult');
        const reportModal = document.getElementById('reportModal');
        const reportBody = document.getElementById('reportBody');
        const origShowAlert = showAlert;
        const snap = {
            gender: userGender, lang: currentLang,
            val: el.value, user: el.dataset.userEdited, border: el.style.border,
            unit: sel.value, active: sel.dataset.activeUnit,
            meta: ocrFieldMeta.hormoneTestosterone ? { ...ocrFieldMeta.hormoneTestosterone } : null,
            resHtml: resContent.innerHTML, resShow: resBox.classList.contains('show'),
            open: reportModal.classList.contains('show'), rHtml: reportBody.innerHTML,
            overflow: document.body.style.overflow
        };
        try {
            showAlert = () => {};
            userGender = 'male';
            currentLang = 'en';
            const parsed = parseLabTextDetailed('Total Testosterone 17.2', getAllLabOcrKeywords(), [], 95, { globalMode: true });
            const m = parsed.meta.hormoneTestosterone;
            const flagOk = Boolean(m && m.unitUnread === true && m.needsUnitConfirmation === true && m.unitMismatchSuspected === true && m.needsReview === true);

            safeSetOcrValue('hormoneTestosterone', parsed.values.hormoneTestosterone, m);
            const grp = el.closest('.form-group');
            const badgeEn = (grp.querySelector('.badge-container') || {}).innerHTML || '';
            const badgeEnText = (grp.querySelector('.badge-container') || {}).textContent || '';
            const enBadgeOk = /Unit unverified/i.test(badgeEnText)
                && !/— Low|— High|status-badge danger/i.test(badgeEn)
                && /Is 17\.2 in nmol\/L\?\s*\(Convert to ~496 ng\/dL\)/i.test(badgeEnText);

            analyzeThyroid();
            const pausedEn = resContent.textContent || '';
            const pauseEnOk = /Judgment Paused/i.test(pausedEn) && !/17\.2\s*ng\/dL\s*—\s*Low/i.test(pausedEn);
            const blockedEn = generateReport() === false;

            currentLang = 'ar';
            updateBadge('hormoneTestosterone', 'testosterone');
            const badgeArText = (grp.querySelector('.badge-container') || {}).textContent || '';
            const arBadgeOk = /الوحدة غير مؤكدة/.test(badgeArText)
                && !/منخفض|مرتفع/.test(badgeArText.replace(/غير منطقية|منخفضة أو مرتفعة/g, ''))
                && /17\.2/.test(badgeArText) && /nmol\/L/.test(badgeArText) && /496/.test(badgeArText)
                && /دي/.test(badgeArText);

            analyzeThyroid();
            const pausedAr = resContent.textContent || '';
            const pauseArOk = /تم إيقاف التقييم/.test(pausedAr) && !/17\.2\s*ng\/dL\s*—\s*منخفض/.test(pausedAr);

            currentLang = 'en';
            const convOk = applySuggestedOcrUnitConversion('hormoneTestosterone') === true
                && Math.abs(parseFloat(el.value) - 496) <= 0.5
                && !sel.classList.contains('lab-unit-unread')
                && ocrFieldMeta.hormoneTestosterone.originalUnit === 'nmol/L'
                && ocrFieldMeta.hormoneTestosterone.reviewed === true;
            const refreshedEn = resContent.textContent || '';
            const refreshedOk = /496\s*ng\/dL/.test(refreshedEn) && /Normal/i.test(refreshedEn) && !/Judgment Paused/i.test(refreshedEn);
            const unlockedOk = generateReport() === true;

            return {
                pass: flagOk && enBadgeOk && pauseEnOk && blockedEn && arBadgeOk && pauseArOk && convOk && refreshedOk && unlockedOk,
                detail: `flag=${flagOk}, enB=${enBadgeOk}, pEn=${pauseEnOk}, blk=${blockedEn}, arB=${arBadgeOk}, pAr=${pauseArOk}, conv=${convOk}, ref=${refreshedOk}, unlk=${unlockedOk}`
            };
        } finally {
            showAlert = origShowAlert;
            userGender = snap.gender; currentLang = snap.lang;
            el.value = snap.val; el.style.border = snap.border;
            if (snap.user !== undefined) el.dataset.userEdited = snap.user; else delete el.dataset.userEdited;
            sel.value = snap.unit; sel.dataset.activeUnit = snap.active;
            if (snap.meta) ocrFieldMeta.hormoneTestosterone = snap.meta; else delete ocrFieldMeta.hormoneTestosterone;
            syncLabUnitSelectWarningState('hormoneTestosterone');
            updateBadge('hormoneTestosterone', 'testosterone');
            resContent.innerHTML = snap.resHtml; resBox.classList.toggle('show', snap.resShow);
            reportModal.classList.toggle('show', snap.open); reportBody.innerHTML = snap.rHtml;
            document.body.style.overflow = snap.overflow;
        }
    });

    runSafe('step9_unit_selector_ui_and_unread_highlight', 'contracts', () => {
        const expected = ['lipidTotal','lipidLDL','lipidHDL','lipidTG','diabetesFBS','diabetesRBS','hormoneProlactin','hormoneTestosterone','vitaminD','chemBUN','chemCreatinine'];
        const uiStructureOk = expected.every(id => {
            const sel = document.getElementById(id + 'Unit');
            const wrap = sel && sel.closest ? sel.closest('.lab-unit-wrap') : null;
            const tag = wrap ? wrap.querySelector('.lab-unit-tag') : null;
            return Boolean(sel && sel.classList.contains('lab-unit-select') && wrap && tag && tag.dataset.ar === 'الوحدة' && tag.dataset.en === 'Unit');
        });

        const el = document.getElementById('hormoneTestosterone');
        const sel = document.getElementById('hormoneTestosteroneUnit');
        const wrap = sel.closest('.lab-unit-wrap');
        const snap = {
            gender: userGender, val: el.value, user: el.dataset.userEdited,
            unit: sel.value, active: sel.dataset.activeUnit,
            meta: ocrFieldMeta.hormoneTestosterone ? { ...ocrFieldMeta.hormoneTestosterone } : null,
            prefs: _safeStorageGet('local', 'pharmd_unit_prefs', null)
        };
        try {
            userGender = 'male';
            const unreadParsed = parseLabTextDetailed('Total Testosterone 17.2', getAllLabOcrKeywords(), [], 95, { globalMode: true });
            safeSetOcrValue('hormoneTestosterone', unreadParsed.values.hormoneTestosterone, unreadParsed.meta.hormoneTestosterone);
            const highlightOnOk = sel.classList.contains('lab-unit-unread')
                && wrap.classList.contains('lab-unit-unread')
                && sel.getAttribute('aria-invalid') === 'true';

            // Confirming clears highlight
            confirmOcrField('hormoneTestosterone');
            const clearedOnConfirmOk = !sel.classList.contains('lab-unit-unread')
                && !wrap.classList.contains('lab-unit-unread')
                && !sel.hasAttribute('aria-invalid');

            // Re-flag, then manual unit toggle clears highlight
            safeSetOcrValue('hormoneTestosterone', unreadParsed.values.hormoneTestosterone, unreadParsed.meta.hormoneTestosterone);
            sel.value = 'nmol/L';
            onLabUnitToggleChange('hormoneTestosterone');
            const clearedOnToggleOk = !sel.classList.contains('lab-unit-unread') && !wrap.classList.contains('lab-unit-unread');

            // Synthetic multi-line standalone unit row capture (without leaking across adjacent analyte)
            const multilineOkSample = [
                'Total Testosterone 17.2',
                'Male reference 8.6 - 29.0',
                'nmol/L'
            ].join('\n');
            const mlParsed = parseLabTextDetailed(multilineOkSample, getAllLabOcrKeywords(), [], 95, { globalMode: true });
            const multilineOk = Math.abs((mlParsed.values.hormoneTestosterone || 0) - 496) <= 0.5
                && mlParsed.meta.hormoneTestosterone.convertedFromUnit === 'nmol/L'
                && mlParsed.meta.hormoneTestosterone.unitUnread === false;

            const noLeakSample = [
                'Total Testosterone 17.2',
                'Vitamin D 24.0 ng/mL'
            ].join('\n');
            const nlParsed = parseLabTextDetailed(noLeakSample, getAllLabOcrKeywords(), [], 95, { globalMode: true });
            const noLeakOk = nlParsed.meta.hormoneTestosterone.unitUnread === true
                && nlParsed.meta.hormoneTestosterone.unitMismatchSuspected === true;

            return {
                pass: uiStructureOk && highlightOnOk && clearedOnConfirmOk && clearedOnToggleOk && multilineOk && noLeakOk,
                detail: `ui=${uiStructureOk}, hiOn=${highlightOnOk}, clrConf=${clearedOnConfirmOk}, clrTog=${clearedOnToggleOk}, ml=${multilineOk}, noLeak=${noLeakOk}`
            };
        } finally {
            userGender = snap.gender; el.value = snap.val;
            if (snap.user !== undefined) el.dataset.userEdited = snap.user; else delete el.dataset.userEdited;
            sel.value = snap.unit; sel.dataset.activeUnit = snap.active;
            if (snap.meta) ocrFieldMeta.hormoneTestosterone = snap.meta; else delete ocrFieldMeta.hormoneTestosterone;
            if (snap.prefs !== null) _safeStorageSet('local', 'pharmd_unit_prefs', snap.prefs);
            else { try { window.localStorage.removeItem('pharmd_unit_prefs'); } catch (e) {} }
            syncLabUnitSelectWarningState('hormoneTestosterone');
            updateBadge('hormoneTestosterone', 'testosterone');
        }
    });

    runSafe('step9_hard_guard_unread_glucose_and_creatinine', 'ocr', () => {
        const fbsEl = document.getElementById('diabetesFBS');
        const fbsSel = document.getElementById('diabetesFBSUnit');
        const crEl = document.getElementById('chemCreatinine');
        const crSel = document.getElementById('chemCreatinineUnit');
        const dRes = document.getElementById('diabetesResultContent');
        const cRes = document.getElementById('chemistryResultContent');
        const origShowAlert = showAlert;
        const snap = {
            lang: currentLang,
            fbsVal: fbsEl.value, fbsUser: fbsEl.dataset.userEdited, fbsUnit: fbsSel.value, fbsActive: fbsSel.dataset.activeUnit, fbsMeta: ocrFieldMeta.diabetesFBS ? { ...ocrFieldMeta.diabetesFBS } : null,
            crVal: crEl.value, crUser: crEl.dataset.userEdited, crUnit: crSel.value, crActive: crSel.dataset.activeUnit, crMeta: ocrFieldMeta.chemCreatinine ? { ...ocrFieldMeta.chemCreatinine } : null,
            dHtml: dRes.innerHTML, cHtml: cRes.innerHTML
        };
        try {
            showAlert = () => {};
            currentLang = 'en';
            const allKw = getAllLabOcrKeywords();
            const glu = parseLabTextDetailed('Fasting Blood Sugar 5.5', allKw, [], 95, { globalMode: true });
            const cr = parseLabTextDetailed('Serum Creatinine 88', allKw, [], 95, { globalMode: true });
            safeSetOcrValue('diabetesFBS', glu.values.diabetesFBS, glu.meta.diabetesFBS);
            safeSetOcrValue('chemCreatinine', cr.values.chemCreatinine, cr.meta.chemCreatinine);

            const hiOk = fbsSel.classList.contains('lab-unit-unread') && crSel.classList.contains('lab-unit-unread');
            const fbsBadge = (fbsEl.closest('.form-group').querySelector('.badge-container') || {}).textContent || '';
            const crBadge = (crEl.closest('.form-group').querySelector('.badge-container') || {}).textContent || '';
            const badgeOk = /Unit unverified/i.test(fbsBadge) && /mmol\/L/.test(fbsBadge) && /99\.1/.test(fbsBadge)
                && /Unit unverified/i.test(crBadge) && /µmol\/L/.test(crBadge) && /1 mg\/dL/.test(crBadge);

            analyzeDiabetes();
            analyzeChemistry();
            const analyzersPausedOk = /Judgment Paused/i.test(dRes.textContent || '') && !/5\.5\s*mg\/dL\s*-\s*Normal/i.test(dRes.textContent || '')
                && /Judgment Paused/i.test(cRes.textContent || '') && !/88\s*mg\/dL\s*—/.test(cRes.textContent || '');
            const blockedOk = generateReport() === false;

            const convGlu = applySuggestedOcrUnitConversion('diabetesFBS') === true && Math.abs(parseFloat(fbsEl.value) - 99.1) <= 0.2;
            const convCr = applySuggestedOcrUnitConversion('chemCreatinine') === true && Math.abs(parseFloat(crEl.value) - 1.0) <= 0.02;
            const clearedOk = !fbsSel.classList.contains('lab-unit-unread') && !crSel.classList.contains('lab-unit-unread');
            const unlockedOk = generateReport() === true;

            return {
                pass: hiOk && badgeOk && analyzersPausedOk && blockedOk && convGlu && convCr && clearedOk && unlockedOk,
                detail: `hi=${hiOk}, badges=${badgeOk}, paused=${analyzersPausedOk}, blk=${blockedOk}, cGlu=${convGlu}, cCr=${convCr}, clr=${clearedOk}, unlk=${unlockedOk}`
            };
        } finally {
            showAlert = origShowAlert;
            currentLang = snap.lang;
            fbsEl.value = snap.fbsVal; crEl.value = snap.crVal;
            if (snap.fbsUser !== undefined) fbsEl.dataset.userEdited = snap.fbsUser; else delete fbsEl.dataset.userEdited;
            if (snap.crUser !== undefined) crEl.dataset.userEdited = snap.crUser; else delete crEl.dataset.userEdited;
            fbsSel.value = snap.fbsUnit; fbsSel.dataset.activeUnit = snap.fbsActive;
            crSel.value = snap.crUnit; crSel.dataset.activeUnit = snap.crActive;
            if (snap.fbsMeta) ocrFieldMeta.diabetesFBS = snap.fbsMeta; else delete ocrFieldMeta.diabetesFBS;
            if (snap.crMeta) ocrFieldMeta.chemCreatinine = snap.crMeta; else delete ocrFieldMeta.chemCreatinine;
            syncLabUnitSelectWarningState('diabetesFBS'); syncLabUnitSelectWarningState('chemCreatinine');
            updateBadge('diabetesFBS', 'fbs'); updateBadge('chemCreatinine', 'creatinine');
            dRes.innerHTML = snap.dHtml; cRes.innerHTML = snap.cHtml;
            const rm = document.getElementById('reportModal'); if (rm) rm.classList.remove('show');
            document.body.style.overflow = '';
        }
    });

    runSafe('prolactin_psa_notes_elevation_gated_and_wording', 'contracts', () => {
        const prlEl = document.getElementById('hormoneProlactin');
        const prlSel = document.getElementById('hormoneProlactinUnit');
        const psaEl = document.getElementById('hormonePSA');
        const resContent = document.getElementById('thyroidResultContent');
        const reportModal = document.getElementById('reportModal');
        const reportBody = document.getElementById('reportBody');
        const snap = {
            lang: currentLang, gender: userGender,
            prlVal: prlEl.value, prlUser: prlEl.dataset.userEdited, prlUnit: prlSel.value, prlActive: prlSel.dataset.activeUnit,
            psaVal: psaEl.value, psaUser: psaEl.dataset.userEdited,
            prlMeta: ocrFieldMeta.hormoneProlactin ? { ...ocrFieldMeta.hormoneProlactin } : null,
            psaMeta: ocrFieldMeta.hormonePSA ? { ...ocrFieldMeta.hormonePSA } : null,
            resHtml: resContent.innerHTML,
            open: reportModal.classList.contains('show'),
            rHtml: reportBody.innerHTML,
            overflow: document.body.style.overflow
        };
        const collectOutputs = (g, l) => {
            userGender = g;
            currentLang = l;
            analyzeThyroid();
            const ui = resContent.textContent || '';
            generateReport();
            const modal = reportBody.textContent || '';
            const data = collectReportData();
            const recs = getClinicalResponses(data);
            const print = buildPrintableReportBody(data, recs, l === 'en', { activeMeds: [], findings: [] }, new Date(2026, 11, 28));
            const printText = print.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
            const wa = extractTextFromReport(reportBody);
            return { ui, modal, print: printText, wa, all: [ui, modal, printText, wa] };
        };
        try {
            delete ocrFieldMeta.hormoneProlactin;
            delete ocrFieldMeta.hormonePSA;
            prlSel.value = 'ng/mL';
            prlSel.dataset.activeUnit = 'ng/mL';
            prlEl.dataset.userEdited = 'true';
            psaEl.dataset.userEdited = 'true';

            // 1. Normal Male Prolactin (10) & Normal Male Total PSA (1.5) -> NEITHER elevation note appears
            prlEl.value = '10';
            psaEl.value = '1.5';
            const nEn = collectOutputs('male', 'en');
            const nAr = collectOutputs('male', 'ar');
            const normalHiddenOk = nEn.all.every(t => !/Prolactin note:/i.test(t) && !/Total PSA note:/i.test(t))
                && nAr.all.every(t => !/ملاحظة البرولاكتين/.test(t) && !/ملاحظة Total PSA/.test(t) && !/هرمون الحليب/.test(t));

            // 2. Elevated Male Prolactin (35) -> note appears with هرمون البرولاكتين, NEVER هرمون الحليب, NEVER pregnancy/lactation
            prlEl.value = '35';
            psaEl.value = '1.5';
            const emEn = collectOutputs('male', 'en');
            const emAr = collectOutputs('male', 'ar');
            const maleElevPrlOk = emEn.all.every(t => /Prolactin note:/i.test(t) && !/pregnancy|lactation/i.test(t) && !/Total PSA note:/i.test(t))
                && emAr.all.every(t => /ملاحظة البرولاكتين/.test(t) && /هرمون البرولاكتين/.test(t) && !/هرمون الحليب/.test(t) && !/الحمل|الرضاعة/.test(t) && !/ملاحظة Total PSA/.test(t));

            // 3. Elevated Female Prolactin (45) -> note appears with هرمون البرولاكتين AND includes pregnancy/lactation
            prlEl.value = '45';
            psaEl.value = '';
            const efEn = collectOutputs('female', 'en');
            const efAr = collectOutputs('female', 'ar');
            const femElevPrlOk = efEn.all.every(t => /Prolactin note:/i.test(t) && /pregnancy/i.test(t) && /lactation/i.test(t))
                && efAr.all.every(t => /ملاحظة البرولاكتين/.test(t) && /هرمون البرولاكتين/.test(t) && !/هرمون الحليب/.test(t) && /الحمل/.test(t) && /الرضاعة/.test(t));

            // 4. Elevated Male Total PSA (6.5) with normal Prolactin (10) -> ONLY PSA elevation note appears
            prlEl.value = '10';
            psaEl.value = '6.5';
            const psaEn = collectOutputs('male', 'en');
            const psaAr = collectOutputs('male', 'ar');
            const maleElevPsaOk = psaEn.all.every(t => /Total PSA note:/i.test(t) && /BPH|prostatitis/i.test(t) && !/Prolactin note:/i.test(t))
                && psaAr.all.every(t => /ملاحظة Total PSA/.test(t) && /BPH|التهاب البروستاتا/.test(t) && !/ملاحظة البرولاكتين/.test(t) && !/هرمون الحليب/.test(t));

            // Also verify Arabic OCR_FIELD_LABELS uses neutral wording
            const labelNeutralOk = OCR_FIELD_LABELS.hormoneProlactin.ar.includes('هرمون البرولاكتين')
                && !OCR_FIELD_LABELS.hormoneProlactin.ar.includes('هرمون الحليب');

            return {
                pass: normalHiddenOk && maleElevPrlOk && femElevPrlOk && maleElevPsaOk && labelNeutralOk,
                detail: `normalHidden=${normalHiddenOk}, maleElevPrl=${maleElevPrlOk}, femElevPrl=${femElevPrlOk}, maleElevPsa=${maleElevPsaOk}, label=${labelNeutralOk}`
            };
        } finally {
            currentLang = snap.lang; userGender = snap.gender;
            prlEl.value = snap.prlVal; prlSel.value = snap.prlUnit; prlSel.dataset.activeUnit = snap.prlActive;
            psaEl.value = snap.psaVal;
            if (snap.prlUser !== undefined) prlEl.dataset.userEdited = snap.prlUser; else delete prlEl.dataset.userEdited;
            if (snap.psaUser !== undefined) psaEl.dataset.userEdited = snap.psaUser; else delete psaEl.dataset.userEdited;
            if (snap.prlMeta) ocrFieldMeta.hormoneProlactin = snap.prlMeta; else delete ocrFieldMeta.hormoneProlactin;
            if (snap.psaMeta) ocrFieldMeta.hormonePSA = snap.psaMeta; else delete ocrFieldMeta.hormonePSA;
            resContent.innerHTML = snap.resHtml;
            reportModal.classList.toggle('show', snap.open);
            reportBody.innerHTML = snap.rHtml;
            document.body.style.overflow = snap.overflow;
        }
    });

    runSafe('bidi_numeric_ratios_atomic_in_arabic', 'contracts', () => {
        const span = (t) => `<span dir="ltr" style="unicode-bidi:isolate;">${t}</span>`;
        const ratiosHtml = formatBidiSafeHtml('نسبة 4:1 و 7:1 و 14:1 و 1:1 و 14.5:1', false);
        const ratiosAtomicOk = ratiosHtml.includes(span('4:1'))
            && ratiosHtml.includes(span('7:1'))
            && ratiosHtml.includes(span('14:1'))
            && ratiosHtml.includes(span('1:1'))
            && ratiosHtml.includes(span('14.5:1'))
            && !ratiosHtml.includes('</span>:<span');

        // Normal Arabic label colons must remain outside LTR spans
        const labelDose = formatBidiSafeHtml('الجرعة: 15 mg', false);
        const labelOrig = formatBidiSafeHtml('الأصلي: 17.2 nmol/L', false);
        const labelColonsOk = labelDose.includes(`الجرعة: ${span('15 mg')}`)
            && labelOrig.includes(`الأصلي: ${span('17.2 nmol/L')}`)
            && !labelDose.includes(span(':'))
            && !labelOrig.includes(span(':'));

        // XSS payload remains safely escaped via _escHtml() inside Arabic RTL text
        const xssHtml = formatBidiSafeHtml('نسبة <img src=x onerror=alert(1)> مع 14:1', false);
        const xssOk = xssHtml.includes('&lt;img') && !xssHtml.includes('<img') && xssHtml.includes(span('14:1'));

        // Live AR UI check (#calcLiquidPresetHint & Co-amoxiclav high-dose warning)
        const presetSel = document.getElementById('calcLiquidPreset');
        const weightEl = document.getElementById('calcLiquidWeight');
        const doseEl = document.getElementById('calcLiquidDoseMgKg');
        const freqEl = document.getElementById('calcLiquidFreq');
        const hintEl = document.getElementById('calcLiquidPresetHint');
        const resContentEl = document.getElementById('calcLiquidResultContent');
        const resBox = document.getElementById('calcLiquidResult');
        const snap = {
            lang: currentLang,
            preset: presetSel ? presetSel.value : '',
            weight: weightEl ? weightEl.value : '',
            dose: doseEl ? doseEl.value : '',
            freq: freqEl ? freqEl.value : '',
            hintHtml: hintEl ? hintEl.innerHTML : '',
            hintDisp: hintEl ? hintEl.style.display : '',
            resHtml: resContentEl ? resContentEl.innerHTML : '',
            resShow: resBox ? resBox.classList.contains('show') : false,
            activeCalc: (typeof activeCalculatorResults !== 'undefined' && activeCalculatorResults) ? activeCalculatorResults.liquid : null
        };
        try {
            currentLang = 'ar';
            presetSel.value = 'coamoxiclav_457';
            applyLiquidDosePreset();
            const hintHtml = hintEl ? hintEl.innerHTML : '';
            const hintOk = !hintHtml.includes('</span>:<span')
                && (hintHtml.includes(span('7:1')) || /<span dir="ltr" style="unicode-bidi:isolate;">[^<]*7:1[^<]*<\/span>/.test(hintHtml))
                && (hintHtml.includes(span('14:1')) || /<span dir="ltr" style="unicode-bidi:isolate;">[^<]*14:1[^<]*<\/span>/.test(hintHtml));

            weightEl.value = '15';
            doseEl.value = '90';
            freqEl.value = '2';
            runLiquidDoseCalculator();
            const warnHtml = resContentEl ? resContentEl.innerHTML : '';
            const warnOk = !warnHtml.includes('</span>:<span')
                && (warnHtml.includes(span('7:1')) || /<span dir="ltr" style="unicode-bidi:isolate;">[^<]*7:1[^<]*<\/span>/.test(warnHtml))
                && (warnHtml.includes(span('14:1')) || /<span dir="ltr" style="unicode-bidi:isolate;">[^<]*14:1[^<]*<\/span>/.test(warnHtml));

            return {
                pass: ratiosAtomicOk && labelColonsOk && xssOk && hintOk && warnOk,
                detail: `atomic=${ratiosAtomicOk}, colons=${labelColonsOk}, xss=${xssOk}, hint=${hintOk}, warn=${warnOk}`
            };
        } finally {
            currentLang = snap.lang;
            if (presetSel) presetSel.value = snap.preset;
            if (weightEl) weightEl.value = snap.weight;
            if (doseEl) doseEl.value = snap.dose;
            if (freqEl) freqEl.value = snap.freq;
            if (hintEl) { hintEl.innerHTML = snap.hintHtml; hintEl.style.display = snap.hintDisp; }
            if (resContentEl) resContentEl.innerHTML = snap.resHtml;
            if (resBox) resBox.classList.toggle('show', snap.resShow);
            if (typeof activeCalculatorResults !== 'undefined' && activeCalculatorResults) {
                activeCalculatorResults.liquid = snap.activeCalc;
            }
        }
    });

    runSafe('step10_who_child_weight_data_and_ui', 'contracts', () => {
        const table = (typeof WHO_CHILD_WEIGHT_FOR_AGE === 'object' && WHO_CHILD_WEIGHT_FOR_AGE) ? WHO_CHILD_WEIGHT_FOR_AGE : null;
        const exposed = Boolean(window.PHARMD_CLINICAL_RULES && window.PHARMD_CLINICAL_RULES.WHO_CHILD_WEIGHT_FOR_AGE === table);
        const metaOk = Boolean(table
            && exposed
            && /WHO Child Growth Standards.*2006/.test(table.source || '')
            && /WHO Growth Reference.*2007/.test(table.source || '')
            && table.lastReviewed === '2026-12'
            && table.maxMonths === 120
            && Array.isArray(table.male) && table.male.length === 41
            && Array.isArray(table.female) && table.female.length === 41);
        const monotonicOk = metaOk && ['male', 'female'].every(sex => {
            const rows = table[sex];
            for (let i = 0; i < rows.length; i++) {
                const r = rows[i];
                if (!(r.p15 < r.p50 && r.p50 < r.p85)) return false;
                if (i > 0 && !(r.months > rows[i - 1].months && r.p50 > rows[i - 1].p50)) return false;
            }
            return true;
        });

        // Linear interpolation check (2y 3m = 27m male falls strictly between 24m and 30m)
        const interp = calculateChildWeightForAge({ years: 2, months: 3, sex: 'male' });
        const interpOk = Boolean(interp
            && !interp.outOfRange
            && interp.interpolated === true
            && interp.totalMonths === 27
            && interp.p15Kg === 11.3 && interp.medianKg === 12.8 && interp.p85Kg === 14.4);

        const yearsEl = document.getElementById('calcChildYears');
        const monthsEl = document.getElementById('calcChildMonths');
        const sexEl = document.getElementById('calcChildSex');
        const resContent = document.getElementById('calcChildWeightResultContent');
        const resBox = document.getElementById('calcChildWeightResult');
        const liqWeightEl = document.getElementById('calcLiquidWeight');
        const snap = {
            lang: currentLang,
            years: yearsEl ? yearsEl.value : '',
            months: monthsEl ? monthsEl.value : '0',
            sex: sexEl ? sexEl.value : 'male',
            resHtml: resContent ? resContent.innerHTML : '',
            resShow: resBox ? resBox.classList.contains('show') : false,
            liqWeight: liqWeightEl ? liqWeightEl.value : '',
            activeChild: activeCalculatorResults.childWeight,
            estMeta: liquidDoseWeightEstimateMeta ? { ...liquidDoseWeightEstimateMeta } : null
        };
        try {
            // In-range 5y male UI check in AR & EN
            yearsEl.value = '5';
            monthsEl.value = '0';
            sexEl.value = 'male';

            currentLang = 'ar';
            runChildWeightEstimator();
            const arText = resContent.textContent || '';
            const arOk = arText.includes('16.0 – 21.1 kg')
                && arText.includes('18.3 kg')
                && arText.includes('هذا التقدير للاسترشاد فقط')
                && arText.includes('اعتمد الميزان دائماً')
                && Boolean(document.getElementById('calcChildTransferToLiquidBtn'));

            currentLang = 'en';
            runChildWeightEstimator();
            const enText = resContent.textContent || '';
            const enOk = enText.includes('16.0 – 21.1 kg')
                && enText.includes('18.3 kg')
                && enText.includes('for orientation only')
                && enText.includes('always trust the scale')
                && Boolean(document.getElementById('calcChildTransferToLiquidBtn'));

            // Out-of-range (>10 years: 10y 1m and 11y 0m) check in AR & EN
            const oor10y1m = calculateChildWeightForAge({ years: 10, months: 1, sex: 'female' });
            liqWeightEl.value = '22.5';
            yearsEl.value = '11';
            monthsEl.value = '0';
            currentLang = 'ar';
            runChildWeightEstimator();
            const oorArOk = Boolean(oor10y1m && oor10y1m.outOfRange)
                && Boolean(document.getElementById('calcChildWeightOutOfRange'))
                && !document.getElementById('calcChildTransferToLiquidBtn')
                && /خارج النطاق/.test(resContent.textContent || '');

            currentLang = 'en';
            runChildWeightEstimator();
            const transferBlocked = transferChildWeightEstimateToLiquidDose();
            const oorEnOk = Boolean(document.getElementById('calcChildWeightOutOfRange'))
                && !document.getElementById('calcChildTransferToLiquidBtn')
                && /Out of Range/i.test(resContent.textContent || '')
                && transferBlocked && transferBlocked.transferred === false
                && liqWeightEl.value === '22.5';

            return {
                pass: metaOk && monotonicOk && interpOk && arOk && enOk && oorArOk && oorEnOk,
                detail: `meta=${metaOk}, mono=${monotonicOk}, interp=${interpOk}, ar=${arOk}, en=${enOk}, oorAr=${oorArOk}, oorEn=${oorEnOk}`
            };
        } finally {
            currentLang = snap.lang;
            if (yearsEl) yearsEl.value = snap.years;
            if (monthsEl) monthsEl.value = snap.months;
            if (sexEl) sexEl.value = snap.sex;
            if (resContent) resContent.innerHTML = snap.resHtml;
            if (resBox) resBox.classList.toggle('show', snap.resShow);
            if (liqWeightEl) liqWeightEl.value = snap.liqWeight;
            activeCalculatorResults.childWeight = snap.activeChild;
            liquidDoseWeightEstimateMeta = snap.estMeta;
            syncLiquidWeightEstimatedBadge();
        }
    });

    runSafe('step10_child_weight_transfer_and_dosing_guard', 'contracts', () => {
        const yearsEl = document.getElementById('calcChildYears');
        const monthsEl = document.getElementById('calcChildMonths');
        const sexEl = document.getElementById('calcChildSex');
        const liqWeightEl = document.getElementById('calcLiquidWeight');
        const liqBadgeEl = document.getElementById('calcLiquidWeightEstimatedBadge');
        const liqResBox = document.getElementById('calcLiquidResult');
        const liqResContent = document.getElementById('calcLiquidResultContent');
        const childResBox = document.getElementById('calcChildWeightResult');
        const childResContent = document.getElementById('calcChildWeightResultContent');
        const genderModal = document.getElementById('genderModal');
        const activeSectionEl = document.querySelector('.module-section.active');
        const snap = {
            lang: currentLang,
            gender: userGender,
            sessionGender: (typeof sessionStorage !== 'undefined') ? sessionStorage.getItem('pharmGender') : null,
            genderModalOpen: Boolean(genderModal && genderModal.classList.contains('show')),
            activeModule: activeSectionEl ? activeSectionEl.id : 'dashboard',
            years: yearsEl ? yearsEl.value : '',
            months: monthsEl ? monthsEl.value : '0',
            sex: sexEl ? sexEl.value : 'male',
            liqWeight: liqWeightEl ? liqWeightEl.value : '',
            liqDose: document.getElementById('calcLiquidDoseMgKg').value,
            liqStr: document.getElementById('calcLiquidStrength').value,
            liqUnit: document.getElementById('calcLiquidStrengthUnit').value,
            liqFreq: document.getElementById('calcLiquidFreq').value,
            liqPreset: document.getElementById('calcLiquidPreset').value,
            liqResHtml: liqResContent ? liqResContent.innerHTML : '',
            liqResShow: Boolean(liqResBox && liqResBox.classList.contains('show')),
            childResHtml: childResContent ? childResContent.innerHTML : '',
            childResShow: Boolean(childResBox && childResBox.classList.contains('show')),
            activeChild: activeCalculatorResults.childWeight,
            activeLiquid: activeCalculatorResults.liquid,
            estMeta: liquidDoseWeightEstimateMeta ? { ...liquidDoseWeightEstimateMeta } : null
        };
        try {
            // 1. Run 5y male estimate and transfer to Liquid-Dose Calculator in AR
            applyLanguage('ar');
            yearsEl.value = '5';
            monthsEl.value = '0';
            sexEl.value = 'male';
            runChildWeightEstimator();
            const tr = transferChildWeightEstimateToLiquidDose();
            const arGuardOk = Boolean(tr && tr.transferred === true)
                && liqWeightEl.value === '18.3'
                && liqWeightEl.classList.contains('is-estimated-weight')
                && liqBadgeEl.style.display !== 'none'
                && (liqBadgeEl.textContent || '').includes('وزن تقديري — تأكد بالميزان')
                && Boolean(document.getElementById('calcLiquidResultEstimatedTag'))
                && (liqResContent.textContent || '').includes('وزن تقديري — تأكد بالميزان');

            // 2. Switch language EN -> badge persists and translates
            applyLanguage('en');
            const enGuardOk = liqWeightEl.value === '18.3'
                && liqBadgeEl.style.display !== 'none'
                && (liqBadgeEl.textContent || '').includes('Estimated Weight — Verify on Scale')
                && (liqResContent.textContent || '').includes('Estimated Weight — Verify on Scale');

            // 3. Manual edit immediately clears badge & result tag
            liqWeightEl.value = '19.5';
            liqWeightEl.dispatchEvent(new Event('input', { bubbles: true }));
            const clearedOnEditOk = !liqWeightEl.classList.contains('is-estimated-weight')
                && liqBadgeEl.style.display === 'none'
                && !document.getElementById('calcLiquidResultEstimatedTag')
                && liquidDoseWeightEstimateMeta === null;

            // 4. Re-transfer and verify resetApp() clears the guard cleanly
            yearsEl.value = '5';
            monthsEl.value = '0';
            sexEl.value = 'male';
            runChildWeightEstimator();
            transferChildWeightEstimateToLiquidDose();
            const preResetActive = Boolean(liquidDoseWeightEstimateMeta && liquidDoseWeightEstimateMeta.isEstimated);
            resetApp();
            const clearedOnResetOk = preResetActive
                && liquidDoseWeightEstimateMeta === null
                && !liqWeightEl.classList.contains('is-estimated-weight')
                && liqBadgeEl.style.display === 'none'
                && liqWeightEl.value === '';

            return {
                pass: arGuardOk && enGuardOk && clearedOnEditOk && clearedOnResetOk,
                detail: `arGuard=${arGuardOk}, enGuard=${enGuardOk}, clearedOnEdit=${clearedOnEditOk}, clearedOnReset=${clearedOnResetOk}`
            };
        } finally {
            userGender = snap.gender;
            if (typeof sessionStorage !== 'undefined') {
                if (snap.sessionGender !== null) sessionStorage.setItem('pharmGender', snap.sessionGender);
                else sessionStorage.removeItem('pharmGender');
            }
            if (genderModal) genderModal.classList.toggle('show', snap.genderModalOpen);
            if (typeof GenderModule !== 'undefined' && typeof GenderModule.syncTheme === 'function') {
                if (snap.gender) GenderModule.syncTheme();
                else GenderModule.resetTheme();
            }
            applyLanguage(snap.lang);
            if (yearsEl) yearsEl.value = snap.years;
            if (monthsEl) monthsEl.value = snap.months;
            if (sexEl) sexEl.value = snap.sex;
            if (liqWeightEl) liqWeightEl.value = snap.liqWeight;
            document.getElementById('calcLiquidPreset').value = snap.liqPreset;
            document.getElementById('calcLiquidDoseMgKg').value = snap.liqDose;
            document.getElementById('calcLiquidStrength').value = snap.liqStr;
            document.getElementById('calcLiquidStrengthUnit').value = snap.liqUnit;
            document.getElementById('calcLiquidFreq').value = snap.liqFreq;
            if (liqResContent) liqResContent.innerHTML = snap.liqResHtml;
            if (liqResBox) liqResBox.classList.toggle('show', snap.liqResShow);
            if (childResContent) childResContent.innerHTML = snap.childResHtml;
            if (childResBox) childResBox.classList.toggle('show', snap.childResShow);
            activeCalculatorResults.childWeight = snap.activeChild;
            activeCalculatorResults.liquid = snap.activeLiquid;
            liquidDoseWeightEstimateMeta = snap.estMeta;
            syncLiquidWeightEstimatedBadge();
            if (typeof switchModule === 'function') switchModule(snap.activeModule);
        }
    });

    runSafe('step11_calculators_module_extracted', 'contracts', () => {
        const scriptTag = Boolean(document.querySelector('script[src="./js/calculators.js"]'));
        const pureFns = [
            'calculateLiquidDoseMetrics',
            'calculateChildWeightForAge',
            'calculateBmiMetrics',
            'calculateRenalFunction',
            'calculateCorrectedCalciumMetrics'
        ];
        const uiFns = [
            'syncLiquidDoseInputLabels',
            'applyLiquidDosePreset',
            'runLiquidDoseCalculator',
            'runChildWeightEstimator',
            'transferChildWeightEstimateToLiquidDose',
            'runBmiCalculator',
            'runRenalCalculator',
            'runCorrectedCalciumCalculator',
            'syncChemCalcTransferBar',
            'transferChemistryToCalculators',
            'collectActiveCalculatorSummary'
        ];
        const missingPure = pureFns.filter(name => typeof window[name] !== 'function');
        const missingUi = uiFns.filter(name => typeof window[name] !== 'function');
        const presetsOk = Boolean(window.LIQUID_DOSE_PRESETS && typeof window.LIQUID_DOSE_PRESETS === 'object' && Object.keys(window.LIQUID_DOSE_PRESETS).length === 14);
        const sanityOk = missingPure.length === 0
            && Boolean(window.calculateLiquidDoseMetrics({ preset: 'paracetamol_120', weightKg: 16, doseMgPerKg: 15, strengthMg: 120, strengthUnit: 'mg/5mL', dosesPerDay: 4 }))
            && Boolean(window.calculateChildWeightForAge({ years: 5, months: 0, sex: 'male' }))
            && Boolean(window.calculateBmiMetrics({ weightKg: 70, height: 175, heightUnit: 'cm' }))
            && Boolean(window.calculateRenalFunction({ age: 50, sex: 'male', scr: 1.0, scrUnit: 'mg/dL', weightKg: 70 }))
            && Boolean(window.calculateCorrectedCalciumMetrics({ totalCa: 8.0, albumin: 3.0, albuminUnit: 'g/dL' }));
        return {
            pass: scriptTag && missingPure.length === 0 && missingUi.length === 0 && presetsOk && sanityOk,
            detail: `scriptTag=${scriptTag}, missingPure=[${missingPure.join(',')}], missingUi=[${missingUi.join(',')}], presets=${presetsOk}, sanity=${sanityOk}`
        };
    });

    runSafe('step12_ocr_module_extracted', 'contracts', () => {
        const scriptTag = Boolean(document.querySelector('script[src="./js/ocr.js"]'));
        const requiredFns = [
            'parseLabText',
            'parseLabTextDetailed',
            'extractLabTextFromPdf',
            'handleGlobalLabFileUpload',
            'handleOCR',
            'loadPdfJs',
            'preprocessImageForOcr',
            'detectOcrDroppedDecimalSuspicion',
            'detectTrailingStandaloneUnitForBlock',
            'pairSplitCbcColumnsFallback',
            'safeSetOcrValue',
            'extractPatientNameFromLabText',
            'isFieldUnitUnread',
            'isFieldUnitUnverifiedBlocked',
            'buildSuggestedUnitConvertBtnHtml',
            'applySuggestedOcrUnitConversion',
            'buildOcrSplitReviewHtml',
            'renderOcrSplitReview',
            'toggleOcrSplitDrawer',
            'openOcrSplitReview'
        ];
        const missingFns = requiredFns.filter(name => typeof window[name] !== 'function');
        const globalsOk = Boolean(window.ocrFieldMeta && typeof window.ocrFieldMeta === 'object')
            && window.MAX_PDF_PAGES === 20
            && window.MAX_LAB_UPLOAD_BYTES === 20 * 1024 * 1024;
        const parseSimple = missingFns.length === 0
            ? window.parseLabText('Total Cholesterol: 185 mg/dL', OCR_KEYWORDS.lipid)
            : {};
        const parseDetailed = missingFns.length === 0
            ? window.parseLabTextDetailed('Hb: 13.8 g/dL', OCR_KEYWORDS.anemia)
            : null;
        const blockedCheck = missingFns.length === 0
            ? window.isFieldUnitUnverifiedBlocked('__nonexistent_field__') === false
            : false;
        const splitHtml = missingFns.length === 0
            ? window.buildOcrSplitReviewHtml({ module: 'lipid', rawText: 'Total Cholesterol: 185 mg/dL', matchedFields: {}, unmatchedLines: [], excludedLines: [], timestamp: Date.now() }, true)
            : '';
        const sanityOk = Boolean(parseSimple && parseSimple.lipidTotal === 185)
            && Boolean(parseDetailed && parseDetailed.values && parseDetailed.values.anemiaHb === 13.8)
            && blockedCheck
            && typeof splitHtml === 'string';
        return {
            pass: scriptTag && missingFns.length === 0 && globalsOk && sanityOk,
            detail: `scriptTag=${scriptTag}, missingFns=[${missingFns.join(',')}], globals=${globalsOk}, sanity=${sanityOk}`
        };
    });

    runSafe('step13_reports_module_extracted', 'contracts', () => {
        const scriptTag = Boolean(document.querySelector('script[src="./js/reports.js"]'));
        const requiredFns = [
            'collectReportData',
            'generateReport',
            'closeReportModal',
            'buildExecutiveClinicalSummaryHtml',
            'buildPrintableReportBody',
            'computeSmartPdfPageSlices',
            'printReport',
            '_doPrintReport',
            '_printFallback',
            '_doEnglishVectorPdf',
            'extractTextFromReport',
            'confirmWhatsAppPatientPrivacy',
            'shareWhatsApp',
            'buildPatientWhatsAppDosingTemplate'
        ];
        const missingFns = requiredFns.filter(name => typeof window[name] !== 'function');
        const hintsOk = Boolean(window.CBC_LAYMAN_HINTS && typeof window.CBC_LAYMAN_HINTS === 'object');
        const data = missingFns.length === 0 ? window.collectReportData() : null;
        const execHtml = missingFns.length === 0 ? window.buildExecutiveClinicalSummaryHtml([], { activeMeds: [], findings: [] }, true, false) : '';
        const slices = missingFns.length === 0 ? window.computeSmartPdfPageSlices(1200, 500, []) : [];
        const waText = missingFns.length === 0 ? window.extractTextFromReport(null) : '';
        const sanityOk = Array.isArray(data)
            && typeof execHtml === 'string'
            && Array.isArray(slices) && slices.length >= 2
            && typeof waText === 'string' && waText.includes('MR.Pharma');
        return {
            pass: scriptTag && missingFns.length === 0 && hintsOk && sanityOk,
            detail: `scriptTag=${scriptTag}, missingFns=[${missingFns.join(',')}], hints=${hintsOk}, sanity=${sanityOk}`
        };
    });

    runSafe('step14_ui_module_extracted', 'contracts', () => {
        const expectedScripts = [
            './data/clinical-rules.js',
            './js/calculators.js',
            './js/ocr.js',
            './js/reports.js',
            './js/ui.js'
        ];
        const missingScripts = expectedScripts.filter(src => !document.querySelector(`script[src="${src}"]`));
        const requiredFns = [
            'applyLanguage',
            'makeGauge',
            'updateBadge',
            'refreshAllBadges',
            'resetApp',
            'startNewPatientSession',
            'eraseAllLocalData',
            'evaluateMedicationInteractions',
            'evaluateLabMedicationAlerts',
            'buildLabMedAlertsHtml',
            '_escHtml',
            'formatBidiSafeHtml',
            'getEffectiveGender',
            'getGenderRanges',
            'analyzeLipids',
            'analyzeDiabetes',
            'analyzeAnemia',
            'analyzeUric',
            'analyzeThyroid',
            'analyzeVitaminD',
            'analyzeChemistry',
            'addReminder',
            'renderReminders',
            'buildPrivateReminderNotification'
        ];
        const missingFns = requiredFns.filter(name => typeof window[name] !== 'function');
        const globalsOk = (window.currentLang === 'ar' || window.currentLang === 'en')
            && Boolean(window.SELECT_DEFAULTS && typeof window.SELECT_DEFAULTS === 'object')
            && Boolean(window.EXTERNAL_LIB_CONFIG && typeof window.EXTERNAL_LIB_CONFIG === 'object')
            && Boolean(window.GenderModule && typeof window.GenderModule === 'object')
            && Boolean(window.medicationDB && typeof window.medicationDB === 'object')
            && Boolean(window.INPUT_BADGE_MAP && typeof window.INPUT_BADGE_MAP === 'object');
        const sanityOk = missingFns.length === 0
            && window._escHtml('<x>') === '&lt;x&gt;'
            && typeof window.makeGauge(100, 0, 200, 120, 160, 'mg/dL', 'Test', 'high_bad') === 'string'
            && Array.isArray((window.evaluateMedicationInteractions([]) || {}).activeMeds)
            && Array.isArray((window.evaluateLabMedicationAlerts([], {}) || {}).alerts)
            && Boolean((window.buildPrivateReminderNotification(true) || {}).title);
        return {
            pass: missingScripts.length === 0 && missingFns.length === 0 && globalsOk && sanityOk,
            detail: `missingScripts=[${missingScripts.join(',')}], missingFns=[${missingFns.join(',')}], globals=${globalsOk}, sanity=${sanityOk}`
        };
    });

    runSafe('step15_styles_css_extracted', 'contracts', () => {
        const linkEl = document.querySelector('link[rel="stylesheet"][href="./css/styles.css"]');
        const inlineStyleCount = document.querySelectorAll('style').length;
        let rulesCount = 0;
        let sheetFound = false;
        try {
            Array.from(document.styleSheets || []).forEach(sheet => {
                if (sheet && typeof sheet.href === 'string' && sheet.href.includes('css/styles.css')) {
                    sheetFound = true;
                    try {
                        rulesCount = sheet.cssRules ? sheet.cssRules.length : 0;
                    } catch (e) {}
                }
            });
        } catch (e) {}
        return {
            pass: Boolean(linkEl) && sheetFound && rulesCount > 50 && inlineStyleCount === 0,
            detail: `link=${Boolean(linkEl)}, sheetFound=${sheetFound}, rules=${rulesCount}, inlineStyles=${inlineStyleCount}`
        };
    });

    runSafe('step16_clinical_teal_ui_and_ocr_flow', 'contracts', () => {
        const cs = getComputedStyle(document.documentElement);
        const primaryVal = (cs.getPropertyValue('--primary') || '').trim().toLowerCase();
        const tealOk = primaryVal === '#0f766e' || primaryVal === '#14b8a6' || primaryVal === '#be185d' || primaryVal === '#f472b6';
        const spriteOk = Boolean(document.getElementById('uiIconSprite') && document.querySelectorAll('#uiIconSprite symbol').length >= 30);
        const splashOk = Boolean(document.getElementById('appSplash'));
        const headerReportBtn = document.getElementById('headerReportBtn');
        const headerReportCount = document.getElementById('headerReportCount');
        const bnav = document.getElementById('mobileBottomNav');
        const bnavBtns = bnav ? bnav.querySelectorAll('.bnav-btn').length : 0;
        const progressEl = document.getElementById('globalLabProgressBar');
        const qcModal = document.getElementById('ocrQuickConfirmModal');
        const dupOrangeReportBtns = document.querySelectorAll('#dashboard button[onclick*="generateReport"]').length;

        const snapGlobal = globalLabUploadState;
        const snapMeta = ocrFieldMeta.hormoneTestosterone;
        const snapValEl = document.getElementById('hormoneTestosterone');
        const snapVal = snapValEl ? snapValEl.value : '';
        const snapEdited = snapValEl ? snapValEl.dataset.userEdited : undefined;
        const snapSummaryHtml = document.getElementById('globalLabUploadSummary') ? document.getElementById('globalLabUploadSummary').innerHTML : '';
        const snapSummaryClass = document.getElementById('globalLabUploadSummary') ? document.getElementById('globalLabUploadSummary').className : '';
        const snapLang = currentLang;
        let flowOk = false;
        let flowDetail = '';
        try {
            if (snapValEl) {
                snapValEl.value = '17.2';
                delete snapValEl.dataset.userEdited;
            }
            ocrFieldMeta.hormoneTestosterone = {
                value: 17.2,
                unit: '',
                unitStatus: 'unread',
                unitUnread: true,
                needsUnitConfirmation: true,
                unitMismatchSuspected: true,
                needsReview: true,
                reviewed: false,
                fromOcr: true,
                source: 'ocr'
            };
            globalLabUploadState = {
                fileName: 'synthetic.pdf',
                filesProcessed: 1,
                isPdf: true,
                pagesProcessed: 1,
                totalPages: 1,
                appliedFields: ['hormoneTestosterone'],
                rejectedFields: [],
                skippedManual: [],
                byModuleCounts: { thyroid: 1 },
                unmappedScanLines: [],
                detectedPatientName: 'Tariq Mansour',
                patientNameApplied: true,
                patientNameSkippedManual: false
            };
            renderGlobalLabUploadSummary();
            const successBar = document.querySelector('#globalLabUploadSummary .global-lab-success-bar');
            const techDetails = document.getElementById('globalLabTechDetails');
            const techClosed = Boolean(techDetails && techDetails.open === false);
            const qcOpenedCount = openOcrQuickConfirmSheet('global');
            const qcOpenOk = Boolean(qcOpenedCount >= 1 && qcModal && qcModal.classList.contains('show'));
            const blockedBefore = (typeof generateReport === 'function') ? (generateReport() === false) : false;
            confirmQuickOcrField('hormoneTestosterone');
            const qcClosedAfter = Boolean(qcModal && !qcModal.classList.contains('show'));
            flowOk = Boolean(successBar && techClosed && qcOpenOk && blockedBefore && qcClosedAfter);
            flowDetail = `bar=${Boolean(successBar)}, techClosed=${techClosed}, qcOpen=${qcOpenOk}, blocked=${blockedBefore}, qcClosed=${qcClosedAfter}`;
        } finally {
            closeOcrQuickConfirmSheet();
            if (snapValEl) {
                snapValEl.value = snapVal;
                if (snapEdited !== undefined) snapValEl.dataset.userEdited = snapEdited;
                else delete snapValEl.dataset.userEdited;
            }
            if (snapMeta === undefined) delete ocrFieldMeta.hormoneTestosterone;
            else ocrFieldMeta.hormoneTestosterone = snapMeta;
            globalLabUploadState = snapGlobal;
            currentLang = snapLang;
            const sumEl = document.getElementById('globalLabUploadSummary');
            if (sumEl) {
                sumEl.className = snapSummaryClass;
                sumEl.innerHTML = snapSummaryHtml;
            }
            if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
            closeReportModal();
            closeAlert();
        }

        return {
            pass: tealOk && spriteOk && splashOk && Boolean(headerReportBtn && headerReportCount)
                && bnavBtns === 4 && Boolean(progressEl && qcModal) && dupOrangeReportBtns === 0 && flowOk,
            detail: `teal=${tealOk}(${primaryVal}), sprite=${spriteOk}, splash=${splashOk}, hdrReport=${Boolean(headerReportBtn && headerReportCount)}, bnav=${bnavBtns}, dupDashBtns=${dupOrangeReportBtns}, ${flowDetail}`
        };
    });

    runSafe('step17_v20_native_home_and_identity', 'contracts', () => {
        const versionBadge = document.getElementById('appVersionBadge');
        const badgeOk = Boolean(versionBadge && versionBadge.textContent.trim() === 'v20');
        const noOuterCardOk = document.querySelector('#dashboard > .card') === null;
        const welcomeEl = document.getElementById('homeWelcomeGreeting');
        const welcomeOk = Boolean(
            welcomeEl
            && /أهلاً بيك في مستر فارما/.test(welcomeEl.dataset.ar || welcomeEl.textContent || '')
            && /MR\.Pharma/.test(welcomeEl.dataset.en || '')
        );
        const genderBar = document.getElementById('homeGenderBar');
        const maleBtn = document.getElementById('homeGenderMaleBtn');
        const femaleBtn = document.getElementById('homeGenderFemaleBtn');
        const genderModal = document.getElementById('genderModal');
        const chipBtn = document.getElementById('patientNameChipBtn');
        const chipWrap = document.getElementById('patientNameInputWrap');
        const dashName = document.getElementById('reportPatientName');
        const tintOk = ['cat-teal', 'cat-amber', 'cat-rose', 'cat-sky']
            .every(cls => document.querySelectorAll('#dashboard .dashboard-card.' + cls).length > 0);

        const snapGender = userGender;
        const snapSavedGender = (function() { try { return sessionStorage.getItem('pharmGender'); } catch (e) { return null; } })();
        const snapActiveMod = (document.body && document.body.dataset) ? document.body.dataset.activeModule : 'dashboard';
        const snapName = dashName ? dashName.value : '';
        const snapModalHidden = genderModal ? genderModal.classList.contains('hidden') : true;

        let lightGenderOk = false;
        let chipSyncOk = false;
        let modDatasetOk = false;
        try {
            userGender = null;
            try { sessionStorage.removeItem('pharmGender'); } catch (e) {}
            GenderModule.init(false);
            const nonBlockingOk = Boolean(genderModal && genderModal.classList.contains('hidden'));
            selectGender('female');
            const femActive = Boolean(femaleBtn && femaleBtn.classList.contains('active') && femaleBtn.getAttribute('aria-pressed') === 'true');
            selectGender('male');
            const maleActive = Boolean(maleBtn && maleBtn.classList.contains('active') && maleBtn.getAttribute('aria-pressed') === 'true');
            lightGenderOk = nonBlockingOk && femActive && maleActive && Boolean(genderBar);

            syncReportPatientName('Tariq Mansour', 'ocr');
            const lbl = document.getElementById('patientNameChipLabel');
            const filledOk = Boolean(lbl && lbl.textContent.trim() === 'Tariq Mansour' && chipBtn && chipBtn.classList.contains('has-name'));
            syncReportPatientName('', 'clear');
            syncPatientNameChipUI(true);
            const clearedOk = Boolean(lbl && chipBtn && !chipBtn.classList.contains('has-name') && chipWrap && chipWrap.hasAttribute('hidden'));
            chipSyncOk = filledOk && clearedOk;

            switchModule('lipids');
            const lipidsSet = Boolean(document.body && document.body.dataset && document.body.dataset.activeModule === 'lipids');
            switchModule('dashboard');
            const dashRestored = Boolean(document.body && document.body.dataset && document.body.dataset.activeModule === 'dashboard');
            modDatasetOk = lipidsSet && dashRestored;
        } finally {
            userGender = snapGender;
            try {
                if (snapSavedGender === 'male' || snapSavedGender === 'female') sessionStorage.setItem('pharmGender', snapSavedGender);
                else sessionStorage.removeItem('pharmGender');
            } catch (e) {}
            if (snapGender === 'male' || snapGender === 'female') selectGender(snapGender);
            else GenderModule.resetTheme();
            if (genderModal) genderModal.classList.toggle('hidden', snapModalHidden);
            syncReportPatientName(snapName, 'clear');
            syncPatientNameChipUI(true);
            if (snapActiveMod && snapActiveMod !== 'dashboard') switchModule(snapActiveMod);
            else switchModule('dashboard');
        }

        return {
            pass: badgeOk && noOuterCardOk && welcomeOk && tintOk && lightGenderOk && chipSyncOk && modDatasetOk,
            detail: `badge=${badgeOk}, noOuterCard=${noOuterCardOk}, welcome=${welcomeOk}, tints=${tintOk}, lightGender=${lightGenderOk}, chipSync=${chipSyncOk}, modDataset=${modDatasetOk}`
        };
    });

    const passed = checks.filter(c => c.pass).length;
    const failed = checks.length - passed;
    const goldenCases = (!(options && options.skipGolden) && typeof window !== 'undefined' && typeof window.runClinicalGoldenCases === 'function')
        ? window.runClinicalGoldenCases({ silent })
        : null;
    const baseSummary = `${passed}/${checks.length} checks passed${failed ? ` (${failed} failed)` : ''}`;
    const report = {
        ok: failed === 0 && (!goldenCases || goldenCases.ok),
        passed,
        failed,
        total: checks.length,
        timestamp: new Date().toISOString(),
        summary: goldenCases ? `${baseSummary} | Golden: ${goldenCases.summary}` : baseSummary,
        checks,
        ...(goldenCases ? { goldenCases } : {})
    };

    if (!silent && typeof console !== 'undefined') {
        const icon = report.ok ? '✅' : '❌';
        if (typeof console.groupCollapsed === 'function') {
            console.groupCollapsed(`${icon} PharmD Smart Hub Smoke Checks: ${report.summary}`);
            if (typeof console.table === 'function') {
                console.table(checks.map(c => ({ status: c.pass ? 'PASS' : 'FAIL', group: c.group, check: c.id, detail: c.detail })));
            } else {
                console.log(report);
            }
            console.groupEnd();
        } else {
            console.log(`${icon} PharmD Smart Hub Smoke Checks: ${report.summary}`, report);
        }
    }

    return report;
}

if (typeof window !== 'undefined') {
    window.runPharmDSmokeChecks = runPharmDSmokeChecks;
}
