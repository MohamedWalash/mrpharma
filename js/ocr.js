// ===== MR.PHARMA OCR, PDF & UNIT-GUARD ENGINE (js/ocr.js) =====
// Extracted verbatim from index.html (Step 12 — Modularization Phase 2).
// Loaded synchronously after ./data/clinical-rules.js and ./js/calculators.js,
// and precached in sw.js (CORE_ASSETS) for full offline PWA availability.
// Zero parsing, unit-conversion, physiological-guard, DOM ID, or bilingual wording changes.

// ===== OCR UNIT-GUARD HELPERS & NOTICE BUILDERS =====
function isFieldUnitUnread(fieldId) {
    if (!fieldId || typeof ocrFieldMeta !== 'object' || !ocrFieldMeta[fieldId]) return false;
    const el = (typeof document !== 'undefined') ? document.getElementById(fieldId) : null;
    if (!el || String(el.value || '').trim() === '') return false;
    if (el.dataset && el.dataset.userEdited === 'true') return false;
    const m = ocrFieldMeta[fieldId];
    if (m.reviewed === true) return false;
    return Boolean(m.unitUnread || m.unitStatus === 'missing' || m.needsUnitConfirmation || m.unitMismatchSuspected);
}

function isFieldUnitUnverifiedBlocked(fieldId) {
    if (!fieldId || typeof ocrFieldMeta !== 'object' || !ocrFieldMeta[fieldId]) return false;
    const el = (typeof document !== 'undefined') ? document.getElementById(fieldId) : null;
    if (!el || String(el.value || '').trim() === '') return false;
    if (el.dataset && el.dataset.userEdited === 'true') return false;
    const m = ocrFieldMeta[fieldId];
    if (m.reviewed === true) return false;
    return Boolean(m.unitMismatchSuspected);
}

function syncLabUnitSelectWarningState(fieldId) {
    if (!fieldId || typeof document === 'undefined') return;
    const sel = document.getElementById(fieldId + 'Unit');
    if (!sel) return;
    const wrap = sel.closest ? sel.closest('.lab-unit-wrap') : null;
    const unread = isFieldUnitUnread(fieldId);
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    sel.classList.toggle('lab-unit-unread', unread);
    if (wrap) wrap.classList.toggle('lab-unit-unread', unread);
    if (unread) {
        sel.setAttribute('aria-invalid', 'true');
        sel.title = isEn
            ? 'Unit was not read from OCR — please select or confirm the unit'
            : 'لم تُقرأ الوحدة من OCR — يرجى اختيار الوحدة أو تأكيدها';
    } else {
        sel.removeAttribute('aria-invalid');
        sel.title = isEn ? 'Select lab unit' : 'اختر وحدة التحليل';
    }
}

function buildSuggestedUnitConvertBtnHtml(fieldId, m, isEn) {
    if (!fieldId || !m || !m.unitMismatchSuspected || !m.suggestedAltUnit || !Number.isFinite(m.suggestedConvertedValue)) return '';
    const label = isEn
        ? `🔄 Is ${m.value} in ${m.suggestedAltUnit}? (Convert to ~${m.suggestedConvertedValue} ${m.suggestedConvertedUnit})`
        : `🔄 ${m.value} دي ${m.suggestedAltUnit}؟ (تحويل إلى ~${m.suggestedConvertedValue} ${m.suggestedConvertedUnit})`;
    return `<button type="button" class="ocr-unit-suggest-btn" data-ocr-field="${_escHtml(fieldId)}" onclick="applySuggestedOcrUnitConversion(this.dataset.ocrField)">${formatBidiSafeHtml(label, isEn)}</button>`;
}

function buildUnitBlockedNoticeHtml(unitBlockedList, isEn) {
    if (!Array.isArray(unitBlockedList) || unitBlockedList.length === 0) return '';
    const title = isEn
        ? '⚠️ Judgment Paused — Unit Confirmation Required'
        : '⚠️ تم إيقاف التقييم مؤقتاً — يلزم تأكيد الوحدة';
    const rows = unitBlockedList.map(item => {
        const lbl = isEn ? item.labelEn : item.labelAr;
        const m = item.meta || {};
        const canonUnit = m.suggestedConvertedUnit || (getLabFieldUnitSpec(item.fieldId) ? getLabFieldUnitSpec(item.fieldId).canonicalUnit : '');
        const convBtn = buildSuggestedUnitConvertBtnHtml(item.fieldId, m, isEn);
        const confLabel = isEn ? `✓ Confirm ${canonUnit}` : `✓ تأكيد ${canonUnit}`;
        const confBtn = `<button type="button" class="ocr-unit-confirm-btn" data-ocr-field="${_escHtml(item.fieldId)}" onclick="confirmOcrField(this.dataset.ocrField)">${formatBidiSafeHtml(confLabel, isEn)}</button>`;
        const desc = isEn
            ? `${lbl} (${m.value}): unit unverified — not judged as Low/High until you confirm or convert.`
            : `${lbl} (${m.value}): الوحدة غير مؤكدة — لن يُحكم عليها كمنخفضة أو مرتفعة قبل التأكيد أو التحويل.`;
        return `<div style="margin-top:6px;"><div>${formatBidiSafeHtml(desc, isEn)}</div><div>${convBtn}${confBtn}</div></div>`;
    }).join('');
    return `<div class="unit-blocked-card" role="alert"><strong>${_escHtml(title)}</strong>${rows}</div>`;
}

// ===== OCR SECTION UI BUILDER & TOGGLE =====
// ===== OCR TOGGLE =====
// ===== v11: OCR SECTION BUILDER — replaces 6 repeated HTML blocks =====
function buildOcrSection(module) {
    const mount = document.getElementById(module + '-ocr-mount');
    if (!mount) return;
    mount.innerHTML = `
        <div class="ocr-section">
            <button type="button" class="ocr-toggle-btn" onclick="toggleOcr('${module}OcrBody', this)">
                <span><svg class="ui-ico ui-ico-sm"><use href="#ico-camera"/></svg><span data-ar="قراءة تلقائية من صورة أو PDF" data-en="Auto-Read from Image or PDF">قراءة تلقائية من صورة أو PDF</span></span>
                <span class="ocr-toggle-arrow"><svg class="ui-ico ui-ico-sm"><use href="#ico-chevron"/></svg></span>
            </button>
            <div class="ocr-body" id="${module}OcrBody">
                <div class="ocr-buttons" style="justify-content:center; margin-bottom:10px;">
                    <button type="button" class="ocr-btn" onclick="triggerOCR('${module}OcrInput')"><svg class="ui-ico ui-ico-sm"><use href="#ico-upload"/></svg><span class="btn-label" data-ar="اختيار صورة أو PDF" data-en="Choose Image / PDF">اختيار صورة أو PDF</span></button>
                    <button type="button" class="ocr-btn" onclick="triggerOCR('${module}OcrCamera')"><svg class="ui-ico ui-ico-sm"><use href="#ico-camera"/></svg><span class="btn-label" data-ar="الكاميرا" data-en="Camera">الكاميرا</span></button>
                </div>
                <input type="file" id="${module}OcrInput" accept=".pdf,application/pdf,image/*" aria-label="اختيار صورة أو PDF للتحليل" data-aria-ar="اختيار صورة أو PDF للتحليل" data-aria-en="Choose lab image or PDF" style="position:absolute;opacity:0;width:1px;height:1px;overflow:hidden;" onchange="handleOCR(this, '${module}')">
                <input type="file" id="${module}OcrCamera" accept="image/*" capture="environment" aria-label="تصوير التحليل بالكاميرا" data-aria-ar="تصوير التحليل بالكاميرا" data-aria-en="Capture lab image with camera" style="position:absolute;opacity:0;width:1px;height:1px;overflow:hidden;" onchange="handleOCR(this, '${module}')">
                <img id="${module}OcrPreview" class="ocr-preview" alt="Preview">
                <div id="${module}OcrStatus" class="ocr-status"><span data-ar="جاري المعالجة..." data-en="Processing...">جاري المعالجة...</span></div>
                <div id="${module}OcrVerify" class="ocr-verify-banner" role="status" aria-live="polite"></div>
            </div>
        </div>`;
}

function toggleOcr(bodyId, btn) {
    const body = document.getElementById(bodyId);
    const arrow = btn.querySelector('.ocr-toggle-arrow');
    const isOpen = body.classList.toggle('open');
    if (arrow) arrow.classList.toggle('open', isOpen);
}

// ===== OCR ENGINE — Tesseract.js (FREE, offline, no API key needed) =====
// v9: Replaced Claude Vision API with Tesseract.js to make OCR 100% free

// Lazy-load Tesseract.js: prefers local bundled copy (./vendor/ or ./) then CDN (cached by sw.js)
var _tesseractReady = false;
var _tesseractWorker = null;

async function loadTesseract() {
    if (_tesseractReady || window.Tesseract) {
        _tesseractReady = true;
        return true;
    }
    const ok = await _loadLibraryWithFallback('tesseract');
    if (ok && window.Tesseract) {
        _tesseractReady = true;
        return true;
    }
    return false;
}

// ===== OCR TRIGGER — Mobile-safe file picker =====
function triggerOCR(inputId) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.value = '';
    el.click();
}

// Keyword→fieldId maps for each module — Tesseract gives raw text, we parse it
var OCR_KEYWORDS = {
    lipid: [
        { keys: ['total cholesterol','cholesterol total','total chol','chol total','cholesterol'], field: 'lipidTotal' },
        { keys: ['ldl-c direct','ldl direct','ldl-cholesterol','ldl cholesterol','low density lipoprotein','low density','ldl-c','ldl chol','ldl'], field: 'lipidLDL' },
        { keys: ['hdl-c direct','hdl direct','hdl-cholesterol','hdl cholesterol','high density lipoprotein','high density','hdl-c','hdl chol','hdl'], field: 'lipidHDL' },
        { keys: ['triglycerides','triglyceride','triacylglycerols','triacylglycerol','trigs','trig','tgs','tg'], field: 'lipidTG' },
    ],
    diabetes: [
        { keys: ['fasting blood glucose','fasting plasma glucose','fasting glucose','fasting blood sugar','fbs','fpg','fasting sugar','glucose fasting'], field: 'diabetesFBS' },
        { keys: ['hemoglobin a1c','haemoglobin a1c','hba1c','hb a1c','a1c','glycated','glycosylated haemoglobin','glycohemoglobin'], field: 'diabetesHbA1c' },
        { keys: ['random blood glucose','random glucose','random blood sugar','rbs','random sugar','glucose random','postprandial blood sugar','post-prandial glucose','postprandial glucose','glucose postprandial','glucose pp','ppbs'], field: 'diabetesRBS' },
    ],
    anemia: [
        { keys: ['hemoglobin','haemoglobin','hgb','hb'], field: 'anemiaHb' },
        { keys: ['hematocrit','haematocrit','hct','pcv'], field: 'anemiaHct' },
        { keys: ['rbc count','red blood cells','red blood cell','red cell count','erythrocytes','erythrocyte','rbcs','rbc'], field: 'anemiaRBC' },
        { keys: ['mcv','mean corpuscular volume','mean cell volume'], field: 'anemiaMCV' },
        { keys: ['mchc','mean corpuscular hemoglobin concentration','mean cell hemoglobin concentration','mean corpuscular hemoglobin conc','mean cell hemoglobin conc'], field: 'anemiaMCHC' },
        { keys: ['mch','mean corpuscular hemoglobin','mean cell hemoglobin'], field: 'anemiaMCH' },
        { keys: ['rdw_cv','rdw-cv','rdw cv','rdwcv','red cell distribution width','rdw'], field: 'anemiaRDW' },
        { keys: ['wbc count','white blood cells','white blood cell','white cell count','leukocytes','leukocyte','leucocytes','leucocyte','wbcs','tlc','wbc'], field: 'anemiaWBC' },
        { keys: ['platelet count','platelets','platelet','thrombocytes','thrombocyte','plts','plt'], field: 'anemiaPLT' },
        { keys: ['serum ferritin','ferritin, serum','ferritin serum','ferritin'], field: 'anemiaFerritin' },
        { keys: ['serum iron','iron, serum','fe serum','iron level','iron'], field: 'anemiaIron' },
        { keys: ['mean platelet volume','mpv'], field: 'anemiaMPV' },
        { keys: ['absolute neutrophil count','absolute neutrophils','neutrophils abs','neutrophil abs','neutrophils#','neutrophils #','neut#','neut #','anc'], field: 'anemiaANC' },
        { keys: ['absolute lymphocyte count','absolute lymphocytes','lymphocytes abs','lymphocyte abs','lymphocytes#','lymphocytes #','lymph#','lymph #','lym#','lym #','alc'], field: 'anemiaALC' },
        { keys: ['absolute monocyte count','absolute monocytes','monocytes abs','monocyte abs','monocytes#','monocytes #','mono#','mono #','mon#','mon #'], field: 'anemiaMonocytes' },
        { keys: ['absolute eosinophil count','absolute eosinophils','eosinophils abs','eosinophil abs','eosinophils#','eosinophils #','eos#','eos #','eosin#'], field: 'anemiaEosinophils' },
        { keys: ['absolute basophil count','absolute basophils','basophils abs','basophil abs','basophils#','basophils #','baso#','baso #','bas#','bas #'], field: 'anemiaBasophils' },
    ],
    uric: [
        { keys: ['uric acid','uric','urate'], field: 'uricValue' },
    ],
    thyroid: [
        { keys: ['tsh','thyroid stimulating','thyrotropin'], field: 'thyroidTSH' },
        { keys: ['free t4','ft4','free thyroxine','t4 free'], field: 'thyroidT4' },
        { keys: ['serum prolactin','prolactin','prl'], field: 'hormoneProlactin' },
        { keys: ['total psa','prostate specific antigen','prostate-specific antigen','psa total','psa'], field: 'hormonePSA' },
        { keys: ['total testosterone','testosterone total','serum testosterone','testosterone'], field: 'hormoneTestosterone' },
    ],
    vitamin: [
        { keys: ['vitamin d','vit d','25-oh','25 oh','calcidiol','cholecalciferol'], field: 'vitaminD' },
        { keys: ['vitamin b12','vit b12','vitamin b-12','vit b-12','cobalamin','cyanocobalamin','b12'], field: 'vitaminB12' },
        { keys: ['serum magnesium','magnesium','mg serum','mg++'], field: 'mineralMg' },
    ],
    chemistry: [
        { keys: ['serum sodium','sodium','na+','na serum'], field: 'chemSodium' },
        { keys: ['serum potassium','potassium','k+','k serum'], field: 'chemPotassium' },
        { keys: ['blood urea nitrogen','urea nitrogen','bun','serum urea','blood urea','urea'], field: 'chemBUN' },
        { keys: ['serum creatinine','creatinine, serum','s. creatinine','s.creatinine','scr','creatinine'], field: 'chemCreatinine' },
        { keys: ['alanine aminotransferase','alanine transaminase','alt (sgpt)','sgpt','alt'], field: 'chemALT' },
        { keys: ['aspartate aminotransferase','aspartate transaminase','ast (sgot)','sgot','ast'], field: 'chemAST' },
        { keys: ['serum albumin','albumin, serum','s. albumin','albumin'], field: 'chemAlbumin' },
        { keys: ['c-reactive protein','c reactive protein','crp (quantitative)','quantitative crp','crp'], field: 'chemCRP' },
    ],
};

// ===== OCR RANGE VALIDATION =====
// Externalized to ./data/clinical-rules.js (OCR_RANGES + OCR_RANGES_META)

// ===== OCR NORMALIZATION, UNIT MATCHING & VERIFICATION LAYER =====
// Stores per-field OCR metadata (comparator, unit, confidence), protected manual notices and per-module banners
var ocrFieldMeta = {};
var ocrProtectedManualNotices = {};
var ocrModuleSummary = {};
var _isSettingOcrValue = false;

// Expected canonical units & known alternative units for each lab field
var OCR_FIELD_UNITS = {
    lipidTotal:     { expected: ['mg/dL'],           alt: ['mmol/L'],             uniqueInModule: false },
    lipidLDL:       { expected: ['mg/dL'],           alt: ['mmol/L'],             uniqueInModule: false },
    lipidHDL:       { expected: ['mg/dL'],           alt: ['mmol/L'],             uniqueInModule: false },
    lipidTG:        { expected: ['mg/dL'],           alt: ['mmol/L'],             uniqueInModule: false },
    diabetesFBS:    { expected: ['mg/dL'],           alt: ['mmol/L'],             uniqueInModule: false },
    diabetesHbA1c:  { expected: ['%'],               alt: ['mmol/mol'],           uniqueInModule: true  },
    diabetesRBS:    { expected: ['mg/dL'],           alt: ['mmol/L'],             uniqueInModule: false },
    anemiaHb:       { expected: ['g/dL'],            alt: ['g/L', 'mmol/L'],      uniqueInModule: false },
    anemiaHct:      { expected: ['%'],               alt: ['L/L'],                uniqueInModule: false },
    anemiaRBC:      { expected: ['×10⁶/µL'],         alt: ['10^12/L'],            uniqueInModule: true  },
    anemiaMCV:      { expected: ['fL'],              alt: [],                     uniqueInModule: false },
    anemiaMCH:      { expected: ['pg'],              alt: ['fmol'],               uniqueInModule: true  },
    anemiaMCHC:     { expected: ['g/dL'],            alt: ['g/L'],                uniqueInModule: false },
    anemiaRDW:      { expected: ['%'],               alt: ['fL'],                 uniqueInModule: false },
    anemiaWBC:      { expected: ['×10³/µL'],         alt: ['10^9/L'],             uniqueInModule: false },
    anemiaPLT:      { expected: ['×10³/µL'],         alt: ['10^9/L'],             uniqueInModule: false },
    anemiaFerritin: { expected: ['ng/mL', 'µg/L'],   alt: ['pmol/L', 'µg/dL'],    uniqueInModule: true  },
    anemiaIron:     { expected: ['µg/dL'],           alt: ['µmol/L'],             uniqueInModule: true  },
    uricValue:      { expected: ['mg/dL'],           alt: ['µmol/L', 'mmol/L'],   uniqueInModule: true  },
    thyroidTSH:     { expected: ['mIU/L', 'µIU/mL'], alt: [],                     uniqueInModule: true  },
    thyroidT4:      { expected: ['ng/dL'],           alt: ['pmol/L', 'µg/dL'],    uniqueInModule: true  },
    vitaminD:       { expected: ['ng/mL'],           alt: ['nmol/L'],             uniqueInModule: true  },
    vitaminB12:     { expected: ['pg/mL'],           alt: ['pmol/L', 'ng/L'],     uniqueInModule: true  },
    mineralMg:      { expected: ['mg/dL'],           alt: ['mmol/L', 'mEq/L'],    uniqueInModule: true  },
    chemSodium:     { expected: ['mmol/L', 'mEq/L'], alt: [],                     uniqueInModule: false },
    chemPotassium:  { expected: ['mmol/L', 'mEq/L'], alt: [],                     uniqueInModule: false },
    chemBUN:        { expected: ['mg/dL'],           alt: ['mmol/L', 'Urea mmol/L', 'Urea mg/dL'], uniqueInModule: false },
    chemCreatinine: { expected: ['mg/dL'],           alt: ['µmol/L', 'mmol/L'],   uniqueInModule: false },
    chemALT:        { expected: ['U/L'],             alt: ['IU/L'],               uniqueInModule: false },
    chemAST:        { expected: ['U/L'],             alt: ['IU/L'],               uniqueInModule: false },
    chemAlbumin:         { expected: ['g/dL'],            alt: ['g/L'],              uniqueInModule: true  },
    chemCRP:             { expected: ['mg/L'],            alt: ['mg/dL'],            uniqueInModule: true  },
    hormoneProlactin:    { expected: ['ng/mL', 'µg/L'],   alt: ['mIU/L', 'µIU/mL'],  uniqueInModule: false },
    hormonePSA:          { expected: ['ng/mL', 'µg/L'],   alt: [],                   uniqueInModule: false },
    hormoneTestosterone: { expected: ['ng/dL'],           alt: ['nmol/L', 'ng/mL'],  uniqueInModule: false },
    anemiaMPV:           { expected: ['fL'],              alt: [],                   uniqueInModule: false },
    anemiaANC:           { expected: ['×10³/µL'],         alt: ['10^9/L'],           uniqueInModule: false },
    anemiaALC:           { expected: ['×10³/µL'],         alt: ['10^9/L'],           uniqueInModule: false },
    anemiaMonocytes:     { expected: ['×10³/µL'],         alt: ['10^9/L'],           uniqueInModule: false },
    anemiaEosinophils:   { expected: ['×10³/µL'],         alt: ['10^9/L'],           uniqueInModule: false },
    anemiaBasophils:     { expected: ['×10³/µL'],         alt: ['10^9/L'],           uniqueInModule: false }
};

var OCR_FIELD_LABELS = {
    lipidTotal:     { ar: 'الكوليسترول الكلي',   en: 'Total Cholesterol' },
    lipidLDL:       { ar: 'LDL',                 en: 'LDL' },
    lipidHDL:       { ar: 'HDL',                 en: 'HDL' },
    lipidTG:        { ar: 'الدهون الثلاثية',     en: 'Triglycerides' },
    diabetesFBS:    { ar: 'السكر الصائم',        en: 'Fasting Blood Sugar' },
    diabetesHbA1c:  { ar: 'السكر التراكمي',      en: 'HbA1c' },
    diabetesRBS:    { ar: 'السكر العشوائي',      en: 'Random Blood Sugar' },
    anemiaHb:       { ar: 'الهيموجلوبين',        en: 'Hemoglobin' },
    anemiaHct:      { ar: 'الهيماتوكريت',        en: 'Hematocrit' },
    anemiaRBC:      { ar: 'كريات الدم الحمراء',  en: 'RBC' },
    anemiaMCV:      { ar: 'MCV',                 en: 'MCV' },
    anemiaMCH:      { ar: 'MCH',                 en: 'MCH' },
    anemiaMCHC:     { ar: 'MCHC',                en: 'MCHC' },
    anemiaRDW:      { ar: 'RDW-CV',              en: 'RDW-CV' },
    anemiaWBC:      { ar: 'كريات الدم البيضاء',  en: 'WBC' },
    anemiaPLT:      { ar: 'الصفائح الدموية',     en: 'Platelets' },
    anemiaFerritin: { ar: 'الفيريتين',           en: 'Ferritin' },
    anemiaIron:     { ar: 'الحديد المصلي',       en: 'Serum Iron' },
    uricValue:      { ar: 'اليوريك أسيد',        en: 'Uric Acid' },
    thyroidTSH:     { ar: 'TSH',                 en: 'TSH' },
    thyroidT4:      { ar: 'Free T4',             en: 'Free T4' },
    vitaminD:       { ar: 'فيتامين د',           en: 'Vitamin D' },
    vitaminB12:     { ar: 'فيتامين ب12',         en: 'Vitamin B12' },
    mineralMg:      { ar: 'المغنيسيوم',          en: 'Magnesium' },
    chemSodium:     { ar: 'الصوديوم (Na⁺)',            en: 'Sodium (Na⁺)' },
    chemPotassium:  { ar: 'البوتاسيوم (K⁺)',           en: 'Potassium (K⁺)' },
    chemBUN:        { ar: 'اليوريا (BUN)',             en: 'BUN' },
    chemCreatinine: { ar: 'الكرياتينين (Creatinine)',  en: 'Serum Creatinine' },
    chemALT:        { ar: 'إنزيم الكبد ALT',           en: 'ALT (SGPT)' },
    chemAST:        { ar: 'إنزيم الكبد AST',           en: 'AST (SGOT)' },
    chemAlbumin:         { ar: 'الألبومين (Albumin)',                en: 'Serum Albumin' },
    chemCRP:             { ar: 'بروتين سي التفاعلي (CRP)',           en: 'CRP (C-Reactive Protein)' },
    hormoneProlactin:    { ar: 'هرمون البرولاكتين (Prolactin)',      en: 'Prolactin' },
    hormonePSA:          { ar: 'مستضد البروستاتا الكلي (Total PSA)', en: 'Total PSA' },
    hormoneTestosterone: { ar: 'التستوستيرون الكلي (Testosterone)',  en: 'Total Testosterone' },
    anemiaMPV:           { ar: 'متوسط حجم الصفائح (MPV)',            en: 'MPV' },
    anemiaANC:           { ar: 'العدلات المطلقة (ANC)',              en: 'Absolute Neutrophils (ANC)' },
    anemiaALC:           { ar: 'الخلايا الليمفاوية المطلقة (ALC)',   en: 'Absolute Lymphocytes (ALC)' },
    anemiaMonocytes:     { ar: 'وحيدات النواة المطلقة (Monocytes)',  en: 'Absolute Monocytes' },
    anemiaEosinophils:   { ar: 'الحمضات المطلقة (Eosinophils)',      en: 'Absolute Eosinophils' },
    anemiaBasophils:     { ar: 'القعدات المطلقة (Basophils)',        en: 'Absolute Basophils' }
};

var OCR_FIELD_TO_MODULE = {
    lipidTotal: 'lipid', lipidLDL: 'lipid', lipidHDL: 'lipid', lipidTG: 'lipid',
    diabetesFBS: 'diabetes', diabetesHbA1c: 'diabetes', diabetesRBS: 'diabetes',
    anemiaHb: 'anemia', anemiaHct: 'anemia', anemiaRBC: 'anemia', anemiaMCV: 'anemia',
    anemiaMCH: 'anemia', anemiaMCHC: 'anemia', anemiaRDW: 'anemia', anemiaWBC: 'anemia',
    anemiaPLT: 'anemia', anemiaFerritin: 'anemia', anemiaIron: 'anemia', anemiaMPV: 'anemia',
    anemiaANC: 'anemia', anemiaALC: 'anemia', anemiaMonocytes: 'anemia',
    anemiaEosinophils: 'anemia', anemiaBasophils: 'anemia',
    uricValue: 'uric',
    thyroidTSH: 'thyroid', thyroidT4: 'thyroid',
    hormoneProlactin: 'thyroid', hormonePSA: 'thyroid', hormoneTestosterone: 'thyroid',
    vitaminD: 'vitamin', vitaminB12: 'vitamin', mineralMg: 'vitamin',
    chemSodium: 'chemistry', chemPotassium: 'chemistry', chemBUN: 'chemistry',
    chemCreatinine: 'chemistry', chemALT: 'chemistry', chemAST: 'chemistry',
    chemAlbumin: 'chemistry', chemCRP: 'chemistry'
};

// 1. Convert Eastern Arabic-Indic (٠-٩), Persian (۰-۹), decimal/thousand marks & comparator symbols
function normalizeOcrDigits(rawText) {
    if (rawText == null) return '';
    return String(rawText)
        .replace(/[\u0660-\u0669]/g, ch => String(ch.charCodeAt(0) - 0x0660))
        .replace(/[\u06F0-\u06F9]/g, ch => String(ch.charCodeAt(0) - 0x06F0))
        .replace(/\u066B/g, '.')   // Arabic decimal separator ٫
        .replace(/\u066C/g, ',')   // Arabic thousands separator ٬
        .replace(/\u2264/g, '<=')  // ≤
        .replace(/\u2265/g, '>=')  // ≥
        .replace(/\uFF1C/g, '<')   // ＜
        .replace(/\uFF1E/g, '>')   // ＞
        .replace(/[\u2013\u2014\u2212]/g, '-');
}

// 2. Normalize common OCR unit variations into canonical clinical unit labels
function normalizeOcrUnits(text) {
    if (!text) return '';
    return String(text)
        .replace(/\u03BC/g, 'µ') // Greek mu -> micro sign
        .replace(/(^|[\s\d(\[:;,])(?:u|µ|mc)\s*iu\s*[\/\\]\s*m\s*l(?=$|[\s)\]:;,*#!])/gi, '$1µIU/mL')
        .replace(/(^|[\s\d(\[:;,])m\s*iu\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1mIU/L')
        .replace(/(^|[\s\d(\[:;,])(?:u|µ|mc)\s*g\s*[\/\\]\s*d\s*l(?=$|[\s)\]:;,*#!])/gi, '$1µg/dL')
        .replace(/(^|[\s\d(\[:;,])(?:u|µ|mc)\s*g\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1µg/L')
        .replace(/(^|[\s\d(\[:;,])(?:u|µ)\s*mol\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1µmol/L')
        .replace(/(^|[\s\d(\[:;,])m\s*mol\s*[\/\\]\s*mol(?=$|[\s)\]:;,*#!])/gi, '$1mmol/mol')
        .replace(/(^|[\s\d(\[:;,])m\s*mol\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1mmol/L')
        .replace(/(^|[\s\d(\[:;,])n\s*mol\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1nmol/L')
        .replace(/(^|[\s\d(\[:;,])p\s*mol\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1pmol/L')
        .replace(/(^|[\s\d(\[:;,])m\s*g\s*[\/\\]\s*d\s*l(?=$|[\s)\]:;,*#!])/gi, '$1mg/dL')
        .replace(/(^|[\s\d(\[:;,])m\s*g\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1mg/L')
        .replace(/(^|[\s\d(\[:;,])m\s*g\s*%(?=$|[\s)\]:;,*#!])/gi, '$1mg/dL')
        .replace(/(^|[\s\d(\[:;,])n\s*g\s*[\/\\]\s*m\s*l(?=$|[\s)\]:;,*#!])/gi, '$1ng/mL')
        .replace(/(^|[\s\d(\[:;,])n\s*g\s*[\/\\]\s*d\s*l(?=$|[\s)\]:;,*#!])/gi, '$1ng/dL')
        .replace(/(^|[\s\d(\[:;,])g\s*m?\s*[\/\\]\s*d\s*l(?=$|[\s)\]:;,*#!])/gi, '$1g/dL')
        .replace(/(^|[\s\d(\[:;,])g\s*m?\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1g/L')
        .replace(/(^|[\s\d(\[:;,])(?:[x×*]\s*)?10\s*(?:\^|\*|e)?\s*(?:6|⁶)\s*[\/\\]\s*(?:(?:u|µ|mc)?\s*l|mm\s*[3³]|cu?mm)(?=$|[\s)\]:;,*#!])/gi, '$1×10⁶/µL')
        .replace(/(^|[\s\d(\[:;,])(?:m|mill(?:ion)?)\s*[\/\\]\s*(?:(?:u|µ|mc)?\s*l|mm\s*[3³]|cu?mm)(?=$|[\s)\]:;,*#!])/gi, '$1×10⁶/µL')
        .replace(/(^|[\s\d(\[:;,])(?:[x×*]\s*)?10\s*(?:\^|\*|e)?\s*(?:9|⁹)\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1×10³/µL')
        .replace(/(^|[\s\d(\[:;,])(?:[x×*]\s*)?10\s*(?:\^|\*|e)?\s*(?:3|³)\s*[\/\\]\s*(?:(?:u|µ|mc)?\s*l|mm\s*[3³]|cu?mm)(?=$|[\s)\]:;,*#!])/gi, '$1×10³/µL')
        .replace(/(^|[\s\d(\[:;,])(?:k|thou(?:sand)?)\s*[\/\\]\s*(?:(?:u|µ|mc)?\s*l|mm\s*[3³]|cu?mm)(?=$|[\s)\]:;,*#!])/gi, '$1×10³/µL')
        .replace(/(^|[\s\d(\[:;,])m\s*eq\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1mEq/L')
        .replace(/(^|[\s\d(\[:;,])p\s*g\s*[\/\\]\s*m\s*l(?=$|[\s)\]:;,*#!])/gi, '$1pg/mL')
        .replace(/(^|[\s\d(\[:;,])(?:i\s*)?u\s*[\/\\]\s*l(?=$|[\s)\]:;,*#!])/gi, '$1U/L')
        .replace(/(^|[\s\d(\[:;,])p\s*g(?=$|[\s)\]:;,*#!])/gi, '$1pg')
        .replace(/(^|[\s\d(\[:;,])(?:f\s*l|µm3|um3)(?=$|[\s)\]:;,*#!])/gi, '$1fL')
        .replace(/(^|[\s\d(\[:;,])(?:percent|pct)(?=$|[\s)\]:;,*#!])/gi, '$1%');
}

function detectOcrUnit(normalizedLine) {
    if (!normalizedLine) return null;
    const patterns = [
        { unit: '×10⁶/µL',  re: /(?:^|[\s\d(\[:;,])×10⁶\/µL(?=$|[\s)\]:;,*#!])/ },
        { unit: '×10³/µL',  re: /(?:^|[\s\d(\[:;,])×10³\/µL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'µIU/mL',   re: /(?:^|[\s\d(\[:;,])µIU\/mL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'mIU/L',    re: /(?:^|[\s\d(\[:;,])mIU\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'µg/dL',    re: /(?:^|[\s\d(\[:;,])µg\/dL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'µg/L',     re: /(?:^|[\s\d(\[:;,])µg\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'µmol/L',   re: /(?:^|[\s\d(\[:;,])µmol\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'mmol/mol', re: /(?:^|[\s\d(\[:;,])mmol\/mol(?=$|[\s)\]:;,*#!])/ },
        { unit: 'mmol/L',   re: /(?:^|[\s\d(\[:;,])mmol\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'nmol/L',   re: /(?:^|[\s\d(\[:;,])nmol\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'pmol/L',   re: /(?:^|[\s\d(\[:;,])pmol\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'mg/dL',    re: /(?:^|[\s\d(\[:;,])mg\/dL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'mg/L',     re: /(?:^|[\s\d(\[:;,])mg\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'ng/mL',    re: /(?:^|[\s\d(\[:;,])ng\/mL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'ng/dL',    re: /(?:^|[\s\d(\[:;,])ng\/dL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'g/dL',     re: /(?:^|[\s\d(\[:;,])g\/dL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'g/L',      re: /(?:^|[\s\d(\[:;,])g\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'mEq/L',    re: /(?:^|[\s\d(\[:;,])mEq\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'pg/mL',    re: /(?:^|[\s\d(\[:;,])pg\/mL(?=$|[\s)\]:;,*#!])/ },
        { unit: 'U/L',      re: /(?:^|[\s\d(\[:;,])U\/L(?=$|[\s)\]:;,*#!])/ },
        { unit: 'pg',       re: /(?:^|[\s\d(\[:;,])pg(?=$|[\s)\]:;,*#!])/ },
        { unit: 'fL',       re: /(?:^|[\s\d(\[:;,])fL(?=$|[\s)\]:;,*#!])/ },
        { unit: '%',        re: /(?:^|[\s\d])%(?=$|[\s)\]:;,*#!])/ }
    ];
    for (const p of patterns) {
        if (p.re.test(normalizedLine)) return p.unit;
    }
    return null;
}

function evaluateUnitForField(fieldId, unit) {
    const spec = OCR_FIELD_UNITS[fieldId];
    if (!spec) return { status: unit ? 'ok' : 'missing', expected: '' };
    const expectedLabel = spec.expected[0] || '';
    if (!unit) return { status: 'missing', expected: expectedLabel };
    if (spec.expected.includes(unit)) return { status: 'ok', expected: expectedLabel };
    return { status: 'ambiguous', expected: expectedLabel };
}

// 3. Normalize decimal/thousand separators & strip stray OCR artifacts into a clean JS float
function normalizeOcrNumberString(rawNumStr, fieldId) {
    if (!rawNumStr) return NaN;
    // Strip stray OCR punctuation/flag artifacts around the numeric core
    let s = normalizeOcrDigits(rawNumStr)
        .replace(/^[^\d.,]+/, '')
        .replace(/[^\d.,]+$/, '')
        .replace(/\.{2,}/g, '.')
        .replace(/,{2,}/g, ',')
        .replace(/^[.,]+|[.,]+$/g, '');

    if (!s || !/\d/.test(s)) return NaN;

    const hasDot = s.includes('.');
    const hasComma = s.includes(',');

    if (hasDot && hasComma) {
        // Whichever separator appears last is the decimal point
        if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
            s = s.replace(/\./g, '').replace(',', '.');
        } else {
            s = s.replace(/,/g, '');
        }
    } else if (hasComma) {
        const parts = s.split(',');
        if (parts.length > 2) {
            // Multiple commas -> thousands separators (e.g. 1,200,000)
            s = parts.join('');
        } else {
            const [intPart, fracPart] = parts;
            if (fracPart.length !== 3) {
                // Clearly decimal (e.g. 12,5 or 6,50 or 0,08)
                s = intPart + '.' + fracPart;
            } else if (intPart === '0') {
                // Leading zero with 3 fractional digits -> decimal (e.g. TSH 0,085)
                s = intPart + '.' + fracPart;
            } else {
                // Ambiguous X,XXX -> disambiguate using OCR_RANGES when available
                const asDecimal = parseFloat(intPart + '.' + fracPart);
                const asThousand = parseFloat(intPart + fracPart);
                const range = fieldId ? OCR_RANGES[fieldId] : null;
                if (range) {
                    const decInRange = asDecimal >= range[0] && asDecimal <= range[1];
                    const thouInRange = asThousand >= range[0] && asThousand <= range[1];
                    if (thouInRange && (!decInRange || range[1] >= 1000)) {
                        s = intPart + fracPart;
                    } else {
                        s = intPart + '.' + fracPart;
                    }
                } else {
                    s = intPart + fracPart;
                }
            }
        }
    } else if (hasDot) {
        const parts = s.split('.');
        if (parts.length > 2) {
            const range = fieldId ? OCR_RANGES[fieldId] : null;
            const asThousand = parseFloat(parts.join(''));
            if (parts.slice(1).every(p => p.length === 3) && range && asThousand <= range[1]) {
                s = parts.join('');
            } else {
                // Keep first dot as decimal, concatenate stray OCR split digits
                s = parts[0] + '.' + parts.slice(1).join('');
            }
        }
    }

    const num = parseFloat(s);
    return Number.isFinite(num) ? num : NaN;
}

// Extract a numeric value (+ optional '<' / '>' comparator) from a line segment, ignoring test-name digits
function extractNumericCandidate(segment, fieldId) {
    if (!segment) return null;
    // Mask common alphanumeric lab markers with equal-length spaces so digits inside names (25-OH, HbA1c, Free T4, B12)
    // are not misread as values while preserving exact character offsets into `segment`
    const maskSpaces = m => ' '.repeat(m.length);
    const cleaned = segment
        .replace(/\b1\s*,\s*25\b/gi, maskSpaces)
        .replace(/\b25\s*[- ]?\s*oh\b/gi, maskSpaces)
        .replace(/\bhb\s*a1c\b|\ba1c\b/gi, maskSpaces)
        .replace(/\bfree\s*t[34]\b|\bft[34]\b|\bt[34]\b/gi, maskSpaces)
        .replace(/\bvit(?:amin)?\s*d[23]\b|\bvit(?:amin)?\s*b[-\s]?12\b|\bb12\b/gi, maskSpaces);

    // Match optional comparator (<, <=, >, >=) + number with optional decimal/thousands separators
    const re = /(^|[\s:=(\[,;])([<>]=?)?\s*[*~(\[]?(\d{1,4}(?:[.,]\d{1,3}){0,2})([*#!HLhl+\-)\]]?)(?=$|[\s)\]:;,/a-zA-Z%µ×*])/g;
    let match;
    const range = fieldId ? OCR_RANGES[fieldId] : null;
    let fallbackCandidate = null;

    while ((match = re.exec(cleaned)) !== null) {
        const rawComp = match[2] || '';
        const rawNum = match[3] || '';
        const trailChar = match[4] || '';
        const endIdx = match.index + match[0].length;
        const beforeToken = cleaned.slice(0, match.index);
        const afterToken = cleaned.slice(endIdx);

        // Skip reference-range pairs like "0.4 - 4.5" or "12.0-15.5" when preceded by no comparator
        const isRangeStart = !rawComp && (trailChar === '-' || /^\s*-\s*\d/.test(afterToken));
        const isRangeEnd = !rawComp && /\d\s*-\s*$/.test(beforeToken);
        if (isRangeStart || isRangeEnd) continue;

        const num = normalizeOcrNumberString(rawNum, fieldId);
        if (isNaN(num)) continue;

        const comparator = rawComp ? (rawComp.startsWith('<') ? '<' : '>') : null;
        const tokenStart = match.index + (match[1] ? match[1].length : 0);
        const candidate = {
            value: num,
            comparator,
            rawToken: (rawComp ? rawComp + ' ' : '') + rawNum,
            startIndex: tokenStart,
            endIndex: endIdx
        };

        // Prefer first candidate inside physiological OCR_RANGES; keep first out-of-range as fallback
        if (!range || (num >= range[0] && num <= range[1])) {
            return candidate;
        }
        if (!fallbackCandidate) fallbackCandidate = candidate;
    }
    return fallbackCandidate;
}

function safeSetOcrValue(fieldId, rawValue, meta) {
    const num = typeof rawValue === 'number'
        ? rawValue
        : normalizeOcrNumberString(String(rawValue), fieldId);
    const range = OCR_RANGES[fieldId];
    if (!range || isNaN(num)) return false;
    const el = document.getElementById(fieldId);
    const isProtectedManual = Boolean(el && el.dataset && el.dataset.userEdited === 'true' && String(el.value || '').trim() !== '');
    const forceOverwrite = Boolean(meta && meta.forceOverwrite);

    const isUnitMismatchPass = Boolean(meta && meta.unitMismatchSuspected === true);
    if (!isUnitMismatchPass && (num < range[0] || num > range[1])) {
        if (el) {
            if (isProtectedManual) {
                // Never silently clear or strip userEdited when OCR reads an out-of-range value
                ocrProtectedManualNotices[fieldId] = {
                    rawValue,
                    range,
                    preservedValue: String(el.value || '').trim(),
                    outOfRange: true
                };
                if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
                return false;
            }
            const isEn = currentLang === 'en';
            const origPlaceholder = el.dataset.origPlaceholder || el.getAttribute('placeholder') || '';
            if (!el.dataset.origPlaceholder) el.dataset.origPlaceholder = origPlaceholder;
            _isSettingOcrValue = true;
            el.value = '';
            _isSettingOcrValue = false;
            delete el.dataset.userEdited;
            delete ocrFieldMeta[fieldId];
            delete ocrProtectedManualNotices[fieldId];
            el.style.border = '2px solid #e74c3c';
            el.placeholder = isEn
                ? `⚠️ Implausible value (${rawValue}) - enter manually`
                : `⚠️ قيمة غير منطقية (${rawValue}) - أدخل يدوياً`;
            if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
            setTimeout(() => {
                el.style.border = '';
                el.placeholder = el.dataset.origPlaceholder || '';
            }, 8000);
        }
        return false;
    }
    if (el) {
        if (isProtectedManual && !forceOverwrite && parseFloat(el.value) !== num) {
            ocrProtectedManualNotices[fieldId] = {
                rawValue,
                range,
                preservedValue: String(el.value || '').trim(),
                outOfRange: false
            };
            if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
            return false;
        }
        _isSettingOcrValue = true;
        el.value = num;
        _isSettingOcrValue = false;
        delete el.dataset.userEdited;
        delete ocrProtectedManualNotices[fieldId];
        el.style.border = '';
        if (typeof syncLabUnitSelectToCanonicalDomOnly === 'function') {
            syncLabUnitSelectToCanonicalDomOnly(fieldId);
        }
        if (meta) {
            const cleanMeta = { ...meta };
            delete cleanMeta.forceOverwrite;
            if (num < range[0] || num > range[1]) {
                cleanMeta.outOfCanonicalRangeDueToUnitMismatch = true;
            }
            ocrFieldMeta[fieldId] = cleanMeta;
        } else {
            delete ocrFieldMeta[fieldId];
        }
        if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
    }
    return true;
}

// Near-miss / confounder exclusions to prevent silent cross-field OCR misassignment
var OCR_FIELD_EXCLUSIONS = {
    lipidTotal:     /\b(?:ldl|hdl|vldl|non[-\s]?hdl|ratio)\b/i,
    lipidLDL:       /\b(?:vldl|ratio|ldl\s*\/\s*hdl)\b/i,
    lipidHDL:       /\b(?:non[-\s]?hdl|ratio|ldl\s*\/\s*hdl|chol(?:esterol)?\s*\/\s*hdl)\b/i,
    lipidTG:        /\b(?:ratio|tg\s*\/\s*hdl)\b/i,
    diabetesFBS:    /\b(?:hba1c|hb\s*a1c|a1c|random|rbs|post[-\s]?prandial|ppbs)\b/i,
    diabetesRBS:    /\b(?:hba1c|hb\s*a1c|a1c|fasting|fbs)\b/i,
    diabetesHbA1c:  /\b(?:fasting|fbs|random|rbs|estimated\s+average|eag)\b/i,
    anemiaHb:       /\b(?:hba1c|hb[\s._-]*a1c|a1c|mch|mchc|glycated|glycosylated|glycoh(?:ae|e)moglobin)\b/i,
    anemiaHct:      /\b(?:mcv|mch|mchc|rdw|rbc|wbc|plt|platelet)\b/i,
    anemiaRBC:      /\b(?:wbc|rdw|mcv|mch|mchc|hgb|hb|hct|plt|platelet|nrbc|nucleated|histogram)\b/i,
    anemiaMCV:      /\b(?:mch|mchc|rdw|mpv)\b/i,
    anemiaMCH:      /\b(?:mchc|mcv|rdw|hb|hgb)\b/i,
    anemiaMCHC:     /\b(?:mcv|rdw)\b/i,
    anemiaRDW:      /\b(?:rdw[-_\s]?sd|mcv|mch|mchc|rbc|wbc|pdw)\b/i,
    anemiaWBC:      /\b(?:rbc|plt|platelet|neut|lymph|mono|eos|baso|diff)\b/i,
    anemiaPLT:      /\b(?:mpv|pdw|pct|p[-_\s]?lcr|p[-_\s]?lcc|plt\s+histogram|histogram|rbc|wbc)\b/i,
    anemiaFerritin: /\b(?:serum\s+iron|iron\s+level|fe\s+serum|tibc|transferrin|uibc|iron\s*binding)\b/i,
    anemiaIron:     /\b(?:ferritin|tibc|uibc|transferrin|saturation|iron\s*binding|binding\s*capacity|total\s+iron)\b/i,
    thyroidTSH:     /\b(?:free\s*t[34]|ft[34]|total\s*t[34]|triiodothyronine|thyroxine)\b/i,
    thyroidT4:      /\b(?:free\s*t3|ft3|total\s*t3|t3|triiodothyronine|total\s*t4|tsh|thyroid\s+stimulating)\b/i,
    vitaminD:       /\b(?:vit(?:amin)?\s*b[-\s]?12|b12|1,25|calcitriol|magnesium)\b/i,
    vitaminB12:     /\b(?:vit(?:amin)?\s*d|25[-\s]?oh|folate|folic|magnesium|b6|b1)\b/i,
    mineralMg:      /\b(?:vit(?:amin)?\s*d|vit(?:amin)?\s*b[-\s]?12|b12|calcium|potassium|sodium|phosphorus|phosphate)\b/i,
    chemSodium:     /\b(?:potassium|chloride|bicarbonate|calcium|magnesium|urine\s+sodium|urinary\s+sodium|na\s*\/\s*k)\b/i,
    chemPotassium:  /\b(?:sodium|chloride|bicarbonate|calcium|magnesium|urine\s+potassium|urinary\s+potassium|na\s*\/\s*k)\b/i,
    chemBUN:        /\b(?:bun\s*\/\s*creatinine|urea\s*\/\s*creatinine|creatinine\s+ratio|ratio|uric)\b/i,
    chemCreatinine: /\b(?:bun\s*\/\s*creatinine|urea\s*\/\s*creatinine|creatinine\s+clearance|crcl|egfr|gfr|urine\s+creatinine|urinary\s+creatinine|albumin\s*\/\s*creatinine|acr|uacr|ratio|kinase|cpk)\b/i,
    chemALT:        /\b(?:ast|sgot|aspartate|ast\s*\/\s*alt|alt\s*\/\s*ast|ratio|alkaline|alp|ggt|bilirubin)\b/i,
    chemAST:        /\b(?:alt|sgpt|alanine|ast\s*\/\s*alt|alt\s*\/\s*ast|ratio|alkaline|alp|ggt|bilirubin)\b/i,
    chemAlbumin:         /\b(?:microalbumin|micro[-\s]?albumin|urine\s+albumin|urinary\s+albumin|albumin\s*\/\s*globulin|a\s*\/\s*g\s*ratio|albumin\s*\/\s*creatinine|acr|uacr|prealbumin|pre[-\s]?albumin|ratio)\b/i,
    chemCRP:             /\b(?:hs[-\s]?crp|high[-\s]?sensitivity\s+c[-\s]?reactive|cardiac\s+crp|ultrasensitive)\b/i,
    hormoneProlactin:    /\b(?:macroprolactin|monomeric\s+prolactin|peg\s+precipitated|recovery)\b/i,
    hormonePSA:          /\b(?:free\s*psa|fpsa|f[-\s]?psa|free\s*\/\s*total|psa\s*ratio|%\s*free|psa\s*velocity|psa\s*density)\b/i,
    hormoneTestosterone: /\b(?:free\s+testosterone|bioavailable\s+testosterone|shbg|sex\s+hormone\s+binding|free\s+androgen|fai|dht|dihydrotestosterone)\b/i,
    anemiaMPV:           /\b(?:pdw|pct|plateletcrit|p[-\s]?lcc|p[-\s]?lcr)\b/i,
    anemiaANC:           /(?:%|percent|\bpct\b|\brel(?:ative)?\b)/i,
    anemiaALC:           /(?:%|percent|\bpct\b|\brel(?:ative)?\b)/i,
    anemiaMonocytes:     /(?:%|percent|\bpct\b|\brel(?:ative)?\b)/i,
    anemiaEosinophils:   /(?:%|percent|\bpct\b|\brel(?:ative)?\b)/i,
    anemiaBasophils:     /(?:%|percent|\bpct\b|\brel(?:ative)?\b)/i
};

var ABS_WBC_DIFF_FIELDS = new Set([
    'anemiaANC', 'anemiaALC', 'anemiaMonocytes', 'anemiaEosinophils', 'anemiaBasophils'
]);

function detectTrailingStandaloneUnitForBlock(lines, startLineIdx, fieldId, allModuleKeywords) {
    if (!Array.isArray(lines) || startLineIdx < 0 || !fieldId) return null;
    const unitSpec = (typeof OCR_FIELD_UNITS !== 'undefined' && OCR_FIELD_UNITS[fieldId]) ? OCR_FIELD_UNITS[fieldId] : null;
    if (!unitSpec) return null;
    const allowedUnits = new Set([...(unitSpec.expected || []), ...(unitSpec.alt || [])]);
    if (allowedUnits.size === 0) return null;
    const stopHeaderRe = /^(?:department|laboratory|patient|name|age|sex|gender|id|national\s+id|specimen|verification|page\s+\d+|test\s+name|result|reference\s+range|indicator)\b/i;
    const otherKeywords = [];
    (allModuleKeywords || []).forEach(entry => {
        if (!entry || entry.field === fieldId || !Array.isArray(entry.keys)) return;
        entry.keys.forEach(k => { if (k && k.length >= 3) otherKeywords.push(k); });
    });
    const maxLook = Math.min(lines.length - 1, startLineIdx + 8);
    for (let idx = startLineIdx + 1; idx <= maxLook; idx++) {
        const ln = String(lines[idx] || '').trim();
        if (!ln) continue;
        if (stopHeaderRe.test(ln)) break;
        const low = ln.toLowerCase();
        if (otherKeywords.some(k => findOcrKeywordMatch(low, k) !== -1)) break;
        // Standalone unit-only line (no digits or extra text)
        if (!/\d/.test(ln) && ln.length <= 16) {
            const detected = detectOcrUnit(ln);
            if (detected && allowedUnits.has(detected)) {
                const stripped = ln.replace(/[()\[\]:;,*#\s]/g, '');
                const normUnit = detected.replace(/\s/g, '');
                if (stripped.toLowerCase() === normUnit.toLowerCase()) {
                    return detected;
                }
            }
        }
    }
    return null;
}

function extractOcrPrintedRefRange(segment, candidateEndIndex) {
    if (!segment) return null;
    const tail = (typeof candidateEndIndex === 'number' && candidateEndIndex >= 0)
        ? segment.slice(candidateEndIndex)
        : segment;
    const mRange = /\(?\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:-|to|–|—)\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*\)?/i.exec(tail);
    if (mRange) {
        const min = normalizeOcrNumberString(mRange[1]);
        const max = normalizeOcrNumberString(mRange[2]);
        if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
            return { raw: `${mRange[1]}–${mRange[2]}`, min, max };
        }
    }
    const mBound = /\(\s*([<>]=?)\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*\)/.exec(tail);
    if (mBound) {
        const val = normalizeOcrNumberString(mBound[2]);
        if (Number.isFinite(val)) {
            const op = mBound[1].startsWith('<') ? '<' : '>';
            return { raw: `${op} ${mBound[2]}`, min: op === '>' ? val : null, max: op === '<' ? val : null };
        }
    }
    return null;
}

function inferOcrUnitFromRefRange(fieldId, refRange, gender) {
    if (!refRange || !Number.isFinite(refRange.max)) return null;
    const spec = getLabFieldUnitSpec(fieldId);
    if (!spec || !Array.isArray(spec.refRangeHints)) return null;
    const effGender = (gender === 'female') ? 'female' : 'male';
    const matches = [];
    for (const hint of spec.refRangeHints) {
        if (hint.gender && hint.gender !== 'any' && hint.gender !== effGender) continue;
        const minOk = !hint.min || (Number.isFinite(refRange.min) && refRange.min >= hint.min[0] && refRange.min <= hint.min[1]);
        const maxOk = !hint.max || (refRange.max >= hint.max[0] && refRange.max <= hint.max[1]);
        if (minOk && maxOk && !matches.includes(hint.unit)) {
            matches.push(hint.unit);
        }
    }
    if (matches.length === 1) {
        return { unit: matches[0], inferred: true };
    }
    return null;
}

function checkPhysiologicalUnitMismatch(fieldId, value, opts) {
    const num = Number(value);
    if (!Number.isFinite(num)) return { suspected: false };
    const o = opts || {};
    if (o.converted) return { suspected: false };
    const spec = getLabFieldUnitSpec(fieldId);
    if (!spec || !Array.isArray(spec.physiologicalGuard)) return { suspected: false };
    const effGender = (o.gender === 'female') ? 'female' : 'male';
    const unitUncertain = !o.unit || o.unitStatus === 'missing' || o.unitStatus === 'ambiguous';
    for (const rule of spec.physiologicalGuard) {
        if (rule.gender && rule.gender !== 'any' && rule.gender !== effGender) continue;
        if (rule.requireUnitUncertain && !unitUncertain) continue;
        if (num >= rule.min && num <= rule.max) {
            const suggestedVal = _roundByDecimals(num * rule.factor, rule.decimals);
            const canonUnit = spec.canonicalUnit;
            const noteEn = `Possible unit mismatch: ${num} read as ${o.unit || canonUnit} is physiologically unlikely. If this value is in ${rule.altUnit}, it equals ≈ ${suggestedVal} ${canonUnit}.`;
            const noteAr = `احتمال عدم تطابق الوحدة: القيمة ${num} بوحدة ${o.unit || canonUnit} غير منطقية فسيولوجياً. إذا كانت بوحدة ${rule.altUnit} فهي تعادل ≈ ${suggestedVal} ${canonUnit}.`;
            return {
                suspected: true,
                altUnit: rule.altUnit,
                suggestedValue: suggestedVal,
                suggestedUnit: canonUnit,
                hintEn: noteEn,
                hintAr: noteAr
            };
        }
    }
    return { suspected: false };
}

function convertOcrUnitIfSupported(fieldId, rawValue, detectedUnit) {
    const val = Number(rawValue);
    if (!Number.isFinite(val) || !detectedUnit) {
        return { value: val, unit: detectedUnit, converted: false };
    }
    const convMap = (typeof OCR_UNIT_CONVERSIONS !== 'undefined' && OCR_UNIT_CONVERSIONS)
        ? OCR_UNIT_CONVERSIONS[fieldId]
        : null;
    const rule = convMap ? convMap[detectedUnit] : null;
    if (!rule || !Number.isFinite(rule.factor)) {
        return { value: val, unit: detectedUnit, converted: false };
    }
    const mult = Math.pow(10, typeof rule.decimals === 'number' ? rule.decimals : 2);
    const convertedValue = Math.round(val * rule.factor * mult) / mult;
    return {
        value: convertedValue,
        unit: rule.toUnit,
        converted: true,
        fromUnit: detectedUnit,
        originalValue: val,
        noteEn: rule.noteEn || '',
        noteAr: rule.noteAr || ''
    };
}

// Word-boundary-aware keyword matcher so short tokens (hdl/ldl/tg/hb) never match inside non-hdl/vldl/fasting/hba1c
function findOcrKeywordMatch(lowerLine, keyword) {
    if (!lowerLine || !keyword) return -1;
    const kw = keyword.toLowerCase();
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const leadBoundary = /^[a-z0-9]/.test(kw) ? '(?:^|[^a-z0-9])' : '';
    const trailBoundary = /[a-z0-9]$/.test(kw) ? '(?=$|[^a-z0-9])' : '';
    const re = new RegExp(leadBoundary + '(' + escaped + ')' + trailBoundary);
    const m = re.exec(lowerLine);
    if (!m) return -1;
    return m.index + m[0].indexOf(m[1]);
}

// Mask HbA1c / glycated hemoglobin compound phrases with equal-length spaces when matching Hemoglobin (anemiaHb)
// so HbA1c lines never trigger false near-miss exclusions for Hb and co-located Hb + HbA1c both extract cleanly.
function maskHbA1cTokensForHb(text) {
    if (!text) return '';
    const sp = m => ' '.repeat(m.length);
    return String(text)
        .replace(/\b(?:glycated|glycosylated)\s+(?:h(?:ae|e)moglobin|hb)(?:\s*\(\s*(?:hb[\s._-]*a1c|hba1c|a1c)\s*\))?/gi, sp)
        .replace(/\b(?:hb[\s._-]*a1c|hba1c)\s*\([^)]*h(?:ae|e)moglobin[^)]*\)/gi, sp)
        .replace(/\bh(?:ae|e)moglobin\s*(?:\(\s*(?:hb[\s._-]*a1c|hba1c|a1c|glycated|glycosylated)\s*\)|[\s._\/,-]+(?:hb[\s._-]*a1c|hba1c|a1c)\b)/gi, sp)
        .replace(/\b(?:hb[\s._-]*a1c|hba1c|glycoh(?:ae|e)moglobin)\b/gi, sp);
}

// Detect clinically suspicious OCR values where a decimal point may have been dropped (e.g., WBC 58 vs 5.8)
function detectOcrDroppedDecimalSuspicion(fieldId, value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return { suspicious: false };
    let divisor = 0;
    if (fieldId === 'anemiaWBC' && num > 30) {
        divisor = num >= 100 ? 100 : 10;
    } else if (fieldId === 'diabetesHbA1c' && num >= 20) {
        divisor = num >= 200 ? 100 : 10;
    } else if (fieldId === 'thyroidTSH' && num >= 25) {
        divisor = num >= 100 ? 100 : 10;
    } else if (fieldId === 'chemCreatinine' && num >= 8) {
        divisor = num >= 50 ? 100 : 10;
    }
    if (!divisor) return { suspicious: false };
    const suggested = Math.round((num / divisor) * 100) / 100;
    return {
        suspicious: true,
        suggestedValue: suggested,
        hintAr: `احتمال سقوط الفاصلة العشرية في OCR (قُرئت ${num} — تحقق هل القيمة المقصودة ${suggested}؟)`,
        hintEn: `Possible dropped decimal point in OCR (read ${num} — verify if ${suggested} was intended)`
    };
}

// Split multi-column OCR lines (e.g. "WBC 5.8 ...   RBC 4.42 ...", "PLT 510 ... | MPV 8.2 ...") without separating a label from its own value/unit/flag
function splitOcrMultiColumnLine(line) {
    if (!line) return [];
    const pipeParts = line.includes('|')
        ? line.split(/\s*\|\s*/).map(p => p.trim()).filter(Boolean)
        : [line];
    const nonLabelStartRe = /^(?:(?:×10[³⁶]\/µL|x\s*10|mg\/dL|mg\/L|mmol\/mol|mmol\/L|mEq\/L|mIU\/L|µIU\/mL|µg\/dL|µg\/L|µmol\/L|nmol\/L|pmol\/L|ng\/mL|ng\/dL|pg\/mL|g\/dL|g\/L|U\/L|fL|pg)\b|(?:high|low|normal|borderline|ref(?:erence)?|range|units?|result|flag|method|comment|remarks?)\b|[HL]\b)/i;
    const trailingSideColRe = /^(?:wbc|rbc|plt|mpv|pdw|pct|lymph|mid|gran|neut|mono|eos|baso|rdw|mcv|mch|mchc|hgb|hct|histogram)\b/i;
    const segments = [];
    for (const part of pipeParts) {
        const rawTokens = part.split(/(?:\t+|\s{2,})/);
        if (rawTokens.length <= 1) {
            segments.push(part);
            continue;
        }
        let current = rawTokens[0];
        for (let i = 1; i < rawTokens.length; i++) {
            const next = rawTokens[i];
            if (!next) continue;
            const rest = rawTokens.slice(i).join('  ');
            const curHasDigit = /\d/.test(current);
            const nextStartsAlpha = /^[A-Za-z\u0600-\u06FF]/.test(next);
            const isUnitOrFlag = nonLabelStartRe.test(next);
            const startsNewCol = curHasDigit && nextStartsAlpha && !isUnitOrFlag && (/\d/.test(rest) || trailingSideColRe.test(next));
            if (startsNewCol) {
                segments.push(current.trim());
                current = next;
            } else {
                current += '  ' + next;
            }
        }
        if (current && current.trim()) segments.push(current.trim());
    }
    return segments.length ? segments : [line];
}

// Compute the local label context around a matched keyword so OCR_FIELD_EXCLUSIONS only rejects true confounders for that specific test
function extractOcrLocalLabelContext(segment, keyPos, matchedKey, candidateInAfter, candidate) {
    if (!segment) return '';
    const maskSpaces = m => ' '.repeat(m.length);
    const maskTestNameDigits = (txt) => txt
        .replace(/\b1\s*,\s*25\b/gi, maskSpaces)
        .replace(/\b25\s*[- ]?\s*oh\b/gi, maskSpaces)
        .replace(/\bhb\s*a1c\b|\ba1c\b/gi, maskSpaces)
        .replace(/\bfree\s*t[34]\b|\bft[34]\b|\bt[34]\b/gi, maskSpaces)
        .replace(/\bvit(?:amin)?\s*d[23]\b|\bvit(?:amin)?\s*b[-\s]?12\b|\bb12\b/gi, maskSpaces);

    if (candidate && candidateInAfter) {
        const valPosInSeg = keyPos + matchedKey.length + (typeof candidate.startIndex === 'number' ? candidate.startIndex : 0);
        const beforeKey = segment.slice(0, keyPos);
        const maskedBefore = maskTestNameDigits(beforeKey);
        let labelStart = 0;
        const prevColEndRe = /(?:^|[\s([:,;])\d+(?:[.,]\d+)?(?:\s*-\s*\d+(?:[.,]\d+)?)?(?:\s*(?:×10[³⁶]\/µL|mg\/dL|mg\/L|mmol\/mol|mmol\/L|mEq\/L|mIU\/L|µIU\/mL|µg\/dL|µg\/L|ng\/mL|ng\/dL|pg\/mL|g\/dL|g\/L|U\/L|fL|pg|%))?(?:\s+[HL*#!])?[)\]]?(?=\s|$)/gi;
        let pm;
        while ((pm = prevColEndRe.exec(maskedBefore)) !== null) {
            labelStart = pm.index + pm[0].length;
        }
        return segment.slice(labelStart, Math.max(labelStart, valPosInSeg));
    }
    if (candidate && !candidateInAfter) {
        const valEndInSeg = typeof candidate.endIndex === 'number' ? candidate.endIndex : 0;
        return segment.slice(Math.min(valEndInSeg, keyPos));
    }
    return segment;
}

// Classify a bare vertical hematology analyzer parameter label (no inline result digits) into its target fieldId or null (non-target differential/index placeholder)
function _classifySplitCbcLabelLine(line) {
    if (!line || /\d/.test(line)) return undefined;
    const cleaned = line.trim().toLowerCase().replace(/[:*•·]+$/g, '').trim();
    if (!cleaned || cleaned.length > 28) return undefined;
    const map = {
        'wbc': 'anemiaWBC',
        'rbc': 'anemiaRBC',
        'hgb': 'anemiaHb',
        'hb': 'anemiaHb',
        'hemoglobin': 'anemiaHb',
        'haemoglobin': 'anemiaHb',
        'hct': 'anemiaHct',
        'pcv': 'anemiaHct',
        'hematocrit': 'anemiaHct',
        'haematocrit': 'anemiaHct',
        'mcv': 'anemiaMCV',
        'mch': 'anemiaMCH',
        'mchc': 'anemiaMCHC',
        'rdw_cv': 'anemiaRDW',
        'rdw-cv': 'anemiaRDW',
        'rdw cv': 'anemiaRDW',
        'rdwcv': 'anemiaRDW',
        'rdw': 'anemiaRDW',
        'plt': 'anemiaPLT',
        'platelets': 'anemiaPLT',
        'platelet': 'anemiaPLT',
        // Non-target analyzer rows preserved as null placeholders to maintain 1-to-1 vertical column alignment
        'lym%': null, 'lymph%': null, 'lym#': null, 'lymph#': null, 'lym': null, 'lymph': null,
        'mid%': null, 'mid#': null, 'mid': null, 'mon%': null, 'mono%': null, 'mon#': null, 'mono#': null, 'mxd%': null, 'mxd#': null,
        'gran%': null, 'gra%': null, 'gran#': null, 'gra#': null, 'gran': null, 'neu%': null, 'neut%': null, 'neu#': null, 'neut#': null,
        'eos%': null, 'eos#': null, 'bas%': null, 'baso%': null, 'bas#': null, 'baso#': null,
        'rdw_sd': null, 'rdw-sd': null, 'rdw sd': null, 'rdwsd': null,
        'mpv': null, 'pdw': null, 'pdw_cv': null, 'pdw-cv': null, 'pdw_sd': null, 'pdw-sd': null,
        'pct': null, '%': null, 'p_lcc': null, 'p-lcc': null, 'plcc': null, 'p_lcr': null, 'p-lcr': null, 'plcr': null
    };
    return Object.prototype.hasOwnProperty.call(map, cleaned) ? map[cleaned] : undefined;
}

// Detect contiguous vertical CBC label blocks (>= 6 bare hematology labels without inline digits)
function _findSplitCbcLabelBlocks(lines) {
    const blocks = [];
    let run = [];
    for (let i = 0; i < (lines || []).length; i++) {
        const cls = _classifySplitCbcLabelLine(lines[i]);
        if (cls !== undefined) {
            run.push({ lineIdx: i, rawLabel: lines[i], fieldId: cls });
        } else {
            if (run.length >= 6) blocks.push(run);
            run = [];
        }
    }
    if (run.length >= 6) blocks.push(run);
    // Keep only blocks containing at least 3 distinct target CBC fields (avoids accidental % / differential-only blocks)
    return blocks.filter(blk => {
        const mapped = new Set(blk.map(item => item.fieldId).filter(Boolean));
        return mapped.size >= 3;
    });
}

// Safe column-block fallback for split thermal hematology analyzer OCR where labels and values appear as separate vertical blocks
function pairSplitCbcColumnsFallback(lines, alreadyMatchedFields) {
    const matchedSet = alreadyMatchedFields instanceof Set
        ? alreadyMatchedFields
        : new Set(Array.isArray(alreadyMatchedFields) ? alreadyMatchedFields : Object.keys(alreadyMatchedFields || {}));
    const labelBlocks = _findSplitCbcLabelBlocks(lines);
    if (!labelBlocks.length) return [];

    // Identify standalone result-value lines (exclude reference-range-only lines like "3.5-10.0" or labeled lines)
    const rangeOnlyRe = /^\s*\(?\s*\d+(?:[.,]\d+)?\s*-\s*\d+(?:[.,]\d+)?\s*\)?(?:\s*[a-zA-Z%µ/×³⁶]+)?\s*$/;
    const resultLineRe = /^\s*([<>]=?)?\s*[*~(\[]?(\d{1,4}(?:[.,]\d{1,3}){0,2})([*#!HLhl+\-)\]]?)(?:\s+(?:[HL*#!]|×10[³⁶]\/µL|g\/dL|fL|pg|%))*\s*$/;

    const parseBareResultLine = (ln) => {
        if (!ln || rangeOnlyRe.test(ln)) return null;
        if (_classifySplitCbcLabelLine(ln) !== undefined) return null;
        const m = resultLineRe.exec(ln);
        if (!m) return null;
        const rawComp = m[1] || '';
        const rawNum = m[2] || '';
        const value = normalizeOcrNumberString(rawNum);
        if (!Number.isFinite(value)) return null;
        return {
            value,
            comparator: rawComp ? (rawComp.startsWith('<') ? '<' : '>') : null,
            rawToken: (rawComp ? rawComp + ' ' : '') + rawNum,
            unit: detectOcrUnit(ln)
        };
    };

    const valueBlocks = [];
    let vRun = [];
    for (let i = 0; i < lines.length; i++) {
        const parsed = parseBareResultLine(lines[i]);
        if (parsed) {
            vRun.push({ lineIdx: i, line: lines[i], parsed });
        } else {
            if (vRun.length >= 6) valueBlocks.push(vRun);
            vRun = [];
        }
    }
    if (vRun.length >= 6) valueBlocks.push(vRun);
    if (!valueBlocks.length) return [];

    let bestPairing = null;
    for (const lBlk of labelBlocks) {
        const lStart = lBlk[0].lineIdx;
        const lEnd = lBlk[lBlk.length - 1].lineIdx;
        const mappedCountInBlock = lBlk.filter(item => Boolean(item.fieldId)).length;

        for (const vBlk of valueBlocks) {
            const vStart = vBlk[0].lineIdx;
            const vEnd = vBlk[vBlk.length - 1].lineIdx;
            const gap = vStart > lEnd ? (vStart - lEnd) : (lStart > vEnd ? (lStart - vEnd) : 999);
            if (gap > 30) continue;

            const pairLen = Math.min(lBlk.length, vBlk.length);
            if (pairLen < 6) continue;

            let validInRange = 0;
            let checkedMapped = 0;
            const pairs = [];
            const seenFields = new Set();

            for (let k = 0; k < pairLen; k++) {
                const lbl = lBlk[k];
                const valItem = vBlk[k];
                if (!lbl.fieldId || seenFields.has(lbl.fieldId)) continue;
                seenFields.add(lbl.fieldId);
                checkedMapped += 1;
                const range = OCR_RANGES[lbl.fieldId];
                const num = valItem.parsed.value;
                if (range && num >= range[0] && num <= range[1]) {
                    validInRange += 1;
                    if (!matchedSet.has(lbl.fieldId)) {
                        pairs.push({
                            fieldId: lbl.fieldId,
                            labelLineIdx: lbl.lineIdx,
                            valueLineIdx: valItem.lineIdx,
                            line: valItem.line,
                            candidate: valItem.parsed,
                            decCheck: detectOcrDroppedDecimalSuspicion(lbl.fieldId, num)
                        });
                    }
                }
            }

            const minRequiredValid = Math.max(4, Math.ceil(Math.min(checkedMapped, mappedCountInBlock) * 0.6));
            if (validInRange < minRequiredValid || pairs.length === 0) continue;

            const exactLenBonus = (lBlk.length === vBlk.length) ? 10 : 0;
            const score = validInRange * 20 + exactLenBonus - Math.min(gap, 25);
            if (!bestPairing || score > bestPairing.score) {
                bestPairing = { score, pairs };
            }
        }
    }

    return bestPairing ? bestPairing.pairs : [];
}

// Structured OCR lab parser (returns { values, meta }) with digit/separator/comparator/unit normalization
var GLOBAL_UNAMBIGUOUS_UNITS = new Set(['pg', '×10⁶/µL', 'mIU/L', 'µIU/mL']);
function parseLabTextDetailed(rawText, moduleKeywords, ocrLines, overallConfidence, parseOpts) {
    const globalMode = Boolean(parseOpts && parseOpts.globalMode);
    const normText = normalizeOcrUnits(normalizeOcrDigits(rawText || ''));
    const lines = normText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const splitCbcBlockLineIndices = new Set();
    _findSplitCbcLabelBlocks(lines).forEach(blk => blk.forEach(item => splitCbcBlockLineIndices.add(item.lineIdx)));
    const scanSegments = [];
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
        const parts = splitOcrMultiColumnLine(lines[lineIdx]);
        for (const text of parts) {
            scanSegments.push({ text, lower: text.toLowerCase(), lineIdx, rawLine: lines[lineIdx] });
        }
    }
    const normOcrLines = Array.isArray(ocrLines)
        ? ocrLines.map(l => ({
            text: normalizeOcrUnits(normalizeOcrDigits(l && l.text ? l.text : '')).toLowerCase(),
            confidence: typeof (l && l.confidence) === 'number' ? l.confidence : null
        }))
        : [];

    const values = {};
    const meta = {};
    const usedLineIndices = new Set();
    const usedSegIndices = new Set();
    const excludedLines = [];
    const seenExcluded = new Set();

    const findLineConfidence = (lineLower) => {
        for (const ol of normOcrLines) {
            if (ol.text && (ol.text.includes(lineLower) || lineLower.includes(ol.text)) && ol.confidence !== null) {
                return Math.round(ol.confidence);
            }
        }
        return typeof overallConfidence === 'number' && !isNaN(overallConfidence) ? Math.round(overallConfidence) : null;
    };

    // Pass 1: Keyword-driven matching with word boundaries & locally scoped near-miss exclusion
    for (const { keys, field } of (moduleKeywords || [])) {
        const sortedKeys = [...keys].sort((a, b) => b.length - a.length);
        let bestMatch = null;
        const range = OCR_RANGES[field];
        const exclusionRe = OCR_FIELD_EXCLUSIONS[field] || null;

        for (let sIdx = 0; sIdx < scanSegments.length; sIdx++) {
            const seg = scanSegments[sIdx];
            const line = seg.text;
            const lower = seg.lower;

            let matchedKey = null;
            let keyPos = -1;
            const searchLower = (field === 'anemiaHb') ? maskHbA1cTokensForHb(lower) : lower;
            for (const k of sortedKeys) {
                const pos = findOcrKeywordMatch(searchLower, k);
                if (pos !== -1) { matchedKey = k; keyPos = pos; break; }
            }
            if (!matchedKey) continue;

            const afterSegment = line.slice(keyPos + matchedKey.length);
            const beforeSegment = line.slice(0, keyPos);
            let candidate = extractNumericCandidate(afterSegment, field);
            let candidateInAfter = Boolean(candidate);
            let candidateLineIdx = seg.lineIdx;
            let valueContextForUnit = afterSegment;
            let nextLinePeek = false;

            if (!candidate) {
                candidate = extractNumericCandidate(beforeSegment, field);
                candidateInAfter = false;
                valueContextForUnit = line;
            }

            // Safe next-line value fallback for label-only lines (e.g., "Serum Ferritin\n4.5 ng/ml (10.0 - 291.0)")
            // Skip next-line peek for lines inside a vertical split-column CBC label block so the final column-block fallback pairs them 1-to-1
            if (!candidate && !/\d/.test(line) && !splitCbcBlockLineIndices.has(seg.lineIdx) && seg.lineIdx + 1 < lines.length) {
                const nextRawLine = lines[seg.lineIdx + 1];
                if (/^\s*(?:[<>]=?\s*)?[*~(\[]?\d/.test(nextRawLine) && (!exclusionRe || !exclusionRe.test(nextRawLine))) {
                    const nextCand = extractNumericCandidate(nextRawLine, field);
                    if (nextCand) {
                        candidate = nextCand;
                        candidateInAfter = false;
                        candidateLineIdx = seg.lineIdx + 1;
                        valueContextForUnit = nextRawLine;
                        nextLinePeek = true;
                    }
                }
            }

            const localLabel = nextLinePeek
                ? line
                : extractOcrLocalLabelContext(line, keyPos, matchedKey, candidateInAfter, candidate);

            if (exclusionRe && exclusionRe.test(localLabel)) {
                const exKey = field + '|' + line;
                if (!seenExcluded.has(exKey)) {
                    seenExcluded.add(exKey);
                    excludedLines.push({ fieldId: field, line, matchedKey });
                }
                continue;
            }
            if (!candidate) continue;

            const immediateAfter = (candidateInAfter && typeof candidate.endIndex === 'number')
                ? afterSegment.slice(0, Math.min(afterSegment.length, candidate.endIndex + 22))
                : valueContextForUnit;
            let rawUnit = detectOcrUnit(immediateAfter) || detectOcrUnit(valueContextForUnit) || detectOcrUnit(line);
            let unitFromMultilineRow = false;
            if (!rawUnit) {
                const trailingUnit = detectTrailingStandaloneUnitForBlock(lines, candidateLineIdx, field, moduleKeywords);
                if (trailingUnit) {
                    rawUnit = trailingUnit;
                    unitFromMultilineRow = true;
                }
            }

            // Strict safety guard: never map percentage (%) or ambiguous bare differential lines into absolute WBC diff fields
            if (ABS_WBC_DIFF_FIELDS.has(field)) {
                const afterValPct = candidateInAfter && typeof candidate.endIndex === 'number'
                    ? /^\s*(?:%|percent)\b/i.test(afterSegment.slice(candidate.endIndex))
                    : false;
                const hasAbsIndicator = rawUnit === '×10³/µL' || /(?:\b(?:abs(?:olute)?|anc|alc)\b|#)/i.test(localLabel);
                if (rawUnit === '%' || afterValPct || !hasAbsIndicator) {
                    const exKey = field + '|' + line;
                    if (!seenExcluded.has(exKey)) {
                        seenExcluded.add(exKey);
                        excludedLines.push({ fieldId: field, line, matchedKey });
                    }
                    continue;
                }
            }

            const effGenderForUnit = typeof getEffectiveGender === 'function' ? getEffectiveGender(false) : 'male';
            const printedRef = extractOcrPrintedRefRange(
                candidateInAfter ? afterSegment : valueContextForUnit,
                candidateInAfter ? candidate.endIndex : candidate.endIndex
            ) || extractOcrPrintedRefRange(line, -1);
            let resolvedUnit = rawUnit;
            let unitInferredFromRefRange = false;
            if (!resolvedUnit && printedRef) {
                const inferred = inferOcrUnitFromRefRange(field, printedRef, effGenderForUnit);
                if (inferred && inferred.unit) {
                    resolvedUnit = inferred.unit;
                    unitInferredFromRefRange = true;
                }
            }
            // Disambiguate Urea vs BUN labels when matching chemBUN
            let unitKeyForConv = resolvedUnit;
            if (field === 'chemBUN' && resolvedUnit && /\burea\b/i.test(matchedKey) && !/\bnitrogen\b/i.test(matchedKey)) {
                if (resolvedUnit === 'mmol/L') unitKeyForConv = 'Urea mmol/L';
                else if (resolvedUnit === 'mg/dL') unitKeyForConv = 'Urea mg/dL';
            }

            const conv = convertOcrUnitIfSupported(field, candidate.value, unitKeyForConv);
            const effValue = conv.value;
            const effUnit = conv.unit;
            const unitEval = evaluateUnitForField(field, effUnit);
            const mismatchCheck = checkPhysiologicalUnitMismatch(field, effValue, {
                unit: effUnit,
                unitStatus: unitEval.status,
                gender: effGenderForUnit,
                converted: conv.converted,
                printedRefRange: printedRef
            });
            const inRange = !range || (effValue >= range[0] && effValue <= range[1]);

            let score = 10;
            if (!usedSegIndices.has(sIdx)) score += 10;
            if (inRange) score += 20;
            else if (mismatchCheck.suspected) score += 14;
            if (unitEval.status === 'ok') score += 15;
            else if (unitEval.status === 'ambiguous') score += 5;
            if (nextLinePeek) score -= 4;

            if (!bestMatch || score > bestMatch.score) {
                bestMatch = {
                    sIdx,
                    lineIdx: seg.lineIdx,
                    candidateLineIdx,
                    score,
                    line,
                    matchedKey,
                    candidate: { ...candidate, value: effValue },
                    unit: effUnit,
                    conv,
                    unitEval,
                    printedRef,
                    unitInferredFromRefRange,
                    mismatchCheck,
                    confidence: findLineConfidence(lower)
                };
            }
        }

        if (bestMatch) {
            usedSegIndices.add(bestMatch.sIdx);
            usedLineIndices.add(bestMatch.lineIdx);
            usedLineIndices.add(bestMatch.candidateLineIdx);
            values[field] = bestMatch.candidate.value;
            const decCheck = detectOcrDroppedDecimalSuspicion(field, bestMatch.candidate.value);
            const mm = bestMatch.mismatchCheck || { suspected: false };
            const hasUnitSystem = Boolean(getLabFieldUnitSpec(field));
            const missingUnitFlag = !bestMatch.unit && hasUnitSystem;
            meta[field] = {
                fieldId: field,
                value: bestMatch.candidate.value,
                rawToken: bestMatch.candidate.rawToken,
                comparator: bestMatch.candidate.comparator,
                unit: bestMatch.unit,
                unitStatus: bestMatch.unitEval.status,
                expectedUnit: bestMatch.unitEval.expected,
                convertedFromUnit: bestMatch.conv && bestMatch.conv.converted ? bestMatch.conv.fromUnit : null,
                originalRawValue: bestMatch.conv && bestMatch.conv.converted ? bestMatch.conv.originalValue : null,
                originalValue: bestMatch.conv && bestMatch.conv.converted ? bestMatch.conv.originalValue : bestMatch.candidate.value,
                originalUnit: bestMatch.conv && bestMatch.conv.converted ? bestMatch.conv.fromUnit : (bestMatch.unit || null),
                printedRefRange: bestMatch.printedRef ? bestMatch.printedRef.raw : null,
                unitInferredFromRefRange: Boolean(bestMatch.unitInferredFromRefRange),
                unitUnread: Boolean(missingUnitFlag),
                needsUnitConfirmation: Boolean(missingUnitFlag || mm.suspected),
                unitConversionNoteEn: bestMatch.conv && bestMatch.conv.converted ? bestMatch.conv.noteEn : '',
                unitConversionNoteAr: bestMatch.conv && bestMatch.conv.converted ? bestMatch.conv.noteAr : '',
                unitMismatchSuspected: Boolean(mm.suspected),
                suggestedAltUnit: mm.suspected ? mm.altUnit : null,
                suggestedConvertedValue: mm.suspected ? mm.suggestedValue : null,
                suggestedConvertedUnit: mm.suspected ? mm.suggestedUnit : null,
                unitMismatchHintEn: mm.suspected ? mm.hintEn : '',
                unitMismatchHintAr: mm.suspected ? mm.hintAr : '',
                unitAssisted: false,
                confidence: bestMatch.confidence,
                needsReview: Boolean(decCheck.suspicious || mm.suspected || missingUnitFlag),
                droppedDecimalSuspected: Boolean(decCheck.suspicious),
                suggestedDecimalValue: decCheck.suspicious ? decCheck.suggestedValue : null,
                droppedDecimalHintAr: decCheck.suspicious ? decCheck.hintAr : '',
                droppedDecimalHintEn: decCheck.suspicious ? decCheck.hintEn : ''
            };
        }
    }

    // Pass 2: Unit-assisted fallback for unmatched fields that have a unique canonical unit in their module
    // In globalMode (multi-panel full report), restrict Pass 2 to globally unambiguous units so shared units (mg/dL, %, ng/mL) never cross-contaminate modules.
    for (const { field } of (moduleKeywords || [])) {
        if (values[field] !== undefined) continue;
        const spec = OCR_FIELD_UNITS[field];
        const range = OCR_RANGES[field];
        const exclusionRe = OCR_FIELD_EXCLUSIONS[field] || null;
        if (!spec || !spec.uniqueInModule || !range) continue;
        if (globalMode && !spec.expected.some(u => GLOBAL_UNAMBIGUOUS_UNITS.has(u))) continue;

        for (let sIdx = 0; sIdx < scanSegments.length; sIdx++) {
            if (usedSegIndices.has(sIdx)) continue;
            const seg = scanSegments[sIdx];
            const line = seg.text;
            if (exclusionRe && exclusionRe.test(line)) continue;
            const unit = detectOcrUnit(line);
            if (!unit || !spec.expected.includes(unit)) continue;

            const candidate = extractNumericCandidate(line, field);
            if (!candidate) continue;
            if (candidate.value < range[0] || candidate.value > range[1]) continue;

            usedSegIndices.add(sIdx);
            usedLineIndices.add(seg.lineIdx);
            values[field] = candidate.value;
            const decCheck = detectOcrDroppedDecimalSuspicion(field, candidate.value);
            meta[field] = {
                fieldId: field,
                value: candidate.value,
                rawToken: candidate.rawToken,
                comparator: candidate.comparator,
                unit,
                unitStatus: 'ok',
                expectedUnit: spec.expected[0] || '',
                unitAssisted: true,
                confidence: findLineConfidence(seg.lower),
                needsReview: Boolean(decCheck.suspicious),
                droppedDecimalSuspected: Boolean(decCheck.suspicious),
                suggestedDecimalValue: decCheck.suspicious ? decCheck.suggestedValue : null,
                droppedDecimalHintAr: decCheck.suspicious ? decCheck.hintAr : '',
                droppedDecimalHintEn: decCheck.suspicious ? decCheck.hintEn : ''
            };
            break;
        }
    }

    // Pass 3: Final column-block fallback for split thermal hematology analyzer OCR (only fills unmatched CBC fields in moduleKeywords)
    const allowedFields = new Set((moduleKeywords || []).map(item => item && item.field).filter(Boolean));
    const cbcFallbackTargets = ['anemiaWBC', 'anemiaRBC', 'anemiaHb', 'anemiaHct', 'anemiaMCV', 'anemiaMCH', 'anemiaMCHC', 'anemiaRDW', 'anemiaPLT'];
    const hasUnmatchedCbcTarget = cbcFallbackTargets.some(f => allowedFields.has(f) && values[f] === undefined);
    if (hasUnmatchedCbcTarget && splitCbcBlockLineIndices.size >= 6) {
        const splitPairs = pairSplitCbcColumnsFallback(lines, new Set(Object.keys(values)));
        for (const pair of splitPairs) {
            if (!allowedFields.has(pair.fieldId) || values[pair.fieldId] !== undefined) continue;
            const unit = pair.candidate.unit || null;
            const unitEval = evaluateUnitForField(pair.fieldId, unit);
            const decCheck = pair.decCheck || detectOcrDroppedDecimalSuspicion(pair.fieldId, pair.candidate.value);
            usedLineIndices.add(pair.labelLineIdx);
            usedLineIndices.add(pair.valueLineIdx);
            values[pair.fieldId] = pair.candidate.value;
            meta[pair.fieldId] = {
                fieldId: pair.fieldId,
                value: pair.candidate.value,
                rawToken: pair.candidate.rawToken,
                comparator: pair.candidate.comparator,
                unit,
                unitStatus: unitEval.status,
                expectedUnit: unitEval.expected,
                unitAssisted: false,
                columnFallback: true,
                confidence: findLineConfidence(String(pair.line || '').toLowerCase()),
                needsReview: Boolean(decCheck.suspicious),
                droppedDecimalSuspected: Boolean(decCheck.suspicious),
                suggestedDecimalValue: decCheck.suspicious ? decCheck.suggestedValue : null,
                droppedDecimalHintAr: decCheck.suspicious ? decCheck.hintAr : '',
                droppedDecimalHintEn: decCheck.suspicious ? decCheck.hintEn : ''
            };
        }
    }

    // Compute remaining unmapped lab-like scan lines (contains letters + digits, excludes obvious page/header metadata)
    const metaLineRe = /^(?:page\s+\d+|date|dob|mrn|patient|name|age|sex|gender|phone|tel|doctor|physician|lab(?:oratory)?\s+no|sample\s+id|report\s+id|printed|collected)\b/i;
    const unmappedScanLines = [];
    for (let idx = 0; idx < lines.length; idx++) {
        if (usedLineIndices.has(idx)) continue;
        const ln = lines[idx];
        if (/[a-zA-Z\u0600-\u06FF]/.test(ln) && /\d/.test(ln) && !metaLineRe.test(ln)) {
            unmappedScanLines.push(ln);
        }
    }

    return {
        values,
        meta,
        normalizedText: normText,
        excludedLines,
        usedLineCount: usedLineIndices.size,
        totalScanLines: lines.length,
        unmappedScanLines
    };
}

// Preserved public signature: Parse raw Tesseract text → { fieldId: number }
// Optional 3rd arg metaOut receives per-field comparator/unit/confidence metadata
function parseLabText(rawText, moduleKeywords, metaOut) {
    const detailed = parseLabTextDetailed(rawText, moduleKeywords);
    if (metaOut && typeof metaOut === 'object') {
        Object.assign(metaOut, detailed.meta);
    }
    return detailed.values;
}

// Render per-field non-blocking OCR verification badges next to clinical status badges
function buildFieldOcrNoticeHtml(fieldId) {
    const m = ocrFieldMeta[fieldId];
    const pm = ocrProtectedManualNotices[fieldId];
    if (!m && !pm) return '';
    const isEn = currentLang === 'en';
    const pills = [];

    if (pm) {
        const txt = pm.outOfRange
            ? (isEn
                ? `🛡️ Manual edit kept — OCR read out-of-range (${pm.rawValue}); review recommended`
                : `🛡️ تم الاحتفاظ بتعديلك اليدوي — قرأ OCR قيمة خارج النطاق (${pm.rawValue}) وتحتاج مراجعة`)
            : (isEn
                ? `🛡️ Manual edit kept — OCR read (${pm.rawValue})`
                : `🛡️ تم الاحتفاظ بتعديلك اليدوي — قرأ OCR (${pm.rawValue})`);
        pills.push(`<span class="ocr-verify-badge comparator">${_escHtml(txt)}</span>`);
    }
    if (!m) return pills.join('');

    if (m.unitMismatchSuspected && m.reviewed !== true) {
        const convBtn = buildSuggestedUnitConvertBtnHtml(fieldId, m, isEn);
        const canonUnit = m.suggestedConvertedUnit || (getLabFieldUnitSpec(fieldId) ? getLabFieldUnitSpec(fieldId).canonicalUnit : '');
        const confLabel = isEn ? `✓ Confirm ${canonUnit}` : `✓ تأكيد ${canonUnit}`;
        const confBtn = `<button type="button" class="ocr-unit-confirm-btn" data-ocr-field="${_escHtml(fieldId)}" onclick="confirmOcrField(this.dataset.ocrField)">${formatBidiSafeHtml(confLabel, isEn)}</button>`;
        const txt = isEn ? m.unitMismatchHintEn : m.unitMismatchHintAr;
        if (txt) pills.push(`<span class="ocr-verify-badge comparator">⚠️ ${formatBidiSafeHtml(txt, isEn)}</span>`);
        if (convBtn) pills.push(`<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;width:100%;margin-top:2px;">${convBtn}${confBtn}</div>`);
    }
    if (m.convertedFromUnit && m.originalRawValue !== null && m.originalRawValue !== undefined) {
        const origTxt = formatConversionProvenanceText({
            originalValue: m.originalRawValue,
            originalUnit: m.convertedFromUnit,
            value: `${m.value} ${m.unit || m.expectedUnit || ''}`.trim(),
            printedRefRange: m.printedRefRange
        }, isEn);
        if (origTxt) pills.push(`<span class="ocr-verify-badge info">🔄 ${_escHtml(origTxt)}</span>`);
    } else if (m.printedRefRange) {
        const refTxt = isEn ? `Lab ref: ${m.printedRefRange}` : `مرجع المختبر: ${m.printedRefRange}`;
        pills.push(`<span class="ocr-verify-badge info">${_escHtml(refTxt)}</span>`);
    }
    if (m.droppedDecimalSuspected) {
        const txt = isEn ? m.droppedDecimalHintEn : m.droppedDecimalHintAr;
        if (txt) pills.push(`<span class="ocr-verify-badge comparator">⚠️ ${_escHtml(txt)}</span>`);
    }
    if (m.comparator) {
        const txt = isEn
            ? `⚠️ Raw lab showed (${m.comparator} ${m.value}) — verify clinically`
            : `⚠️ القيمة الأصلية بالمختبر (${m.comparator} ${m.value}) — تحقق سريرياً`;
        pills.push(`<span class="ocr-verify-badge comparator">${_escHtml(txt)}</span>`);
    }
    if (m.unitStatus === 'ambiguous' && m.unit) {
        const txt = isEn
            ? `⚗️ Unit (${m.unit}) differs from (${m.expectedUnit}) — verify conversion`
            : `⚗️ الوحدة (${m.unit}) تختلف عن (${m.expectedUnit}) — تحقق من التحويل`;
        pills.push(`<span class="ocr-verify-badge">${_escHtml(txt)}</span>`);
    } else if (m.unitStatus === 'missing' && m.expectedUnit) {
        const txt = isEn
            ? `ℹ️ Unit not detected — confirm (${m.expectedUnit})`
            : `ℹ️ لم تُقرأ الوحدة — تأكد أنها (${m.expectedUnit})`;
        pills.push(`<span class="ocr-verify-badge info">${_escHtml(txt)}</span>`);
    } else if (m.unitAssisted) {
        const txt = isEn
            ? `ℹ️ Matched by unit (${m.unit}) — double-check value`
            : `ℹ️ مُستخرج بدلالة الوحدة (${m.unit}) — راجع الرقم`;
        pills.push(`<span class="ocr-verify-badge info">${_escHtml(txt)}</span>`);
    }
    if (typeof m.confidence === 'number') {
        if (m.confidence < 65) {
            const txt = isEn
                ? `🔍 Low OCR confidence (${m.confidence}%) — review carefully`
                : `🔍 دقة قراءة منخفضة (${m.confidence}%) — راجع الرقم بدقة`;
            pills.push(`<span class="ocr-verify-badge">${_escHtml(txt)}</span>`);
        } else if (m.confidence < 82) {
            const txt = isEn
                ? `ℹ️ Moderate OCR confidence (${m.confidence}%) — please verify`
                : `ℹ️ دقة قراءة متوسطة (${m.confidence}%) — يرجى المراجعة`;
            pills.push(`<span class="ocr-verify-badge info">${_escHtml(txt)}</span>`);
        }
    }
    return pills.join('');
}

function applyPendingOcrValue(module, fieldId) {
    const resolvedMod = (module === 'global') ? (OCR_FIELD_TO_MODULE[fieldId] || module) : module;
    const summary = ocrModuleSummary[resolvedMod];
    if (!summary || !summary.skippedManual) return;
    const idx = summary.skippedManual.findIndex(item => item.fieldId === fieldId);
    if (idx === -1) return;
    const item = summary.skippedManual[idx];
    if (safeSetOcrValue(fieldId, item.value, { ...(item.meta || {}), forceOverwrite: true })) {
        summary.skippedManual.splice(idx, 1);
        if (ocrSplitReviewState.byModule[resolvedMod]) {
            const splitMod = ocrSplitReviewState.byModule[resolvedMod];
            splitMod.skippedManual = (splitMod.skippedManual || []).filter(s => s.fieldId !== fieldId);
            if (!splitMod.appliedFields.includes(fieldId)) splitMod.appliedFields.push(fieldId);
        }
        if (ocrSplitReviewState.byModule.global) {
            const splitGlobal = ocrSplitReviewState.byModule.global;
            splitGlobal.skippedManual = (splitGlobal.skippedManual || []).filter(s => s.fieldId !== fieldId);
            if (!splitGlobal.appliedFields.includes(fieldId)) splitGlobal.appliedFields.push(fieldId);
        }
        if (globalLabUploadState) {
            globalLabUploadState.skippedManual = (globalLabUploadState.skippedManual || []).filter(s => s.fieldId !== fieldId);
            if (!globalLabUploadState.appliedFields.includes(fieldId)) globalLabUploadState.appliedFields.push(fieldId);
            renderGlobalLabUploadSummary();
        }
        renderOcrVerifyBanner(resolvedMod);
        if (ocrSplitReviewState.activeModule === resolvedMod || ocrSplitReviewState.activeModule === 'global') {
            renderOcrSplitReview(ocrSplitReviewState.activeModule);
        }
    }
}

function renderOcrVerifyBanner(module) {
    const banner = document.getElementById(module + 'OcrVerify');
    if (!banner) return;
    const summary = ocrModuleSummary[module];
    if (!summary) {
        banner.className = 'ocr-verify-banner';
        banner.innerHTML = '';
        return;
    }

    const isEn = currentLang === 'en';
    const notes = [];
    let hasWarn = false;

    const activeFields = (summary.fields || []).filter(fid => ocrFieldMeta[fid]);
    const skipped = summary.skippedManual || [];

    if (typeof summary.confidence === 'number') {
        if (summary.confidence < 65) {
            hasWarn = true;
            notes.push(isEn
                ? `Low overall OCR confidence (${summary.confidence}%). Carefully verify every extracted number before running the evaluation or exporting PDF.`
                : `دقة القراءة الضوئية منخفضة (${summary.confidence}%). يرجى مراجعة كل قيمة مستخرجة بدقة قبل التحليل أو طباعة التقرير.`);
        } else if (summary.confidence < 82) {
            notes.push(isEn
                ? `Moderate OCR confidence (${summary.confidence}%). Please double-check the extracted values against your lab sheet.`
                : `دقة القراءة الضوئية متوسطة (${summary.confidence}%). يُنصح بمطابقة القيم مع ورقة التحليل.`);
        }
    }

    activeFields.forEach(fid => {
        const m = ocrFieldMeta[fid];
        if (m && m.reviewed === true) return;
        const lblObj = OCR_FIELD_LABELS[fid];
        const fieldLabel = lblObj ? (isEn ? lblObj.en : lblObj.ar) : fid;
        if (m.comparator) {
            hasWarn = true;
            notes.push(isEn
                ? `${fieldLabel}: Raw lab report had "${m.comparator} ${m.value}". Numeric value (${m.value}) was entered for calculation/gauges — verify clinically.`
                : `${fieldLabel}: القيمة الأصلية كانت "${m.comparator} ${m.value}". تم إدخال الرقم (${m.value}) للحساب والمؤشرات — يرجى التحقق السريري.`);
        }
        if (m.droppedDecimalSuspected) {
            hasWarn = true;
            notes.push(`${fieldLabel}: ${isEn ? m.droppedDecimalHintEn : m.droppedDecimalHintAr}`);
        }
        if (m.unitStatus === 'ambiguous' && m.unit) {
            hasWarn = true;
            notes.push(isEn
                ? `${fieldLabel}: Detected unit (${m.unit}) differs from expected (${m.expectedUnit}). Confirm unit conversion before evaluation.`
                : `${fieldLabel}: الوحدة المقروءة (${m.unit}) تختلف عن المتوقعة (${m.expectedUnit}). تأكد من التحويل قبل التحليل.`);
        } else if (m.unitStatus === 'missing' && m.expectedUnit) {
            notes.push(isEn
                ? `${fieldLabel}: Unit was not detected in the scan — confirm your lab reports it in (${m.expectedUnit}).`
                : `${fieldLabel}: لم تُقرأ الوحدة من الصورة — تأكد أن التحليل بوحدة (${m.expectedUnit}).`);
        }
        if (m.unitMismatchSuspected) {
            hasWarn = true;
            notes.push(`${fieldLabel}: ${isEn ? m.unitMismatchHintEn : m.unitMismatchHintAr}`);
        }
        if (m.convertedFromUnit && m.originalRawValue !== null && m.originalRawValue !== undefined) {
            const provTxt = formatConversionProvenanceText({
                originalValue: m.originalRawValue,
                originalUnit: m.convertedFromUnit,
                value: `${m.value} ${m.unit || m.expectedUnit || ''}`.trim(),
                printedRefRange: m.printedRefRange
            }, isEn);
            notes.push(`${fieldLabel}: ${provTxt}`);
        }
    });

    if (skipped.length > 0) {
        hasWarn = true;
        const names = skipped.map(s => {
            const lblObj = OCR_FIELD_LABELS[s.fieldId];
            const name = lblObj ? (isEn ? lblObj.en : lblObj.ar) : s.fieldId;
            return `${name} (${s.meta && s.meta.comparator ? s.meta.comparator + ' ' : ''}${s.value})`;
        }).join(', ');
        notes.push(isEn
            ? `Your manual edit was kept and not overwritten for: ${names}.`
            : `تم الحفاظ على تعديلك اليدوي دون استبداله للحقول: ${names}.`);
    }

    const protectedOutOfRangeFields = Object.keys(ocrProtectedManualNotices).filter(fid =>
        OCR_FIELD_TO_MODULE[fid] === module && ocrProtectedManualNotices[fid] && ocrProtectedManualNotices[fid].outOfRange
    );
    if (protectedOutOfRangeFields.length > 0) {
        hasWarn = true;
        const details = protectedOutOfRangeFields.map(fid => {
            const lblObj = OCR_FIELD_LABELS[fid];
            const name = lblObj ? (isEn ? lblObj.en : lblObj.ar) : fid;
            return `${name} (OCR: ${ocrProtectedManualNotices[fid].rawValue})`;
        }).join(', ');
        notes.push(isEn
            ? `Your manual value was protected because OCR read an out-of-range value — please review: ${details}.`
            : `تم الاحتفاظ بقيمتك اليدوية لأن القراءة الضوئية كانت خارج النطاق المقبول — يرجى المراجعة: ${details}.`);
    }

    if (notes.length === 0) {
        banner.className = 'ocr-verify-banner';
        banner.innerHTML = '';
        return;
    }

    const title = hasWarn
        ? (isEn ? '⚠️ Clinical OCR Verification Recommended' : '⚠️ يرجى التحقق السريري من نتائج القراءة الضوئية')
        : (isEn ? 'ℹ️ OCR Verification Check' : 'ℹ️ مراجعة القيم المستخرجة');

    const unreviewedForBanner = getUnreviewedOcrFields(module);
    const actionBtnsParts = skipped.map(s => {
        const lblObj = OCR_FIELD_LABELS[s.fieldId];
        const name = lblObj ? (isEn ? lblObj.en : lblObj.ar) : s.fieldId;
        const btnTxt = isEn ? `Apply OCR: ${name} (${s.value})` : `تطبيق قراءة OCR: ${name} (${s.value})`;
        return `<button type="button" class="ocr-apply-btn" data-ocr-module="${_escHtml(module)}" data-ocr-field="${_escHtml(s.fieldId)}" onclick="applyPendingOcrValue(this.dataset.ocrModule, this.dataset.ocrField)">${_escHtml(btnTxt)}</button>`;
    });
    activeFields.forEach(fid => {
        const m = ocrFieldMeta[fid];
        if (m && m.unitMismatchSuspected && m.reviewed !== true && m.suggestedAltUnit) {
            const btn = buildSuggestedUnitConvertBtnHtml(fid, m, isEn);
            if (btn) actionBtnsParts.push(btn);
        }
    });
    if (unreviewedForBanner.length > 0) {
        const confirmTxt = isEn
            ? `✓ Confirm Reviewed OCR Values (${unreviewedForBanner.length})`
            : `✓ تأكيد مراجعة قيم OCR (${unreviewedForBanner.length})`;
        actionBtnsParts.push(`<button type="button" class="ocr-apply-btn" data-ocr-module="${_escHtml(module)}" onclick="confirmAllOcrReviewFields(this.dataset.ocrModule)">${_escHtml(confirmTxt)}</button>`);
    }
    const actionBtns = actionBtnsParts.length > 0
        ? `<div class="ocr-verify-actions">${actionBtnsParts.join('')}</div>`
        : '';

    banner.className = 'ocr-verify-banner show' + (hasWarn ? '' : ' info');
    banner.innerHTML = `<strong>${_escHtml(title)}</strong><ul>${notes.map(n => `<li>${_escHtml(n)}</li>`).join('')}</ul>${actionBtns}`;
}

function refreshAllOcrNotices() {
    Object.keys(ocrModuleSummary).forEach(renderOcrVerifyBanner);
    if (ocrSplitReviewState && ocrSplitReviewState.activeModule) {
        renderOcrSplitReview(ocrSplitReviewState.activeModule);
    }
}

// ===== SIDE-BY-SIDE OCR SPLIT REVIEW PANEL (#ocrSplitReview) =====
var ocrSplitReviewState = {
    activeModule: null,
    textMode: 'normalized',
    filterMode: 'needsReview', // 'needsReview' (default compact) | 'all'
    showText: null,            // null = auto, boolean = explicit user toggle
    expanded: false,           // false = compact collapsed summary bar by default after scan
    byModule: {}
};

var OCR_MODULE_TITLES = {
    global:   { ar: '📋 التقرير الشامل (جميع الأقسام)', en: '📋 Full Lab Report (All Panels)' },
    lipid:    { ar: '🩸 الدهون', en: '🩸 Lipids' },
    diabetes: { ar: '🍯 السكري', en: '🍯 Diabetes' },
    anemia:   { ar: '🔴 صورة الدم (CBC)', en: '🔴 CBC' },
    uric:     { ar: '⚗️ اليوريك أسيد', en: '⚗️ Uric Acid' },
    thyroid:   { ar: '🦋 الغدة الدرقية', en: '🦋 Thyroid' },
    vitamin:   { ar: '☀️ فيتامينات ومعادن', en: '☀️ Vitamins & Minerals' },
    chemistry: { ar: '🧪 الكلى والكبد والشوارد', en: '🧪 Renal, Liver & Electrolytes' }
};

function evaluateOcrFieldReviewFlags(fieldId, meta, opts) {
    const o = opts || {};
    const reasonsAr = [];
    const reasonsEn = [];
    let severity = 'ok'; // 'ok' | 'review' | 'danger'

    const mark = (sev, ar, en) => {
        if (sev === 'danger' || (sev === 'review' && severity === 'ok')) severity = sev;
        reasonsAr.push(ar);
        reasonsEn.push(en);
    };

    if (o.rejected) {
        const rawStr = o.rawValue != null ? String(o.rawValue) : '';
        if (o.preservedManual) {
            mark('danger',
                `تم الاحتفاظ بقيمتك اليدوية — قرأ OCR قيمة خارج النطاق (${rawStr}) وتحتاج مراجعة`,
                `Manual edit kept — OCR read out-of-range value (${rawStr}); review needed`);
        } else {
            mark('danger',
                `قيمة خارج النطاق المقبول (${rawStr}) — أدخل القيمة الصحيحة يدوياً`,
                `Out-of-range value (${rawStr}) — verify and enter manually`);
        }
    }
    if (o.skippedManual) {
        mark('review',
            `تم الحفاظ على تعديلك اليدوي (قرأ OCR: ${o.ocrValue})`,
            `Protected manual edit kept (OCR read: ${o.ocrValue})`);
    }
    if (meta && !(meta.reviewed === true && !o.rejected && !o.skippedManual)) {
        if (meta.unitMismatchSuspected) {
            mark('danger',
                meta.unitMismatchHintAr || `احتمال عدم تطابق الوحدة — قد تكون ${meta.suggestedAltUnit}`,
                meta.unitMismatchHintEn || `Possible unit mismatch — check if ${meta.suggestedAltUnit}`);
        }
        if (meta.droppedDecimalSuspected || (meta.needsReview && !meta.unitMismatchSuspected)) {
            const decFallback = detectOcrDroppedDecimalSuspicion(fieldId, meta.value);
            const hintAr = meta.droppedDecimalHintAr || (decFallback.suspicious ? decFallback.hintAr : 'قيمة تحتاج مراجعة دقيقة من التقرير الأصلي');
            const hintEn = meta.droppedDecimalHintEn || (decFallback.suspicious ? decFallback.hintEn : 'Value flagged for careful review against the original lab sheet');
            mark('danger', hintAr, hintEn);
        }
        if (meta.comparator) {
            mark('danger',
                `الرمز الأصلي (${meta.comparator} ${meta.value}) — تحقق سريرياً`,
                `Qualifier (${meta.comparator} ${meta.value}) — verify clinically`);
        }
        if (meta.unitStatus === 'ambiguous' && meta.unit) {
            mark('review',
                `الوحدة (${meta.unit}) تختلف عن (${meta.expectedUnit})`,
                `Unit (${meta.unit}) differs from expected (${meta.expectedUnit})`);
        } else if (meta.unitStatus === 'missing' && meta.expectedUnit) {
            mark('review',
                `لم تُقرأ الوحدة — تأكد أنها (${meta.expectedUnit})`,
                `Unit missing — confirm (${meta.expectedUnit})`);
        } else if (meta.unitAssisted && meta.unit) {
            mark('review',
                `تم الاستخراج بدلالة الوحدة (${meta.unit})`,
                `Unit-assisted match (${meta.unit})`);
        }
        if (meta.convertedFromUnit && meta.originalRawValue !== null && meta.originalRawValue !== undefined) {
            const cAr = formatConversionProvenanceText({ originalValue: meta.originalRawValue, originalUnit: meta.convertedFromUnit, value: `${meta.value} ${meta.unit || meta.expectedUnit || ''}`.trim(), printedRefRange: meta.printedRefRange }, false);
            const cEn = formatConversionProvenanceText({ originalValue: meta.originalRawValue, originalUnit: meta.convertedFromUnit, value: `${meta.value} ${meta.unit || meta.expectedUnit || ''}`.trim(), printedRefRange: meta.printedRefRange }, true);
            if (cAr && cEn) {
                reasonsAr.push(cAr);
                reasonsEn.push(cEn);
            }
        }
        if (typeof meta.confidence === 'number') {
            if (meta.confidence < 65) {
                mark('danger',
                    `دقة OCR منخفضة (${meta.confidence}%)`,
                    `Low OCR confidence (${meta.confidence}%)`);
            } else if (meta.confidence < 82) {
                mark('review',
                    `دقة OCR متوسطة (${meta.confidence}%)`,
                    `Moderate OCR confidence (${meta.confidence}%)`);
            }
        }
    }
    if (o.hasExcludedLine) {
        mark('review',
            'تم استبعاد سطر مشابه لتفادي التداخل — راجع النص',
            'Near-miss keyword line excluded — verify source text');
    }

    return {
        needsReview: severity !== 'ok',
        severity,
        reasonsAr,
        reasonsEn
    };
}

function isFieldOcrOrigin(fieldId) {
    if (!fieldId || typeof ocrFieldMeta !== 'object' || !ocrFieldMeta[fieldId]) return false;
    const el = (typeof document !== 'undefined') ? document.getElementById(fieldId) : null;
    if (!el || String(el.value || '').trim() === '') return false;
    if (el.dataset && el.dataset.userEdited === 'true') return false;
    return true;
}

function getUnreviewedOcrFields(moduleFilter) {
    const list = [];
    Object.keys(ocrFieldMeta || {}).forEach(fieldId => {
        const mod = OCR_FIELD_TO_MODULE[fieldId] || '';
        if (moduleFilter && moduleFilter !== 'global' && mod !== moduleFilter) return;
        if (!isFieldOcrOrigin(fieldId)) return;
        const meta = ocrFieldMeta[fieldId];
        if (!meta || meta.reviewed === true) return;
        const parsed = readLabNumber(fieldId);
        if (!parsed || (!parsed.valid && !meta.unitMismatchSuspected)) return;
        const flags = evaluateOcrFieldReviewFlags(fieldId, meta);
        if (!flags.needsReview) return;
        const el = document.getElementById(fieldId);
        const lblObj = OCR_FIELD_LABELS[fieldId];
        list.push({
            fieldId,
            module: mod,
            labelAr: lblObj ? lblObj.ar : fieldId,
            labelEn: lblObj ? lblObj.en : fieldId,
            value: String(el ? el.value : '').trim(),
            severity: flags.severity,
            reasonsAr: flags.reasonsAr,
            reasonsEn: flags.reasonsEn
        });
    });
    return list;
}

function confirmOcrField(fieldId) {
    if (!fieldId || !ocrFieldMeta[fieldId]) return false;
    ocrFieldMeta[fieldId] = {
        ...ocrFieldMeta[fieldId],
        reviewed: true,
        needsReview: false,
        unitUnread: false,
        needsUnitConfirmation: false,
        unitMismatchSuspected: false
    };
    syncLabUnitSelectWarningState(fieldId);
    if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
    const mod = OCR_FIELD_TO_MODULE[fieldId];
    if (mod) renderOcrVerifyBanner(mod);
    const srPanel = (typeof document !== 'undefined') ? document.getElementById('ocrSplitReview') : null;
    if (ocrSplitReviewState && ocrSplitReviewState.activeModule && srPanel && srPanel.classList.contains('show')) {
        renderOcrSplitReview(ocrSplitReviewState.activeModule);
    }
    if (typeof renderGlobalLabUploadSummary === 'function') renderGlobalLabUploadSummary();
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
    return true;
}

function confirmAllOcrReviewFields(moduleFilter) {
    const pending = getUnreviewedOcrFields(moduleFilter);
    if (pending.length === 0) return 0;
    const touchedMods = new Set();
    pending.forEach(item => {
        if (ocrFieldMeta[item.fieldId]) {
            ocrFieldMeta[item.fieldId] = {
                ...ocrFieldMeta[item.fieldId],
                reviewed: true,
                needsReview: false,
                unitUnread: false,
                needsUnitConfirmation: false,
                unitMismatchSuspected: false
            };
            syncLabUnitSelectWarningState(item.fieldId);
            if (INPUT_BADGE_MAP[item.fieldId]) updateBadge(item.fieldId, INPUT_BADGE_MAP[item.fieldId]);
            if (item.module) touchedMods.add(item.module);
        }
    });
    touchedMods.forEach(mod => renderOcrVerifyBanner(mod));
    const srPanel = (typeof document !== 'undefined') ? document.getElementById('ocrSplitReview') : null;
    if (ocrSplitReviewState && ocrSplitReviewState.activeModule && srPanel && srPanel.classList.contains('show')) {
        renderOcrSplitReview(ocrSplitReviewState.activeModule);
    }
    if (typeof renderGlobalLabUploadSummary === 'function') renderGlobalLabUploadSummary();
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
    return pending.length;
}

var _ocrQuickConfirmModule = 'global';

function renderOcrQuickConfirmSheet(moduleFilter) {
    const modal = (typeof document !== 'undefined') ? document.getElementById('ocrQuickConfirmModal') : null;
    const body = (typeof document !== 'undefined') ? document.getElementById('ocrQuickConfirmBody') : null;
    const countEl = (typeof document !== 'undefined') ? document.getElementById('ocrQuickConfirmCount') : null;
    const allBtn = (typeof document !== 'undefined') ? document.getElementById('ocrQuickConfirmAllBtn') : null;
    if (!modal || !body) return 0;
    if (moduleFilter) _ocrQuickConfirmModule = moduleFilter;
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const pending = getUnreviewedOcrFields(_ocrQuickConfirmModule || 'global');
    if (countEl) countEl.textContent = String(pending.length);
    if (allBtn) allBtn.style.display = pending.length > 1 ? '' : 'none';

    if (pending.length === 0) {
        body.innerHTML = `<div style="text-align:center;padding:18px 8px;color:var(--success);font-weight:700;">${_escHtml(isEn ? '✓ All readings confirmed — ready for report' : '✓ تم تأكيد جميع القيم — جاهز لإصدار التقرير')}</div>`;
        return 0;
    }

    body.innerHTML = pending.map(item => {
        const meta = ocrFieldMeta[item.fieldId] || {};
        const lbl = isEn ? item.labelEn : item.labelAr;
        const unitSpec = (OCR_FIELD_UNITS && OCR_FIELD_UNITS[item.fieldId]) || null;
        const expectedUnitStr = (unitSpec && Array.isArray(unitSpec.expected) && unitSpec.expected[0])
            ? String(unitSpec.expected[0])
            : (typeof unitSpec === 'string' ? unitSpec : '');
        const rawUnitStr = (typeof meta.unit === 'string' && meta.unit.trim()) ? meta.unit.trim() : '';
        const unitBadgeTxt = rawUnitStr || ((meta.unitUnread || meta.unitStatus === 'unread') ? (isEn ? 'Unit unread' : 'الوحدة غير مقروءة') : expectedUnitStr);
        const reasons = (isEn ? item.reasonsEn : item.reasonsAr) || [];
        const reasonTxt = reasons.join(' · ') || (isEn ? 'Please verify value & unit' : 'يرجى تأكيد القيمة والوحدة');
        const convertBtnHtml = (meta.unitMismatchSuspected && typeof buildSuggestedUnitConvertBtnHtml === 'function')
            ? buildSuggestedUnitConvertBtnHtml(item.fieldId, meta, isEn)
            : '';
        return `<div class="quick-confirm-item" data-field="${_escHtml(item.fieldId)}">
            <div class="quick-confirm-item-top">
                <span class="quick-confirm-item-label">${_escHtml(lbl)}</span>
                ${unitBadgeTxt ? `<span class="status-badge unread">${_escHtml(unitBadgeTxt)}</span>` : ''}
            </div>
            <div class="quick-confirm-item-reason">${formatBidiSafeHtml(reasonTxt, isEn)}</div>
            ${convertBtnHtml ? `<div style="margin-top:2px;">${convertBtnHtml}</div>` : ''}
            <div class="quick-confirm-item-actions">
                <input type="number" step="any" class="quick-confirm-input" id="qc-input-${_escHtml(item.fieldId)}" value="${_escHtml(item.value)}" aria-label="${_escHtml(lbl)}" dir="ltr">
                <button type="button" class="quick-confirm-btn" onclick="confirmQuickOcrField('${_escHtml(item.fieldId)}')">${_escHtml(isEn ? '✓ Confirm' : '✓ تأكيد')}</button>
            </div>
        </div>`;
    }).join('');
    return pending.length;
}

function openOcrQuickConfirmSheet(moduleFilter) {
    const modal = (typeof document !== 'undefined') ? document.getElementById('ocrQuickConfirmModal') : null;
    if (!modal) return 0;
    const count = renderOcrQuickConfirmSheet(moduleFilter || 'global');
    modal.classList.add('show');
    return count;
}

function closeOcrQuickConfirmSheet() {
    const modal = (typeof document !== 'undefined') ? document.getElementById('ocrQuickConfirmModal') : null;
    if (modal) modal.classList.remove('show');
}

function confirmQuickOcrField(fieldId) {
    if (!fieldId || !ocrFieldMeta[fieldId]) return false;
    const qcInput = (typeof document !== 'undefined') ? document.getElementById('qc-input-' + fieldId) : null;
    const mainInput = (typeof document !== 'undefined') ? document.getElementById(fieldId) : null;
    if (qcInput && mainInput) {
        const edited = String(qcInput.value || '').trim();
        if (edited !== '' && edited !== String(mainInput.value || '').trim()) {
            _isSettingOcrValue = true;
            mainInput.value = edited;
            _isSettingOcrValue = false;
            mainInput.dataset.userEdited = 'true';
        }
    }
    confirmOcrField(fieldId);
    const remaining = renderOcrQuickConfirmSheet(_ocrQuickConfirmModule || 'global');
    if (remaining === 0) {
        closeOcrQuickConfirmSheet();
        if (typeof showStatusToast === 'function') {
            showStatusToast(
                (typeof currentLang !== 'undefined' && currentLang === 'en')
                    ? '✓ All flagged values confirmed — report ready'
                    : '✓ تم تأكيد جميع القيم — التقرير جاهز للإصدار',
                2800
            );
        }
    }
    return true;
}

function confirmAllQuickOcrFields() {
    const pending = getUnreviewedOcrFields(_ocrQuickConfirmModule || 'global');
    pending.forEach(item => {
        const qcInput = (typeof document !== 'undefined') ? document.getElementById('qc-input-' + item.fieldId) : null;
        const mainInput = (typeof document !== 'undefined') ? document.getElementById(item.fieldId) : null;
        if (qcInput && mainInput) {
            const edited = String(qcInput.value || '').trim();
            if (edited !== '' && edited !== String(mainInput.value || '').trim()) {
                _isSettingOcrValue = true;
                mainInput.value = edited;
                _isSettingOcrValue = false;
                mainInput.dataset.userEdited = 'true';
            }
        }
    });
    const count = confirmAllOcrReviewFields(_ocrQuickConfirmModule || 'global');
    closeOcrQuickConfirmSheet();
    if (count > 0 && typeof showStatusToast === 'function') {
        showStatusToast(
            (typeof currentLang !== 'undefined' && currentLang === 'en')
                ? `✓ Confirmed ${count} reading(s) — report ready`
                : `✓ تم تأكيد ${count} قيمة — التقرير جاهز للإصدار`,
            2800
        );
    }
    return count;
}

function applySuggestedOcrUnitConversion(fieldId) {
    if (!fieldId || !ocrFieldMeta[fieldId]) return false;
    const m = ocrFieldMeta[fieldId];
    if (!m.unitMismatchSuspected || !m.suggestedAltUnit || !Number.isFinite(m.suggestedConvertedValue)) return false;
    const el = document.getElementById(fieldId);
    if (!el) return false;
    const origVal = Number(el.value);
    const origUnit = m.suggestedAltUnit;
    const convVal = m.suggestedConvertedValue;
    const canonUnit = m.suggestedConvertedUnit || (getLabFieldUnitSpec(fieldId) ? getLabFieldUnitSpec(fieldId).canonicalUnit : '');
    _isSettingOcrValue = true;
    el.value = String(convVal);
    _isSettingOcrValue = false;
    delete el.dataset.userEdited;
    el.style.border = '';
    ocrFieldMeta[fieldId] = {
        ...m,
        value: convVal,
        unit: canonUnit,
        unitStatus: 'ok',
        expectedUnit: canonUnit,
        convertedFromUnit: origUnit,
        originalRawValue: Number.isFinite(origVal) ? origVal : m.value,
        originalValue: Number.isFinite(origVal) ? origVal : m.value,
        originalUnit: origUnit,
        unitUnread: false,
        needsUnitConfirmation: false,
        unitMismatchSuspected: false,
        outOfCanonicalRangeDueToUnitMismatch: false,
        needsReview: false,
        reviewed: true
    };
    syncLabUnitSelectToCanonicalDomOnly(fieldId);
    if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
    const mod = OCR_FIELD_TO_MODULE[fieldId];
    if (mod) renderOcrVerifyBanner(mod);
    const srPanelConv = (typeof document !== 'undefined') ? document.getElementById('ocrSplitReview') : null;
    if (ocrSplitReviewState && ocrSplitReviewState.activeModule && srPanelConv && srPanelConv.classList.contains('show')) {
        renderOcrSplitReview(ocrSplitReviewState.activeModule);
    }
    if (typeof renderGlobalLabUploadSummary === 'function') renderGlobalLabUploadSummary();
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
    const qcModalConv = (typeof document !== 'undefined') ? document.getElementById('ocrQuickConfirmModal') : null;
    if (qcModalConv && qcModalConv.classList.contains('show')) {
        const remaining = renderOcrQuickConfirmSheet(_ocrQuickConfirmModule || 'global');
        if (remaining === 0) {
            closeOcrQuickConfirmSheet();
            if (typeof showStatusToast === 'function') {
                showStatusToast(
                    (typeof currentLang !== 'undefined' && currentLang === 'en')
                        ? '✓ Converted & confirmed — report ready'
                        : '✓ تم التحويل والتأكيد — التقرير جاهز للإصدار',
                    2800
                );
            }
        }
    }
    // If owning module analysis box is open, refresh it immediately
    const modAnalyzers = {
        lipid: ['lipidResult', typeof analyzeLipids === 'function' ? analyzeLipids : null],
        diabetes: ['diabetesResult', typeof analyzeDiabetes === 'function' ? analyzeDiabetes : null],
        thyroid: ['thyroidResult', typeof analyzeThyroid === 'function' ? analyzeThyroid : null],
        vitamin: ['vitaminResult', typeof analyzeVitaminD === 'function' ? analyzeVitaminD : null],
        chemistry: ['chemistryResult', typeof analyzeChemistry === 'function' ? analyzeChemistry : null]
    };
    const pair = mod ? modAnalyzers[mod] : null;
    if (pair && pair[1]) {
        const box = document.getElementById(pair[0]);
        if (box && box.classList.contains('show')) pair[1]();
    }
    return true;
}

function formatConversionProvenanceText(info, isEn) {
    if (!info || !info.originalUnit || info.originalValue === null || info.originalValue === undefined) return '';
    const valPart = String(info.value || '').trim();
    const base = isEn
        ? `Original: ${info.originalValue} ${info.originalUnit} = ${valPart}`
        : `الأصلي: ${info.originalValue} ${info.originalUnit} = ${valPart}`;
    const refPart = info.printedRefRange
        ? (isEn ? ` (Lab ref: ${info.printedRefRange})` : ` (مرجع المختبر: ${info.printedRefRange})`)
        : '';
    return base + refPart;
}

function buildConversionProvenanceHtml(item, isEn, forPrint) {
    if (!item || !item.originalUnit || item.originalValue === null || item.originalValue === undefined) return '';
    const txt = formatConversionProvenanceText(item, isEn);
    if (!txt) return '';
    const fs = forPrint ? '9.5px' : '0.68rem';
    return `<span class="report-conv-note" style="display:block;font-size:${fs};color:#0369a1;font-weight:500;margin-top:2px;line-height:1.35;">${formatBidiSafeHtml(txt, isEn)}</span>`;
}

function getOcrProvenanceLabel(isEn) {
    return isEn ? '[OCR]' : 'مستخرج آلياً (OCR)';
}

function buildOcrProvenanceTagHtml(item, isEn, forPrint) {
    if (!item || !item.fromOcr) return '';
    const label = getOcrProvenanceLabel(isEn);
    const innerHtml = isEn ? _escHtml(label) : formatBidiSafeHtml(label, false);
    const fontSize = forPrint ? '9.5px' : '0.68rem';
    const pad = forPrint ? '1px 5px' : '1px 6px';
    return `<span class="report-ocr-tag" style="display:inline-block;margin-inline-start:5px;padding:${pad};font-size:${fontSize};font-weight:600;line-height:1.3;color:#0369a1;background:#e0f2fe;border:1px solid #bae6fd;border-radius:999px;vertical-align:middle;white-space:nowrap;">${innerHtml}</span>`;
}

function buildOcrSplitReviewHtml(scanData, isEn) {
    if (!scanData) return '';
    const mod = scanData.module || '';
    const modTitleObj = OCR_MODULE_TITLES[mod];
    const modTitle = modTitleObj ? (isEn ? modTitleObj.en : modTitleObj.ar) : mod;
    const textMode = scanData.textMode === 'raw' ? 'raw' : 'normalized';
    const displayText = textMode === 'raw' ? (scanData.rawText || '') : (scanData.normalizedText || scanData.rawText || '');
    const excludedLines = Array.isArray(scanData.excludedLines) ? scanData.excludedLines : [];
    const rejectedMap = {};
    (scanData.rejectedFields || []).forEach(r => { if (r && r.fieldId) rejectedMap[r.fieldId] = r; });
    const skippedMap = {};
    (scanData.skippedManual || []).forEach(s => { if (s && s.fieldId) skippedMap[s.fieldId] = s; });
    const excludedByField = new Set(excludedLines.map(x => x.fieldId));

    // Collect ordered module fields (populated, flagged, rejected, skipped, or excluded)
    const fieldOrder = [];
    const addField = (fid) => { if (fid && !fieldOrder.includes(fid)) fieldOrder.push(fid); };
    (scanData.appliedFields || []).forEach(addField);
    (scanData.rejectedFields || []).forEach(r => addField(r.fieldId));
    (scanData.skippedManual || []).forEach(s => addField(s.fieldId));
    excludedLines.forEach(x => addField(x.fieldId));

    const filterMode = scanData.filterMode === 'all' ? 'all' : 'needsReview';

    let reviewCount = 0;
    const evaluatedRows = fieldOrder.map(fid => {
        const lblObj = OCR_FIELD_LABELS[fid];
        const label = lblObj ? (isEn ? lblObj.en : lblObj.ar) : fid;
        const unitSpec = OCR_FIELD_UNITS[fid];
        const expectedUnit = (unitSpec && unitSpec.expected && unitSpec.expected[0]) ? unitSpec.expected[0] : '';
        const domEl = (typeof document !== 'undefined') ? document.getElementById(fid) : null;
        const liveVal = scanData.fieldValues && scanData.fieldValues[fid] !== undefined
            ? scanData.fieldValues[fid]
            : (domEl ? domEl.value : '');
        const isUserEdited = scanData.userEditedMap
            ? Boolean(scanData.userEditedMap[fid])
            : Boolean(domEl && domEl.dataset && domEl.dataset.userEdited === 'true');
        const meta = (scanData.metaMap && scanData.metaMap[fid]) || ocrFieldMeta[fid] || null;
        const rej = rejectedMap[fid] || null;
        const skip = skippedMap[fid] || null;

        const flags = evaluateOcrFieldReviewFlags(fid, isUserEdited && !skip ? null : meta, {
            rejected: Boolean(rej),
            rawValue: rej ? rej.value : null,
            preservedManual: Boolean((rej && rej.preservedManual) || (ocrProtectedManualNotices[fid] && ocrProtectedManualNotices[fid].outOfRange)),
            skippedManual: Boolean(skip),
            ocrValue: skip ? skip.value : null,
            hasExcludedLine: excludedByField.has(fid)
        });
        if (flags.needsReview) reviewCount++;

        const rowClass = rej ? ' rejected' : (flags.needsReview ? ' needs-review' : (isUserEdited ? ' manual-ok' : ''));
        let badgeHtml = '';
        if (flags.needsReview) {
            const bCls = flags.severity === 'danger' ? 'danger' : 'review';
            badgeHtml = `<span class="ocr-review-badge ${bCls}">⚠️ ${isEn ? 'Needs Review' : 'تحتاج مراجعة'}</span>`;
        } else if (isUserEdited) {
            badgeHtml = `<span class="ocr-review-badge manual">✏️ ${isEn ? 'Manual Edit Protected' : 'تعديل يدوي محفوظ'}</span>`;
        } else if (meta && meta.reviewed) {
            badgeHtml = `<span class="ocr-review-badge ok">✅ ${isEn ? 'Confirmed (OCR)' : 'مؤكّد (OCR)'}</span>`;
        } else {
            badgeHtml = `<span class="ocr-review-badge ok">✅ ${isEn ? 'Extracted OK' : 'مقروء بدقة'}</span>`;
        }

        const reasons = isEn ? flags.reasonsEn : flags.reasonsAr;
        const reasonsHtml = reasons.length > 0
            ? `<div class="ocr-split-reasons">${reasons.map(r => `• ${_escHtml(r)}`).join('<br>')}</div>`
            : '';

        const fieldMod = OCR_FIELD_TO_MODULE[fid] || mod;
        const fieldModObj = (mod === 'global' && OCR_MODULE_TITLES[fieldMod]) ? OCR_MODULE_TITLES[fieldMod] : null;
        const modPillHtml = fieldModObj
            ? `<span class="ocr-split-mod-pill">${_escHtml(isEn ? fieldModObj.en : fieldModObj.ar)}</span>`
            : '';

        const applySkipBtn = skip
            ? `<button type="button" class="ocr-apply-btn" data-ocr-module="${_escHtml(fieldMod)}" data-ocr-field="${_escHtml(fid)}" onclick="applyPendingOcrValue(this.dataset.ocrModule, this.dataset.ocrField)">${isEn ? `Apply OCR (${_escHtml(skip.value)})` : `تطبيق OCR (${_escHtml(skip.value)})`}</button>`
            : '';

        const confirmBtn = (flags.needsReview && !rej && !skip && String(liveVal).trim() !== '' && ocrFieldMeta[fid])
            ? `<button type="button" class="ocr-apply-btn" data-ocr-field="${_escHtml(fid)}" onclick="confirmOcrField(this.dataset.ocrField)">${isEn ? '✓ Confirm' : '✓ تأكيد'}</button>`
            : '';
        const convertBtn = (meta && meta.unitMismatchSuspected && meta.suggestedAltUnit && meta.reviewed !== true && !rej && !skip)
            ? buildSuggestedUnitConvertBtnHtml(fid, meta, isEn)
            : '';

        const rowHtml = `<div class="ocr-split-row${rowClass}" data-ocr-review-field="${_escHtml(fid)}">
            <div class="ocr-split-row-head">
                <span class="ocr-split-field-label">${modPillHtml}${_escHtml(label)}${expectedUnit ? ` <small dir="ltr" style="unicode-bidi:isolate;color:#64748b;font-weight:600;">(${_escHtml(expectedUnit)})</small>` : ''}</span>
                ${badgeHtml}
            </div>
            <div class="ocr-split-edit-bar">
                <input type="number" step="any" class="ocr-split-input" dir="ltr" style="unicode-bidi:isolate;"
                    value="${_escHtml(liveVal)}"
                    aria-label="${_escHtml(label)}"
                    placeholder="${isEn ? 'Enter value' : 'أدخل القيمة'}"
                    data-ocr-field="${_escHtml(fid)}"
                    oninput="updateFieldFromOcrSplitReview(this.dataset.ocrField, this.value)">
                <button type="button" class="ocr-split-clear-btn" data-ocr-field="${_escHtml(fid)}" onclick="clearFieldFromOcrSplitReview(this.dataset.ocrField)" title="${isEn ? 'Clear field' : 'مسح الحقل'}">✕</button>
                ${convertBtn}
                ${confirmBtn}
                ${applySkipBtn}
            </div>
            ${reasonsHtml}
        </div>`;

        return { fid, needsReview: flags.needsReview, rowHtml };
    });

    const isExpanded = scanData.expanded === true;
    const totalCount = evaluatedRows.length;
    const defaultShowText = (totalCount === 0) || (mod !== 'global' && reviewCount > 0);
    const showText = typeof scanData.showText === 'boolean' ? scanData.showText : defaultShowText;
    const isAllClearCompact = (totalCount > 0 && reviewCount === 0 && filterMode === 'needsReview');

    const isNeedsOpen = isExpanded && filterMode === 'needsReview' && !showText;
    const isAllOpen = isExpanded && filterMode === 'all' && !showText;
    const isTextOpen = isExpanded && showText;

    const visibleRows = (filterMode === 'needsReview' && reviewCount > 0)
        ? evaluatedRows.filter(r => r.needsReview)
        : (isAllClearCompact ? [] : evaluatedRows);
    const rowsHtml = visibleRows.map(r => r.rowHtml).join('');
    const hiddenClearCount = (filterMode === 'needsReview' && reviewCount > 0) ? (totalCount - visibleRows.length) : 0;

    const excludedHtml = excludedLines.length > 0
        ? `<div class="ocr-split-excluded">
            <div><strong>⚠️ ${isEn ? `Excluded Near-Miss Lines (${excludedLines.length}) — Needs Review` : `سطور مشابهة مستبعدة (${excludedLines.length}) — تحتاج مراجعة`}</strong></div>
            <ul>${excludedLines.map(x => `<li dir="ltr" style="unicode-bidi:isolate;">${_escHtml(x.line)}</li>`).join('')}</ul>
        </div>`
        : '';

    const confPill = (typeof scanData.confidence === 'number')
        ? `<span class="ocr-review-badge ${scanData.confidence < 65 ? 'danger' : (scanData.confidence < 82 ? 'review' : 'ok')}">${isEn ? `OCR ${scanData.confidence}%` : `دقة ${scanData.confidence}%`}</span>`
        : '';

    const needsBtnClass = isNeedsOpen ? ' active' : (reviewCount > 0 ? ' ocr-split-tab-warn' : ' ocr-split-tab-ok');
    const needsBtnLabel = reviewCount > 0
        ? (isEn ? `⚠️ Needs Review (${reviewCount})` : `⚠️ تحتاج مراجعة (${reviewCount})`)
        : (isEn ? `✅ All Clear (${totalCount})` : `✅ سليم (${totalCount})`);
    const filterControlsHtml = totalCount > 0
        ? `<button type="button" class="ocr-split-tab${needsBtnClass}" onclick="toggleOcrSplitDrawer('needsReview')" aria-expanded="${isNeedsOpen ? 'true' : 'false'}">${needsBtnLabel} <span class="ocr-split-chevron" aria-hidden="true">${isNeedsOpen ? '▲' : '▼'}</span></button>
           <button type="button" class="ocr-split-tab${isAllOpen ? ' active' : ''}" onclick="toggleOcrSplitDrawer('all')" aria-expanded="${isAllOpen ? 'true' : 'false'}">📋 ${isEn ? `Show All Fields (${totalCount})` : `كل الحقول (${totalCount})`} <span class="ocr-split-chevron" aria-hidden="true">${isAllOpen ? '▲' : '▼'}</span></button>`
        : '';

    const textToggleBtnHtml = `<button type="button" class="ocr-split-tab${isTextOpen ? ' active' : ''}" onclick="toggleOcrSplitDrawer('text')" aria-expanded="${isTextOpen ? 'true' : 'false'}">📄 ${isEn ? 'Extracted Text' : 'النص المستخرج'} <span class="ocr-split-chevron" aria-hidden="true">${isTextOpen ? '▲' : '▼'}</span></button>`;

    const headerReportCtaHtml = totalCount > 0
        ? `<button type="button" class="btn btn-warning ocr-split-cta-btn" onclick="generateReport()">${isEn ? '📋 Generate Final Report' : '📋 إصدار التقرير النهائي'}</button>`
        : '';

    const emptyFieldsMsg = totalCount === 0
        ? `<div style="font-size:0.82rem;color:#64748b;padding:10px;text-align:center;">${isEn ? 'No lab values could be auto-mapped from this scan. Review the text on the left and enter values manually below.' : 'لم يتم ربط قيم تلقائياً من هذه الصورة. راجع النص المستخرج وأدخل القيم يدوياً في الحقول أدناه.'}</div>`
        : '';

    const allClearBarHtml = isAllClearCompact
        ? `<div class="ocr-split-all-clear-bar ocr-split-footer-cta" style="margin-top:0;border-top:1px solid #bbf7d0;">
            <span class="ocr-split-all-clear-text">✅ ${isEn
                ? `All ${totalCount} extracted values look clear — show all fields or generate final report`
                : `جميع القراءات المستخرجة (${totalCount}) تبدو واضحة — يمكنك عرض الكل أو إصدار التقرير النهائي`}</span>
            <div class="ocr-split-all-clear-actions">
                <button type="button" class="ocr-split-tab" onclick="setOcrSplitFilterMode('all')">${isEn ? `Show All Fields (${totalCount})` : `كل الحقول (${totalCount})`}</button>
                <button type="button" class="btn btn-warning" style="width:auto;padding:8px 14px;font-size:0.86rem;margin:0;" onclick="generateReport()">
                    ${isEn ? '📄 Generate Final Report' : '📄 إصدار التقرير النهائي'}
                </button>
            </div>
        </div>`
        : '';

    const hiddenNoteHtml = hiddenClearCount > 0
        ? `<div class="ocr-split-filter-note">
            <span>${isEn
                ? `Showing ${visibleRows.length} flagged field(s) only (${hiddenClearCount} clear field(s) hidden).`
                : `عرض ${visibleRows.length} حقلاً تحتاج مراجعة فقط (تم إخفاء ${hiddenClearCount} حقلاً سليماً لتوفير المساحة).`}</span>
            <button type="button" class="ocr-split-tab" onclick="setOcrSplitFilterMode('all')">${isEn ? `Show All Fields (${totalCount})` : `كل الحقول (${totalCount})`}</button>
        </div>`
        : '';

    const globalFooterHtml = (mod === 'global' && totalCount > 0 && !isAllClearCompact)
        ? `<div class="ocr-split-footer-cta">
            <span class="ocr-split-footer-hint">${isEn
                ? `✅ ${totalCount} field(s) extracted across panels — review flagged items above or generate your final report.`
                : `✅ تم استخراج ${totalCount} حقلاً عبر الأقسام — راجع القيم أعلاه ثم أصدر التقرير النهائي مباشرة.`}</span>
            <button type="button" class="btn btn-warning" style="width:auto;padding:9px 16px;font-size:0.9rem;margin:0;" onclick="generateReport()">
                ${isEn ? '📄 Generate Final Report' : '📄 إصدار التقرير النهائي'}
            </button>
        </div>`
        : '';

    const textPaneHtml = showText
        ? `<div class="ocr-split-pane">
            <div class="ocr-split-pane-title">
                <span>📄 ${textMode === 'raw' ? (isEn ? 'Raw Extracted Text' : 'النص الأصلي المستخرج') : (isEn ? 'Normalized OCR Text' : 'النص المستخرج بعد التطبيع')}</span>
                <span style="display:inline-flex;gap:4px;">
                    <button type="button" class="ocr-split-tab${textMode === 'normalized' ? ' active' : ''}" onclick="setOcrSplitTextMode('normalized')">${isEn ? 'Normalized' : 'النص المُطبَّع'}</button>
                    <button type="button" class="ocr-split-tab${textMode === 'raw' ? ' active' : ''}" onclick="setOcrSplitTextMode('raw')">${isEn ? 'Raw OCR' : 'النص الأصلي'}</button>
                </span>
            </div>
            <pre class="ocr-split-pre" dir="ltr" style="unicode-bidi:isolate;">${_escHtml(displayText || (isEn ? '(No text extracted)' : '(لم يُستخرج نص)'))}</pre>
            ${excludedHtml}
        </div>`
        : '';

    const fieldsPaneTitle = (filterMode === 'needsReview' && reviewCount > 0)
        ? (isEn ? `Flagged Fields Needing Review (${reviewCount} of ${totalCount})` : `الحقول التي تحتاج مراجعة (${reviewCount} من ${totalCount})`)
        : (isEn ? `Populated & Flagged Fields (${totalCount})` : `الحقول المستخرجة والمُعلَّمة (${totalCount})`);

    const fieldsSectionHtml = isAllClearCompact
        ? `${allClearBarHtml}${!showText ? excludedHtml : ''}`
        : `<div class="ocr-split-pane">
            <div class="ocr-split-pane-title">
                <span>🧪 ${_escHtml(fieldsPaneTitle)}</span>
                ${reviewCount > 0 ? `<button type="button" class="ocr-apply-btn" data-ocr-module="${_escHtml(mod)}" onclick="confirmAllOcrReviewFields(this.dataset.ocrModule)">${isEn ? '✓ Confirm All Flagged' : '✓ تأكيد كل القيم المعلّمة'}</button>` : ''}
            </div>
            <div class="ocr-split-fields">${rowsHtml || emptyFieldsMsg}</div>
            ${hiddenNoteHtml}
            ${!showText ? excludedHtml : ''}
        </div>`;

    const detectedPatientBarHtml = scanData.detectedPatientName
        ? buildDetectedPatientNamePillHtml(scanData.detectedPatientName, Boolean(scanData.patientNameApplied), Boolean(scanData.patientNameSkippedManual), isEn)
        : '';

    const drawerBodyHtml = isExpanded
        ? `<div class="ocr-split-drawer-body">
            <div class="ocr-split-grid${showText ? '' : ' text-collapsed'}">
                ${textPaneHtml}
                ${fieldsSectionHtml}
            </div>${globalFooterHtml}
        </div>`
        : '';

    return `<div class="ocr-split-header${isExpanded ? '' : ' is-collapsed'}">
        <h4 class="ocr-split-title">🔎 ${isEn ? 'OCR Split Review' : 'مراجعة القراءة الضوئية (OCR)'} <span class="ocr-split-mod-sub">— ${_escHtml(modTitle)}</span> ${confPill}</h4>
        <div class="ocr-split-controls">
            ${filterControlsHtml}
            ${textToggleBtnHtml}
            ${headerReportCtaHtml}
            <button type="button" class="ocr-split-close" onclick="closeOcrSplitReview()" aria-label="${isEn ? 'Close OCR Review' : 'إغلاق المراجعة'}">✕</button>
        </div>
    </div>${detectedPatientBarHtml}${drawerBodyHtml}`;
}

function renderOcrSplitReview(module) {
    const panel = document.getElementById('ocrSplitReview');
    if (!panel) return;
    const targetMod = module || ocrSplitReviewState.activeModule;
    const scanData = targetMod ? ocrSplitReviewState.byModule[targetMod] : null;
    if (!scanData) {
        panel.classList.remove('show', 'is-collapsed');
        panel.innerHTML = '';
        return;
    }
    ocrSplitReviewState.activeModule = targetMod;
    scanData.textMode = ocrSplitReviewState.textMode;
    scanData.filterMode = ocrSplitReviewState.filterMode;
    scanData.showText = ocrSplitReviewState.showText;
    scanData.expanded = Boolean(ocrSplitReviewState.expanded);
    const isEn = currentLang === 'en';
    panel.setAttribute('aria-label', isEn ? 'OCR Split Review' : 'مراجعة القراءة الضوئية');
    panel.innerHTML = buildOcrSplitReviewHtml(scanData, isEn);
    panel.classList.toggle('is-collapsed', !scanData.expanded);
    panel.classList.add('show');
}

function toggleOcrSplitDrawer(mode) {
    const m = (mode === 'all' || mode === 'text') ? mode : 'needsReview';
    const activeMod = ocrSplitReviewState.activeModule;
    const isCurrentlyExpanded = Boolean(ocrSplitReviewState.expanded);
    const panel = (typeof document !== 'undefined') ? document.getElementById('ocrSplitReview') : null;
    const currentShowText = typeof ocrSplitReviewState.showText === 'boolean'
        ? ocrSplitReviewState.showText
        : Boolean(isCurrentlyExpanded && panel && panel.querySelector('.ocr-split-pre'));

    if (m === 'text') {
        if (isCurrentlyExpanded && currentShowText) {
            ocrSplitReviewState.expanded = false;
            ocrSplitReviewState.showText = false;
        } else {
            ocrSplitReviewState.expanded = true;
            ocrSplitReviewState.showText = true;
        }
    } else {
        if (isCurrentlyExpanded && ocrSplitReviewState.filterMode === m && !currentShowText) {
            ocrSplitReviewState.expanded = false;
        } else {
            ocrSplitReviewState.expanded = true;
            ocrSplitReviewState.filterMode = m;
            ocrSplitReviewState.showText = false;
        }
    }
    if (activeMod) renderOcrSplitReview(activeMod);
}

function openOcrSplitReview(module, mode) {
    const targetMod = module || ocrSplitReviewState.activeModule;
    if (!targetMod || !ocrSplitReviewState.byModule[targetMod]) return;
    ocrSplitReviewState.expanded = true;
    if (mode === 'all' || mode === 'needsReview') {
        ocrSplitReviewState.filterMode = mode;
        ocrSplitReviewState.showText = false;
    } else if (mode === 'text') {
        ocrSplitReviewState.showText = true;
    } else {
        ocrSplitReviewState.showText = false;
    }
    renderOcrSplitReview(targetMod);
    const panel = (typeof document !== 'undefined') ? document.getElementById('ocrSplitReview') : null;
    if (panel && typeof panel.scrollIntoView === 'function') {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function setOcrSplitFilterMode(mode) {
    ocrSplitReviewState.filterMode = (mode === 'all') ? 'all' : 'needsReview';
    ocrSplitReviewState.expanded = true;
    if (ocrSplitReviewState.activeModule) renderOcrSplitReview(ocrSplitReviewState.activeModule);
}

function toggleOcrSplitText(forceState) {
    if (typeof forceState === 'boolean') {
        ocrSplitReviewState.showText = forceState;
        if (forceState) ocrSplitReviewState.expanded = true;
    } else {
        const activeMod = ocrSplitReviewState.activeModule;
        const scanData = activeMod ? ocrSplitReviewState.byModule[activeMod] : null;
        let currentlyVisible = Boolean(ocrSplitReviewState.expanded && ocrSplitReviewState.showText);
        if (ocrSplitReviewState.showText === null && scanData) {
            const panel = document.getElementById('ocrSplitReview');
            currentlyVisible = Boolean(panel && panel.querySelector('.ocr-split-pre'));
        }
        ocrSplitReviewState.showText = !currentlyVisible;
        if (ocrSplitReviewState.showText) ocrSplitReviewState.expanded = true;
    }
    if (ocrSplitReviewState.activeModule) renderOcrSplitReview(ocrSplitReviewState.activeModule);
}

function setOcrSplitTextMode(mode) {
    ocrSplitReviewState.textMode = (mode === 'raw') ? 'raw' : 'normalized';
    ocrSplitReviewState.showText = true;
    ocrSplitReviewState.expanded = true;
    if (ocrSplitReviewState.activeModule) renderOcrSplitReview(ocrSplitReviewState.activeModule);
}

function updateFieldFromOcrSplitReview(fieldId, rawVal) {
    const el = document.getElementById(fieldId);
    if (!el) return;
    const trimmed = String(rawVal == null ? '' : rawVal).trim();
    el.value = trimmed;
    el.style.border = '';
    if (trimmed !== '') {
        el.dataset.userEdited = 'true';
    } else {
        delete el.dataset.userEdited;
    }
    if (ocrFieldMeta[fieldId]) delete ocrFieldMeta[fieldId];
    if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);

    const mod = OCR_FIELD_TO_MODULE[fieldId];
    if (mod) {
        if (ocrModuleSummary[mod] && ocrModuleSummary[mod].skippedManual) {
            ocrModuleSummary[mod].skippedManual = ocrModuleSummary[mod].skippedManual.filter(s => s.fieldId !== fieldId);
        }
        if (ocrSplitReviewState.byModule[mod]) {
            const sd = ocrSplitReviewState.byModule[mod];
            sd.rejectedFields = (sd.rejectedFields || []).filter(r => r.fieldId !== fieldId);
            sd.skippedManual = (sd.skippedManual || []).filter(s => s.fieldId !== fieldId);
        }
        if (ocrSplitReviewState.byModule.global) {
            const gsd = ocrSplitReviewState.byModule.global;
            gsd.rejectedFields = (gsd.rejectedFields || []).filter(r => r.fieldId !== fieldId);
            gsd.skippedManual = (gsd.skippedManual || []).filter(s => s.fieldId !== fieldId);
        }
        renderOcrVerifyBanner(mod);
        // Refresh row status badge without stealing input focus
        const row = document.querySelector(`#ocrSplitReview [data-ocr-review-field="${fieldId}"]`);
        if (row) {
            const isEn = currentLang === 'en';
            row.className = 'ocr-split-row' + (trimmed !== '' ? ' manual-ok' : '');
            const badge = row.querySelector('.ocr-review-badge');
            if (badge) {
                badge.className = 'ocr-review-badge ' + (trimmed !== '' ? 'manual' : 'ok');
                badge.textContent = trimmed !== ''
                    ? (isEn ? '✏️ Manual Edit Protected' : '✏️ تعديل يدوي محفوظ')
                    : (isEn ? '— Cleared' : '— تم المسح');
            }
            const reasonsEl = row.querySelector('.ocr-split-reasons');
            if (reasonsEl) reasonsEl.remove();
        }
    }
}

function clearFieldFromOcrSplitReview(fieldId) {
    updateFieldFromOcrSplitReview(fieldId, '');
    const activeMod = ocrSplitReviewState.activeModule;
    const mod = OCR_FIELD_TO_MODULE[fieldId] || activeMod;
    if (activeMod === 'global') {
        renderOcrSplitReview('global');
    } else if (mod && activeMod === mod) {
        renderOcrSplitReview(mod);
    }
}

function closeOcrSplitReview() {
    ocrSplitReviewState.activeModule = null;
    ocrSplitReviewState.expanded = false;
    const panel = document.getElementById('ocrSplitReview');
    if (panel) {
        panel.classList.remove('show', 'is-collapsed');
        panel.innerHTML = '';
    }
}

function clearOcrSplitReview() {
    ocrSplitReviewState.activeModule = null;
    ocrSplitReviewState.textMode = 'normalized';
    ocrSplitReviewState.filterMode = 'needsReview';
    ocrSplitReviewState.showText = null;
    ocrSplitReviewState.expanded = false;
    Object.keys(ocrSplitReviewState.byModule).forEach(k => delete ocrSplitReviewState.byModule[k]);
    const panel = document.getElementById('ocrSplitReview');
    if (panel) {
        panel.classList.remove('show', 'is-collapsed');
        panel.innerHTML = '';
    }
}

// ===== GLOBAL MULTI-PAGE PDF & IMAGE FULL-REPORT UPLOAD ENGINE =====
var ALL_LAB_OCR_MODULES = ['lipid', 'diabetes', 'anemia', 'uric', 'thyroid', 'vitamin', 'chemistry'];
var PDF_MODULE_NAV_MAP = {
    lipid: 'lipids',
    diabetes: 'diabetes',
    anemia: 'anemia',
    uric: 'uric',
    thyroid: 'thyroid',
    vitamin: 'vitamin',
    chemistry: 'chemistry'
};
var MAX_PDF_PAGES = 20; // Hard cap on unique PDF pages processed for mobile performance
var MAX_PDF_SCAN_PAGES = 100; // Safety scan ceiling for pathological PDFs with excessive duplicate pages
var PDF_TEXT_MIN_ALPHANUM = 30; // Minimum alphanumeric chars for selectable-text page (below => image/scanned OCR fallback)
var MAX_LAB_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB safe cap before arrayBuffer() / OCR
var LAB_IMAGE_EXT_RE = /\.(?:png|jpe?g|webp|bmp|gif|tiff?|heic|heif)$/i;
var _pdfJsReady = false;
var globalLabUploadState = null;

function _isPdfFile(file) {
    if (!file) return false;
    const type = String(file.type || '').toLowerCase();
    const name = String(file.name || '').toLowerCase();
    return type === 'application/pdf' || name.endsWith('.pdf');
}

function _isImageFile(file) {
    if (!file) return false;
    const type = String(file.type || '').toLowerCase();
    const name = String(file.name || '').toLowerCase();
    return type.startsWith('image/') || LAB_IMAGE_EXT_RE.test(name);
}

// Validate uploaded PDF/image type and file size before reading arrayBuffer() or launching OCR
function validateLabUploadFile(file, isEn) {
    const en = typeof isEn === 'boolean' ? isEn : (typeof currentLang !== 'undefined' && currentLang === 'en');
    if (!file) {
        return {
            ok: false,
            reason: 'missing',
            message: en ? '⚠️ No file selected.' : '⚠️ لم يتم اختيار ملف.'
        };
    }
    const isPdf = _isPdfFile(file);
    const isImg = _isImageFile(file);
    if (!isPdf && !isImg) {
        return {
            ok: false,
            reason: 'unsupported_type',
            message: en
                ? '⚠️ Unsupported file type. Please upload a PDF lab report or an image (PNG, JPG, WebP).'
                : '⚠️ نوع الملف غير مدعوم. يرجى رفع تقرير تحاليل بصيغة PDF أو صورة (PNG / JPG / WebP).'
        };
    }
    const size = typeof file.size === 'number' ? file.size : 0;
    if (size === 0 && typeof file.size === 'number') {
        return {
            ok: false,
            reason: 'empty',
            message: en
                ? '⚠️ The selected file is empty (0 bytes). Please choose a valid PDF or image.'
                : '⚠️ الملف المختار فارغ (0 بايت). يرجى اختيار ملف PDF أو صورة صالحة.'
        };
    }
    if (size > MAX_LAB_UPLOAD_BYTES) {
        const maxMb = Math.round(MAX_LAB_UPLOAD_BYTES / (1024 * 1024));
        const actualMb = (size / (1024 * 1024)).toFixed(1);
        return {
            ok: false,
            reason: 'too_large',
            maxMb,
            actualMb: Number(actualMb),
            message: en
                ? `⚠️ File is too large (${actualMb} MB). Maximum allowed size is ${maxMb} MB — upload a smaller PDF/image or enter values manually.`
                : `⚠️ حجم الملف كبير جداً (${actualMb} MB). الحد الأقصى المسموح به هو ${maxMb} MB — يرجى رفع ملف أصغر أو إدخال القيم يدوياً.`
        };
    }
    return { ok: true, reason: 'ok', isPdf, isImg };
}

// Safe lab-header patient name extractor (Arabic & English) — never persists PII in localStorage
var PATIENT_NAME_DENY_RE = /\b(?:cholesterol|triglycerides?|glucose|hemoglobin|haemoglobin|hematocrit|ferritin|creatinine|sodium|potassium|magnesium|vitamin|thyroid|uric|bilirubin|albumin|platelets?|leukocytes?|erythrocytes?|lipid|profile|panel|report|laboratory|clinical|result|results|reference|normal|abnormal|serum|plasma|blood|urine|male|female|adult|child|patient|unknown|none|test|tests|analysis|sample|specimen|date|branch|doctor|physician|clinic|hospital|cbc|hba1c|tsh|alt|ast|bun|ldl|hdl|mcv|mch|mchc|rdw|wbc|rbc|plt|tibc|uibc|fbs|rbs|egfr|crcl)\b|(?:تحليل|تحاليل|تقرير|معمل|مختبر|النتيجة|النتائج|الطبيعي|طبيعي|ذكر|أنثى|مريض|غير\s*محدد|صورة\s*الدم|الدهون|السكري|الغدة|الكلى|الكبد)/i;

function _cleanExtractedPatientNameCandidate(rawCandidate) {
    if (!rawCandidate) return '';
    let s = String(rawCandidate)
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\u200E|\u200F|\u202A|\u202B|\u202C/g, '');

    // Cut off trailing metadata columns commonly printed on the same header row
    const stopRe = /(?:\s*\|\s*|\s{3,}|(?:\b(?:age|sex|gender|patient\s*(?:no|id|code|#)|pt\.?\s*(?:no|id)|file\s*(?:no|id|#)|visit\s*(?:no|id)|sample(?:\s*(?:id|no|type|date))?|specimen|date|dob|birth|ref\.?\s*by|referred\s*by|physician|doctor|branch|lab\s*(?:no|id)|mrn|barcode|phone|mobile|tel|nationality|id\s*no)\b\s*[:#/-]?)|(?:(?:العمر|السن|الجنس|النوع|رقم\s*(?:الملف|المريض|العينة|الزيارة|الهاتف|الجوال|الهوية)|التاريخ|تاريخ\s*(?:الميلاد|التحليل|السحب)|الطبيب\s*المعالج|الطبيب|محول\s*من|الفرع|العينة)\s*[:#/-]?))/i;
    const stopMatch = stopRe.exec(s);
    if (stopMatch) {
        s = s.slice(0, stopMatch.index);
    }

    // Strip leading honorific prefixes (Mr/, Mrs., Ms/, أ/, السيد/, الأستاذ/)
    s = s.replace(/^\s*(?:(?:mr|mrs|ms|miss|eng|prof)\.?\s*[/.\s]+|(?:السيد|السيدة|الأستاذ|الأستاذة|الآنسة|أ)\s*[/.\s]+)+/i, '');
    // Trim leading/trailing punctuation and normalize whitespace
    s = s.replace(/^[\s:;/\-–—.,()]+|[\s:;/\-–—.,()]+$/g, '').replace(/\s+/g, ' ').trim();

    // Validate length (2–60 chars) & safe character set (Latin/Arabic letters, spaces, hyphens, dots, apostrophes — no digits/IDs)
    if (s.length < 2 || s.length > 60) return '';
    if (/[0-9\u0660-\u0669\u06F0-\u06F9]/.test(s)) return '';
    if (!/^[A-Za-z\u0621-\u064A\u0671\s.'-]+$/.test(s)) return '';
    const letterCount = (s.match(/[A-Za-z\u0621-\u064A\u0671]/g) || []).length;
    if (letterCount < 2) return '';
    if (PATIENT_NAME_DENY_RE.test(s)) return '';

    return s;
}

function extractPatientNameFromLabText(rawText) {
    if (!rawText || typeof rawText !== 'string') return '';
    const lines = rawText
        .split(/\r?\n/)
        .map(l => l.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, 28); // Inspect header region only

    const nonPatientLineStartRe = /^\s*(?:(?:test|doctor|physician|lab(?:oratory)?|branch|company)\s*name|ref\.?\s*by|referred\s*by|physician|doctor|اسم\s*(?:الطبيب|التحليل|المعمل|المختبر|الفرع|الشركة)|الطبيب\s*المعالج|محول\s*من)\b/i;

    // Pass 1: Explicit Patient Name / Name / اسم المريض / الاسم labels (handles same-row trailing Ref. By / Age / Sex)
    const labelRe = /(?:^|[\s|])(patient(?:'s)?\s*name|pt\.?\s*name|full\s*name|patient|name|اسم\s*المريض|إسم\s*المريض|اسم\s*العميل|الاسم|الإسم|المريض)\s*[:：\-/]\s*(.+)$/i;
    const badNamePrefixRe = /(?:test|doctor|physician|lab(?:oratory)?|branch|company)\s+$/i;
    for (const line of lines) {
        if (nonPatientLineStartRe.test(line)) continue;
        const m = labelRe.exec(line);
        if (m && m[2]) {
            const beforeLabel = line.slice(0, m.index + (m[0].length - m[1].length - m[2].length));
            if (m[1].toLowerCase() === 'name' && badNamePrefixRe.test(beforeLabel)) continue;
            const cleaned = _cleanExtractedPatientNameCandidate(m[2]);
            if (cleaned) return cleaned;
        }
    }

    // Pass 2: Standalone honorific header line (e.g., "Mr/ Ahmed Mohamed Hassan   Age: 34 Y", "Mrs. Sara Ali", "السيد/ محمد علي")
    const honorificRe = /^(?:mr|mrs|ms|miss|eng|السيد|السيدة|الأستاذ|الأستاذة|الآنسة|أ)\.?\s*[/.\s]\s*(.+)$/i;
    for (const line of lines) {
        if (nonPatientLineStartRe.test(line)) continue;
        const m = honorificRe.exec(line);
        if (m && m[1]) {
            const cleaned = _cleanExtractedPatientNameCandidate(m[1]);
            if (cleaned) return cleaned;
        }
    }

    return '';
}

function tryAutoPopulatePatientNameFromOcr(rawText) {
    const detected = extractPatientNameFromLabText(rawText);
    if (!detected) return { detected: '', applied: false, skippedManual: false };
    const dashEl = (typeof document !== 'undefined') ? document.getElementById('reportPatientName') : null;
    const modalEl = (typeof document !== 'undefined') ? document.getElementById('reportModalPatientName') : null;
    const currentVal = (typeof getReportPatientName === 'function') ? getReportPatientName() : '';
    const isManual = Boolean(
        currentVal !== '' && (
            (dashEl && dashEl.dataset && dashEl.dataset.userEdited === 'true') ||
            (modalEl && modalEl.dataset && modalEl.dataset.userEdited === 'true')
        )
    );

    if (isManual && currentVal.toLowerCase() !== detected.toLowerCase()) {
        return { detected, applied: false, skippedManual: true };
    }
    if (typeof syncReportPatientName === 'function') {
        syncReportPatientName(detected, 'ocr');
    }
    return { detected, applied: true, skippedManual: false };
}

function applyDetectedPatientName(name) {
    const clean = String(name || '').trim();
    if (!clean) return;
    if (typeof syncReportPatientName === 'function') {
        syncReportPatientName(clean, 'ocr');
    }
    if (globalLabUploadState && globalLabUploadState.detectedPatientName) {
        globalLabUploadState.patientNameApplied = true;
        globalLabUploadState.patientNameSkippedManual = false;
        renderGlobalLabUploadSummary();
    }
    Object.values(ocrSplitReviewState.byModule || {}).forEach(s => {
        if (s && s.detectedPatientName) {
            s.patientNameApplied = true;
            s.patientNameSkippedManual = false;
        }
    });
    if (ocrSplitReviewState.activeModule) {
        renderOcrSplitReview(ocrSplitReviewState.activeModule);
    }
}

function clearDetectedPatientName() {
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    if (typeof syncReportPatientName === 'function') {
        syncReportPatientName('', 'clear');
    }
    if (globalLabUploadState) {
        globalLabUploadState.detectedPatientName = '';
        globalLabUploadState.patientNameApplied = false;
        globalLabUploadState.patientNameSkippedManual = false;
        renderGlobalLabUploadSummary();
    }
    Object.values(ocrSplitReviewState.byModule || {}).forEach(s => {
        if (s) {
            s.detectedPatientName = '';
            s.patientNameApplied = false;
            s.patientNameSkippedManual = false;
        }
    });
    if (ocrSplitReviewState.activeModule) {
        renderOcrSplitReview(ocrSplitReviewState.activeModule);
    }
    if (typeof showStatusToast === 'function') {
        showStatusToast(isEn ? '🗑️ Patient name cleared' : '🗑️ تم مسح اسم المريض', 2200);
    }
}

function focusEditPatientName() {
    if (typeof switchModule === 'function') switchModule('dashboard');
    const dashEl = document.getElementById('reportPatientName');
    if (dashEl) {
        dashEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
            try { dashEl.focus(); dashEl.select(); } catch (e) {}
        }, 150);
    }
}

function buildDetectedPatientNamePillHtml(detectedName, applied, skippedManual, isEn) {
    if (!detectedName) return '';
    const label = applied
        ? (isEn ? '👤 Detected Patient:' : '👤 اسم المريض المستخرج:')
        : (skippedManual
            ? (isEn ? '🛡️ Manual Patient Name Kept (Scan found:' : '🛡️ تم حفظ الاسم اليدوي (المستخرج:')
            : (isEn ? '👤 Detected Patient:' : '👤 اسم المريض المستخرج:'));
    const suffix = skippedManual ? ')' : '';
    const applyBtn = skippedManual
        ? `<button type="button" class="ocr-split-tab" style="padding:2px 8px;font-size:0.74rem;" data-detected-name="${_escHtml(detectedName)}" onclick="applyDetectedPatientName(this.dataset.detectedName)">${isEn ? 'Apply' : 'تطبيق'}</button>`
        : '';
    const editBtn = `<button type="button" class="ocr-split-tab" style="padding:2px 8px;font-size:0.74rem;" onclick="focusEditPatientName()">${isEn ? '✏️ Edit' : '✏️ تعديل'}</button>`;
    const clearBtn = `<button type="button" class="ocr-split-tab" style="padding:2px 8px;font-size:0.74rem;color:#b91c1c;border-color:#fca5a5;" onclick="clearDetectedPatientName()">${isEn ? '✕ Clear' : '✕ مسح'}</button>`;
    return `<div class="ocr-detected-patient-bar" style="margin-top:6px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:0.8rem;padding:5px 10px;border-radius:8px;background:rgba(26,111,196,0.08);border:1px solid rgba(26,111,196,0.22);">
        <span>${_escHtml(label)} <strong>${_escHtml(detectedName)}</strong>${suffix}</span>
        <span style="display:inline-flex;gap:4px;align-items:center;">${applyBtn}${editBtn}${clearBtn}</span>
    </div>`;
}

function getAllLabOcrKeywords() {
    const combined = [];
    ALL_LAB_OCR_MODULES.forEach(mod => {
        const list = OCR_KEYWORDS[mod];
        if (Array.isArray(list)) {
            list.forEach(item => combined.push(item));
        }
    });
    return combined;
}

async function loadPdfJs() {
    if (_pdfJsReady && window.pdfjsLib && typeof window.pdfjsLib.getDocument === 'function') {
        return true;
    }
    const ok = await _loadLibraryWithFallback('pdfjs');
    if (ok && window.pdfjsLib && typeof window.pdfjsLib.getDocument === 'function') {
        const cfg = EXTERNAL_LIB_CONFIG.pdfjs;
        const loadedFrom = _externalLibLoadedFrom.pdfjs || '';
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        const hasSwController = Boolean(typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.controller);
        if (window.pdfjsLib.GlobalWorkerOptions) {
            if (loadedFrom.startsWith('./vendor/')) {
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = './vendor/pdf.worker.min.js';
            } else if (loadedFrom.startsWith('./')) {
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = './pdf.worker.min.js';
            } else if (cfg && cfg.workerCdn && (!isOffline || hasSwController)) {
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = cfg.workerCdn;
            } else {
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = '';
            }
        }
        _pdfJsReady = true;
        return true;
    }
    return false;
}

// Reconstruct visual table rows from PDF.js textContent items using Y-coordinate bucketing
function _reconstructPdfPageText(textContent) {
    const items = (textContent && Array.isArray(textContent.items)) ? textContent.items : [];
    if (items.length === 0) return '';

    const rows = [];
    const Y_TOLERANCE = 3.5;

    items.forEach(item => {
        if (!item || typeof item.str !== 'string') return;
        const str = item.str;
        const hasGeom = Array.isArray(item.transform) && item.transform.length >= 6;
        const x = hasGeom ? Number(item.transform[4]) || 0 : 0;
        const y = hasGeom ? Number(item.transform[5]) || 0 : 0;

        if (str.trim() === '') {
            if (item.hasEOL && rows.length > 0) rows[rows.length - 1].closed = true;
            return;
        }

        let targetRow = null;
        for (let i = rows.length - 1; i >= 0; i--) {
            if (!rows[i].closed && Math.abs(rows[i].y - y) <= Y_TOLERANCE) {
                targetRow = rows[i];
                break;
            }
        }
        if (!targetRow) {
            targetRow = { y, closed: false, tokens: [] };
            rows.push(targetRow);
        }
        targetRow.tokens.push({ x, str });
        if (item.hasEOL) targetRow.closed = true;
    });

    // Sort rows top-to-bottom (higher PDF Y first), tokens left-to-right within each row
    rows.sort((a, b) => b.y - a.y);
    return rows.map(row => {
        row.tokens.sort((a, b) => a.x - b.x);
        return row.tokens.map(t => t.str).join(' ').replace(/\s{2,}/g, ' ').trim();
    }).filter(Boolean).join('\n');
}

// Normalize selectable PDF page text (stripping variable page counters & print timestamps) for deduplication
function normalizePdfPageTextForDedup(rawPageText) {
    if (!rawPageText) return '';
    return normalizeOcrDigits(String(rawPageText))
        .toLowerCase()
        .replace(/\b(?:page|pg\.?)\s*[:#-]?\s*\d+(?:\s*(?:of|\/)\s*\d+)?\b/gi, ' ')
        .replace(/صفحة\s*[:#-]?\s*\d+(?:\s*(?:من|\/)\s*\d+)?/g, ' ')
        .replace(/(?:^|\n)\s*\d{1,3}\s*(?:\/|of)\s*\d{1,3}\s*(?=\n|$)/gi, '\n')
        .replace(/\bprinted(?:\s+(?:on|at|date|time))?\s*[:\-]?[^\n]*/gi, ' ')
        .replace(/تاريخ\s+الطباعة\s*[:\-]?[^\n]*/g, ' ')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

// Lightweight deterministic dual 32-bit signature for deduplicating repeated non-empty PDF section pages
function computePdfPageTextSignature(rawPageText) {
    const normalized = normalizePdfPageTextForDedup(rawPageText);
    if (!normalized) return '';
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < normalized.length; i++) {
        const code = normalized.charCodeAt(i);
        h1 ^= code;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= code + i;
        h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `${normalized.length}:${(h1 >>> 0).toString(36)}:${(h2 >>> 0).toString(36)}`;
}

// Deduplicates repeated selectable-text pages BEFORE applying maxUniquePages; never deduplicates empty/scanned pages
function createPdfPageDeduplicator(maxUniquePages) {
    const limit = (typeof maxUniquePages === 'number' && maxUniquePages > 0) ? Math.floor(maxUniquePages) : MAX_PDF_PAGES;
    const seenSignatures = new Set();
    let uniquePagesProcessed = 0;
    let duplicatePagesSkipped = 0;
    let truncatedPages = false;

    return {
        evaluatePage(extractedText) {
            const text = typeof extractedText === 'string' ? extractedText : '';
            const alphaNumLen = text.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '').length;
            if (alphaNumLen >= PDF_TEXT_MIN_ALPHANUM) {
                const signature = computePdfPageTextSignature(text);
                if (signature && seenSignatures.has(signature)) {
                    duplicatePagesSkipped++;
                    return { action: 'skip_duplicate', isTextPage: true, signature };
                }
                if (uniquePagesProcessed >= limit) {
                    truncatedPages = true;
                    return { action: 'stop_truncated', isTextPage: true, signature };
                }
                if (signature) seenSignatures.add(signature);
                uniquePagesProcessed++;
                return { action: 'process_text', isTextPage: true, signature };
            }
            // Empty / image-only scanned page: never deduplicate against other blank pages before OCR fallback
            if (uniquePagesProcessed >= limit) {
                truncatedPages = true;
                return { action: 'stop_truncated', isTextPage: false, signature: '' };
            }
            uniquePagesProcessed++;
            return { action: 'process_ocr', isTextPage: false, signature: '' };
        },
        getStats() {
            return {
                maxUniquePages: limit,
                uniquePagesProcessed,
                duplicatePagesSkipped,
                truncatedPages
            };
        }
    };
}

async function extractLabTextFromPdf(file, onProgress) {
    const notify = typeof onProgress === 'function' ? onProgress : () => {};
    notify({ stage: 'loading_pdfjs' });

    const pdfOk = await loadPdfJs();
    if (!pdfOk) {
        const err = new Error('PDFJS_UNAVAILABLE');
        err.code = 'PDFJS_UNAVAILABLE';
        throw err;
    }

    const arrayBuffer = await file.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error('EMPTY_PDF_FILE');
    }
    const isFileProtocol = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
    const hasWorkerSrc = Boolean(window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions && window.pdfjsLib.GlobalWorkerOptions.workerSrc);

    let pdfDoc = null;
    try {
        const task = window.pdfjsLib.getDocument({
            data: new Uint8Array(arrayBuffer),
            disableWorker: isFileProtocol || !hasWorkerSrc,
            isEvalSupported: false
        });
        pdfDoc = await task.promise;
    } catch (workerErr) {
        // Fallback without worker if worker script is blocked offline or by CORS/file://
        const fallbackTask = window.pdfjsLib.getDocument({
            data: new Uint8Array(arrayBuffer),
            disableWorker: true,
            isEvalSupported: false
        });
        pdfDoc = await fallbackTask.promise;
    }

    const totalPages = pdfDoc.numPages || 0;
    const scanLimit = Math.min(totalPages, MAX_PDF_SCAN_PAGES);
    const truncatedByScanLimit = totalPages > MAX_PDF_SCAN_PAGES;
    const dedup = createPdfPageDeduplicator(MAX_PDF_PAGES);
    const pageTexts = [];
    const allOcrLines = [];
    const pageConfidences = [];
    let textPagesCount = 0;
    let ocrPagesCount = 0;
    let ocrUnavailablePages = 0;

    try {
        for (let pageNum = 1; pageNum <= scanLimit; pageNum++) {
            notify({ stage: 'pdf_page', page: pageNum, total: totalPages, totalInDoc: totalPages });
            const page = await pdfDoc.getPage(pageNum);
            let extractedText = '';
            try {
                const tc = await page.getTextContent();
                extractedText = _reconstructPdfPageText(tc);
            } catch (tcErr) {
                extractedText = '';
            }

            const decision = dedup.evaluatePage(extractedText);
            if (decision.action === 'skip_duplicate') {
                if (typeof page.cleanup === 'function') {
                    try { page.cleanup(); } catch (e) {}
                }
                continue;
            }
            if (decision.action === 'stop_truncated') {
                if (typeof page.cleanup === 'function') {
                    try { page.cleanup(); } catch (e) {}
                }
                break;
            }

            if (decision.action === 'process_text') {
                textPagesCount++;
                pageTexts.push(extractedText);
            } else {
                // Scanned / image-only PDF page -> render to canvas (~1.8x) and run Tesseract OCR
                notify({ stage: 'pdf_ocr', page: pageNum, total: totalPages, totalInDoc: totalPages });
                const tessOk = await loadTesseract();
                if (!tessOk) {
                    ocrUnavailablePages++;
                    if (extractedText.trim()) pageTexts.push(extractedText);
                } else {
                    const baseVp = page.getViewport({ scale: 1.0 });
                    const maxDim = Math.max(baseVp.width || 1, baseVp.height || 1);
                    const safeScale = Math.min(1.8, 2400 / maxDim);
                    const vp = page.getViewport({ scale: Math.max(1.0, safeScale) });
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(vp.width));
                    canvas.height = Math.max(1, Math.round(vp.height));
                    const ctx = canvas.getContext('2d');
                    try {
                        await page.render({ canvasContext: ctx, viewport: vp }).promise;
                        const ocrRes = await Tesseract.recognize(canvas, 'eng', { logger: () => {} });
                        const pText = (ocrRes && ocrRes.data && ocrRes.data.text) ? ocrRes.data.text : '';
                        if (pText.trim()) {
                            ocrPagesCount++;
                            pageTexts.push(pText);
                        } else if (extractedText.trim()) {
                            pageTexts.push(extractedText);
                        }
                        if (ocrRes && ocrRes.data && Array.isArray(ocrRes.data.lines)) {
                            ocrRes.data.lines.forEach(l => allOcrLines.push(l));
                        }
                        if (ocrRes && ocrRes.data && typeof ocrRes.data.confidence === 'number') {
                            pageConfidences.push(ocrRes.data.confidence);
                        }
                    } finally {
                        // Release mobile canvas backing memory promptly
                        canvas.width = 0;
                        canvas.height = 0;
                    }
                }
            }
            if (typeof page.cleanup === 'function') {
                try { page.cleanup(); } catch (e) {}
            }
        }
    } finally {
        if (pdfDoc && typeof pdfDoc.destroy === 'function') {
            try { pdfDoc.destroy(); } catch (e) {}
        }
    }

    const avgConfidence = pageConfidences.length > 0
        ? Math.round(pageConfidences.reduce((a, b) => a + b, 0) / pageConfidences.length)
        : null;

    const stats = dedup.getStats();
    return {
        rawText: pageTexts.join('\n'),
        ocrLines: allOcrLines,
        confidence: avgConfidence,
        pagesProcessed: stats.uniquePagesProcessed,
        uniquePagesProcessed: stats.uniquePagesProcessed,
        duplicatePagesSkipped: stats.duplicatePagesSkipped,
        totalPages,
        truncatedPages: stats.truncatedPages || truncatedByScanLimit,
        textPagesCount,
        ocrPagesCount,
        ocrUnavailablePages
    };
}

// Offscreen canvas preprocessing for uploaded lab photos: smart upscaling (<1600px -> ~1800-2200px, max 2600px)
// + Rec.709 luminance grayscale + mild 1.25x contrast boost; falls back safely to original input on any error
async function preprocessImageForOcr(fileOrDataUrl) {
    if (!fileOrDataUrl || typeof document === 'undefined' || typeof Image === 'undefined') {
        return fileOrDataUrl;
    }
    let objectUrl = null;
    try {
        let srcUrl = '';
        if (typeof fileOrDataUrl === 'string') {
            srcUrl = fileOrDataUrl;
        } else if (typeof Blob !== 'undefined' && fileOrDataUrl instanceof Blob) {
            if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
                objectUrl = URL.createObjectURL(fileOrDataUrl);
                srcUrl = objectUrl;
            } else if (typeof FileReader !== 'undefined') {
                srcUrl = await new Promise((resolve, reject) => {
                    const r = new FileReader();
                    r.onload = () => resolve(String(r.result || ''));
                    r.onerror = () => reject(new Error('READ_FAILED'));
                    r.readAsDataURL(fileOrDataUrl);
                });
            } else {
                return fileOrDataUrl;
            }
        } else {
            return fileOrDataUrl;
        }

        if (!srcUrl) return fileOrDataUrl;

        const img = await new Promise((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
            el.src = srcUrl;
        });

        const srcW = img.naturalWidth || img.width || 0;
        const srcH = img.naturalHeight || img.height || 0;
        if (srcW < 1 || srcH < 1) return fileOrDataUrl;

        const MAX_DIM = 2600;
        let scale = 1;
        if (srcW < 1600) {
            const targetW = Math.min(2200, Math.max(1800, Math.round(srcW * 2)));
            scale = targetW / srcW;
        }
        const maxScaled = Math.max(srcW * scale, srcH * scale);
        if (maxScaled > MAX_DIM) {
            scale *= (MAX_DIM / maxScaled);
        }

        const outW = Math.max(1, Math.round(srcW * scale));
        const outH = Math.max(1, Math.round(srcH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d', { willReadFrequently: true }) || canvas.getContext('2d');
        if (!ctx) return fileOrDataUrl;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outW, outH);
        ctx.imageSmoothingEnabled = true;
        if ('imageSmoothingQuality' in ctx) {
            ctx.imageSmoothingQuality = 'high';
        }
        ctx.drawImage(img, 0, 0, outW, outH);

        // Luminance grayscale + mild contrast boost (1.25x) for sharper dark text on bright paper
        const imageData = ctx.getImageData(0, 0, outW, outH);
        const d = imageData.data;
        const contrast = 1.25;
        for (let i = 0; i < d.length; i += 4) {
            const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
            let v = (lum - 128) * contrast + 128;
            if (v < 0) v = 0;
            else if (v > 255) v = 255;
            else v = Math.round(v);
            d[i] = v;
            d[i + 1] = v;
            d[i + 2] = v;
            d[i + 3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);
        return canvas;
    } catch (err) {
        console.warn('OCR canvas preprocessing fallback:', err);
        return fileOrDataUrl;
    } finally {
        if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
            try { URL.revokeObjectURL(objectUrl); } catch (e) {}
        }
    }
}

async function extractLabTextFromImage(file, onProgress) {
    const notify = typeof onProgress === 'function' ? onProgress : () => {};
    notify({ stage: 'loading_ocr' });
    const loaded = await loadTesseract();
    if (!loaded) {
        const err = new Error('TESSERACT_UNAVAILABLE');
        err.code = 'TESSERACT_UNAVAILABLE';
        throw err;
    }
    notify({ stage: 'reading_image' });
    const ocrSource = await preprocessImageForOcr(file);
    const result = await Tesseract.recognize(ocrSource, 'eng', { logger: () => {} });
    const rawText = (result && result.data && result.data.text) ? result.data.text : '';
    const confidence = (result && result.data && typeof result.data.confidence === 'number')
        ? Math.round(result.data.confidence)
        : null;
    const ocrLines = (result && result.data && Array.isArray(result.data.lines))
        ? result.data.lines
        : [];
    return {
        rawText,
        ocrLines,
        confidence,
        pagesProcessed: 1,
        uniquePagesProcessed: 1,
        duplicatePagesSkipped: 0,
        totalPages: 1,
        truncatedPages: false,
        textPagesCount: 0,
        ocrPagesCount: 1,
        ocrUnavailablePages: 0
    };
}

function renderGlobalLabUploadSummary() {
    const box = document.getElementById('globalLabUploadSummary');
    if (!box) return;
    if (!globalLabUploadState) {
        box.className = 'global-lab-summary';
        box.innerHTML = '';
        return;
    }
    const s = globalLabUploadState;
    const isEn = currentLang === 'en';
    const totalApplied = (s.appliedFields || []).length;
    const totalSupported = Object.keys(OCR_RANGES).length;
    const unmappedCount = Array.isArray(s.unmappedScanLines) ? s.unmappedScanLines.length : 0;
    const totalRejected = (s.rejectedFields || []).length;
    const totalSkipped = (s.skippedManual || []).length;
    const touchedMods = Object.keys(s.byModuleCounts || {}).filter(m => s.byModuleCounts[m] > 0);
    const pendingReview = (typeof getUnreviewedOcrFields === 'function') ? getUnreviewedOcrFields('global') : [];
    const pendingCount = pendingReview.length;
    const hasWarn = totalApplied === 0 || pendingCount > 0 || totalRejected > 0 || s.ocrUnavailablePages > 0;
    const nameSuffix = s.detectedPatientName ? ` — ${s.detectedPatientName}` : '';

    let headline = '';
    if (totalApplied > 0) {
        headline = isEn
            ? `✓ Extracted ${totalApplied} lab(s)${nameSuffix}`
            : `✓ تم استخراج ${totalApplied} تحليلاً${nameSuffix}`;
    } else {
        headline = isEn
            ? `⚠️ No lab values extracted${nameSuffix}`
            : `⚠️ لم يتم استخراج قيم تلقائياً${nameSuffix}`;
    }

    const reviewBtnLabel = pendingCount > 0
        ? (isEn ? `Review (${pendingCount})` : `مراجعة (${pendingCount})`)
        : (isEn ? 'Review' : 'مراجعة');
    const reviewClick = pendingCount > 0
        ? `openOcrQuickConfirmSheet('global')`
        : `openOcrSplitReview('global', 'all')`;

    const successBarHtml = `<div class="global-lab-success-bar${hasWarn ? ' warn' : ''}">
        <span class="global-lab-success-text">${formatBidiSafeHtml(headline, isEn)}</span>
        <div class="global-lab-success-actions">
            <button type="button" class="ocr-bar-btn ocr-bar-btn-secondary" onclick="${reviewClick}">${_escHtml(reviewBtnLabel)}</button>
            ${totalApplied > 0 ? `<button type="button" class="ocr-bar-btn ocr-bar-btn-primary" onclick="generateReport()">${_escHtml(isEn ? 'Generate Report' : 'إصدار التقرير')}</button>` : ''}
        </div>
    </div>`;

    const coverageCounterHtml = `<div id="globalLabCoverageCounter" style="margin-bottom:5px;font-size:0.77rem;font-weight:700;display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center;">
        <span dir="ltr" style="padding:2px 9px;border-radius:999px;background:var(--primary-light);color:var(--primary-dark);border:1px solid var(--border-color);unicode-bidi:isolate;">
            ${isEn
                ? `Populated: ${totalApplied} / ${totalSupported} | Unmapped lines: ${unmappedCount}`
                : `المُعبّأة: ${totalApplied} / ${totalSupported} | سطور غير مربوطة: ${unmappedCount}`}
        </span>
    </div>`;

    const metaParts = [];
    if (s.filesProcessed > 1) {
        metaParts.push(isEn
            ? `${s.filesProcessed} files scanned sequentially`
            : `تم مسح ${s.filesProcessed} ملفات بالتتابع`);
        if (s.truncatedBatch) {
            metaParts.push(isEn
                ? `capped at ${MAX_BATCH_FILES} files`
                : `الحد الأقصى ${MAX_BATCH_FILES} ملفات للدفعة`);
        }
        if (s.failedFilesCount > 0) {
            metaParts.push(isEn
                ? `${s.failedFilesCount} file(s) skipped`
                : `تم تخطي ${s.failedFilesCount} ملف`);
        }
    }
    if (s.fileName) metaParts.push(s.fileName);
    if (s.isPdf) {
        const dupCount = s.duplicatePagesSkipped || 0;
        const detailPartsEn = [];
        const detailPartsAr = [];
        if (dupCount > 0) {
            detailPartsEn.push(`${dupCount} duplicate skipped`);
            detailPartsAr.push(`تخطي ${dupCount} مكررة`);
        }
        if (s.ocrPagesCount > 0) {
            detailPartsEn.push(`${s.ocrPagesCount} OCR`);
            detailPartsAr.push(`${s.ocrPagesCount} مسح ضوئي`);
        }
        const detailSuffixEn = detailPartsEn.length ? ` (${detailPartsEn.join(', ')})` : '';
        const detailSuffixAr = detailPartsAr.length ? ` (${detailPartsAr.join('، ')})` : '';
        metaParts.push(isEn
            ? `${s.pagesProcessed} unique / ${s.totalPages} total page(s)${detailSuffixEn}`
            : `${s.pagesProcessed} صفحة فريدة من أصل ${s.totalPages}${detailSuffixAr}`);
        if (s.truncatedPages) {
            metaParts.push(isEn
                ? `capped at first ${MAX_PDF_PAGES} unique pages`
                : `تمت قراءة أول ${MAX_PDF_PAGES} صفحة فريدة`);
        }
    }
    if (totalRejected > 0) {
        metaParts.push(isEn ? `${totalRejected} out-of-range flagged` : `${totalRejected} خارج النطاق`);
    }
    if (totalSkipped > 0) {
        metaParts.push(isEn ? `${totalSkipped} manual edit(s) protected` : `${totalSkipped} تعديل يدوي محفوظ`);
    }
    if (s.ocrUnavailablePages > 0) {
        metaParts.push(isEn
            ? `${s.ocrUnavailablePages} scanned page(s) skipped (OCR offline)`
            : `${s.ocrUnavailablePages} صفحة ممسوحة تعذّر قراءتها بدون إنترنت`);
    }

    const chipsHtml = touchedMods.length > 0
        ? `<div class="global-lab-mod-chips" style="margin-top:6px;">${touchedMods.map(mod => {
            const navId = PDF_MODULE_NAV_MAP[mod] || mod;
            const titleObj = OCR_MODULE_TITLES[mod];
            const lbl = titleObj ? (isEn ? titleObj.en : titleObj.ar) : mod;
            return `<button type="button" class="global-lab-mod-chip" data-module="${_escHtml(navId)}" onclick="switchModule(this.dataset.module)">${_escHtml(lbl)} (${s.byModuleCounts[mod]})</button>`;
        }).join('')}</div>`
        : '';

    const detectedPatientBarHtml = s.detectedPatientName
        ? buildDetectedPatientNamePillHtml(s.detectedPatientName, Boolean(s.patientNameApplied), Boolean(s.patientNameSkippedManual), isEn)
        : '';

    const globalScan = ocrSplitReviewState && ocrSplitReviewState.byModule ? ocrSplitReviewState.byModule.global : null;
    const excludedArr = (globalScan && Array.isArray(globalScan.excludedLines)) ? globalScan.excludedLines : [];
    const excludedHtml = excludedArr.length > 0
        ? `<div class="ocr-tech-excluded"><strong>${_escHtml(isEn ? `Excluded similar lines (${excludedArr.length})` : `سطور متشابهة مستبعدة (${excludedArr.length})`)}</strong><ul>${excludedArr.slice(0, 8).map(ex => `<li>${_escHtml(ex.fieldId || '')}: ${formatBidiSafeHtml(ex.line || ex.reason || '', isEn)}</li>`).join('')}</ul></div>`
        : '';

    const rawBtnHtml = `<div style="margin-top:7px;"><button type="button" class="ocr-bar-btn ocr-bar-btn-secondary" onclick="openOcrSplitReview('global', 'text')">${_escHtml(isEn ? 'View Extracted Text & All Details' : 'عرض النص المستخرج وكل التفاصيل')}</button></div>`;

    const techDetailsHtml = `<details id="globalLabTechDetails" class="ocr-tech-details">
        <summary>${_escHtml(isEn ? 'Technical Details ▾' : 'التفاصيل التقنية ▾')}</summary>
        <div class="ocr-tech-body">
            ${coverageCounterHtml}
            ${detectedPatientBarHtml}
            ${metaParts.length > 0 ? `<div class="ocr-tech-meta">${_escHtml(metaParts.join(' • '))}</div>` : ''}
            ${chipsHtml}
            ${excludedHtml}
            ${rawBtnHtml}
        </div>
    </details>`;

    box.className = 'global-lab-summary show' + (hasWarn ? ' warn' : '');
    box.innerHTML = successBarHtml + techDetailsHtml;
}

var MAX_BATCH_FILES = 6;

async function handleGlobalLabFileUpload(eventOrFiles) {
    let inputEl = null;
    let rawFiles = [];
    if (eventOrFiles && eventOrFiles.target && eventOrFiles.target.files) {
        inputEl = eventOrFiles.target;
        rawFiles = Array.from(eventOrFiles.target.files);
    } else if (eventOrFiles && eventOrFiles.files) {
        inputEl = eventOrFiles;
        rawFiles = Array.from(eventOrFiles.files);
    } else if (typeof FileList !== 'undefined' && eventOrFiles instanceof FileList) {
        rawFiles = Array.from(eventOrFiles);
    } else if (Array.isArray(eventOrFiles)) {
        rawFiles = eventOrFiles.filter(Boolean);
    } else if (eventOrFiles) {
        rawFiles = [eventOrFiles];
    }
    if (rawFiles.length === 0) return;

    const statusEl = document.getElementById('globalLabUploadStatus');
    const summaryEl = document.getElementById('globalLabUploadSummary');
    const isEn = currentLang === 'en';

    const setStatus = (msg, isError) => {
        if (!statusEl) return;
        statusEl.textContent = msg;
        statusEl.className = 'global-lab-status show' + (isError ? ' error' : '');
    };

    const truncatedBatch = rawFiles.length > MAX_BATCH_FILES;
    const batchFiles = rawFiles.slice(0, MAX_BATCH_FILES);
    if (truncatedBatch) {
        showStatusToast(
            isEn
                ? `⚠️ Up to ${MAX_BATCH_FILES} files can be processed per batch — reading the first ${MAX_BATCH_FILES} files.`
                : `⚠️ الحد الأقصى ${MAX_BATCH_FILES} ملفات في الدفعة الواحدة — سيتم قراءة أول ${MAX_BATCH_FILES} ملفات.`,
            4000
        );
    }

    // Validate file type and maximum size (20 MB) BEFORE reading arrayBuffer() or launching OCR
    const validEntries = [];
    let firstInvalidMsg = '';
    let invalidCount = 0;
    for (const f of batchFiles) {
        const check = validateLabUploadFile(f, isEn);
        if (check.ok) {
            validEntries.push({ file: f, isPdf: check.isPdf });
        } else {
            invalidCount += 1;
            if (!firstInvalidMsg) firstInvalidMsg = check.message;
        }
    }
    if (validEntries.length === 0) {
        setStatus(firstInvalidMsg || (isEn ? '⚠️ Unsupported file selected.' : '⚠️ ملف غير مدعوم.'), true);
        showStatusToast(firstInvalidMsg || (isEn ? '⚠️ Unsupported file selected.' : '⚠️ ملف غير مدعوم.'), 4500);
        if (inputEl) {
            try { inputEl.value = ''; } catch (e) {}
        }
        return;
    }

    const totalFiles = validEntries.length;
    if (summaryEl) {
        summaryEl.className = 'global-lab-summary';
        summaryEl.innerHTML = '';
    }
    const progressBarEl = document.getElementById('globalLabProgressBar');
    if (progressBarEl) progressBarEl.style.display = 'block';
    setStatus(
        totalFiles > 1
            ? (isEn ? `⏳ Reading ${totalFiles} lab report files (1 of ${totalFiles})...` : `⏳ جاري قراءة ${totalFiles} ملفات تحاليل (1 من ${totalFiles})...`)
            : (isEn ? '⏳ Reading lab report...' : '⏳ جاري قراءة ملف التحاليل...'),
        false
    );

    try {
        const mergedRawParts = [];
        const mergedOcrLines = [];
        const confidences = [];
        const processedNames = [];
        let totalPagesProcessed = 0;
        let totalDuplicatePagesSkipped = 0;
        let totalPagesAll = 0;
        let anyTruncatedPages = false;
        let totalTextPages = 0;
        let totalOcrPages = 0;
        let totalOcrUnavailablePages = 0;
        let anyPdf = false;
        let failedFilesCount = invalidCount;
        let lastFatalError = null;

        for (let idx = 0; idx < totalFiles; idx++) {
            const entry = validEntries[idx];
            const file = entry.file;
            const fileNum = idx + 1;
            const batchPrefixEn = totalFiles > 1 ? `[${fileNum}/${totalFiles}] ` : '';
            const batchPrefixAr = totalFiles > 1 ? `[${fileNum}/${totalFiles}] ` : '';

            if (totalFiles > 1) {
                setStatus(
                    isEn
                        ? `⏳ Processing file ${fileNum} of ${totalFiles}: ${file.name || 'Lab photo'}...`
                        : `⏳ جاري قراءة الملف ${fileNum} من ${totalFiles}: ${file.name || 'صورة تحاليل'}...`,
                    false
                );
            }

            const onProgress = (p) => {
                if (!p) return;
                if (p.stage === 'loading_pdfjs') {
                    setStatus(isEn ? `${batchPrefixEn}⏳ Loading PDF reader...` : `${batchPrefixAr}⏳ جاري تحميل محرك قراءة PDF...`, false);
                } else if (p.stage === 'pdf_page') {
                    setStatus(isEn
                        ? `${batchPrefixEn}📄 Reading lab report — page ${p.page} of ${p.total}...`
                        : `${batchPrefixAr}📄 جاري قراءة ملف التحاليل — صفحة ${p.page} من ${p.total}...`, false);
                } else if (p.stage === 'pdf_ocr') {
                    setStatus(isEn
                        ? `${batchPrefixEn}🔍 Scanning image-based page ${p.page} of ${p.total} (OCR)...`
                        : `${batchPrefixAr}🔍 جاري المسح الضوئي للصفحة ${p.page} من ${p.total} (OCR)...`, false);
                } else if (p.stage === 'loading_ocr') {
                    setStatus(isEn ? `${batchPrefixEn}⏳ Loading OCR engine...` : `${batchPrefixAr}⏳ جاري تحميل محرك قراءة النصوص...`, false);
                } else if (p.stage === 'reading_image') {
                    setStatus(isEn ? `${batchPrefixEn}🔍 Reading lab report image...` : `${batchPrefixAr}🔍 جاري قراءة صورة التحاليل...`, false);
                }
            };

            try {
                const extracted = entry.isPdf
                    ? await extractLabTextFromPdf(file, onProgress)
                    : await extractLabTextFromImage(file, onProgress);

                if (entry.isPdf) anyPdf = true;
                processedNames.push(file.name || (isEn ? `File ${fileNum}` : `ملف ${fileNum}`));
                const partText = (extracted && extracted.rawText) ? extracted.rawText : '';
                if (partText.trim()) {
                    mergedRawParts.push(partText);
                }
                if (extracted && Array.isArray(extracted.ocrLines) && extracted.ocrLines.length > 0) {
                    mergedOcrLines.push(...extracted.ocrLines);
                }
                if (extracted && typeof extracted.confidence === 'number' && !isNaN(extracted.confidence)) {
                    confidences.push(extracted.confidence);
                }
                totalPagesProcessed += (extracted && extracted.pagesProcessed) ? extracted.pagesProcessed : 1;
                totalDuplicatePagesSkipped += (extracted && extracted.duplicatePagesSkipped) ? extracted.duplicatePagesSkipped : 0;
                totalPagesAll += (extracted && extracted.totalPages) ? extracted.totalPages : 1;
                if (extracted && extracted.truncatedPages) anyTruncatedPages = true;
                totalTextPages += (extracted && extracted.textPagesCount) ? extracted.textPagesCount : 0;
                totalOcrPages += (extracted && extracted.ocrPagesCount) ? extracted.ocrPagesCount : 0;
                totalOcrUnavailablePages += (extracted && extracted.ocrUnavailablePages) ? extracted.ocrUnavailablePages : 0;
            } catch (fileErr) {
                failedFilesCount += 1;
                lastFatalError = fileErr;
                if (totalFiles === 1) throw fileErr;
                console.warn(`Global lab batch file ${fileNum}/${totalFiles} failed:`, fileErr);
            }
        }

        if (processedNames.length === 0 && lastFatalError) {
            throw lastFatalError;
        }

        const rawText = mergedRawParts.join('\n');
        const overallConfidence = confidences.length > 0
            ? Math.round(confidences.reduce((sum, val) => sum + val, 0) / confidences.length)
            : null;
        const ocrLines = mergedOcrLines;
        const patientNameRes = tryAutoPopulatePatientNameFromOcr(rawText);

        const allKeywords = getAllLabOcrKeywords();
        const detailed = parseLabTextDetailed(rawText, allKeywords, ocrLines, overallConfidence, { globalMode: true });
        const values = detailed.values || {};
        const metaMap = detailed.meta || {};

        const appliedFields = [];
        const rejectedFields = [];
        const skippedManual = [];
        const byModuleCounts = {};
        const perModuleApplied = {};
        const perModuleRejected = {};
        const perModuleSkipped = {};
        const perModuleExcluded = {};

        (detailed.excludedLines || []).forEach(ex => {
            const m = OCR_FIELD_TO_MODULE[ex.fieldId];
            if (m) {
                if (!perModuleExcluded[m]) perModuleExcluded[m] = [];
                perModuleExcluded[m].push(ex);
            }
        });

        for (const [fieldId, val] of Object.entries(values)) {
            const mod = OCR_FIELD_TO_MODULE[fieldId];
            const el = document.getElementById(fieldId);
            const fieldMeta = metaMap[fieldId] || null;
            const range = OCR_RANGES[fieldId];
            const inRange = range && !isNaN(val) && val >= range[0] && val <= range[1];

            if (el && el.dataset.userEdited === 'true' && el.value.trim() !== '' && parseFloat(el.value) !== val && inRange) {
                const skipEntry = { fieldId, value: val, meta: fieldMeta };
                skippedManual.push(skipEntry);
                if (mod) {
                    if (!perModuleSkipped[mod]) perModuleSkipped[mod] = [];
                    perModuleSkipped[mod].push(skipEntry);
                }
                continue;
            }
            const wasProtectedManual = Boolean(el && el.dataset.userEdited === 'true' && el.value.trim() !== '');
            if (!safeSetOcrValue(fieldId, val, fieldMeta)) {
                const rejEntry = { fieldId, value: val, meta: fieldMeta, preservedManual: wasProtectedManual };
                rejectedFields.push(rejEntry);
                if (mod) {
                    if (!perModuleRejected[mod]) perModuleRejected[mod] = [];
                    perModuleRejected[mod].push(rejEntry);
                }
            } else {
                appliedFields.push(fieldId);
                if (mod) {
                    byModuleCounts[mod] = (byModuleCounts[mod] || 0) + 1;
                    if (!perModuleApplied[mod]) perModuleApplied[mod] = [];
                    perModuleApplied[mod].push(fieldId);
                }
            }
        }

        // Refresh all lab status badges across all panels
        refreshAllBadges();

        // Update per-module OCR summaries & banners so visiting any tab shows accurate status
        ALL_LAB_OCR_MODULES.forEach(mod => {
            const mApp = perModuleApplied[mod] || [];
            const mRej = perModuleRejected[mod] || [];
            const mSkip = perModuleSkipped[mod] || [];
            const mExcl = perModuleExcluded[mod] || [];
            if (mApp.length > 0 || mRej.length > 0 || mSkip.length > 0) {
                ocrModuleSummary[mod] = {
                    confidence: overallConfidence,
                    fields: mApp,
                    skippedManual: mSkip
                };
                ocrSplitReviewState.byModule[mod] = {
                    module: mod,
                    rawText,
                    normalizedText: detailed.normalizedText || rawText,
                    confidence: overallConfidence,
                    appliedFields: mApp,
                    rejectedFields: mRej,
                    skippedManual: mSkip.slice(),
                    excludedLines: mExcl
                };
                renderOcrVerifyBanner(mod);
            }
        });

        // Store unified global multi-module split review state and open #ocrSplitReview
        ocrSplitReviewState.byModule.global = {
            module: 'global',
            rawText,
            normalizedText: detailed.normalizedText || rawText,
            confidence: overallConfidence,
            appliedFields,
            rejectedFields,
            skippedManual: skippedManual.slice(),
            excludedLines: detailed.excludedLines || [],
            detectedPatientName: patientNameRes.detected,
            patientNameApplied: patientNameRes.applied,
            patientNameSkippedManual: patientNameRes.skippedManual
        };

        const displayFileName = processedNames.length <= 2
            ? processedNames.join(', ')
            : `${processedNames.slice(0, 2).join(', ')} +${processedNames.length - 2}`;

        globalLabUploadState = {
            fileName: displayFileName,
            filesProcessed: processedNames.length,
            totalSelectedFiles: rawFiles.length,
            truncatedBatch,
            failedFilesCount,
            isPdf: anyPdf,
            pagesProcessed: totalPagesProcessed,
            duplicatePagesSkipped: totalDuplicatePagesSkipped,
            totalPages: totalPagesAll,
            truncatedPages: anyTruncatedPages,
            textPagesCount: totalTextPages,
            ocrPagesCount: totalOcrPages,
            ocrUnavailablePages: totalOcrUnavailablePages,
            appliedFields,
            rejectedFields,
            skippedManual,
            byModuleCounts,
            unmappedScanLines: detailed.unmappedScanLines || [],
            detectedPatientName: patientNameRes.detected,
            patientNameApplied: patientNameRes.applied,
            patientNameSkippedManual: patientNameRes.skippedManual
        };

        if (statusEl) statusEl.className = 'global-lab-status';
        ocrSplitReviewState.filterMode = 'needsReview';
        ocrSplitReviewState.showText = null;
        ocrSplitReviewState.expanded = false;
        ocrSplitReviewState.activeModule = 'global';
        const srPanelAfter = document.getElementById('ocrSplitReview');
        if (srPanelAfter) {
            srPanelAfter.classList.remove('show', 'is-collapsed');
            srPanelAfter.innerHTML = '';
        }
        renderGlobalLabUploadSummary();
        if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
        if (typeof getUnreviewedOcrFields === 'function' && getUnreviewedOcrFields('global').length > 0) {
            openOcrQuickConfirmSheet('global');
        }
    } catch (err) {
        console.error('Global lab upload error:', err);
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        let errMsg = '';
        if (err && err.code === 'PDFJS_UNAVAILABLE') {
            errMsg = isEn
                ? '⚠️ PDF reader (pdf.js) is unavailable offline — requires an initial online load or local bundling at ./vendor/pdf.min.js (or ./pdf.min.js). You can upload a photo or enter values manually.'
                : '⚠️ محرك قراءة ملفات PDF غير متاح دون اتصال — يتطلب اتصالاً لأول مرة أو تضمين ./vendor/pdf.min.js محلياً. يمكنك رفع صورة أو إدخال القيم يدوياً.';
        } else if (err && err.code === 'TESSERACT_UNAVAILABLE') {
            errMsg = isEn
                ? '⚠️ OCR engine is unavailable offline — requires an initial online load to cache or local bundling at ./vendor/tesseract.min.js. You can still enter values manually.'
                : '⚠️ محرك قراءة الصور (OCR) غير متاح دون اتصال — يتطلب اتصالاً لأول مرة أو تضمين ./vendor/tesseract.min.js محلياً. يمكنك إدخال القيم يدوياً.';
        } else if (isOffline) {
            errMsg = isEn
                ? '⚠️ Could not finish reading the file while offline. Please try again online or enter values manually.'
                : '⚠️ تعذّر إكمال قراءة الملف أثناء عدم الاتصال. يمكنك المحاولة عند توفر الإنترنت أو إدخال القيم يدوياً.';
        } else {
            errMsg = isEn
                ? '❌ Could not read this lab report file. Try a clearer image/PDF or enter values manually.'
                : '❌ تعذّر قراءة ملف التحاليل. حاول بملف PDF أو صورة أوضح أو أدخل القيم يدوياً.';
        }
        setStatus(errMsg, true);
        showStatusToast(errMsg, 4500);
    } finally {
        if (progressBarEl) progressBarEl.style.display = 'none';
        if (inputEl) {
            try { inputEl.value = ''; } catch (e) {}
        }
    }
}

async function handleOCR(input, module) {
    const file = (input && input.files && input.files[0]) ? input.files[0] : null;
    if (!file) return;

    const previewId = module + 'OcrPreview';
    const statusId  = module + 'OcrStatus';
    const status    = document.getElementById(statusId);

    // Validate file type and maximum size (20 MB) BEFORE reading file or launching OCR
    const fileCheck = validateLabUploadFile(file, currentLang === 'en');
    if (!fileCheck.ok) {
        if (status) {
            status.textContent = fileCheck.message;
            status.classList.remove('processing');
            status.style.display = 'block';
            setTimeout(() => { status.style.display = 'none'; }, 7000);
        }
        showStatusToast(fileCheck.message, 4500);
        input.value = '';
        return;
    }
    const isPdf = fileCheck.isPdf;

    // Show image preview for images (hide stale image preview when uploading PDF)
    const previewEl = document.getElementById(previewId);
    if (isPdf) {
        if (previewEl) {
            previewEl.style.display = 'none';
            previewEl.removeAttribute('src');
        }
    } else {
        const reader = new FileReader();
        reader.onload = e => {
            const preview = document.getElementById(previewId);
            if (preview) {
                preview.src = e.target.result;
                preview.style.display = 'block';
            }
        };
        reader.readAsDataURL(file);
    }

    // Bilingual status messages
    const MSG = {
        loading:  { ar: '⏳ جاري تحميل محرك قراءة النصوص...', en: '⏳ Loading OCR engine (first time only)...' },
        loading_pdf: { ar: '⏳ جاري تحميل محرك قراءة PDF...', en: '⏳ Loading PDF reader...' },
        reading:  { ar: '🔍 جاري قراءة الصورة...', en: '🔍 Reading image...' },
        reading_pdf: { ar: (p) => `📄 جاري قراءة PDF — صفحة ${p.page} من ${p.total}...`,
                       en: (p) => `📄 Reading PDF — page ${p.page} of ${p.total}...` },
        ocr_pdf:  { ar: (p) => `🔍 مسح ضوئي لصفحة ${p.page} من ${p.total} (OCR)...`,
                    en: (p) => `🔍 Scanning page ${p.page} of ${p.total} (OCR)...` },
        success:  { ar: '✅ تم استخراج القيم! راجع الحقول أدناه.', en: '✅ Values extracted! Please verify below.' },
        rejected: { ar: (n) => `⚠️ تم الاستخراج — ${n} قيمة خارج النطاق (باللون الأحمر).`,
                    en: (n) => `⚠️ Extracted — ${n} value(s) out of range (flagged red).` },
        error:    { ar: '❌ تعذّر قراءة الملف. أدخل القيم يدوياً.', en: '❌ Could not read file. Enter values manually.' },
        novals:   { ar: '⚠️ لم يُعثر على قيم. حاول صورة أو ملفاً أوضح أو أدخل يدوياً.', en: '⚠️ No values found. Try a clearer file/image or enter manually.' },
        noengine: { ar: '⚠️ محرك OCR غير متاح دون اتصال — يتطلب اتصالاً لأول مرة للتخزين المؤقت أو تضمين ./vendor/tesseract.min.js محلياً. يمكنك إدخال القيم يدوياً.',
                    en: '⚠️ OCR engine is unavailable offline — requires an initial online load to cache or local bundling at ./vendor/tesseract.min.js. You can still enter values manually.' },
        nopdf:    { ar: '⚠️ محرك قراءة PDF غير متاح دون اتصال — يتطلب اتصالاً لأول مرة أو تضمين ./vendor/pdf.min.js محلياً. يمكنك رفع صورة أو إدخال القيم يدوياً.',
                    en: '⚠️ PDF reader (pdf.js) is unavailable offline — requires an initial online load or local bundling at ./vendor/pdf.min.js. You can upload an image or enter values manually.' },
        offline_ocr_err: { ar: '⚠️ تعذّر تشغيل محرك القراءة أثناء عدم الاتصال. يمكنك إدخال القيم يدوياً.',
                           en: '⚠️ Extraction could not complete while offline. Please enter values manually.' },
    };
    const t = (key, arg) => {
        const e = MSG[key]; if (!e) return key;
        const v = e[currentLang] || e.ar;
        return typeof v === 'function' ? v(arg) : v;
    };

    status.textContent = isPdf ? t('loading_pdf') : t('loading');
    status.classList.add('processing');
    status.style.display = 'block';

    try {
        let rawText = '';
        let overallConfidence = null;
        let ocrLines = [];
        let pdfTruncated = false;

        if (isPdf) {
            const pdfRes = await extractLabTextFromPdf(file, (p) => {
                if (!p) return;
                if (p.stage === 'loading_pdfjs') status.textContent = t('loading_pdf');
                else if (p.stage === 'pdf_page') status.textContent = t('reading_pdf', p);
                else if (p.stage === 'pdf_ocr') status.textContent = t('ocr_pdf', p);
            });
            rawText = pdfRes.rawText || '';
            overallConfidence = pdfRes.confidence;
            ocrLines = pdfRes.ocrLines || [];
            pdfTruncated = Boolean(pdfRes.truncatedPages);
        } else {
            // Load Tesseract.js lazily (prefers ./vendor/, then SW-cached CDN)
            const loaded = await loadTesseract();
            if (!loaded) {
                const msg = t('noengine');
                status.textContent = msg;
                status.classList.remove('processing');
                if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                    showStatusToast(msg, 4500);
                }
                setTimeout(() => { status.style.display = 'none'; }, 9000);
                input.value = '';
                return;
            }

            status.textContent = t('reading');

            // Preprocess image on offscreen canvas (upscale + luminance grayscale + 1.25x contrast) before OCR
            const ocrSource = await preprocessImageForOcr(file);

            // Run Tesseract OCR — english lang is best for lab numbers
            const result = await Tesseract.recognize(ocrSource, 'eng', {
                logger: () => {} // suppress console noise
            });

            rawText = (result && result.data && result.data.text) ? result.data.text : '';
            overallConfidence = (result && result.data && typeof result.data.confidence === 'number')
                ? Math.round(result.data.confidence)
                : null;
            ocrLines = (result && result.data && Array.isArray(result.data.lines))
                ? result.data.lines
                : [];
        }

        if (!rawText.trim()) {
            status.textContent = t('novals');
            status.classList.remove('processing');
            setTimeout(() => { status.style.display = 'none'; }, 5000);
            input.value = '';
            return;
        }

        // Auto-extract patient name from report header (protects manual edits, zero localStorage persistence)
        const patientNameRes = tryAutoPopulatePatientNameFromOcr(rawText);

        // Parse extracted text using normalized digits/decimals/comparators/units
        const moduleKeys = OCR_KEYWORDS[module] || [];
        const detailed = parseLabTextDetailed(rawText, moduleKeys, ocrLines, overallConfidence);
        const values = detailed.values;
        const metaMap = detailed.meta;

        const found = Object.keys(values).length;
        if (found === 0) {
            ocrSplitReviewState.byModule[module] = {
                module,
                rawText,
                normalizedText: detailed.normalizedText || rawText,
                confidence: overallConfidence,
                appliedFields: [],
                rejectedFields: [],
                skippedManual: [],
                excludedLines: detailed.excludedLines || [],
                detectedPatientName: patientNameRes.detected,
                patientNameApplied: patientNameRes.applied,
                patientNameSkippedManual: patientNameRes.skippedManual
            };
            ocrSplitReviewState.filterMode = 'needsReview';
            ocrSplitReviewState.showText = null;
            ocrSplitReviewState.expanded = false;
            renderOcrSplitReview(module);
            status.textContent = t('novals');
            status.classList.remove('processing');
            setTimeout(() => { status.style.display = 'none'; }, 5000);
            input.value = '';
            return;
        }

        // Apply values through range validation without silently overwriting manual user edits
        let rejected = 0;
        const appliedFields = [];
        const rejectedFields = [];
        const skippedManual = [];

        for (const [fieldId, val] of Object.entries(values)) {
            const el = document.getElementById(fieldId);
            const fieldMeta = metaMap[fieldId] || null;
            const range = OCR_RANGES[fieldId];
            const inRange = range && !isNaN(val) && val >= range[0] && val <= range[1];

            if (el && el.dataset.userEdited === 'true' && el.value.trim() !== '' && parseFloat(el.value) !== val && inRange) {
                skippedManual.push({ fieldId, value: val, meta: fieldMeta });
                continue;
            }
            const wasProtectedManual = Boolean(el && el.dataset.userEdited === 'true' && el.value.trim() !== '');
            if (!safeSetOcrValue(fieldId, val, fieldMeta)) {
                rejected++;
                rejectedFields.push({ fieldId, value: val, meta: fieldMeta, preservedManual: wasProtectedManual });
            } else {
                appliedFields.push(fieldId);
            }
        }

        ocrModuleSummary[module] = {
            confidence: overallConfidence,
            fields: appliedFields,
            skippedManual
        };
        ocrSplitReviewState.byModule[module] = {
            module,
            rawText,
            normalizedText: detailed.normalizedText || rawText,
            confidence: overallConfidence,
            appliedFields,
            rejectedFields,
            skippedManual: skippedManual.slice(),
            excludedLines: detailed.excludedLines || [],
            detectedPatientName: patientNameRes.detected,
            patientNameApplied: patientNameRes.applied,
            patientNameSkippedManual: patientNameRes.skippedManual
        };
        renderOcrVerifyBanner(module);
        ocrSplitReviewState.filterMode = 'needsReview';
        ocrSplitReviewState.showText = null;
        ocrSplitReviewState.expanded = false;
        renderOcrSplitReview(module);

        const truncNote = pdfTruncated
            ? (currentLang === 'en'
                ? ` (capped at first ${MAX_PDF_PAGES} unique pages)`
                : ` (تمت قراءة أول ${MAX_PDF_PAGES} صفحة فريدة)`)
            : '';
        status.textContent = (rejected > 0 ? t('rejected', rejected) : t('success')) + truncNote;
        status.classList.remove('processing');
        setTimeout(() => { status.style.display = 'none'; }, 5000);

    } catch (err) {
        console.error('OCR / PDF extraction error:', err);
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        if (err && err.code === 'PDFJS_UNAVAILABLE') {
            status.textContent = t('nopdf');
            if (isOffline) showStatusToast(t('nopdf'), 4500);
        } else {
            status.textContent = isOffline ? t('offline_ocr_err') : t('error');
        }
        status.classList.remove('processing');
        setTimeout(() => { status.style.display = 'none'; }, 7000);
    }

    input.value = '';
}

// Track manual user edits on lab inputs so OCR never silently overwrites manual entries
document.addEventListener('DOMContentLoaded', function() {
    if (typeof applySavedLabUnitPreferences === 'function') applySavedLabUnitPreferences();
    if (typeof LAB_UNIT_SYSTEM !== 'undefined' && LAB_UNIT_SYSTEM) {
        Object.keys(LAB_UNIT_SYSTEM).forEach(fid => syncLabUnitSelectWarningState(fid));
    }
    Object.keys(INPUT_BADGE_MAP).forEach(fieldId => {
        const el = document.getElementById(fieldId);
        if (!el) return;
        el.addEventListener('input', function() {
            if (_isSettingOcrValue) return;
            if (el.value.trim() !== '') {
                el.dataset.userEdited = 'true';
            } else {
                delete el.dataset.userEdited;
            }
            if (ocrFieldMeta[fieldId] || ocrProtectedManualNotices[fieldId]) {
                delete ocrFieldMeta[fieldId];
                delete ocrProtectedManualNotices[fieldId];
                syncLabUnitSelectWarningState(fieldId);
                updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
                const mod = OCR_FIELD_TO_MODULE[fieldId];
                if (mod) renderOcrVerifyBanner(mod);
            }
            const modForSplit = OCR_FIELD_TO_MODULE[fieldId];
            if (ocrSplitReviewState.activeModule === 'global') {
                renderOcrSplitReview('global');
            } else if (modForSplit && ocrSplitReviewState.activeModule === modForSplit) {
                renderOcrSplitReview(modForSplit);
            }
        });
    });
});
