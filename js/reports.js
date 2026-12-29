// ===== MR.PHARMA REPORTS, PDF, PRINT & WHATSAPP EXPORT ENGINE (js/reports.js) =====
// Extracted verbatim from index.html (Step 13 — Modularization Phase 3).
// Loaded synchronously after ./data/clinical-rules.js, ./js/calculators.js, and ./js/ocr.js,
// and precached in sw.js (CORE_ASSETS) for full offline PWA availability.
// Zero report content, PDF slicing, WhatsApp privacy, OCR provenance, DOM ID, or wording changes.

// ===== PATIENT-FRIENDLY WHATSAPP DOSING & TIMING TEMPLATES =====
function _classifyMedicationMealTiming(med) {
    const key = (med && med.key) ? med.key : getMedicationKey(med);
    const timingTxt = `${(med && med.timingEn) || ''} ${(med && med.timing) || ''}`.toLowerCase();

    if (['levothyroxine', 'omeprazole', 'pantoprazole', 'famotidine', 'iron_salt', 'azithromycin', 'zinc'].includes(key)) {
        return 'before';
    }
    if (['allopurinol', 'iron_polymaltose', 'carbimazole'].includes(key)) {
        return 'after';
    }
    if (['metformin', 'rivaroxaban', 'vitamin_d3', 'omega3', 'coq10', 'ibuprofen', 'diclofenac', 'augmentin', 'ptu', 'calcium_vitd', 'spironolactone', 'gliclazide', 'potassium', 'aspirin', 'magnesium', 'vitamin_c'].includes(key)) {
        return 'with';
    }
    if (/empty stomach|before breakfast|before meal|على الريق|معدة فارغة|قبل الأكل|قبل الإفطار/.test(timingTxt)) {
        return 'before';
    }
    if (/after meal|after food|بعد الأكل|بعد الوجبة|بعد الطعام/.test(timingTxt) && !/with or after|مع أو بعد/.test(timingTxt)) {
        return 'after';
    }
    if (/with or without|مع أو بدون/.test(timingTxt)) {
        return 'anytime';
    }
    if (/with meal|with food|with breakfast|مع الطعام|مع الوجب|مع الإفطار/.test(timingTxt)) {
        return 'with';
    }
    return 'anytime';
}

function buildPatientWhatsAppDosingTemplate(medsOverride, isEnOverride) {
    const isEn = typeof isEnOverride === 'boolean' ? isEnOverride : (currentLang === 'en');
    const evalRes = evaluateMedicationInteractions(Array.isArray(medsOverride) ? medsOverride : undefined);
    const activeMeds = evalRes.activeMeds || [];
    const findings = evalRes.findings || [];
    const patientName = (typeof getReportPatientName === 'function') ? getReportPatientName() : '';
    const dirMark = isEn ? '' : '\u200F';

    if (activeMeds.length === 0) return '';

    const buckets = { before: [], with: [], after: [], anytime: [] };
    activeMeds.forEach(med => {
        const b = _classifyMedicationMealTiming(med);
        buckets[b].push(med);
    });

    const fmtMedLine = (med) => {
        const label = isEn
            ? med.name
            : `${med.nameAr || med.name} (\u200E${med.name}\u200E)`;
        const timing = isEn ? (med.timingEn || med.timing || '') : (med.timing || med.timingEn || '');
        return isEn
            ? `- ${label}: ${timing}`
            : `${dirMark}- ${label}: ${timing}`;
    };

    let text = '';
    if (isEn) {
        text += patientName
            ? `*Medication & Dosing Guide for ${patientName}*\n`
            : '*Your Daily Medication & Dosing Guide*\n';
        text += '------------------\n';
        text += 'Hello! Here is a simple, easy-to-follow schedule for your current medications:\n\n';
    } else {
        text += patientName
            ? `${dirMark}*دليل تنظيم الأدوية والجرعات — ${patientName}*\n`
            : `${dirMark}*دليلك البسيط لتنظيم الأدوية والجرعات*\n`;
        text += '------------------\n';
        text += `${dirMark}مرحباً بك، إليك ملخصاً مبسّطاً وواضحاً لتوقيت أدويتك اليومية:\n\n`;
    }

    const sections = [
        { key: 'before',  titleAr: '*قبل الأكل / على معدة فارغة:*',   titleEn: '*Before Meals / Empty Stomach:*' },
        { key: 'with',    titleAr: '*مع الوجبات:*',                     titleEn: '*With Meals:*' },
        { key: 'after',   titleAr: '*بعد الأكل:*',                      titleEn: '*After Meals:*' },
        { key: 'anytime', titleAr: '*في وقت ثابت يومياً (مع أو بدون طعام):*', titleEn: '*Any Fixed Time Daily (With or Without Food):*' }
    ];
    sections.forEach(sec => {
        if (buckets[sec.key].length === 0) return;
        text += `${dirMark}${isEn ? sec.titleEn : sec.titleAr}\n`;
        buckets[sec.key].forEach(med => { text += fmtMedLine(med) + '\n'; });
        text += '\n';
    });

    const importantFindings = findings.filter(f => f && (f.type === 'spacing' || f.type === 'warning'));
    if (importantFindings.length > 0) {
        text += `${dirMark}${isEn ? '*Important Spacing & Safety Notes:*' : '*فواصل التوقيت والتنبيهات المهمة:*'}\n`;
        importantFindings.forEach(f => {
            const icon = f.type === 'warning' ? '⚠️' : '⏰';
            const title = isEn ? f.titleEn : f.titleAr;
            const detail = isEn ? f.detailEn : f.detailAr;
            text += `${dirMark}${icon} ${title}: ${detail}\n`;
        });
        text += '\n';
    }

    if (isEn) {
        text += '*Simple Adherence Tips:*\n';
        text += '- Take each medication at the same time every day (use a daily alarm or pillbox).\n';
        text += '- Never stop chronic medicines or blood thinners suddenly without consulting your doctor.\n';
        text += '- Keep this medication list handy for every doctor or pharmacy visit.\n\n';
        text += 'Disclaimer: Educational guidance only; does not replace physician or pharmacist consultation.';
    } else {
        text += `${dirMark}*نصائح بسيطة للالتزام بالعلاج:*\n`;
        text += `${dirMark}- احرص على تناول الدواء في نفس الوقت يومياً (يمكنك ضبط منبه يومي أو استخدام منظّم الأدوية).\n`;
        text += `${dirMark}- لا توقف أدوية الأمراض المزمنة أو مسيلات الدم فجأة دون استشارة الطبيب.\n`;
        text += `${dirMark}- احتفظ بقائمة أدويتك معك عند كل زيارة للطبيب أو الصيدلي.\n\n`;
        text += `${dirMark}تنبيه: معلومات توعوية ولا تغني عن استشارة الطبيب أو الصيدلي.`;
    }

    return _cleanWhatsAppText(text);
}

function previewPatientDosingTemplate(silent) {
    const isEn = currentLang === 'en';
    const previewEl = document.getElementById('patientWaTemplatePreview');
    const msg = buildPatientWhatsAppDosingTemplate();
    if (!msg) {
        if (previewEl) {
            previewEl.style.display = 'none';
            previewEl.textContent = '';
        }
        if (!silent) {
            showAlert('⚠️', isEn
                ? 'Please select or save at least one medication first to generate a patient dosing template.'
                : 'يرجى اختيار أو حفظ دواء واحد على الأقل أولاً لتوليد قالب رسالة الجرعات.');
        }
        return '';
    }
    if (previewEl) {
        previewEl.textContent = msg;
        previewEl.style.display = 'block';
    }
    return msg;
}

async function copyPatientDosingTemplate() {
    const isEn = currentLang === 'en';
    const msg = previewPatientDosingTemplate(false);
    if (!msg) return;
    try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(msg);
            showStatusToast(isEn ? '✅ Patient dosing template copied' : '✅ تم نسخ رسالة الجرعات للمريض');
            return;
        }
    } catch (e) {}
    showAlert(isEn ? '📋 Ready' : '📋 جاهز', isEn ? 'Message preview is shown below for manual copy.' : 'تم عرض الرسالة في المعاينة أدناه لنسخها يدوياً.');
}

function sharePatientDosingWhatsApp() {
    const msg = previewPatientDosingTemplate(false);
    if (!msg) return;
    const patientName = (typeof getReportPatientName === 'function') ? getReportPatientName() : '';
    if (!confirmWhatsAppPatientPrivacy(patientName, currentLang === 'en', { alwaysConfirm: true })) return;
    _openWhatsAppUrl(msg);
}


// ===== REPORT GENERATOR & CONSISTENT EXPORT METADATA =====
function getReportPatientName() {
    const dashEl = document.getElementById('reportPatientName');
    const modalEl = document.getElementById('reportModalPatientName');
    const raw = (dashEl && dashEl.value) ? dashEl.value : ((modalEl && modalEl.value) ? modalEl.value : '');
    return String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 80);
}

function syncReportPatientName(val, source) {
    const clean = String(val == null ? '' : val).slice(0, 80);
    const dashEl = document.getElementById('reportPatientName');
    const modalEl = document.getElementById('reportModalPatientName');
    if (source !== 'dashboard' && dashEl && dashEl.value !== clean) dashEl.value = clean;
    if (source !== 'modal' && modalEl && modalEl.value !== clean) modalEl.value = clean;

    // Track explicit manual edits on patient name inputs so OCR never silently overwrites manual input
    if (source === 'dashboard' || source === 'modal') {
        const hasText = clean.trim() !== '';
        [dashEl, modalEl].forEach(el => {
            if (!el) return;
            if (hasText) el.dataset.userEdited = 'true';
            else delete el.dataset.userEdited;
        });
    } else if (source === 'ocr' || source === 'clear') {
        [dashEl, modalEl].forEach(el => {
            if (el && el.dataset) delete el.dataset.userEdited;
        });
    }

    const modal = document.getElementById('reportModal');
    if (modal && modal.classList.contains('show')) {
        const nameDisplay = document.getElementById('reportPatientNameDisplay');
        const trimmed = clean.replace(/\s+/g, ' ').trim();
        const isEn = currentLang === 'en';
        if (nameDisplay) {
            if (trimmed) {
                nameDisplay.style.display = '';
                nameDisplay.innerHTML = `👤 ${isEn ? 'Patient:' : 'المريض:'} <strong>${_escHtml(trimmed)}</strong>`;
            } else {
                nameDisplay.style.display = 'none';
                nameDisplay.innerHTML = '';
            }
        }
    }
    if (typeof syncPatientNameChipUI === 'function') syncPatientNameChipUI();
}

function getReportExportMetadata(reportData, medEval, isEn, nowDate) {
    const now = nowDate instanceof Date ? nowDate : new Date();
    const hasLabs = Array.isArray(reportData) && reportData.length > 0;
    const hasMeds = Boolean(medEval && Array.isArray(medEval.activeMeds) && medEval.activeMeds.length > 0);
    const scope = (hasLabs && hasMeds) ? 'combined' : (hasMeds ? 'meds' : 'labs');
    const patientName = getReportPatientName();

    // Local calendar YYYY-MM-DD (avoids UTC date-shift around midnight)
    const y = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const localDateStamp = `${y}-${mo}-${d}`;

    const locale = isEn ? 'en-US' : 'ar-EG';
    let dateStr = '';
    try {
        dateStr = now.toLocaleString(locale, {
            year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    } catch (e) {
        dateStr = localDateStamp;
    }
    let dateStrAscii = '';
    try {
        dateStrAscii = now.toLocaleString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    } catch (e) {
        dateStrAscii = localDateStamp;
    }

    const isDefaultGender = isUsingDefaultGender(false);
    const genderLabel = isEn
        ? (userGender === 'male' ? 'Male' : userGender === 'female' ? 'Female' : 'Not specified (default: Male)')
        : (userGender === 'male' ? 'ذكر' : userGender === 'female' ? 'أنثى' : 'غير محدد (الافتراضي: ذكر)');

    const titles = {
        combined: {
            ar: 'تقرير الحالة والتحاليل والأدوية - MR.Pharma',
            en: 'MR.Pharma - Clinical Lab & Medication Report',
            subAr: 'تقرير شامل للتحاليل المخبرية والتداخلات الدوائية',
            subEn: 'Comprehensive Clinical Lab & Medication Summary',
            badgeAr: 'تحاليل + أدوية',
            badgeEn: 'Labs + Medications'
        },
        meds: {
            ar: 'تقرير التداخلات الدوائية وتوقيت الجرعات - MR.Pharma',
            en: 'MR.Pharma - Medication Interactions & Timing Report',
            subAr: 'ملخص التداخلات الدوائية وفواصل توقيت الجرعات',
            subEn: 'Medication Interactions & Dosing-Timing Summary',
            badgeAr: 'ملخص الأدوية',
            badgeEn: 'Medications Only'
        },
        labs: {
            ar: 'تقرير التحاليل الإكلينيكية - MR.Pharma',
            en: 'MR.Pharma - Clinical Laboratory Report',
            subAr: 'تقرير نتائج التحاليل المخبرية والتوصيات الإكلينيكية',
            subEn: 'Patient Clinical Laboratory Report',
            badgeAr: 'نتائج التحاليل',
            badgeEn: 'Lab Results'
        }
    };
    const t = titles[scope];
    const langTag = isEn ? 'EN' : 'AR';
    const scopeTag = scope === 'combined' ? 'Full' : (scope === 'meds' ? 'Meds' : 'Labs');
    const fileBase = `PharmD_Report_${localDateStamp}_${scopeTag}_${langTag}`;

    return {
        now,
        hasLabs,
        hasMeds,
        scope,
        localDateStamp,
        dateStr,
        dateStrAscii,
        genderLabel,
        isDefaultGender,
        patientName,
        title: isEn ? t.en : t.ar,
        subtitle: isEn ? t.subEn : t.subAr,
        scopeBadge: isEn ? t.badgeEn : t.badgeAr,
        fileBase,
        filename: `${fileBase}.pdf`
    };
}

function buildReportMedicationSectionHtml(medEval, isEn, forPrint, isPrimarySection) {
    if (!medEval || !medEval.activeMeds || medEval.activeMeds.length === 0) return '';
    const align = isEn ? 'left' : 'right';
    const title = isEn ? '💊 Medication Interactions & Dosing Timing' : '💊 التداخلات الدوائية وتوقيت الجرعات';
    const medNames = medEval.activeMeds.map(m => isEn ? m.name : `${m.nameAr} (${m.name})`).join(isEn ? ', ' : '، ');
    const activeLabel = isEn ? 'Active Medications:' : 'الأدوية المختارة/المحفوظة:';

    let itemsHtml = '';
    if (medEval.findings.length === 0) {
        const okTxt = isEn
            ? '✅ No flagged drug interactions or special dosing-spacing conflicts detected among currently selected medications.'
            : '✅ لا توجد تداخلات دوائية أو تعارضات توقيت خاصة مسجّلة بين الأدوية المختارة حالياً.';
        itemsHtml = `<div class="report-med-item" style="padding:10px 12px;background:#e8f5e9;border:1px solid #c8e6c9;border-radius:8px;color:#1b5e20;font-size:${forPrint ? '13px' : '0.88rem'};font-weight:600;text-align:${align};break-inside:avoid;page-break-inside:avoid;">${okTxt}</div>`;
    } else {
        itemsHtml = medEval.findings.map(f => {
            const sev = MED_SEVERITY_META[f.type] || MED_SEVERITY_META.note;
            const sevLabel = isEn ? sev.labelEn : sev.labelAr;
            const fTitle = isEn ? f.titleEn : f.titleAr;
            const fDetail = isEn ? f.detailEn : f.detailAr;
            return `<div class="report-med-item" style="margin-bottom:8px;padding:10px 12px;background:${sev.bg};border:1px solid ${sev.border};border-${align}:4px solid ${sev.border};border-radius:8px;color:${sev.color};font-size:${forPrint ? '12.5px' : '0.86rem'};line-height:1.65;letter-spacing:0;word-break:normal;overflow-wrap:break-word;text-align:${align};break-inside:avoid;page-break-inside:avoid;">
                <div style="font-weight:700;margin-bottom:3px;">${sev.icon} ${formatBidiSafeHtml(fTitle, isEn)} <span style="font-size:0.8em;opacity:0.85;">[${_escHtml(sevLabel)}]</span></div>
                <div>${formatBidiSafeHtml(fDetail, isEn)}</div>
            </div>`;
        }).join('');
    }

    const labMedAlerts = (medEval && Array.isArray(medEval.labMedAlerts))
        ? medEval.labMedAlerts
        : evaluateLabMedicationAlerts(medEval.activeMeds).alerts;
    const labMedSectionHtml = buildLabMedAlertsHtml(labMedAlerts, isEn, forPrint ? 'print' : 'modal');

    const topMargin = isPrimarySection ? '0px' : '18px';
    return `<div class="report-med-summary report-section-card" style="margin-top:${topMargin};padding:14px 16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;letter-spacing:0;word-break:normal;overflow-wrap:break-word;text-align:${align};">
        <h4 class="report-section-heading" style="margin:0 0 8px 0;font-size:${forPrint ? '14.5px' : '0.98rem'};color:#1a6fc4;text-align:${align};break-after:avoid;page-break-after:avoid;">${title}</h4>
        <div class="report-med-active" style="font-size:${forPrint ? '12.5px' : '0.84rem'};color:#475569;margin-bottom:10px;break-after:avoid;page-break-after:avoid;"><strong>${activeLabel}</strong> ${formatBidiSafeHtml(medNames, isEn)}</div>
        ${itemsHtml}
        ${labMedSectionHtml}
    </div>`;
}

function _isInRangeAcceptableLab(item, genderOverride) {
    if (!item || !item.test) return false;
    const r = getGenderRanges(genderOverride || getEffectiveGender(false));
    const numVal = parseFloat(item.value);
    if ((item.test === 'HDL Cholesterol' || item.test === 'HDL') && !isNaN(numVal)) {
        return numVal >= r.hdl.min;
    }
    if (item.test === 'Hematocrit' && !isNaN(numVal)) {
        return numVal >= r.hct.danger && numVal <= r.hct.max;
    }
    return false;
}

function _getLabItemSeverity(item, genderOverride) {
    if (!item) return 'normal';
    if (_isInRangeAcceptableLab(item, genderOverride)) return 'normal';
    if (item.severity === 'danger' || item.severity === 'warning' || item.severity === 'normal') {
        return item.severity;
    }
    const c = String(item.color || '').toLowerCase();
    if (c === '#e74c3c' || c === '#c0392b') return 'danger';
    if (c === '#f39c12' || c === '#e67e22') return 'warning';
    return 'normal';
}

function buildExecutiveClinicalSummaryData(reportData, precomputedMedEval, genderOverride) {
    const labs = Array.isArray(reportData) ? reportData : [];
    const medEval = precomputedMedEval || evaluateMedicationInteractions(_loadSavedMeds());
    const activeMeds = (medEval && Array.isArray(medEval.activeMeds)) ? medEval.activeMeds : [];
    const findings = (medEval && Array.isArray(medEval.findings)) ? medEval.findings : [];

    const dangerLabs = labs.filter(item => _getLabItemSeverity(item, genderOverride) === 'danger');
    const warningLabs = labs.filter(item => _getLabItemSeverity(item, genderOverride) === 'warning');
    const abnormalLabs = dangerLabs.concat(warningLabs);
    const outOfRangeCount = abnormalLabs.length;

    const warningMeds = findings.filter(f => f && f.type === 'warning');
    const spacingMeds = findings.filter(f => f && f.type === 'spacing');
    const priorityMeds = warningMeds.concat(spacingMeds);
    const labMedAlerts = (precomputedMedEval && Array.isArray(precomputedMedEval.labMedAlerts))
        ? precomputedMedEval.labMedAlerts
        : (activeMeds.length > 0 ? evaluateLabMedicationAlerts(activeMeds).alerts : []);
    const labMedWarnings = labMedAlerts.filter(a => a && a.severity === 'warning');
    const totalPriorityMedAlerts = priorityMeds.length + labMedAlerts.length;

    return {
        labs,
        dangerLabs,
        warningLabs,
        abnormalLabs,
        outOfRangeCount,
        activeMeds,
        warningMeds,
        spacingMeds,
        priorityMeds,
        labMedAlerts,
        labMedWarnings,
        totalPriorityMedAlerts
    };
}

function buildExecutiveClinicalSummaryHtml(reportData, precomputedMedEval, isEn, forPrint) {
    const summary = buildExecutiveClinicalSummaryData(reportData, precomputedMedEval);
    if (summary.labs.length === 0 && summary.activeMeds.length === 0) return '';

    const hasDanger = summary.dangerLabs.length > 0 || summary.warningMeds.length > 0 || summary.labMedWarnings.length > 0;
    const hasWarning = !hasDanger && (summary.warningLabs.length > 0 || summary.spacingMeds.length > 0 || summary.labMedAlerts.length > 0);
    const stateClass = hasDanger ? ' has-danger' : (hasWarning ? ' has-warning' : '');
    const borderAccent = hasDanger ? '#e74c3c' : (hasWarning ? '#f39c12' : (userGender === 'female' ? '#d63384' : '#1a6fc4'));
    const cardBg = hasDanger ? '#fffafa' : (hasWarning ? '#fffdf5' : '#f8fbff');
    const cardIdAttr = forPrint ? '' : ' id="reportExecutiveCard"';

    const titleText = isEn ? '🩺 Executive Clinical Summary' : '🩺 الملخص الإكلينيكي التنفيذي';

    // Top summary count pills
    const pills = [];
    if (summary.labs.length > 0) {
        if (summary.abnormalLabs.length > 0) {
            const cls = summary.dangerLabs.length > 0 ? 'danger' : 'warning';
            const pillBg = cls === 'danger' ? '#fdecea' : '#fff8e1';
            const pillCol = cls === 'danger' ? '#b91c1c' : '#856404';
            const pillBrd = cls === 'danger' ? '#f5c6cb' : '#ffeeba';
            const txt = isEn
                ? `${summary.abnormalLabs.length}/${summary.labs.length} Labs Flagged`
                : `${summary.abnormalLabs.length} من ${summary.labs.length} تحاليل خارج النطاق`;
            pills.push(`<span class="exec-pill ${cls}" style="display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:${forPrint ? '11.5px' : '0.74rem'};font-weight:700;background:${pillBg};color:${pillCol};border:1px solid ${pillBrd};">${_escHtml(txt)}</span>`);
        } else {
            const txt = isEn
                ? `${summary.labs.length}/${summary.labs.length} Labs Normal`
                : `${summary.labs.length} تحاليل ضمن النطاق`;
            pills.push(`<span class="exec-pill normal" style="display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:${forPrint ? '11.5px' : '0.74rem'};font-weight:700;background:#e8f5e9;color:#1b5e20;border:1px solid #c8e6c9;">${_escHtml(txt)}</span>`);
        }
    }
    if (summary.activeMeds.length > 0) {
        if (summary.totalPriorityMedAlerts > 0) {
            const cls = (summary.warningMeds.length > 0 || summary.labMedWarnings.length > 0) ? 'danger' : 'warning';
            const pillBg = cls === 'danger' ? '#fdecea' : '#fff8e1';
            const pillCol = cls === 'danger' ? '#b91c1c' : '#856404';
            const pillBrd = cls === 'danger' ? '#f5c6cb' : '#ffeeba';
            const txt = isEn
                ? `${summary.totalPriorityMedAlerts} Med Alert${summary.totalPriorityMedAlerts === 1 ? '' : 's'}`
                : `${summary.totalPriorityMedAlerts} تنبيه دوائي/توقيت`;
            pills.push(`<span class="exec-pill ${cls}" style="display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:${forPrint ? '11.5px' : '0.74rem'};font-weight:700;background:${pillBg};color:${pillCol};border:1px solid ${pillBrd};">${_escHtml(txt)}</span>`);
        } else {
            const txt = isEn
                ? `${summary.activeMeds.length} Med${summary.activeMeds.length === 1 ? '' : 's'} Clear`
                : `${summary.activeMeds.length} دواء بدون تعارض`;
            pills.push(`<span class="exec-pill normal" style="display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:${forPrint ? '11.5px' : '0.74rem'};font-weight:700;background:#e8f5e9;color:#1b5e20;border:1px solid #c8e6c9;">${_escHtml(txt)}</span>`);
        }
    }

    // Block 1: Key Lab Highlights
    let labBlockBody = '';
    if (summary.labs.length === 0) {
        labBlockBody = `<p class="exec-clinical-muted" style="margin:0;font-size:${forPrint ? '12.5px' : '0.83rem'};color:#64748b;text-align:start;">${isEn ? 'No laboratory values entered in this report.' : 'لم يتم إدخال قيم تحاليل مخبرية في هذا التقرير.'}</p>`;
    } else if (summary.abnormalLabs.length === 0) {
        labBlockBody = `<p class="exec-clinical-calm" style="margin:0;font-size:${forPrint ? '12.5px' : '0.85rem'};font-weight:600;color:#1b5e20;background:#eef9f0;border:1px solid #c8e6c9;border-radius:8px;padding:7px 10px;text-align:start;">✅ ${isEn ? 'All entered labs are within reference limits' : 'جميع التحاليل المدخلة ضمن الحدود المرجعية'}</p>`;
    } else {
        const itemsHtml = summary.abnormalLabs.map(item => {
            const sev = _getLabItemSeverity(item);
            const icon = sev === 'danger' ? '🔴' : '🟠';
            const stat = isEn ? (item.statusEn || item.status) : item.status;
            const itemDir = isEn ? 'ltr' : 'rtl';
            return `<li dir="${itemDir}" style="margin-bottom:4px;text-align:start;letter-spacing:0;word-break:normal;overflow-wrap:break-word;"><span style="unicode-bidi:isolate;">${icon}</span> <span dir="ltr" style="unicode-bidi:isolate;display:inline-block;"><strong>${_escHtml(item.test)}</strong>: <span style="font-weight:700;">${_escHtml(item.value)}</span></span><span aria-hidden="true" style="unicode-bidi:isolate;margin:0 5px;color:#94a3b8;">—</span><span dir="${itemDir}" style="unicode-bidi:isolate;color:${_escHtml(item.color)};font-weight:700;">${formatBidiSafeHtml(stat, isEn)}</span></li>`;
        }).join('');
        labBlockBody = `<ul class="exec-clinical-list" style="margin:0;padding-inline-start:18px;font-size:${forPrint ? '12.5px' : '0.85rem'};line-height:1.6;color:#2c3e50;text-align:start;">${itemsHtml}</ul>`;
    }

    // Block 2: Medication Interaction, Timing & Lab-Med Cross-Alert Snapshot
    let medBlockBody = '';
    if (summary.activeMeds.length === 0) {
        medBlockBody = `<p class="exec-clinical-muted" style="margin:0;font-size:${forPrint ? '12.5px' : '0.83rem'};color:#64748b;text-align:start;">${isEn ? 'No active medications selected for interaction screening.' : 'لم يتم اختيار أو حفظ أدوية لفحص التداخلات الدوائية.'}</p>`;
    } else if (summary.totalPriorityMedAlerts === 0) {
        medBlockBody = `<p class="exec-clinical-calm" style="margin:0;font-size:${forPrint ? '12.5px' : '0.85rem'};font-weight:600;color:#1b5e20;background:#eef9f0;border:1px solid #c8e6c9;border-radius:8px;padding:7px 10px;text-align:start;">✅ ${isEn ? 'No high-priority drug interactions or dosing-spacing alerts detected among selected medications.' : 'لم يتم رصد تداخلات دوائية عالية الأولوية أو تعارضات توقيت بين الأدوية المختارة.'}</p>`;
    } else {
        const itemDir = isEn ? 'ltr' : 'rtl';
        const medItemsHtml = summary.priorityMeds.map(f => {
            const sev = MED_SEVERITY_META[f.type] || MED_SEVERITY_META.spacing;
            const sevLbl = isEn ? sev.labelEn : sev.labelAr;
            const fTitle = isEn ? f.titleEn : f.titleAr;
            return `<li dir="${itemDir}" style="margin-bottom:4px;text-align:start;letter-spacing:0;word-break:normal;overflow-wrap:break-word;"><span style="unicode-bidi:isolate;">${sev.icon}</span> <strong dir="${itemDir}" style="unicode-bidi:isolate;color:${sev.color};">${formatBidiSafeHtml(fTitle, isEn)}</strong> <span dir="${itemDir}" style="unicode-bidi:isolate;font-size:0.86em;color:#475569;">[${_escHtml(sevLbl)}]</span></li>`;
        }).join('');
        const labMedItemsHtml = summary.labMedAlerts.map(a => {
            const isWarn = a.severity === 'warning';
            const icon = isWarn ? '🔬' : 'ℹ️';
            const col = isWarn ? '#c0392b' : '#145a9e';
            const sevLbl = isWarn
                ? (isEn ? 'Lab-Med Warning' : 'تحذير تحليل-دواء')
                : (isEn ? 'Lab-Med Note' : 'ملاحظة تحليل-دواء');
            const aTitle = isEn ? a.titleEn : a.titleAr;
            return `<li dir="${itemDir}" style="margin-bottom:4px;text-align:start;letter-spacing:0;word-break:normal;overflow-wrap:break-word;"><span style="unicode-bidi:isolate;">${icon}</span> <strong dir="${itemDir}" style="unicode-bidi:isolate;color:${col};">${formatBidiSafeHtml(aTitle, isEn)}</strong> <span dir="${itemDir}" style="unicode-bidi:isolate;font-size:0.86em;color:#475569;">[${_escHtml(sevLbl)}]</span></li>`;
        }).join('');
        medBlockBody = `<ul class="exec-clinical-list" style="margin:0;padding-inline-start:18px;font-size:${forPrint ? '12.5px' : '0.85rem'};line-height:1.6;color:#2c3e50;text-align:start;">${medItemsHtml}${labMedItemsHtml}</ul>`;
    }

    const labHeading = isEn
        ? (summary.abnormalLabs.length > 0 ? `🔬 Key Lab Highlights (${summary.abnormalLabs.length})` : '🔬 Key Lab Highlights')
        : (summary.abnormalLabs.length > 0 ? `🔬 أبرز نتائج التحاليل (${summary.abnormalLabs.length})` : '🔬 أبرز نتائج التحاليل');
    const labMedCountSuffixEn = summary.labMedAlerts.length > 0 ? ` · ${summary.labMedAlerts.length} Lab-Med` : '';
    const labMedCountSuffixAr = summary.labMedAlerts.length > 0 ? ` · ${summary.labMedAlerts.length} تحليل-دواء` : '';
    const medHeading = isEn
        ? (summary.totalPriorityMedAlerts > 0
            ? `💊 Medication Interaction & Timing Snapshot (${summary.warningMeds.length} Warning · ${summary.spacingMeds.length} Timing${labMedCountSuffixEn})`
            : '💊 Medication Interaction & Timing Snapshot')
        : (summary.totalPriorityMedAlerts > 0
            ? `💊 ملخص التداخلات الدوائية والتوقيت (${summary.warningMeds.length} تحذير · ${summary.spacingMeds.length} فاصل توقيت${labMedCountSuffixAr})`
            : '💊 ملخص التداخلات الدوائية والتوقيت');
    const footerDisclaimer = isEn
        ? '⚠️ Educational guidance only; does not replace physician or pharmacist consultation.'
        : '⚠️ معلومات توعوية ولا تغني عن استشارة الطبيب أو الصيدلي.';

    return `<section${cardIdAttr} class="exec-clinical-card exec-summary-card${stateClass}" style="background:${cardBg};border:1px solid #cbd5e1;border-inline-start:4px solid ${borderAccent};border-radius:12px;padding:${forPrint ? '14px 16px' : '14px 16px'};margin-bottom:16px;text-align:start;">
        <div class="exec-clinical-header" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
            <h4 class="exec-clinical-title" style="margin:0;font-size:${forPrint ? '15px' : '0.98rem'};font-weight:800;color:#2c3e50;text-align:start;">${titleText}</h4>
            <div class="exec-clinical-pills" style="display:flex;flex-wrap:wrap;gap:6px;">${pills.join('')}</div>
        </div>
        <div class="exec-clinical-block" style="margin-bottom:10px;text-align:start;">
            <div class="exec-clinical-subtitle" style="font-size:${forPrint ? '13px' : '0.84rem'};font-weight:700;color:#145a9e;margin-bottom:5px;text-align:start;">${_escHtml(labHeading)}</div>
            ${labBlockBody}
        </div>
        <div class="exec-clinical-block" style="margin-bottom:8px;text-align:start;">
            <div class="exec-clinical-subtitle" style="font-size:${forPrint ? '13px' : '0.84rem'};font-weight:700;color:#145a9e;margin-bottom:5px;text-align:start;">${_escHtml(medHeading)}</div>
            ${medBlockBody}
        </div>
        <div class="exec-clinical-footer" style="margin-top:8px;padding-top:8px;border-top:1px dashed #cbd5e1;font-size:${forPrint ? '11.5px' : '0.78rem'};color:#64748b;line-height:1.5;text-align:start;">
            ${footerDisclaimer}
        </div>
    </section>`;
}

function getReportReferenceBand(item, genderOverride) {
    if (!item || !item.test) return null;
    if (item.refBand && typeof item.refBand.min === 'number' && typeof item.refBand.max === 'number') {
        return item.refBand;
    }
    const r = getGenderRanges(genderOverride || getEffectiveGender(false));
    const rUric = getGenderRanges(genderOverride || getEffectiveGender(true)).uric;
    switch (item.test) {
        case 'Total Cholesterol':   return { min: 100, max: 280, warn: 200, danger: 240, mode: 'high_bad', rangeText: '<200 mg/dL' };
        case 'LDL Cholesterol':     return { min: 30,  max: 220, warn: 130, danger: 160, mode: 'high_bad', rangeText: '<100 mg/dL' };
        case 'HDL Cholesterol':     return { min: 20,  max: 100, warn: r.hdl.min, danger: r.hdl.min, mode: 'low_bad',  rangeText: `${r.hdl.rangeText} mg/dL` };
        case 'Triglycerides':       return { min: 0,   max: 600, warn: 150, danger: 200, mode: 'high_bad', rangeText: '<150 mg/dL' };
        case 'Fasting Blood Sugar': return { min: 60,  max: 200, warn: 100, danger: 126, mode: 'high_bad', rangeText: '70–99 mg/dL' };
        case 'HbA1c':               return { min: 4,   max: 12,  warn: 5.7, danger: 6.5, mode: 'high_bad', rangeText: '<5.7%' };
        case 'Random Blood Sugar':  return { min: 60,  max: 300, warn: 140, danger: 200, mode: 'high_bad', rangeText: '<140 mg/dL' };
        case 'Hemoglobin':          return { min: r.hb.min, max: r.hb.max, warn: r.hb.warning, danger: r.hb.danger, mode: 'low_bad', rangeText: `${r.hb.rangeText} g/dL` };
        case 'Hematocrit':          return { min: r.hct.min, max: r.hct.max + 6, warn: r.hct.danger, danger: r.hct.max, mode: 'range_bad', rangeText: r.hct.rangeText };
        case 'RBC':                 return { min: r.rbc.scaleMin, max: r.rbc.scaleMax, warn: r.rbc.min, danger: r.rbc.max, mode: 'range_bad', rangeText: `${r.rbc.rangeText} ×10⁶/µL` };
        case 'MCV':                 return { min: 60,  max: 120, warn: 80,   danger: 100, mode: 'range_bad', rangeText: '80–100 fL' };
        case 'MCH':                 return { min: 20,  max: 40,  warn: 27.0, danger: 33.0, mode: 'range_bad', rangeText: '27.0–33.0 pg' };
        case 'MCHC':                return { min: 28,  max: 40,  warn: 32.0, danger: 36.0, mode: 'range_bad', rangeText: '32.0–36.0 g/dL' };
        case 'RDW-CV':              return { min: 10,  max: 22,  warn: 11.5, danger: 14.5, mode: 'range_bad', rangeText: '11.5–14.5%' };
        case 'WBC':                 return { min: 1,   max: 20,  warn: 4.0,  danger: 11.0, mode: 'range_bad', rangeText: '4.0–11.0 ×10³/µL' };
        case 'Platelets':           return { min: 50,  max: 600, warn: 150,  danger: 450,  mode: 'range_bad', rangeText: '150–450 ×10³/µL' };
        case 'Ferritin':            return { min: 0,   max: r.ferritin.max, warn: r.ferritin.warning, danger: r.ferritin.danger, mode: 'low_bad', rangeText: `${r.ferritin.rangeText} ng/mL` };
        case 'Serum Iron':          return { min: 20,  max: 240, warn: 65,   danger: 175, mode: 'range_bad', rangeText: '65–175 µg/dL' };
        case 'Uric Acid':           return { min: 1,   max: 12,  warn: rUric.min, danger: rUric.max, mode: 'range_bad', rangeText: `${rUric.rangeText} mg/dL` };
        case 'TSH':                 return { min: 0,   max: 8,   warn: 0.4,  danger: 4.5, mode: 'range_bad', rangeText: '0.4–4.5 mIU/L' };
        case 'Free T4':             return { min: 0.4, max: 2.5, warn: 0.8,  danger: 1.8, mode: 'range_bad', rangeText: '0.8–1.8 ng/dL' };
        case 'Vitamin D':           return { min: 0,   max: 100, warn: 30,   danger: 20,  mode: 'low_bad',   rangeText: '30–100 ng/mL' };
        case 'Vitamin B12':         return { min: 100, max: 1100, warn: 187, danger: 883, mode: 'range_bad', rangeText: '187–883 pg/mL' };
        case 'Magnesium':           return { min: 0.8, max: 4.0, warn: 1.6,  danger: 2.6, mode: 'range_bad', rangeText: '1.6–2.6 mg/dL' };
        case 'Sodium (Na⁺)':
        case 'Sodium':              return { min: 120, max: 160, warn: 136,  danger: 145, mode: 'range_bad', rangeText: '136–145 mmol/L' };
        case 'Potassium (K⁺)':
        case 'Potassium':           return { min: 2.5, max: 6.5, warn: 3.5,  danger: 5.1, mode: 'range_bad', rangeText: '3.5–5.1 mmol/L' };
        case 'BUN':                 return { min: 0,   max: 50,  warn: 6,    danger: 20,  mode: 'range_bad', rangeText: '6–20 mg/dL' };
        case 'Serum Creatinine':
        case 'Creatinine':          return { min: r.creatinine.scaleMin, max: r.creatinine.scaleMax, warn: r.creatinine.max, danger: r.creatinine.markedHigh, mode: 'high_bad', rangeText: `${r.creatinine.rangeText} mg/dL` };
        case 'ALT (SGPT)':
        case 'ALT':                 return { min: 0,   max: 150, warn: 55,   danger: 110, mode: 'high_bad',  rangeText: '0–55 U/L' };
        case 'AST (SGOT)':
        case 'AST':                 return { min: 0,   max: 120, warn: 40,   danger: 80,  mode: 'high_bad',  rangeText: '0–40 U/L' };
        case 'Serum Albumin':
        case 'Albumin':             return { min: 2.0, max: 6.0, warn: 3.5,  danger: 5.0, mode: 'range_bad', rangeText: '3.5–5.0 g/dL' };
        case 'CRP (C-Reactive Protein)':
        case 'CRP':                 return { min: 0,   max: 50,  warn: 5.0,  danger: 10.0, mode: 'high_bad', rangeText: '<5.0 mg/L' };
        case 'MPV':                 return { min: 5,   max: 15,  warn: 7.5,  danger: 11.5, mode: 'range_bad', rangeText: '7.5–11.5 fL' };
        case 'Absolute Neutrophils (ANC)': return { min: 0, max: 12, warn: 1.5, danger: 7.5, mode: 'range_bad', rangeText: '1.5–7.5 ×10³/µL' };
        case 'Absolute Lymphocytes (ALC)': return { min: 0, max: 6,  warn: 1.0, danger: 4.0, mode: 'range_bad', rangeText: '1.0–4.0 ×10³/µL' };
        case 'Absolute Monocytes':   return { min: 0,   max: 1.6, warn: 0.2,  danger: 0.8,  mode: 'range_bad', rangeText: '0.2–0.8 ×10³/µL' };
        case 'Absolute Eosinophils': return { min: 0,   max: 1.5, warn: 0.0,  danger: 0.5,  mode: 'range_bad', rangeText: '0.0–0.5 ×10³/µL' };
        case 'Absolute Basophils':   return { min: 0,   max: 0.5, warn: 0.0,  danger: 0.2,  mode: 'range_bad', rangeText: '0.0–0.2 ×10³/µL' };
        case 'Prolactin':           return { min: r.prolactin.scaleMin, max: r.prolactin.scaleMax, warn: r.prolactin.min, danger: r.prolactin.max, mode: 'range_bad', rangeText: `${r.prolactin.rangeText} ng/mL` };
        case 'Total Testosterone':  return { min: r.testosterone.scaleMin, max: r.testosterone.scaleMax, warn: r.testosterone.min, danger: r.testosterone.max, mode: 'range_bad', rangeText: `${r.testosterone.rangeText} ng/dL` };
        case 'Total PSA':           return !r.isMale ? null : { min: 0, max: 15, warn: 4.0, danger: 10.0, mode: 'high_bad', rangeText: '<4.0 ng/mL' };
        default:                    return null;
    }
}

function buildCompactRefBandHtml(item, forPrint) {
    const band = getReportReferenceBand(item);
    const numVal = item ? parseFloat(item.value) : NaN;
    if (!band || isNaN(numVal) || band.max <= band.min) return '';

    const toPct = (v) => Math.min(100, Math.max(0, ((v - band.min) / (band.max - band.min)) * 100));
    const valPct = Math.min(97, Math.max(3, toPct(numVal)));
    const warnPct = toPct(band.warn);
    const dangerPct = toPct(band.danger);

    let greenLeft = 0, greenWidth = 100;
    if (band.mode === 'high_bad') {
        greenLeft = 0;
        greenWidth = warnPct;
    } else if (band.mode === 'low_bad') {
        greenLeft = warnPct;
        greenWidth = Math.max(0, 100 - warnPct);
    } else {
        // range_bad: green between warn (lower ref bound) and danger (upper ref bound)
        greenLeft = Math.min(warnPct, dangerPct);
        greenWidth = Math.max(4, Math.abs(dangerPct - warnPct));
    }
    const markerColor = _escHtml(item.color || '#1a6fc4');
    const labelSize = forPrint ? '10px' : '0.68rem';

    return `<div class="report-ref-band" dir="ltr" style="unicode-bidi:isolate;display:block;margin-top:4px;min-width:86px;max-width:132px;text-align:left;">
        <div style="position:relative;height:6px;background:#e5e7eb;border-radius:999px;overflow:visible;">
            <div style="position:absolute;left:${greenLeft.toFixed(1)}%;width:${greenWidth.toFixed(1)}%;top:0;height:100%;background:rgba(39,174,96,0.36);border-radius:999px;"></div>
            <div style="position:absolute;left:${valPct.toFixed(1)}%;top:-2px;width:4px;height:10px;transform:translateX(-50%);background:${markerColor};border-radius:2px;box-shadow:0 0 0 1px #ffffff;"></div>
        </div>
        <div style="font-size:${labelSize};color:#64748b;margin-top:2px;white-space:nowrap;">Ref: ${_escHtml(band.rangeText)}</div>
    </div>`;
}

function generateReport() {
    const isEn = currentLang === 'en';
    const unreviewedOcr = getUnreviewedOcrFields();
    if (unreviewedOcr.length > 0) {
        const modalEl = document.getElementById('reportModal');
        if (modalEl) modalEl.classList.remove('show');
        document.body.style.overflow = '';
        const listLines = unreviewedOcr
            .map(f => `• ${(isEn ? f.labelEn : f.labelAr)} (${f.value})`)
            .join('\n');
        showAlert(
            isEn ? '⚠️ OCR Review Required Before Report' : '⚠️ يجب مراجعة قيم OCR قبل إصدار التقرير',
            isEn
                ? `${unreviewedOcr.length} OCR-extracted field(s) still need review before generating the clinical report:\n${listLines}\n\nPlease confirm each flagged value in the OCR Review panel or edit it manually to unlock report generation.`
                : `توجد ${unreviewedOcr.length} قيمة مستخرجة آلياً (OCR) لا تزال بحاجة إلى مراجعة قبل إصدار التقرير:\n${listLines}\n\nيرجى تأكيد كل قيمة معلّمة في لوحة مراجعة OCR أو تعديلها يدوياً للمتابعة.`
        );
        if (typeof openOcrQuickConfirmSheet === 'function' && document.getElementById('ocrQuickConfirmModal')) {
            openOcrQuickConfirmSheet('global');
        } else if (ocrSplitReviewState && ocrSplitReviewState.activeModule) {
            ocrSplitReviewState.filterMode = 'needsReview';
            ocrSplitReviewState.expanded = true;
            renderOcrSplitReview(ocrSplitReviewState.activeModule);
        }
        return false;
    }

    const reportData = collectReportData();
    const invalidLabs = collectInvalidLabEntries();
    const medEval = evaluateMedicationInteractions();
    const calcSnapshotHtml = buildActiveCalculatorSummaryHtml(isEn, false);

    if (reportData.length === 0 && medEval.activeMeds.length === 0 && !calcSnapshotHtml) {
        if (invalidLabs.length > 0) {
            const details = invalidLabs.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'All entered lab values are outside plausible ranges and were excluded:\n' : 'جميع قيم التحاليل المدخلة غير منطقية وتم استبعادها:\n') + details);
        } else {
            showAlert('⚠️', isEn ? 'No data entered. Please fill in at least one lab module or select medications first.' : 'لا توجد بيانات مدخلة لإصدار التقرير. يرجى إدخال قيم في أحد الموديولات أو اختيار أدوية أولاً.');
        }
        return false;
    }

    const meta = getReportExportMetadata(reportData, medEval, isEn);
    const genderTitle = isEn ? 'Gender:' : 'الجنس:';
    const patientTitle = isEn ? 'Patient:' : 'المريض:';
    const modalNameInput = document.getElementById('reportModalPatientName');
    if (modalNameInput && modalNameInput.value !== meta.patientName) {
        modalNameInput.value = meta.patientName;
    }
    const patientBannerHtml = `<div id="reportPatientNameDisplay" class="report-patient-name" style="${meta.patientName ? '' : 'display:none;'}width:100%;font-size:0.95rem;color:var(--dark);padding-bottom:6px;margin-bottom:4px;border-bottom:1px solid #e2e8f0;text-align:start;">${meta.patientName ? `👤 ${patientTitle} <strong>${_escHtml(meta.patientName)}</strong>` : ''}</div>`;

    let html = `<div class="report-meta-bar" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:0.84rem;color:#475569;">
        ${patientBannerHtml}
        <div class="report-date" style="margin:0;text-align:inherit;">📅 ${_escHtml(meta.dateStr)}</div>
        <div class="report-gender">👤 ${genderTitle} <strong>${_escHtml(meta.genderLabel)}</strong> &nbsp;|&nbsp; <span style="background:var(--primary-light);color:var(--primary-dark);padding:2px 8px;border-radius:999px;font-weight:700;font-size:0.76rem;">${_escHtml(meta.scopeBadge)}</span></div>
    </div>`;
    if (meta.isDefaultGender) {
        html += buildDefaultGenderNoticeHtml(isEn, false, true);
    }
    if (invalidLabs.length > 0) {
        html += buildLabValidationWarningHtml(invalidLabs, isEn, false);
    }

    // Executive Clinical Summary Card (top of report, right above detailed lab table)
    html += buildExecutiveClinicalSummaryHtml(reportData, medEval, isEn, false);

    // Values Table
    if (reportData.length > 0) {
        const align = isEn ? 'left' : 'right';
        const th = isEn
            ? ['Module', 'Test', 'Value', 'Status']
            : ['الموديول', 'الفحص', 'القيمة', 'التقييم'];
        html += `<table class="report-table">
            <thead>
                <tr>
                    <th style="text-align:${align};">${th[0]}</th>
                    <th style="text-align:${align};">${th[1]}</th>
                    <th style="text-align:${align};">${th[2]}</th>
                    <th style="text-align:${align};">${th[3]}</th>
                </tr>
            </thead>
            <tbody>`;

        reportData.forEach(item => {
            const mod   = isEn ? (item.moduleEn || item.module) : item.module;
            const stat  = isEn ? (item.statusEn || item.status) : item.status;
            const hint  = isEn ? (item.hintEn || '') : (item.hintAr || '');
            const hintHtml = hint ? `<div class="report-lab-hint">${formatBidiSafeHtml(hint, isEn)}</div>` : '';
            const ocrTagHtml = buildOcrProvenanceTagHtml(item, isEn, false);
            const convNoteHtml = buildConversionProvenanceHtml(item, isEn, false);
            const refBandHtml = buildCompactRefBandHtml(item, false);
            html += `<tr>
                <td style="text-align:${align};word-break:normal;overflow-wrap:break-word;"><strong>${formatBidiSafeHtml(mod, isEn)}</strong></td>
                <td style="text-align:${align};"><span class="report-test-name" dir="ltr" style="unicode-bidi:isolate;">${_escHtml(item.test)}</span>${hintHtml}</td>
                <td style="text-align:${align};"><span class="report-val-text" dir="ltr" style="unicode-bidi:isolate;font-weight:600;">${_escHtml(item.value)}</span>${ocrTagHtml}${convNoteHtml}${refBandHtml}</td>
                <td style="text-align:${align};color:${_escHtml(item.color)};font-weight:700;word-break:normal;overflow-wrap:break-word;"><span class="report-status-text">${formatBidiSafeHtml(stat, isEn)}</span></td>
            </tr>`;
        });

        html += `</tbody></table>`;
    }

    // Clinical Recommendations & Summary
    const responses = getClinicalResponses(reportData);
    if (responses.length > 0) {
        const sumTitle = isEn ? '💬 Clinical Recommendations' : '💬 التوصيات والنصائح الإكلينيكية';
        html += `<div class="report-summary">
            <h4>${sumTitle}</h4>
            <ul>`;
        responses.forEach(r => {
            html += `<li style="letter-spacing:0;word-break:normal;overflow-wrap:break-word;">${formatBidiSafeHtml(r, isEn)}</li>`;
        });
        html += `</ul></div>`;
    }

    // Medication Interactions & Dosing Timing Summary
    html += buildReportMedicationSectionHtml(medEval, isEn, false, reportData.length === 0);

    // Optional Active Clinical Calculator Snapshot (only when computed in current session)
    if (calcSnapshotHtml) {
        html += calcSnapshotHtml;
    }

    // General Disclaimer
    const disc = isEn
        ? '⚠️ Reminder: This app is a clinical assistant and does not replace consultation with a qualified physician.'
        : '⚠️ تذكر: هذا التطبيق مساعد إكلينيكي ولا يغني عن استشارة الطبيب المختص.';
    html += `<div class="predefined-response" style="margin-top:12px; font-size:0.85rem;">${disc}</div>`;

    document.getElementById('reportBody').innerHTML = html;
    document.getElementById('reportModal').classList.add('show');
    document.body.style.overflow = 'hidden';
    return true;
}

function closeReportModal() {
    document.getElementById('reportModal').classList.remove('show');
    document.body.style.overflow = '';
}

var CBC_LAYMAN_HINTS = {
    'Hemoglobin': { ar: 'نسبة الهيموجلوبين / قوة الدم ونقل الأكسجين', en: 'Blood oxygen-carrying protein (anemia check)' },
    'Hematocrit': { ar: 'نسبة حجم كرات الدم الحمراء في الدم', en: 'Percentage of red blood cells in blood' },
    'RBC':        { ar: 'عدد كرات الدم الحمراء', en: 'Red blood cell count' },
    'MCV':        { ar: 'متوسط حجم كرية الدم الحمراء (يحدد نوع الأنيميا)', en: 'Average red blood cell size (anemia type)' },
    'MCH':        { ar: 'متوسط كمية الهيموجلوبين داخل الكرية', en: 'Average hemoglobin amount per red cell' },
    'MCHC':       { ar: 'تركيز الهيموجلوبين داخل كرات الدم الحمراء', en: 'Hemoglobin concentration inside red cells' },
    'RDW-CV':     { ar: 'مدى تفاوت أحجام كرات الدم الحمراء', en: 'Variation in red blood cell sizes' },
    'WBC':        { ar: 'كرات الدم البيضاء (المناعة ومقاومة العدوى)', en: 'White blood cells (immunity & infection)' },
    'Platelets':  { ar: 'الصفائح الدموية (تجلط الدم ووقف النزيف)', en: 'Blood platelets (clotting & bleeding control)' },
    'Ferritin':   { ar: 'مخزون الحديد الأساسي في الجسم', en: 'Stored iron reserves in the body' },
    'Serum Iron': { ar: 'نسبة الحديد الحر المتداول في الدم حالياً', en: 'Circulating iron level in blood' }
};

function collectReportData() {
    const data = [];
    const valOf = (id) => {
        if (typeof isFieldUnitUnverifiedBlocked === 'function' && isFieldUnitUnverifiedBlocked(id)) return null;
        const res = readLabNumber(id);
        return res.valid ? res.value : null;
    };
    const pushRow = (module, moduleEn, test, value, status, statusEn, severity, color, fieldId) => {
        const hintObj = CBC_LAYMAN_HINTS[test] || null;
        const fromOcr = Boolean(fieldId && isFieldOcrOrigin(fieldId));
        const meta = (fieldId && typeof ocrFieldMeta !== 'undefined' && ocrFieldMeta[fieldId]) ? ocrFieldMeta[fieldId] : null;
        const parsedInfo = fieldId ? readLabNumber(fieldId) : null;
        let originalValue = null;
        let originalUnit = null;
        let printedRefRange = null;
        if (fromOcr && meta) {
            if (meta.convertedFromUnit && meta.originalRawValue !== null && meta.originalRawValue !== undefined) {
                originalValue = meta.originalRawValue;
                originalUnit = meta.convertedFromUnit;
            }
            if (meta.printedRefRange) printedRefRange = meta.printedRefRange;
        } else if (parsedInfo && parsedInfo.convertedFromInput) {
            originalValue = parsedInfo.displayValue;
            originalUnit = parsedInfo.displayUnit;
        }
        data.push({
            module,
            moduleEn,
            test,
            value,
            status,
            statusEn,
            severity,
            color,
            fieldId: fieldId || null,
            fromOcr,
            ocrReviewed: fromOcr ? Boolean(meta && meta.reviewed) : false,
            originalValue,
            originalUnit,
            printedRefRange,
            hintAr: hintObj ? hintObj.ar : '',
            hintEn: hintObj ? hintObj.en : ''
        });
    };

    // Lipids
    const lipidTotal = valOf('lipidTotal');
    const lipidLDL = valOf('lipidLDL');
    const lipidHDL = valOf('lipidHDL');
    const lipidTG = valOf('lipidTG');

    if (lipidTotal !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (lipidTotal >= 240) { status = 'مرتفع جداً'; statusEn = 'Very High'; severity = 'danger'; color = '#e74c3c'; }
        else if (lipidTotal >= 200) { status = 'حدودي'; statusEn = 'Borderline'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الدهون', 'Lipids', 'Total Cholesterol', lipidTotal + ' mg/dL', status, statusEn, severity, color, 'lipidTotal');
    }
    if (lipidLDL !== null) {
        const ev = evaluateLdlStatus(lipidLDL);
        pushRow('الدهون', 'Lipids', 'LDL Cholesterol', lipidLDL + ' mg/dL', ev.ar, ev.en, ev.status, ev.color, 'lipidLDL');
    }
    if (lipidHDL !== null) {
        const hdlMin = getGenderRanges(getEffectiveGender(false)).hdl.min;
        let status = 'مثالي', statusEn = 'Optimal', severity = 'normal', color = '#27ae60';
        if (lipidHDL < hdlMin) { status = 'منخفض'; statusEn = 'Low'; severity = 'danger'; color = '#e74c3c'; }
        else if (lipidHDL < 60) { status = 'مقبول'; statusEn = 'Acceptable'; severity = 'normal'; color = '#27ae60'; }
        pushRow('الدهون', 'Lipids', 'HDL Cholesterol', lipidHDL + ' mg/dL', status, statusEn, severity, color, 'lipidHDL');
    }
    if (lipidTG !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (lipidTG >= 500) { status = 'مرتفع جداً'; statusEn = 'Very High'; severity = 'danger'; color = '#e74c3c'; }
        else if (lipidTG >= 200) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        else if (lipidTG >= 150) { status = 'حدودي'; statusEn = 'Borderline'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الدهون', 'Lipids', 'Triglycerides', lipidTG + ' mg/dL', status, statusEn, severity, color, 'lipidTG');
    }

    // Diabetes
    const diabetesFBS = valOf('diabetesFBS');
    const diabetesHbA1c = valOf('diabetesHbA1c');
    const diabetesRBS = valOf('diabetesRBS');

    if (diabetesFBS !== null) {
        const ev = evaluateDiabetesStatus('fbs', diabetesFBS);
        pushRow('السكري', 'Diabetes', 'Fasting Blood Sugar', diabetesFBS + ' mg/dL', ev.ar, ev.en, ev.status, ev.color, 'diabetesFBS');
    }
    if (diabetesHbA1c !== null) {
        const ev = evaluateDiabetesStatus('hba1c', diabetesHbA1c);
        pushRow('السكري', 'Diabetes', 'HbA1c', diabetesHbA1c + '%', ev.ar, ev.en, ev.status, ev.color, 'diabetesHbA1c');
    }
    if (diabetesRBS !== null) {
        const ev = evaluateDiabetesStatus('rbs', diabetesRBS);
        pushRow('السكري', 'Diabetes', 'Random Blood Sugar', diabetesRBS + ' mg/dL', ev.ar, ev.en, ev.status, ev.color, 'diabetesRBS');
    }

    // CBC & Iron Stores (unified gender-specific thresholds matching analyzeAnemia)
    const anemiaHb = valOf('anemiaHb');
    const anemiaHct = valOf('anemiaHct');
    const anemiaRBC = valOf('anemiaRBC');
    const anemiaMCV = valOf('anemiaMCV');
    const anemiaMCH = valOf('anemiaMCH');
    const anemiaMCHC = valOf('anemiaMCHC');
    const anemiaRDW = valOf('anemiaRDW');
    const anemiaWBC = valOf('anemiaWBC');
    const anemiaPLT = valOf('anemiaPLT');
    const anemiaFerritin = valOf('anemiaFerritin');
    const anemiaIron = valOf('anemiaIron');
    const anemiaRanges = getGenderRanges(getEffectiveGender(false));

    if (anemiaHb !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaHb < anemiaRanges.hb.danger) { status = 'منخفض — أنيميا'; statusEn = 'Low — Anemia'; severity = 'danger'; color = '#e74c3c'; }
        else if (anemiaHb < anemiaRanges.hb.warning) { status = 'حدودي منخفض'; statusEn = 'Borderline Low'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Hemoglobin', anemiaHb + ' g/dL', status, statusEn, severity, color, 'anemiaHb');
    }
    if (anemiaHct !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaHct < anemiaRanges.hct.danger) { status = 'منخفض'; statusEn = 'Low'; severity = 'danger'; color = '#e74c3c'; }
        else if (anemiaHct > anemiaRanges.hct.max) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Hematocrit', anemiaHct + '%', status, statusEn, severity, color, 'anemiaHct');
    }
    if (anemiaRBC !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaRBC < anemiaRanges.rbc.min) { status = 'منخفض'; statusEn = 'Low'; severity = 'danger'; color = '#e74c3c'; }
        else if (anemiaRBC > anemiaRanges.rbc.max) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'RBC', anemiaRBC + ' ×10⁶/µL', status, statusEn, severity, color, 'anemiaRBC');
    }
    if (anemiaMCV !== null) {
        const mcvEv = evaluateMcvStatus(anemiaMCV, anemiaHb, anemiaFerritin, anemiaRanges);
        pushRow('صورة الدم (CBC)', 'CBC', 'MCV', anemiaMCV + ' fL', mcvEv.ar, mcvEv.en, mcvEv.status, mcvEv.color, 'anemiaMCV');
    }
    if (anemiaMCH !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaMCH < 27.0) { status = 'منخفض (Hypochromic)'; statusEn = 'Low (Hypochromic)'; severity = anemiaMCH < 24.0 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (anemiaMCH > 33.0) { status = 'مرتفع (Hyperchromic)'; statusEn = 'High (Hyperchromic)'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'MCH', anemiaMCH + ' pg', status, statusEn, severity, color, 'anemiaMCH');
    }
    if (anemiaMCHC !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaMCHC < 32.0) { status = 'منخفض (Hypochromic)'; statusEn = 'Low (Hypochromic)'; severity = anemiaMCHC < 30.0 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (anemiaMCHC > 36.0) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'MCHC', anemiaMCHC + ' g/dL', status, statusEn, severity, color, 'anemiaMCHC');
    }
    if (anemiaRDW !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaRDW > 14.5) { status = 'مرتفع (Anisocytosis)'; statusEn = 'Elevated (Anisocytosis)'; severity = anemiaRDW > 16.5 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (anemiaRDW < 11.5) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'RDW-CV', anemiaRDW + '%', status, statusEn, severity, color, 'anemiaRDW');
    }
    if (anemiaWBC !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaWBC < 4.0) { status = 'منخفض — نقص كريات بيضاء (Leukopenia)'; statusEn = 'Low — Leukopenia'; severity = 'danger'; color = '#e74c3c'; }
        else if (anemiaWBC > 11.0) { status = 'مرتفع — زيادة كريات بيضاء (Leukocytosis)'; statusEn = 'High — Leukocytosis'; severity = 'danger'; color = '#e74c3c'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'WBC', anemiaWBC + ' ×10³/µL', status, statusEn, severity, color, 'anemiaWBC');
    }
    if (anemiaPLT !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaPLT < 150) { status = 'منخفض — نقص صفائح (Thrombocytopenia)'; statusEn = 'Low — Thrombocytopenia'; severity = 'danger'; color = '#e74c3c'; }
        else if (anemiaPLT > 450) { status = 'مرتفع — زيادة صفائح (Thrombocytosis)'; statusEn = 'High — Thrombocytosis'; severity = anemiaPLT > 600 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Platelets', anemiaPLT + ' ×10³/µL', status, statusEn, severity, color, 'anemiaPLT');
    }
    if (anemiaFerritin !== null) {
        const ev = evaluateFerritinStatus(anemiaFerritin, anemiaRanges);
        pushRow('صورة الدم (CBC)', 'CBC', 'Ferritin', anemiaFerritin + ' ng/mL', ev.ar, ev.en, ev.status, ev.color, 'anemiaFerritin');
    }
    if (anemiaIron !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaIron < 65) { status = 'منخفض'; statusEn = 'Low'; severity = anemiaIron < 45 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (anemiaIron > 175) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Serum Iron', anemiaIron + ' µg/dL', status, statusEn, severity, color, 'anemiaIron');
    }
    const anemiaMPV = valOf('anemiaMPV');
    if (anemiaMPV !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.mpv;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaMPV < t.low) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        else if (anemiaMPV > t.high) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'MPV', anemiaMPV + ' fL', status, statusEn, severity, color, 'anemiaMPV');
    }
    const anemiaANC = valOf('anemiaANC');
    if (anemiaANC !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.anc;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaANC < t.severeLow) { status = 'نقص عدلات شديد (< 0.5)'; statusEn = 'Severe Neutropenia (< 0.5)'; severity = 'danger'; color = '#e74c3c'; }
        else if (anemiaANC < t.low) { status = 'نقص العدلات (Neutropenia)'; statusEn = 'Low — Neutropenia'; severity = 'danger'; color = '#e74c3c'; }
        else if (anemiaANC > t.high) { status = 'مرتفع (Neutrophilia)'; statusEn = 'High (Neutrophilia)'; severity = anemiaANC > t.markedHigh ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Absolute Neutrophils (ANC)', anemiaANC + ' ×10³/µL', status, statusEn, severity, color, 'anemiaANC');
    }
    const anemiaALC = valOf('anemiaALC');
    if (anemiaALC !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.alc;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaALC < t.low) { status = 'منخفض (Lymphopenia)'; statusEn = 'Low (Lymphopenia)'; severity = 'warning'; color = '#f39c12'; }
        else if (anemiaALC > t.high) { status = 'مرتفع (Lymphocytosis)'; statusEn = 'High (Lymphocytosis)'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Absolute Lymphocytes (ALC)', anemiaALC + ' ×10³/µL', status, statusEn, severity, color, 'anemiaALC');
    }
    const anemiaMonocytes = valOf('anemiaMonocytes');
    if (anemiaMonocytes !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.monocytes;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaMonocytes < t.low) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        else if (anemiaMonocytes > t.high) { status = 'مرتفع (Monocytosis)'; statusEn = 'High (Monocytosis)'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Absolute Monocytes', anemiaMonocytes + ' ×10³/µL', status, statusEn, severity, color, 'anemiaMonocytes');
    }
    const anemiaEosinophils = valOf('anemiaEosinophils');
    if (anemiaEosinophils !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.eosinophils;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaEosinophils > t.high) { status = 'مرتفع (Eosinophilia)'; statusEn = 'High (Eosinophilia)'; severity = anemiaEosinophils > t.markedHigh ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Absolute Eosinophils', anemiaEosinophils + ' ×10³/µL', status, statusEn, severity, color, 'anemiaEosinophils');
    }
    const anemiaBasophils = valOf('anemiaBasophils');
    if (anemiaBasophils !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.basophils;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (anemiaBasophils > t.high) { status = 'مرتفع (Basophilia)'; statusEn = 'High (Basophilia)'; severity = 'warning'; color = '#f39c12'; }
        pushRow('صورة الدم (CBC)', 'CBC', 'Absolute Basophils', anemiaBasophils + ' ×10³/µL', status, statusEn, severity, color, 'anemiaBasophils');
    }

    // Uric Acid (unified gender-specific thresholds matching analyzeUric)
    const uricValue = valOf('uricValue');
    const uricRanges = getGenderRanges(getEffectiveGender(true)).uric;

    if (uricValue !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (uricValue > uricRanges.max) { status = 'مرتفع'; statusEn = 'High'; severity = 'danger'; color = '#e74c3c'; }
        else if (uricValue < uricRanges.min) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        pushRow('اليوريك', 'Uric Acid', 'Uric Acid', uricValue + ' mg/dL', status, statusEn, severity, color, 'uricValue');
    }

    // Thyroid
    const thyroidTSH = valOf('thyroidTSH');
    const thyroidT4 = valOf('thyroidT4');

    if (thyroidTSH !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (thyroidTSH > 4.5) { status = 'خمول'; statusEn = 'Hypothyroid'; severity = 'danger'; color = '#e74c3c'; }
        else if (thyroidTSH < 0.4) { status = 'نشاط'; statusEn = 'Hyperthyroid'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الغدة', 'Thyroid', 'TSH', thyroidTSH + ' mIU/L', status, statusEn, severity, color, 'thyroidTSH');
    }
    if (thyroidT4 !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (thyroidT4 < 0.8) { status = 'منخفض'; statusEn = 'Low'; severity = 'danger'; color = '#e74c3c'; }
        else if (thyroidT4 > 1.8) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الغدة', 'Thyroid', 'Free T4', thyroidT4 + ' ng/dL', status, statusEn, severity, color, 'thyroidT4');
    }
    const hormoneProlactin = valOf('hormoneProlactin');
    const hormoneTestosterone = valOf('hormoneTestosterone');
    const hormonePSA = valOf('hormonePSA');
    if (hormoneProlactin !== null) {
        const prlR = getGenderRanges(getEffectiveGender(false)).prolactin;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (hormoneProlactin > prlR.max) { status = 'مرتفع (Hyperprolactinemia)'; statusEn = 'High (Hyperprolactinemia)'; severity = hormoneProlactin > prlR.max * 2 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (hormoneProlactin < prlR.min) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الغدة والهرمونات', 'Thyroid & Hormones', 'Prolactin', hormoneProlactin + ' ng/mL', status, statusEn, severity, color, 'hormoneProlactin');
    }
    if (hormoneTestosterone !== null) {
        const tR = getGenderRanges(getEffectiveGender(false)).testosterone;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (hormoneTestosterone < tR.min) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        else if (hormoneTestosterone > tR.max) { status = 'مرتفع'; statusEn = 'High'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الغدة والهرمونات', 'Thyroid & Hormones', 'Total Testosterone', hormoneTestosterone + ' ng/dL', status, statusEn, severity, color, 'hormoneTestosterone');
    }
    if (hormonePSA !== null) {
        if (getEffectiveGender(false) === 'female') {
            pushRow('الغدة والهرمونات', 'Thyroid & Hormones', 'Total PSA', 'N/A', 'غير منطبق (خاص بالذكور)', 'N/A (Male-specific)', 'normal', '#64748b', 'hormonePSA');
        } else {
            const pT = LAB_CLINICAL_THRESHOLDS.psa;
            let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
            if (hormonePSA > pT.highAlert) { status = 'مرتفع جداً (> 10)'; statusEn = 'Markedly Elevated (> 10)'; severity = 'danger'; color = '#e74c3c'; }
            else if (hormonePSA >= pT.normalMax) { status = 'مرتفع (≥ 4.0 — يتطلب تقييماً)'; statusEn = 'Elevated (≥ 4.0 — Evaluate)'; severity = 'warning'; color = '#f39c12'; }
            pushRow('الغدة والهرمونات', 'Thyroid & Hormones', 'Total PSA', hormonePSA + ' ng/mL', status, statusEn, severity, color, 'hormonePSA');
        }
    }

    // Vitamins & Minerals
    const vitaminD = valOf('vitaminD');
    const vitaminB12 = valOf('vitaminB12');
    const mineralMg = valOf('mineralMg');

    if (vitaminD !== null) {
        let status = 'كافٍ', statusEn = 'Sufficient', severity = 'normal', color = '#27ae60';
        if (vitaminD < 20) { status = 'نقص حاد'; statusEn = 'Severe Deficiency'; severity = 'danger'; color = '#e74c3c'; }
        else if (vitaminD < 30) { status = 'غير كافٍ'; statusEn = 'Insufficient'; severity = 'warning'; color = '#f39c12'; }
        pushRow('فيتامين د', 'Vitamin D', 'Vitamin D', vitaminD + ' ng/mL', status, statusEn, severity, color, 'vitaminD');
    }
    if (vitaminB12 !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (vitaminB12 < 187) { status = 'منخفض — نقص B12'; statusEn = 'Low — Deficiency'; severity = 'danger'; color = '#e74c3c'; }
        else if (vitaminB12 < 300) { status = 'حدودي منخفض'; statusEn = 'Borderline Low'; severity = 'warning'; color = '#f39c12'; }
        else if (vitaminB12 > 883) { status = 'مرتفع'; statusEn = 'Elevated'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الفيتامينات والمعادن', 'Vitamins & Minerals', 'Vitamin B12', vitaminB12 + ' pg/mL', status, statusEn, severity, color, 'vitaminB12');
    }
    if (mineralMg !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (mineralMg < 1.6) { status = 'منخفض'; statusEn = 'Low'; severity = mineralMg < 1.3 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (mineralMg > 2.6) { status = 'مرتفع'; statusEn = 'High'; severity = mineralMg > 3.5 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('الفيتامينات والمعادن', 'Vitamins & Minerals', 'Magnesium', mineralMg + ' mg/dL', status, statusEn, severity, color, 'mineralMg');
    }

    // Renal, Liver, Electrolytes & Inflammatory Markers
    const chemSodium = valOf('chemSodium');
    const chemPotassium = valOf('chemPotassium');
    const chemBUN = valOf('chemBUN');
    const chemCreatinine = valOf('chemCreatinine');
    const chemALT = valOf('chemALT');
    const chemAST = valOf('chemAST');
    const chemAlbumin = valOf('chemAlbumin');
    const chemCRP = valOf('chemCRP');

    if (chemSodium !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemSodium < 136) { status = 'منخفض (Hyponatremia)'; statusEn = 'Low (Hyponatremia)'; severity = chemSodium < 130 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (chemSodium > 145) { status = 'مرتفع (Hypernatremia)'; statusEn = 'High (Hypernatremia)'; severity = chemSodium > 150 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('الكلى والكبد والشوارد', 'Renal, Liver & Electrolytes', 'Sodium (Na⁺)', chemSodium + ' mmol/L', status, statusEn, severity, color, 'chemSodium');
    }
    if (chemPotassium !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemPotassium < 3.5) { status = 'منخفض (Hypokalemia)'; statusEn = 'Low (Hypokalemia)'; severity = chemPotassium < 3.0 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (chemPotassium > 5.1) { status = 'مرتفع (Hyperkalemia)'; statusEn = 'High (Hyperkalemia)'; severity = chemPotassium > 5.5 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('الكلى والكبد والشوارد', 'Renal, Liver & Electrolytes', 'Potassium (K⁺)', chemPotassium + ' mmol/L', status, statusEn, severity, color, 'chemPotassium');
    }
    if (chemBUN !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemBUN > 20) { status = 'مرتفع'; statusEn = 'Elevated'; severity = chemBUN > 35 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        else if (chemBUN < 6) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الكلى والكبد والشوارد', 'Renal, Liver & Electrolytes', 'BUN', chemBUN + ' mg/dL', status, statusEn, severity, color, 'chemBUN');
    }
    if (chemCreatinine !== null) {
        const crR = getGenderRanges(getEffectiveGender(false)).creatinine;
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemCreatinine > crR.markedHigh) { status = 'مرتفع بشكل ملحوظ'; statusEn = 'Markedly Elevated'; severity = 'danger'; color = '#e74c3c'; }
        else if (chemCreatinine > crR.max) { status = 'مرتفع'; statusEn = 'Elevated'; severity = 'warning'; color = '#f39c12'; }
        else if (chemCreatinine < crR.lowWarn) { status = 'منخفض'; statusEn = 'Low'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الكلى والكبد والشوارد', 'Renal, Liver & Electrolytes', 'Serum Creatinine', chemCreatinine + ' mg/dL', status, statusEn, severity, color, 'chemCreatinine');
    }
    if (chemALT !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemALT > 55) { status = 'مرتفع'; statusEn = 'Elevated'; severity = chemALT > 110 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('الكلى والكبد والشوارد', 'Renal, Liver & Electrolytes', 'ALT (SGPT)', chemALT + ' U/L', status, statusEn, severity, color, 'chemALT');
    }
    if (chemAST !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemAST > 40) { status = 'مرتفع'; statusEn = 'Elevated'; severity = chemAST > 80 ? 'danger' : 'warning'; color = severity === 'danger' ? '#e74c3c' : '#f39c12'; }
        pushRow('الكلى والكبد والشوارد', 'Renal, Liver & Electrolytes', 'AST (SGOT)', chemAST + ' U/L', status, statusEn, severity, color, 'chemAST');
    }
    if (chemAlbumin !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemAlbumin < 2.8) { status = 'منخفض بشكل ملحوظ (Hypoalbuminemia)'; statusEn = 'Markedly Low (Hypoalbuminemia)'; severity = 'danger'; color = '#e74c3c'; }
        else if (chemAlbumin < 3.5) { status = 'منخفض (Hypoalbuminemia)'; statusEn = 'Low (Hypoalbuminemia)'; severity = 'warning'; color = '#f39c12'; }
        else if (chemAlbumin > 5.0) { status = 'مرتفع'; statusEn = 'Elevated'; severity = 'warning'; color = '#f39c12'; }
        pushRow('الكلى والكبد والشوارد', 'Renal, Liver & Electrolytes', 'Serum Albumin', chemAlbumin + ' g/dL', status, statusEn, severity, color, 'chemAlbumin');
    }
    if (chemCRP !== null) {
        let status = 'طبيعي', statusEn = 'Normal', severity = 'normal', color = '#27ae60';
        if (chemCRP > 10.0) { status = 'مرتفع (مؤشر التهاب)'; statusEn = 'Elevated (Inflammation)'; severity = 'danger'; color = '#e74c3c'; }
        else if (chemCRP >= 5.0) { status = 'حدودي / مرتفع قليلاً'; statusEn = 'Borderline / Mildly Elevated'; severity = 'warning'; color = '#f39c12'; }
        pushRow('مؤشرات الالتهاب', 'Inflammatory Markers', 'CRP (C-Reactive Protein)', chemCRP + ' mg/L', status, statusEn, severity, color, 'chemCRP');
    }

    return data;
}

function getProlactinClinicalNote(isMale, isEn, compact) {
    if (isMale) {
        if (compact) {
            return isEn
                ? 'Prolactin note: Stress, hypothyroidism, pituitary causes, or certain medications (e.g., antipsychotics, metoclopramide) can elevate prolactin.'
                : 'ملاحظة البرولاكتين: قد يرتفع هرمون البرولاكتين بسبب التوتر أو خمول الغدة الدرقية أو أسباب نخامية أو بعض الأدوية مثل مضادات الذهان والميتوكلوبراميد.';
        }
        return isEn
            ? 'Prolactin note: Stress, hypothyroidism, pituitary causes, and certain medications (e.g., antipsychotics, metoclopramide) can elevate prolactin (1 ng/mL ≈ 21.2 mIU/L).'
            : 'ملاحظة البرولاكتين: قد يرتفع هرمون البرولاكتين بسبب التوتر أو خمول الغدة الدرقية أو أسباب نخامية أو بعض الأدوية مثل مضادات الذهان والميتوكلوبراميد (1 ng/mL ≈ 21.2 mIU/L).';
    }
    if (compact) {
        return isEn
            ? 'Prolactin note: Pregnancy and lactation markedly elevate prolactin; stress, hypothyroidism, or certain medications can also raise levels.'
            : 'ملاحظة البرولاكتين: يرتفع هرمون البرولاكتين بشكل ملحوظ في الحمل والرضاعة، كما قد يرتفع بسبب التوتر أو خمول الغدة أو بعض الأدوية.';
    }
    return isEn
        ? 'Prolactin note: Pregnancy and lactation markedly elevate prolactin; stress, hypothyroidism, and certain medications (e.g., antipsychotics, metoclopramide) can also raise levels (1 ng/mL ≈ 21.2 mIU/L).'
        : 'ملاحظة البرولاكتين: يرتفع هرمون البرولاكتين بشكل ملحوظ أثناء الحمل والرضاعة، كما قد يرتفع بسبب التوتر أو خمول الغدة أو بعض الأدوية مثل مضادات الذهان والميتوكلوبراميد (1 ng/mL ≈ 21.2 mIU/L).';
}

function getClinicalResponses(reportData) {
    const responses = [];
    const seen = new Set();
    const isEn = currentLang === 'en';
    const langKey = isEn ? 'en' : 'ar';
    const addRec = (txt) => {
        if (txt && !seen.has(txt)) {
            seen.add(txt);
            responses.push(txt);
        }
    };
    const list = Array.isArray(reportData) ? reportData : [];
    const cbcRanges = getGenderRanges(getEffectiveGender(false));
    const uricRanges = getGenderRanges(getEffectiveGender(true)).uric;
    const isCbc = (it) => it && (it.module === 'صورة الدم (CBC)' || it.module === 'الأنيميا' || it.moduleEn === 'CBC' || it.moduleEn === 'Anemia');

    let addedDmConfirm = false;
    let addedDmPre = false;
    let addedHypochromic = false;

    const hbRow = list.find(x => isCbc(x) && x.test === 'Hemoglobin');
    const ferRow = list.find(x => isCbc(x) && x.test === 'Ferritin');
    const mcvRow = list.find(x => isCbc(x) && x.test === 'MCV');
    const hbValForCbc = hbRow ? parseFloat(hbRow.value) : NaN;
    const ferValForCbc = ferRow ? parseFloat(ferRow.value) : NaN;
    const mcvValForCbc = mcvRow ? parseFloat(mcvRow.value) : NaN;

    list.forEach(item => {
        if (!item) return;
        const val = parseFloat(item.value);
        if (isNaN(val)) return;

        // Lipids
        if (item.module === 'الدهون' || item.moduleEn === 'Lipids') {
            if (item.test === 'Total Cholesterol') {
                if (val >= 240) addRec(CLINICAL.rec.lipid_total_danger[langKey]);
                else if (val >= 200) addRec(CLINICAL.rec.lipid_total_warn[langKey]);
            } else if (item.test === 'LDL Cholesterol') {
                if (val >= 160) addRec(CLINICAL.rec.ldl_statin[langKey]);
                if (val >= 130) {
                    addRec(CLINICAL.rec.ldl_diet[langKey]);
                    addRec(predefinedResponses.lipids[langKey]);
                }
            } else if (item.test === 'HDL Cholesterol' && val < cbcRanges.hdl.min) {
                addRec(CLINICAL.rec.hdl_low[langKey]);
            } else if (item.test === 'Triglycerides') {
                if (val >= 500) addRec(CLINICAL.rec.tg_pancreatitis[langKey]);
                if (val >= 200) addRec(CLINICAL.rec.tg_diet[langKey]);
            }
        }

        // Diabetes
        if (item.module === 'السكري' || item.moduleEn === 'Diabetes') {
            if (item.test === 'HbA1c') {
                if (val > 7) {
                    addRec(predefinedResponses.diabetes[langKey]);
                    addRec(CLINICAL.rec.dm_confirm[langKey]);
                    addedDmConfirm = true;
                } else if (val >= 6.5 && !addedDmConfirm) {
                    addRec(CLINICAL.rec.dm_confirm[langKey]);
                    addedDmConfirm = true;
                } else if (val >= 5.7 && !addedDmPre) {
                    addRec(CLINICAL.rec.prediabetes[langKey]);
                    addRec(CLINICAL.rec.prediabetes_life[langKey]);
                    addedDmPre = true;
                }
            } else if (item.test === 'Fasting Blood Sugar') {
                if (val >= 126 && !addedDmConfirm) {
                    addRec(CLINICAL.rec.dm_confirm[langKey]);
                    addedDmConfirm = true;
                } else if (val >= 100 && val < 126 && !addedDmPre) {
                    addRec(CLINICAL.rec.prediabetes[langKey]);
                    addRec(CLINICAL.rec.prediabetes_life[langKey]);
                    addedDmPre = true;
                }
            } else if (item.test === 'Random Blood Sugar') {
                if (val >= 200) addRec(CLINICAL.rec.dm_rbs_confirm[langKey]);
                else if (val >= 140) addRec(CLINICAL.rec.dm_rbs_followup[langKey]);
            }
        }

        // CBC & Iron Stores
        if (isCbc(item)) {
            if (item.test === 'Hemoglobin') {
                if (val < cbcRanges.hb.danger) {
                    addRec(CLINICAL.rec.anemia_confirm[langKey]);
                    addRec(predefinedResponses.anemia[langKey]);
                } else if (val < cbcRanges.hb.warning) {
                    addRec(CLINICAL.rec.hb_borderline_note[langKey]);
                }
            } else if (item.test === 'RBC') {
                if (val < cbcRanges.rbc.min) addRec(CLINICAL.rec.rbc_low[langKey]);
                else if (val > cbcRanges.rbc.max) addRec(CLINICAL.rec.rbc_high[langKey]);
            } else if (item.test === 'MCV') {
                const mcvEv = evaluateMcvStatus(val, hbValForCbc, ferValForCbc, cbcRanges);
                if (mcvEv.tier === 'mild_microcytic') {
                    if (mcvEv.isIsolatedMild) {
                        addRec(CLINICAL.rec.mcv_mild_isolated[langKey]);
                    } else {
                        addRec(CLINICAL.rec.mcv_mild_context[langKey]);
                        addRec(CLINICAL.rec.microcytic_labs[langKey]);
                    }
                } else if (mcvEv.tier === 'microcytic') {
                    addRec(CLINICAL.rec.microcytic[langKey]);
                    addRec(CLINICAL.rec.microcytic_labs[langKey]);
                } else if (mcvEv.tier === 'macrocytic') {
                    addRec(CLINICAL.rec.macrocytic[langKey]);
                    addRec(CLINICAL.rec.macrocytic_labs[langKey]);
                }
            } else if ((item.test === 'MCH' && val < 27.0) || (item.test === 'MCHC' && val < 32.0)) {
                if (!addedHypochromic) {
                    addRec(CLINICAL.rec.mch_mchc_low[langKey]);
                    addedHypochromic = true;
                }
            } else if (item.test === 'RDW-CV' && val > 14.5) {
                addRec((!isNaN(mcvValForCbc) && mcvValForCbc < 80) ? CLINICAL.rec.rdw_high_micro[langKey] : CLINICAL.rec.rdw_high[langKey]);
            } else if (item.test === 'WBC') {
                if (val < 4.0) addRec(CLINICAL.rec.wbc_low[langKey]);
                else if (val > 11.0) addRec(CLINICAL.rec.wbc_high[langKey]);
            } else if (item.test === 'Platelets') {
                if (val < 150) addRec(CLINICAL.rec.plt_low[langKey]);
                else if (val > 450) addRec(CLINICAL.rec.plt_high[langKey]);
            } else if (item.test === 'MPV' && (val < 7.5 || val > 11.5)) {
                addRec(langKey === 'en'
                    ? 'Abnormal MPV — interpret together with total platelet count and clinical context.'
                    : 'قيمة MPV خارج النطاق المعتاد — يُفسّر دائماً مع إجمالي الصفائح الدموية والتقييم السريري.');
            } else if (item.test === 'Absolute Neutrophils (ANC)') {
                if (val < 0.5) {
                    addRec(langKey === 'en'
                        ? 'Severe Neutropenia (ANC < 0.5 ×10³/µL) — urgent medical evaluation required due to serious infection risk.'
                        : 'نقص عدلات شديد (ANC < 0.5 ×10³/µL) — يتطلب تقييماً طبياً عاجلاً بسبب ارتفاع خطر العدوى الخطيرة.');
                } else if (val < 1.5) {
                    addRec(langKey === 'en'
                        ? 'Neutropenia (ANC < 1.5 ×10³/µL) — review infections and offending medications; seek prompt care if fever develops.'
                        : 'نقص العدلات (ANC < 1.5 ×10³/µL) — راجع العدوى أو الأدوية المسببة واستشر الطبيب فوراً عند حدوث حمى.');
                } else if (val > 7.5) {
                    addRec(langKey === 'en'
                        ? 'Elevated ANC (> 7.5 ×10³/µL) — may reflect bacterial infection, inflammation, stress, or steroid use.'
                        : 'ارتفاع العدلات المطلقة (> 7.5 ×10³/µL) — قد يعكس عدوى بكتيرية أو التهاباً أو إجهاداً أو استخدام الكورتيزون.');
                }
            } else if (item.test === 'Absolute Lymphocytes (ALC)' && (val < 1.0 || val > 4.0)) {
                addRec(langKey === 'en'
                    ? 'Abnormal ALC — correlate with viral infections, immune status, and full WBC differential.'
                    : 'قيمة الخلايا الليمفاوية المطلقة (ALC) خارج النطاق — تُفسّر مع العدوى الفيروسية والحالة المناعية وصورة الدم.');
            } else if (item.test === 'Absolute Eosinophils' && val > 0.5) {
                addRec(langKey === 'en'
                    ? 'Elevated Eosinophils (> 0.5 ×10³/µL) — consider allergic causes, asthma, parasitic infection, or drug reactions.'
                    : 'ارتفاع الحمضات المطلقة (> 0.5 ×10³/µL) — قد يرتبط بالحساسية أو الربو أو العدوى الطفيلية أو تفاعل دوائي.');
            } else if (item.test === 'Ferritin') {
                const ferEv = evaluateFerritinStatus(val, cbcRanges);
                if (ferEv.tier === 'depleted') {
                    addRec(CLINICAL.rec.ferritin_low[langKey]);
                    addRec(CLINICAL.rec.ferritin_context[langKey]);
                } else if (ferEv.tier === 'borderline') {
                    addRec(CLINICAL.rec.ferritin_borderline[langKey]);
                    addRec(CLINICAL.rec.ferritin_context[langKey]);
                } else if (ferEv.tier === 'elevated') {
                    addRec(CLINICAL.rec.ferritin_elevated[langKey]);
                }
            }
        }

        // Uric Acid
        if ((item.module === 'اليوريك' || item.moduleEn === 'Uric Acid') && item.test === 'Uric Acid') {
            if (val > uricRanges.max) {
                addRec(CLINICAL.rec.hyperuricemia[langKey]);
                addRec(CLINICAL.rec.uric_diet[langKey]);
                addRec(CLINICAL.rec.uric_hydration[langKey]);
                if (val > 9) addRec(CLINICAL.rec.uric_meds[langKey]);
            }
        }

        // Thyroid & Hormones
        if (item.module === 'الغدة' || item.moduleEn === 'Thyroid' || item.module === 'الغدة والهرمونات' || item.moduleEn === 'Thyroid & Hormones') {
            if (item.test === 'TSH') {
                if (val > 4.5) {
                    addRec(CLINICAL.rec.hypothyroid[langKey]);
                    addRec(thyroidMedicationAdvice[langKey]);
                } else if (val < 0.4) {
                    addRec(CLINICAL.rec.hyperthyroid[langKey]);
                }
            } else if (item.test === 'Free T4' && (val < 0.8 || val > 1.8)) {
                addRec(langKey === 'en'
                    ? 'Abnormal Free T4 — interpret together with TSH and thyroid symptoms or levothyroxine/antithyroid dosing with your physician.'
                    : 'قيمة Free T4 خارج النطاق المعتاد — يُفسّر دائماً مع TSH وأعراض الغدة أو جرعة أدوية الغدة الدرقية مع الطبيب.');
            } else if (item.test === 'Prolactin') {
                const prlR = cbcRanges.prolactin;
                if (prlR && val > prlR.max) {
                    addRec(getProlactinClinicalNote(getEffectiveGender(false) !== 'female', langKey === 'en', true));
                }
            } else if (item.test === 'Total PSA' && getEffectiveGender(false) !== 'female') {
                const psaMax = (typeof LAB_CLINICAL_THRESHOLDS !== 'undefined' && LAB_CLINICAL_THRESHOLDS.psa) ? LAB_CLINICAL_THRESHOLDS.psa.normalMax : 4.0;
                if (val >= psaMax) {
                    addRec(langKey === 'en'
                        ? 'Total PSA note: Age-specific ranges apply; elevated PSA is not specific for cancer (BPH, prostatitis, or recent manipulation can elevate it).'
                        : 'ملاحظة Total PSA: تُطبّق نطاقات عمرية؛ وارتفاع PSA غير خاص بالسرطان وحده (قد يرتفع مع BPH أو التهاب البروستاتا أو الفحص الحديث).');
                }
            } else if (item.test === 'Total Testosterone') {
                const tR = cbcRanges.testosterone;
                if (tR && (val < tR.min || val > tR.max)) {
                    addRec(langKey === 'en'
                        ? 'Total Testosterone outside reference range — confirm with an early-morning sample and clinical evaluation.'
                        : 'قيمة التستوستيرون الكلي خارج النطاق المرجعي — يُنصح بتأكيدها بعينة صباحية وتقييم طبي.');
                }
            }
        }

        // Hematocrit standalone low check (when Hemoglobin wasn't entered)
        if (isCbc(item) && item.test === 'Hematocrit' && val < cbcRanges.hct.danger && isNaN(hbValForCbc)) {
            addRec(CLINICAL.rec.anemia_confirm[langKey]);
        }

        // Vitamin D, B12, Magnesium & Serum Iron
        if ((item.module === 'فيتامين د' || item.moduleEn === 'Vitamin D' || item.module === 'الفيتامينات والمعادن' || item.moduleEn === 'Vitamins & Minerals') && item.test === 'Vitamin D') {
            if (val < 20) {
                addRec(CLINICAL.rec.vitd_severe[langKey]);
            } else if (val < 30) {
                addRec(CLINICAL.rec.vitd_insufficient[langKey]);
                addRec(CLINICAL.rec.vitd_sun[langKey]);
            }
        }
        if (item.test === 'Vitamin B12') {
            if (val < 300) {
                addRec(langKey === 'en'
                    ? 'Low/borderline Vitamin B12 — review symptoms, MCV, and long-term metformin or PPI exposure with your physician.'
                    : 'انخفاض أو حدّية فيتامين ب12 — يُنصح بمراجعة الأعراض وMCV واستخدام الميتفورمين أو PPI طويل الأمد مع الطبيب.');
            } else if (val > 883) {
                addRec(langKey === 'en'
                    ? 'Elevated Vitamin B12 (>883 pg/mL) — often reflects recent B12 supplementation; review supplements with your physician.'
                    : 'ارتفاع فيتامين ب12 (>883 pg/mL) — غالباً يرتبط بتناول مكملات أو حقن ب12 مؤخراً؛ يُنصح بمراجعتها مع الطبيب.');
            }
        }
        if (item.test === 'Magnesium' && (val < 1.6 || val > 2.6)) {
            addRec(langKey === 'en'
                ? 'Abnormal Magnesium — review diuretics, PPIs, magnesium-containing antacids/supplements, and potassium/calcium context.'
                : 'اضطراب المغنيسيوم — راجع مدرات البول أو PPI أو مكملات المغنيسيوم بالتوازي مع البوتاسيوم والكالسيوم.');
        }
        if (item.test === 'Serum Iron' && (val < 65 || val > 175)) {
            addRec(langKey === 'en'
                ? 'Abnormal Serum Iron — interpret alongside Ferritin, TIBC/transferrin saturation, and CBC indices.'
                : 'قيمة الحديد المصلي خارج النطاق المعتاد — يُفسّر دائماً مع الفيريتين وTIBC ومؤشرات صورة الدم.');
        }
        if ((item.test === 'Potassium (K⁺)' || item.test === 'Potassium') && (val < 3.5 || val > 5.1)) {
            addRec(langKey === 'en'
                ? 'Abnormal Potassium — review ACEi/ARB, spironolactone, diuretics, potassium supplements, and renal function promptly with a physician.'
                : 'اضطراب البوتاسيوم — يُنصح بمراجعة الطبيب قريباً وتقييم أدوية الضغط/المدرات ومكملات البوتاسيوم ووظائف الكلى.');
        }
        if ((item.test === 'Sodium (Na⁺)' || item.test === 'Sodium') && (val < 136 || val > 145)) {
            addRec(langKey === 'en'
                ? 'Abnormal Sodium — assess fluid balance and diuretic/medication causes with a physician.'
                : 'اضطراب الصوديوم — يُنصح بتقييم توازن السوائل والأدوية المؤثرة (كمدرات البول) مع الطبيب.');
        }
        if (item.test === 'BUN') {
            if (val > 20) {
                addRec(langKey === 'en'
                    ? 'Elevated BUN — correlate with Serum Creatinine, eGFR, hydration status, and NSAID/diuretic exposure.'
                    : 'ارتفاع BUN — يُفسّر مع الكرياتينين وeGFR وحالة الترطيب ومراجعة المسكنات أو مدرات البول.');
            } else if (val < 6) {
                addRec(langKey === 'en'
                    ? 'Low BUN (<6 mg/dL) — may reflect low protein intake, overhydration, or liver status; correlate clinically.'
                    : 'انخفاض BUN (<6 mg/dL) — قد يرتبط بقلة البروتين الغذائي أو زيادة السوائل أو حالة الكبد؛ يُفسّر سريرياً.');
            }
        }
        if (((item.test === 'ALT (SGPT)' || item.test === 'ALT') && val > 55) || ((item.test === 'AST (SGOT)' || item.test === 'AST') && val > 40)) {
            addRec(langKey === 'en'
                ? 'Elevated liver enzymes (ALT/AST) — review medications/supplements (including paracetamol, statins, herbals) and follow up medically.'
                : 'ارتفاع إنزيمات الكبد (ALT/AST) — يُنصح بمراجعة الأدوية والمكملات (بما فيها الباراسيتامول أو الأعشاب) والمتابعة الطبية.');
        }
        if (item.test === 'Serum Creatinine' || item.test === 'Creatinine') {
            const crR = cbcRanges.creatinine;
            if (val > crR.max) {
                addRec(langKey === 'en'
                    ? `Elevated Serum Creatinine (>${crR.max} mg/dL) — calculate eGFR/CrCl, review nephrotoxic agents (NSAIDs) and renal dose adjustments, and consult a physician.`
                    : `ارتفاع الكرياتينين (>${crR.max} mg/dL) — يُنصح بحساب eGFR / CrCl ومراجعة الأدوية المؤثرة على الكلى (كالمسكنات) وتعديل الجرعات مع الطبيب.`);
            } else if (val < crR.lowWarn) {
                addRec(langKey === 'en'
                    ? `Low Serum Creatinine (<${crR.lowWarn} mg/dL) — may reflect low muscle mass, pregnancy, or nutritional state; interpret clinically.`
                    : `انخفاض الكرياتينين (<${crR.lowWarn} mg/dL) — قد يعكس قلة الكتلة العضلية أو الحمل أو الحالة التغذوية؛ يُفسّر سريرياً.`);
            }
        }
        if (item.test === 'Serum Albumin' || item.test === 'Albumin') {
            if (val < 3.5) {
                addRec(langKey === 'en'
                    ? 'Low Serum Albumin (<3.5 g/dL) — calculate Corrected Calcium when evaluating Total Calcium, review protein-bound medications, and assess hepatic/renal/nutritional status.'
                    : 'انخفاض الألبومين (<3.5 g/dL) — يُنصح بحساب الكالسيوم المصحح ومراجعة الأدوية المرتبطة بالبروتين وتقييم الكبد والكلى والتغذية مع الطبيب.');
            } else if (val > 5.0) {
                addRec(langKey === 'en'
                    ? 'Elevated Serum Albumin (>5.0 g/dL) — often reflects dehydration/hemoconcentration; evaluate hydration.'
                    : 'ارتفاع الألبومين (>5.0 g/dL) — غالباً يرتبط بالجفاف؛ يُنصح بتقييم حالة الترطيب.');
            }
        }
        if (item.test === 'CRP (C-Reactive Protein)' || item.test === 'CRP') {
            if (val > 10.0) {
                addRec(langKey === 'en'
                    ? 'Elevated CRP (>10.0 mg/L) — indicates active inflammation or infection; correlate clinically with symptoms and WBC.'
                    : 'ارتفاع بروتين سي التفاعلي CRP (>10.0 mg/L) — يشير إلى التهاب أو عدوى نشطة؛ يُفسّر سريرياً مع الأعراض وكريات الدم البيضاء.');
                if (!isNaN(ferValForCbc)) {
                    addRec(langKey === 'en'
                        ? 'Inflammation & Ferritin Note: Because CRP is elevated (>10 mg/L), Ferritin acts as an acute-phase reactant and may appear falsely normal or elevated — Ferritin alone cannot exclude iron deficiency.'
                        : 'ملاحظة الالتهاب والفيريتين: مع ارتفاع CRP (>10 mg/L)، يتصرف الفيريتين كبروتين طور حاد وقد يظهر طبيعياً أو مرتفعاً بشكل كاذب — لذا لا يكفي وحده لاستبعاد نقص الحديد.');
                }
            } else if (val >= 5.0) {
                addRec(langKey === 'en'
                    ? 'Borderline/Mildly Elevated CRP (5.0–10.0 mg/L) — monitor clinically and discuss with your physician if symptoms persist.'
                    : 'ارتفاع بسيط أو حدودي في CRP (5.0–10.0 mg/L) — يُنصح بالمتابعة السريرية ومراجعة الطبيب عند استمرار الأعراض.');
            }
        }
    });

    return responses;
}

function confirmWhatsAppPatientPrivacy(patientName, isEn, options) {
    const cleanName = String(patientName || '').trim();
    const alwaysConfirm = Boolean(options && options.alwaysConfirm);
    if (!cleanName && !alwaysConfirm) return true;
    const promptMsg = cleanName
        ? (isEn
            ? `⚠️ Privacy Warning: This WhatsApp message includes health summary details and the patient name ("${cleanName}") and will be shared externally via WhatsApp. Confirm you want to open WhatsApp?`
            : `⚠️ تنبيه خصوصية: تحتوي رسالة واتساب على ملخص بيانات صحية واسم المريض ("${cleanName}") وسيتم مشاركتها خارج التطبيق عبر واتساب. هل تؤكد رغبتك في فتح واتساب؟`)
        : (isEn
            ? '⚠️ Privacy Warning: You are about to share health/medication summary text externally via WhatsApp. Confirm you want to open WhatsApp?'
            : '⚠️ تنبيه خصوصية: أنت على وشك مشاركة ملخص بيانات صحية/دوائية خارج التطبيق عبر واتساب. هل تؤكد رغبتك في فتح واتساب؟');
    if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        return Boolean(window.confirm(promptMsg));
    }
    return true;
}

function _openWhatsAppUrl(text) {
    return window.open('https://wa.me/?text=' + encodeURIComponent(String(text == null ? '' : text)), '_blank', 'noopener,noreferrer');
}

function shareWhatsApp() {
    const reportBody = document.getElementById('reportBody');
    const isEn = currentLang === 'en';
    const patientEl = reportBody && reportBody.querySelector('.report-patient-name');
    const identifiedName = (typeof getReportPatientName === 'function' && getReportPatientName())
        || (patientEl && patientEl.textContent ? patientEl.textContent.replace(/👤|Patient:|المريض:/g, '').trim() : '');
    if (!confirmWhatsAppPatientPrivacy(identifiedName, isEn, { alwaysConfirm: true })) return;
    const reportText = extractTextFromReport(reportBody);
    _openWhatsAppUrl(reportText);
}

async function shareReportPdfWhatsApp() {
    const reportBody = document.getElementById('reportBody');
    const isEn = currentLang === 'en';
    const patientEl = reportBody && reportBody.querySelector('.report-patient-name');
    const identifiedName = (typeof getReportPatientName === 'function' && getReportPatientName())
        || (patientEl && patientEl.textContent ? patientEl.textContent.replace(/👤|Patient:|المريض:/g, '').trim() : '');
    if (!confirmWhatsAppPatientPrivacy(identifiedName, isEn, { alwaysConfirm: true })) return;

    const reportData = collectReportData();
    const responses = getClinicalResponses(reportData);
    const medEval = evaluateMedicationInteractions();
    const now = new Date();
    const meta = getReportExportMetadata(reportData, medEval, isEn, now);
    const shortSummary = extractTextFromReport(reportBody);

    const pdfBtn = document.getElementById('modalSharePdfWaBtn');
    const origHtml = pdfBtn ? pdfBtn.innerHTML : '';
    if (pdfBtn) {
        pdfBtn.disabled = true;
        pdfBtn.textContent = isEn ? '⏳ Preparing PDF...' : '⏳ جاري تجهيز ملف PDF...';
    }

    try {
        await _loadLibraryWithFallback('jspdf');
        await _loadLibraryWithFallback('html2canvas');

        const pdfResult = await _buildCompactReportPdfDoc(reportData, responses, medEval, isEn, now);
        if (!pdfResult || !pdfResult.doc) {
            showStatusToast(isEn
                ? '⚠️ PDF generator is unavailable offline — opening formatted WhatsApp summary instead.'
                : '⚠️ محرك PDF غير متاح حالياً — سيتم فتح ملخص واتساب المنسق.', 4000);
            _openWhatsAppUrl(shortSummary);
            return;
        }

        const pdfBlob = pdfResult.doc.output('blob');
        const pdfFile = (typeof File === 'function')
            ? new File([pdfBlob], meta.filename, { type: 'application/pdf' })
            : null;

        const canNativeSharePdf = Boolean(
            pdfFile &&
            typeof navigator !== 'undefined' &&
            typeof navigator.share === 'function' &&
            (typeof navigator.canShare !== 'function' || navigator.canShare({ files: [pdfFile] }))
        );

        if (canNativeSharePdf) {
            try {
                await navigator.share({
                    files: [pdfFile],
                    title: meta.filename,
                    text: shortSummary
                });
                return;
            } catch (shareErr) {
                if (shareErr && shareErr.name === 'AbortError') return;
            }
        }

        // Desktop / unsupported browser fallback: download compact PDF + instruct user + open WhatsApp with formatted summary
        pdfResult.doc.save(meta.filename);
        showStatusToast(isEn
            ? `✅ Downloaded ${meta.filename} — attach it directly inside the WhatsApp chat.`
            : `✅ تم تحميل الملف (${meta.filename}) — يمكنك إرفاقه مباشرة داخل محادثة واتساب.`, 5500);
        _openWhatsAppUrl(shortSummary);
    } catch (err) {
        console.error('WhatsApp PDF share error:', err);
        showStatusToast(isEn
            ? '⚠️ Could not build PDF file — opening formatted WhatsApp message instead.'
            : '⚠️ تعذّر إنشاء ملف PDF — تم فتح رسالة واتساب المنسقة.', 4000);
        _openWhatsAppUrl(shortSummary);
    } finally {
        if (pdfBtn) {
            pdfBtn.disabled = false;
            pdfBtn.innerHTML = origHtml;
        }
    }
}

// Pure block-aware PDF page slice planner: snaps page cuts strictly to row/card/rec/footer boundaries & prevents orphaned headings
function computeSmartPdfPageSlices(totalHeightPx, maxSlicePx, atomicBlocks) {
    const total = Math.max(0, Math.round(Number(totalHeightPx) || 0));
    const maxSlice = Math.max(1, Math.round(Number(maxSlicePx) || 1));
    if (total === 0) return [];

    const blocks = Array.isArray(atomicBlocks)
        ? atomicBlocks
            .filter(b => b && Number.isFinite(b.top) && Number.isFinite(b.bottom) && b.bottom > b.top)
            .map(b => ({
                top: Math.max(0, Math.min(total, b.top)),
                bottom: Math.max(0, Math.min(total, b.bottom)),
                isHeading: Boolean(b.isHeading)
            }))
            .filter(b => b.bottom > b.top)
            .sort((a, b) => (a.top - b.top) || ((a.bottom - a.top) - (b.bottom - b.top)))
        : [];

    const slices = [];
    const minProgress = Math.max(40, Math.floor(maxSlice * 0.22));
    const headingAttachPx = Math.max(36, Math.floor(maxSlice * 0.06));
    const orphanHeadingZone = Math.floor(maxSlice * 0.80);
    const maxSnapBlockH = Math.floor(maxSlice * 0.88);
    let offsetY = 0;

    while (offsetY < total) {
        const rawEnd = Math.min(offsetY + maxSlice, total);
        if (rawEnd >= total) {
            slices.push({ top: offsetY, height: total - offsetY });
            break;
        }

        let cutY = rawEnd;

        // 1. Snap strictly above the earliest crossing atomic block (preferring inner rows/items over giant multi-page wrappers)
        let snappedInner = false;
        for (let i = 0; i < blocks.length; i++) {
            const b = blocks[i];
            if (b.top < rawEnd && b.bottom > rawEnd) {
                const blockH = b.bottom - b.top;
                if (blockH > maxSnapBlockH) continue;
                const candidate = Math.floor(b.top) - 4;
                if (candidate > offsetY + minProgress) {
                    cutY = candidate;
                    snappedInner = true;
                }
                break;
            }
        }
        if (!snappedInner) {
            for (let i = 0; i < blocks.length; i++) {
                const b = blocks[i];
                if (b.top < rawEnd && b.bottom > rawEnd) {
                    const candidate = Math.floor(b.top) - 4;
                    if (candidate > offsetY + minProgress) {
                        cutY = candidate;
                    }
                    break;
                }
            }
        }

        // 2. Avoid leaving a heading orphaned at the bottom of the page
        for (let i = blocks.length - 1; i >= 0; i--) {
            const b = blocks[i];
            if (!b.isHeading) continue;
            if (b.bottom <= cutY && (cutY - b.bottom) <= headingAttachPx && b.top > offsetY + minProgress) {
                cutY = Math.floor(b.top) - 4;
                break;
            }
            if (b.top >= offsetY + orphanHeadingZone && b.bottom <= cutY && b.top > offsetY + minProgress) {
                cutY = Math.floor(b.top) - 4;
                break;
            }
        }

        const sliceH = Math.max(1, Math.min(cutY - offsetY, total - offsetY));
        slices.push({ top: offsetY, height: sliceH });
        offsetY += sliceH;
    }
    return slices;
}


// ===== PRINTABLE REPORT, PDF EXPORT & WHATSAPP TEXT EXTRACTOR =====
function buildPrintableReportBody(reportData, responses, isEn, precomputedMedEval, nowDate) {
    const dir = isEn ? 'ltr' : 'rtl';
    const align = isEn ? 'left' : 'right';
    const oppAlign = isEn ? 'right' : 'left';
    const accent = userGender === 'female' ? '#d63384' : '#1a6fc4';
    const accentDark = userGender === 'female' ? '#b02a6e' : '#145a9e';
    const accentLight = userGender === 'female' ? '#fce4ec' : '#e3f2fd';

    const medEval = precomputedMedEval || evaluateMedicationInteractions();
    const meta = getReportExportMetadata(reportData, medEval, isEn, nowDate);

    let labSectionHtml = '';
    if (meta.hasLabs) {
        const headers = isEn
            ? ['Module', 'Test', 'Value', 'Status']
            : ['الموديول', 'الفحص', 'القيمة', 'التقييم'];

        const rowsHtml = reportData.map((item, idx) => {
            const mod = isEn ? (item.moduleEn || item.module) : item.module;
            const stat = isEn ? (item.statusEn || item.status) : item.status;
            const hint = isEn ? (item.hintEn || '') : (item.hintAr || '');
            const hintHtml = hint
                ? `<div class="report-lab-hint" style="font-size:10.5px;color:#64748b;margin-top:2px;line-height:1.35;font-weight:400;letter-spacing:0;word-break:normal;overflow-wrap:break-word;">${formatBidiSafeHtml(hint, isEn)}</div>`
                : '';
            const bg = idx % 2 === 0 ? '#f8f9fa' : '#ffffff';
            const ocrTagHtml = buildOcrProvenanceTagHtml(item, isEn, true);
            const convNoteHtml = buildConversionProvenanceHtml(item, isEn, true);
            const refBandHtml = buildCompactRefBandHtml(item, true);
            return `<tr style="background:${bg};break-inside:avoid;page-break-inside:avoid;">
                <td style="padding:10px 10px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#2c3e50;text-align:${align};word-break:normal;overflow-wrap:break-word;letter-spacing:0;vertical-align:top;">${formatBidiSafeHtml(mod, isEn)}</td>
                <td style="padding:10px 10px;border-bottom:1px solid #e5e7eb;color:#2c3e50;text-align:${align};vertical-align:top;"><span class="report-test-name" dir="ltr" style="unicode-bidi:isolate;display:inline-block;word-break:normal;overflow-wrap:break-word;font-weight:600;">${_escHtml(item.test)}</span>${hintHtml}</td>
                <td style="padding:10px 10px;border-bottom:1px solid #e5e7eb;color:#2c3e50;font-weight:600;text-align:${align};vertical-align:top;"><span class="report-val-text" dir="ltr" style="unicode-bidi:isolate;">${_escHtml(item.value)}</span>${ocrTagHtml}${convNoteHtml}${refBandHtml}</td>
                <td style="padding:10px 10px;border-bottom:1px solid #e5e7eb;color:${_escHtml(item.color)};font-weight:700;text-align:${align};word-break:normal;overflow-wrap:break-word;letter-spacing:0;vertical-align:top;"><span class="report-status-text">${formatBidiSafeHtml(stat, isEn)}</span></td>
            </tr>`;
        }).join('');

        labSectionHtml = `
            <div class="report-section-heading" style="background:${accent};color:#ffffff;padding:9px 14px;border-radius:6px;font-size:14px;font-weight:700;margin-bottom:12px;text-align:${align};letter-spacing:0;break-after:avoid;page-break-after:avoid;">
                ${isEn ? '🔬 Laboratory Results' : '🔬 نتائج التحاليل المخبرية'}
            </div>
            <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:13px;letter-spacing:0;">
                <colgroup>
                    <col style="width:18%;">
                    <col style="width:26%;">
                    <col style="width:26%;">
                    <col style="width:30%;">
                </colgroup>
                <thead style="display:table-header-group;">
                    <tr style="background:${accentLight};break-inside:avoid;page-break-inside:avoid;">
                        <th style="padding:10px 10px;color:${accentDark};text-align:${align};border-bottom:2px solid ${accent};font-weight:700;letter-spacing:0;">${headers[0]}</th>
                        <th style="padding:10px 10px;color:${accentDark};text-align:${align};border-bottom:2px solid ${accent};font-weight:700;letter-spacing:0;">${headers[1]}</th>
                        <th style="padding:10px 10px;color:${accentDark};text-align:${align};border-bottom:2px solid ${accent};font-weight:700;letter-spacing:0;">${headers[2]}</th>
                        <th style="padding:10px 10px;color:${accentDark};text-align:${align};border-bottom:2px solid ${accent};font-weight:700;letter-spacing:0;">${headers[3]}</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>`;
    }

    const recList = Array.isArray(responses) ? responses : getClinicalResponses(reportData);
    const recKeepWhole = recList.length <= 4 ? 'break-inside:avoid;page-break-inside:avoid;' : '';
    const recSection = recList.length > 0
        ? `<div class="report-rec-section report-section-card" style="margin-top:20px;background:#fff8e1;border:1px solid #f39c12;border-${align}:5px solid #f39c12;border-radius:10px;padding:16px 18px;letter-spacing:0;word-break:normal;overflow-wrap:break-word;${recKeepWhole}">
            <h3 class="report-section-heading" style="margin:0 0 10px 0;font-size:15px;color:#856404;text-align:${align};letter-spacing:0;break-after:avoid;page-break-after:avoid;">${isEn ? '💬 Clinical Recommendations' : '💬 التوصيات والنصائح الإكلينيكية'}</h3>
            <ul style="margin:0;padding-${align}:20px;color:#6c5303;font-size:13.5px;line-height:1.8;text-align:${align};letter-spacing:0;word-break:normal;overflow-wrap:break-word;">
                ${recList.map(r => `<li class="rec-item" style="margin-bottom:6px;letter-spacing:0;word-break:normal;overflow-wrap:break-word;break-inside:avoid;page-break-inside:avoid;">${formatBidiSafeHtml(r, isEn)}</li>`).join('')}
            </ul>
        </div>`
        : '';

    const medSection = buildReportMedicationSectionHtml(medEval, isEn, true, !meta.hasLabs);
    const calcSnapshotHtml = buildActiveCalculatorSummaryHtml(isEn, true);
    const executiveCardHtml = buildExecutiveClinicalSummaryHtml(reportData, medEval, isEn, true);
    const emptySection = (!meta.hasLabs && !meta.hasMeds && !calcSnapshotHtml)
        ? `<div class="report-empty-notice" style="padding:18px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;text-align:center;color:#64748b;font-size:13.5px;">${isEn ? 'No laboratory results or medications recorded in this report.' : 'لا توجد نتائج تحاليل أو أدوية مسجّلة في هذا التقرير.'}</div>`
        : '';

    const disclaimer = isEn
        ? '⚠️ This clinical summary is for educational purposes only and does not replace consultation with a qualified physician or pharmacist.'
        : '⚠️ هذا التقرير للأغراض التعليمية والإرشادية فقط ولا يغني عن استشارة الطبيب أو الصيدلي المختص.';

    const patientHeaderHtml = meta.patientName
        ? `<div style="margin-bottom:14px;padding:10px 14px;background:${accentLight};border:1px solid ${accent}44;border-inline-start:4px solid ${accent};border-radius:8px;font-size:14px;color:#2c3e50;letter-spacing:0;word-break:normal;overflow-wrap:break-word;text-align:start;">👤 ${isEn ? 'Patient Name:' : 'اسم المريض:'} <strong>${formatBidiSafeHtml(meta.patientName, isEn)}</strong></div>`
        : '';
    const defaultGenderBannerHtml = meta.isDefaultGender ? buildDefaultGenderNoticeHtml(isEn, true, true) : '';
    const invalidLabsHtml = buildLabValidationWarningHtml(collectInvalidLabEntries(), isEn, true);

    return `<div dir="${dir}" lang="${isEn ? 'en' : 'ar'}" style="font-family:'Tahoma','Segoe UI','Arial',sans-serif;color:#2c3e50;background:#ffffff;padding:0;margin:0;width:100%;box-sizing:border-box;letter-spacing:0;word-break:normal;overflow-wrap:break-word;hyphens:none;font-variant-ligatures:normal;">
        <div style="background:linear-gradient(135deg,${accent} 0%,${accentDark} 100%);color:#ffffff;padding:20px 24px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center;gap:16px;break-inside:avoid;page-break-inside:avoid;">
            <div style="text-align:${align};">
                <div style="font-size:22px;font-weight:800;"><span dir="ltr" style="unicode-bidi:isolate;">💊 MR.Pharma</span></div>
                <div style="font-size:13px;opacity:0.94;margin-top:4px;letter-spacing:0;">${formatBidiSafeHtml(meta.subtitle, isEn)}</div>
            </div>
            <div style="text-align:${oppAlign};font-size:12px;opacity:0.95;line-height:1.65;letter-spacing:0;">
                ${meta.patientName ? `<div>👤 ${isEn ? 'Patient:' : 'المريض:'} <strong>${formatBidiSafeHtml(meta.patientName, isEn)}</strong></div>` : ''}
                <div>📅 ${formatBidiSafeHtml(meta.dateStr, isEn)}</div>
                <div>👤 ${isEn ? 'Gender:' : 'الجنس:'} <strong>${formatBidiSafeHtml(meta.genderLabel, isEn)}</strong> &nbsp;|&nbsp; ${formatBidiSafeHtml(meta.scopeBadge, isEn)}</div>
            </div>
        </div>

        <div style="padding:20px 22px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 10px 10px;">
            ${patientHeaderHtml}
            ${defaultGenderBannerHtml}
            ${invalidLabsHtml}
            ${executiveCardHtml}
            ${labSectionHtml}
            ${recSection}
            ${medSection}
            ${calcSnapshotHtml}
            ${emptySection}

            <div class="report-footer-block report-footer" style="margin-top:22px;padding:12px 14px;background:#f1f5f9;border-radius:8px;text-align:center;font-size:11.5px;color:#64748b;line-height:1.6;break-inside:avoid;page-break-inside:avoid;">
                <div>${disclaimer}</div>
                <div style="margin-top:4px;font-weight:600;">MR.Pharma © 2026 | ${isEn ? 'Clinical Pharmacy Assistant' : 'مساعد الصيدلة الإكلينيكية'}</div>
            </div>
        </div>
    </div>`;
}

function buildPrintableReportHTML(reportData, responses, isEn, precomputedMedEval, nowDate) {
    const medEval = precomputedMedEval || evaluateMedicationInteractions();
    const meta = getReportExportMetadata(reportData, medEval, isEn, nowDate);
    const bodyMarkup = buildPrintableReportBody(reportData, responses, isEn, medEval, meta.now);
    return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'ar'}" dir="${isEn ? 'ltr' : 'rtl'}">
<head>
    <meta charset="UTF-8">
    <title>${_escHtml(meta.fileBase)}</title>
    <style>
@page { size: A4 portrait; margin: 12mm; }
* { box-sizing: border-box; }
body {
    margin: 0;
    padding: 16px;
    background: #ffffff;
    color: #2c3e50;
    font-family: 'Tahoma', 'Segoe UI', 'Arial', sans-serif;
    letter-spacing: 0;
    word-break: normal;
    overflow-wrap: break-word;
    hyphens: none;
    font-variant-ligatures: normal;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
}
p, li, td, th {
    orphans: 3;
    widows: 3;
    letter-spacing: 0;
    word-break: normal;
    overflow-wrap: break-word;
}
.exec-clinical-card {
    text-align: start;
    border-inline-start-width: 4px;
    border-inline-start-style: solid;
    break-inside: avoid;
    page-break-inside: avoid;
}
.exec-clinical-list {
    padding-inline-start: 18px;
    text-align: start;
}
table {
    border-collapse: collapse;
    width: 100%;
    table-layout: fixed;
}
thead {
    display: table-header-group;
}
tr,
.report-rec-section li,
.report-med-item,
.report-calc-snapshot,
.report-default-gender-note,
.lab-validation-warning,
.report-footer-block {
    break-inside: avoid;
    page-break-inside: avoid;
}
h3, h4, .report-section-heading {
    break-after: avoid;
    page-break-after: avoid;
}
    </style>
</head>
<body>${bodyMarkup}</body>
</html>`;
}

async function printReport() {
    const reportData = collectReportData();
    const invalidLabs = collectInvalidLabEntries();
    const medEval = evaluateMedicationInteractions();
    const isEn = currentLang === 'en';
    const hasCalcSnapshot = collectActiveCalculatorSummary(isEn).items.length > 0;
    if (reportData.length === 0 && medEval.activeMeds.length === 0 && !hasCalcSnapshot) {
        if (invalidLabs.length > 0) {
            const details = invalidLabs.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'All entered lab values are outside plausible ranges and were excluded:\n' : 'جميع قيم التحاليل المدخلة غير منطقية وتم استبعادها:\n') + details);
        } else {
            showAlert('⚠️', isEn ? 'No data entered. Please fill in at least one lab module or select medications first.' : 'لا توجد بيانات مدخلة لإصدار التقرير. يرجى إدخال قيم في أحد الموديولات أو اختيار أدوية أولاً.');
        }
        return;
    }

    // Load jsPDF + html2canvas lazily: prefers local ./vendor/ bundles, then SW-cached CDN
    const [jspdfOk, h2cOk] = await Promise.all([
        _loadLibraryWithFallback('jspdf'),
        _loadLibraryWithFallback('html2canvas')
    ]);

    if (jspdfOk && (h2cOk || isEn)) {
        await _doPrintReport();
    } else {
        console.warn('PDF libraries unavailable offline — opening bilingual RTL/LTR print fallback');
        showStatusToast(
            isEn
                ? '🖨️ Offline PDF library unavailable (needs internet or local ./vendor/ bundle) — opening bilingual print view.'
                : '🖨️ مكتبة تصدير PDF غير متاحة دون اتصال (تتطلب إنترنت أو تضمين محلي في ./vendor/) — يتم فتح وضع الطباعة.',
            4200
        );
        _printFallback();
    }
}

function _doEnglishVectorPdf(reportData, responses, precomputedMedEval, nowDate) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const sanitizeAscii = (s) => String(s || '')
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/×/g, 'x')
        .replace(/⁶/g, '^6')
        .replace(/³/g, '^3')
        .replace(/⁺/g, '+')
        .replace(/≥/g, '>=')
        .replace(/≤/g, '<=')
        .replace(/[µμ]/g, 'u')
        .replace(/[\u26A0\uFE0F]/g, '[!]')
        .replace(/[^\x20-\x7E]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const medEval = precomputedMedEval || evaluateMedicationInteractions();
    const meta = getReportExportMetadata(reportData, medEval, true, nowDate);

    const accent  = userGender === 'female' ? [214, 51, 132] : [26, 111, 196];
    const dark    = [44, 62, 80];
    const gray    = [127, 140, 141];
    const green   = [39, 174, 96];
    const red     = [231, 76, 60];
    const orange  = [243, 156, 18];

    const W = 210, M = 14, CW = W - M * 2;
    let y = 0;

    // Header
    doc.setFillColor(...accent);
    doc.rect(0, 0, W, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16); doc.setFont('helvetica', 'bold');
    doc.text('MR.Pharma', M, 12);
    doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text(sanitizeAscii(meta.subtitle), M, 19);
    doc.text(sanitizeAscii(meta.dateStrAscii), W - M, 19, { align: 'right' });
    y = 35;

    // Optional Patient Name
    const patientAscii = sanitizeAscii(meta.patientName);
    if (patientAscii) {
        doc.setTextColor(...dark); doc.setFontSize(10.5); doc.setFont('helvetica', 'bold');
        doc.text('Patient:', M, y);
        doc.setFont('helvetica', 'normal');
        doc.text(patientAscii, M + 18, y);
        y += 6.5;
    }

    // Gender & Report Scope
    doc.setTextColor(...dark); doc.setFontSize(10); doc.setFont('helvetica', 'bold');
    doc.text('Gender:', M, y);
    doc.setFont('helvetica', 'normal');
    doc.text(sanitizeAscii(meta.genderLabel), M + 18, y);
    doc.setFont('helvetica', 'bold');
    doc.text('Scope:', M + 70, y);
    doc.setFont('helvetica', 'normal');
    doc.text(sanitizeAscii(meta.scopeBadge), M + 86, y);
    y += 7;

    if (meta.isDefaultGender) {
        const dgLines = doc.splitTextToSize('[!] ' + sanitizeAscii(getDefaultGenderNoticeText(true)), CW - 6);
        const dgH = Math.max(8, dgLines.length * 4.4 + 4);
        doc.setFillColor(255, 251, 235);
        doc.setDrawColor(217, 119, 6);
        doc.roundedRect(M, y, CW, dgH, 2, 2, 'FD');
        doc.setTextColor(146, 64, 14); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.2);
        doc.text(dgLines, M + 3, y + 4.8);
        y += dgH + 4;
    } else {
        y += 1;
    }

    const invalidLabsVec = collectInvalidLabEntries();
    if (invalidLabsVec.length > 0) {
        const invLines = ['[!] Implausible Lab Values Excluded:'];
        invalidLabsVec.forEach(item => invLines.push('  - ' + sanitizeAscii(formatLabNumberWarning(item, true))));
        doc.setFontSize(8);
        const wrappedInv = invLines.map(l => doc.splitTextToSize(sanitizeAscii(l), CW - 6));
        const invH = 5 + wrappedInv.reduce((acc, lines) => acc + lines.length * 4.2, 0);
        if (y + invH > 272) { doc.addPage(); y = 20; }
        doc.setFillColor(254, 242, 242);
        doc.setDrawColor(220, 38, 38);
        doc.roundedRect(M, y, CW, invH, 2, 2, 'FD');
        doc.setTextColor(153, 27, 27);
        let iy = y + 4.8;
        wrappedInv.forEach((lines, idx) => {
            doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
            doc.text(lines, M + 3, iy);
            iy += lines.length * 4.2;
        });
        y += invH + 4;
    }

    // Executive Clinical Summary block (top of report, right above Lab Results)
    const execSummary = buildExecutiveClinicalSummaryData(reportData, medEval);
    if (execSummary.labs.length > 0 || execSummary.activeMeds.length > 0) {
        const execLines = [];
        if (execSummary.labs.length > 0) {
            if (execSummary.abnormalLabs.length === 0) {
                execLines.push('Labs: All entered labs are within reference limits.');
            } else {
                execLines.push(`Key Lab Highlights (${execSummary.abnormalLabs.length}/${execSummary.labs.length} flagged):`);
                execSummary.abnormalLabs.forEach(item => {
                    execLines.push(`  - ${sanitizeAscii(item.test)}: ${sanitizeAscii(item.value)} (${sanitizeAscii(item.statusEn || item.status)})`);
                });
            }
        }
        if (execSummary.activeMeds.length > 0) {
            if (execSummary.totalPriorityMedAlerts === 0) {
                execLines.push(`Medications: No high-priority interactions or timing alerts detected (${execSummary.activeMeds.length} active).`);
            } else {
                const labMedTxt = execSummary.labMedAlerts.length > 0 ? `, ${execSummary.labMedAlerts.length} Lab-Med` : '';
                execLines.push(`Medication Alerts (${execSummary.warningMeds.length} Warning, ${execSummary.spacingMeds.length} Timing${labMedTxt}):`);
                execSummary.priorityMeds.forEach(f => {
                    const sev = MED_SEVERITY_META[f.type] || MED_SEVERITY_META.spacing;
                    execLines.push(`  - [${sanitizeAscii(sev.labelEn)}] ${sanitizeAscii(f.titleEn)}`);
                });
                execSummary.labMedAlerts.forEach(a => {
                    const lbl = a.severity === 'warning' ? 'Lab-Med Warning' : 'Lab-Med Note';
                    execLines.push(`  - [${lbl}] ${sanitizeAscii(a.titleEn)}`);
                });
            }
        }
        execLines.push('Note: Educational guidance only; does not replace physician or pharmacist consultation.');

        doc.setFontSize(8.2);
        const wrappedExec = execLines.map(line => doc.splitTextToSize(sanitizeAscii(line), CW - 8));
        const execBoxH = 10 + wrappedExec.reduce((acc, lines) => acc + lines.length * 4.3, 0);
        if (y + execBoxH > 272) { doc.addPage(); y = 20; }
        const execStroke = (execSummary.dangerLabs.length > 0 || execSummary.warningMeds.length > 0 || execSummary.labMedWarnings.length > 0)
            ? red
            : ((execSummary.warningLabs.length > 0 || execSummary.spacingMeds.length > 0 || execSummary.labMedAlerts.length > 0) ? orange : accent);
        doc.setFillColor(248, 251, 255);
        doc.setDrawColor(...execStroke);
        doc.roundedRect(M, y, CW, execBoxH, 2.5, 2.5, 'FD');
        doc.setTextColor(...dark); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5);
        doc.text('Executive Clinical Summary', M + 4, y + 6);
        y += 10;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.2);
        wrappedExec.forEach((lines, idx) => {
            if (idx === wrappedExec.length - 1) {
                doc.setTextColor(...gray); doc.setFont('helvetica', 'italic');
            } else {
                doc.setTextColor(...dark); doc.setFont('helvetica', 'normal');
            }
            doc.text(lines, M + 4, y);
            y += lines.length * 4.3;
        });
        y += 6;
    }

    // Lab Results section
    if (reportData.length > 0) {
        doc.setFillColor(...accent);
        doc.rect(M, y, CW, 7, 'F');
        doc.setTextColor(255, 255, 255); doc.setFontSize(10); doc.setFont('helvetica', 'bold');
        doc.text('Laboratory Results', M + 2, y + 5);
        y += 10;

        doc.setFillColor(227, 242, 253);
        doc.rect(M, y, CW, 7, 'F');
        doc.setTextColor(...accent); doc.setFontSize(9); doc.setFont('helvetica', 'bold');
        doc.text('Module', M + 2,   y + 5);
        doc.text('Test',   M + 34,  y + 5);
        doc.text('Value',  M + 82,  y + 5);
        doc.text('Status', M + 120, y + 5);
        y += 9;

        const statusColW = CW - 122;
        reportData.forEach((item, i) => {
            doc.setFontSize(8.5);
            doc.setFont('helvetica', 'normal');
            const band = getReportReferenceBand(item);
            const valBase = item.fromOcr ? `${sanitizeAscii(item.value)} [OCR]` : sanitizeAscii(item.value);
            const convPdfTxt = formatConversionProvenanceText(item, true);
            const valWithConv = convPdfTxt ? `${valBase} (${sanitizeAscii(convPdfTxt)})` : valBase;
            const valTextWithRef = band && band.rangeText
                ? `${valWithConv} (Ref: ${sanitizeAscii(band.rangeText)})`
                : valWithConv;
            const modLines  = doc.splitTextToSize(sanitizeAscii(item.moduleEn || item.module), 30);
            const testLines = doc.splitTextToSize(sanitizeAscii(item.test), 46);
            doc.setFontSize(7.2);
            const hintLines = item.hintEn ? doc.splitTextToSize(sanitizeAscii(item.hintEn), 46) : [];
            doc.setFontSize(8.5);
            const valLines  = doc.splitTextToSize(valTextWithRef, 36);
            doc.setFont('helvetica', 'bold');
            const statusLines = doc.splitTextToSize(sanitizeAscii(item.statusEn || item.status), statusColW);
            const testColH = testLines.length * 4.2 + (hintLines.length ? hintLines.length * 3.3 + 0.8 : 0);
            const otherColH = Math.max(modLines.length, valLines.length, statusLines.length, 1) * 4.2;
            const rowH = Math.max(7, Math.max(testColH, otherColH) + 2.8);

            if (y + rowH > 272) { doc.addPage(); y = 20; }
            if (i % 2 === 0) {
                doc.setFillColor(248, 249, 250);
                doc.rect(M, y - 1, CW, rowH, 'F');
            }
            doc.setTextColor(...dark); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
            doc.text(modLines,  M + 2,  y + 4.2);
            doc.text(testLines, M + 34, y + 4.2);
            if (hintLines.length > 0) {
                doc.setTextColor(...gray); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2);
                doc.text(hintLines, M + 34, y + 4.2 + testLines.length * 4.2);
                doc.setTextColor(...dark); doc.setFontSize(8.5);
            }
            doc.text(valLines,  M + 82, y + 4.2);
            const statusColor = item.color === '#e74c3c' ? red : (item.color === '#f39c12' ? orange : green);
            doc.setTextColor(...statusColor); doc.setFont('helvetica', 'bold');
            doc.text(statusLines, M + 120, y + 4.2);
            y += rowH;
        });
        y += 6;
    } else if (medEval.activeMeds.length === 0) {
        doc.setTextColor(...gray); doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5);
        doc.text('No laboratory results or medications recorded in this report.', M, y + 4);
        y += 12;
    }

    // Clinical Recommendations
    if (responses.length > 0) {
        const wrapped = responses.map(r => doc.splitTextToSize('- ' + sanitizeAscii(r), CW - 6));
        const boxH = 10 + wrapped.reduce((acc, lines) => acc + lines.length * 5.2, 0);
        if (y + boxH > 274) { doc.addPage(); y = 20; }
        doc.setFillColor(255, 248, 220);
        doc.setDrawColor(243, 156, 18);
        doc.roundedRect(M, y, CW, boxH, 3, 3, 'FD');
        doc.setTextColor(133, 100, 4); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5);
        doc.text('Clinical Recommendations', M + 3, y + 6);
        y += 10;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
        wrapped.forEach(lines => {
            doc.text(lines, M + 3, y);
            y += lines.length * 5.2;
        });
        y += 6;
    }

    // Medication Interactions & Dosing Timing (ASCII-safe vector block)
    if (medEval.activeMeds.length > 0) {
        if (y > 248) { doc.addPage(); y = 20; }
        doc.setFillColor(...accent);
        doc.rect(M, y, CW, 7, 'F');
        doc.setTextColor(255, 255, 255); doc.setFontSize(10); doc.setFont('helvetica', 'bold');
        doc.text('Medication Interactions & Dosing Timing', M + 2, y + 5);
        y += 10;

        doc.setTextColor(...dark); doc.setFontSize(8.5); doc.setFont('helvetica', 'normal');
        const medNamesLine = doc.splitTextToSize('Active Medications: ' + sanitizeAscii(medEval.activeMeds.map(m => m.name).join(', ')), CW);
        doc.text(medNamesLine, M, y);
        y += medNamesLine.length * 4.8 + 2;

        if (medEval.findings.length === 0) {
            if (y > 272) { doc.addPage(); y = 20; }
            doc.setTextColor(...green); doc.setFont('helvetica', 'bold');
            doc.text('No flagged drug interactions or special dosing-spacing conflicts detected.', M, y);
            y += 7;
        } else {
            medEval.findings.forEach(f => {
                const sev = MED_SEVERITY_META[f.type] || MED_SEVERITY_META.note;
                const headerLines = doc.splitTextToSize('[' + sanitizeAscii(sev.labelEn) + '] ' + sanitizeAscii(f.titleEn), CW - 4);
                const detailLines = doc.splitTextToSize(sanitizeAscii(f.detailEn), CW - 4);
                const blockH = (headerLines.length + detailLines.length) * 4.6 + 4;
                if (y + blockH > 274) { doc.addPage(); y = 20; }
                const col = f.type === 'warning' ? red : (f.type === 'spacing' ? orange : accent);
                doc.setTextColor(...col); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
                doc.text(headerLines, M + 2, y);
                y += headerLines.length * 4.6;
                doc.setTextColor(...dark); doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
                doc.text(detailLines, M + 2, y);
                y += detailLines.length * 4.4 + 3;
            });
        }

        // Lab-Medication Cross-Alerts inside Medication Section (ASCII-safe vector block)
        const labMedAlertsVec = (medEval && Array.isArray(medEval.labMedAlerts))
            ? medEval.labMedAlerts
            : evaluateLabMedicationAlerts(medEval.activeMeds).alerts;
        if (labMedAlertsVec.length > 0) {
            if (y > 260) { doc.addPage(); y = 20; }
            doc.setTextColor(...accent); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
            doc.text('Lab-Medication Cross-Alerts:', M, y + 2);
            y += 7;
            labMedAlertsVec.forEach(a => {
                const isWarn = a.severity === 'warning';
                const lbl = isWarn ? 'Lab-Med Warning' : 'Lab-Med Note';
                const headerLines = doc.splitTextToSize('[' + lbl + '] ' + sanitizeAscii(a.titleEn), CW - 4);
                const detailLines = doc.splitTextToSize(sanitizeAscii(a.detailEn), CW - 4);
                const blockH = (headerLines.length + detailLines.length) * 4.6 + 4;
                if (y + blockH > 274) { doc.addPage(); y = 20; }
                const col = isWarn ? red : accent;
                doc.setTextColor(...col); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
                doc.text(headerLines, M + 2, y);
                y += headerLines.length * 4.6;
                doc.setTextColor(...dark); doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
                doc.text(detailLines, M + 2, y);
                y += detailLines.length * 4.4 + 3;
            });
        }
    }

    // Optional Active Clinical Calculators snapshot (non-intrusive when empty)
    const activeCalcVec = collectActiveCalculatorSummary(true);
    if (activeCalcVec.items.length > 0) {
        const calcVecLines = doc.splitTextToSize('Active Clinical Calculators: ' + sanitizeAscii(activeCalcVec.line), CW - 6);
        const calcBoxH = Math.max(9, calcVecLines.length * 4.5 + 5);
        if (y + calcBoxH > 274) { doc.addPage(); y = 20; }
        doc.setFillColor(240, 249, 255);
        doc.setDrawColor(2, 132, 199);
        doc.roundedRect(M, y, CW, calcBoxH, 2.5, 2.5, 'FD');
        doc.setTextColor(12, 74, 110); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.4);
        doc.text(calcVecLines, M + 3, y + 5.2);
        y += calcBoxH + 5;
    }

    if (y > 276) { doc.addPage(); }

    // Footer
    doc.setFillColor(236, 240, 241);
    doc.rect(0, 282, W, 15, 'F');
    doc.setTextColor(...gray); doc.setFontSize(7.5); doc.setFont('helvetica', 'italic');
    doc.text('Disclaimer: This report is for educational purposes only and does not replace professional medical advice.', W / 2, 288, { align: 'center' });
    doc.text('MR.Pharma (c) 2026 | Clinical Pharmacy Assistant', W / 2, 293, { align: 'center' });

    doc.save(meta.filename);
}

async function _buildCompactReportPdfDoc(reportData, responses, medEval, isEn, now) {
    if (typeof window.html2canvas !== 'function' || !window.jspdf || !window.jspdf.jsPDF) {
        return null;
    }
    const meta = getReportExportMetadata(reportData, medEval, isEn, now);
    let host = null;
    try {
        // Render styled bilingual RTL/LTR HTML using the browser's native Arabic shaping engine
        host = document.createElement('div');
        host.setAttribute('dir', isEn ? 'ltr' : 'rtl');
        host.setAttribute('lang', isEn ? 'en' : 'ar');
        host.style.cssText = `position:fixed;left:-10000px;top:0;width:794px;background:#ffffff;padding:24px;z-index:-1;pointer-events:none;direction:${isEn ? 'ltr' : 'rtl'};font-family:'Tahoma','Segoe UI','Arial',sans-serif;letter-spacing:0;word-break:normal;overflow-wrap:break-word;hyphens:none;`;
        host.innerHTML = buildPrintableReportBody(reportData, responses, isEn, medEval, now);
        document.body.appendChild(host);

        // Wait for font readiness & layout/Arabic glyph shaping before measuring and rasterizing
        if (document.fonts && document.fonts.ready) {
            await Promise.race([document.fonts.ready.catch(() => {}), new Promise(r => setTimeout(r, 400))]);
        }
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        // Measure atomic printable blocks before html2canvas so multi-page cuts never split rows/cards/recs/footer
        const hostRect = host.getBoundingClientRect();
        const hostMeasureH = Math.max(1, host.scrollHeight || hostRect.height || 1);
        const rawAtomicBlocks = Array.from(host.querySelectorAll(
            'tr, .exec-summary-card, .exec-clinical-card, .report-section-card, .report-rec-section li, .rec-item, .report-med-item, .report-calc-snapshot, .report-default-gender-note, .lab-validation-warning, .report-footer, .report-footer-block, .report-section-heading'
        )).map(el => {
            const rect = el.getBoundingClientRect();
            return {
                top: Math.max(0, rect.top - hostRect.top),
                bottom: Math.max(0, rect.bottom - hostRect.top),
                isHeading: el.classList.contains('report-section-heading')
            };
        });

        const canvasScale = Math.min(Math.max((typeof window !== 'undefined' && window.devicePixelRatio) || 1.5, 1.5), 1.85);
        const canvas = await window.html2canvas(host, {
            scale: canvasScale,
            useCORS: true,
            backgroundColor: '#ffffff',
            width: host.scrollWidth,
            windowWidth: host.scrollWidth
        });

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const marginX = 10;
        const marginY = 10;
        const renderWidthMm = 210 - marginX * 2;
        const printableH = 297 - marginY * 2;
        const pageSlicePx = Math.floor(canvas.width * (printableH / renderWidthMm));
        const scaleY = canvas.height / hostMeasureH;
        const scaledBlocks = rawAtomicBlocks.map(b => ({
            top: b.top * scaleY,
            bottom: b.bottom * scaleY,
            isHeading: b.isHeading
        }));

        const pageSlices = computeSmartPdfPageSlices(canvas.height, pageSlicePx, scaledBlocks);
        pageSlices.forEach((slice, pageIndex) => {
            const sliceTop = Math.max(0, Math.min(Math.round(slice.top), canvas.height - 1));
            const actualH = Math.max(1, Math.min(Math.round(slice.height), canvas.height - sliceTop));
            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = actualH;
            const ctx = sliceCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            ctx.drawImage(canvas, 0, sliceTop, canvas.width, actualH, 0, 0, canvas.width, actualH);

            const imgData = sliceCanvas.toDataURL('image/jpeg', 0.86);
            const renderHeightMm = (sliceCanvas.height / sliceCanvas.width) * renderWidthMm;
            if (pageIndex > 0) pdf.addPage();
            pdf.addImage(imgData, 'JPEG', marginX, marginY, renderWidthMm, renderHeightMm, undefined, 'FAST');
        });

        return { doc: pdf, meta };
    } finally {
        if (host && host.parentNode) host.parentNode.removeChild(host);
    }
}

async function _doPrintReport() {
    const reportData = collectReportData();
    const responses = getClinicalResponses(reportData);
    const medEval = evaluateMedicationInteractions();
    const isEn = currentLang === 'en';
    const now = new Date();
    const meta = getReportExportMetadata(reportData, medEval, isEn, now);

    try {
        if (typeof window.html2canvas === 'function' && window.jspdf && window.jspdf.jsPDF) {
            const built = await _buildCompactReportPdfDoc(reportData, responses, medEval, isEn, now);
            if (built && built.doc) {
                built.doc.save(meta.filename);
                return;
            }
        }

        // If html2canvas is unavailable in English mode, use clean ASCII-safe vector PDF
        if (isEn && window.jspdf && window.jspdf.jsPDF) {
            _doEnglishVectorPdf(reportData, responses, medEval, now);
            return;
        }

        // In Arabic mode without html2canvas, use clean native RTL print layout instead of broken helvetica
        _printFallback(reportData, responses, medEval, now);
    } catch (e) {
        console.error('PDF export error:', e);
        _printFallback(reportData, responses, medEval, now);
    }
}

function _printFallback(precollectedData, precollectedResponses, precomputedMedEval, nowDate) {
    const reportData = precollectedData || collectReportData();
    const responses = precollectedResponses || getClinicalResponses(reportData);
    const medEval = precomputedMedEval || evaluateMedicationInteractions();
    const isEn = currentLang === 'en';
    const now = nowDate instanceof Date ? nowDate : new Date();
    const meta = getReportExportMetadata(reportData, medEval, isEn, now);
    const fullHtml = buildPrintableReportHTML(reportData, responses, isEn, medEval, now);

    const pw = window.open('', '_blank');
    if (pw && !pw.closed) {
        pw.document.open();
        pw.document.write(fullHtml);
        pw.document.close();
        pw.focus();
        setTimeout(() => { try { pw.print(); } catch (err) { console.warn(err); } }, 350);
        return;
    }

    // Popup-blocker / standalone PWA fallback: print via dedicated @media print container
    const container = document.getElementById('printReportContainer');
    if (container) {
        const origTitle = document.title;
        document.title = meta.fileBase;
        container.innerHTML = buildPrintableReportBody(reportData, responses, isEn, medEval, now);
        document.body.classList.add('printing-report');
        let cleaned = false;
        const cleanup = () => {
            if (cleaned) return;
            cleaned = true;
            document.body.classList.remove('printing-report');
            container.innerHTML = '';
            document.title = origTitle;
        };
        window.addEventListener('afterprint', cleanup, { once: true });
        setTimeout(() => {
            window.print();
            setTimeout(cleanup, 1500);
        }, 150);
    }
}

function _cleanWhatsAppText(str) {
    return String(str == null ? '' : str)
        .replace(/\uFFFD/g, '')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/g, '')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function extractTextFromReport(element) {
    const isEn = currentLang === 'en';
    const cleanLine = (s) => _cleanWhatsAppText(String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/\s*\|\s*/g, ' • '));
    const dirMark = isEn ? '' : '\u200F';
    const divider = '────────────────────';

    const resolvePanelHeader = (rawMod) => {
        const low = String(rawMod || '').toLowerCase();
        if (low.includes('lipid') || low.includes('دهون')) {
            return isEn ? '🩸 *Lipids*' : '🩸 *الدهون*';
        }
        if (low.includes('diabet') || low.includes('سكر')) {
            return isEn ? '🍬 *Diabetes*' : '🍬 *السكري*';
        }
        if (low.includes('cbc') || low.includes('anem') || low.includes('صورة الدم') || low.includes('أنيميا')) {
            return isEn ? '🔴 *CBC*' : '🔴 *صورة الدم*';
        }
        if (low.includes('uric') || low.includes('يوريك')) {
            return isEn ? '💧 *Uric Acid*' : '💧 *اليوريك أسيد*';
        }
        if (low.includes('thyroid') || low.includes('غدة')) {
            return isEn ? '🦋 *Thyroid*' : '🦋 *الغدة الدرقية*';
        }
        if (low.includes('vitamin') || low.includes('mineral') || low.includes('فيتامين') || low.includes('معادن')) {
            return isEn ? '☀️ *Vitamins & Minerals*' : '☀️ *الفيتامينات والمعادن*';
        }
        if (low.includes('inflam') || low.includes('التهاب')) {
            return isEn ? '🔥 *Inflammatory Markers*' : '🔥 *مؤشرات الالتهاب*';
        }
        if (low.includes('renal') || low.includes('liver') || low.includes('electro') || low.includes('كلى') || low.includes('كبد') || low.includes('شوارد')) {
            return isEn ? '🧪 *Renal, Liver & Electrolytes*' : '🧪 *الكلى والكبد والشوارد*';
        }
        return rawMod ? `🔬 *${rawMod}*` : (isEn ? '🔬 *Laboratory Results*' : '🔬 *نتائج التحاليل*');
    };

    let text = isEn
        ? `📋 *Clinical Report — MR.Pharma*\n${divider}\n\n`
        : `\u200F📋 *تقرير الحالة الإكلينيكي — MR.Pharma*\n${divider}\n\n`;

    const patientEl = element && element.querySelector('.report-patient-name');
    const rawPatient = patientEl ? cleanLine(patientEl.textContent) : '';
    const fallbackName = !rawPatient ? cleanLine(getReportPatientName()) : '';
    if (rawPatient) {
        text += `${dirMark}${rawPatient}\n`;
    } else if (fallbackName) {
        text += isEn ? `👤 *Patient:* ${fallbackName}\n` : `\u200F👤 *المريض:* ${fallbackName}\n`;
    }

    const dateEl = element && element.querySelector('.report-date');
    if (dateEl) text += `${dirMark}${cleanLine(dateEl.textContent)}\n`;
    const genderEl = element && element.querySelector('.report-gender');
    if (genderEl) text += `${dirMark}${cleanLine(genderEl.textContent)}\n`;
    const defaultGenderEl = element && element.querySelector('.report-default-gender-note');
    let addedDefaultGenderLine = false;
    if (defaultGenderEl && cleanLine(defaultGenderEl.textContent)) {
        text += `${dirMark}_${cleanLine(defaultGenderEl.textContent)}_\n`;
        addedDefaultGenderLine = true;
    } else if (typeof isUsingDefaultGender === 'function' && isUsingDefaultGender(false)) {
        text += `${dirMark}_⚠️ ${cleanLine(getDefaultGenderNoticeText(isEn))}_\n`;
        addedDefaultGenderLine = true;
    }
    if (rawPatient || fallbackName || dateEl || genderEl || addedDefaultGenderLine) text += '\n';

    const rows = element ? element.querySelectorAll('.report-table tbody tr') : [];
    const flaggedLabs = [];
    if (rows.length > 0) {
        const panelOrder = [];
        const panelGroups = {};
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 4) {
                const modTxt  = cleanLine(cells[0].textContent);
                const testNode = (cells[1] && typeof cells[1].querySelector === 'function' && cells[1].querySelector('.report-test-name')) || cells[1];
                const valNode = (cells[2] && typeof cells[2].querySelector === 'function' && cells[2].querySelector('.report-val-text')) || cells[2];
                const statNode = (cells[3] && typeof cells[3].querySelector === 'function' && cells[3].querySelector('.report-status-text')) || cells[3];
                const testTxt = cleanLine(testNode.textContent);
                const valTxt  = cleanLine(valNode.textContent);
                const statTxt = cleanLine(statNode.textContent);
                const ocrTagNode = (cells[2] && typeof cells[2].querySelector === 'function') ? cells[2].querySelector('.report-ocr-tag') : null;
                const ocrTagTxt = ocrTagNode ? cleanLine(ocrTagNode.textContent) : '';
                const convNoteNode = (cells[2] && typeof cells[2].querySelector === 'function') ? cells[2].querySelector('.report-conv-note') : null;
                const convNoteTxt = convNoteNode ? cleanLine(convNoteNode.textContent) : '';
                const valBaseEn = ocrTagTxt ? `${valTxt} ${ocrTagTxt}` : valTxt;
                const valWithTagEn = convNoteTxt ? `${valBaseEn} (${convNoteTxt})` : valBaseEn;
                const valBaseAr = ocrTagTxt ? `\u200E${valTxt}\u200E · ${ocrTagTxt}` : `\u200E${valTxt}\u200E`;
                const valWithTagAr = convNoteTxt ? `${valBaseAr} (${convNoteTxt})` : valBaseAr;
                const statColor = String(cells[3].style && cells[3].style.color || '').toLowerCase();
                const isDanger = statColor.includes('231') || statColor.includes('e74c3c') || statColor.includes('c0392b');
                const isWarn = !isDanger && (statColor.includes('243') || statColor.includes('f39c12') || statColor.includes('e67e22'));
                const icon = isDanger ? '🚨' : (isWarn ? '⚠️' : '✅');

                if (isDanger || isWarn) {
                    flaggedLabs.push({
                        icon,
                        line: isEn
                            ? `*${testTxt}:* ${valWithTagEn} — _${statTxt}_`
                            : `*\u200E${testTxt}\u200E:* ${valWithTagAr} — _${statTxt}_`
                    });
                }

                const pHdr = resolvePanelHeader(modTxt);
                if (!panelGroups[pHdr]) {
                    panelGroups[pHdr] = [];
                    panelOrder.push(pHdr);
                }
                panelGroups[pHdr].push(isEn
                    ? `  ${icon} *${testTxt}:* ${valWithTagEn} — _${statTxt}_`
                    : `\u200F  ${icon} *\u200E${testTxt}\u200E:* ${valWithTagAr} — _${statTxt}_`);
            }
        });

        text += `${divider}\n`;
        panelOrder.forEach(pHdr => {
            text += `${dirMark}${pHdr}\n`;
            panelGroups[pHdr].forEach(line => { text += `${line}\n`; });
            text += '\n';
        });
    }

    const summaryItems = element ? element.querySelectorAll('.report-summary li') : [];
    const medActive = element && element.querySelector('.report-med-active');
    const medItems = element ? element.querySelectorAll('.report-med-summary .report-med-item:not(.report-lab-med-item)') : [];
    const labMedItems = element ? element.querySelectorAll('.report-med-summary .report-lab-med-item') : [];
    const calcSnapEl = element && element.querySelector('.report-calc-snapshot');
    const calcItemsList = [];
    if (calcSnapEl) {
        const rawCalc = _cleanWhatsAppText(String(calcSnapEl.textContent || '').replace(/\s+/g, ' '));
        if (rawCalc) {
            rawCalc.split(/\s*[•|]\s*/).map(s => cleanLine(s)).filter(Boolean).forEach(p => calcItemsList.push(p));
        }
    } else {
        const c = collectActiveCalculatorSummary(isEn);
        if (c.items.length > 0) {
            c.items.forEach(it => {
                const part = cleanLine(it);
                if (part) calcItemsList.push(part);
            });
        }
    }

    if (calcItemsList.length > 0) {
        text += `${divider}\n`;
        text += isEn ? `🧮 *Clinical Calculators*\n` : `\u200F🧮 *الحاسبات السريرية*\n`;
        calcItemsList.forEach(it => { text += `${dirMark}  • ${it}\n`; });
        text += '\n';
    }

    // Concise eye-friendly "Key Notes & Practical Tips" summary block (no raw | pipes)
    if (rows.length > 0) {
        text += `${divider}\n`;
        text += isEn ? `📌 *Key Notes & Practical Tips:*\n` : `\u200F📌 *أبرز الملاحظات والنصائح العملية:*\n`;
        if (flaggedLabs.length > 0) {
            text += isEn
                ? `  ⚠️ *${flaggedLabs.length} parameter(s) needing review:*\n`
                : `\u200F  ⚠️ *تحاليل خارج النطاق (${flaggedLabs.length}):*\n`;
            flaggedLabs.forEach(fl => {
                text += `${dirMark}  ${fl.icon} ${fl.line}\n`;
            });
        } else {
            text += isEn
                ? `  ✅ All entered labs are within reference limits.\n`
                : `\u200F  ✅ جميع التحاليل المدخلة ضمن الحدود المرجعية.\n`;
        }
        text += '\n';
    }

    // Dedicated Medications & Interactions section
    if (medActive || medItems.length > 0) {
        text += `${divider}\n`;
        text += isEn ? `💊 *Medications & Interactions*\n` : `\u200F💊 *الأدوية والتداخلات*\n`;
        if (medActive) {
            const actTxt = cleanLine(medActive.textContent);
            if (actTxt) text += `${dirMark}  • ${actTxt}\n`;
        }
        medItems.forEach(item => {
            const medTxt = cleanLine(item.textContent);
            if (medTxt) text += `${dirMark}  • ${medTxt}\n`;
        });
        text += '\n';
    }

    // Dedicated Lab-Medication Cross-Alerts section (when active)
    if (labMedItems.length > 0) {
        text += `${divider}\n`;
        text += isEn ? `🔬 *Lab-Medication Cross-Alerts:*\n` : `\u200F🔬 *تنبيهات ربط التحاليل بالأدوية:*\n`;
        labMedItems.forEach(item => {
            const alertTxt = cleanLine(item.textContent);
            if (alertTxt) text += `${dirMark}  ⚠️ ${alertTxt}\n`;
        });
        text += '\n';
    }

    // Dedicated Clinical Recommendations section
    const clinicalRecs = [];
    summaryItems.forEach(item => {
        const txt = cleanLine(item.textContent);
        if (txt) clinicalRecs.push(txt);
    });
    if (clinicalRecs.length > 0) {
        text += `${divider}\n`;
        text += isEn ? `💡 *Clinical Recommendations:*\n` : `\u200F💡 *التوصيات والنصائح الإكلينيكية:*\n`;
        clinicalRecs.forEach(rec => {
            text += `${dirMark}  • ${rec}\n`;
        });
        text += '\n';
    }

    if (rows.length === 0 && summaryItems.length === 0 && !medActive && medItems.length === 0 && labMedItems.length === 0 && calcItemsList.length === 0) {
        text += isEn
            ? 'No laboratory results or medications recorded.\n\n'
            : 'لا توجد نتائج تحاليل أو أدوية مسجّلة.\n\n';
    }

    text += `${divider}\n`;
    text += isEn
        ? '_⚠️ Educational guidance only; does not replace consultation with a qualified physician or pharmacist._'
        : '\u200F_⚠️ معلومات توعوية وإرشادية فقط ولا تغني عن استشارة الطبيب أو الصيدلي المختص._';

    return _cleanWhatsAppText(text);
}
