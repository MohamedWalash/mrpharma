// ===== MR.PHARMA CORE UI, ANALYZERS, THEME, LANGUAGE & SESSION ENGINE (js/ui.js) =====
// Extracted verbatim from index.html (Step 14 — Modularization Phase 4, Final).
// Loaded synchronously after ./data/clinical-rules.js, ./js/calculators.js, ./js/ocr.js,
// and ./js/reports.js, and precached in sw.js (CORE_ASSETS) for full offline PWA availability.
// Zero clinical logic, DOM ID, UI wording, or CSS changes.

// ===== MEDICATION DATABASE =====
var medicationDB = {
    diabetes: [
        { name: "Metformin", nameAr: "ميتفورمين",
          dose: "500-2000 mg/day", doseEn: "500-2000 mg/day",
          timing: "مع الوجبات لتقليل GI upset", timingEn: "With meals to reduce GI upset",
          sideEffects: "غثيان، إسهال، فقدان شهية، طعم معدني", sideEffectsEn: "Nausea, diarrhea, loss of appetite, metallic taste",
          notes: "أول دواء للنوع 2، يقلل مقاومة الأنسولين", notesEn: "First-line for type 2 DM, reduces insulin resistance" },
        { name: "Jardiance (Empagliflozin)", nameAr: "جارديانس",
          dose: "10-25 mg once daily", doseEn: "10-25 mg once daily",
          timing: "صباحاً مع أو بدون طعام", timingEn: "Morning, with or without food",
          sideEffects: "تهيج المسالك البولية، جفاف، انخفاض ضغط", sideEffectsEn: "UTI, dehydration, hypotension",
          notes: "SGLT2 inhibitor، يقلل وفيات القلب", notesEn: "SGLT2 inhibitor, reduces cardiovascular mortality" },
        { name: "Januvia (Sitagliptin)", nameAr: "جانوفيا",
          dose: "100 mg once daily", doseEn: "100 mg once daily",
          timing: "مع أو بدون طعام", timingEn: "With or without food",
          sideEffects: "صداع، التهاب حلق، نادراً بانكرياتيتيس", sideEffectsEn: "Headache, sore throat, rare pancreatitis",
          notes: "DPP-4 inhibitor، لا يسبب نقص سكر", notesEn: "DPP-4 inhibitor, low hypoglycemia risk" },
        { name: "Lantus (Insulin Glargine)", nameAr: "لانتوس",
          dose: "حسب الحاجة (وحدات/يوم)", doseEn: "As needed (units/day), individualized",
          timing: "نفس الوقت يومياً (عادة مساءً)", timingEn: "Same time daily (usually evening)",
          sideEffects: "نقص سكر، زيادة وزن، حكة موقع الحقن", sideEffectsEn: "Hypoglycemia, weight gain, injection site irritation",
          notes: "أنسولين طويل المفعول، 24 ساعة", notesEn: "Long-acting insulin, ~24-hour duration" },
        { name: "Ozempic (Semaglutide)", nameAr: "أوزمبيك",
          dose: "0.25-1 mg/week SC", doseEn: "0.25-1 mg/week SC",
          timing: "حقن أسبوعية نفس اليوم", timingEn: "Weekly injection, same day each week",
          sideEffects: "غثيان، إمساك، قيء، فقدان وزن", sideEffectsEn: "Nausea, constipation, vomiting, weight loss",
          notes: "GLP-1 agonist، فعال جداً في خفض HbA1c", notesEn: "GLP-1 agonist, highly effective for HbA1c reduction" },
        { name: "Gliclazide (Diamicron MR)", nameAr: "جليكلازيد (دياميكرون)",
          dose: "30-120 mg once daily", doseEn: "30-120 mg once daily",
          timing: "مع وجبة الإفطار لتقليل خطر هبوط السكر", timingEn: "With breakfast to lower hypoglycemia risk",
          sideEffects: "هبوط سكر الدم، زيادة وزن خفيفة، دوخة", sideEffectsEn: "Hypoglycemia, mild weight gain, dizziness",
          notes: "Sulfonylurea ممتد المفعول؛ لا تتخطَّ وجبة الإفطار بعد تناوله", notesEn: "Modified-release sulfonylurea; do not skip breakfast after taking" },
        { name: "Forxiga (Dapagliflozin)", nameAr: "فورسيجا (داباجليفلوزين)",
          dose: "10 mg once daily", doseEn: "10 mg once daily",
          timing: "صباحاً مع أو بدون طعام مع شرب كمية كافية من الماء", timingEn: "Morning, with or without food, with adequate hydration",
          sideEffects: "التهابات بولية/فطرية، كثرة تبول، انخفاض ضغط", sideEffectsEn: "Genital/urinary tract infections, polyuria, hypotension",
          notes: "SGLT2 inhibitor؛ يدعم السكري وقصور القلب وحماية الكلى", notesEn: "SGLT2 inhibitor supporting glycemic, heart failure, and renal protection" }
    ],
    hypertension: [
        { name: "Amlodipine", nameAr: "أملوديبين",
          dose: "5-10 mg once daily", doseEn: "5-10 mg once daily",
          timing: "في أي وقت (نصف عمر طويل)", timingEn: "Any time of day (long half-life)",
          sideEffects: "وذمة كاحل، احمرار وجه، صداع", sideEffectsEn: "Ankle edema, facial flushing, headache",
          notes: "CCB، فعال في كبار السن", notesEn: "CCB, effective in elderly patients" },
        { name: "Losartan", nameAr: "لوسارتان",
          dose: "25-100 mg/day", doseEn: "25-100 mg/day",
          timing: "مع أو بدون طعام", timingEn: "With or without food",
          sideEffects: "دوخة، ارتفاع بوتاسيوم، سعال أقل من ACEI", sideEffectsEn: "Dizziness, hyperkalemia, less cough than ACEIs",
          notes: "ARB، آمن في السكري", notesEn: "ARB, safe in diabetic patients" },
        { name: "Concor (Bisoprolol)", nameAr: "كونكور",
          dose: "2.5-10 mg once daily", doseEn: "2.5-10 mg once daily",
          timing: "صباحاً مع أو بدون طعام", timingEn: "Morning, with or without food",
          sideEffects: "بطء قلب، تعب، برودة أطراف", sideEffectsEn: "Bradycardia, fatigue, cold extremities",
          notes: "Beta-blocker انتقائي، يحمي القلب", notesEn: "Selective beta-blocker, cardioprotective" },
        { name: "Co-Diovan", nameAr: "كو-ديوفان",
          dose: "80/12.5 - 320/25 mg/day", doseEn: "80/12.5 - 320/25 mg/day",
          timing: "صباحاً", timingEn: "Morning",
          sideEffects: "دوخة، ارتفاع بوتاسيوم، جفاف", sideEffectsEn: "Dizziness, hyperkalemia, dehydration",
          notes: "ARB + Diuretic، فعال في الضغط المقاوم", notesEn: "ARB + Diuretic, effective for resistant hypertension" },
        { name: "Valsartan (Diovan)", nameAr: "فالسارتان (ديوفان)",
          dose: "80-320 mg once daily", doseEn: "80-320 mg once daily",
          timing: "في نفس الوقت يومياً مع أو بدون طعام", timingEn: "Same time daily, with or without food",
          sideEffects: "دوخة، ارتفاع بوتاسيوم الدم، إرهاق خفيف", sideEffectsEn: "Dizziness, hyperkalemia, mild fatigue",
          notes: "ARB لحماية القلب والكلى وضبط الضغط؛ يُمنع أثناء الحمل", notesEn: "ARB for hypertension and cardiorenal protection; contraindicated in pregnancy" },
        { name: "Lisinopril (Zestril)", nameAr: "ليسينوبريل (زيستريل)",
          dose: "5-40 mg once daily", doseEn: "5-40 mg once daily",
          timing: "صباحاً مع أو بدون طعام", timingEn: "Morning, with or without food",
          sideEffects: "سعال جاف، دوخة، ارتفاع بوتاسيوم، نادراً وذمة وعائية", sideEffectsEn: "Dry cough, dizziness, hyperkalemia, rarely angioedema",
          notes: "ACE Inhibitor؛ يُمنع في الحمل وتُراقب وظائف الكلى والبوتاسيوم", notesEn: "ACE inhibitor; contraindicated in pregnancy; monitor renal function and potassium" },
        { name: "Hydrochlorothiazide (HCTZ)", nameAr: "هيدروكلوروثيازيد (مدر بول)",
          dose: "12.5-25 mg once daily", doseEn: "12.5-25 mg once daily",
          timing: "صباحاً مع أو بدون طعام لتجنب التبول الليلي", timingEn: "Morning, with or without food, to avoid nighttime urination",
          sideEffects: "نقص بوتاسيوم، جفاف، ارتفاع يوريك أسيد، حساسية للشمس", sideEffectsEn: "Hypokalemia, dehydration, elevated uric acid, photosensitivity",
          notes: "Thiazide diuretic؛ قد يرفع اليوريك أسيد قليلاً ويُفضل متابعة الأملاح", notesEn: "Thiazide diuretic; may raise uric acid and lower potassium; monitor electrolytes" },
        { name: "Furosemide (Lasix)", nameAr: "فيوروسيميد (لازيكس)",
          dose: "20-80 mg once or twice daily", doseEn: "20-80 mg once or twice daily",
          timing: "صباحاً (والجرعة الثانية عصراً قبل 4 مساءً إن وُجدت)", timingEn: "Morning (and early afternoon before 4 PM if twice daily)",
          sideEffects: "نقص بوتاسيوم ومغنيسيوم، دوخة، جفاف، ارتفاع يوريك أسيد", sideEffectsEn: "Hypokalemia/hypomagnesemia, dizziness, dehydration, elevated uric acid",
          notes: "Loop diuretic قوي للسوائل والضغط؛ راقب الوزن والأملاح ووظائف الكلى", notesEn: "Potent loop diuretic for fluid overload/edema; monitor electrolytes, weight, and renal function" },
        { name: "Spironolactone (Aldactone)", nameAr: "سبيرونولاكتون (ألداكتون)",
          dose: "25-100 mg once daily", doseEn: "25-100 mg once daily",
          timing: "مع الطعام صباحاً لتحسين الامتصاص وتقليل التبول الليلي", timingEn: "With breakfast to enhance absorption and avoid nocturia",
          sideEffects: "ارتفاع بوتاسيوم الدم، دوخة، ألم ثدي خفيف", sideEffectsEn: "Hyperkalemia, dizziness, breast tenderness",
          notes: "مدر بول حافظ للبوتاسيوم؛ يُتجنب الإفراط في مكملات البوتاسيوم معه", notesEn: "Potassium-sparing diuretic; monitor serum potassium closely, especially with ACEI/ARBs" }
    ],
    anticoagulants: [
        { name: "Warfarin (Coumadin)", nameAr: "وارفارين (كومادين)",
          dose: "حسب نتيجة INR (عادة 1-10 mg once daily)", doseEn: "Individualized by INR (typically 1-10 mg once daily)",
          timing: "مساءً في نفس الوقت يومياً مع أو بدون طعام (مع ثبات الخضروات الورقية)", timingEn: "Evening at the same time daily, with or without food (keep vitamin K intake consistent)",
          sideEffects: "نزيف أو كدمات سهلة، بول أو براز داكن", sideEffectsEn: "Bleeding, easy bruising, dark urine or tarry stools",
          notes: "مضاد تخثر فموي يتطلب متابعة INR بانتظام وفحص التداخلات مع كل دواء أو مكمل جديد", notesEn: "Vitamin K antagonist requiring regular INR monitoring and strict interaction review" },
        { name: "Apixaban (Eliquis)", nameAr: "أبيكسابان (إليكويس)",
          dose: "2.5-5 mg كل 12 ساعة (حسب الداعي ووظائف الكلى)", doseEn: "2.5-5 mg every 12 hours (indication & renal adjusted)",
          timing: "كل 12 ساعة بانتظام مع أو بدون طعام", timingEn: "Every 12 hours consistently, with or without food",
          sideEffects: "كدمات سهلة، نزيف لثة أو أنف، فقر دم", sideEffectsEn: "Easy bruising, gum/nose bleeding, anemia",
          notes: "DOAC (مثبط Factor Xa)؛ لا يُوقف فجأة دون استشارة الطبيب لخطر الجلطات", notesEn: "Factor Xa inhibitor (DOAC); never stop abruptly without physician guidance due to thrombotic risk" },
        { name: "Rivaroxaban (Xarelto)", nameAr: "ريفاروكسابان (زاريلتو)",
          dose: "10-20 mg once daily (أو 15 mg مرتين في البداية حسب الحالة)", doseEn: "10-20 mg once daily (or 15 mg twice daily initially per indication)",
          timing: "جرعات 15-20 mg يجب تناولها مع وجبة رئيسية لضمان الامتصاص الكامل", timingEn: "15-20 mg doses MUST be taken with a main meal for full absorption",
          sideEffects: "نزيف، كدمات، دوخة خفيفة", sideEffectsEn: "Bleeding, bruising, mild dizziness",
          notes: "DOAC (مثبط Factor Xa)؛ تجنب مسكنات NSAIDs العشوائية وراقب علامات النزيف", notesEn: "Factor Xa inhibitor (DOAC); avoid unprescribed NSAIDs and monitor for bleeding signs" },
        { name: "Dabigatran (Pradaxa)", nameAr: "دابيجاتران (براداكسا)",
          dose: "110-150 mg كل 12 ساعة (حسب العمر ووظائف الكلى)", doseEn: "110-150 mg every 12 hours (age & renal adjusted)",
          timing: "تُبلع الكبسولة كاملة مع كوب ماء مع أو بدون طعام (لا تُفتح ولا تُسحق)", timingEn: "Swallow capsule whole with a full glass of water, with or without food (never open/chew)",
          sideEffects: "عسر هضم/حموضة، كدمات، نزيف", sideEffectsEn: "Dyspepsia/heartburn, bruising, bleeding",
          notes: "مثبط مباشر للثرومبين؛ يُحفظ في عبوته الأصلية بعيداً عن الرطوبة", notesEn: "Direct thrombin inhibitor; keep in original moisture-proof bottle and never break capsules" },
        { name: "Aspirin (Low-Dose 75-100 mg)", nameAr: "أسبرين (وقائي للقلب)",
          dose: "75-100 mg once daily", doseEn: "75-100 mg once daily",
          timing: "مع أو بعد الطعام لتقليل تهيج المعدة", timingEn: "With or after food to reduce gastric irritation",
          sideEffects: "تهيج معدة، حموضة، كدمات خفيفة، نزيف معدي", sideEffectsEn: "GI irritation, heartburn, mild bruising, GI bleeding",
          notes: "مضاد صفائح وقائي؛ يُفصل عن Ibuprofen بـ 30 دقيقة إلى ساعتين على الأقل إن لزم", notesEn: "Cardioprotective antiplatelet; avoid regular NSAIDs or separate Ibuprofen appropriately" },
        { name: "Clopidogrel (Plavix)", nameAr: "كلوبيدوجريل (بلافكس)",
          dose: "75 mg once daily", doseEn: "75 mg once daily",
          timing: "في نفس الوقت يومياً مع أو بدون طعام", timingEn: "Same time daily, with or without food",
          sideEffects: "كدمات سهلة، نزيف خفيف، اضطراب معدة", sideEffectsEn: "Easy bruising, mild bleeding, GI upset",
          notes: "مضاد صفائح؛ يُفضل Pantoprazole أو Famotidine بدلاً من Omeprazole لحماية المعدة", notesEn: "P2Y12 antiplatelet; Pantoprazole or Famotidine is preferred over Omeprazole for GI protection" }
    ],
    lipids: [
        { name: "Atorvastatin", nameAr: "أتورفاستاتين",
          dose: "10-80 mg once daily", doseEn: "10-80 mg once daily",
          timing: "في أي وقت (نصف عمر طويل)", timingEn: "Any time of day (long half-life)",
          sideEffects: "ألم عضلات، ارتفاع إنزيمات كبد، سكر", sideEffectsEn: "Myalgia, elevated liver enzymes, hyperglycemia",
          notes: "Statin قوي، يقلل LDL بـ 50-60%", notesEn: "Potent statin, reduces LDL by 50-60%" },
        { name: "Rosuvastatin (Crestor)", nameAr: "روزوفاستاتين",
          dose: "5-40 mg once daily", doseEn: "5-40 mg once daily",
          timing: "في أي وقت", timingEn: "Any time of day",
          sideEffects: "ألم عضلات، ارتفاع إنزيمات كبد", sideEffectsEn: "Myalgia, elevated liver enzymes",
          notes: "Statin قوي جداً، يقلل LDL بـ 60%", notesEn: "Very potent statin, reduces LDL by up to 60%" },
        { name: "Ezetimibe", nameAr: "إيزيتيميب",
          dose: "10 mg once daily", doseEn: "10 mg once daily",
          timing: "مع أو بدون طعام", timingEn: "With or without food",
          sideEffects: "غثيان، إسهال، ألم مفاصل", sideEffectsEn: "Nausea, diarrhea, joint pain",
          notes: "يقلل امتصاص الكوليسترول، يستخدم مع Statin", notesEn: "Reduces cholesterol absorption, used with statins" }
    ],
    pain: [
        { name: "Panadol (Paracetamol)", nameAr: "بنادول",
          dose: "500-1000 mg كل 4-6 ساعات (max 4g/day)", doseEn: "500-1000 mg every 4-6 hours (max 4g/day)",
          timing: "مع أو بدون طعام", timingEn: "With or without food",
          sideEffects: "نادراً طفح جلدي، سمية كبدية بجرعات عالية", sideEffectsEn: "Rarely rash; hepatotoxicity at high doses",
          notes: "آمن في الحمل، لا يسبب قرحة", notesEn: "Safe in pregnancy, does not cause peptic ulcer" },
        { name: "Brufen (Ibuprofen)", nameAr: "بروفين",
          dose: "200-400 mg كل 6-8 ساعات", doseEn: "200-400 mg every 6-8 hours",
          timing: "مع الطعام لتقليل المعدة", timingEn: "With food to reduce GI irritation",
          sideEffects: "قرحة معدة، ارتفاع ضغط، احتباس ماء", sideEffectsEn: "Peptic ulcer, hypertension, fluid retention",
          notes: "NSAID، مضاد التهاب", notesEn: "NSAID, anti-inflammatory" },
        { name: "Voltaren (Diclofenac)", nameAr: "فولتارين",
          dose: "25-50 mg كل 8 ساعات", doseEn: "25-50 mg every 8 hours",
          timing: "مع الطعام", timingEn: "With food",
          sideEffects: "قرحة، ارتفاع إنزيمات كبد، دوخة", sideEffectsEn: "Peptic ulcer, elevated liver enzymes, dizziness",
          notes: "NSAID قوي، يوجد جيل موضعي", notesEn: "Potent NSAID, also available as topical gel" }
    ],
    antibiotics: [
        { name: "Augmentin (Amoxicillin/Clavulanate)", nameAr: "أوجمنتين",
          dose: "625 mg كل 8 ساعات أو 1g كل 12 ساعة", doseEn: "625 mg every 8h or 1g every 12h",
          timing: "مع الطعام لتقليل المعدة", timingEn: "With food to reduce GI side effects",
          sideEffects: "إسهال، طفح جلدي، غثيان", sideEffectsEn: "Diarrhea, rash, nausea",
          notes: "Broad spectrum، فعال ضد البكتيريا Gram+ و Gram-", notesEn: "Broad spectrum, covers Gram+ and Gram- bacteria" },
        { name: "Zithromax (Azithromycin)", nameAr: "زيثروماكس",
          dose: "500 mg يوم 1 ثم 250 mg يومياً لـ 4 أيام", doseEn: "500 mg day 1, then 250 mg/day for 4 days",
          timing: "ساعة قبل أو ساعتين بعد الطعام", timingEn: "1 hour before or 2 hours after food",
          sideEffects: "إسهال، غثيان، طفح جلدي", sideEffectsEn: "Diarrhea, nausea, rash",
          notes: "Macrolide، جرعة يومية واحدة", notesEn: "Macrolide antibiotic, once-daily dosing" },
        { name: "Cipro (Ciprofloxacin)", nameAr: "سيبرو",
          dose: "250-750 mg كل 12 ساعة", doseEn: "250-750 mg every 12 hours",
          timing: "2 ساعة قبل أو 6 ساعات بعد مضادات الحموضة", timingEn: "2h before or 6h after antacids",
          sideEffects: "غثيان، دوخة، التهاب وتر (نادر)", sideEffectsEn: "Nausea, dizziness, tendinitis (rare)",
          notes: "Fluoroquinolone، لا يعطى للأطفال", notesEn: "Fluoroquinolone, avoid in children" },
        { name: "Doxycycline (Tetracycline)", nameAr: "دوكسيسيكلين",
          dose: "100 mg كل 12 أو 24 ساعة", doseEn: "100 mg every 12 or 24 hours",
          timing: "مع كوب ماء كامل والبقاء جالساً 30 دقيقة؛ يُفصل 2-3 ساعات عن الحديد والزنك والكالسيوم والألبان", timingEn: "With a full glass of water, stay upright 30 min; separate 2-3h from iron, zinc, calcium, and dairy",
          sideEffects: "حساسية للشمس، تهيج المريء، غثيان خفيف", sideEffectsEn: "Photosensitivity, esophageal irritation, mild nausea",
          notes: "Tetracycline؛ استخدم واقي شمس وتجنب الاستلقاء مباشرة بعد الجرعة", notesEn: "Tetracycline antibiotic; use sun protection and do not lie down right after dosing" },
        { name: "Clarithromycin (Klacid)", nameAr: "كلاريثروميسين (كلاسيد)",
          dose: "250-500 mg كل 12 ساعة", doseEn: "250-500 mg every 12 hours",
          timing: "مع أو بدون طعام كل 12 ساعة", timingEn: "With or without food every 12 hours",
          sideEffects: "طعم معدني، غثيان، إسهال، إطالة QT", sideEffectsEn: "Metallic taste, nausea, diarrhea, QT prolongation",
          notes: "مثبط قوي لـ CYP3A4/P-gp؛ راجع التداخلات مع Statins و Colchicine ومسيلات الدم قبل الاستخدام", notesEn: "Strong CYP3A4/P-gp inhibitor; check interactions with statins, colchicine, and anticoagulants" }
    ],
    gastro: [
        { name: "Omeprazole (Losec / Risek)", nameAr: "أوميبرازول (مثبط مضخة البروتون)",
          dose: "20-40 mg once daily", doseEn: "20-40 mg once daily",
          timing: "صباحاً قبل الإفطار بـ 30-60 دقيقة على معدة فارغة", timingEn: "Morning 30-60 minutes before breakfast on an empty stomach",
          sideEffects: "صداع، غازات، ومع الاستخدام الطويل: نقص B12 أو مغنيسيوم", sideEffectsEn: "Headache, flatulence; long-term use may lower B12 or magnesium",
          notes: "PPI؛ يثبط CYP2C19 لذا يُفضل تجنبه مع Clopidogrel ومراقبة B12 عند الاستخدام المزمن", notesEn: "PPI; inhibits CYP2C19 (avoid with Clopidogrel); monitor B12/Mg with prolonged use" },
        { name: "Pantoprazole (Controloc)", nameAr: "بانتوبرازول (كونترولوك)",
          dose: "20-40 mg once daily", doseEn: "20-40 mg once daily",
          timing: "صباحاً قبل الإفطار بـ 30-60 دقيقة على معدة فارغة", timingEn: "Morning 30-60 minutes before breakfast on an empty stomach",
          sideEffects: "صداع خفيف، إسهال، ومع الاستخدام الطويل: نقص B12 أو مغنيسيوم", sideEffectsEn: "Mild headache, diarrhea; prolonged use may reduce B12/magnesium",
          notes: "PPI أقل تداخلاً دوائياً (مفضل مع Clopidogrel مقارنةً بـ Omeprazole)", notesEn: "Lower CYP2C19 interaction potential; preferred PPI alongside Clopidogrel" },
        { name: "Famotidine (Pepcid)", nameAr: "فاموتيدين (بيبسيد)",
          dose: "20-40 mg once or twice daily", doseEn: "20-40 mg once or twice daily",
          timing: "قبل الوجبة بـ 15-30 دقيقة أو قبل النوم للحموضة الليلية", timingEn: "15-30 minutes before meals or at bedtime for nocturnal heartburn",
          sideEffects: "صداع خفيف، دوخة، إمساك", sideEffectsEn: "Mild headache, dizziness, constipation",
          notes: "H2 blocker سريع المفعول وقليل التداخلات الدوائية؛ تُعدل الجرعة في القصور الكلوي الشديد", notesEn: "Fast-acting H2 blocker with minimal drug interactions; adjust dose in severe renal impairment" }
    ],
    thyroid: [
        { name: "Levothyroxine (Euthyrox / Eltroxin)", nameAr: "ليفوثيروكسين (إيوثيروكس)",
          dose: "25-150 mcg يومياً (تُضبط تدريجياً حسب الوزن ونتائج TSH)", doseEn: "25-150 mcg once daily (titrated by body weight & TSH)",
          timing: "صباحاً على معدة فارغة قبل الإفطار بـ 30-60 دقيقة؛ يُفصل 4 ساعات عن الحديد والكالسيوم ومضادات الحموضة", timingEn: "Morning on an empty stomach, 30-60 min before breakfast; separate by 4h from iron, calcium, and antacids",
          sideEffects: "خفقان، تعرق، عصبية، أرق، فقدان وزن، إسهال (عند الجرعة الزائدة)", sideEffectsEn: "Palpitations, sweating, nervousness, insomnia, weight loss, diarrhea (if overdosed)",
          notes: "العلاج الأساسي لخمول الغدة الدرقية؛ يُعاد فحص TSH بعد 6-8 أسابيع من بدء العلاج أو تعديل الجرعة", notesEn: "First-line therapy for hypothyroidism; recheck TSH 6-8 weeks after initiation or any dose change" },
        { name: "Carbimazole (Neomercazole)", nameAr: "كاربيمازول (نيوميركازول)",
          dose: "5-40 mg/day (تُقلل تدريجياً للجرعة الداعمة 5-15 mg/day حسب وظائف الغدة)", doseEn: "5-40 mg/day initial, tapered to 5-15 mg/day maintenance based on thyroid panel",
          timing: "مع أو بعد الطعام في نفس الوقت يومياً", timingEn: "With or after food at the same time daily",
          sideEffects: "طفح جلدي، حكة، ألم مفاصل، نادراً نقص كريات الدم البيضاء (Agranulocytosis) أو التهاب كبد", sideEffectsEn: "Rash, pruritus, arthralgia; rarely agranulocytosis or hepatotoxicity",
          notes: "مضاد لفرط نشاط الغدة الدرقية؛ يجب إيقافه ومراجعة الطبيب فوراً عند حدوث حمى أو التهاب حلق شديد أو تقرحات فم", notesEn: "Antithyroid drug for hyperthyroidism; seek urgent CBC evaluation if fever, severe sore throat, or mouth ulcers occur" },
        { name: "Propylthiouracil (PTU)", nameAr: "بروبيل ثيوراسيل (PTU)",
          dose: "50-150 mg كل 8 ساعات (حسب شدة فرط النشاط)", doseEn: "50-150 mg every 8 hours (individualized by severity)",
          timing: "مع الطعام لتقليل اضطراب المعدة وبانتظام كل 8 ساعات", timingEn: "With food to minimize GI upset, spaced evenly every 8 hours",
          sideEffects: "غثيان، طفح جلدي، ارتفاع إنزيمات الكبد، نادراً نقص كريات الدم البيضاء", sideEffectsEn: "Nausea, skin rash, hepatotoxicity; rarely agranulocytosis",
          notes: "يُفضل في الثلث الأول من الحمل لفرط نشاط الغدة الدرقية؛ يتطلب مراقبة وظائف الكبد بانتظام", notesEn: "Preferred antithyroid agent in the 1st trimester of pregnancy; monitor liver function tests closely" }
    ],
    gout: [
        { name: "Allopurinol (Zyloric / No-Uric)", nameAr: "ألوبيورينول (زيلوريك)",
          dose: "البداية 100 mg يومياً وتُرفع تدريجياً حتى 300 mg/day (وتُعدل في القصور الكلوي)", doseEn: "Start 100 mg/day, titrate gradually up to 300 mg/day (renal adjustment required)",
          timing: "بعد الوجبة الرئيسية مع شرب 2-3 لتر ماء يومياً", timingEn: "After meals with plenty of fluids (2-3 L/day)",
          sideEffects: "طفح جلدي، غثيان، قد يثير نوبة نقرس مبدئية عند البدء، نادراً تفاعل حساسية جلدي شديد", sideEffectsEn: "Skin rash, nausea, initial gout flare on initiation; rarely severe cutaneous hypersensitivity",
          notes: "مثبط Xanthine Oxidase؛ الخط الأول لخفض اليوريك أسيد. يُوقف فوراً عند ظهور طفح جلدي، ولا يُوقف أثناء النوبة الحادة إذا كان المريض منتظماً عليه", notesEn: "Xanthine oxidase inhibitor; first-line urate-lowering therapy. Stop immediately if rash appears; do not interrupt during acute flare if already established" },
        { name: "Febuxostat (Adenuric / Feburic)", nameAr: "فيبوكسوستات (أدينوريك / فيبيوريك)",
          dose: "40-80 mg مرة واحدة يومياً", doseEn: "40-80 mg once daily",
          timing: "مع أو بدون طعام في نفس الوقت يومياً", timingEn: "With or without food, same time daily",
          sideEffects: "ارتفاع إنزيمات الكبد، غثيان، ألم مفاصل، نوبات نقرس مبدئية", sideEffectsEn: "Elevated liver enzymes, nausea, arthralgia, initial gout flares",
          notes: "بديل فعال لمن لا يتحمل Allopurinol أو في القصور الكلوي الخفيف/المتوسط؛ يُستخدم بحذر في مرضى القلب والأوعية الدموية", notesEn: "Effective alternative for Allopurinol intolerance or mild-moderate renal impairment; use cautiously in patients with cardiovascular disease" },
        { name: "Colchicine", nameAr: "كولشيسين",
          dose: "للنوبة الحادة: 1.2 mg ثم 0.6 mg بعد ساعة؛ للوقاية: 0.5-0.6 mg مرة أو مرتين يومياً", doseEn: "Acute flare: 1.2 mg then 0.6 mg 1h later; Prophylaxis: 0.5-0.6 mg once or twice daily",
          timing: "مع أو بدون طعام (مع تجنب عصير الجريب فروت)", timingEn: "With or without food (avoid grapefruit juice)",
          sideEffects: "إسهال، مغص بطني، غثيان، قيء (علامات مبكرة لزيادة الجرعة)", sideEffectsEn: "Diarrhea, abdominal cramping, nausea, vomiting (early signs of overdose/toxicity)",
          notes: "مضاد التهاب مخصص لنوبات النقرس الحادة وللوقاية عند بدء Allopurinol أو Febuxostat؛ راجع التداخلات مع Statins و Clarithromycin", notesEn: "Treats acute gout flares & prevents flares when starting urate-lowering therapy; check CYP3A4/P-gp & statin interactions" }
    ],
    vitamins: [
        { name: "Vitamin D3", nameAr: "فيتامين د3",
          dose: "1000-5000 IU/day (أو 50,000 IU أسبوعياً لحالات النقص الحاد لمدة 8 أسابيع)", doseEn: "1000-5000 IU/day (or 50,000 IU/week for 8 weeks in severe deficiency)",
          timing: "مع وجبة رئيسية تحتوي على دهون صحية", timingEn: "With a main fat-containing meal for optimal absorption",
          sideEffects: "نادراً سمية أو ارتفاع كالسيوم الدم (مع الجرعات العالية جداً لفترات طويلة)", sideEffectsEn: "Rarely toxicity or hypercalcemia (only with prolonged excessive dosing)",
          notes: "أساسي لصحة العظام والمناعة؛ يُعاد قياس 25-OH Vitamin D بعد 3 أشهر من الكورس العلاجي", notesEn: "Essential for bone health and immunity; recheck 25-OH Vitamin D after 3 months of therapy" },
        { name: "Vitamin B12 (Cyanocobalamin / Methylcobalamin)", nameAr: "فيتامين ب12",
          dose: "1000 mcg يومياً فموياً (أو حقن عضلي حسب شدة النقص)", doseEn: "1000 mcg/day oral (or IM injections for severe deficiency/malabsorption)",
          timing: "صباحاً مع أو بدون طعام", timingEn: "Morning, with or without food",
          sideEffects: "آمن جداً؛ نادراً طفح جلدي خفيف أو حكة", sideEffectsEn: "Very well tolerated; rarely mild rash or itching",
          notes: "ضروري لصحة الأعصاب وتكوين خلايا الدم؛ يُنصح بمراقبته لمرضى السكري على Metformin والنباتيين ومستخدمي PPI لفترات طويلة", notesEn: "Essential for nerve function and RBC synthesis; monitor in long-term Metformin/PPI users and vegans" },
        { name: "Iron (Ferose - Iron Polymaltose)", nameAr: "حديد (فيروز)",
          dose: "100 mg حديد عنصري مرة يومياً (أو 65-100 mg حسب شدة الأنيميا)", doseEn: "65-100 mg elemental iron once daily (depending on anemia severity)",
          timing: "مع أو بعد الطعام (يتميز بتحمل معدي أفضل من أملاح الحديد التقليدية)", timingEn: "With or after meals (better GI tolerability than traditional iron salts)",
          sideEffects: "إمساك خفيف، غثيان، تغير لون البراز للأسود (طبيعي وغير مقلق)", sideEffectsEn: "Mild constipation, nausea, dark/black stools (harmless)",
          notes: "يُفصل عن الكالسيوم ومضادات الحموضة و Levothyroxine بـ 2-4 ساعات؛ يستمر العلاج 3 أشهر بعد تحسن Hb لملء مخزون Ferritin", notesEn: "Separate by 2-4h from calcium, antacids, and Levothyroxine; continue 3 months after Hb normalizes to replete ferritin" },
        { name: "Ferrous Sulfate / Iron Bisglycinate", nameAr: "كبريتات الحديد / بيسجليسينات الحديد",
          dose: "60-65 mg حديد عنصري يومياً أو يوماً بعد يوم (Alternate-day dosing)", doseEn: "60-65 mg elemental iron daily or every other day (alternate-day dosing)",
          timing: "على معدة فارغة قبل الأكل بساعة مع فيتامين C؛ يُفصل ساعتين عن الشاي والقهوة والألبان و4 ساعات عن دواء الغدة", timingEn: "On an empty stomach 1h before meals with Vitamin C; separate 2h from tea/coffee/dairy & 4h from Levothyroxine",
          sideEffects: "إمساك، ألم معدة، غثيان، براز داكن اللون", sideEffectsEn: "Constipation, GI discomfort, nausea, dark stools",
          notes: "الجرعة يوماً بعد يوم ترفع الامتصاص وتقلل اضطرابات المعدة؛ Iron Bisglycinate خيار لطيف جداً على المعدة", notesEn: "Alternate-day dosing enhances fractional absorption & reduces GI side effects; Iron Bisglycinate is gentler on the stomach" },
        { name: "Folic Acid (Vitamin B9)", nameAr: "حمض الفوليك (فيتامين ب9)",
          dose: "400-800 mcg/day (للوقاية والحمل)، أو 1-5 mg/day لعلاج النقص", doseEn: "400-800 mcg/day (prevention/pregnancy), or 1-5 mg/day for deficiency",
          timing: "صباحاً مع أو بدون طعام", timingEn: "Morning, with or without food",
          sideEffects: "آمن جداً؛ نادراً انتفاخ أو غثيان خفيف", sideEffectsEn: "Well tolerated; rarely mild bloating or nausea",
          notes: "أساسي لعلاج Macrocytic Anemia وللوقاية من تشوهات الأنبوب العصبي؛ يجب التأكد من مستوى B12 قبل الجرعات العالية", notesEn: "Key for macrocytic anemia & neural tube defect prevention; rule out Vitamin B12 deficiency before high-dose therapy" },
        { name: "Omega-3 Fatty Acids (EPA/DHA)", nameAr: "أوميغا 3 (زيت السمك)",
          dose: "1000-2000 mg/day للصحة العامة، وحتى 4000 mg/day لخفض الدهون الثلاثية بإشراف طبي", doseEn: "1000-2000 mg/day general health; up to 4000 mg/day for hypertriglyceridemia under medical supervision",
          timing: "مع وجبة رئيسية تحتوي على دهون لتقليل التجشؤ بطعم السمك", timingEn: "With a main fat-containing meal to maximize absorption and reduce fishy aftertaste",
          sideEffects: "تجشؤ بطعم سمكي، اضطراب معدة خفيف، زيادة طفيفة في السيولة مع الجرعات العالية", sideEffectsEn: "Fishy aftertaste, mild GI upset, mild bleeding risk at high doses",
          notes: "يساعد في خفض Triglycerides ودعم صحة القلب؛ يُؤخذ بحذر ومراقبة عند الاستخدام مع مسيلات الدم مثل Warfarin أو Aspirin", notesEn: "Helps lower triglycerides and supports cardiovascular health; monitor when combined with anticoagulants or antiplatelets" },
        { name: "Calcium (Carbonate / Citrate) + Vitamin D", nameAr: "كالسيوم مع فيتامين د",
          dose: "500-600 mg كالسيوم عنصري مرة أو مرتين يومياً (بحد أقصى 500 mg للجرعة الواحدة)", doseEn: "500-600 mg elemental calcium once or twice daily (max 500 mg per single dose for absorption)",
          timing: "Calcium Carbonate مع الطعام؛ Calcium Citrate مع أو بدون طعام؛ يُفصل 2-4 ساعات عن الحديد و Levothyroxine", timingEn: "Calcium Carbonate with food; Calcium Citrate with or without food; separate 2-4h from iron and Levothyroxine",
          sideEffects: "إمساك، انتفاخ، غازات، خطر حصوات الكلى مع الإفراط", sideEffectsEn: "Constipation, bloating, gas; excess intake may increase kidney stone risk",
          notes: "أساسي لصحة العظام والوقاية من الهشاشة؛ يقلل امتصاص الحديد ومضادات الفلوروكينولون (Ciprofloxacin) إذا أُخذ معها", notesEn: "Essential for bone density & osteoporosis prevention; impairs absorption of iron and fluoroquinolones if co-administered" },
        { name: "Magnesium (Glycinate / Citrate)", nameAr: "مغنيسيوم",
          dose: "200-400 mg/day من المغنيسيوم العنصري", doseEn: "200-400 mg/day elemental magnesium",
          timing: "مساءً مع الطعام أو قبل النوم (Glycinate للعضلات والنوم، Citrate للإمساك)", timingEn: "Evening with food or at bedtime (Glycinate for muscles/sleep, Citrate for constipation)",
          sideEffects: "إسهال لين أو تقلصات بطن (أكثر مع Oxide/Citrate)", sideEffectsEn: "Loose stools or abdominal cramps (more common with Oxide/Citrate)",
          notes: "يدعم الأعصاب والعضلات ويساعد في تنشيط فيتامين د؛ يُستخدم بحذر في مرضى القصور الكلوي ويُفصل عن المضادات الحيوية", notesEn: "Supports nerve/muscle function and Vitamin D activation; use cautiously in renal impairment and separate from certain antibiotics" },
        { name: "Zinc (Gluconate / Picolinate)", nameAr: "زنك (مكمل مناعة)",
          dose: "15-30 mg عنصري يومياً (الحد الأعلى طويل الأمد 40 mg/day)", doseEn: "15-30 mg elemental zinc once daily (tolerable upper limit 40 mg/day)",
          timing: "قبل الأكل بساعة أو بعده بساعتين (أو مع وجبة خفيفة إذا سبب غثياناً)؛ يُفصل 2-6 ساعات عن المضادات الحيوية والحديد", timingEn: "1h before or 2h after meals (or with a light snack if nauseous); separate 2-6h from antibiotics and iron",
          sideEffects: "غثيان على معدة فارغة، طعم معدني، نقص نحاس مع الجرعات العالية الطويلة", sideEffectsEn: "Nausea on empty stomach, metallic taste, copper depletion with prolonged high doses",
          notes: "يدعم المناعة والتئام الجروح؛ تجنب تناوله مع Ciprofloxacin أو Doxycycline في نفس الوقت", notesEn: "Supports immunity and wound healing; separate from fluoroquinolones, tetracyclines, and high-dose iron" },
        { name: "Vitamin C (Ascorbic Acid)", nameAr: "فيتامين سي",
          dose: "500-1000 mg once daily", doseEn: "500-1000 mg once daily",
          timing: "صباحاً مع الطعام أو مع مكمل الحديد لتعزيز الامتصاص", timingEn: "Morning with food or alongside oral iron to enhance absorption",
          sideEffects: "حموضة خفيفة أو إسهال بجرعات عالية، حذر لمن لديهم حصوات أوكسالات الكلى", sideEffectsEn: "Mild GI upset/diarrhea at high doses; caution in oxalate kidney stone history",
          notes: "مضاد أكسدة ويعزز امتصاص الحديد النباتي ومكملات الحديد الفموية", notesEn: "Antioxidant that significantly boosts non-heme and oral iron absorption" },
        { name: "Potassium Chloride (KCl)", nameAr: "بوتاسيوم (مكمل)",
          dose: "حسب وصف الطبيب ونتائج الأملاح (عادة 10-40 mEq/day)", doseEn: "As prescribed per serum potassium (typically 10-40 mEq/day)",
          timing: "مع الوجبة وكوب ماء كامل لتقليل تهيج المعدة", timingEn: "With a meal and a full glass of water to prevent GI irritation",
          sideEffects: "غثيان، تهيج معدة، ارتفاع بوتاسيوم خطير عند الإفراط", sideEffectsEn: "Nausea, GI irritation, dangerous hyperkalemia if overdosed",
          notes: "يُستخدم غالباً مع مدرات البول مثل Furosemide؛ يُتجنب مع ACEI/ARBs أو Spironolactone دون متابعة مخبرية", notesEn: "Often paired with loop/thiazide diuretics; monitor closely with ACEIs, ARBs, or Spironolactone" },
        { name: "Coenzyme Q10 (CoQ10)", nameAr: "كوإنزيم كيو 10",
          dose: "100-200 mg once daily", doseEn: "100-200 mg once daily",
          timing: "مع وجبة رئيسية تحتوي على دهون (صباحاً أو ظهراً)", timingEn: "With a main fat-containing meal (morning or midday)",
          sideEffects: "آمن عموماً؛ نادراً أرق خفيف إذا أُخذ مساءً أو اضطراب معدة بسيط", sideEffectsEn: "Generally well tolerated; rarely mild insomnia if taken late or mild GI upset",
          notes: "يدعم الطاقة الخلوية وقد يفيد مستخدمي Statins؛ يُؤخذ بحذر مع Warfarin لاحتمال تقليل INR", notesEn: "Supports cellular energy and statin users; use cautiously with Warfarin as it may reduce INR" }
    ]
};

// ===== THYROID MEDICATION ADVICE (bilingual) =====
var thyroidMedicationAdvice = {
    ar: "⚠️ يجب تناول دواء الغدة (الثايروكسين) في الصباح على الريق، قبل الإفطار بـ 30 دقيقة على الأقل لضمان الامتصاص.",
    en: "⚠️ Thyroid medication (Levothyroxine) should be taken in the morning on an empty stomach, at least 30 minutes before breakfast, to ensure proper absorption."
};

// ===== PREDEFINED RESPONSES LIBRARY (bilingual) =====
var predefinedResponses = {
    diabetes: {
        ar: "القراءة تشير إلى ارتفاع ملحوظ في السكر التراكمي؛ يُنصح بمراجعة الطبيب للتأكيد الإكلينيكي وتقييم خطة المتابعة أو العلاج.",
        en: "Reading indicates notably elevated HbA1c; physician consultation is advised for clinical confirmation and treatment review."
    },
    lipids: {
        ar: "مستوى الكوليسترول الضار مرتفع، يجب مناقشة ذلك مع الطبيب لحماية القلب.",
        en: "LDL cholesterol is elevated. Discuss this with your physician to protect your cardiovascular health."
    },
    anemia: {
        ar: "مؤشرات الدم تشير لاحتمالية وجود أنيميا، يرجى استشارة الطبيب للفحص السريري.",
        en: "Blood indicators suggest possible anemia. Please consult a physician for clinical evaluation."
    },
    metformin: {
        ar: "يُؤخذ بعد الوجبة الرئيسية. قد يسبب اضطراباً معوياً بسيطاً في البداية.",
        en: "Take after the main meal. Mild gastrointestinal discomfort may occur initially."
    },
    general: {
        ar: "تذكر: هذا التطبيق مساعد إكلينيكي ولا يغني عن استشارة الطبيب المختص.",
        en: "Reminder: This app is a clinical assistant and does not replace consultation with a qualified physician."
    }
};

var PATIENT_REC_LABEL = { ar: "💬 توصية للمريض:", en: "💬 Patient Recommendation:" };

function showPredefinedResponse(key) {
    const entry = predefinedResponses[key];
    if (!entry) return '';
    const text  = entry[currentLang] || entry.ar;
    const label = PATIENT_REC_LABEL[currentLang] || PATIENT_REC_LABEL.ar;
    return `<div class="predefined-response"><strong>${label}</strong><br>${text}</div>`;
}


// ===== UNIFIED GENDER-SPECIFIC REFERENCE RANGES =====
// Clinical baseline assumptions:
// - Hemoglobin: WHO adult non-pregnant sea-level anemia cutoffs (<13.0 g/dL males, <12.0 g/dL females);
//   borderline-low zone (13.0–13.4 males, 12.0–12.4 females) accounts for lab reference variability.
// - Ferritin: WHO adult depleted iron stores (<15 ng/mL), low/borderline stores (15–29 ng/mL),
//   adequate stores (30–300 ng/mL males, 30–200 ng/mL females); interpret with CBC & inflammatory context.
function isUsingDefaultGender(preferUricSelect) {
    const sessionGender = (userGender === 'male' || userGender === 'female')
        ? userGender
        : (typeof _safeStorageGet === 'function' ? _safeStorageGet('session', 'pharmGender', null) : null);
    if (sessionGender === 'male' || sessionGender === 'female') return false;
    const uricSel = (typeof document !== 'undefined') ? document.getElementById('uricGender') : null;
    if (preferUricSelect && uricSel && uricSel.dataset && uricSel.dataset.userSelected === 'true' && (uricSel.value === 'male' || uricSel.value === 'female')) {
        return false;
    }
    return true;
}

function getDefaultGenderNoticeText(isEn) {
    return isEn
        ? 'Gender: Not specified — default: Male (reference ranges and calculations use the default Male assumption until explicitly specified).'
        : 'الجنس: غير محدد — الافتراضي: ذكر (تُطبَّق النطاقات المرجعية والحسابات على الافتراضي ذكر حتى يتم تحديد الجنس صراحةً).';
}

function buildDefaultGenderNoticeHtml(isEn, forPrint, compact) {
    const msg = getDefaultGenderNoticeText(isEn);
    if (forPrint) {
        const align = isEn ? 'left' : 'right';
        return `<div class="report-default-gender-note" style="margin:0 0 12px 0;padding:9px 12px;background:#fffbeb;border:1px solid #f59e0b;border-${align}:4px solid #d97706;border-radius:8px;font-size:12.5px;color:#92400e;text-align:${align};line-height:1.55;">⚠️ ${_escHtml(msg)}</div>`;
    }
    const btnHtml = compact
        ? ''
        : `<button type="button" class="default-gender-btn" onclick="checkGenderOnLoad(true)">${_escHtml(isEn ? '👤 Select Gender' : '👤 تحديد الجنس')}</button>`;
    return `<div class="default-gender-notice report-default-gender-note" style="${compact ? 'margin-bottom:10px;padding:8px 12px;font-size:0.82rem;' : ''}"><span>⚠️ ${_escHtml(msg)}</span>${btnHtml}</div>`;
}

function syncDefaultGenderNotices() {
    const banner = (typeof document !== 'undefined') ? document.getElementById('defaultGenderNotice') : null;
    if (!banner) return;
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const activeMod = (document.body && document.body.dataset && document.body.dataset.activeModule) || 'dashboard';
    // On Home, the compact inline #homeGenderBar already prompts cleanly without duplicating a second amber banner
    if (isUsingDefaultGender(false) && activeMod !== 'dashboard') {
        banner.style.display = 'flex';
        banner.innerHTML = `<span>⚠️ ${_escHtml(getDefaultGenderNoticeText(isEn))}</span><button type="button" class="default-gender-btn" onclick="checkGenderOnLoad(true)">${_escHtml(isEn ? '👤 Select Gender' : '👤 تحديد الجنس')}</button>`;
    } else {
        banner.style.display = 'none';
        banner.innerHTML = '';
    }
}

function syncHomeGenderBar() {
    const bar = (typeof document !== 'undefined') ? document.getElementById('homeGenderBar') : null;
    const maleBtn = (typeof document !== 'undefined') ? document.getElementById('homeGenderMaleBtn') : null;
    const femaleBtn = (typeof document !== 'undefined') ? document.getElementById('homeGenderFemaleBtn') : null;
    const promptEl = (typeof document !== 'undefined') ? document.getElementById('homeGenderPrompt') : null;
    const hasGender = (userGender === 'male' || userGender === 'female');
    if (bar) bar.classList.toggle('is-selected', hasGender);
    if (maleBtn) {
        const isMale = userGender === 'male';
        maleBtn.classList.toggle('active', isMale);
        maleBtn.setAttribute('aria-pressed', isMale ? 'true' : 'false');
    }
    if (femaleBtn) {
        const isFemale = userGender === 'female';
        femaleBtn.classList.toggle('active', isFemale);
        femaleBtn.setAttribute('aria-pressed', isFemale ? 'true' : 'false');
    }
    if (promptEl) {
        const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
        if (hasGender) {
            promptEl.textContent = isEn
                ? (userGender === 'female' ? 'Ranges set for Female' : 'Ranges set for Male')
                : (userGender === 'female' ? 'النطاقات مخصصة لـ أنثى' : 'النطاقات مخصصة لـ ذكر');
        } else {
            promptEl.textContent = isEn
                ? (promptEl.dataset.en || 'Select gender to personalize reference ranges')
                : (promptEl.dataset.ar || 'اختر الجنس لتخصيص النطاقات المرجعية');
        }
    }
}

function togglePatientNameChip(forceOpen) {
    const wrap = (typeof document !== 'undefined') ? document.getElementById('patientNameInputWrap') : null;
    const btn = (typeof document !== 'undefined') ? document.getElementById('patientNameChipBtn') : null;
    const input = (typeof document !== 'undefined') ? document.getElementById('reportPatientName') : null;
    if (!wrap) return;
    const nextOpen = (typeof forceOpen === 'boolean') ? forceOpen : wrap.hasAttribute('hidden');
    if (nextOpen) {
        wrap.removeAttribute('hidden');
        if (btn) btn.setAttribute('aria-expanded', 'true');
        if (input && typeof input.focus === 'function') setTimeout(() => input.focus(), 40);
    } else {
        wrap.setAttribute('hidden', '');
        if (btn) btn.setAttribute('aria-expanded', 'false');
    }
}

function syncPatientNameChipUI(forceCollapse) {
    const btn = (typeof document !== 'undefined') ? document.getElementById('patientNameChipBtn') : null;
    const lbl = (typeof document !== 'undefined') ? document.getElementById('patientNameChipLabel') : null;
    const wrap = (typeof document !== 'undefined') ? document.getElementById('patientNameInputWrap') : null;
    const input = (typeof document !== 'undefined') ? document.getElementById('reportPatientName') : null;
    const name = input ? String(input.value || '').replace(/\s+/g, ' ').trim() : '';
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    if (btn) btn.classList.toggle('has-name', name.length > 0);
    if (lbl) {
        lbl.textContent = name.length > 0
            ? name
            : (isEn ? '+ Patient Name' : '+ اسم المريض');
    }
    if (forceCollapse && wrap) {
        wrap.setAttribute('hidden', '');
        if (btn) btn.setAttribute('aria-expanded', 'false');
    }
}

function getEffectiveGender(preferUricSelect) {
    // Always prefer active session/profile gender automatically once selected (avoids redundant Uric Acid re-prompts)
    const sessionGender = (userGender === 'male' || userGender === 'female')
        ? userGender
        : (typeof _safeStorageGet === 'function' ? _safeStorageGet('session', 'pharmGender', null) : null);
    if (sessionGender === 'male' || sessionGender === 'female') return sessionGender;

    // Only fall back to #uricGender when session/profile gender is unset
    const uricSel = document.getElementById('uricGender');
    if (uricSel && (uricSel.value === 'male' || uricSel.value === 'female')) return uricSel.value;
    return 'male';
}

function syncHormoneGenderUI() {
    const psaGroup = document.getElementById('hormonePSAGroup');
    const psaNote = document.getElementById('hormonePSAFemaleNote');
    const isFemale = getEffectiveGender(false) === 'female';
    if (psaGroup) psaGroup.style.display = isFemale ? 'none' : '';
    if (psaNote) psaNote.style.display = isFemale ? 'block' : 'none';
}

function syncUricGenderUI() {
    const group = document.getElementById('uricGenderGroup');
    const sel = document.getElementById('uricGender');
    const note = document.getElementById('uricGenderAutoNote');
    const sessionGender = (userGender === 'male' || userGender === 'female')
        ? userGender
        : (typeof _safeStorageGet === 'function' ? _safeStorageGet('session', 'pharmGender', null) : null);
    const hasSessionGender = sessionGender === 'male' || sessionGender === 'female';
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    syncHormoneGenderUI();

    if (hasSessionGender) {
        if (sel) sel.value = sessionGender;
        if (group) group.style.display = 'none';
        if (note) {
            const r = getGenderRanges(sessionGender).uric;
            const gLabel = sessionGender === 'female'
                ? (isEn ? 'Female' : 'أنثى')
                : (isEn ? 'Male' : 'ذكر');
            note.style.display = 'block';
            note.innerHTML = isEn
                ? `👤 Active profile gender: <strong>${gLabel}</strong> — Uric Acid reference range <span dir="ltr" style="unicode-bidi:isolate;">(${r.rangeText} mg/dL)</span> applied automatically.`
                : `👤 جنس الجلسة المحدّد: <strong>${gLabel}</strong> — يتم تطبيق النطاق المرجعي لليوريك أسيد <span dir="ltr" style="unicode-bidi:isolate;">(${r.rangeText} mg/dL)</span> تلقائياً.`;
        }
    } else {
        if (group) group.style.display = '';
        if (note) {
            if (isUsingDefaultGender(true)) {
                const r = getGenderRanges('male').uric;
                note.style.display = 'block';
                note.innerHTML = isEn
                    ? `⚠️ Gender not specified — defaulting to <strong>Male</strong> reference range <span dir="ltr" style="unicode-bidi:isolate;">(${r.rangeText} mg/dL)</span> until explicitly selected above.`
                    : `⚠️ لم يتم تحديد الجنس — يتم تطبيق النطاق الافتراضي <strong>(ذكر)</strong> <span dir="ltr" style="unicode-bidi:isolate;">(${r.rangeText} mg/dL)</span> حتى يتم تحديد الجنس أعلاه.`;
            } else {
                note.style.display = 'none';
                note.innerHTML = '';
            }
        }
    }
    syncDefaultGenderNotices();
}

function getGenderRanges(gender) {
    const isMale = (gender || getEffectiveGender(false)) === 'male';
    const base = LAB_GENDER_RANGES[isMale ? 'male' : 'female'];
    return {
        isMale,
        hb:         { ...base.hb },
        hct:        { ...base.hct },
        hdl:        { ...base.hdl },
        rbc:        { ...base.rbc },
        ferritin:   { ...base.ferritin },
        uric:         { ...base.uric },
        creatinine:   { ...base.creatinine },
        prolactin:    { ...base.prolactin },
        testosterone: { ...base.testosterone }
    };
}

// ===== SHARED CLINICAL TIER EVALUATORS (Synchronize Badges, Gauges, Full Analysis & Reports) =====
function evaluateLdlStatus(ldl) {
    const tiers = LAB_CLINICAL_THRESHOLDS.ldl.tiers;
    for (let i = 0; i < tiers.length; i++) {
        const t = tiers[i];
        if (t.minInclusive === null || ldl >= t.minInclusive) {
            return { status: t.status, color: t.color, ar: t.ar, en: t.en };
        }
    }
    const last = tiers[tiers.length - 1];
    return { status: last.status, color: last.color, ar: last.ar, en: last.en };
}

function evaluateDiabetesStatus(kind, value) {
    const key = kind === 'fbs' ? 'fbs' : (kind === 'hba1c' ? 'hba1c' : 'rbs');
    const tiers = LAB_CLINICAL_THRESHOLDS.diabetes[key].tiers;
    for (let i = 0; i < tiers.length; i++) {
        const t = tiers[i];
        if (t.minInclusive === null || value >= t.minInclusive) {
            return { status: t.status, color: t.color, tier: t.tier, ar: t.ar, en: t.en };
        }
    }
    const last = tiers[tiers.length - 1];
    return { status: last.status, color: last.color, tier: last.tier, ar: last.ar, en: last.en };
}

function evaluateFerritinStatus(ferritin, ranges) {
    const r = (ranges && ranges.ferritin) ? ranges.ferritin : getGenderRanges(getEffectiveGender(false)).ferritin;
    const tiers = LAB_CLINICAL_THRESHOLDS.ferritin.tiers;
    const t = ferritin < r.danger
        ? tiers.depleted
        : (ferritin < r.warning ? tiers.borderline : (ferritin > r.max ? tiers.elevated : tiers.adequate));
    return { status: t.status, color: t.color, tier: t.tier, ar: t.ar, en: t.en };
}

function evaluateMcvStatus(mcv, hb, ferritin, ranges) {
    const r = ranges || getGenderRanges(getEffectiveGender(false));
    const cfg = LAB_CLINICAL_THRESHOLDS.mcv;
    const hbNum = typeof hb === 'number' ? hb : parseFloat(hb);
    const ferNum = typeof ferritin === 'number' ? ferritin : parseFloat(ferritin);
    const hbOk = isNaN(hbNum) || hbNum >= r.hb.danger;
    const ferOk = isNaN(ferNum) || ferNum >= r.ferritin.warning;

    if (mcv < cfg.microcyticCutoff) {
        const t = cfg.tiers.microcytic;
        return { status: t.status, color: t.color, tier: t.tier, isIsolatedMild: false, ar: t.ar, en: t.en };
    }
    if (mcv < cfg.mildMicrocyticCutoff) {
        const t = cfg.tiers.mild_microcytic;
        return { status: t.status, color: t.color, tier: t.tier, isIsolatedMild: hbOk && ferOk, ar: t.ar, en: t.en };
    }
    if (mcv > cfg.macrocyticCutoff) {
        const t = cfg.tiers.macrocytic;
        return { status: t.status, color: t.color, tier: t.tier, isIsolatedMild: false, ar: t.ar, en: t.en };
    }
    const t = cfg.tiers.normocytic;
    return { status: t.status, color: t.color, tier: t.tier, isIsolatedMild: false, ar: t.ar, en: t.en };
}

var INPUT_BADGE_MAP = {
    lipidTotal: 'totalCholesterol',
    lipidLDL: 'ldl',
    lipidHDL: 'hdl',
    lipidTG: 'tg',
    diabetesFBS: 'fbs',
    diabetesHbA1c: 'hba1c',
    diabetesRBS: 'rbs',
    anemiaHb: 'hb',
    anemiaHct: 'hct',
    anemiaRBC: 'rbc',
    anemiaMCV: 'mcv',
    anemiaMCH: 'mch',
    anemiaMCHC: 'mchc',
    anemiaRDW: 'rdw',
    anemiaWBC: 'wbc',
    anemiaPLT: 'plt',
    anemiaFerritin: 'ferritin',
    anemiaIron: 'serumIron',
    uricValue: 'uric',
    thyroidTSH: 'tsh',
    thyroidT4: 'ft4',
    vitaminD: 'vitaminD',
    vitaminB12: 'vitaminB12',
    mineralMg: 'magnesium',
    chemSodium: 'sodium',
    chemPotassium: 'potassium',
    chemBUN: 'bun',
    chemCreatinine: 'creatinine',
    chemALT: 'alt',
    chemAST: 'ast',
    chemAlbumin: 'albumin',
    chemCRP: 'crp',
    anemiaMPV: 'mpv',
    anemiaANC: 'anc',
    anemiaALC: 'alc',
    anemiaMonocytes: 'monocytes',
    anemiaEosinophils: 'eosinophils',
    anemiaBasophils: 'basophils',
    hormoneProlactin: 'prolactin',
    hormonePSA: 'psa',
    hormoneTestosterone: 'testosterone'
};

// ===== STATUS BADGE GENERATOR =====
function getStatusBadge(value, type) {
    if (value === null || value === undefined || value === '' || isNaN(value)) return '';

    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const lbl = (ar, en) => isEn ? en : ar;

    let status = 'normal';
    let text = lbl('طبيعي', 'Normal');

    switch(type) {
        // LIPIDS
        case 'totalCholesterol': {
            const t = LAB_CLINICAL_THRESHOLDS.totalCholesterol;
            if (value >= t.dangerHigh) { status = 'danger'; text = lbl('مرتفع جداً', 'Very High'); }
            else if (value >= t.warningHigh) { status = 'warning'; text = lbl('حدودي مرتفع', 'Borderline High'); }
            break;
        }
        case 'ldl': {
            const ev = evaluateLdlStatus(value);
            status = ev.status;
            text = lbl(ev.ar, ev.en);
            break;
        }
        case 'hdl': {
            const hdlR = getGenderRanges(getEffectiveGender(false)).hdl;
            if (value < hdlR.min) { status = 'danger'; text = lbl('منخفض', 'Low'); }
            else if (value < hdlR.optimal) { status = 'normal'; text = lbl('مقبول', 'Acceptable'); }
            else { status = 'normal'; text = lbl('مثالي', 'Optimal'); }
            break;
        }
        case 'tg': {
            const t = LAB_CLINICAL_THRESHOLDS.tg;
            if (value >= t.veryHigh) { status = 'danger'; text = lbl('مرتفع جداً', 'Very High'); }
            else if (value >= t.high) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            else if (value >= t.borderlineHigh) { status = 'warning'; text = lbl('حدودي', 'Borderline'); }
            break;
        }

        // DIABETES (unified single-reading screening wording)
        case 'fbs':
        case 'hba1c':
        case 'rbs': {
            const ev = evaluateDiabetesStatus(type, value);
            status = ev.status;
            text = lbl(ev.ar, ev.en);
            break;
        }

        // CBC & IRON STORES (unified gender-specific thresholds matching analyzeAnemia)
        case 'hb': {
            const r = getGenderRanges(getEffectiveGender(false)).hb;
            if (value < r.danger) { status = 'danger'; text = lbl('منخفض — أنيميا', 'Low — Anemia'); }
            else if (value < r.warning) { status = 'warning'; text = lbl('حدودي منخفض', 'Borderline Low'); }
            break;
        }
        case 'hct': {
            const r = getGenderRanges(getEffectiveGender(false)).hct;
            if (value < r.danger) { status = 'danger'; text = lbl('منخفض', 'Low'); }
            else if (value > r.max) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            break;
        }
        case 'rbc': {
            const r = getGenderRanges(getEffectiveGender(false)).rbc;
            if (value < r.min) { status = 'danger'; text = lbl('منخفض', 'Low'); }
            else if (value > r.max) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            break;
        }
        case 'mcv': {
            const mcvEv = evaluateMcvStatus(value);
            status = mcvEv.status;
            text = lbl(mcvEv.ar, mcvEv.en);
            break;
        }
        case 'mch': {
            const t = LAB_CLINICAL_THRESHOLDS.mch;
            if (value < t.low) { status = value < t.dangerLow ? 'danger' : 'warning'; text = lbl('منخفض (Hypochromic)', 'Low (Hypochromic)'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع (Hyperchromic)', 'High (Hyperchromic)'); }
            break;
        }
        case 'mchc': {
            const t = LAB_CLINICAL_THRESHOLDS.mchc;
            if (value < t.low) { status = value < t.dangerLow ? 'danger' : 'warning'; text = lbl('منخفض (Hypochromic)', 'Low (Hypochromic)'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            break;
        }
        case 'rdw': {
            const t = LAB_CLINICAL_THRESHOLDS.rdw;
            if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع (Anisocytosis)', 'Elevated (Anisocytosis)'); }
            else if (value < t.low) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            break;
        }
        case 'wbc': {
            const t = LAB_CLINICAL_THRESHOLDS.wbc;
            if (value < t.low) { status = 'danger'; text = lbl('منخفض — نقص كريات بيضاء (Leukopenia)', 'Low — Leukopenia'); }
            else if (value > t.high) { status = 'danger'; text = lbl('مرتفع — زيادة كريات بيضاء (Leukocytosis)', 'High — Leukocytosis'); }
            break;
        }
        case 'plt': {
            const t = LAB_CLINICAL_THRESHOLDS.plt;
            if (value < t.low) { status = 'danger'; text = lbl('منخفض — نقص صفائح (Thrombocytopenia)', 'Low — Thrombocytopenia'); }
            else if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع — زيادة صفائح (Thrombocytosis)', 'High — Thrombocytosis'); }
            break;
        }
        case 'ferritin': {
            const ev = evaluateFerritinStatus(value, getGenderRanges(getEffectiveGender(false)));
            status = ev.status;
            text = lbl(ev.ar, ev.en);
            break;
        }

        // URIC ACID (unified gender-specific thresholds matching analyzeUric)
        case 'uric': {
            const r = getGenderRanges(getEffectiveGender(true)).uric;
            if (value > r.max) { status = 'danger'; text = lbl('مرتفع', 'High'); }
            else if (value < r.min) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            break;
        }

        // THYROID
        case 'tsh': {
            const t = LAB_CLINICAL_THRESHOLDS.tsh;
            if (value > t.high) { status = 'danger'; text = lbl('خمول', 'Hypothyroid'); }
            else if (value < t.low) { status = 'warning'; text = lbl('نشاط', 'Hyperthyroid'); }
            break;
        }
        case 'ft4': {
            const t = LAB_CLINICAL_THRESHOLDS.ft4;
            if (value < t.low) { status = 'danger'; text = lbl('منخفض', 'Low'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            break;
        }

        // VITAMINS & MINERALS
        case 'vitaminD': {
            const t = LAB_CLINICAL_THRESHOLDS.vitaminD;
            if (value < t.severeLow) { status = 'danger'; text = lbl('نقص حاد', 'Severe Deficiency'); }
            else if (value < t.insufficientLow) { status = 'warning'; text = lbl('غير كافٍ', 'Insufficient'); }
            break;
        }
        case 'vitaminB12': {
            const t = LAB_CLINICAL_THRESHOLDS.vitaminB12;
            if (value < t.low) { status = 'danger'; text = lbl('منخفض — نقص B12', 'Low — Deficiency'); }
            else if (value < t.borderlineLow) { status = 'warning'; text = lbl('حدودي منخفض', 'Borderline Low'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع', 'Elevated'); }
            break;
        }
        case 'magnesium': {
            const t = LAB_CLINICAL_THRESHOLDS.magnesium;
            if (value < t.low) { status = value < t.dangerLow ? 'danger' : 'warning'; text = lbl('منخفض (Hypomagnesemia)', 'Low (Hypomagnesemia)'); }
            else if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع (Hypermagnesemia)', 'High (Hypermagnesemia)'); }
            break;
        }
        case 'serumIron': {
            const t = LAB_CLINICAL_THRESHOLDS.serumIron;
            if (value < t.low) { status = value < t.dangerLow ? 'danger' : 'warning'; text = lbl('منخفض', 'Low'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            break;
        }

        // RENAL, LIVER & ELECTROLYTES
        case 'sodium': {
            const t = LAB_CLINICAL_THRESHOLDS.sodium;
            if (value < t.low) { status = value < t.dangerLow ? 'danger' : 'warning'; text = lbl('منخفض (Hyponatremia)', 'Low (Hyponatremia)'); }
            else if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع (Hypernatremia)', 'High (Hypernatremia)'); }
            break;
        }
        case 'potassium': {
            const t = LAB_CLINICAL_THRESHOLDS.potassium;
            if (value < t.low) { status = value < t.dangerLow ? 'danger' : 'warning'; text = lbl('منخفض (Hypokalemia)', 'Low (Hypokalemia)'); }
            else if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع (Hyperkalemia)', 'High (Hyperkalemia)'); }
            break;
        }
        case 'bun': {
            const t = LAB_CLINICAL_THRESHOLDS.bun;
            if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع', 'Elevated'); }
            else if (value < t.low) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            break;
        }
        case 'creatinine': {
            const r = getGenderRanges(getEffectiveGender(false)).creatinine;
            if (value > r.markedHigh) { status = 'danger'; text = lbl('مرتفع بشكل ملحوظ', 'Markedly Elevated'); }
            else if (value > r.max) { status = 'warning'; text = lbl('مرتفع', 'Elevated'); }
            else if (value < r.lowWarn) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            break;
        }
        case 'alt': {
            const t = LAB_CLINICAL_THRESHOLDS.alt;
            if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع', 'Elevated'); }
            break;
        }
        case 'ast': {
            const t = LAB_CLINICAL_THRESHOLDS.ast;
            if (value > t.high) { status = value > t.dangerHigh ? 'danger' : 'warning'; text = lbl('مرتفع', 'Elevated'); }
            break;
        }
        case 'albumin': {
            const t = LAB_CLINICAL_THRESHOLDS.albumin;
            if (value < t.dangerLow) { status = 'danger'; text = lbl('منخفض بشكل ملحوظ (Hypoalbuminemia)', 'Markedly Low (Hypoalbuminemia)'); }
            else if (value < t.low) { status = 'warning'; text = lbl('منخفض (Hypoalbuminemia)', 'Low (Hypoalbuminemia)'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع', 'Elevated'); }
            break;
        }
        case 'crp': {
            const t = LAB_CLINICAL_THRESHOLDS.crp;
            if (value > t.dangerHigh) { status = 'danger'; text = lbl('مرتفع (مؤشر التهاب)', 'Elevated (Inflammation)'); }
            else if (value >= t.borderlineHigh) { status = 'warning'; text = lbl('حدودي / مرتفع قليلاً', 'Borderline / Mildly Elevated'); }
            break;
        }

        // MPV & ABSOLUTE WBC DIFFERENTIAL
        case 'mpv': {
            const t = LAB_CLINICAL_THRESHOLDS.mpv;
            if (value < t.low) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            break;
        }
        case 'anc': {
            const t = LAB_CLINICAL_THRESHOLDS.anc;
            if (value < t.severeLow) { status = 'danger'; text = lbl('نقص عدلات شديد (< 0.5)', 'Severe Neutropenia (< 0.5)'); }
            else if (value < t.low) { status = 'danger'; text = lbl('نقص العدلات (Neutropenia)', 'Low — Neutropenia'); }
            else if (value > t.high) { status = value > t.markedHigh ? 'danger' : 'warning'; text = lbl('مرتفع (Neutrophilia)', 'High (Neutrophilia)'); }
            break;
        }
        case 'alc': {
            const t = LAB_CLINICAL_THRESHOLDS.alc;
            if (value < t.low) { status = 'warning'; text = lbl('منخفض (Lymphopenia)', 'Low (Lymphopenia)'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع (Lymphocytosis)', 'High (Lymphocytosis)'); }
            break;
        }
        case 'monocytes': {
            const t = LAB_CLINICAL_THRESHOLDS.monocytes;
            if (value < t.low) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            else if (value > t.high) { status = 'warning'; text = lbl('مرتفع (Monocytosis)', 'High (Monocytosis)'); }
            break;
        }
        case 'eosinophils': {
            const t = LAB_CLINICAL_THRESHOLDS.eosinophils;
            if (value > t.high) { status = value > t.markedHigh ? 'danger' : 'warning'; text = lbl('مرتفع (Eosinophilia)', 'High (Eosinophilia)'); }
            break;
        }
        case 'basophils': {
            const t = LAB_CLINICAL_THRESHOLDS.basophils;
            if (value > t.high) { status = 'warning'; text = lbl('مرتفع (Basophilia)', 'High (Basophilia)'); }
            break;
        }

        // ENDOCRINE & HORMONES
        case 'prolactin': {
            const r = getGenderRanges(getEffectiveGender(false)).prolactin;
            if (value > r.max) { status = value > r.max * 2 ? 'danger' : 'warning'; text = lbl('مرتفع (Hyperprolactinemia)', 'High (Hyperprolactinemia)'); }
            else if (value < r.min) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            break;
        }
        case 'psa': {
            if (getEffectiveGender(false) === 'female') {
                status = 'normal';
                text = lbl('غير منطبق (خاص بالذكور)', 'N/A (Male-specific)');
            } else {
                const t = LAB_CLINICAL_THRESHOLDS.psa;
                if (value > t.highAlert) { status = 'danger'; text = lbl('مرتفع جداً (> 10)', 'Markedly Elevated (> 10)'); }
                else if (value >= t.normalMax) { status = 'warning'; text = lbl('مرتفع (≥ 4.0 — يتطلب تقييماً)', 'Elevated (≥ 4.0 — Evaluate)'); }
            }
            break;
        }
        case 'testosterone': {
            const r = getGenderRanges(getEffectiveGender(false)).testosterone;
            if (value < r.min) { status = 'warning'; text = lbl('منخفض', 'Low'); }
            else if (value > r.max) { status = 'warning'; text = lbl('مرتفع', 'High'); }
            break;
        }
    }

    return `<span class="status-badge ${status}">${text}</span>`;
}

// ===== UNIFIED LAB UNIT PREFERENCES, CONVERSION & READER =====
var LAB_UNIT_PREFS_STORAGE_KEY = 'pharmd_unit_prefs';

function getLabFieldUnitSpec(fieldId) {
    if (typeof LAB_UNIT_SYSTEM === 'undefined' || !LAB_UNIT_SYSTEM) return null;
    return LAB_UNIT_SYSTEM[fieldId] || null;
}

function getLabFieldActiveUnit(fieldId) {
    const spec = getLabFieldUnitSpec(fieldId);
    if (!spec) return '';
    const sel = (typeof document !== 'undefined') ? document.getElementById(fieldId + 'Unit') : null;
    const val = sel ? String(sel.value || '') : '';
    if (val && spec.options.some(o => o.unit === val)) return val;
    return spec.canonicalUnit;
}

function _roundByDecimals(val, decimals) {
    const d = typeof decimals === 'number' ? decimals : 2;
    const m = Math.pow(10, d);
    return Math.round(val * m) / m;
}

function convertLabValueBetweenUnits(fieldId, value, fromUnit, toUnit) {
    const num = Number(value);
    if (!Number.isFinite(num)) return NaN;
    if (!fromUnit || !toUnit || fromUnit === toUnit) return num;
    const spec = getLabFieldUnitSpec(fieldId);
    if (!spec || !Array.isArray(spec.options)) return num;
    const fromOpt = spec.options.find(o => o.unit === fromUnit);
    const toOpt = spec.options.find(o => o.unit === toUnit);
    if (!fromOpt || !toOpt) return num;
    const directKey = `${fromUnit}->${toUnit}`;
    if (spec.directFactors && Number.isFinite(spec.directFactors[directKey])) {
        return _roundByDecimals(num * spec.directFactors[directKey], toOpt.decimals);
    }
    const canonical = num * fromOpt.toCanonicalFactor;
    return _roundByDecimals(canonical * toOpt.fromCanonicalFactor, toOpt.decimals);
}

function convertLabValueToCanonical(fieldId, value, fromUnit) {
    const spec = getLabFieldUnitSpec(fieldId);
    const num = Number(value);
    if (!spec || !Number.isFinite(num)) {
        return { value: num, canonicalUnit: spec ? spec.canonicalUnit : '', converted: false };
    }
    if (!fromUnit || fromUnit === spec.canonicalUnit) {
        return { value: num, canonicalUnit: spec.canonicalUnit, converted: false };
    }
    const opt = spec.options.find(o => o.unit === fromUnit);
    if (!opt) {
        return { value: num, canonicalUnit: spec.canonicalUnit, converted: false };
    }
    const canonOpt = spec.options.find(o => o.unit === spec.canonicalUnit);
    const dec = canonOpt ? canonOpt.decimals : 2;
    return {
        value: _roundByDecimals(num * opt.toCanonicalFactor, dec),
        canonicalUnit: spec.canonicalUnit,
        converted: true,
        fromUnit,
        originalValue: num
    };
}

function loadLabUnitPreferences() {
    const prefs = {};
    try {
        const raw = _safeStorageGet('local', LAB_UNIT_PREFS_STORAGE_KEY, null);
        if (!raw) return prefs;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            Object.keys(parsed).forEach(fid => {
                const spec = getLabFieldUnitSpec(fid);
                const unit = parsed[fid];
                if (spec && typeof unit === 'string' && spec.options.some(o => o.unit === unit)) {
                    prefs[fid] = unit;
                }
            });
        }
    } catch (e) {}
    return prefs;
}

function saveLabUnitPreference(fieldId, unit) {
    const spec = getLabFieldUnitSpec(fieldId);
    if (!spec || typeof unit !== 'string' || !spec.options.some(o => o.unit === unit)) return false;
    // Strictly persist ONLY unit strings (never numeric/patient values)
    const prefs = loadLabUnitPreferences();
    prefs[fieldId] = unit;
    return _safeStorageSet('local', LAB_UNIT_PREFS_STORAGE_KEY, JSON.stringify(prefs));
}

function applySavedLabUnitPreferences() {
    if (typeof LAB_UNIT_SYSTEM === 'undefined' || !LAB_UNIT_SYSTEM) return;
    const prefs = loadLabUnitPreferences();
    Object.keys(LAB_UNIT_SYSTEM).forEach(fid => {
        const sel = document.getElementById(fid + 'Unit');
        if (!sel) return;
        const spec = LAB_UNIT_SYSTEM[fid];
        const chosen = prefs[fid] && spec.options.some(o => o.unit === prefs[fid]) ? prefs[fid] : spec.canonicalUnit;
        sel.value = chosen;
        sel.dataset.activeUnit = chosen;
        updateLabUnitEquivalentDisplay(fid);
    });
}

// Externalized to ./js/ocr.js (isFieldUnitUnread, isFieldUnitUnverifiedBlocked, syncLabUnitSelectWarningState, buildSuggestedUnitConvertBtnHtml, buildUnitBlockedNoticeHtml)

function syncLabUnitSelectToCanonicalDomOnly(fieldId) {
    const spec = getLabFieldUnitSpec(fieldId);
    if (!spec || typeof document === 'undefined') return;
    const sel = document.getElementById(fieldId + 'Unit');
    if (sel) {
        sel.value = spec.canonicalUnit;
        sel.dataset.activeUnit = spec.canonicalUnit;
    }
    updateLabUnitEquivalentDisplay(fieldId);
    syncLabUnitSelectWarningState(fieldId);
}

function updateLabUnitEquivalentDisplay(fieldId) {
    const spec = getLabFieldUnitSpec(fieldId);
    const equivEl = (typeof document !== 'undefined') ? document.getElementById(fieldId + 'UnitEquiv') : null;
    const el = (typeof document !== 'undefined') ? document.getElementById(fieldId) : null;
    if (!spec || !equivEl || !el) return;
    const activeUnit = getLabFieldActiveUnit(fieldId);
    const raw = String(el.value == null ? '' : el.value).trim();
    if (!raw || activeUnit === spec.canonicalUnit) {
        equivEl.style.display = 'none';
        equivEl.innerHTML = '';
        return;
    }
    const normalized = raw.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
        .replace(/[\u066B,]/g, '.');
    const num = Number(normalized);
    if (!Number.isFinite(num) || num < 0) {
        equivEl.style.display = 'none';
        equivEl.innerHTML = '';
        return;
    }
    const conv = convertLabValueToCanonical(fieldId, num, activeUnit);
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const canonLbl = fieldId === 'chemBUN' ? 'BUN mg/dL' : spec.canonicalUnit;
    let text = isEn
        ? `= ${conv.value} ${canonLbl} (canonical)`
        : `= ${conv.value} ${canonLbl} (الوحدة القياسية)`;
    if (fieldId === 'chemBUN' && activeUnit === 'Urea mmol/L') {
        const ureaMgDl = _roundByDecimals(num * 6.006, 1);
        text = isEn
            ? `= ${conv.value} BUN mg/dL · ${ureaMgDl} Urea mg/dL`
            : `= ${conv.value} BUN mg/dL · ${ureaMgDl} Urea mg/dL`;
    }
    equivEl.innerHTML = formatBidiSafeHtml(text, isEn);
    equivEl.style.display = 'inline-block';
}

function onLabUnitToggleChange(fieldId) {
    const spec = getLabFieldUnitSpec(fieldId);
    const sel = document.getElementById(fieldId + 'Unit');
    const el = document.getElementById(fieldId);
    if (!spec || !sel || !el) return;
    const prevUnit = sel.dataset.activeUnit || spec.canonicalUnit;
    const nextUnit = sel.value || spec.canonicalUnit;
    const raw = String(el.value == null ? '' : el.value).trim();

    if (raw !== '' && prevUnit !== nextUnit) {
        const normalized = raw.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
            .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
            .replace(/[\u066B,]/g, '.');
        const num = Number(normalized);
        if (Number.isFinite(num)) {
            const converted = convertLabValueBetweenUnits(fieldId, num, prevUnit, nextUnit);
            el.value = String(converted);
            el.dataset.userEdited = 'true';
            if (typeof ocrFieldMeta !== 'undefined' && ocrFieldMeta[fieldId]) {
                delete ocrFieldMeta[fieldId];
            }
        }
    }
    sel.dataset.activeUnit = nextUnit;
    saveLabUnitPreference(fieldId, nextUnit);
    syncLabUnitSelectWarningState(fieldId);
    updateLabUnitEquivalentDisplay(fieldId);
    if (INPUT_BADGE_MAP[fieldId]) updateBadge(fieldId, INPUT_BADGE_MAP[fieldId]);
}

// ===== UNIFIED LAB NUMBER READER & VALIDATOR =====
function readLabNumber(id) {
    const el = (typeof id === 'string' && typeof document !== 'undefined') ? document.getElementById(id) : null;
    const range = (typeof OCR_RANGES !== 'undefined' && OCR_RANGES[id]) ? OCR_RANGES[id] : null;
    const unitSpec = (typeof OCR_FIELD_UNITS !== 'undefined' && OCR_FIELD_UNITS[id]) ? OCR_FIELD_UNITS[id] : null;
    const unit = (unitSpec && unitSpec.expected && unitSpec.expected[0]) ? unitSpec.expected[0] : '';
    const lblObj = (typeof OCR_FIELD_LABELS !== 'undefined' && OCR_FIELD_LABELS[id]) ? OCR_FIELD_LABELS[id] : null;
    const labelAr = lblObj ? lblObj.ar : String(id || '');
    const labelEn = lblObj ? lblObj.en : String(id || '');

    if (!el) {
        return { id, status: 'empty', valid: false, value: null, raw: '', range, unit, labelAr, labelEn };
    }
    const raw = String(el.value == null ? '' : el.value).trim();
    if (el.validity && el.validity.badInput) {
        return { id, status: 'invalid', valid: false, value: null, raw: raw || 'invalid', range, unit, labelAr, labelEn };
    }
    if (raw === '') {
        return { id, status: 'empty', valid: false, value: null, raw: '', range, unit, labelAr, labelEn };
    }
    const normalized = raw.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
        .replace(/[\u066B,]/g, '.');
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) {
        return { id, status: 'invalid', valid: false, value: null, raw, range, unit, labelAr, labelEn };
    }
    const rawNum = Number(normalized);
    if (!Number.isFinite(rawNum)) {
        return { id, status: 'invalid', valid: false, value: null, raw, range, unit, labelAr, labelEn };
    }
    if (rawNum < 0) {
        return { id, status: 'negative', valid: false, value: rawNum, raw, range, unit, labelAr, labelEn };
    }
    const activeUnit = getLabFieldActiveUnit(id);
    const unitConv = (activeUnit && getLabFieldUnitSpec(id))
        ? convertLabValueToCanonical(id, rawNum, activeUnit)
        : { value: rawNum, canonicalUnit: unit, converted: false };
    const num = unitConv.converted ? unitConv.value : rawNum;
    const convProps = unitConv.converted ? {
        displayValue: rawNum,
        displayUnit: activeUnit,
        convertedFromInput: true
    } : {};
    if (num === 0) {
        const zeroAllowed = range ? (0 >= range[0] && 0 <= range[1]) : false;
        return {
            id,
            status: zeroAllowed ? 'ok' : 'zero',
            valid: zeroAllowed,
            value: 0,
            raw,
            range,
            unit,
            labelAr,
            labelEn,
            ...convProps
        };
    }
    if (range && (num < range[0] || num > range[1])) {
        return { id, status: 'out_of_range', valid: false, value: num, raw, range, unit, labelAr, labelEn, ...convProps };
    }
    return { id, status: 'ok', valid: true, value: num, raw, range, unit, labelAr, labelEn, ...convProps };
}

function formatLabNumberWarning(res, isEn) {
    if (!res || res.valid || res.status === 'empty') return '';
    const lbl = isEn ? res.labelEn : res.labelAr;
    const rangeStr = res.range
        ? (isEn
            ? ` (expected ${res.range[0]}–${res.range[1]}${res.unit ? ' ' + res.unit : ''})`
            : ` (النطاق المقبول: ${res.range[0]}–${res.range[1]}${res.unit ? ' ' + res.unit : ''})`)
        : '';
    if (res.status === 'negative') {
        return isEn
            ? `${lbl} (${res.raw}): negative values are not valid${rangeStr}`
            : `${lbl} (${res.raw}): القيم السالبة غير مقبولة${rangeStr}`;
    }
    if (res.status === 'zero') {
        return isEn
            ? `${lbl} (0): zero is outside the plausible range${rangeStr}`
            : `${lbl} (0): القيمة صفر خارج النطاق المقبول${rangeStr}`;
    }
    if (res.status === 'out_of_range') {
        return isEn
            ? `${lbl} (${res.value}): implausible value outside range${rangeStr}`
            : `${lbl} (${res.value}): قيمة غير منطقية خارج النطاق${rangeStr}`;
    }
    return isEn
        ? `${lbl}: non-numeric or invalid entry${rangeStr}`
        : `${lbl}: إدخال غير رقمي أو غير صالح${rangeStr}`;
}

function buildLabValidationWarningHtml(invalidList, isEn, forPrint) {
    if (!Array.isArray(invalidList) || invalidList.length === 0) return '';
    const title = isEn
        ? '⚠️ Implausible / Invalid Lab Values Excluded'
        : '⚠️ تم استبعاد قيم تحاليل غير منطقية أو غير صالحة';
    const items = invalidList.map(item => `<li>${_escHtml(formatLabNumberWarning(item, isEn))}</li>`).join('');
    if (forPrint) {
        const align = isEn ? 'left' : 'right';
        return `<div class="lab-validation-warning" style="margin:0 0 12px 0;padding:10px 13px;background:#fef2f2;border:1px solid #fca5a5;border-${align}:4px solid #dc2626;border-radius:8px;font-size:12.5px;color:#991b1b;text-align:${align};line-height:1.55;"><strong>${_escHtml(title)}</strong><ul style="margin:6px 0 0;padding-${align}:18px;">${items}</ul></div>`;
    }
    return `<div class="lab-validation-warning" role="alert"><strong>${_escHtml(title)}</strong><ul>${items}</ul></div>`;
}

function readLabFieldsMap(fieldIds) {
    const values = {};
    const invalid = [];
    const unitBlocked = [];
    let validCount = 0;
    (fieldIds || []).forEach(id => {
        if (typeof isFieldUnitUnverifiedBlocked === 'function' && isFieldUnitUnverifiedBlocked(id)) {
            values[id] = null;
            const lblObj = (typeof OCR_FIELD_LABELS !== 'undefined' && OCR_FIELD_LABELS[id]) ? OCR_FIELD_LABELS[id] : null;
            unitBlocked.push({
                fieldId: id,
                meta: ocrFieldMeta[id],
                labelAr: lblObj ? lblObj.ar : id,
                labelEn: lblObj ? lblObj.en : id
            });
            return;
        }
        const res = readLabNumber(id);
        if (res.valid) {
            values[id] = res.value;
            validCount++;
        } else {
            values[id] = null;
            if (res.status !== 'empty') invalid.push(res);
        }
    });
    return { values, invalid, unitBlocked, validCount };
}

function collectInvalidLabEntries() {
    const invalid = [];
    if (typeof OCR_RANGES === 'undefined') return invalid;
    Object.keys(OCR_RANGES).forEach(id => {
        const res = readLabNumber(id);
        if (!res.valid && res.status !== 'empty') invalid.push(res);
    });
    return invalid;
}

function refreshAllBadges() {
    Object.entries(INPUT_BADGE_MAP).forEach(([inputId, badgeType]) => {
        const el = document.getElementById(inputId);
        if (el && (el.value !== '' || (el.validity && el.validity.badInput) || (typeof ocrFieldMeta !== 'undefined' && ocrFieldMeta[inputId]) || (typeof ocrProtectedManualNotices !== 'undefined' && ocrProtectedManualNotices[inputId]))) {
            updateBadge(inputId, badgeType);
        }
    });
    if (typeof refreshAllOcrNotices === 'function') refreshAllOcrNotices();
    if (typeof syncChemCalcTransferBar === 'function') syncChemCalcTransferBar();
    if (typeof renderMedInteractionSummary === 'function' && typeof getActiveSessionMedications === 'function' && getActiveSessionMedications().length > 0) {
        renderMedInteractionSummary();
    }
}

function updateBadge(inputId, badgeType) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const parsed = readLabNumber(inputId);
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';

    // Find or create badge container
    let container = input.closest('.form-group');
    let badgeContainer = container.querySelector('.badge-container');

    if (!badgeContainer) {
        badgeContainer = document.createElement('div');
        badgeContainer.className = 'badge-container';
        badgeContainer.style.marginTop = '6px';
        container.appendChild(badgeContainer);
    }

    let html = '';
    const ocrMeta = (typeof ocrFieldMeta !== 'undefined' && ocrFieldMeta[inputId]) ? ocrFieldMeta[inputId] : null;
    const isOcrUnitMismatchPending = isFieldUnitUnverifiedBlocked(inputId);
    if (isOcrUnitMismatchPending) {
        input.style.border = '2px solid #d97706';
        input.dataset.invalidLabBorder = 'true';
        const warnTxt = isEn
            ? '⚠️ Unit unverified — confirm unit'
            : '⚠️ الوحدة غير مؤكدة — تأكد من الوحدة';
        html += `<span class="status-badge warning">${_escHtml(warnTxt)}</span>`;
    } else if (parsed.valid) {
        if (input.dataset && input.dataset.invalidLabBorder === 'true') {
            input.style.border = '';
            delete input.dataset.invalidLabBorder;
        }
        html += getStatusBadge(parsed.value, badgeType);
        if (!ocrMeta && typeof checkPhysiologicalUnitMismatch === 'function') {
            const activeUnit = getLabFieldActiveUnit(inputId);
            const manualCheck = checkPhysiologicalUnitMismatch(inputId, parsed.value, {
                unit: activeUnit,
                unitStatus: 'ok',
                gender: typeof getEffectiveGender === 'function' ? getEffectiveGender(false) : 'male'
            });
            if (manualCheck.suspected) {
                const mTxt = isEn ? manualCheck.hintEn : manualCheck.hintAr;
                html += `<span class="ocr-verify-badge info">${formatBidiSafeHtml(mTxt, isEn)}</span>`;
            }
        }
    } else if (parsed.status !== 'empty') {
        input.style.border = '2px solid #e74c3c';
        input.dataset.invalidLabBorder = 'true';
        html += `<span class="status-badge danger">⚠️ ${_escHtml(formatLabNumberWarning(parsed, isEn))}</span>`;
    } else if (input.dataset && input.dataset.invalidLabBorder === 'true') {
        input.style.border = '';
        delete input.dataset.invalidLabBorder;
    }
    if (typeof syncLabUnitSelectWarningState === 'function') {
        syncLabUnitSelectWarningState(inputId);
    }
    if (typeof updateLabUnitEquivalentDisplay === 'function') {
        updateLabUnitEquivalentDisplay(inputId);
    }
    if (typeof buildFieldOcrNoticeHtml === 'function') {
        html += buildFieldOcrNoticeHtml(inputId);
    }
    badgeContainer.innerHTML = html;
    if ((inputId === 'chemCreatinine' || inputId === 'chemAlbumin') && typeof syncChemCalcTransferBar === 'function') {
        syncChemCalcTransferBar();
    }
    if (typeof LAB_MED_ALERT_FIELD_IDS !== 'undefined' && LAB_MED_ALERT_FIELD_IDS.has(inputId)
        && typeof renderMedInteractionSummary === 'function'
        && typeof getActiveSessionMedications === 'function'
        && getActiveSessionMedications().length > 0) {
        renderMedInteractionSummary();
    }
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
}

// ===== SAFE STORAGE, THEME & STATUS HELPERS (Offline / Standalone PWA Resilient) =====
function _resolveStorage(storageOrKind) {
    try {
        if (storageOrKind === 'local') return window.localStorage;
        if (storageOrKind === 'session') return window.sessionStorage;
        return storageOrKind || null;
    } catch (e) {
        return null;
    }
}

function _safeStorageGet(storageOrKind, key, fallback) {
    try {
        const storage = _resolveStorage(storageOrKind);
        const v = storage && storage.getItem(key);
        return v === null || v === undefined ? fallback : v;
    } catch (e) {
        return fallback;
    }
}

function _safeStorageSet(storageOrKind, key, value) {
    try {
        const storage = _resolveStorage(storageOrKind);
        if (storage) storage.setItem(key, value);
        return true;
    } catch (e) {
        return false;
    }
}

function _safeStorageRemove(storageOrKind, key) {
    try {
        const storage = _resolveStorage(storageOrKind);
        if (storage) storage.removeItem(key);
        return true;
    } catch (e) {
        return false;
    }
}

function _safeReadJson(storageOrKind, key, fallback) {
    try {
        const storage = _resolveStorage(storageOrKind);
        const raw = storage && storage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed == null ? fallback : parsed;
    } catch (e) {
        return fallback;
    }
}

function _safeWriteJson(storageOrKind, key, value) {
    try {
        const storage = _resolveStorage(storageOrKind);
        if (storage) storage.setItem(key, JSON.stringify(value));
        return true;
    } catch (e) {
        return false;
    }
}

function syncThemeColorMeta(colorHex) {
    const meta = document.getElementById('themeColorMeta') || document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', colorHex || '#0f766e');
}

function isStandalonePwa() {
    try {
        return Boolean(
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
            (window.navigator && window.navigator.standalone === true)
        );
    } catch (e) {
        return false;
    }
}

var _statusToastTimer = null;
function showStatusToast(message, durationMs) {
    const el = document.getElementById('statusToast');
    if (!el || !message) return;
    el.textContent = message;
    el.classList.add('show');
    if (_statusToastTimer) clearTimeout(_statusToastTimer);
    _statusToastTimer = setTimeout(() => {
        el.classList.remove('show');
    }, durationMs || 2800);
}

// ===== DARK MODE THEME (Persisted UI preference; compatible with Gender Accents & Print) =====
function isDarkModeEnabled() {
    const root = document.documentElement;
    return Boolean(
        (root && root.getAttribute('data-theme') === 'dark') ||
        (document.body && document.body.classList.contains('dark-mode'))
    );
}

function updateDarkModeToggleUI(isDark) {
    const btn = document.getElementById('darkModeToggle');
    if (!btn) return;
    const dark = typeof isDark === 'boolean' ? isDark : isDarkModeEnabled();
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    const iconId = dark ? 'ico-sun' : 'ico-moon';
    const iconSvg = `<svg class="ui-ico"><use href="#${iconId}"/></svg>`;
    const textOnly = dark
        ? (isEn ? 'Light Mode' : 'وضع نهاري')
        : (isEn ? 'Dark Mode' : 'وضع ليلي');
    const aria = dark
        ? (isEn ? 'Switch to Light Mode' : 'التبديل إلى الوضع النهاري')
        : (isEn ? 'Switch to Dark Mode' : 'التبديل إلى الوضع الليلي');
    const iconEl = btn.querySelector('.header-btn-icon');
    const labelEl = btn.querySelector('.header-btn-label');
    if (iconEl && labelEl) {
        iconEl.innerHTML = iconSvg;
        labelEl.textContent = textOnly;
    } else {
        btn.innerHTML = `${iconSvg} <span class="header-btn-label">${_escHtml(textOnly)}</span>`;
    }
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.setAttribute('aria-label', aria);
    btn.title = aria;
}

function applyDarkMode(enabled, persist) {
    const dark = Boolean(enabled);
    const root = document.documentElement;
    if (root) {
        if (dark) {
            root.setAttribute('data-theme', 'dark');
            root.classList.add('dark-mode');
        } else {
            root.removeAttribute('data-theme');
            root.classList.remove('dark-mode');
        }
    }
    if (document.body) {
        document.body.classList.toggle('dark-mode', dark);
    }
    if (persist !== false) {
        _safeStorageSet('local', 'pharmdDarkMode', dark ? 'true' : 'false');
    }
    updateDarkModeToggleUI(dark);
    if (typeof GenderModule !== 'undefined' && typeof GenderModule.syncTheme === 'function') {
        GenderModule.syncTheme();
    }
    return dark;
}

function toggleDarkMode() {
    return applyDarkMode(!isDarkModeEnabled(), true);
}

function initDarkMode() {
    const saved = _safeStorageGet('local', 'pharmdDarkMode', 'false');
    applyDarkMode(saved === 'true', false);
}

// ===== GENDER LOGIC (isolated namespace) =====
var userGender = null; // global, read by analyzeAnemia etc.
var GenderModule = (function() {
    function applyTheme(gender) {
        const root = document.documentElement;
        const dark = isDarkModeEnabled();
        if (gender === 'female') {
            if (dark) {
                root.style.setProperty('--primary', '#f472b6');
                root.style.setProperty('--primary-dark', '#db2777');
                root.style.setProperty('--primary-light', 'rgba(244, 114, 182, 0.14)');
                root.style.setProperty('--primary-ring', 'rgba(244, 114, 182, 0.28)');
                root.style.setProperty('--header-accent-end', '#831843');
                document.body.style.background = '#0b1120';
                syncThemeColorMeta('#0b1120');
            } else {
                root.style.setProperty('--primary', '#be185d');
                root.style.setProperty('--primary-dark', '#9d174d');
                root.style.setProperty('--primary-light', '#fdf2f8');
                root.style.setProperty('--primary-ring', 'rgba(190, 24, 93, 0.18)');
                root.style.setProperty('--header-accent-end', '#9d174d');
                document.body.style.background = '#f8fafc';
                syncThemeColorMeta('#be185d');
            }
        } else {
            if (dark) {
                root.style.setProperty('--primary', '#14b8a6');
                root.style.setProperty('--primary-dark', '#0d9488');
                root.style.setProperty('--primary-light', 'rgba(20, 184, 166, 0.14)');
                root.style.setProperty('--primary-ring', 'rgba(45, 212, 191, 0.25)');
                root.style.setProperty('--header-accent-end', '#115e59');
                document.body.style.background = '#0b1120';
                syncThemeColorMeta('#0b1120');
            } else {
                root.style.setProperty('--primary', '#0f766e');
                root.style.setProperty('--primary-dark', '#115e59');
                root.style.setProperty('--primary-light', '#f0fdfa');
                root.style.setProperty('--primary-ring', 'rgba(15, 118, 110, 0.2)');
                root.style.setProperty('--header-accent-end', '#0284c7');
                document.body.style.background = '#f8fafc';
                syncThemeColorMeta('#0f766e');
            }
        }
    }

    function applyCycleVisibility(gender) {
        const cycleTab     = document.querySelector('[data-module="cycle"]');
        const cycleSection = document.getElementById('cycle');
        const cycleDashCard= document.getElementById('cycleDashCard');
        const show = (gender === 'female');
        [cycleTab, cycleSection, cycleDashCard].forEach(el => {
            if (el) el.style.display = show ? '' : 'none';
        });
    }

    return {
        syncTheme: function() {
            applyTheme(userGender);
        },
        resetTheme: function() {
            applyTheme(null);
            applyCycleVisibility(null);
            syncUricGenderUI();
            if (typeof syncHomeGenderBar === 'function') syncHomeGenderBar();
            if (typeof syncCalculatorGenderNote === 'function') syncCalculatorGenderNote();
            if (typeof syncLiquidDoseInputLabels === 'function') syncLiquidDoseInputLabels();
        },
        select: function(gender) {
            const normalized = (gender === 'female') ? 'female' : 'male';
            userGender = normalized;
            applyTheme(normalized);
            applyCycleVisibility(normalized);
            // Sync uricGender select & auto-applied banner with chosen profile gender
            syncUricGenderUI();
            if (typeof syncHomeGenderBar === 'function') syncHomeGenderBar();
            if (typeof syncCalculatorGenderNote === 'function') syncCalculatorGenderNote();
            if (typeof syncLiquidDoseInputLabels === 'function') syncLiquidDoseInputLabels();
            // Refresh any active lab badges so gender-specific thresholds update immediately
            if (typeof refreshAllBadges === 'function') refreshAllBadges();
            // Persist for current session so reloads don't re-prompt unnecessarily
            _safeStorageSet('session', 'pharmGender', normalized);
            const modal = document.getElementById('genderModal');
            if (modal) modal.classList.add('hidden');
            document.body.style.overflow = '';
        },
        init: function(force) {
            const saved = _safeStorageGet('session', 'pharmGender', null);
            if ((saved === 'male' || saved === 'female') && !force) {
                this.select(saved);
                return;
            }
            applyTheme(null);
            const modal = document.getElementById('genderModal');
            if (force === true) {
                if (modal) modal.classList.remove('hidden');
                document.body.style.overflow = 'hidden';
            } else {
                // Step 17 (v20.1): never block initial launch with a full-screen modal; use compact #homeGenderBar
                if (modal) modal.classList.add('hidden');
                document.body.style.overflow = '';
            }
            // Hide cycle elements until gender is chosen & reveal uric selector fallback
            applyCycleVisibility(null);
            syncUricGenderUI();
            if (typeof syncHomeGenderBar === 'function') syncHomeGenderBar();
        }
    };
})();

function selectGender(gender)       { GenderModule.select(gender); }
function checkGenderOnLoad(force)   { GenderModule.init(force); }

// ===== NAVIGATION =====
// Externalized to ./js/ocr.js (buildOcrSection, toggleOcr)

// ===== NAV TABS HEIGHT FIX =====
// Fix 6: Debounce guard — prevents double-firing analyze on rapid taps
var _analyzeGuard = false;
function guardedAnalyze(fn) {
    if (_analyzeGuard) return;
    _analyzeGuard = true;
    try { fn(); } finally { setTimeout(() => { _analyzeGuard = false; }, 800); }
}

function fixNavTop() {
    const header = document.querySelector('.header');
    const nav = document.querySelector('.nav-tabs');
    if (header && nav) nav.style.top = header.offsetHeight + 'px';
}

function updateHeaderReportBadge() {
    const countEl = document.getElementById('headerReportCount');
    const btnEl = document.getElementById('headerReportBtn');
    if (!countEl && !btnEl) return 0;
    let count = 0;
    if (typeof OCR_RANGES !== 'undefined' && OCR_RANGES) {
        Object.keys(OCR_RANGES).forEach(fid => {
            const el = document.getElementById(fid);
            if (!el) return;
            const raw = String(el.value || '').trim();
            if (raw === '') return;
            const num = parseFloat(raw);
            if (!isNaN(num)) count += 1;
        });
    }
    try {
        const meds = (typeof getActiveSessionMedications === 'function')
            ? getActiveSessionMedications()
            : ((typeof _loadSavedMeds === 'function') ? _loadSavedMeds() : []);
        if (Array.isArray(meds)) count += meds.length;
    } catch (e) {}
    if (countEl) countEl.textContent = String(count);
    if (btnEl) {
        btnEl.classList.toggle('has-items', count > 0);
        const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
        btnEl.setAttribute('aria-label', isEn ? `Generate Report (${count})` : `إصدار التقرير (${count})`);
    }
    return count;
}

function dismissAppSplash() {
    const splash = document.getElementById('appSplash');
    if (!splash || splash.classList.contains('is-hidden')) return;
    splash.classList.add('is-hidden');
}

function syncBottomNavActive(tabKey) {
    const nav = document.getElementById('mobileBottomNav');
    if (!nav) return;
    nav.querySelectorAll('.bnav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.bnav === tabKey);
    });
}

function navigateBottomTab(tabKey) {
    if (tabKey === 'calculators') {
        switchModule('calculators');
        syncBottomNavActive('calculators');
    } else if (tabKey === 'medication') {
        switchModule('medication');
        syncBottomNavActive('medication');
    } else if (tabKey === 'reminders') {
        switchModule('medication');
        syncBottomNavActive('reminders');
        setTimeout(() => {
            const remCard = document.getElementById('remindersCard');
            if (remCard && typeof remCard.scrollIntoView === 'function') {
                remCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 60);
    } else {
        switchModule('dashboard');
        syncBottomNavActive('labs');
    }
}

function switchModule(moduleId) {
    if (document.body && document.body.dataset) {
        document.body.dataset.activeModule = moduleId;
    }
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.module === moduleId);
    });
    document.querySelectorAll('.module-section').forEach(section => {
        section.classList.toggle('active', section.id === moduleId);
    });
    if (moduleId === 'calculators') syncBottomNavActive('calculators');
    else if (moduleId === 'medication') syncBottomNavActive('medication');
    else syncBottomNavActive('labs');
    if (typeof syncDefaultGenderNotices === 'function') syncDefaultGenderNotices();
    if (typeof fixNavTop === 'function') fixNavTop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== ALERT SYSTEM =====
function showAlert(title, message) {
    document.getElementById('alertTitle').textContent = title;
    document.getElementById('alertMessage').textContent = message;
    document.getElementById('alertOverlay').classList.add('show');
}

function closeAlert() {
    document.getElementById('alertOverlay').classList.remove('show');
}

// ===== OCR, PDF & UNIT-GUARD ENGINE (externalized to ./js/ocr.js) =====

// ===== CLINICAL LOGIC =====

// ===== BILINGUAL CLINICAL TEXT =====
// All user-facing strings from analyze functions live here.
// Access via: T('key') — returns string in currentLang automatically.
var CLINICAL = {
    // ── Shared
    alert_empty:        { ar: 'الرجاء إدخال قيمة واحدة على الأقل', en: 'Please enter at least one value' },
    alert_empty_uric:   { ar: 'الرجاء إدخال قيمة اليوريك أسيد',    en: 'Please enter a uric acid value' },
    alert_empty_vitd:   { ar: 'الرجاء إدخال قيمة فيتامين د',       en: 'Please enter a Vitamin D value' },
    alert_empty_cycle:  { ar: 'الرجاء إدخال تاريخ آخر دورة',       en: 'Please enter the last period date' },
    alert_warn:         { ar: '⚠️ تنبيه', en: '⚠️ Warning' },
    rec_title:          { ar: '💡 التوصيات الطبية', en: '💡 Clinical Recommendations' },
    med_advice_title:   { ar: '💊 نصيحة الدواء:', en: '💊 Medication Advice:' },
    // ── Status labels
    normal:             { ar: 'طبيعي',           en: 'Normal' },
    // Lipids
    total_very_high:    { ar: 'مرتفع جداً',      en: 'Very High' },
    total_borderline:   { ar: 'حدودي مرتفع',     en: 'Borderline High' },
    ldl_ideal:          { ar: 'مثالي',            en: 'Optimal' },
    ldl_near_optimal:   { ar: 'قريب من المثالي',  en: 'Near Optimal' },
    ldl_very_high:      { ar: 'مرتفع جداً',      en: 'Very High' },
    ldl_high:           { ar: 'مرتفع',           en: 'High' },
    ldl_borderline:     { ar: 'حدودي مرتفع',     en: 'Borderline High' },
    hdl_good:           { ar: 'جيد',              en: 'Good' },
    hdl_low:            { ar: 'منخفض (خطر قلبي)', en: 'Low (Cardiac Risk)' },
    hdl_acceptable:     { ar: 'مقبول',            en: 'Acceptable' },
    tg_very_high:       { ar: 'مرتفع جداً (خطر بانكرياتيتيس)', en: 'Very High (Pancreatitis Risk)' },
    tg_high:            { ar: 'مرتفع',            en: 'High' },
    tg_borderline:      { ar: 'حدودي مرتفع',     en: 'Borderline High' },
    // Diabetes (single-reading screening / confirmation phrasing)
    diabetes_dx:        { ar: 'مرتفع — مؤشر سكري (يحتاج تأكيد)', en: 'Elevated — Possible Diabetes (Confirm)' },
    prediabetes_dx:     { ar: 'حدودي مرتفع — نطاق ما قبل السكري', en: 'Borderline — Pre-diabetes Range' },
    rbs_very_high:      { ar: 'مرتفع جداً — يحتاج تأكيد طبي',     en: 'Very High — Needs Medical Confirmation' },
    rbs_high:           { ar: 'مرتفع — يحتاج متابعة',             en: 'Elevated — Follow-Up Advised' },
    // Anemia
    hb_low:             { ar: 'منخفض — أنيميا',   en: 'Low — Anemia' },
    hb_borderline:      { ar: 'حدودي منخفض',     en: 'Borderline Low' },
    hct_low:            { ar: 'منخفض',            en: 'Low' },
    hct_borderline:     { ar: 'حدودي منخفض',     en: 'Borderline Low' },
    ferritin_very_low:  { ar: 'نقص مخزون الحديد',          en: 'Depleted Iron Stores' },
    ferritin_low:       { ar: 'مخزون حديد منخفض / حدودي', en: 'Low / Borderline Iron Stores' },
    male_ref:           { ar: 'ذكر',              en: 'Male' },
    female_ref:         { ar: 'أنثى',             en: 'Female' },
    // Thyroid
    tsh_high:           { ar: 'مرتفع (خمول في الغدة)',  en: 'High (Hypothyroid)' },
    tsh_low:            { ar: 'منخفض (نشاط في الغدة)', en: 'Low (Hyperthyroid)' },
    ft4_low:            { ar: 'منخفض',            en: 'Low' },
    ft4_high:           { ar: 'مرتفع',            en: 'High' },
    // Uric
    uric_high:          { ar: 'مرتفع (Hyperuricemia)', en: 'High (Hyperuricemia)' },
    uric_low:           { ar: 'منخفض',            en: 'Low' },
    normal_range:       { ar: 'النطاق الطبيعي',   en: 'Normal Range' },
    // Vitamin D
    vitd_severe:        { ar: 'نقص حاد',          en: 'Severe Deficiency' },
    vitd_insufficient:  { ar: 'مستوى غير كافٍ',  en: 'Insufficient' },
    vitd_sufficient:    { ar: 'مستوى كافٍ',       en: 'Sufficient' },
    vitd_ideal:         { ar: 'النطاق المثالي',   en: 'Ideal Range' },
    // Cycle
    cycle_day:          { ar: 'اليوم الحالي',     en: 'Current Day' },
    cycle_next:         { ar: 'تاريخ الدورة القادمة', en: 'Next Period Date' },
    cycle_window:       { ar: 'نافذة التبويض',    en: 'Fertile Window' },
    cycle_ovulation:    { ar: 'يوم التبويض',      en: 'Ovulation Day' },

    // ── Recommendations
    rec: {
        // Lipids
        lipid_total_danger:  { ar: 'تقليل الدهون المشبعة والكوليسترول في النظام الغذائي', en: 'Reduce saturated fats and dietary cholesterol' },
        lipid_total_warn:    { ar: 'مراقبة النظام الغذائي وممارسة الرياضة', en: 'Monitor diet and increase physical activity' },
        ldl_statin:         { ar: 'يفضل بدء Statin therapy', en: 'Consider initiating Statin therapy' },
        ldl_diet:           { ar: 'نظام غذائي قليل الدهون + ممارسة رياضة', en: 'Low-fat diet + regular exercise recommended' },
        hdl_low:            { ar: 'زيادة النشاط البدني وتناول الأوميغا 3', en: 'Increase physical activity and consider Omega-3 supplementation' },
        tg_pancreatitis:    { ar: '⚠️ خطر بانكرياتيتيس - يحتاج علاج فوري', en: '⚠️ Pancreatitis risk — urgent medical treatment required' },
        tg_diet:            { ar: 'تقليل السكريات والكربوهيدرات المكررة', en: 'Reduce sugars and refined carbohydrates' },
        // Diabetes (non-diagnostic single-reading screening guidance)
        dm_confirm:         { ar: '⚠️ قراءة واحدة مرتفعة لا تكفي للتشخيص النهائي — يُنصح بإعادة الفحص التأكيدي ومراجعة الطبيب (وفق إرشادات ADA).', en: '⚠️ A single elevated reading is not a standalone diagnosis — repeat confirmatory testing and physician evaluation are recommended.' },
        dm_rbs_confirm:     { ar: '⚠️ سكر عشوائي مرتفع جداً — يتطلب تقييماً طبياً وتأكيداً بفحص صائم (FBS) أو تراكمي (HbA1c)، خصوصاً عند وجود أعراض.', en: '⚠️ Very high random glucose — requires medical evaluation and confirmation with fasting glucose (FBS) or HbA1c, especially if symptomatic.' },
        dm_rbs_followup:    { ar: 'سكر عشوائي مرتفع عن المعتاد — يُنصح بالمتابعة بفحص سكر صائم (FBS) أو HbA1c لتقييم أدق.', en: 'Random glucose is elevated — consider follow-up with fasting glucose (FBS) or HbA1c for clearer assessment.' },
        dm_hba1c_monitor:   { ar: 'عند تأكيد التشخيص: يُنصح بمتابعة HbA1c كل 3–6 أشهر حسب توجيه الطبيب', en: 'If confirmed: monitor HbA1c every 3–6 months as advised by your physician' },
        dm_target:          { ar: 'الهدف العام لمعظم البالغين المصابين: HbA1c < 7% (يتحدد فردياً مع الطبيب)', en: 'General adult glycemic target when diagnosed: HbA1c < 7% (individualized with physician)' },
        prediabetes:        { ar: 'قراءة ضمن نطاق ما قبل السكري — يُنصح بالتأكيد مع الطبيب وتبني تغييرات وقائية في نمط الحياة', en: 'Reading falls in the pre-diabetes screening range — confirm with a physician and prioritize preventive lifestyle measures' },
        prediabetes_life:   { ar: 'فقدان 5-7% من الوزن + 150 دقيقة رياضة/أسبوع', en: 'Lose 5-7% body weight + 150 min/week physical activity' },
        dm_normal:          { ar: 'القيم ضمن النطاق الطبيعي — استمر في النظام الصحي', en: 'Values are within normal range — maintain a healthy lifestyle' },
        // Anemia
        anemia_confirm:     { ar: 'تأكيد تقييم الأنيميا وتحديد السبب مع الطبيب (معيار WHO للبالغين عند مستوى سطح البحر: أقل من 13.0 للرجال و12.0 للنساء غير الحوامل)', en: 'Confirm anemia evaluation and underlying cause with a physician (WHO adult non-pregnant sea-level baseline: <13.0 g/dL males, <12.0 g/dL females)' },
        hb_borderline_note: { ar: 'الهيموجلوبين في المنطقة الحدودية المنخفضة — قد يقع قرب الحد الأدنى لبعض المختبرات؛ يُنصح بالمتابعة مع صورة الدم الكاملة والأعراض', en: 'Hemoglobin is in the borderline-low zone — near lower reference limits in some labs; correlate with full CBC and symptoms' },
        microcytic:         { ar: 'Microcytic Anemia — الأسباب المحتملة: نقص حديد، Thalassemia، Anemia of chronic disease', en: 'Microcytic Anemia — possible causes: iron deficiency, Thalassemia, anemia of chronic disease' },
        microcytic_labs:    { ar: 'يفضل فحص Iron studies (Serum Iron, TIBC, Ferritin)', en: 'Consider Iron studies (Serum Iron, TIBC, Ferritin)' },
        mcv_mild_isolated:  { ar: 'ملاحظة مطمئنة: انخفاض MCV الطفيف (75–79.9 fL) — خصوصاً مع طبيعية الهيموجلوبين وكفاية الفيريتين — غالباً غير طارئ بحد ذاته ولا يستدعي القلق أو تناول مكملات حديد دون استشارة؛ يُنصح بتفسيره بهدوء مع الطبيب إلى جانب مؤشرات صورة الدم (RBC وRDW وMCH وMCHC) ومخزون الحديد.', en: 'Calm guidance: Mildly low MCV (75–79.9 fL) — especially when Hemoglobin is within normal limits and Ferritin is adequate — is generally non-urgent on its own and does not warrant alarm or self-medication; interpret calmly with a physician alongside RBC, RDW, MCH, MCHC, and iron stores.' },
        mcv_mild_context:   { ar: 'انخفاض MCV الطفيف (75–79.9 fL) يُقيَّم بهدوء ضمن صورة الدم الكاملة (RBC وRDW وMCH وMCHC) ومخزون الحديد (Ferritin) مع الطبيب لتحديد إن كان هناك نقص حديد مبكر أو سمة وراثية حميدة.', en: 'Mildly low MCV (75–79.9 fL) should be reviewed calmly with a physician alongside full CBC indices (RBC, RDW, MCH, MCHC) and Ferritin to distinguish early iron deficiency from a benign trait.' },
        macrocytic:         { ar: 'Macrocytic Anemia — الأسباب المحتملة: نقص B12 أو Folate، كبد، كحول', en: 'Macrocytic Anemia — possible causes: B12/Folate deficiency, liver disease, alcohol' },
        macrocytic_labs:    { ar: 'يفضل فحص B12 و Folate levels', en: 'Consider checking B12 and Folate levels' },
        ferritin_low:       { ar: 'مخزون الحديد مستنفد (<15 ng/mL) — يُنصح بمناقشة تقييم نقص الحديد وخيارات مكملات الحديد مع الطبيب أو الصيدلي', en: 'Iron stores appear depleted (<15 ng/mL) — discuss iron evaluation and supplementation options with a physician or pharmacist' },
        ferritin_borderline:{ ar: 'مخزون الحديد منخفض/حدودي (15–29 ng/mL) — يُنصح بتقييمه مع الهيموجلوبين و MCV والأعراض قبل تحديد الحاجة لمكملات الحديد', en: 'Iron stores are low/borderline (15–29 ng/mL) — interpret alongside Hemoglobin, MCV, and symptoms before deciding on iron supplementation' },
        ferritin_elevated:  { ar: 'الفيريتين أعلى من النطاق المعتاد — قد يرتفع بسبب الالتهاب أو العدوى أو زيادة مخزون الحديد؛ يُنصح بمراجعة الطبيب', en: 'Ferritin is above the typical range — may reflect inflammation, infection, or iron overload; clinical review is advised' },
        ferritin_context:   { ar: 'ملاحظة سياقية: يعكس الفيريتين مخزون الحديد لكنه بروتين طَوْر حاد، لذا قد يرتفع أثناء الالتهاب أو العدوى حتى مع وجود نقص حديد أو أنيميا؛ يُفسَّر دائماً مع الهيموجلوبين و MCV وملف الحديد.', en: 'Context note: Ferritin reflects body iron stores and is also an acute-phase reactant — inflammation or infection can elevate it even when iron deficiency or anemia is present; always interpret with Hemoglobin, MCV, and iron studies.' },
        rbc_low:            { ar: 'انخفاض تعداد كريات الدم الحمراء (RBC) — يتماشى مع تقييم الأنيميا؛ يُفسَّر مع الهيموجلوبين و MCV والفيريتين.', en: 'Low RBC count — aligns with anemia evaluation; interpret alongside Hemoglobin, MCV, and Ferritin.' },
        rbc_high:           { ar: 'ارتفاع تعداد كريات الدم الحمراء (RBC) — قد ينتج عن الجفاف أو التدخين أو المرتفعات أو كثرة الحمر؛ يُنصح بالمراجعة الطبية.', en: 'Elevated RBC count — may reflect dehydration, smoking, high altitude, or erythrocytosis; clinical follow-up advised.' },
        rdw_high_micro:     { ar: 'ارتفاع RDW-CV مع انخفاض MCV يرجّح غالباً أنيميا نقص الحديد مقارنةً بحامل الثلاسيميا (حيث يكون RDW طبيعياً عادةً)؛ يُؤكد بملف الحديد والفيريتين.', en: 'Elevated RDW-CV alongside low MCV commonly favors iron-deficiency anemia over thalassemia trait (where RDW is often normal); confirm with ferritin/iron studies.' },
        rdw_high:           { ar: 'ارتفاع RDW-CV (تفاوت حجم كريات الدم الحمراء) — قد يشير إلى نقص حديد أو B12/فوليك أو بداية تعافٍ شبكي؛ يُفسَّر مع باقي مؤشرات CBC.', en: 'Elevated RDW-CV (anisocytosis) — may suggest iron, B12, or folate deficiency or mixed anemia; correlate with full CBC indices.' },
        mch_mchc_low:       { ar: 'انخفاض MCH/MCHC (Hypochromia) — يدعم تقييم نقص الحديد أو اضطرابات تصنيع الهيموجلوبين مع MCV و الفيريتين.', en: 'Low MCH/MCHC (hypochromia) — supports evaluating iron deficiency or hemoglobinopathy alongside MCV and ferritin.' },
        wbc_low:            { ar: '⚠️ انخفاض كريات الدم البيضاء (Leukopenia) — يُنصح بمراجعة الطبيب لتقييم العدوى الفيروسية أو الأدوية أو نقص الفيتامينات، مع طلب رعاية عاجلة عند حدوث حمى.', en: '⚠️ Leukopenia (<4.0 ×10³/µL) — medical evaluation advised to assess viral causes, medications, or nutritional deficiencies; seek prompt care if fever develops.' },
        wbc_high:           { ar: '⚠️ ارتفاع كريات الدم البيضاء (Leukocytosis) — قد يشير إلى عدوى أو التهاب أو إجهاد أو استخدام كورتيزون؛ يُنصح بمراجعة الطبيب وربطه بالتفصيل التفريقي (WBC Differential).', en: '⚠️ Leukocytosis (>11.0 ×10³/µL) — may indicate infection, inflammation, stress, or corticosteroid use; review symptoms and WBC differential with a physician.' },
        plt_low:            { ar: '⚠️ انخفاض الصفائح الدموية (Thrombocytopenia) — يُنصح بالتقييم الطبي وتجنب NSAIDs أو مسيلات الدم دون إشراف طبي، والانتباه لأي كدمات أو نزيف.', en: '⚠️ Thrombocytopenia (<150 ×10³/µL) — physician evaluation advised; avoid unprescribed NSAIDs/antiplatelets and monitor for bruising or bleeding.' },
        plt_high:           { ar: 'ارتفاع الصفائح الدموية (Thrombocytosis) — قد يكون تفاعلياً (مع نقص الحديد أو الالتهاب) أو أولياً؛ يُنصح بالمتابعة الطبية وربطه بالفيريتين وصورة الدم.', en: 'Thrombocytosis (>450 ×10³/µL) — may be reactive (e.g., iron deficiency or inflammation) or primary; clinical follow-up and correlation with ferritin/CBC advised.' },
        // Thyroid
        hypothyroid:        { ar: '⚠️ خمول في الغدة الدرقية (Hypothyroidism) - يحتاج متابعة طبية', en: '⚠️ Hypothyroidism detected — medical follow-up required' },
        hypothyroid_sx:     { ar: 'الأعراض المحتملة: تعب، زيادة وزن، برودة، إمساك', en: 'Possible symptoms: fatigue, weight gain, cold intolerance, constipation' },
        hyperthyroid:       { ar: '⚠️ نشاط في الغدة الدرقية (Hyperthyroidism) - يحتاج متابعة طبية', en: '⚠️ Hyperthyroidism detected — medical follow-up required' },
        hyperthyroid_sx:    { ar: 'الأعراض المحتملة: عصبية، فقدان وزن، تعرق، رعشة', en: 'Possible symptoms: anxiety, weight loss, sweating, tremors' },
        // Uric
        hyperuricemia:      { ar: '⚠️ Hyperuricemia - خطر النقرس (Gout)', en: '⚠️ Hyperuricemia — Gout risk' },
        uric_diet:          { ar: 'تقليل: لحوم حمراء، مأكولات بحرية، كحول، مشروبات محلاة', en: 'Limit: red meat, seafood, alcohol, sweetened drinks' },
        uric_hydration:     { ar: 'زيادة: ماء (2-3 لتر/يوم)، خضروات، منتجات قليلة الدهون', en: 'Increase: water (2-3L/day), vegetables, low-fat dairy' },
        uric_meds:          { ar: '⚠️ قيمة مرتفعة جداً - يحتاج علاج دوائي (Allopurinol/Febuxostat)', en: '⚠️ Very high — pharmacotherapy indicated (Allopurinol/Febuxostat)' },
        // Vitamin D
        vitd_severe:        { ar: '⚠️ نقص حاد في فيتامين د - يحتاج مكملات عالية الجرعة (50,000 IU/أسبوع)', en: '⚠️ Severe Vitamin D deficiency — high-dose supplementation required (50,000 IU/week)' },
        vitd_severe_sx:     { ar: 'الأعراض: ألم عظام، ضعف عضلات، كسور سهلة', en: 'Symptoms: bone pain, muscle weakness, stress fractures' },
        vitd_insufficient:  { ar: 'مستوى غير كافٍ - يفضل مكملات (2000-4000 IU/يوم)', en: 'Insufficient level — supplementation recommended (2000-4000 IU/day)' },
        vitd_sun:           { ar: 'التعرض للشمس 15-20 دقيقة يومياً', en: '15-20 minutes of daily sun exposure recommended' },
        vitd_ok:            { ar: 'مستوى كافٍ - استمر على النظام الحالي', en: 'Sufficient level — maintain current regimen' },
        vitd_monitor:       { ar: 'يفضل متابعة كل 6-12 شهر', en: 'Recheck every 6-12 months recommended' },
    }
};

// Helper — returns text in current language
function T(key) {
    const entry = CLINICAL[key];
    if (!entry) return key;
    return entry[currentLang] || entry.ar;
}
// Helper for recommendations
function Tr(key) {
    const entry = CLINICAL.rec[key];
    if (!entry) return key;
    return entry[currentLang] || entry.ar;
}
// Recommendation box builder (escapes title and every recommendation item with bidi isolation)
function buildRecBox(recs) {
    if (!Array.isArray(recs) || !recs.length) return '';
    const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
    return `<div class="recommendation-box"><h4>${_escHtml(T('rec_title'))}</h4><ul>${recs.map(r => `<li>${formatBidiSafeHtml(r, isEn)}</li>`).join('')}</ul></div>`;
}

function analyzeLipids() {
    const isEn = currentLang === 'en';
    const parsed = readLabFieldsMap(['lipidTotal', 'lipidLDL', 'lipidHDL', 'lipidTG']);
    const { lipidTotal: total, lipidLDL: ldl, lipidHDL: hdl, lipidTG: tg } = parsed.values;

    if (parsed.validCount === 0 && (!parsed.unitBlocked || parsed.unitBlocked.length === 0)) {
        if (parsed.invalid.length > 0) {
            const details = parsed.invalid.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'Please correct implausible lab values:\n' : 'يرجى تصحيح القيم غير المنطقية:\n') + details);
        } else {
            showAlert(T('alert_warn'), T('alert_empty'));
        }
        return;
    }

    let html = buildUnitBlockedNoticeHtml(parsed.unitBlocked, isEn) + buildLabValidationWarningHtml(parsed.invalid, isEn, false);
    let recommendations = [];

    if (total !== null) {
        let status = 'normal', statusText = T('normal'), statusClass = 'normal';
        if (total >= 240) { status = 'danger'; statusText = T('total_very_high'); statusClass = 'danger'; }
        else if (total >= 200) { status = 'warning'; statusText = T('total_borderline'); statusClass = 'warning'; }

        html += `<div class="result-item"><span class="result-label">Total Cholesterol</span><span class="result-value ${statusClass}">${total} mg/dL - ${statusText}</span></div>`;
        html += makeGauge(total, 100, 280, 200, 240, 'mg/dL', 'Total Cholesterol', 'high_bad');
        if (status === 'danger') recommendations.push(Tr('lipid_total_danger'));
        if (status === 'warning') recommendations.push(Tr('lipid_total_warn'));
    }

    if (ldl !== null) {
        const ldlEval = evaluateLdlStatus(ldl);
        const statusText = currentLang === 'en' ? ldlEval.en : ldlEval.ar;
        const statusClass = ldlEval.status;

        html += `<div class="result-item"><span class="result-label">LDL Cholesterol</span><span class="result-value ${statusClass}">${ldl} mg/dL - ${statusText}</span></div>`;
        html += makeGauge(ldl, 30, 220, 130, 160, 'mg/dL', 'LDL', 'high_bad');
        if (ldl >= 160) recommendations.push(Tr('ldl_statin'));
        if (ldl >= 130) recommendations.push(Tr('ldl_diet'));
    }

    if (hdl !== null) {
        const hdlRange = getGenderRanges(getEffectiveGender(false)).hdl;
        let status = 'normal', statusText = isEn ? 'Optimal' : 'مثالي', statusClass = 'normal';
        if (hdl < hdlRange.min) { status = 'danger'; statusText = T('hdl_low'); statusClass = 'danger'; }
        else if (hdl < 60) { status = 'normal'; statusText = T('hdl_acceptable'); statusClass = 'normal'; }

        html += `<div class="result-item"><span class="result-label">HDL Cholesterol <small style="color:#aaa">(${hdlRange.rangeText} mg/dL)</small></span><span class="result-value ${statusClass}">${hdl} mg/dL - ${statusText}</span></div>`;
        html += makeGauge(hdl, 20, 100, hdlRange.min, hdlRange.min, 'mg/dL', 'HDL', 'low_bad');
        if (hdl < hdlRange.min) recommendations.push(Tr('hdl_low'));
    }

    if (tg !== null) {
        let status = 'normal', statusText = T('normal'), statusClass = 'normal';
        if (tg >= 500) { status = 'danger'; statusText = T('tg_very_high'); statusClass = 'danger'; }
        else if (tg >= 200) { status = 'warning'; statusText = T('tg_high'); statusClass = 'warning'; }
        else if (tg >= 150) { status = 'warning'; statusText = T('tg_borderline'); statusClass = 'warning'; }

        html += `<div class="result-item"><span class="result-label">Triglycerides</span><span class="result-value ${statusClass}">${tg} mg/dL - ${statusText}</span></div>`;
        html += makeGauge(tg, 0, 600, 150, 200, 'mg/dL', 'Triglycerides', 'high_bad');
        if (tg >= 500) recommendations.push(Tr('tg_pancreatitis'));
        if (tg >= 200) recommendations.push(Tr('tg_diet'));
    }

    html += buildRecBox(recommendations);

    // Add predefined response for patient
    if (ldl !== null && ldl >= 130) {
        html += showPredefinedResponse('lipids');
    }

    html += showPredefinedResponse('general');
    document.getElementById('lipidResultContent').innerHTML = html;
    const _lipidResult = document.getElementById('lipidResult'); _lipidResult.classList.remove('show'); void _lipidResult.offsetWidth; _lipidResult.classList.add('show');
}

function analyzeDiabetes() {
    const isEn = currentLang === 'en';
    const parsed = readLabFieldsMap(['diabetesFBS', 'diabetesHbA1c', 'diabetesRBS']);
    const { diabetesFBS: fbs, diabetesHbA1c: hba1c, diabetesRBS: rbs } = parsed.values;

    if (parsed.validCount === 0 && (!parsed.unitBlocked || parsed.unitBlocked.length === 0)) {
        if (parsed.invalid.length > 0) {
            const details = parsed.invalid.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'Please correct implausible lab values:\n' : 'يرجى تصحيح القيم غير المنطقية:\n') + details);
        } else {
            showAlert(T('alert_warn'), T('alert_empty'));
        }
        return;
    }

    let html = buildUnitBlockedNoticeHtml(parsed.unitBlocked, isEn) + buildLabValidationWarningHtml(parsed.invalid, isEn, false);
    let recommendations = [];
    let screenLevel = 'normal'; // 'normal' | 'rbs_high' | 'prediabetes' | 'rbs_very_high' | 'diabetes'

    if (fbs !== null) {
        const ev = evaluateDiabetesStatus('fbs', fbs);
        const statusText = currentLang === 'en' ? ev.en : ev.ar;
        if (ev.tier === 'diabetes') screenLevel = 'diabetes';
        else if (ev.tier === 'prediabetes' && screenLevel !== 'diabetes') screenLevel = 'prediabetes';

        html += `<div class="result-item"><span class="result-label">Fasting Blood Sugar</span><span class="result-value ${ev.status}">${fbs} mg/dL - ${statusText}</span></div>`;
        html += makeGauge(fbs, 60, 200, 100, 126, 'mg/dL', 'Fasting Blood Sugar', 'high_bad');
    }

    if (hba1c !== null) {
        const ev = evaluateDiabetesStatus('hba1c', hba1c);
        const statusText = currentLang === 'en' ? ev.en : ev.ar;
        if (ev.tier === 'diabetes') screenLevel = 'diabetes';
        else if (ev.tier === 'prediabetes' && screenLevel !== 'diabetes') screenLevel = 'prediabetes';

        html += `<div class="result-item"><span class="result-label">HbA1c</span><span class="result-value ${ev.status}">${hba1c}% - ${statusText}</span></div>`;
        html += makeGauge(hba1c, 4, 12, 5.7, 6.5, '%', 'HbA1c', 'high_bad');
    }

    if (rbs !== null) {
        const ev = evaluateDiabetesStatus('rbs', rbs);
        const statusText = currentLang === 'en' ? ev.en : ev.ar;
        if (ev.tier === 'rbs_very_high' && screenLevel !== 'diabetes') screenLevel = 'rbs_very_high';
        else if (ev.tier === 'rbs_high' && screenLevel === 'normal') screenLevel = 'rbs_high';

        html += `<div class="result-item"><span class="result-label">Random Blood Sugar</span><span class="result-value ${ev.status}">${rbs} mg/dL - ${statusText}</span></div>`;
        html += makeGauge(rbs, 60, 300, 140, 200, 'mg/dL', 'Random Blood Sugar', 'high_bad');
    }

    if (screenLevel === 'diabetes') {
        recommendations.push(Tr('dm_confirm'));
        recommendations.push(Tr('dm_hba1c_monitor'));
        recommendations.push(Tr('dm_target'));
    } else if (screenLevel === 'rbs_very_high') {
        recommendations.push(Tr('dm_rbs_confirm'));
    } else if (screenLevel === 'prediabetes') {
        recommendations.push(Tr('prediabetes'));
        recommendations.push(Tr('prediabetes_life'));
    } else if (screenLevel === 'rbs_high') {
        recommendations.push(Tr('dm_rbs_followup'));
    } else {
        recommendations.push(Tr('dm_normal'));
    }

    // Add predefined response for patient
    if (hba1c !== null && hba1c > 7) {
        html += showPredefinedResponse('diabetes');
    }

    html += buildRecBox(recommendations);

    html += showPredefinedResponse('general');
    document.getElementById('diabetesResultContent').innerHTML = html;
    const _diabetesResult = document.getElementById('diabetesResult'); _diabetesResult.classList.remove('show'); void _diabetesResult.offsetWidth; _diabetesResult.classList.add('show');
}

/**
 * makeGauge — Dynamic color gauge
 * @param value       actual value
 * @param min/max     scale bounds
 * @param warnThresh  warning threshold
 * @param dangerThresh danger threshold
 * @param unit / label
 * @param mode  'high_bad'  → green < warn < yellow < danger < red  (cholesterol, LDL, TG, FBS, HbA1c, TSH-high, uric)
 *              'low_bad'   → red < danger < yellow < warn < green  (HDL, Hb, Hct, VitD, Ferritin)
 *              'range_bad' → green in middle, red on both sides      (TSH)
 *              'high_warn' → green < warn < yellow only              (some borderline)
 */
function makeGauge(value, min, max, warnThresh, dangerThresh, unit, label, mode) {
    mode = mode || 'high_bad'; // default: higher = worse
    const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
    const warnPct  = Math.min(100, Math.max(0, ((warnThresh   - min) / (max - min)) * 100));
    const dangerPct= Math.min(100, Math.max(0, ((dangerThresh  - min) / (max - min)) * 100));

    let color = '#27ae60'; // default green

    if (mode === 'high_bad') {
        if (value >= dangerThresh)      color = '#e74c3c';
        else if (value >= warnThresh)   color = '#f39c12';
        else                            color = '#27ae60';
    } else if (mode === 'low_bad') {
        if (value < dangerThresh)       color = '#e74c3c';
        else if (value < warnThresh)    color = '#f39c12';
        else                            color = '#27ae60';
    } else if (mode === 'range_bad') {
        // warnThresh = low-warn, dangerThresh = high-warn
        if (value < warnThresh || value > dangerThresh) color = '#e74c3c';
        else                                             color = '#27ae60';
    }

    return `
    <div style="margin:10px 0 6px;">
        <div style="display:flex;justify-content:space-between;font-size:0.82rem;color:#7f8c8d;margin-bottom:4px;">
            <span>${label}</span><span style="font-weight:700;color:${color}">${value} ${unit}</span>
        </div>
        <div style="background:#ecf0f1;border-radius:8px;height:14px;position:relative;overflow:hidden;">
            <div style="position:absolute;left:0;top:0;height:100%;width:${warnPct}%;background:rgba(39,174,96,0.18);"></div>
            <div style="position:absolute;left:${warnPct}%;top:0;height:100%;width:${Math.max(0,dangerPct-warnPct)}%;background:rgba(243,156,18,0.2);"></div>
            <div style="position:absolute;left:${dangerPct}%;top:0;height:100%;width:${100-dangerPct}%;background:rgba(231,76,60,0.18);"></div>
            <div style="position:absolute;left:0;top:0;height:100%;width:${pct}%;background:${color};border-radius:8px;transition:width 0.7s cubic-bezier(.4,0,.2,1);box-shadow:0 2px 6px ${color}66;"></div>
            <div style="position:absolute;left:calc(min(${pct}%, 96%));top:-2px;transform:translateX(-50%);width:4px;height:18px;background:${color};border-radius:2px;box-shadow:0 0 4px ${color};"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:#aaa;margin-top:3px;"><span>${min}</span><span style="color:${color};font-weight:700;">${value}</span><span>${max}+</span></div>
    </div>`;
}

function analyzeAnemia() {
    const isEn = currentLang === 'en';
    const parsed = readLabFieldsMap([
        'anemiaHb', 'anemiaHct', 'anemiaRBC', 'anemiaMCV', 'anemiaMCH', 'anemiaMCHC',
        'anemiaRDW', 'anemiaWBC', 'anemiaPLT', 'anemiaFerritin', 'anemiaIron',
        'anemiaMPV', 'anemiaANC', 'anemiaALC', 'anemiaMonocytes', 'anemiaEosinophils', 'anemiaBasophils'
    ]);
    const {
        anemiaHb: hb, anemiaHct: hct, anemiaRBC: rbc, anemiaMCV: mcv,
        anemiaMCH: mch, anemiaMCHC: mchc, anemiaRDW: rdw, anemiaWBC: wbc,
        anemiaPLT: plt, anemiaFerritin: ferritin, anemiaIron: serumIron,
        anemiaMPV: mpv, anemiaANC: anc, anemiaALC: alc,
        anemiaMonocytes: mono, anemiaEosinophils: eos, anemiaBasophils: baso
    } = parsed.values;
    const ranges = getGenderRanges(getEffectiveGender(false));
    const isMale = ranges.isMale;

    if (parsed.validCount === 0) {
        if (parsed.invalid.length > 0) {
            const details = parsed.invalid.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'Please correct implausible lab values:\n' : 'يرجى تصحيح القيم غير المنطقية:\n') + details);
        } else {
            showAlert(T('alert_warn'), T('alert_empty'));
        }
        return;
    }

    let html = '';
    if (isUsingDefaultGender(false)) {
        html += buildDefaultGenderNoticeHtml(isEn, false, true);
    }
    html += buildLabValidationWarningHtml(parsed.invalid, isEn, false);
    let recommendations = [];
    let anemiaType = '';
    let addedHypochromic = false;

    // ===== Hemoglobin — unified gender-specific WHO thresholds =====
    if (hb !== null) {
        const { danger: hbDanger, warning: hbWarning, min: hbMin, max: hbMax, rangeText } = ranges.hb;
        let statusText = T('normal'), statusClass = 'normal';
        if (hb < hbDanger) { statusText = T('hb_low'); statusClass = 'danger'; }
        else if (hb < hbWarning) { statusText = T('hb_borderline'); statusClass = 'warning'; }

        const genderNote = `(${isMale ? T('male_ref') : T('female_ref')}: ${rangeText})`;
        html += `<div class="result-item"><span class="result-label">Hemoglobin <small style="color:#aaa">${genderNote}</small></span><span class="result-value ${statusClass}">${hb} g/dL — ${statusText}</span></div>`;
        html += makeGauge(hb, hbMin, hbMax, hbWarning, hbDanger, 'g/dL', 'Hemoglobin', 'low_bad');
        if (hb < hbDanger) recommendations.push(Tr('anemia_confirm'));
        else if (hb < hbWarning) recommendations.push(Tr('hb_borderline_note'));
    }

    // ===== Hematocrit — unified gender-specific thresholds (Male 39–54%, Female 36–48%) =====
    if (hct !== null) {
        const { danger: hctDanger, min: hctMin, max: hctMax, rangeText } = ranges.hct;
        let statusText = T('normal'), statusClass = 'normal';
        if (hct < hctDanger) { statusText = T('hct_low'); statusClass = 'danger'; }
        else if (hct > hctMax) { statusText = isEn ? 'High' : 'مرتفع'; statusClass = 'warning'; }

        const genderNote = `(${isMale ? T('male_ref') : T('female_ref')}: ${rangeText})`;
        html += `<div class="result-item"><span class="result-label">Hematocrit <small style="color:#aaa">${genderNote}</small></span><span class="result-value ${statusClass}">${hct}% — ${statusText}</span></div>`;
        html += makeGauge(hct, hctMin, hctMax + 6, hctDanger, hctMax, '%', 'Hematocrit', 'range_bad');
    }

    // ===== RBC — gender-specific =====
    if (rbc !== null) {
        const r = ranges.rbc;
        let statusText = T('normal'), statusClass = 'normal';
        if (rbc < r.min) {
            statusText = isEn ? 'Low' : 'منخفض';
            statusClass = 'danger';
            recommendations.push(Tr('rbc_low'));
        } else if (rbc > r.max) {
            statusText = isEn ? 'High' : 'مرتفع';
            statusClass = 'warning';
            recommendations.push(Tr('rbc_high'));
        }
        const genderNote = `(${isMale ? T('male_ref') : T('female_ref')}: ${r.rangeText} ×10⁶/µL)`;
        html += `<div class="result-item"><span class="result-label">RBC <small style="color:#aaa">${genderNote}</small></span><span class="result-value ${statusClass}">${rbc} ×10⁶/µL — ${statusText}</span></div>`;
        html += makeGauge(rbc, r.scaleMin, r.scaleMax, r.min, r.max, '×10⁶/µL', 'RBC', 'range_bad');
    }

    // ===== MCV =====
    let mcvEval = null;
    if (mcv !== null) {
        mcvEval = evaluateMcvStatus(mcv, hb, ferritin, ranges);
        const statusText = isEn ? mcvEval.en : mcvEval.ar;
        const statusClass = mcvEval.status;
        if (mcvEval.tier === 'microcytic') anemiaType = 'microcytic';
        else if (mcvEval.tier === 'mild_microcytic') anemiaType = 'mild_microcytic';
        else if (mcvEval.tier === 'macrocytic') anemiaType = 'macrocytic';

        html += `<div class="result-item"><span class="result-label">MCV <small style="color:#aaa">(80–100 fL)</small></span><span class="result-value ${statusClass}">${mcv} fL — ${statusText}</span></div>`;
        html += makeGauge(mcv, 60, 120, 80, 100, 'fL', 'MCV', 'range_bad');
    }

    // ===== MCH =====
    if (mch !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (mch < 27.0) {
            statusText = isEn ? 'Low (Hypochromic)' : 'منخفض (Hypochromic)';
            statusClass = mch < 24.0 ? 'danger' : 'warning';
            if (!addedHypochromic) { recommendations.push(Tr('mch_mchc_low')); addedHypochromic = true; }
        } else if (mch > 33.0) {
            statusText = isEn ? 'High (Hyperchromic)' : 'مرتفع (Hyperchromic)';
            statusClass = 'warning';
        }
        html += `<div class="result-item"><span class="result-label">MCH <small style="color:#aaa">(27.0–33.0 pg)</small></span><span class="result-value ${statusClass}">${mch} pg — ${statusText}</span></div>`;
        html += makeGauge(mch, 20, 40, 27.0, 33.0, 'pg', 'MCH', 'range_bad');
    }

    // ===== MCHC =====
    if (mchc !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (mchc < 32.0) {
            statusText = isEn ? 'Low (Hypochromic)' : 'منخفض (Hypochromic)';
            statusClass = mchc < 30.0 ? 'danger' : 'warning';
            if (!addedHypochromic) { recommendations.push(Tr('mch_mchc_low')); addedHypochromic = true; }
        } else if (mchc > 36.0) {
            statusText = isEn ? 'High' : 'مرتفع';
            statusClass = 'warning';
        }
        html += `<div class="result-item"><span class="result-label">MCHC <small style="color:#aaa">(32.0–36.0 g/dL)</small></span><span class="result-value ${statusClass}">${mchc} g/dL — ${statusText}</span></div>`;
        html += makeGauge(mchc, 28, 40, 32.0, 36.0, 'g/dL', 'MCHC', 'range_bad');
    }

    // ===== RDW-CV =====
    if (rdw !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (rdw > 14.5) {
            statusText = isEn ? 'Elevated (Anisocytosis)' : 'مرتفع (تفاوت الحجم — Anisocytosis)';
            statusClass = rdw > 16.5 ? 'danger' : 'warning';
            recommendations.push((anemiaType === 'microcytic' || anemiaType === 'mild_microcytic') ? Tr('rdw_high_micro') : Tr('rdw_high'));
        } else if (rdw < 11.5) {
            statusText = isEn ? 'Low' : 'منخفض';
            statusClass = 'warning';
        }
        html += `<div class="result-item"><span class="result-label">RDW-CV <small style="color:#aaa">(11.5–14.5%)</small></span><span class="result-value ${statusClass}">${rdw}% — ${statusText}</span></div>`;
        html += makeGauge(rdw, 10, 22, 11.5, 14.5, '%', 'RDW-CV', 'range_bad');
    }

    // ===== WBC =====
    if (wbc !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (wbc < 4.0) {
            statusText = isEn ? 'Low — Leukopenia' : 'منخفض — نقص كريات بيضاء (Leukopenia)';
            statusClass = 'danger';
            recommendations.push(Tr('wbc_low'));
        } else if (wbc > 11.0) {
            statusText = isEn ? 'High — Leukocytosis' : 'مرتفع — زيادة كريات بيضاء (Leukocytosis)';
            statusClass = 'danger';
            recommendations.push(Tr('wbc_high'));
        }
        html += `<div class="result-item"><span class="result-label">WBC <small style="color:#aaa">(4.0–11.0 ×10³/µL)</small></span><span class="result-value ${statusClass}">${wbc} ×10³/µL — ${statusText}</span></div>`;
        html += makeGauge(wbc, 1, 20, 4.0, 11.0, '×10³/µL', 'WBC', 'range_bad');
    }

    // ===== Platelets =====
    if (plt !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (plt < 150) {
            statusText = isEn ? 'Low — Thrombocytopenia' : 'منخفض — نقص صفائح (Thrombocytopenia)';
            statusClass = 'danger';
            recommendations.push(Tr('plt_low'));
        } else if (plt > 450) {
            statusText = isEn ? 'High — Thrombocytosis' : 'مرتفع — زيادة صفائح (Thrombocytosis)';
            statusClass = plt > 600 ? 'danger' : 'warning';
            recommendations.push(Tr('plt_high'));
        }
        html += `<div class="result-item"><span class="result-label">Platelets <small style="color:#aaa">(150–450 ×10³/µL)</small></span><span class="result-value ${statusClass}">${plt} ×10³/µL — ${statusText}</span></div>`;
        html += makeGauge(plt, 50, 600, 150, 450, '×10³/µL', 'Platelets', 'range_bad');
    }

    // ===== Ferritin — calm iron-stores tiers + inflammation/anemia context =====
    if (ferritin !== null) {
        const { danger: ferDanger, warning: ferWarning, max: ferMax, rangeText } = ranges.ferritin;
        const ferEval = evaluateFerritinStatus(ferritin, ranges);
        const statusText = isEn ? ferEval.en : ferEval.ar;

        const genderNote = `(${isMale ? T('male_ref') : T('female_ref')}: ${rangeText})`;
        html += `<div class="result-item"><span class="result-label">Ferritin <small style="color:#aaa">${genderNote}</small></span><span class="result-value ${ferEval.status}">${ferritin} ng/mL — ${statusText}</span></div>`;
        html += makeGauge(ferritin, 0, ferMax, ferWarning, ferDanger, 'ng/mL', 'Ferritin', 'low_bad');
        if (ferEval.tier === 'depleted') recommendations.push(Tr('ferritin_low'));
        else if (ferEval.tier === 'borderline') recommendations.push(Tr('ferritin_borderline'));
        else if (ferEval.tier === 'elevated') recommendations.push(Tr('ferritin_elevated'));
        recommendations.push(Tr('ferritin_context'));
    }

    // ===== Serum Iron =====
    if (serumIron !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (serumIron < 65) {
            statusText = isEn ? 'Low Serum Iron' : 'انخفاض الحديد المصلي';
            statusClass = serumIron < 45 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Low serum iron — interpret together with Ferritin, TIBC/transferrin saturation, Hemoglobin, and MCV (serum iron fluctuates diurnally).'
                : 'انخفاض الحديد المصلي — يُفسّر دائماً مع الفيريتين وTIBC والهيموجلوبين وMCV (لأن الحديد المصلي يتغيّر خلال اليوم).');
        } else if (serumIron > 175) {
            statusText = isEn ? 'Elevated Serum Iron' : 'ارتفاع الحديد المصلي';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Elevated serum iron — confirm fasting sample, recent iron supplements, and correlate with Ferritin and transferrin saturation.'
                : 'ارتفاع الحديد المصلي — تحقق من الصيام أو تناول مكملات الحديد وفسّره مع الفيريتين ونسبة تشبّع الترانسفيرين.');
        }
        html += `<div class="result-item"><span class="result-label">Serum Iron <small style="color:#aaa">(65–175 µg/dL)</small></span><span class="result-value ${statusClass}">${serumIron} µg/dL — ${statusText}</span></div>`;
        html += makeGauge(serumIron, 20, 240, 65, 175, 'µg/dL', 'Serum Iron', 'range_bad');
    }

    // ===== MPV =====
    if (mpv !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.mpv;
        let statusText = T('normal'), statusClass = 'normal';
        if (mpv < t.low) {
            statusText = isEn ? 'Low MPV' : 'انخفاض MPV';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Low MPV (<7.5 fL) — interpret alongside total platelet count and clinical context.'
                : 'انخفاض MPV (<7.5 fL) — يُفسّر دائماً مع إجمالي الصفائح الدموية والتقييم السريري.');
        } else if (mpv > t.high) {
            statusText = isEn ? 'High MPV' : 'ارتفاع MPV';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Elevated MPV (>11.5 fL) — may reflect increased platelet turnover or larger platelets; interpret with total platelet count.'
                : 'ارتفاع MPV (>11.5 fL) — قد يعكس زيادة تجدد الصفائح أو كبر حجمها؛ يُفسّر مع إجمالي الصفائح الدموية.');
        }
        html += `<div class="result-item"><span class="result-label">MPV <small style="color:#aaa">(${t.low}–${t.high} fL)</small></span><span class="result-value ${statusClass}">${mpv} fL — ${statusText}</span></div>`;
        html += makeGauge(mpv, 5, 15, t.low, t.high, 'fL', 'MPV', 'range_bad');
    }

    // ===== Absolute WBC Differential (×10³/µL) =====
    if (anc !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.anc;
        let statusText = T('normal'), statusClass = 'normal';
        if (anc < t.severeLow) {
            statusText = isEn ? 'Severe Neutropenia (< 0.5)' : 'نقص عدلات شديد (< 0.5)';
            statusClass = 'danger';
            recommendations.push(isEn
                ? '🚨 Severe Neutropenia (ANC < 0.5 ×10³/µL) — urgent medical evaluation required due to high risk of serious infection; seek immediate care if fever develops.'
                : '🚨 نقص عدلات شديد (ANC < 0.5 ×10³/µL) — يتطلب تقييماً طبياً عاجلاً بسبب ارتفاع خطر العدوى الخطيرة، خاصةً عند ظهور حمى.');
        } else if (anc < t.low) {
            statusText = isEn ? 'Low — Neutropenia' : 'منخفض — نقص العدلات (Neutropenia)';
            statusClass = 'danger';
            recommendations.push(isEn
                ? '⚠️ Neutropenia (ANC < 1.5 ×10³/µL) — review recent infections, offending medications, and consult a physician promptly if fever occurs.'
                : '⚠️ نقص العدلات (ANC < 1.5 ×10³/µL) — راجع العدوى الحديثة أو الأدوية المسببة واستشر الطبيب فوراً عند حدوث حمى.');
        } else if (anc > t.high) {
            statusText = isEn ? 'High (Neutrophilia)' : 'مرتفع (Neutrophilia)';
            statusClass = anc > t.markedHigh ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Elevated ANC (> 7.5 ×10³/µL) — often reflects bacterial infection, inflammation, stress, or corticosteroids; correlate clinically.'
                : 'ارتفاع العدلات المطلقة (> 7.5 ×10³/µL) — قد يشير لعدوى بكتيرية أو التهاب أو إجهاد أو استخدام الكورتيزون.');
        }
        html += `<div class="result-item"><span class="result-label">Absolute Neutrophils (ANC) <small style="color:#aaa">(${t.low}–${t.high} ×10³/µL)</small></span><span class="result-value ${statusClass}">${anc} ×10³/µL — ${statusText}</span></div>`;
        html += makeGauge(anc, 0, 12, t.low, t.high, '×10³/µL', 'ANC', 'range_bad');
    }
    if (alc !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.alc;
        let statusText = T('normal'), statusClass = 'normal';
        if (alc < t.low) { statusText = isEn ? 'Low (Lymphopenia)' : 'منخفض (Lymphopenia)'; statusClass = 'warning'; }
        else if (alc > t.high) { statusText = isEn ? 'High (Lymphocytosis)' : 'مرتفع (Lymphocytosis)'; statusClass = 'warning'; }
        html += `<div class="result-item"><span class="result-label">Absolute Lymphocytes (ALC) <small style="color:#aaa">(${t.low}–${t.high} ×10³/µL)</small></span><span class="result-value ${statusClass}">${alc} ×10³/µL — ${statusText}</span></div>`;
        html += makeGauge(alc, 0, 6, t.low, t.high, '×10³/µL', 'ALC', 'range_bad');
    }
    if (mono !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.monocytes;
        let statusText = T('normal'), statusClass = 'normal';
        if (mono < t.low) { statusText = isEn ? 'Low' : 'منخفض'; statusClass = 'warning'; }
        else if (mono > t.high) { statusText = isEn ? 'High (Monocytosis)' : 'مرتفع (Monocytosis)'; statusClass = 'warning'; }
        html += `<div class="result-item"><span class="result-label">Absolute Monocytes <small style="color:#aaa">(${t.low}–${t.high} ×10³/µL)</small></span><span class="result-value ${statusClass}">${mono} ×10³/µL — ${statusText}</span></div>`;
        html += makeGauge(mono, 0, 1.6, t.low, t.high, '×10³/µL', 'Monocytes', 'range_bad');
    }
    if (eos !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.eosinophils;
        let statusText = T('normal'), statusClass = 'normal';
        if (eos > t.high) {
            statusText = isEn ? 'High (Eosinophilia)' : 'مرتفع (Eosinophilia)';
            statusClass = eos > t.markedHigh ? 'danger' : 'warning';
        }
        html += `<div class="result-item"><span class="result-label">Absolute Eosinophils <small style="color:#aaa">(${t.low}–${t.high} ×10³/µL)</small></span><span class="result-value ${statusClass}">${eos} ×10³/µL — ${statusText}</span></div>`;
        html += makeGauge(eos, 0, 1.5, 0, t.high, '×10³/µL', 'Eosinophils', 'range_bad');
    }
    if (baso !== null) {
        const t = LAB_CLINICAL_THRESHOLDS.basophils;
        let statusText = T('normal'), statusClass = 'normal';
        if (baso > t.high) {
            statusText = isEn ? 'High (Basophilia)' : 'مرتفع (Basophilia)';
            statusClass = 'warning';
        }
        html += `<div class="result-item"><span class="result-label">Absolute Basophils <small style="color:#aaa">(${t.low}–${t.high} ×10³/µL)</small></span><span class="result-value ${statusClass}">${baso} ×10³/µL — ${statusText}</span></div>`;
        html += makeGauge(baso, 0, 0.5, 0, t.high, '×10³/µL', 'Basophils', 'range_bad');
    }

    if (anemiaType === 'mild_microcytic') {
        if (mcvEval && mcvEval.isIsolatedMild) {
            recommendations.push(Tr('mcv_mild_isolated'));
        } else {
            recommendations.push(Tr('mcv_mild_context'));
            recommendations.push(Tr('microcytic_labs'));
        }
    } else if (anemiaType === 'microcytic') {
        recommendations.push(Tr('microcytic'));
        recommendations.push(Tr('microcytic_labs'));
    } else if (anemiaType === 'macrocytic') {
        recommendations.push(Tr('macrocytic'));
        recommendations.push(Tr('macrocytic_labs'));
    }

    html += buildRecBox(recommendations);

    if (hb !== null && hb < ranges.hb.danger) html += showPredefinedResponse('anemia');
    html += showPredefinedResponse('general');
    document.getElementById('anemiaResultContent').innerHTML = html;
    const _anemiaResult = document.getElementById('anemiaResult'); _anemiaResult.classList.remove('show'); void _anemiaResult.offsetWidth; _anemiaResult.classList.add('show');
}

function analyzeThyroid() {
    const isEn = currentLang === 'en';
    const parsed = readLabFieldsMap(['thyroidTSH', 'thyroidT4', 'hormoneProlactin', 'hormoneTestosterone', 'hormonePSA']);
    const { thyroidTSH: tsh, thyroidT4: ft4, hormoneProlactin: prl, hormoneTestosterone: testo, hormonePSA: psa } = parsed.values;
    const gRanges = getGenderRanges(getEffectiveGender(false));
    const isMale = gRanges.isMale;

    if (parsed.validCount === 0 && (!parsed.unitBlocked || parsed.unitBlocked.length === 0)) {
        if (parsed.invalid.length > 0) {
            const details = parsed.invalid.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'Please correct implausible lab values:\n' : 'يرجى تصحيح القيم غير المنطقية:\n') + details);
        } else {
            showAlert(T('alert_warn'), T('alert_empty'));
        }
        return;
    }

    let html = ((prl !== null || testo !== null || psa !== null) && isUsingDefaultGender(false))
        ? buildDefaultGenderNoticeHtml(isEn, false, true)
        : '';
    html += buildUnitBlockedNoticeHtml(parsed.unitBlocked, isEn);
    html += buildLabValidationWarningHtml(parsed.invalid, isEn, false);
    let recommendations = [];
    let showThyroidAdvice = false;

    if (tsh !== null) {
        let status = 'normal', statusText = T('normal'), statusClass = 'normal';
        if (tsh > 4.5) { status = 'danger'; statusText = T('tsh_high'); statusClass = 'danger'; showThyroidAdvice = true; }
        else if (tsh < 0.4) { status = 'warning'; statusText = T('tsh_low'); statusClass = 'warning'; }

        html += `<div class="result-item"><span class="result-label">TSH</span><span class="result-value ${statusClass}">${tsh} mIU/L - ${statusText}</span></div>`;
        html += makeGauge(tsh, 0, 8, 0.4, 4.5, 'mIU/L', 'TSH', 'range_bad');

        if (tsh > 4.5) {
            recommendations.push(Tr('hypothyroid'));
            recommendations.push(Tr('hypothyroid_sx'));
        }
        if (tsh < 0.4) {
            recommendations.push(Tr('hyperthyroid'));
            recommendations.push(Tr('hyperthyroid_sx'));
        }
    }

    if (ft4 !== null) {
        let status = 'normal', statusText = T('normal'), statusClass = 'normal';
        if (ft4 < 0.8) { status = 'danger'; statusText = T('ft4_low'); statusClass = 'danger'; }
        else if (ft4 > 1.8) { status = 'warning'; statusText = T('ft4_high'); statusClass = 'warning'; }

        html += `<div class="result-item"><span class="result-label">Free T4</span><span class="result-value ${statusClass}">${ft4} ng/dL - ${statusText}</span></div>`;
        html += makeGauge(ft4, 0.4, 2.5, 0.8, 1.8, 'ng/dL', 'Free T4', 'range_bad');
    }

    if (prl !== null) {
        const r = gRanges.prolactin;
        let statusText = T('normal'), statusClass = 'normal';
        if (prl > r.max) {
            statusText = isEn ? 'High (Hyperprolactinemia)' : 'مرتفع (Hyperprolactinemia)';
            statusClass = prl > r.max * 2 ? 'danger' : 'warning';
        } else if (prl < r.min) {
            statusText = isEn ? 'Low' : 'منخفض';
            statusClass = 'warning';
        }
        const gNote = `(${isMale ? T('male_ref') : (isEn ? 'Female non-pregnant' : 'أنثى غير حامل')}: ${r.rangeText} ng/mL)`;
        html += `<div class="result-item"><span class="result-label">Prolactin <small style="color:#aaa">${gNote}</small></span><span class="result-value ${statusClass}">${prl} ng/mL — ${statusText}</span></div>`;
        html += makeGauge(prl, r.scaleMin, r.scaleMax, r.min, r.max, 'ng/mL', 'Prolactin', 'range_bad');
        if (prl > r.max) {
            recommendations.push(getProlactinClinicalNote(isMale, isEn, false));
        }
    }

    if (testo !== null) {
        const r = gRanges.testosterone;
        let statusText = T('normal'), statusClass = 'normal';
        if (testo < r.min) { statusText = isEn ? 'Low' : 'منخفض'; statusClass = 'warning'; }
        else if (testo > r.max) { statusText = isEn ? 'High' : 'مرتفع'; statusClass = 'warning'; }
        const gNote = `(${isMale ? T('male_ref') : T('female_ref')}: ${r.rangeText} ng/dL)`;
        html += `<div class="result-item"><span class="result-label">Total Testosterone <small style="color:#aaa">${gNote}</small></span><span class="result-value ${statusClass}">${testo} ng/dL — ${statusText}</span></div>`;
        html += makeGauge(testo, r.scaleMin, r.scaleMax, r.min, r.max, 'ng/dL', 'Total Testosterone', 'range_bad');
        recommendations.push(isEn
            ? 'Total Testosterone note: Early-morning fasting samples (8–10 AM) are recommended for adult men (1 nmol/L ≈ 28.84 ng/dL); confirm low values with a repeat morning test.'
            : 'ملاحظة التستوستيرون الكلي: يُفضّل السحب الصباحي (8–10 صباحاً) للرجال البالغين (1 nmol/L ≈ 28.84 ng/dL)، مع تأكيد القيم المنخفضة بإعادة الفحص صباحاً.');
    }

    if (psa !== null) {
        if (!isMale) {
            html += `<div class="result-item"><span class="result-label">Total PSA</span><span class="result-value normal">${isEn ? 'N/A — Male-specific marker' : 'غير منطبق — تحليل خاص بالذكور'}</span></div>`;
        } else {
            const t = LAB_CLINICAL_THRESHOLDS.psa;
            let statusText = T('normal'), statusClass = 'normal';
            if (psa > t.highAlert) {
                statusText = isEn ? 'Markedly Elevated (> 10 ng/mL)' : 'مرتفع جداً (> 10 ng/mL)';
                statusClass = 'danger';
            } else if (psa >= t.normalMax) {
                statusText = isEn ? 'Elevated (≥ 4.0 ng/mL — Evaluate)' : 'مرتفع (≥ 4.0 ng/mL — يتطلب تقييماً)';
                statusClass = 'warning';
            }
            html += `<div class="result-item"><span class="result-label">Total PSA <small style="color:#aaa">(&lt;${t.normalMax.toFixed(1)} ng/mL)</small></span><span class="result-value ${statusClass}">${psa} ng/mL — ${statusText}</span></div>`;
            html += makeGauge(psa, 0, 15, t.normalMax, t.highAlert, 'ng/mL', 'Total PSA', 'high_bad');
            if (psa >= t.normalMax) {
                recommendations.push(isEn
                    ? 'Total PSA note: Age-specific reference ranges apply. Elevated PSA is not specific for cancer — benign prostatic hyperplasia (BPH), prostatitis, or recent manipulation/cycling can also elevate levels.'
                    : 'ملاحظة Total PSA: تُطبّق نطاقات مرجعية حسب العمر، وارتفاع PSA غير خاص بالسرطان وحده — فقد يرتفع بسبب تضخم البروستاتا الحميد (BPH) أو التهاب البروستاتا أو الفحص/المجهود الحديث.');
            }
        }
    }

    html += buildRecBox(recommendations);

    // Add thyroid medication advice
    if (showThyroidAdvice) {
        html += `<div class="predefined-response" style="background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%); border-color: var(--warning); color: #856404;">
            <strong>${T('med_advice_title')}</strong><br>${thyroidMedicationAdvice[currentLang] || thyroidMedicationAdvice.ar}
        </div>`;
    }

    html += showPredefinedResponse('general');
    document.getElementById('thyroidResultContent').innerHTML = html;
    const _thyroidResult = document.getElementById('thyroidResult'); _thyroidResult.classList.remove('show'); void _thyroidResult.offsetWidth; _thyroidResult.classList.add('show');
}

function analyzeVitaminD() {
    const isEn = currentLang === 'en';
    const parsed = readLabFieldsMap(['vitaminD', 'vitaminB12', 'mineralMg']);
    const { vitaminD: value, vitaminB12: b12, mineralMg: mg } = parsed.values;

    if (parsed.validCount === 0 && (!parsed.unitBlocked || parsed.unitBlocked.length === 0)) {
        if (parsed.invalid.length > 0) {
            const details = parsed.invalid.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'Please correct implausible lab values:\n' : 'يرجى تصحيح القيم غير المنطقية:\n') + details);
        } else {
            showAlert(T('alert_warn'), T('alert_empty'));
        }
        return;
    }

    let html = buildUnitBlockedNoticeHtml(parsed.unitBlocked, isEn) + buildLabValidationWarningHtml(parsed.invalid, isEn, false);
    let recommendations = [];

    if (value !== null) {
        let statusText = T('vitd_sufficient'), statusClass = 'normal';
        if (value < 20) {
            statusText = T('vitd_severe');
            statusClass = 'danger';
            recommendations.push(Tr('vitd_severe'));
            recommendations.push(Tr('vitd_severe_sx'));
        } else if (value < 30) {
            statusText = T('vitd_insufficient');
            statusClass = 'warning';
            recommendations.push(Tr('vitd_insufficient'));
            recommendations.push(Tr('vitd_sun'));
        } else {
            recommendations.push(Tr('vitd_ok'));
            recommendations.push(Tr('vitd_monitor'));
        }

        html += `<div class="result-item"><span class="result-label">Vitamin D</span><span class="result-value ${statusClass}">${value} ng/mL - ${statusText}</span></div>`;
        html += makeGauge(value, 0, 100, 30, 20, 'ng/mL', 'Vitamin D', 'low_bad');
        html += `<div class="result-item"><span class="result-label">${T('vitd_ideal')}</span><span class="result-value normal">30-100 ng/mL</span></div>`;
    }

    if (b12 !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (b12 < 187) {
            statusText = isEn ? 'Low — Vitamin B12 Deficiency' : 'منخفض — نقص فيتامين ب12';
            statusClass = 'danger';
            recommendations.push(isEn
                ? 'Low Vitamin B12 (<187 pg/mL) — evaluate symptoms (fatigue, paresthesia), CBC/MCV, and metformin or PPI use with your physician.'
                : 'انخفاض فيتامين ب12 (<187 pg/mL) — يُنصح بتقييم الأعراض (التعب أو التنميل) وMCV ومراجعة استخدام الميتفورمين أو أدوية الحموضة (PPI) مع الطبيب.');
        } else if (b12 < 300) {
            statusText = isEn ? 'Borderline Low' : 'حدودي منخفض';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Borderline-low Vitamin B12 (187–299 pg/mL) — consider dietary intake, chronic metformin/PPI exposure, and clinical follow-up.'
                : 'فيتامين ب12 حدودي منخفض (187–299 pg/mL) — يُنصح بمراجعة التغذية أو الاستخدام المزمن للميتفورمين/PPI والمتابعة الطبية.');
        } else if (b12 > 883) {
            statusText = isEn ? 'Elevated' : 'مرتفع';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Elevated Vitamin B12 (>883 pg/mL) — often reflects recent B12 supplementation; review supplements with your doctor.'
                : 'ارتفاع فيتامين ب12 (>883 pg/mL) — غالباً يرتبط بتناول مكملات أو حقن ب12 مؤخراً؛ يُنصح بمراجعتها مع الطبيب.');
        }
        html += `<div class="result-item"><span class="result-label">Vitamin B12 <small style="color:#aaa">(187–883 pg/mL)</small></span><span class="result-value ${statusClass}">${b12} pg/mL — ${statusText}</span></div>`;
        html += makeGauge(b12, 100, 1100, 187, 883, 'pg/mL', 'Vitamin B12', 'range_bad');
    }

    if (mg !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (mg < 1.6) {
            statusText = isEn ? 'Low (Hypomagnesemia)' : 'منخفض (نقص المغنيسيوم)';
            statusClass = mg < 1.3 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Low Magnesium (<1.6 mg/dL) — review loop/thiazide diuretics, long-term PPIs, and correlate with potassium and calcium levels.'
                : 'انخفاض المغنيسيوم (<1.6 mg/dL) — يُنصح بمراجعة مدرات البول أو أدوية الحموضة (PPI) طويلة الأمد ومطابقته مع البوتاسيوم والكالسيوم.');
        } else if (mg > 2.6) {
            statusText = isEn ? 'High (Hypermagnesemia)' : 'مرتفع (زيادة المغنيسيوم)';
            statusClass = mg > 3.5 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Elevated Magnesium (>2.6 mg/dL) — review magnesium-containing antacids/laxatives and check renal function (eGFR).'
                : 'ارتفاع المغنيسيوم (>2.6 mg/dL) — راجع مضادات الحموضة أو الملينات المحتوية على المغنيسيوم مع تقييم وظائف الكلى.');
        }
        html += `<div class="result-item"><span class="result-label">Magnesium <small style="color:#aaa">(1.6–2.6 mg/dL)</small></span><span class="result-value ${statusClass}">${mg} mg/dL — ${statusText}</span></div>`;
        html += makeGauge(mg, 0.8, 4.0, 1.6, 2.6, 'mg/dL', 'Magnesium', 'range_bad');
    }

    html += buildRecBox(recommendations);

    html += showPredefinedResponse('general');
    document.getElementById('vitaminResultContent').innerHTML = html;
    const _vitaminResult = document.getElementById('vitaminResult'); _vitaminResult.classList.remove('show'); void _vitaminResult.offsetWidth; _vitaminResult.classList.add('show');
}

// Externalized to ./js/calculators.js (buildChemCalcTransferBarHtml, syncChemCalcTransferBar, transferChemistryToCalculators)

function analyzeChemistry() {
    const isEn = currentLang === 'en';
    const gender = getEffectiveGender(false);
    const crRange = getGenderRanges(gender).creatinine;
    const parsed = readLabFieldsMap(['chemSodium', 'chemPotassium', 'chemBUN', 'chemCreatinine', 'chemALT', 'chemAST', 'chemAlbumin', 'chemCRP']);
    const {
        chemSodium: na,
        chemPotassium: k,
        chemBUN: bun,
        chemCreatinine: cr,
        chemALT: alt,
        chemAST: ast,
        chemAlbumin: alb,
        chemCRP: crp
    } = parsed.values;

    if (parsed.validCount === 0 && (!parsed.unitBlocked || parsed.unitBlocked.length === 0)) {
        if (parsed.invalid.length > 0) {
            const details = parsed.invalid.map(item => '• ' + formatLabNumberWarning(item, isEn)).join('\n');
            showAlert(T('alert_warn'), (isEn ? 'Please correct implausible lab values:\n' : 'يرجى تصحيح القيم غير المنطقية:\n') + details);
        } else {
            showAlert(T('alert_warn'), T('alert_empty'));
        }
        return;
    }

    let html = (cr !== null && isUsingDefaultGender(false)) ? buildDefaultGenderNoticeHtml(isEn, false, true) : '';
    html += buildUnitBlockedNoticeHtml(parsed.unitBlocked, isEn);
    html += buildLabValidationWarningHtml(parsed.invalid, isEn, false);
    let recommendations = [];

    if (na !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (na < 136) {
            statusText = isEn ? 'Low (Hyponatremia)' : 'منخفض (نقص الصوديوم)';
            statusClass = na < 130 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Low Sodium (<136 mmol/L) — assess hydration status, diuretics (especially thiazides), SSRIs, and consult a physician.'
                : 'انخفاض الصوديوم (<136 mmol/L) — يُنصح بتقييم السوائل ومراجعة مدرات البول (خصوصاً الثيازيد) مع الطبيب.');
        } else if (na > 145) {
            statusText = isEn ? 'High (Hypernatremia)' : 'مرتفع (ارتفاع الصوديوم)';
            statusClass = na > 150 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Elevated Sodium (>145 mmol/L) — evaluate hydration/fluid balance and consult a physician.'
                : 'ارتفاع الصوديوم (>145 mmol/L) — يُنصح بتقييم الجفاف وتوازن السوائل ومراجعة الطبيب.');
        }
        html += `<div class="result-item"><span class="result-label">Sodium (Na⁺) <small style="color:#aaa">(136–145 mmol/L)</small></span><span class="result-value ${statusClass}">${na} mmol/L — ${statusText}</span></div>`;
        html += makeGauge(na, 120, 160, 136, 145, 'mmol/L', 'Sodium', 'range_bad');
    }

    if (k !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (k < 3.5) {
            statusText = isEn ? 'Low (Hypokalemia)' : 'منخفض (نقص البوتاسيوم)';
            statusClass = k < 3.0 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Low Potassium (<3.5 mmol/L) — review loop/thiazide diuretics, GI losses, and check Magnesium; seek medical follow-up.'
                : 'انخفاض البوتاسيوم (<3.5 mmol/L) — راجع مدرات البول ومستوى المغنيسيوم واستشر الطبيب لتحديد الحاجة للتعويض.');
        } else if (k > 5.1) {
            statusText = isEn ? 'High (Hyperkalemia)' : 'مرتفع (ارتفاع البوتاسيوم)';
            statusClass = k > 5.5 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Elevated Potassium (>5.1 mmol/L) — review ACEi/ARB, spironolactone, potassium supplements, NSAIDs, and renal function promptly with a physician.'
                : 'ارتفاع البوتاسيوم (>5.1 mmol/L) — يُنصح بمراجعة الطبيب قريباً وتقييم أدوية ACEi/ARB وسبيرونولاكتون ومكملات البوتاسيوم ووظائف الكلى.');
        }
        html += `<div class="result-item"><span class="result-label">Potassium (K⁺) <small style="color:#aaa">(3.5–5.1 mmol/L)</small></span><span class="result-value ${statusClass}">${k} mmol/L — ${statusText}</span></div>`;
        html += makeGauge(k, 2.5, 6.5, 3.5, 5.1, 'mmol/L', 'Potassium', 'range_bad');
    }

    if (bun !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (bun > 20) {
            statusText = isEn ? 'Elevated BUN' : 'ارتفاع اليوريا (BUN)';
            statusClass = bun > 35 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Elevated BUN (>20 mg/dL) — evaluate hydration status, high protein intake, NSAIDs/diuretics, and correlate with Serum Creatinine and eGFR.'
                : 'ارتفاع BUN (>20 mg/dL) — يُفسّر مع الكرياتينين وeGFR وحالة الترطيب ومراجعة المسكنات أو مدرات البول مع الطبيب.');
        } else if (bun < 6) {
            statusText = isEn ? 'Low BUN' : 'انخفاض BUN';
            statusClass = 'warning';
        }
        html += `<div class="result-item"><span class="result-label">BUN <small style="color:#aaa">(6–20 mg/dL)</small></span><span class="result-value ${statusClass}">${bun} mg/dL — ${statusText}</span></div>`;
        html += makeGauge(bun, 0, 50, 6, 20, 'mg/dL', 'BUN', 'range_bad');
    }

    if (cr !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (cr > crRange.markedHigh) {
            statusText = isEn ? 'Markedly Elevated' : 'مرتفع بشكل ملحوظ';
            statusClass = 'danger';
            recommendations.push(isEn
                ? `Markedly Elevated Serum Creatinine (>${crRange.markedHigh} mg/dL) — calculate eGFR/CrCl, review nephrotoxic agents (NSAIDs, aminoglycosides, contrast) and renal dose adjustments, and consult a physician promptly.`
                : `ارتفاع ملحوظ في الكرياتينين (>${crRange.markedHigh} mg/dL) — يُنصح بحساب eGFR / CrCl ومراجعة الأدوية المؤثرة على الكلى (كالمسكنات) وتعديل الجرعات واستشارة الطبيب قريباً.`);
        } else if (cr > crRange.max) {
            statusText = isEn ? 'Elevated' : 'مرتفع';
            statusClass = 'warning';
            recommendations.push(isEn
                ? `Elevated Serum Creatinine (>${crRange.max} mg/dL) — calculate eGFR/CrCl using the Renal Calculator, assess hydration and medications (NSAIDs, ACEi/ARB, diuretics), and follow up with a physician.`
                : `ارتفاع الكرياتينين (>${crRange.max} mg/dL) — يُنصح بحساب eGFR / CrCl عبر الحاسبة الكلوية وتقييم الترطيب والأدوية والمتابعة مع الطبيب.`);
        } else if (cr < crRange.lowWarn) {
            statusText = isEn ? 'Low' : 'منخفض';
            statusClass = 'warning';
            recommendations.push(isEn
                ? `Low Serum Creatinine (<${crRange.lowWarn} mg/dL) — may reflect low muscle mass, pregnancy, or nutritional state; interpret in clinical context.`
                : `انخفاض الكرياتينين (<${crRange.lowWarn} mg/dL) — قد يعكس قلة الكتلة العضلية أو الحمل أو الحالة التغذوية؛ يُفسّر سريرياً.`);
        }
        const genderLbl = gender === 'male' ? T('male_ref') : T('female_ref');
        html += `<div class="result-item"><span class="result-label">Serum Creatinine <small style="color:#aaa">(${crRange.rangeText} mg/dL — ${genderLbl})</small></span><span class="result-value ${statusClass}">${cr} mg/dL — ${statusText}</span></div>`;
        html += makeGauge(cr, crRange.scaleMin, crRange.scaleMax, crRange.max, crRange.markedHigh, 'mg/dL', 'Serum Creatinine', 'high_bad');
    }

    if (alt !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (alt > 55) {
            statusText = isEn ? 'Elevated ALT' : 'ارتفاع إنزيم الكبد ALT';
            statusClass = alt > 110 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Elevated ALT (>55 U/L) — review hepatically metabolized drugs/supplements (e.g., high-dose paracetamol, statins, herbals) and follow up with a physician.'
                : 'ارتفاع ALT (>55 U/L) — يُنصح بمراجعة الأدوية والمكملات المؤثرة على الكبد (مثل الجرعات العالية من الباراسيتامول أو الأعشاب) والمتابعة مع الطبيب.');
        }
        html += `<div class="result-item"><span class="result-label">ALT (SGPT) <small style="color:#aaa">(0–55 U/L)</small></span><span class="result-value ${statusClass}">${alt} U/L — ${statusText}</span></div>`;
        html += makeGauge(alt, 0, 150, 55, 110, 'U/L', 'ALT', 'high_bad');
    }

    if (ast !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (ast > 40) {
            statusText = isEn ? 'Elevated AST' : 'ارتفاع إنزيم الكبد AST';
            statusClass = ast > 80 ? 'danger' : 'warning';
            recommendations.push(isEn
                ? 'Elevated AST (>40 U/L) — correlate with ALT, muscle exertion/statin myopathy, and clinical evaluation.'
                : 'ارتفاع AST (>40 U/L) — يُفسّر مع ALT والمجهود العضلي أو أدوية الكوليسترول ويُنصح بالمراجعة الطبية.');
        }
        html += `<div class="result-item"><span class="result-label">AST (SGOT) <small style="color:#aaa">(0–40 U/L)</small></span><span class="result-value ${statusClass}">${ast} U/L — ${statusText}</span></div>`;
        html += makeGauge(ast, 0, 120, 40, 80, 'U/L', 'AST', 'high_bad');
    }

    if (alb !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (alb < 2.8) {
            statusText = isEn ? 'Markedly Low (Hypoalbuminemia)' : 'منخفض بشكل ملحوظ (نقص الألبومين)';
            statusClass = 'danger';
            recommendations.push(isEn
                ? 'Markedly Low Serum Albumin (<2.8 g/dL) — calculate Corrected Calcium if Total Calcium is measured, review highly protein-bound drugs (e.g., phenytoin, warfarin), and evaluate hepatic, renal, inflammatory, or nutritional causes with a physician.'
                : 'انخفاض ملحوظ في الألبومين (<2.8 g/dL) — يُنصح بحساب الكالسيوم المصحح ومراجعة الأدوية عالية الارتباط بالبروتين (مثل الفينيتوين والوارفارين) وتقييم الكبد والكلى والتغذية مع الطبيب.');
        } else if (alb < 3.5) {
            statusText = isEn ? 'Low (Hypoalbuminemia)' : 'منخفض (نقص الألبومين)';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Low Serum Albumin (<3.5 g/dL) — consider Corrected Calcium when interpreting Total Calcium, and correlate with nutrition, liver/kidney function, or inflammation.'
                : 'انخفاض الألبومين (<3.5 g/dL) — يُنصح باستخدام حاسبة الكالسيوم المصحح عند تفسير الكالسيوم الكلي، وتقييم التغذية ووظائف الكبد والكلى أو الالتهاب.');
        } else if (alb > 5.0) {
            statusText = isEn ? 'Elevated' : 'مرتفع';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Elevated Serum Albumin (>5.0 g/dL) — often reflects dehydration/hemoconcentration; assess fluid status.'
                : 'ارتفاع الألبومين (>5.0 g/dL) — غالباً يرتبط بالجفاف أو تركّز الدم؛ يُنصح بتقييم حالة الترطيب.');
        }
        html += `<div class="result-item"><span class="result-label">Serum Albumin <small style="color:#aaa">(3.5–5.0 g/dL)</small></span><span class="result-value ${statusClass}">${alb} g/dL — ${statusText}</span></div>`;
        html += makeGauge(alb, 2.0, 6.0, 3.5, 5.0, 'g/dL', 'Serum Albumin', 'range_bad');
    }

    if (crp !== null) {
        let statusText = T('normal'), statusClass = 'normal';
        if (crp > 10.0) {
            statusText = isEn ? 'Elevated (Inflammation)' : 'مرتفع (مؤشر التهاب)';
            statusClass = 'danger';
            recommendations.push(isEn
                ? 'Elevated CRP (>10.0 mg/L) — suggests active inflammation or infection; correlate with symptoms, WBC, and physician evaluation.'
                : 'ارتفاع بروتين سي التفاعلي CRP (>10.0 mg/L) — يشير إلى التهاب أو عدوى نشطة؛ يُفسّر مع الأعراض وكريات الدم البيضاء ومراجعة الطبيب.');
            const ferParsed = readLabNumber('anemiaFerritin');
            if (ferParsed.valid) {
                recommendations.push(isEn
                    ? `Inflammation & Ferritin Note (CRP ${crp} mg/L, Ferritin ${ferParsed.value} ng/mL): Ferritin is an acute-phase reactant and can appear falsely normal or elevated during active inflammation — iron deficiency cannot be excluded by Ferritin alone.`
                    : `ملاحظة الالتهاب والفيريتين (CRP ${crp} mg/L، الفيريتين ${ferParsed.value} ng/mL): الفيريتين بروتين طور حاد (Acute-phase reactant) وقد يظهر طبيعياً أو مرتفعاً بشكل كاذب أثناء الالتهاب النشط — لذا لا يكفي وحده لاستبعاد نقص الحديد.`);
            }
        } else if (crp >= 5.0) {
            statusText = isEn ? 'Borderline / Mildly Elevated' : 'حدودي / مرتفع قليلاً';
            statusClass = 'warning';
            recommendations.push(isEn
                ? 'Borderline/Mildly Elevated CRP (5.0–10.0 mg/L) — may reflect mild inflammation; monitor clinically and discuss with your physician if symptoms are present.'
                : 'ارتفاع بسيط أو حدودي في CRP (5.0–10.0 mg/L) — قد يعكس التهاباً خفيفاً؛ يُنصح بالمتابعة السريرية ومراجعة الطبيب عند وجود أعراض.');
        }
        html += `<div class="result-item"><span class="result-label">CRP (C-Reactive Protein) <small style="color:#aaa">(&lt;5.0 mg/L)</small></span><span class="result-value ${statusClass}">${crp} mg/L — ${statusText}</span></div>`;
        html += makeGauge(crp, 0, 50, 5.0, 10.0, 'mg/L', 'CRP', 'high_bad');
    }

    html += buildChemCalcTransferBarHtml(cr, alb, isEn);
    html += buildRecBox(recommendations);

    html += showPredefinedResponse('general');
    document.getElementById('chemistryResultContent').innerHTML = html;
    const _chemResult = document.getElementById('chemistryResult'); _chemResult.classList.remove('show'); void _chemResult.offsetWidth; _chemResult.classList.add('show');
    syncChemCalcTransferBar();
}

function analyzeUric() {
    const isEn = currentLang === 'en';
    const parsed = readLabNumber('uricValue');
    const gender = getEffectiveGender(true);

    if (!parsed.valid) {
        if (parsed.status !== 'empty') {
            showAlert(T('alert_warn'), formatLabNumberWarning(parsed, isEn));
        } else {
            showAlert(T('alert_warn'), T('alert_empty_uric'));
        }
        return;
    }
    const value = parsed.value;

    let html = isUsingDefaultGender(true) ? buildDefaultGenderNoticeHtml(isEn, false, true) : '';
    let recommendations = [];

    const { min: normalMin, max: normalMax } = getGenderRanges(gender).uric;

    let status = 'normal', statusText = T('normal'), statusClass = 'normal';
    if (value > normalMax) { status = 'danger'; statusText = T('uric_high'); statusClass = 'danger'; }
    else if (value < normalMin) { status = 'warning'; statusText = T('uric_low'); statusClass = 'warning'; }

    html += `<div class="result-item"><span class="result-label">Uric Acid</span><span class="result-value ${statusClass}">${value} mg/dL - ${statusText}</span></div>`;
    html += `<div class="result-item"><span class="result-label">${T('normal_range')} (${gender === 'male' ? T('male_ref') : T('female_ref')})</span><span class="result-value normal">${normalMin} - ${normalMax} mg/dL</span></div>`;

    if (value > normalMax) {
        recommendations.push(Tr('hyperuricemia'));
        recommendations.push(Tr('uric_diet'));
        recommendations.push(Tr('uric_hydration'));
        if (value > 9) recommendations.push(Tr('uric_meds'));
    }

    html += buildRecBox(recommendations);

    html += showPredefinedResponse('general');
    document.getElementById('uricResultContent').innerHTML = html;
    const _uricResult = document.getElementById('uricResult'); _uricResult.classList.remove('show'); void _uricResult.offsetWidth; _uricResult.classList.add('show');
}

// ===== CYCLE CALCULATOR =====
function calculateCycle() {
    const lastDate = document.getElementById('cycleLastDate').value;
    const cycleLength = parseInt(document.getElementById('cycleLength').value);

    if (!lastDate) {
        showAlert(T('alert_warn'), T('alert_empty_cycle'));
        return;
    }

    const last = new Date(lastDate);
    const today = new Date();
    const nextPeriod = new Date(last);
    nextPeriod.setDate(last.getDate() + cycleLength);

    const ovulation = new Date(last);
    ovulation.setDate(last.getDate() + cycleLength - 14);

    const fertileStart = new Date(ovulation);
    fertileStart.setDate(ovulation.getDate() - 5);
    const fertileEnd = new Date(ovulation);
    fertileEnd.setDate(ovulation.getDate() + 1);

    const daysSince = Math.floor((today - last) / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.floor((nextPeriod - today) / (1000 * 60 * 60 * 24));

    const cycleLocale = currentLang === 'en' ? 'en-US' : 'ar-EG';
    let html = '';

    html += `<div class="cycle-card"><div class="label">${T('cycle_day')}</div><div class="value">${daysSince}</div></div>`;
    html += `<div class="cycle-card"><div class="label">${T('cycle_next')}</div><div class="value">${nextPeriod.toLocaleDateString(cycleLocale)}</div></div>`;
    html += `<div class="cycle-card"><div class="label">${T('cycle_window')}</div><div class="value">${fertileStart.toLocaleDateString(cycleLocale)} - ${fertileEnd.toLocaleDateString(cycleLocale)}</div></div>`;
    html += `<div class="cycle-card"><div class="label">${T('cycle_ovulation')}</div><div class="value">${ovulation.toLocaleDateString(cycleLocale)}</div></div>`;

    document.getElementById('cycleCards').innerHTML = html;
    document.getElementById('countdownDays').textContent = daysRemaining > 0 ? daysRemaining : '🌸';
    document.getElementById('countdownLabel').textContent = daysRemaining > 0
        ? (currentLang === 'en' ? 'days until next period' : 'يوم متبقي للدورة القادمة')
        : (currentLang === 'en' ? 'Your period is due today!' : 'موعد الدورة اليوم أو قريبًا!');
    document.getElementById('cycleCountdown').style.display = 'block';
    document.getElementById('cycleWarning').style.display = 'block';
    const _cycleResult = document.getElementById('cycleResult'); _cycleResult.classList.remove('show'); void _cycleResult.offsetWidth; _cycleResult.classList.add('show');
}

// ===== CLINICAL PHARMACY CALCULATORS (externalized to ./js/calculators.js) =====

// ===== MEDICATION MANAGER =====
function toggleMedication() {
    const panel = document.getElementById('medicationPanel');
    const isChecked = document.getElementById('medToggle').checked;
    panel.style.display = isChecked ? 'block' : 'none';
    renderMedInteractionSummary();
}

function loadMedications() {
    const specialty = document.getElementById('medSpecialty').value;
    const drugSelect = document.getElementById('medDrug');
    const drugGroup = document.getElementById('medDrugGroup');

    if (!specialty) {
        drugGroup.style.display = 'none';
        document.getElementById('drugInfoCard').classList.remove('show');
        renderMedInteractionSummary();
        return;
    }

    const drugs = medicationDB[specialty] || [];
    const defaultOpt = currentLang === 'en' ? '-- Select Medication --' : '-- اختر الدواء --';
    drugSelect.innerHTML = `<option value="">${defaultOpt}</option>`;

    drugs.forEach((drug, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${drug.nameAr} - ${drug.name}`;
        drugSelect.appendChild(option);
    });

    drugGroup.style.display = 'block';
    document.getElementById('drugInfoCard').classList.remove('show');
    renderMedInteractionSummary();
}

function showDrugInfo() {
    const specialty = document.getElementById('medSpecialty').value;
    const drugIndex = document.getElementById('medDrug').value;
    const card = document.getElementById('drugInfoCard');
    const content = document.getElementById('drugInfoContent');

    if (!drugIndex) {
        card.classList.remove('show');
        renderMedInteractionSummary();
        return;
    }

    const drug = medicationDB[specialty][drugIndex];

    let html = '';
    const isEn = currentLang === 'en';
    const _dose        = (isEn && drug.doseEn)        ? drug.doseEn        : drug.dose;
    const _timing      = (isEn && drug.timingEn)      ? drug.timingEn      : drug.timing;
    const _sideEffects = (isEn && drug.sideEffectsEn) ? drug.sideEffectsEn : drug.sideEffects;
    const _notes       = (isEn && drug.notesEn)       ? drug.notesEn       : drug.notes;
    html += `<div class="drug-detail"><strong>${isEn?'💊 Name:':'💊 الاسم:'}</strong> ${_escHtml(drug.nameAr)} (${_escHtml(drug.name)})</div>`;
    html += `<div class="drug-detail"><strong>${isEn?'📏 Dose:':'📏 الجرعة المثالية:'}</strong> ${_escHtml(_dose)}</div>`;
    html += `<div class="drug-detail"><strong>${isEn?'⏰ Best Time:':'⏰ أفضل وقت للأخذ:'}</strong> ${_escHtml(_timing)}</div>`;
    html += `<div class="drug-detail"><strong>${isEn?'⚠️ Side Effects:':'⚠️ الأعراض الجانبية:'}</strong> ${_escHtml(_sideEffects)}</div>`;
    html += `<div class="drug-detail"><strong>${isEn?'📝 Notes:':'📝 ملاحظات:'}</strong> ${_escHtml(_notes)}</div>`;
    html += `<button class="btn btn-secondary mt-2" data-specialty="${_escHtml(specialty)}" data-drug-index="${parseInt(drugIndex, 10)}" onclick="saveMedication(this.dataset.specialty, parseInt(this.dataset.drugIndex, 10))">${currentLang==='en'?'💾 Save Medication':'💾 حفظ الدواء'}</button>`;

    // Add predefined response for Metformin or Levothyroxine
    if (drug.name === 'Metformin') {
        html += showPredefinedResponse('metformin');
    } else if (drug.name.toLowerCase().includes('levothyroxine')) {
        html += `<div class="predefined-response" style="background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%); border-color: var(--warning); color: #856404;">
            <strong>${T('med_advice_title')}</strong><br>${thyroidMedicationAdvice[currentLang] || thyroidMedicationAdvice.ar}
        </div>`;
    }

    content.innerHTML = html;
    card.classList.add('show');
    renderMedInteractionSummary();
}

var savedMeds = [];

function _loadSavedMeds() {
    const storage = _resolveStorage('local');
    if (!storage) {
        if (!Array.isArray(savedMeds)) savedMeds = [];
        return savedMeds;
    }
    const stored = _safeReadJson('local', 'savedMeds', []);
    savedMeds = Array.isArray(stored) ? stored : [];
    return savedMeds;
}

function _persistSavedMeds(list) {
    savedMeds = Array.isArray(list) ? list : [];
    if (savedMeds.length === 0) {
        _safeStorageRemove('local', 'savedMeds');
    } else {
        _safeWriteJson('local', 'savedMeds', savedMeds);
    }
}

function saveMedication(specialty, index) {
    const drug = medicationDB[specialty] && medicationDB[specialty][index];
    if (!drug) return;
    const saved = _loadSavedMeds().slice();

    // Check if already saved
    const exists = saved.some(m => m && m.name === drug.name);
    if (exists) {
        showAlert(T('alert_warn'), currentLang==='en'?'This medication is already saved':'هذا الدواء محفوظ مسبقاً');
        return;
    }

    saved.push({ ...drug, specialty, savedAt: new Date().toISOString() });
    _persistSavedMeds(saved);

    showAlert(currentLang==='en'?'✅ Saved':'✅ تم الحفظ', currentLang==='en'?`${drug.name} saved to medications`:`تم حفظ ${drug.nameAr} في قائمة الأدوية`);
    renderSavedMeds();
}

function renderSavedMeds() {
    const container = document.getElementById('savedMedsList');
    if (!container) return;
    const saved = _loadSavedMeds();

    if (saved.length === 0) {
        container.innerHTML = `<p style="color: var(--gray); text-align: center;">${currentLang==='en'?'No saved medications':'لا توجد أدوية محفوظة'}</p>`;
        renderMedInteractionSummary();
        if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
        return;
    }

    let html = '';
    const isEn = currentLang === 'en';
    saved.forEach((med, index) => {
        if (!med) return;
        const dose = (isEn && med.doseEn) ? med.doseEn : med.dose;
        const timing = (isEn && med.timingEn) ? med.timingEn : med.timing;
        html += `<div class="medication-item">
            <div class="medication-info">
                <h4>${_escHtml(med.nameAr || '')} - ${_escHtml(med.name || '')}</h4>
                <p>${_escHtml(dose || '')} | ${_escHtml(timing || '')}</p>
            </div>
            <div class="medication-actions">
                <button class="btn-icon" style="background: var(--danger); color: white;" onclick="deleteMed(${index})" title="${isEn ? 'Remove medication' : 'حذف الدواء'}" aria-label="${isEn ? 'Remove medication' : 'حذف الدواء'}"><svg class="ui-ico ui-ico-sm"><use href="#ico-trash"/></svg></button>
            </div>
        </div>`;
    });

    container.innerHTML = html;
    renderMedInteractionSummary();
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
}

function deleteMed(index) {
    const saved = _loadSavedMeds().slice();
    saved.splice(index, 1);
    _persistSavedMeds(saved);
    renderSavedMeds();
}

// ===== MEDICATION INTERACTION & DOSING-TIMING ENGINE (54-Med DB) =====
function getMedicationKey(med) {
    const n = String((med && med.name) || '').toLowerCase();
    if (n.includes('levothyroxine')) return 'levothyroxine';
    if (n.includes('carbimazole') || n.includes('methimazole')) return 'carbimazole';
    if (n.includes('propylthiouracil') || n.includes('(ptu)')) return 'ptu';
    if (n.includes('allopurinol')) return 'allopurinol';
    if (n.includes('febuxostat')) return 'febuxostat';
    if (n.includes('colchicine')) return 'colchicine';
    if (n.includes('spironolactone') || n.includes('aldactone')) return 'spironolactone';
    if (n.includes('ferrous') || n.includes('bisglycinate')) return 'iron_salt';
    if (n.includes('ferose') || /\biron\b/.test(n)) return 'iron_polymaltose';
    if (n.includes('calcium')) return 'calcium_vitd';
    if (n.includes('magnesium')) return 'magnesium';
    if (n.includes('zinc')) return 'zinc';
    if (n.includes('vitamin c') || n.includes('ascorbic')) return 'vitamin_c';
    if (n.includes('potassium')) return 'potassium';
    if (n.includes('coenzyme q10') || n.includes('coq10')) return 'coq10';
    if (n.includes('vitamin d')) return 'vitamin_d3';
    if (n.includes('vitamin b12')) return 'vitamin_b12';
    if (n.includes('folic acid')) return 'folic_acid';
    if (n.includes('omega-3') || n.includes('omega 3')) return 'omega3';
    if (n.includes('cipro')) return 'ciprofloxacin';
    if (n.includes('doxycycline')) return 'doxycycline';
    if (n.includes('clarithromycin') || n.includes('klacid')) return 'clarithromycin';
    if (n.includes('azithromycin') || n.includes('zithromax')) return 'azithromycin';
    if (n.includes('augmentin') || n.includes('amoxicillin')) return 'augmentin';
    if (n.includes('omeprazole')) return 'omeprazole';
    if (n.includes('pantoprazole')) return 'pantoprazole';
    if (n.includes('famotidine')) return 'famotidine';
    if (n.includes('warfarin') || n.includes('coumadin')) return 'warfarin';
    if (n.includes('apixaban') || n.includes('eliquis')) return 'apixaban';
    if (n.includes('rivaroxaban') || n.includes('xarelto')) return 'rivaroxaban';
    if (n.includes('dabigatran') || n.includes('pradaxa')) return 'dabigatran';
    if (n.includes('aspirin')) return 'aspirin';
    if (n.includes('clopidogrel') || n.includes('plavix')) return 'clopidogrel';
    if (n.includes('atorvastatin')) return 'atorvastatin';
    if (n.includes('rosuvastatin')) return 'rosuvastatin';
    if (n.includes('ezetimibe')) return 'ezetimibe';
    if (n.includes('ibuprofen') || n.includes('brufen')) return 'ibuprofen';
    if (n.includes('diclofenac') || n.includes('voltaren')) return 'diclofenac';
    if (n.includes('paracetamol') || n.includes('panadol')) return 'paracetamol';
    if (n.includes('metformin')) return 'metformin';
    if (n.includes('gliclazide') || n.includes('diamicron')) return 'gliclazide';
    if (n.includes('dapagliflozin') || n.includes('forxiga')) return 'dapagliflozin';
    if (n.includes('empagliflozin') || n.includes('jardiance')) return 'empagliflozin';
    if (n.includes('sitagliptin') || n.includes('januvia')) return 'sitagliptin';
    if (n.includes('glargine') || n.includes('lantus')) return 'insulin_glargine';
    if (n.includes('semaglutide') || n.includes('ozempic')) return 'semaglutide';
    if (n.includes('amlodipine')) return 'amlodipine';
    if (n.includes('losartan')) return 'losartan';
    if (n.includes('bisoprolol') || n.includes('concor')) return 'bisoprolol';
    if (n.includes('co-diovan')) return 'codiovan';
    if (n.includes('valsartan') || n.includes('diovan')) return 'valsartan';
    if (n.includes('lisinopril') || n.includes('zestril')) return 'lisinopril';
    if (n.includes('hydrochlorothiazide') || n.includes('hctz')) return 'hctz';
    if (n.includes('furosemide') || n.includes('lasix')) return 'furosemide';
    return n.replace(/[^a-z0-9]+/g, '_');
}

// Externalized to ./data/clinical-rules.js (MED_SEVERITY_META)

// Pair / group rules across the expanded 54-med DB (groupA any-match + groupB any-match, distinct meds)
// Externalized to ./data/clinical-rules.js (MED_INTERACTION_RULES)

// Single-medication special spacing/timing rules (only for timing-critical drugs when no pair rule already covers the exact spacing)
// Externalized to ./data/clinical-rules.js (MED_SPECIAL_TIMING_RULES)

function getActiveSessionMedications() {
    const list = [];
    const seen = new Set();

    const saved = _loadSavedMeds();
    saved.forEach(med => {
        if (!med || !med.name) return;
        const key = getMedicationKey(med);
        if (!seen.has(key)) {
            seen.add(key);
            list.push({ ...med, key, source: 'saved' });
        }
    });

    // Include currently selected medication in the active session panel (even before saving)
    const toggle = document.getElementById('medToggle');
    const specEl = document.getElementById('medSpecialty');
    const drugEl = document.getElementById('medDrug');
    if (toggle && toggle.checked && specEl && drugEl && specEl.value && drugEl.value !== '') {
        const specialty = specEl.value;
        const idx = parseInt(drugEl.value, 10);
        const drug = medicationDB[specialty] && medicationDB[specialty][idx];
        if (drug) {
            const key = getMedicationKey(drug);
            if (!seen.has(key)) {
                seen.add(key);
                list.push({ ...drug, specialty, key, source: 'selected' });
            }
        }
    }

    return list;
}

function evaluateMedicationInteractions(meds) {
    const rawMeds = Array.isArray(meds) ? meds : getActiveSessionMedications();
    const activeMeds = rawMeds.map(m => (m && m.key ? m : { ...m, key: getMedicationKey(m) }));
    const keySet = new Set(activeMeds.map(m => m.key));
    const findings = [];
    const triggeredIds = new Set();

    // 1. Evaluate pair / group rules
    MED_INTERACTION_RULES.forEach(rule => {
        const matchA = activeMeds.filter(m => rule.groupA.includes(m.key));
        const matchB = activeMeds.filter(m => rule.groupB.includes(m.key));
        if (matchA.length > 0 && matchB.length > 0) {
            // Ensure at least two distinct keys matched
            const hasDistinctPair = matchA.some(a => matchB.some(b => a.key !== b.key));
            if (hasDistinctPair) {
                triggeredIds.add(rule.id);
                findings.push({
                    id: rule.id,
                    type: rule.type,
                    titleAr: rule.titleAr,
                    titleEn: rule.titleEn,
                    detailAr: rule.detailAr,
                    detailEn: rule.detailEn
                });
            }
        }
    });

    // 2. Evaluate single-drug special spacing rules when not already covered by a specific pair rule
    MED_SPECIAL_TIMING_RULES.forEach(rule => {
        const keys = rule.keys || [rule.key];
        const present = keys.some(k => keySet.has(k));
        if (!present) return;
        const alreadyCovered = (rule.coveredByIds || []).some(id => triggeredIds.has(id));
        if (!alreadyCovered) {
            findings.push({
                id: rule.id,
                type: rule.type,
                titleAr: rule.titleAr,
                titleEn: rule.titleEn,
                detailAr: rule.detailAr,
                detailEn: rule.detailEn
            });
        }
    });

    // Sort by severity rank (warning -> spacing -> note)
    findings.sort((a, b) => (MED_SEVERITY_META[a.type]?.rank || 9) - (MED_SEVERITY_META[b.type]?.rank || 9));

    return { activeMeds, findings };
}

// ===== LAB-DRUG CLINICAL CROSS-ALERT ENGINE (rules loaded from ./data/clinical-rules.js) =====
function evaluateLabMedicationAlerts(medsOverride, labSnapshotOverride) {
    const rawMeds = Array.isArray(medsOverride) ? medsOverride : getActiveSessionMedications();
    const activeMeds = rawMeds
        .filter(Boolean)
        .map(m => {
            if (typeof m === 'string') return { name: m, key: m.toLowerCase() };
            return m.key ? m : { ...m, key: getMedicationKey(m) };
        });

    if (activeMeds.length === 0) return { alerts: [] };

    const keySet = new Set(activeMeds.map(m => m.key));
    const hasAny = (keys) => keys.some(k => keySet.has(k));

    const toNum = (v) => {
        if (v === null || v === undefined || v === '') return null;
        const n = Number(v);
        return Number.isFinite(n) ? n : null;
    };
    const hasOverride = labSnapshotOverride && typeof labSnapshotOverride === 'object';
    const readVal = (fieldId) => {
        if (hasOverride) return toNum(labSnapshotOverride[fieldId]);
        const r = readLabNumber(fieldId);
        return r && r.valid ? r.value : null;
    };

    const labMap = {
        eGFR: hasOverride
            ? toNum(labSnapshotOverride.eGFR !== undefined ? labSnapshotOverride.eGFR : labSnapshotOverride.egfr)
            : (typeof activeCalculatorResults !== 'undefined' && activeCalculatorResults && activeCalculatorResults.renal && Number.isFinite(activeCalculatorResults.renal.egfr)
                ? activeCalculatorResults.renal.egfr
                : null),
        chemCreatinine: readVal('chemCreatinine'),
        chemBUN:        readVal('chemBUN'),
        chemPotassium:  readVal('chemPotassium'),
        chemSodium:     readVal('chemSodium'),
        chemALT:        readVal('chemALT'),
        chemAST:        readVal('chemAST'),
        mineralMg:      readVal('mineralMg'),
        vitaminB12:     readVal('vitaminB12'),
        anemiaPLT:      readVal('anemiaPLT'),
        anemiaHb:       readVal('anemiaHb')
    };

    const alerts = [];
    (LAB_MED_ALERT_RULES || []).forEach(rule => {
        if (!rule || !hasAny(rule.medKeys || [])) return;
        const triggers = [];
        (rule.conditions || []).forEach(cond => {
            const val = labMap[cond.field];
            if (val === null || val === undefined) return;
            const hit = cond.op === '<' ? (val < cond.threshold) : (cond.op === '>' ? (val > cond.threshold) : false);
            if (hit) {
                triggers.push(cond.label ? `${cond.label} ${val} ${cond.unit}` : `${val} ${cond.unit}`);
            }
        });
        if (triggers.length > 0) {
            const trigStr = triggers.join(' / ');
            alerts.push({
                id: rule.id,
                severity: rule.severity,
                titleAr: rule.titleAr,
                titleEn: rule.titleEn,
                detailAr: String(rule.detailArTemplate || '').replace('{triggers}', trigStr),
                detailEn: String(rule.detailEnTemplate || '').replace('{triggers}', trigStr)
            });
        }
    });

    alerts.sort((a, b) => (a.severity === 'warning' ? 1 : 2) - (b.severity === 'warning' ? 1 : 2));
    return { alerts };
}

function buildLabMedAlertsHtml(alerts, isEn, forReport) {
    if (!Array.isArray(alerts) || alerts.length === 0) return '';
    const sectionTitle = isEn ? '🔬 Lab-Medication Cross-Alerts' : '🔬 تنبيهات ربط التحاليل بالأدوية';
    if (forReport) {
        const align = isEn ? 'left' : 'right';
        const cardsHtml = alerts.map(a => {
            const isWarn = a.severity === 'warning';
            const icon = isWarn ? '⚠️' : 'ℹ️';
            const bg = isWarn ? '#fdecea' : '#e8f4fd';
            const border = isWarn ? '#e74c3c' : '#1a6fc4';
            const color = isWarn ? '#721c24' : '#145a9e';
            const sevLbl = isWarn
                ? (isEn ? 'Lab-Med Warning' : 'تحذير تحليل-دواء')
                : (isEn ? 'Lab-Med Note' : 'ملاحظة تحليل-دواء');
            const title = isEn ? a.titleEn : a.titleAr;
            const detail = isEn ? a.detailEn : a.detailAr;
            return `<div class="report-med-item report-lab-med-item" style="margin-bottom:8px;padding:10px 12px;background:${bg};border:1px solid ${border};border-${align}:4px solid ${border};border-radius:8px;color:${color};font-size:${forReport === 'print' ? '12.5px' : '0.86rem'};line-height:1.65;letter-spacing:0;word-break:normal;overflow-wrap:break-word;text-align:${align};break-inside:avoid;page-break-inside:avoid;">
                <div style="font-weight:700;margin-bottom:3px;">${icon} ${formatBidiSafeHtml(title, isEn)} <span style="font-size:0.8em;opacity:0.85;">[${_escHtml(sevLbl)}]</span></div>
                <div>${formatBidiSafeHtml(detail, isEn)}</div>
            </div>`;
        }).join('');
        return `<div class="report-lab-med-subsection" style="margin-top:12px;padding-top:10px;border-top:1px dashed #cbd5e1;text-align:${align};">
            <div class="report-section-heading" style="font-size:${forReport === 'print' ? '13.5px' : '0.9rem'};font-weight:800;color:#145a9e;margin-bottom:8px;text-align:${align};break-after:avoid;page-break-after:avoid;">${sectionTitle}</div>
            ${cardsHtml}
        </div>`;
    }

    const itemsHtml = alerts.map(a => {
        const isWarn = a.severity === 'warning';
        const icon = isWarn ? '⚠️' : 'ℹ️';
        const sevCls = isWarn ? 'warning' : 'note';
        const sevLbl = isWarn
            ? (isEn ? 'Lab-Med Warning' : 'تحذير تحليل-دواء')
            : (isEn ? 'Lab-Med Note' : 'ملاحظة تحليل-دواء');
        const title = isEn ? a.titleEn : a.titleAr;
        const detail = isEn ? a.detailEn : a.detailAr;
        return `<div class="med-finding ${sevCls}" data-lab-med-alert="${_escHtml(a.id)}">
            <div class="med-finding-header">
                <span>${icon} ${formatBidiSafeHtml(title, isEn)}</span>
                <span class="med-sev-pill">${_escHtml(sevLbl)}</span>
            </div>
            <div>${formatBidiSafeHtml(detail, isEn)}</div>
        </div>`;
    }).join('');

    return `<div class="lab-med-alerts-section">
        <div class="lab-med-alerts-title">${sectionTitle}</div>
        ${itemsHtml}
    </div>`;
}

function renderMedInteractionSummary() {
    const container = document.getElementById('medInteractionSummary');
    if (!container) return;

    const isEn = currentLang === 'en';
    const { activeMeds, findings } = evaluateMedicationInteractions();

    if (activeMeds.length === 0) {
        container.innerHTML = `<div class="med-status-empty">${isEn
            ? 'ℹ️ No medications selected or saved yet. Enable medications above or save your active drugs to check interactions and dosing timing.'
            : 'ℹ️ لم يتم اختيار أو حفظ أي أدوية بعد. فعّل خيار الأدوية أعلاه أو احفظ أدويتك لفحص التداخلات وتوقيت الجرعات.'}</div>`;
        return;
    }

    const chipsHtml = `<div class="med-chips">${activeMeds.map(m => {
        const label = isEn ? m.name : `${m.nameAr} (${m.name})`;
        const tag = m.source === 'selected'
            ? (isEn ? ' · Selected' : ' · معاينة حالية')
            : '';
        return `<span class="med-chip${m.source === 'selected' ? ' preview' : ''}">💊 ${_escHtml(label + tag)}</span>`;
    }).join('')}</div>`;

    let bodyHtml = '';
    if (findings.length === 0) {
        bodyHtml = `<div class="med-status-ok">${isEn
            ? '✅ No flagged drug interactions or special dosing-spacing conflicts detected among currently selected medications.'
            : '✅ لا توجد تداخلات دوائية أو تعارضات توقيت خاصة مسجّلة بين الأدوية المختارة حالياً.'}</div>`;
    } else {
        bodyHtml = findings.map(f => {
            const sev = MED_SEVERITY_META[f.type] || MED_SEVERITY_META.note;
            const sevLabel = isEn ? sev.labelEn : sev.labelAr;
            const title = isEn ? f.titleEn : f.titleAr;
            const detail = isEn ? f.detailEn : f.detailAr;
            return `<div class="med-finding ${f.type}">
                <div class="med-finding-header">
                    <span>${sev.icon} ${_escHtml(title)}</span>
                    <span class="med-sev-pill">${_escHtml(sevLabel)}</span>
                </div>
                <div>${_escHtml(detail)}</div>
            </div>`;
        }).join('');
    }

    const { alerts: labMedAlerts } = evaluateLabMedicationAlerts(activeMeds);
    const labMedHtml = buildLabMedAlertsHtml(labMedAlerts, isEn, false);

    const disclaimer = isEn
        ? '⚠️ Educational pharmacy guidance only — does not replace a full pharmacist or physician medication review.'
        : '⚠️ إرشاد صيدلاني تعليمي فقط — لا يغني عن مراجعة الصيدلي أو الطبيب لملفك الدوائي الكامل.';

    container.innerHTML = `${chipsHtml}${bodyHtml}${labMedHtml}<div class="med-interaction-disclaimer">${disclaimer}</div>`;
    const previewEl = document.getElementById('patientWaTemplatePreview');
    if (previewEl && previewEl.style.display === 'block') {
        previewPatientDosingTemplate(true);
    }
}

// Externalized to ./js/reports.js (_classifyMedicationMealTiming, buildPatientWhatsAppDosingTemplate, previewPatientDosingTemplate, copyPatientDosingTemplate, sharePatientDosingWhatsApp)
// ===== REMINDER SYSTEM =====
// Tracks per-reminder last triggered local date+time occurrence key ('YYYY-MM-DD HH:MM') to prevent duplicate triggers
var _reminderLastTriggered = {};
var REMINDER_CATCHUP_GRACE_MINUTES = 15;

function _getReminderMinuteKey(nowDate) {
    const d = nowDate instanceof Date ? nowDate : new Date();
    const y = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return {
        dateKey: `${y}-${mo}-${day}`,
        timeKey: `${hh}:${mm}`,
        minuteKey: `${y}-${mo}-${day} ${hh}:${mm}`,
        totalMinutes: d.getHours() * 60 + d.getMinutes()
    };
}

function _parseReminderTimeMinutes(timeStr) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr || '').trim());
    if (!m) return null;
    const hh = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10);
    if (!Number.isFinite(hh) || !Number.isFinite(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
    return {
        hh,
        mm,
        normalized: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
        totalMinutes: hh * 60 + mm
    };
}

// Privacy-safe browser notification payload: intentionally omits patient names/free-text identifiers from OS/lock-screen notifications
function buildPrivateReminderNotification(isEn) {
    return {
        title: isEn ? 'MR.Pharma — Medication Reminder' : 'MR.Pharma — منبه الدواء',
        body: isEn
            ? 'It is time for your scheduled medication reminder. Open MR.Pharma to view details.'
            : 'حان موعد تنبيه الدواء المجدول. افتح MR.Pharma لعرض التفاصيل.'
    };
}

// Pure helper evaluating exact match + same-day catch-up within grace window (without firing newly added earlier-today alarms)
function evaluateReminderTrigger(rem, nowDate, graceMinutes, triggeredMap) {
    if (!rem || !rem.active) return { due: false };
    const parsedTime = _parseReminderTimeMinutes(rem.time);
    if (!parsedTime) return { due: false };

    const nowInfo = _getReminderMinuteKey(nowDate);
    const grace = (typeof graceMinutes === 'number' && graceMinutes >= 0) ? graceMinutes : REMINDER_CATCHUP_GRACE_MINUTES;
    const diffMinutes = nowInfo.totalMinutes - parsedTime.totalMinutes;
    if (diffMinutes < 0 || diffMinutes > grace) {
        return { due: false };
    }

    // If reminder was created earlier on this SAME local day AFTER its scheduled HH:MM, treat it as intended for tomorrow
    if (rem.createdAt) {
        const created = new Date(rem.createdAt);
        if (!isNaN(created.getTime())) {
            const createdInfo = _getReminderMinuteKey(created);
            if (createdInfo.dateKey === nowInfo.dateKey && createdInfo.totalMinutes > parsedTime.totalMinutes) {
                return { due: false };
            }
        }
    }

    const remId = String(rem.id != null ? rem.id : `${rem.name || ''}|${parsedTime.normalized}`);
    const occurrenceKey = `${nowInfo.dateKey} ${parsedTime.normalized}`;
    const map = triggeredMap || _reminderLastTriggered;
    if (map[remId] === occurrenceKey || rem.lastTriggeredKey === occurrenceKey || rem.lastTriggeredKey === nowInfo.minuteKey) {
        return { due: false };
    }

    return {
        due: true,
        remId,
        occurrenceKey,
        scheduledTime: parsedTime.normalized,
        diffMinutes,
        isCatchUp: diffMinutes > 0
    };
}

function requestReminderNotificationPermission() {
    try {
        if (typeof Notification === 'undefined' || typeof Notification.requestPermission !== 'function') {
            return 'unsupported';
        }
        if (Notification.permission === 'default') {
            const perm = Notification.requestPermission();
            if (perm && typeof perm.catch === 'function') perm.catch(() => {});
        }
        return Notification.permission;
    } catch (e) {
        return 'unsupported';
    }
}

function addReminder() {
    const name = document.getElementById('reminderName').value.trim();
    const time = document.getElementById('reminderTime').value;
    const notes = document.getElementById('reminderNotes').value.trim();

    if (!name || !time) {
        showAlert(T('alert_warn'), currentLang==='en'?'Please enter patient name/medication and reminder time':'الرجاء إدخال اسم المريض/الدواء ووقت التنبيه');
        return;
    }

    // Request notification permission only in response to an explicit user action
    requestReminderNotificationPermission();

    let reminders = _safeReadJson('local', 'reminders', []);
    if (!Array.isArray(reminders)) reminders = [];
    reminders.push({
        id: Date.now(),
        name,
        time,
        notes,
        active: true,
        createdAt: new Date().toISOString(),
        lastTriggeredKey: null
    });

    _safeWriteJson('local', 'reminders', reminders);

    document.getElementById('reminderName').value = '';
    document.getElementById('reminderTime').value = '';
    document.getElementById('reminderNotes').value = '';

    showAlert(currentLang==='en'?'✅ Added':'✅ تم الإضافة', currentLang==='en'?'Reminder added successfully':'تم إضافة التنبيه بنجاح');
    renderReminders();
}

function renderReminders() {
    const container = document.getElementById('reminderList');
    if (!container) return;
    let reminders = _safeReadJson('local', 'reminders', []);
    if (!Array.isArray(reminders)) reminders = [];

    const clearBtn = document.getElementById('clearRemindersBtn');
    if (clearBtn) {
        clearBtn.style.display = reminders.length > 0 ? '' : 'none';
    }

    if (reminders.length === 0) {
        container.innerHTML = `<p style="color: var(--gray); text-align: center;">${currentLang==='en'?'No reminders set':'لا توجد تنبيهات'}</p>`;
        return;
    }

    let html = '';
    const isEn = currentLang === 'en';
    reminders.forEach((rem, index) => {
        if (!rem) return;
        html += `<div class="reminder-item">
            <div>
                <div class="reminder-name">${_escHtml(rem.name || '')}</div>
                <div style="font-size: 0.8rem; color: var(--gray);">${_escHtml(rem.notes || '')}</div>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
                <div class="reminder-time" dir="ltr" style="unicode-bidi:isolate;">${_escHtml(rem.time || '')}</div>
                <button type="button" class="btn-icon" style="background: var(--danger); color: white;" onclick="deleteReminder(${index})" title="${isEn ? 'Remove reminder' : 'حذف التنبيه'}" aria-label="${isEn ? 'Remove reminder' : 'حذف التنبيه'}"><svg class="ui-ico ui-ico-sm"><use href="#ico-trash"/></svg></button>
            </div>
        </div>`;
    });

    container.innerHTML = html;
}

function deleteReminder(index) {
    let reminders = _safeReadJson('local', 'reminders', []);
    if (!Array.isArray(reminders)) reminders = [];
    const removed = reminders.splice(index, 1)[0];
    if (removed) {
        const remId = String(removed.id != null ? removed.id : `${removed.name || ''}|${removed.time || ''}`);
        delete _reminderLastTriggered[remId];
    }
    _safeWriteJson('local', 'reminders', reminders);
    renderReminders();
}

function clearAllReminders() {
    const isEn = currentLang === 'en';
    let reminders = _safeReadJson('local', 'reminders', []);
    if (!Array.isArray(reminders) || reminders.length === 0) {
        renderReminders();
        return false;
    }
    const confirmMsg = isEn
        ? `Clear all ${reminders.length} saved local medication reminder(s) from this device?`
        : `هل تريد مسح جميع تنبيهات الأدوية المحفوظة محلياً (${reminders.length}) من هذا الجهاز؟`;
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(confirmMsg)) {
        return false;
    }
    Object.keys(_reminderLastTriggered).forEach(k => delete _reminderLastTriggered[k]);
    _safeStorageRemove('local', 'reminders');
    renderReminders();
    showStatusToast(
        isEn ? '🗑️ All local reminders cleared' : '🗑️ تم مسح جميع التنبيهات المحلية',
        2800
    );
    return true;
}

// Check reminders with per-occurrence deduplication, lock-screen-safe notifications & 15-min same-day catch-up
function checkReminders(nowOverride) {
    let reminders = _safeReadJson('local', 'reminders', []);
    if (!Array.isArray(reminders) || reminders.length === 0) return;
    const isEn = currentLang === 'en';
    let persistedChanged = false;

    reminders.forEach(rem => {
        const evalRes = evaluateReminderTrigger(rem, nowOverride, REMINDER_CATCHUP_GRACE_MINUTES, _reminderLastTriggered);
        if (!evalRes.due) return;

        _reminderLastTriggered[evalRes.remId] = evalRes.occurrenceKey;
        rem.lastTriggeredKey = evalRes.occurrenceKey;
        persistedChanged = true;

        // Show privacy-safe browser notification (omits patient name from OS/lock-screen banner)
        try {
            if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
                const privNotif = buildPrivateReminderNotification(isEn);
                new Notification(privNotif.title, {
                    body: privNotif.body,
                    tag: `pharmd-rem-${evalRes.remId}-${evalRes.occurrenceKey}`
                });
            }
        } catch (e) {}

        const catchUpSuffix = evalRes.isCatchUp
            ? (isEn
                ? ` [Scheduled ${evalRes.scheduledTime} — caught up ${evalRes.diffMinutes} min later]`
                : ` [الموعد ${evalRes.scheduledTime} — تدارك بعد ${evalRes.diffMinutes} دقيقة]`)
            : '';
        const alertTitle = isEn ? '⏰ Medication Reminder' : '⏰ منبه الدواء';
        const alertBody  = isEn
            ? `Time to take: ${rem.name}${rem.notes ? ' (' + rem.notes + ')' : ''}${catchUpSuffix}`
            : `حان وقت أخذ: ${rem.name}${rem.notes ? ' (' + rem.notes + ')' : ''}${catchUpSuffix}`;
        showAlert(alertTitle, alertBody);
    });

    if (persistedChanged) {
        _safeWriteJson('local', 'reminders', reminders);
    }
}

setInterval(checkReminders, 30000);
if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkReminders();
    });
}
if (typeof window !== 'undefined') {
    window.addEventListener('focus', () => checkReminders());
}

// ===== INITIALIZATION, SERVICE WORKER & PWA STANDALONE LIFECYCLE =====
function isServiceWorkerEligible(locOverride, secureOverride) {
    try {
        const loc = locOverride || window.location;
        if (!loc || !loc.protocol) return false;
        if (loc.protocol === 'file:') return false;
        const isHttp = loc.protocol === 'https:' || loc.protocol === 'http:';
        if (!isHttp) return false;
        const isLocalhost = loc.hostname === 'localhost' || loc.hostname === '127.0.0.1' || loc.hostname === '[::1]';
        const isSecure = typeof secureOverride === 'boolean' ? secureOverride : Boolean(window.isSecureContext);
        return loc.protocol === 'https:' || isSecure || isLocalhost;
    } catch (e) {
        return false;
    }
}

function registerServiceWorker() {
    try {
        if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
            window.__pharmdSwStatus = 'unsupported';
            return Promise.resolve(null);
        }
        if (!isServiceWorkerEligible()) {
            window.__pharmdSwStatus = (window.location && window.location.protocol === 'file:')
                ? 'skipped-file-protocol'
                : 'skipped-insecure-context';
            return Promise.resolve(null);
        }
        return navigator.serviceWorker.register('./sw.js', { scope: './' })
            .then((reg) => {
                window.__pharmdSwStatus = 'registered';
                return reg;
            })
            .catch((err) => {
                window.__pharmdSwStatus = 'unavailable';
                console.warn('Service Worker registration skipped:', err && err.message ? err.message : err);
                return null;
            });
    } catch (e) {
        window.__pharmdSwStatus = 'unavailable';
        return Promise.resolve(null);
    }
}

function syncOfflineIndicator() {
    const bar = document.getElementById('offlineStatusBar');
    if (!bar) return;
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    bar.classList.toggle('show', offline);
}

function syncStandaloneState() {
    document.documentElement.classList.toggle('pwa-standalone', isStandalonePwa());
    syncOfflineIndicator();
    fixNavTop();
}

function initCycleDefaults() {
    const cycleDateEl = document.getElementById('cycleLastDate');
    if (cycleDateEl) {
        const today = new Date();
        const lastMonth = new Date(today);
        lastMonth.setDate(today.getDate() - 28);
        const y = lastMonth.getFullYear();
        const m = String(lastMonth.getMonth() + 1).padStart(2, '0');
        const d = String(lastMonth.getDate()).padStart(2, '0');
        cycleDateEl.value = `${y}-${m}-${d}`;
    }
    const cycleLenEl = document.getElementById('cycleLength');
    if (cycleLenEl && !cycleLenEl.value) {
        cycleLenEl.value = '28';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // 1. Mount OCR sections once before language application
    ['lipid','diabetes','anemia','uric','thyroid','vitamin','chemistry'].forEach(buildOcrSection);

    // 2. Capture original placeholders so resetApp() restores cleanly
    document.querySelectorAll('input:not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea').forEach(el => {
        if (!el.dataset.origPlaceholder && el.getAttribute('placeholder')) {
            el.dataset.origPlaceholder = el.getAttribute('placeholder');
        }
    });

    // 3. Apply persisted theme & language (defaults cleanly to light & 'ar') — refreshes direction, labels, badges, meds & reminders
    initDarkMode();
    const savedLang = _safeStorageGet('local', 'pharmd_lang', 'ar');
    applyLanguage(savedLang === 'en' ? 'en' : 'ar');

    // 4. Initialize cycle calculator defaults & bind liquid weight manual-edit guard clear
    initCycleDefaults();
    const liquidWeightEl = document.getElementById('calcLiquidWeight');
    if (liquidWeightEl) {
        liquidWeightEl.addEventListener('change', handleLiquidWeightManualEdit);
    }

    // 5. Sync standalone PWA layout, offline indicator & nav-tabs offset
    syncStandaloneState();
    window.addEventListener('resize', fixNavTop);
    window.addEventListener('orientationchange', () => setTimeout(fixNavTop, 150));
    window.addEventListener('online', () => {
        syncOfflineIndicator();
        showStatusToast(currentLang === 'en' ? '🌐 Back online' : '🌐 عاد الاتصال بالإنترنت', 2000);
    });
    window.addEventListener('offline', () => {
        syncOfflineIndicator();
        showStatusToast(
            currentLang === 'en'
                ? '📡 Offline mode active — core tools & print remain available'
                : '📡 وضع عدم الاتصال مفعّل — الأدوات الأساسية والطباعة متاحة',
            3200
        );
    });
    try {
        if (window.matchMedia) {
            const mq = window.matchMedia('(display-mode: standalone)');
            if (mq && typeof mq.addEventListener === 'function') {
                mq.addEventListener('change', syncStandaloneState);
            }
        }
    } catch (e) {}

    // 6. Initialize active module state, gender selection & theme cleanly + run immediate same-day reminder catch-up
    if (document.body && document.body.dataset) {
        document.body.dataset.activeModule = 'dashboard';
    }
    checkGenderOnLoad(false);
    if (typeof syncHomeGenderBar === 'function') syncHomeGenderBar();
    if (typeof syncPatientNameChipUI === 'function') syncPatientNameChipUI(true);
    if (typeof checkReminders === 'function') checkReminders();
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
    requestAnimationFrame(() => dismissAppSplash());
    setTimeout(dismissAppSplash, 2500);

    // 7. Register Service Worker safely on http(s)/secure contexts only (skipped cleanly on file://)
    if (document.readyState === 'complete') {
        registerServiceWorker();
    } else {
        window.addEventListener('load', () => registerServiceWorker(), { once: true });
    }
});

// Re-sync UI state on bfcache / standalone app resume
window.addEventListener('pageshow', function(evt) {
    if (evt && evt.persisted) {
        initDarkMode();
        const savedLang = _safeStorageGet('local', 'pharmd_lang', currentLang || 'ar');
        applyLanguage(savedLang === 'en' ? 'en' : 'ar');
        syncStandaloneState();
        if (typeof renderMedInteractionSummary === 'function') renderMedInteractionSummary();
        if (typeof checkReminders === 'function') checkReminders();
    }
});


// ===== REPORT GENERATOR, EXECUTIVE SUMMARY & WHATSAPP SHARE (externalized to ./js/reports.js) =====

function _escHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Bidi-safe HTML formatter: sanitizes all text via _escHtml() and isolates inline English acronyms,
// numeric ranges, comparators, and units inside Arabic RTL text so parentheses & words never split/scramble
function formatBidiSafeHtml(rawText, isEn) {
    const str = String(rawText == null ? '' : rawText);
    if (!str) return '';
    if (isEn || !/[\u0600-\u06FF]/.test(str)) {
        return _escHtml(str);
    }
    const unitAtom = '(?:×10[³⁶]\\/[µμ]L|mg\\/dL|mg\\/L|mmol\\/L|mEq\\/L|mIU\\/L|[µμ]IU\\/mL|ng\\/mL|ng\\/dL|pg\\/mL|[µμ]g\\/dL|g\\/dL|g\\/L|U\\/L|IU|fL|pg|mL\\/min\\/1\\.73\\s*m²|mL\\/min|mL|mg\\/kg\\/day|mg\\/kg|mg|kg\\/m²|kg|cm|%)';
    const tokenAtom = `(?:[A-Za-z][A-Za-z0-9]*(?:[./:+−–-][A-Za-z0-9µμ³⁶⁺%]+)*|\\d+(?:[.,]\\d+)?(?::\\d+(?:\\.\\d+)?|\\s*[–-]\\s*\\d+(?:[.,]\\d+)?)?(?:\\s*${unitAtom})?)`;
    const parenLtrRe = '\\([^()\\n\\u0600-\\u06FF]*[A-Za-z0-9][^()\\n\\u0600-\\u06FF]*\\)';
    const parenRtlRe = '\\([^()\\n]*[\\u0600-\\u06FF][^()\\n]*\\)';
    const bareLtrRe = `(?:(?:[<>]=?|[≥≤])\\s*)?${tokenAtom}(?:\\s+${tokenAtom})*`;

    const isolateBareLtr = (segment) => {
        const re = new RegExp(bareLtrRe, 'g');
        let res = '';
        let pos = 0;
        let match;
        while ((match = re.exec(segment)) !== null) {
            if (match.index > pos) res += _escHtml(segment.slice(pos, match.index));
            res += `<span dir="ltr" style="unicode-bidi:isolate;">${_escHtml(match[0])}</span>`;
            pos = match.index + match[0].length;
        }
        if (pos < segment.length) res += _escHtml(segment.slice(pos));
        return res;
    };

    const combinedRe = new RegExp(`(${parenLtrRe})|(${parenRtlRe})|(${bareLtrRe})`, 'g');
    let out = '';
    let lastIdx = 0;
    let m;
    while ((m = combinedRe.exec(str)) !== null) {
        const startIdx = m.index;
        if (startIdx > lastIdx) {
            out += _escHtml(str.slice(lastIdx, startIdx));
        }
        if (m[1]) {
            out += `<span dir="ltr" style="unicode-bidi:isolate;">${_escHtml(m[1])}</span>`;
        } else if (m[2]) {
            const inner = m[2].slice(1, -1);
            out += `<span dir="rtl" style="unicode-bidi:isolate;">(${isolateBareLtr(inner)})</span>`;
        } else if (m[3]) {
            out += `<span dir="ltr" style="unicode-bidi:isolate;">${_escHtml(m[3])}</span>`;
        }
        lastIdx = startIdx + m[0].length;
    }
    if (lastIdx < str.length) {
        out += _escHtml(str.slice(lastIdx));
    }
    return out;
}

// Externalized to ./js/reports.js (computeSmartPdfPageSlices)
// Local-first library registry: prefers bundled files in ./vendor/ or ./ before CDN (cached by sw.js)
var EXTERNAL_LIB_CONFIG = {
    tesseract: {
        local: ['./vendor/tesseract.min.js', './tesseract.min.js'],
        cdn: 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.4/tesseract.min.js',
        cdnIntegrity: 'sha384-Ptw8HCYAWF6vIop6WuGxfSCiDCIzUWqjrHYfx8Vd0S4CMBaicAdBh2y+Ufle664A',
        isLoaded: () => Boolean(window.Tesseract)
    },
    pdfjs: {
        local: ['./vendor/pdf.min.js', './pdf.min.js'],
        cdn: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
        cdnIntegrity: 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',
        workerLocal: ['./vendor/pdf.worker.min.js', './pdf.worker.min.js'],
        workerCdn: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
        isLoaded: () => Boolean(window.pdfjsLib && typeof window.pdfjsLib.getDocument === 'function')
    },
    jspdf: {
        local: ['./vendor/jspdf.umd.min.js', './jspdf.umd.min.js'],
        cdn: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        cdnIntegrity: 'sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk',
        isLoaded: () => Boolean(window.jspdf && window.jspdf.jsPDF)
    },
    html2canvas: {
        local: ['./vendor/html2canvas.min.js', './html2canvas.min.js'],
        cdn: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
        cdnIntegrity: 'sha384-ZZ1pncU3bQe8y31yfZdMFdSpttDoPmOZg2wguVK9almUodir1PghgT0eY7Mrty8H',
        isLoaded: () => typeof window.html2canvas === 'function'
    }
};
var _externalLibLoadedFrom = {};

function _loadScriptOnce(src, isLoaded, timeoutMs, integrity) {
    return new Promise((resolve) => {
        if (isLoaded()) { resolve(true); return; }
        const effectiveTimeout = timeoutMs || 8000;
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            if (existing.dataset.loadState === 'loaded') {
                resolve(Boolean(isLoaded()));
                return;
            }
            if (existing.dataset.loadState === 'failed') {
                if (existing.parentNode) existing.parentNode.removeChild(existing);
            } else {
                let settledExisting = false;
                const finishExisting = (ok) => {
                    if (settledExisting) return;
                    settledExisting = true;
                    clearTimeout(existingTimer);
                    resolve(Boolean(ok));
                };
                const existingTimer = setTimeout(() => finishExisting(isLoaded()), effectiveTimeout);
                existing.addEventListener('load', () => finishExisting(isLoaded()), { once: true });
                existing.addEventListener('error', () => finishExisting(false), { once: true });
                return;
            }
        }
        let settled = false;
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        if (integrity) {
            script.integrity = integrity;
            script.crossOrigin = 'anonymous';
        }
        script.dataset.loadState = 'loading';
        const finish = (ok) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (!ok) {
                script.dataset.loadState = 'failed';
                if (script.parentNode) script.parentNode.removeChild(script);
            } else {
                script.dataset.loadState = 'loaded';
            }
            resolve(ok);
        };
        const timer = setTimeout(() => finish(Boolean(isLoaded())), effectiveTimeout);
        script.onload = () => finish(Boolean(isLoaded()));
        script.onerror = () => finish(false);
        document.head.appendChild(script);
    });
}

async function _loadLibraryWithFallback(libKey) {
    const cfg = EXTERNAL_LIB_CONFIG[libKey];
    if (!cfg) return false;
    if (cfg.isLoaded()) return true;

    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const hasSwController = Boolean(typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.controller);

    // 1. Prefer local bundled copies in ./vendor/ then ./ (short timeout so missing optional bundles never hang UI)
    for (const localSrc of (cfg.local || [])) {
        const ok = await _loadScriptOnce(localSrc, cfg.isLoaded, isOffline ? 1500 : 2500);
        if (ok) {
            _externalLibLoadedFrom[libKey] = localSrc;
            return true;
        }
    }

    // 2. Fallback to CDN (if offline without a controlling SW, skip network wait and fail gracefully so manual entry stays responsive)
    if (cfg.cdn && (!isOffline || hasSwController)) {
        const ok = await _loadScriptOnce(cfg.cdn, cfg.isLoaded, isOffline ? 3500 : 8000, cfg.cdnIntegrity);
        if (ok) {
            _externalLibLoadedFrom[libKey] = cfg.cdn;
            return true;
        }
    }
    return cfg.isLoaded();
}

// ===== PRINTABLE REPORT, PDF EXPORT & WHATSAPP TEXT EXTRACTOR (externalized to ./js/reports.js) =====

// ===== LANGUAGE TOGGLE =====
var currentLang = 'ar';

var LANG = {
    ar: {
        dir: 'rtl', htmlLang: 'ar',
        headerSub: 'اضغط للعودة للرئيسية ومسح البيانات',
        langBtnLabel: '🌐 EN',
        tabs: {
            dashboard:'🏠 الرئيسية', lipids:'🩸 الدهون', diabetes:'🍯 السكري',
            anemia:'🔴 صورة الدم (CBC)', uric:'⚗️ اليوريك', thyroid:'🦋 الغدة',
            vitamin:'☀️ فيتامين د', cycle:'📅 الدورة', medication:'💉 الأدوية'
        },
        reportBtn: '📋 إصدار تقرير الحالة',
        analyzeBtn: '🔬 تحليل النتائج',
        genderTitle: '👤 اختيار الجنس',
        genderSub: 'يرجى اختيار الجنس لتخصيص التجربة',
        male: 'ذكر', female: 'أنثى',
        waBtn: '📲 واتساب', printBtn: '🖨️ طباعة PDF', closeBtn: 'إغلاق',
        reportTitle: '📋 تقرير الحالة',
        disclaimer: 'هذا التطبيق للأغراض التعليمية فقط. لا يغني عن استشارة الطبيب أو الصيدلي.',
        footerDisc: 'This app is for educational purposes only. Always consult your physician.'
    },
    en: {
        dir: 'ltr', htmlLang: 'en',
        headerSub: 'Tap to return to home & clear data',
        langBtnLabel: '🌐 عربي',
        tabs: {
            dashboard:'🏠 Home', lipids:'🩸 Lipids', diabetes:'🍯 Diabetes',
            anemia:'🔴 CBC', uric:'⚗️ Uric Acid', thyroid:'🦋 Thyroid',
            vitamin:'☀️ Vitamin D', cycle:'📅 Cycle', medication:'💉 Medications'
        },
        reportBtn: '📋 Generate Report',
        analyzeBtn: '🔬 Analyze Results',
        genderTitle: '👤 Select Gender',
        genderSub: 'Please select your gender to personalize the experience',
        male: 'Male', female: 'Female',
        waBtn: '📲 WhatsApp', printBtn: '🖨️ Export PDF', closeBtn: 'Close',
        reportTitle: '📋 Clinical Report',
        disclaimer: 'For educational purposes only. Does not replace physician or pharmacist consultation.',
        footerDisc: 'هذا التطبيق للأغراض التعليمية فقط. استشر طبيبك دائماً.'
    }
};

function toggleLanguage() {
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    _safeStorageSet('local', 'pharmd_lang', currentLang);
    applyLanguage(currentLang);
}

function applyLanguage(lang) {
    currentLang = (lang === 'en') ? 'en' : 'ar';
    const L = LANG[currentLang];
    const isEn = currentLang === 'en';

    // ── Document direction, lang & page title
    document.documentElement.lang = L.htmlLang;
    document.documentElement.dir  = L.dir;
    document.title = isEn
        ? 'MR.Pharma - Clinical Pharmacy Assistant'
        : 'MR.Pharma - منصة الصيدلي الذكية';

    // ── Language toggle button, New Patient button & header tooltip
    const btn = document.getElementById('langToggleBtn');
    if (btn) {
        const langLabelEl = btn.querySelector('.header-btn-label');
        if (langLabelEl) {
            langLabelEl.textContent = isEn ? 'عربي' : 'EN';
        } else {
            btn.textContent = L.langBtnLabel;
        }
        btn.title = isEn ? 'التبديل إلى العربية' : 'Switch to English';
    }
    const newPatientBtn = document.getElementById('newPatientBtn');
    if (newPatientBtn) {
        newPatientBtn.setAttribute('aria-label', isEn ? 'New Patient' : 'مريض جديد');
        newPatientBtn.title = isEn
            ? 'Start a new patient session and clear labs & selected medications'
            : 'بدء جلسة مريض جديد ومسح التحاليل والأدوية';
    }
    const headerEl = document.querySelector('.header');
    if (headerEl) headerEl.title = L.headerSub;

    // ── Header subtitle
    const sub = document.getElementById('headerSubtitle');
    if (sub) sub.textContent = L.headerSub;

    // ── ALL elements with data-ar / data-en attributes
    //    Covers: nav tabs, dashboard cards h3/p, buttons, labels, spans
    //    Preserves sibling <svg> icons when a direct .btn-label child exists
    document.querySelectorAll('[data-ar][data-en]').forEach(el => {
        const txt = isEn ? el.dataset.en : el.dataset.ar;
        const lblTarget = el.querySelector(':scope > .btn-label');
        if (lblTarget) lblTarget.textContent = txt;
        else el.textContent = txt;
    });
    document.querySelectorAll('optgroup[data-label-ar][data-label-en]').forEach(el => {
        el.label = isEn ? el.dataset.labelEn : el.dataset.labelAr;
    });
    document.querySelectorAll('[data-ph-ar][data-ph-en]').forEach(el => {
        el.placeholder = isEn ? el.dataset.phEn : el.dataset.phAr;
    });
    document.querySelectorAll('[data-aria-ar][data-aria-en]').forEach(el => {
        el.setAttribute('aria-label', isEn ? el.dataset.ariaEn : el.dataset.ariaAr);
    });

    // ── Gender modal
    const gTitle = document.querySelector('.gender-box h2');
    const gSub   = document.querySelector('.gender-box p');
    if (gTitle) gTitle.textContent = L.genderTitle;
    if (gSub)   gSub.textContent   = L.genderSub;
    const gLabels = document.querySelectorAll('.gender-btn .label');
    if (gLabels[0]) gLabels[0].textContent = L.male;
    if (gLabels[1]) gLabels[1].textContent = L.female;
    const gSubLabels = document.querySelectorAll('.gender-btn .sublabel');
    if (gSubLabels[0]) gSubLabels[0].textContent = isEn ? 'ذكر' : 'Male';
    if (gSubLabels[1]) gSubLabels[1].textContent = isEn ? 'أنثى' : 'Female';

    // ── Report modal header & footer buttons
    const modalTitle  = document.querySelector('#reportModal .modal-header h3');
    const waBtnEl     = document.querySelector('button[onclick="shareWhatsApp()"]');
    const printBtnEl  = document.querySelector('button[onclick="printReport()"]');
    const closeBtnEls = document.querySelectorAll('#reportModal .modal-footer button[onclick="closeReportModal()"]');
    if (modalTitle)  modalTitle.textContent   = L.reportTitle;
    if (waBtnEl) {
        const waLbl = waBtnEl.querySelector(':scope > .btn-label');
        if (waLbl) waLbl.textContent = L.waBtn;
        else waBtnEl.textContent = L.waBtn;
    }
    if (printBtnEl) {
        const printLbl = printBtnEl.querySelector(':scope > .btn-label');
        if (printLbl) printLbl.textContent = L.printBtn;
        else printBtnEl.textContent = L.printBtn;
    }
    closeBtnEls.forEach(b => b.textContent = L.closeBtn);

    // ── Footer disclaimers
    const footerPs = document.querySelectorAll('.footer .disclaimer');
    if (footerPs[0]) footerPs[0].textContent = L.disclaimer;
    if (footerPs[1]) footerPs[1].textContent = L.footerDisc;

    // ── Refresh dynamic bilingual UI pieces (badges, saved meds, reminders, active drug info, open report/cycle)
    if (typeof updateDarkModeToggleUI === 'function') updateDarkModeToggleUI();
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();
    if (typeof syncHomeGenderBar === 'function') syncHomeGenderBar();
    if (typeof syncPatientNameChipUI === 'function') syncPatientNameChipUI();
    if (typeof syncUricGenderUI === 'function') syncUricGenderUI();
    if (typeof syncCalculatorGenderNote === 'function') syncCalculatorGenderNote();
    if (typeof syncLiquidDoseInputLabels === 'function') syncLiquidDoseInputLabels();
    if (typeof syncLiquidWeightEstimatedBadge === 'function') syncLiquidWeightEstimatedBadge();
    if (typeof refreshAllBadges === 'function') refreshAllBadges();
    if (typeof refreshAllOcrNotices === 'function') refreshAllOcrNotices();
    if (typeof renderGlobalLabUploadSummary === 'function') renderGlobalLabUploadSummary();
    const qcModalEl = document.getElementById('ocrQuickConfirmModal');
    if (qcModalEl && qcModalEl.classList.contains('show') && typeof renderOcrQuickConfirmSheet === 'function') {
        renderOcrQuickConfirmSheet();
    }
    if (typeof renderSavedMeds === 'function') renderSavedMeds();
    if (typeof renderReminders === 'function') renderReminders();
    const medDrugEl = document.getElementById('medDrug');
    if (medDrugEl && medDrugEl.options.length > 0 && medDrugEl.options[0].value === '') {
        medDrugEl.options[0].textContent = isEn ? '-- Select Medication --' : '-- اختر الدواء --';
    }
    const drugCardEl = document.getElementById('drugInfoCard');
    if (drugCardEl && drugCardEl.classList.contains('show') && typeof showDrugInfo === 'function') {
        showDrugInfo();
    }
    const reportModalEl = document.getElementById('reportModal');
    if (reportModalEl && reportModalEl.classList.contains('show') && typeof generateReport === 'function') {
        generateReport();
    }
    const cycleResultEl = document.getElementById('cycleResult');
    if (cycleResultEl && cycleResultEl.classList.contains('show') && typeof calculateCycle === 'function') {
        calculateCycle();
    }
    // Re-render any currently displayed lab analysis results in the active language
    [
        ['lipidResult',      typeof analyzeLipids                 === 'function' ? analyzeLipids                 : null],
        ['diabetesResult',   typeof analyzeDiabetes               === 'function' ? analyzeDiabetes               : null],
        ['anemiaResult',     typeof analyzeAnemia                 === 'function' ? analyzeAnemia                 : null],
        ['uricResult',       typeof analyzeUric                   === 'function' ? analyzeUric                   : null],
        ['thyroidResult',    typeof analyzeThyroid                === 'function' ? analyzeThyroid                : null],
        ['vitaminResult',    typeof analyzeVitaminD               === 'function' ? analyzeVitaminD               : null],
        ['chemistryResult',  typeof analyzeChemistry              === 'function' ? analyzeChemistry              : null],
        ['calcRenalResult',  typeof runRenalCalculator            === 'function' ? runRenalCalculator            : null],
        ['calcBmiResult',    typeof runBmiCalculator              === 'function' ? runBmiCalculator              : null],
        ['calcCalciumResult',typeof runCorrectedCalciumCalculator === 'function' ? runCorrectedCalciumCalculator : null],
        ['calcLiquidResult', typeof runLiquidDoseCalculator       === 'function' ? runLiquidDoseCalculator       : null],
        ['calcChildWeightResult', typeof runChildWeightEstimator  === 'function' ? runChildWeightEstimator       : null]
    ].forEach(([resId, fn]) => {
        const box = document.getElementById(resId);
        if (box && box.classList.contains('show') && fn) fn();
    });

    // ── Recalculate nav position (header width may change with lang)
    if (typeof syncChemCalcTransferBar === 'function') syncChemCalcTransferBar();
    fixNavTop();
    setTimeout(fixNavTop, 50);
}

// Close modal on overlay click
document.getElementById('reportModal').addEventListener('click', function(e) {
    if (e.target === this) closeReportModal();
});

// ===== RESET APP =====
var SELECT_DEFAULTS = {
    'uricGender':              'male',
    'medSpecialty':            '',
    'medDrug':                 '',
    'calcRenalSex':            'auto',
    'calcRenalScrUnit':        'mg/dL',
    'calcBmiHeightUnit':       'cm',
    'calcAlbuminUnit':         'g/dL',
    'calcLiquidPreset':        'paracetamol_120',
    'calcLiquidStrengthUnit':  'mg/5mL',
    'calcLiquidFreq':          '4',
    'calcChildMonths':         '0',
    'calcChildSex':            'male',
    'lipidTotalUnit':          'mg/dL',
    'lipidLDLUnit':            'mg/dL',
    'lipidHDLUnit':            'mg/dL',
    'lipidTGUnit':             'mg/dL',
    'diabetesFBSUnit':         'mg/dL',
    'diabetesRBSUnit':         'mg/dL',
    'hormoneProlactinUnit':    'ng/mL',
    'hormoneTestosteroneUnit': 'ng/dL',
    'vitaminDUnit':            'ng/mL',
    'chemBUNUnit':             'mg/dL',
    'chemCreatinineUnit':      'mg/dL',
};

var LAB_RESULT_CONTENT_IDS = [
    'lipidResultContent',
    'diabetesResultContent',
    'anemiaResultContent',
    'uricResultContent',
    'thyroidResultContent',
    'vitaminResultContent',
    'chemistryResultContent',
    'calcRenalResultContent',
    'calcBmiResultContent',
    'calcCalciumResultContent',
    'calcLiquidResultContent',
    'calcChildWeightResultContent'
];

function resetApp() {
    const isEn = currentLang === 'en';

    // 1. Close modals/overlays & clear draft report / print containers
    closeReportModal();
    closeAlert();
    if (typeof closeOcrQuickConfirmSheet === 'function') closeOcrQuickConfirmSheet();
    const reportBody = document.getElementById('reportBody');
    if (reportBody) reportBody.innerHTML = '';
    const printContainer = document.getElementById('printReportContainer');
    if (printContainer) printContainer.innerHTML = '';
    document.body.classList.remove('printing-report');

    // 2. Clear text/number/date inputs, textareas & file inputs — preserve select defaults
    document.querySelectorAll('input:not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea').forEach(el => {
        el.value = '';
        el.style.border = '';
        el.style.background = '';
        delete el.dataset.userEdited;
        el.placeholder = el.dataset.origPlaceholder || el.getAttribute('placeholder') || '';
    });
    document.querySelectorAll('input[type="file"]').forEach(el => {
        try { el.value = ''; } catch (e) {}
    });

    // 3. Reset selects & medication session selection (preserves localStorage savedMeds, reminders & unit prefs)
    document.querySelectorAll('select').forEach(el => {
        el.value = SELECT_DEFAULTS[el.id] !== undefined ? SELECT_DEFAULTS[el.id] : '';
        if (el.dataset && el.dataset.userSelected) delete el.dataset.userSelected;
    });
    if (typeof applySavedLabUnitPreferences === 'function') applySavedLabUnitPreferences();
    if (typeof LAB_UNIT_SYSTEM !== 'undefined' && LAB_UNIT_SYSTEM) {
        Object.keys(LAB_UNIT_SYSTEM).forEach(fid => syncLabUnitSelectWarningState(fid));
    }
    const medDrugEl = document.getElementById('medDrug');
    if (medDrugEl) {
        medDrugEl.innerHTML = `<option value="">${isEn ? '-- Select Medication --' : '-- اختر الدواء --'}</option>`;
    }
    const drugInfoContent = document.getElementById('drugInfoContent');
    if (drugInfoContent) drugInfoContent.innerHTML = '';
    const waTemplatePreview = document.getElementById('patientWaTemplatePreview');
    if (waTemplatePreview) {
        waTemplatePreview.style.display = 'none';
        waTemplatePreview.textContent = '';
    }

    document.querySelectorAll('input[type="checkbox"]').forEach(el => el.checked = false);
    const medPanel = document.getElementById('medicationPanel');
    if (medPanel) medPanel.style.display = 'none';
    const drugCard = document.getElementById('drugInfoCard');
    if (drugCard) drugCard.classList.remove('show');
    const drugGroup = document.getElementById('medDrugGroup');
    if (drugGroup) drugGroup.style.display = 'none';

    // 4. Clear OCR verification metadata, banners, split-review panel, global upload state, previews, status boxes & collapse OCR panels
    Object.keys(ocrFieldMeta).forEach(k => delete ocrFieldMeta[k]);
    Object.keys(ocrProtectedManualNotices).forEach(k => delete ocrProtectedManualNotices[k]);
    Object.keys(ocrModuleSummary).forEach(k => delete ocrModuleSummary[k]);
    globalLabUploadState = null;
    const globalUploadInput = document.getElementById('globalLabFileInput');
    if (globalUploadInput) { try { globalUploadInput.value = ''; } catch (e) {} }
    const globalCameraInput = document.getElementById('globalLabCameraInput');
    if (globalCameraInput) { try { globalCameraInput.value = ''; } catch (e) {} }
    const globalUploadStatus = document.getElementById('globalLabUploadStatus');
    if (globalUploadStatus) {
        globalUploadStatus.className = 'global-lab-status';
        globalUploadStatus.textContent = '';
    }
    const globalUploadSummary = document.getElementById('globalLabUploadSummary');
    if (globalUploadSummary) {
        globalUploadSummary.className = 'global-lab-summary';
        globalUploadSummary.innerHTML = '';
    }
    clearOcrSplitReview();
    document.querySelectorAll('.ocr-verify-banner').forEach(el => {
        el.className = 'ocr-verify-banner';
        el.innerHTML = '';
    });
    document.querySelectorAll('.ocr-preview').forEach(el => {
        el.style.display = 'none';
        el.removeAttribute('src');
    });
    document.querySelectorAll('.ocr-status').forEach(el => {
        el.classList.remove('processing');
        el.style.display = 'none';
        el.innerHTML = `<span data-ar="جاري المعالجة..." data-en="Processing...">${isEn ? 'Processing...' : 'جاري المعالجة...'}</span>`;
    });
    document.querySelectorAll('.ocr-body.open').forEach(el => el.classList.remove('open'));
    document.querySelectorAll('.ocr-toggle-arrow.open').forEach(el => el.classList.remove('open'));

    // 5. Clear result badges, rendered visual lab gauges, active calculator snapshot, cycle cards & result boxes
    Object.keys(activeCalculatorResults).forEach(k => { activeCalculatorResults[k] = null; });
    liquidDoseWeightEstimateMeta = null;
    if (typeof syncLiquidWeightEstimatedBadge === 'function') syncLiquidWeightEstimatedBadge();
    if (typeof syncChemCalcTransferBar === 'function') syncChemCalcTransferBar();
    document.querySelectorAll('.badge-container').forEach(el => el.innerHTML = '');
    LAB_RESULT_CONTENT_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '';
    });
    const cycleCards = document.getElementById('cycleCards');
    if (cycleCards) cycleCards.innerHTML = '';
    const countdownDays = document.getElementById('countdownDays');
    if (countdownDays) countdownDays.textContent = '--';
    const cycleCountdown = document.getElementById('cycleCountdown');
    if (cycleCountdown) cycleCountdown.style.display = 'none';
    const cycleWarning = document.getElementById('cycleWarning');
    if (cycleWarning) cycleWarning.style.display = 'none';
    document.querySelectorAll('.result-box').forEach(el => el.classList.remove('show'));

    // 6. Restore cycle calculator defaults (date & 28-day length)
    const cycleLenEl = document.getElementById('cycleLength');
    if (cycleLenEl) cycleLenEl.value = '28';
    initCycleDefaults();

    // 7. Reset session gender state & theme while preserving localStorage language/savedMeds/reminders
    userGender = null;
    _safeStorageRemove('session', 'pharmGender');
    GenderModule.resetTheme();

    // 8. Re-apply persisted language & refresh interaction summary cleanly
    applyLanguage(currentLang);
    if (typeof renderMedInteractionSummary === 'function') renderMedInteractionSummary();
    if (typeof updateHeaderReportBadge === 'function') updateHeaderReportBadge();

    // 9. Keep Home lightweight (no blocking modal on reset) & return to dashboard
    if (typeof syncPatientNameChipUI === 'function') syncPatientNameChipUI(true);
    checkGenderOnLoad(false);
    switchModule('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // 10. Show non-blocking bilingual confirmation toast
    showStatusToast(
        isEn
            ? '✅ Session cleared — language & saved items preserved'
            : '✅ تم مسح بيانات الجلسة مع الاحتفاظ باللغة والبيانات المحفوظة'
    );
}

// ===== NEW PATIENT SESSION RESET (Labs + Saved Meds; preserves language & reminders) =====
function hasActivePatientSessionData() {
    // 0. Optional patient name field
    if (getReportPatientName() !== '') return true;

    // 1. Lab numeric inputs across all OCR_RANGES fields & clinical calculator inputs
    const hasLabInput = Object.keys(OCR_RANGES).concat(CALC_INPUT_IDS).some(id => {
        const el = document.getElementById(id);
        return Boolean(el && String(el.value || '').trim() !== '');
    });
    if (hasLabInput) return true;

    // 2. Open result cards, active drug info card, or open report modal
    if (document.querySelector('.result-box.show')) return true;
    const drugCard = document.getElementById('drugInfoCard');
    if (drugCard && drugCard.classList.contains('show')) return true;
    const reportModal = document.getElementById('reportModal');
    if (reportModal && reportModal.classList.contains('show')) return true;

    // 3. Active OCR verification metadata, split review, global upload summary, or banners
    if (Object.keys(ocrFieldMeta).length > 0 || Object.keys(ocrModuleSummary).length > 0 || Boolean(ocrSplitReviewState && ocrSplitReviewState.activeModule) || Boolean(globalLabUploadState)) return true;
    const hasOcrBanner = Array.from(document.querySelectorAll('.ocr-verify-banner')).some(el =>
        el.classList.contains('show') || el.textContent.trim() !== ''
    );
    if (hasOcrBanner) return true;

    // 4. Active gender selection
    if (userGender || _safeStorageGet('session', 'pharmGender', null)) return true;

    // 5. Active medication panel selection or saved session medications (savedMeds)
    const medToggle = document.getElementById('medToggle');
    const medSpec = document.getElementById('medSpecialty');
    const medDrug = document.getElementById('medDrug');
    if ((medToggle && medToggle.checked) || (medSpec && medSpec.value) || (medDrug && medDrug.value)) return true;

    const activeSaved = _loadSavedMeds();
    if (Array.isArray(activeSaved) && activeSaved.length > 0) return true;

    return false;
}

function startNewPatientSession() {
    const isEn = currentLang === 'en';

    if (hasActivePatientSessionData()) {
        const confirmMsg = isEn
            ? 'Clear current labs and selected medications to start a new patient session?'
            : 'سيتم مسح التحاليل والأدوية المختارة لبدء جلسة مريض جديد، هل تريد المتابعة؟';
        if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(confirmMsg)) {
            return false;
        }
    }

    // Clear saved session medications (both in-memory and in localStorage) while preserving language & reminders
    _persistSavedMeds([]);
    if (typeof renderSavedMeds === 'function') renderSavedMeds();
    if (typeof renderMedInteractionSummary === 'function') renderMedInteractionSummary();

    // Uniformly reset all lab fields, badges, visual gauges, OCR state, gender selection & theme
    resetApp();

    // Display concise non-blocking bilingual confirmation toast
    showStatusToast(
        isEn
            ? '✅ New patient session ready'
            : '✅ تم تجهيز جلسة مريض جديد'
    );
    return true;
}

function eraseAllLocalData() {
    const wasEn = currentLang === 'en';
    const confirmMsg = wasEn
        ? '⚠️ Erase All Local Data?\n\nThis will permanently delete all saved medications, medication reminders, theme/language preferences, and active session inputs stored on this device. This cannot be undone.\n\nContinue?'
        : '⚠️ مسح كل بياناتي المحلية؟\n\nسيؤدي هذا إلى حذف جميع الأدوية المحفوظة، ومنبهات الأدوية، وتفضيلات اللغة والمظهر، وبيانات الجلسة الحالية المخزّنة على هذا الجهاز نهائياً ولا يمكن التراجع عنه.\n\nهل تريد المتابعة؟';
    if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(confirmMsg)) {
        return false;
    }

    savedMeds = [];
    Object.keys(_reminderLastTriggered).forEach(k => delete _reminderLastTriggered[k]);
    ['savedMeds', 'reminders', 'pharmd_lang', 'pharmdDarkMode'].forEach(k => _safeStorageRemove('local', k));
    _safeStorageRemove('session', 'pharmGender');

    if (typeof applyDarkMode === 'function') applyDarkMode(false, false);
    if (typeof renderSavedMeds === 'function') renderSavedMeds();
    if (typeof renderReminders === 'function') renderReminders();
    if (typeof renderMedInteractionSummary === 'function') renderMedInteractionSummary();

    resetApp();
    showStatusToast(
        wasEn
            ? '🗑️ All local data erased from this device'
            : '🗑️ تم مسح جميع بياناتك المحلية من هذا الجهاز بنجاح',
        3500
    );
    return true;
}

