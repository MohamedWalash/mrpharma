// ===== CLINICAL GOLDEN CASES SUITE (Loaded Only When ?debug=1) =====
// Side-effect-free reference test cases for the four pure calculator functions:
//   - calculateLiquidDoseMetrics(params)        (+ LIQUID_DOSE_PRESETS)
//   - calculateRenalFunction(params)            (CKD-EPI 2021, Cockcroft-Gault 1976, Devine IBW / AdjBW)
//   - calculateCorrectedCalciumMetrics(params)  (Payne et al., BMJ 1973)
//   - calculateChildWeightForAge(params)        (WHO 2006 0–5y & WHO 2007 5–10y Weight-for-Age)
//
// Invoke manually via: runClinicalGoldenCases()  (or runClinicalGoldenCases({ silent: true }))
// Never loaded in normal production visits and never precached in sw.js.

const CLINICAL_GOLDEN_CASES = [
    // -------------------------------------------------------------------------
    // 1. Pediatric Weight-Based Liquid / Suspension Dosing
    // -------------------------------------------------------------------------
    {
        id: 'liquid_para_120_standard',
        name: 'Paracetamol 120 mg/5 mL — standard 15 mg/kg dose (20 kg, QID)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_120',
            weightKg: 20,
            doseMgPerKg: 15,
            strengthMg: 120,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 4
        },
        expected: {
            presetKey: 'paracetamol_120',
            mgPerMl: 24,
            singleDoseMg: 300,
            singleDoseMl: 12.5,
            dailyDoseMg: 1200,
            dailyDoseMl: 50,
            dailyMgPerKg: 60,
            rangeMinMl: 8.3,
            rangeMaxMl: 12.5,
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.paracetamol_120 — BNFc / AAP pediatric paracetamol 10–15 mg/kg/dose (conservative ceiling 60 mg/kg/day).'
    },
    {
        id: 'liquid_para_120_above_range_danger',
        name: 'Paracetamol 120 mg/5 mL — above range 20 mg/kg (20 kg, QID → danger)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_120',
            weightKg: 20,
            doseMgPerKg: 20,
            strengthMg: 120,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 4
        },
        expected: {
            singleDoseMg: 400,
            singleDoseMl: 16.7,
            dailyDoseMg: 1600,
            dailyDoseMl: 66.7,
            dailyMgPerKg: 80,
            status: 'danger'
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 2,
            warningContainsEn: 'outside the typical reference range'
        },
        reference: 'LIQUID_DOSE_PRESETS.paracetamol_120 — exceeds 10–15 mg/kg/dose range and 75 mg/kg/day hard ceiling (BNFc / AAP).'
    },
    {
        id: 'liquid_para_120_above_range_warning',
        name: 'Paracetamol 120 mg/5 mL — above range 16 mg/kg (20 kg, QID → warning)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_120',
            weightKg: 20,
            doseMgPerKg: 16,
            strengthMg: 120,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 4
        },
        expected: {
            singleDoseMg: 320,
            singleDoseMl: 13.3,
            dailyDoseMg: 1280,
            dailyDoseMl: 53.3,
            dailyMgPerKg: 64,
            status: 'warning'
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 2,
            warningContainsEn: 'conservative daily target'
        },
        reference: 'LIQUID_DOSE_PRESETS.paracetamol_120 — above 15 mg/kg/dose and 60 mg/kg/day conservative target, below 75 mg/kg/day hard cap.'
    },
    {
        id: 'liquid_ibuprofen_100_standard',
        name: 'Ibuprofen 100 mg/5 mL — standard 10 mg/kg dose (15 kg, TID)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'ibuprofen_100',
            weightKg: 15,
            doseMgPerKg: 10,
            strengthMg: 100,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 3
        },
        expected: {
            presetKey: 'ibuprofen_100',
            mgPerMl: 20,
            singleDoseMg: 150,
            singleDoseMl: 7.5,
            dailyDoseMg: 450,
            dailyDoseMl: 22.5,
            dailyMgPerKg: 30,
            rangeMinMl: 3.8,
            rangeMaxMl: 7.5,
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.ibuprofen_100 — AAP / BNFc pediatric ibuprofen 5–10 mg/kg/dose, max 40 mg/kg/day (max 400 mg/dose).'
    },
    {
        id: 'liquid_ibuprofen_infant_under_7kg',
        name: 'Ibuprofen 100 mg/5 mL — weight <7 kg triggers infant age warning',
        calculator: 'liquidDose',
        inputs: {
            preset: 'ibuprofen_100',
            weightKg: 6,
            doseMgPerKg: 10,
            strengthMg: 100,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 3
        },
        expected: {
            singleDoseMg: 60,
            singleDoseMl: 3,
            dailyDoseMg: 180,
            dailyDoseMl: 9,
            dailyMgPerKg: 30,
            status: 'warning'
        },
        tolerance: 0.05,
        assertions: {
            minWarnings: 1,
            warningContainsEn: 'under 6 months',
            warningContainsAr: '6 أشهر'
        },
        reference: 'LIQUID_DOSE_PRESETS.ibuprofen_100 — AAP / BNFc infant precaution: avoid ibuprofen <6 months (weight proxy <7 kg).'
    },
    {
        id: 'liquid_invalid_zero_weight',
        name: 'Liquid dose — zero weight returns null',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_120',
            weightKg: 0,
            doseMgPerKg: 15,
            strengthMg: 120,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 4
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateLiquidDoseMetrics rejects zero weightKg.'
    },
    {
        id: 'liquid_invalid_negative_dose',
        name: 'Liquid dose — negative mg/kg dose returns null',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_120',
            weightKg: 20,
            doseMgPerKg: -15,
            strengthMg: 120,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 4
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateLiquidDoseMetrics rejects negative doseMgPerKg.'
    },
    {
        id: 'liquid_invalid_nan_strength',
        name: 'Liquid dose — NaN strength returns null',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_120',
            weightKg: 20,
            doseMgPerKg: 15,
            strengthMg: NaN,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 4
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateLiquidDoseMetrics rejects NaN strengthMg.'
    },
    {
        id: 'liquid_weight_over_80kg_unit_guard',
        name: 'Liquid dose — weight > 80 kg triggers kg vs lb unit warning',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_120',
            weightKg: 85,
            doseMgPerKg: 10,
            strengthMg: 120,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 4
        },
        expected: {
            singleDoseMg: 850,
            singleDoseMl: 35.4,
            dailyDoseMg: 3400,
            dailyDoseMl: 141.7,
            dailyMgPerKg: 40,
            status: 'warning',
            weightUnitWarning: true
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: 'not pounds (lb)',
            warningContainsAr: 'باوند (lb)'
        },
        reference: 'Step 2 unit guard — weight > 80 kg prompts user to confirm kg vs lb without silent conversion.'
    },
    {
        id: 'liquid_weight_under_2kg_unit_guard',
        name: 'Liquid dose — weight < 2 kg triggers kg vs lb unit warning',
        calculator: 'liquidDose',
        inputs: {
            preset: 'paracetamol_drops',
            weightKg: 1.5,
            doseMgPerKg: 10,
            strengthMg: 100,
            strengthUnit: 'mg/mL',
            dosesPerDay: 4
        },
        expected: {
            singleDoseMg: 15,
            singleDoseMl: 0.15,
            dailyDoseMg: 60,
            dailyDoseMl: 0.6,
            dailyMgPerKg: 40,
            status: 'warning',
            weightUnitWarning: true
        },
        tolerance: 0.05,
        assertions: {
            minWarnings: 1,
            warningContainsEn: 'not pounds (lb)',
            warningContainsAr: 'باوند (lb)'
        },
        reference: 'Step 2 unit guard — weight < 2 kg prompts user to confirm kg vs lb without silent conversion.'
    },
    {
        id: 'liquid_ibuprofen_under_2kg_both_guards',
        name: 'Ibuprofen — weight < 2 kg preserves <7 kg age warning AND triggers unit warning',
        calculator: 'liquidDose',
        inputs: {
            preset: 'ibuprofen_100',
            weightKg: 1.5,
            doseMgPerKg: 10,
            strengthMg: 100,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 3
        },
        expected: {
            singleDoseMg: 15,
            singleDoseMl: 0.75,
            dailyDoseMg: 45,
            dailyDoseMl: 2.3,
            dailyMgPerKg: 30,
            status: 'warning',
            weightUnitWarning: true
        },
        tolerance: 0.05,
        assertions: {
            minWarnings: 2,
            warningContainsEn: 'under 6 months',
            warningContainsAr: 'باوند (lb)'
        },
        reference: 'Step 2 guard preservation — ibuprofen < 7 kg age precaution and weight < 2 kg unit warning both fire.'
    },
    {
        id: 'liquid_amox_250_std_q8h',
        name: 'Amoxicillin 250 mg/5 mL — standard 45 mg/kg/day (15 kg, q8h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'amoxicillin_250_std',
            weightKg: 15,
            dailyMgPerKg: 45,
            strengthMg: 250,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 3
        },
        expected: {
            mgPerMl: 50,
            doseMgPerKg: 15,
            singleDoseMg: 225,
            singleDoseMl: 4.5,
            dailyDoseMg: 675,
            dailyDoseMl: 13.5,
            dailyMgPerKg: 45,
            frequencyCode: 'q8h',
            rangeMinMl: 4,
            rangeMaxMl: 5,
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.amoxicillin_250_std — AAP / BNFc standard pediatric amoxicillin 40–50 mg/kg/day divided q8h (adult max 1500 mg/day).'
    },
    {
        id: 'liquid_amox_125_std_q12h',
        name: 'Amoxicillin 125 mg/5 mL — standard 40 mg/kg/day (10 kg, q12h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'amoxicillin_125_std',
            weightKg: 10,
            dailyMgPerKg: 40,
            strengthMg: 125,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            mgPerMl: 25,
            doseMgPerKg: 20,
            singleDoseMg: 200,
            singleDoseMl: 8,
            dailyDoseMg: 400,
            dailyDoseMl: 16,
            dailyMgPerKg: 40,
            frequencyCode: 'q12h',
            rangeMinMl: 8,
            rangeMaxMl: 10,
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.amoxicillin_125_std — AAP / BNFc standard pediatric amoxicillin 40–50 mg/kg/day divided q12h (adult max 1500 mg/day).'
    },
    {
        id: 'liquid_amox_250_high_aom_q12h',
        name: 'Amoxicillin 250 mg/5 mL — high-dose AOM 90 mg/kg/day (20 kg, q12h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'amoxicillin_250_high',
            weightKg: 20,
            dailyMgPerKg: 90,
            strengthMg: 250,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            mgPerMl: 50,
            doseMgPerKg: 45,
            singleDoseMg: 900,
            singleDoseMl: 18,
            dailyDoseMg: 1800,
            dailyDoseMl: 36,
            dailyMgPerKg: 90,
            frequencyCode: 'q12h',
            rangeMinMl: 16,
            rangeMaxMl: 18,
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.amoxicillin_250_high — AAP AOM high-dose amoxicillin 80–90 mg/kg/day divided q12h (adult max 3000 mg/day).'
    },
    {
        id: 'liquid_amox_std_adult_ceiling_warning',
        name: 'Amoxicillin standard — 40 kg triggers adult ceiling (1500 mg/day) & weight ≥ 40 kg warnings',
        calculator: 'liquidDose',
        inputs: {
            preset: 'amoxicillin_250_std',
            weightKg: 40,
            dailyMgPerKg: 45,
            strengthMg: 250,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 3
        },
        expected: {
            doseMgPerKg: 15,
            singleDoseMg: 600,
            singleDoseMl: 12,
            dailyDoseMg: 1800,
            dailyDoseMl: 36,
            dailyMgPerKg: 45,
            status: 'danger',
            adultMaxCeilingWarning: true,
            adultWeightWarning: true
        },
        tolerance: 0.05,
        assertions: {
            minWarnings: 2,
            warningContainsEn: '1500 mg/day',
            warningContainsAr: '1500 mg/day'
        },
        reference: 'Step 4 antibiotic ceiling guard — standard amoxicillin adult max 1500 mg/day & weight ≥ 40 kg alert (no silent capping).'
    },
    {
        id: 'liquid_amox_high_adult_ceiling_warning',
        name: 'Amoxicillin high-dose — 40 kg triggers adult ceiling (3000 mg/day) & weight ≥ 40 kg warnings',
        calculator: 'liquidDose',
        inputs: {
            preset: 'amoxicillin_250_high',
            weightKg: 40,
            dailyMgPerKg: 90,
            strengthMg: 250,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            doseMgPerKg: 45,
            singleDoseMg: 1800,
            singleDoseMl: 36,
            dailyDoseMg: 3600,
            dailyDoseMl: 72,
            dailyMgPerKg: 90,
            status: 'danger',
            adultMaxCeilingWarning: true,
            adultWeightWarning: true
        },
        tolerance: 0.05,
        assertions: {
            minWarnings: 2,
            warningContainsEn: '3000 mg/day',
            warningContainsAr: '3000 mg/day'
        },
        reference: 'Step 4 antibiotic ceiling guard — high-dose amoxicillin adult max 3000 mg/day & weight ≥ 40 kg alert (no silent capping).'
    },
    {
        id: 'liquid_coamox_156_4to1_q8h',
        name: 'Co-amoxiclav 156 mg/5 mL (125/31.25 — 4:1) — 30 mg/kg/day amoxicillin (15 kg, q8h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'coamoxiclav_156',
            weightKg: 15,
            dailyMgPerKg: 30,
            strengthMg: 125,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 3
        },
        expected: {
            mgPerMl: 25,
            doseMgPerKg: 10,
            singleDoseMg: 150,
            singleDoseMl: 6,
            dailyDoseMg: 450,
            dailyDoseMl: 18,
            dailyMgPerKg: 30,
            clavulanateRatio: 4,
            clavulanateDailyMgKg: 7.5,
            clavulanateDailyMg: 112.5,
            clavulanateRiskWarning: false,
            frequencyCode: 'q8h',
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.coamoxiclav_156 — 4:1 ratio dosed on 125 mg/5 mL amoxicillin component q8h (clavulanate 7.5 mg/kg/day ≤ 10).'
    },
    {
        id: 'liquid_coamox_457_7to1_q12h',
        name: 'Co-amoxiclav 457 mg/5 mL (400/57 — 7:1) — 45 mg/kg/day amoxicillin (20 kg, q12h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'coamoxiclav_457',
            weightKg: 20,
            dailyMgPerKg: 45,
            strengthMg: 400,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            mgPerMl: 80,
            doseMgPerKg: 22.5,
            singleDoseMg: 450,
            singleDoseMl: 5.6,
            dailyDoseMg: 900,
            dailyDoseMl: 11.3,
            dailyMgPerKg: 45,
            clavulanateRatio: 7,
            clavulanateDailyMgKg: 6.4,
            clavulanateDailyMg: 128.3,
            clavulanateRiskWarning: false,
            frequencyCode: 'q12h',
            status: 'normal'
        },
        tolerance: 0.1,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.coamoxiclav_457 — 7:1 ratio dosed on 400 mg/5 mL amoxicillin component q12h (clavulanate 6.4 mg/kg/day ≤ 10).'
    },
    {
        id: 'liquid_coamox_600_14to1_high_dose',
        name: 'Co-amoxiclav ES 600/42.9 mg/5 mL (14:1) — high-dose 90 mg/kg/day (20 kg, q12h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'coamoxiclav_600_es',
            weightKg: 20,
            dailyMgPerKg: 90,
            strengthMg: 600,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            mgPerMl: 120,
            doseMgPerKg: 45,
            singleDoseMg: 900,
            singleDoseMl: 7.5,
            dailyDoseMg: 1800,
            dailyDoseMl: 15,
            dailyMgPerKg: 90,
            clavulanateRatio: 14,
            clavulanateDailyMgKg: 6.4,
            clavulanateDailyMg: 128.7,
            clavulanateRiskWarning: false,
            frequencyCode: 'q12h',
            status: 'normal'
        },
        tolerance: 0.1,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.coamoxiclav_600_es — 14:1 ratio (Augmentin ES) delivers 90 mg/kg/day amoxicillin with clavulanate 6.4 mg/kg/day (< 10).'
    },
    {
        id: 'liquid_coamox_457_7to1_high_dose_clavulanate_guard',
        name: 'Co-amoxiclav 457 (7:1) at high dose 90 mg/kg/day triggers clavulanate > 10 mg/kg/day warning',
        calculator: 'liquidDose',
        inputs: {
            preset: 'coamoxiclav_457',
            weightKg: 15,
            dailyMgPerKg: 90,
            strengthMg: 400,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            mgPerMl: 80,
            doseMgPerKg: 45,
            singleDoseMg: 675,
            singleDoseMl: 8.4,
            dailyDoseMg: 1350,
            dailyDoseMl: 16.9,
            dailyMgPerKg: 90,
            clavulanateRatio: 7,
            clavulanateDailyMgKg: 12.8,
            clavulanateRiskWarning: true,
            status: 'danger'
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 2,
            warningContainsEn: '10 mg/kg/day',
            warningContainsAr: '14:1'
        },
        reference: 'Step 4 clavulanate guard — 7:1 ratio at 90 mg/kg/day yields 12.8 mg/kg/day clavulanate (severe diarrhea risk); recommends 14:1 ES.'
    },
    {
        id: 'liquid_coamox_228_adult_weight_ceiling',
        name: 'Co-amoxiclav 228 (7:1) — 45 kg triggers adult weight ≥ 40 kg & 1750 mg/day ceiling alerts',
        calculator: 'liquidDose',
        inputs: {
            preset: 'coamoxiclav_228',
            weightKg: 45,
            dailyMgPerKg: 45,
            strengthMg: 200,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            mgPerMl: 40,
            doseMgPerKg: 22.5,
            singleDoseMg: 1012.5,
            singleDoseMl: 25.3,
            dailyDoseMg: 2025,
            dailyDoseMl: 50.6,
            dailyMgPerKg: 45,
            clavulanateRatio: 7,
            clavulanateDailyMgKg: 6.4,
            clavulanateRiskWarning: false,
            adultMaxCeilingWarning: true,
            adultWeightWarning: true,
            status: 'danger'
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 2,
            warningContainsEn: '1750 mg/day',
            warningContainsAr: '40 kg'
        },
        reference: 'Step 4 adult ceiling guard — Co-amoxiclav 7:1 typical adult max 1750 mg/day amoxicillin & weight ≥ 40 kg alert.'
    },
    {
        id: 'liquid_azithro_200_standard_q24h',
        name: 'Azithromycin 200 mg/5 mL — standard 10 mg/kg/day (20 kg, q24h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'azithromycin_200',
            weightKg: 20,
            dailyMgPerKg: 10,
            strengthMg: 200,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 1
        },
        expected: {
            mgPerMl: 40,
            doseMgPerKg: 10,
            singleDoseMg: 200,
            singleDoseMl: 5,
            dailyDoseMg: 200,
            dailyDoseMl: 5,
            dailyMgPerKg: 10,
            frequencyCode: 'q24h',
            adultMaxCeilingWarning: false,
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.azithromycin_200 — 10 mg/kg/day once daily (q24h) × 3 days (≥ 6 months, max 500 mg/day).'
    },
    {
        id: 'liquid_azithro_200_ceiling_warning',
        name: 'Azithromycin 200 mg/5 mL — 55 kg triggers 500 mg/day adult ceiling warning',
        calculator: 'liquidDose',
        inputs: {
            preset: 'azithromycin_200',
            weightKg: 55,
            dailyMgPerKg: 10,
            strengthMg: 200,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 1
        },
        expected: {
            mgPerMl: 40,
            doseMgPerKg: 10,
            singleDoseMg: 550,
            singleDoseMl: 13.8,
            dailyDoseMg: 550,
            dailyDoseMl: 13.8,
            dailyMgPerKg: 10,
            frequencyCode: 'q24h',
            adultMaxCeilingWarning: true,
            status: 'danger'
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: '500 mg/day',
            warningContainsAr: '500 mg/day'
        },
        reference: 'Step 4 azithromycin ceiling guard — calculated 550 mg/day exceeds 500 mg/day max (flagged without silent capping).'
    },
    {
        id: 'liquid_cefixime_100_standard_q24h',
        name: 'Cefixime 100 mg/5 mL — standard 8 mg/kg/day (20 kg, q24h)',
        calculator: 'liquidDose',
        inputs: {
            preset: 'cefixime_100',
            weightKg: 20,
            dailyMgPerKg: 8,
            strengthMg: 100,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 1
        },
        expected: {
            mgPerMl: 20,
            doseMgPerKg: 8,
            singleDoseMg: 160,
            singleDoseMl: 8,
            dailyDoseMg: 160,
            dailyDoseMl: 8,
            dailyMgPerKg: 8,
            frequencyCode: 'q24h',
            adultMaxCeilingWarning: false,
            status: 'normal'
        },
        tolerance: 0.05,
        assertions: {
            maxWarnings: 0
        },
        reference: 'LIQUID_DOSE_PRESETS.cefixime_100 — 8 mg/kg/day q24h (or divided q12h) for children ≥ 6 months (max 400 mg/day).'
    },
    {
        id: 'liquid_cefixime_100_ceiling_warning',
        name: 'Cefixime 100 mg/5 mL — 55 kg (q12h) triggers 400 mg/day adult ceiling warning',
        calculator: 'liquidDose',
        inputs: {
            preset: 'cefixime_100',
            weightKg: 55,
            dailyMgPerKg: 8,
            strengthMg: 100,
            strengthUnit: 'mg/5mL',
            dosesPerDay: 2
        },
        expected: {
            mgPerMl: 20,
            doseMgPerKg: 4,
            singleDoseMg: 220,
            singleDoseMl: 11,
            dailyDoseMg: 440,
            dailyDoseMl: 22,
            dailyMgPerKg: 8,
            frequencyCode: 'q12h',
            adultMaxCeilingWarning: true,
            status: 'danger'
        },
        tolerance: 0.05,
        assertions: {
            minWarnings: 1,
            warningContainsEn: '400 mg/day',
            warningContainsAr: '400 mg/day'
        },
        reference: 'Step 4 cefixime ceiling guard — calculated 440 mg/day exceeds 400 mg/day max (flagged without silent capping).'
    },

    // -------------------------------------------------------------------------
    // 2. Adult Renal Function (CKD-EPI 2021 eGFR + Cockcroft-Gault CrCl + IBW/AdjBW)
    // -------------------------------------------------------------------------
    {
        id: 'renal_male_60y_scr1_70kg',
        name: 'Renal male 60 y, SCr 1.0 mg/dL, 70 kg → eGFR 86.2, CrCl 77.8',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 70
        },
        expected: {
            scrMgDl: 1.0,
            egfr: 86.2,
            crclActual: 77.8,
            stage: 'G2',
            status: 'normal',
            ibwKg: null,
            adjBwKg: null
        },
        tolerance: 0.1,
        reference: 'CKD-EPI 2021 race-free creatinine equation (Inker et al., NEJM 2021) + Cockcroft-Gault (Nephron 1976).'
    },
    {
        id: 'renal_female_60y_scr1_70kg',
        name: 'Renal female 60 y, SCr 1.0 mg/dL, 70 kg → eGFR 64.5, CrCl 66.1 (×0.85)',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'female',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 70
        },
        expected: {
            scrMgDl: 1.0,
            egfr: 64.5,
            crclActual: 66.1,
            stage: 'G2',
            status: 'normal'
        },
        tolerance: 0.1,
        reference: 'CKD-EPI 2021 (κ=0.7, α=-0.241, ×1.012 female) + Cockcroft-Gault 1976 (×0.85 female factor).'
    },
    {
        id: 'renal_scr_umol_exact_parity',
        name: 'Renal SI unit parity — SCr 88.4 µmol/L equals SCr 1.0 mg/dL exactly',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 88.4,
            scrUnit: 'umol/L',
            weightKg: 70
        },
        expected: {
            scrMgDl: 1.0,
            egfr: 86.2,
            crclActual: 77.8,
            stage: 'G2',
            status: 'normal'
        },
        tolerance: 0,
        parityWith: {
            inputs: {
                age: 60,
                sex: 'male',
                scr: 1.0,
                scrUnit: 'mg/dL',
                weightKg: 70
            },
            fields: ['scrMgDl', 'egfr', 'crclActual', 'stage', 'status']
        },
        reference: 'SI creatinine conversion 88.4 µmol/L = 1.0 mg/dL must match mg/dL output identically (CKD-EPI 2021 + Cockcroft-Gault 1976).'
    },
    {
        id: 'renal_age_17_blocked',
        name: 'Renal age 17 — adult equations blocked (returns null)',
        calculator: 'renal',
        inputs: {
            age: 17,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 65
        },
        expected: null,
        tolerance: 0,
        reference: 'CKD-EPI 2021 & Cockcroft-Gault 1976 — adult equations blocked for age <18 y (pediatrics require Bedside Schwartz).'
    },
    {
        id: 'renal_age_18_boundary',
        name: 'Renal age 18 boundary — computes cleanly (eGFR 111.9, CrCl 118.6)',
        calculator: 'renal',
        inputs: {
            age: 18,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 70
        },
        expected: {
            scrMgDl: 1.0,
            egfr: 111.9,
            crclActual: 118.6,
            stage: 'G1',
            status: 'normal'
        },
        tolerance: 0.1,
        reference: 'CKD-EPI 2021 + Cockcroft-Gault 1976 — adult lower age boundary (18 y) computes cleanly.'
    },
    {
        id: 'renal_ibw_adjbw_obese_male',
        name: 'Renal obese male 60 y, 175 cm, 100 kg — Devine IBW & AdjBW CrCl',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 100,
            heightCm: 175
        },
        expected: {
            egfr: 86.2,
            crclActual: 111.1,
            ibwKg: 70.5,
            adjBwKg: 82.3,
            crclIbw: 78.3,
            crclAdj: 91.4,
            stage: 'G2',
            status: 'normal'
        },
        tolerance: 0.1,
        reference: 'Devine 1974 IBW (50 + 2.3×in>60) + AdjBW (IBW + 0.4×(ABW−IBW) when ABW>120% IBW) with Cockcroft-Gault 1976.'
    },
    {
        id: 'renal_invalid_zero_scr',
        name: 'Renal — zero SCr returns null',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 0,
            scrUnit: 'mg/dL',
            weightKg: 70
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateRenalFunction rejects SCr <= 0.'
    },
    {
        id: 'renal_invalid_negative_scr',
        name: 'Renal — negative SCr returns null',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: -1.2,
            scrUnit: 'mg/dL',
            weightKg: 70
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateRenalFunction rejects negative SCr.'
    },
    {
        id: 'renal_invalid_nan',
        name: 'Renal — NaN age/SCr returns null',
        calculator: 'renal',
        inputs: {
            age: NaN,
            sex: 'male',
            scr: NaN,
            scrUnit: 'mg/dL',
            weightKg: 70
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateRenalFunction rejects NaN age/SCr.'
    },
    {
        id: 'renal_weight_under_30kg_guard',
        name: 'Renal — weight < 30 kg warns while still returning calculation',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 25
        },
        expected: {
            egfr: 86.2,
            crclActual: 27.8,
            stage: 'G2',
            status: 'normal',
            possibleUnitMismatch: false
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: '30–250 kg',
            warningContainsAr: '30–250 kg'
        },
        reference: 'Step 2 adult sanity guard — weight < 30 kg flagged as warning without suppressing CrCl/eGFR.'
    },
    {
        id: 'renal_weight_over_250kg_guard',
        name: 'Renal — weight > 250 kg warns while still returning calculation',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 260
        },
        expected: {
            egfr: 86.2,
            crclActual: 288.9,
            stage: 'G2',
            status: 'normal',
            possibleUnitMismatch: false
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: '30–250 kg',
            warningContainsAr: '30–250 kg'
        },
        reference: 'Step 2 adult sanity guard — weight > 250 kg flagged as warning without suppressing CrCl/eGFR.'
    },
    {
        id: 'renal_height_under_100cm_guard',
        name: 'Renal — height < 100 cm warns while still returning eGFR/CrCl',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 70,
            heightCm: 90
        },
        expected: {
            egfr: 86.2,
            crclActual: 77.8,
            ibwKg: null,
            adjBwKg: null
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: '100–240 cm',
            warningContainsAr: '100–240 cm'
        },
        reference: 'Step 2 adult sanity guard — height < 100 cm flagged as warning while keeping eGFR/CrCl visible.'
    },
    {
        id: 'renal_height_over_240cm_guard',
        name: 'Renal — height > 240 cm warns while still returning eGFR/CrCl',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 70,
            heightCm: 260
        },
        expected: {
            egfr: 86.2,
            crclActual: 77.8,
            ibwKg: null,
            adjBwKg: null
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: '100–240 cm',
            warningContainsAr: '100–240 cm'
        },
        reference: 'Step 2 adult sanity guard — height > 240 cm flagged as warning while keeping eGFR/CrCl visible.'
    },
    {
        id: 'renal_scr_mgdl_over_20_unit_guard',
        name: 'Renal — SCr > 20 entered as mg/dL warns of likely µmol/L unit mismatch',
        calculator: 'renal',
        inputs: {
            age: 60,
            sex: 'male',
            scr: 88.4,
            scrUnit: 'mg/dL',
            weightKg: 70
        },
        expected: {
            scrMgDl: 88.4,
            egfr: 0.4,
            crclActual: 0.9,
            stage: 'G5',
            status: 'danger',
            possibleUnitMismatch: true
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: 'µmol/L',
            warningContainsAr: 'µmol/L'
        },
        reference: 'Step 2 unit guard — SCr > 20 mg/dL flags possible µmol/L mismatch without silent conversion.'
    },
    {
        id: 'renal_age_over_100_elderly_guard',
        name: 'Renal — age > 100 warns that equations are approximate estimates',
        calculator: 'renal',
        inputs: {
            age: 105,
            sex: 'male',
            scr: 1.0,
            scrUnit: 'mg/dL',
            weightKg: 65
        },
        expected: {
            scrMgDl: 1.0,
            egfr: 65.1,
            crclActual: 31.6,
            stage: 'G2',
            status: 'normal',
            possibleUnitMismatch: false
        },
        tolerance: 0.1,
        assertions: {
            minWarnings: 1,
            warningContainsEn: 'above 100 years',
            warningContainsAr: 'فوق 100 سنة'
        },
        reference: 'Step 2 special-population guard — CKD-EPI 2021 & Cockcroft-Gault are approximate above 100 y.'
    },

    // -------------------------------------------------------------------------
    // 3. Albumin-Corrected Calcium (Payne Formula)
    // -------------------------------------------------------------------------
    {
        id: 'calcium_corrected_gdl_normal',
        name: 'Corrected calcium — total 8.0, albumin 2.5 g/dL → 9.2 mg/dL normal',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: 8.0,
            albumin: 2.5,
            albuminUnit: 'g/dL'
        },
        expected: {
            albuminGdL: 2.5,
            correctedCa: 9.2,
            adjustment: 1.2,
            status: 'normal',
            possibleUnitMismatch: false
        },
        tolerance: 0.01,
        reference: 'Payne et al. (BMJ 1973) — Corrected Ca = Total Ca + 0.8 × (4.0 − Albumin g/dL); adult normal 8.5–10.5 mg/dL.'
    },
    {
        id: 'calcium_corrected_gl_exact_parity',
        name: 'Corrected calcium SI unit parity — albumin 25 g/L equals 2.5 g/dL (9.2 mg/dL)',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: 8.0,
            albumin: 25,
            albuminUnit: 'g/L'
        },
        expected: {
            albuminGdL: 2.5,
            correctedCa: 9.2,
            adjustment: 1.2,
            status: 'normal',
            possibleUnitMismatch: false
        },
        tolerance: 0.01,
        parityWith: {
            inputs: {
                totalCa: 8.0,
                albumin: 2.5,
                albuminUnit: 'g/dL'
            },
            fields: ['albuminGdL', 'correctedCa', 'adjustment', 'status']
        },
        reference: 'Payne et al. (BMJ 1973) — SI albumin conversion (25 g/L ÷ 10 = 2.5 g/dL) must equal g/dL result identically.'
    },
    {
        id: 'calcium_albumin_unit_mismatch',
        name: 'Corrected calcium — albumin 40 entered as g/dL flags possibleUnitMismatch',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: 8.8,
            albumin: 40,
            albuminUnit: 'g/dL'
        },
        expected: {
            albuminGdL: 40,
            correctedCa: -20,
            adjustment: -28.8,
            possibleUnitMismatch: true,
            status: 'danger'
        },
        tolerance: 0.01,
        reference: 'Albumin unit-mismatch guard — albumin >=15 entered as g/dL flags possibleUnitMismatch: true (Payne 1973).'
    },
    {
        id: 'calcium_invalid_zero',
        name: 'Corrected calcium — zero totalCa returns null',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: 0,
            albumin: 3.5,
            albuminUnit: 'g/dL'
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateCorrectedCalciumMetrics rejects totalCa <= 0.'
    },
    {
        id: 'calcium_invalid_negative',
        name: 'Corrected calcium — negative albumin returns null',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: 8.5,
            albumin: -2.5,
            albuminUnit: 'g/dL'
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateCorrectedCalciumMetrics rejects negative albumin.'
    },
    {
        id: 'calcium_invalid_nan',
        name: 'Corrected calcium — NaN inputs return null',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: NaN,
            albumin: NaN,
            albuminUnit: 'g/dL'
        },
        expected: null,
        tolerance: 0,
        reference: 'Input validation guard — calculateCorrectedCalciumMetrics rejects NaN inputs.'
    },
    {
        id: 'calcium_total_over_20_unit_guard',
        name: 'Corrected calcium — total Ca > 20 mg/dL warns of likely unit error',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: 25,
            albumin: 4.0,
            albuminUnit: 'g/dL'
        },
        expected: {
            albuminGdL: 4.0,
            correctedCa: 25,
            adjustment: 0,
            status: 'danger',
            totalCaUnitWarning: true,
            possibleUnitMismatch: false
        },
        tolerance: 0.01,
        assertions: {
            minWarnings: 1,
            warningContainsEn: 'exceeds 20 mg/dL',
            warningContainsAr: 'تتجاوز 20 mg/dL'
        },
        reference: 'Step 2 unit guard — total Ca > 20 mg/dL warns of likely mmol/L or unit error without silent conversion.'
    },
    {
        id: 'calcium_dual_unit_mismatch_guards',
        name: 'Corrected calcium — total Ca > 20 AND albumin 40 g/dL trigger both warnings',
        calculator: 'correctedCalcium',
        inputs: {
            totalCa: 24,
            albumin: 40,
            albuminUnit: 'g/dL'
        },
        expected: {
            albuminGdL: 40,
            correctedCa: -4.8,
            adjustment: -28.8,
            status: 'danger',
            totalCaUnitWarning: true,
            possibleUnitMismatch: true
        },
        tolerance: 0.01,
        assertions: {
            minWarnings: 2,
            warningContainsEn: 'mmol/L',
            warningContainsAr: 'g/L'
        },
        reference: 'Step 2 unit guards — total Ca > 20 mg/dL and albumin >= 15 g/dL both surface cleanly.'
    },

    // -------------------------------------------------------------------------
    // 4. WHO Child Weight-for-Age Estimator (0–10 years, Simplified Field Tables)
    // -------------------------------------------------------------------------
    {
        id: 'who_wfa_newborn_male',
        name: 'WHO Weight-for-Age — Newborn (0y 0m) Boy (Male)',
        calculator: 'childWeightForAge',
        inputs: { years: 0, months: 0, sex: 'male' },
        expected: { p15Kg: 2.9, medianKg: 3.3, p85Kg: 3.9, totalMonths: 0, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Child Growth Standards (2006) — Weight-for-age BOYS, 0:0 (0 months): P15 2.9, P50 3.3, P85 3.9 kg.'
    },
    {
        id: 'who_wfa_newborn_female',
        name: 'WHO Weight-for-Age — Newborn (0y 0m) Girl (Female)',
        calculator: 'childWeightForAge',
        inputs: { years: 0, months: 0, sex: 'female' },
        expected: { p15Kg: 2.8, medianKg: 3.2, p85Kg: 3.7, totalMonths: 0, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Child Growth Standards (2006) — Weight-for-age GIRLS, 0:0 (0 months): P15 2.8, P50 3.2, P85 3.7 kg.'
    },
    {
        id: 'who_wfa_1y_male',
        name: 'WHO Weight-for-Age — 1 year (1y 0m) Boy (Male)',
        calculator: 'childWeightForAge',
        inputs: { years: 1, months: 0, sex: 'male' },
        expected: { p15Kg: 8.6, medianKg: 9.6, p85Kg: 10.8, totalMonths: 12, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Child Growth Standards (2006) — Weight-for-age BOYS, 1:0 (12 months): P15 8.6, P50 9.6, P85 10.8 kg.'
    },
    {
        id: 'who_wfa_1y_female',
        name: 'WHO Weight-for-Age — 1 year (1y 0m) Girl (Female)',
        calculator: 'childWeightForAge',
        inputs: { years: 1, months: 0, sex: 'female' },
        expected: { p15Kg: 7.9, medianKg: 8.9, p85Kg: 10.2, totalMonths: 12, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Child Growth Standards (2006) — Weight-for-age GIRLS, 1:0 (12 months): P15 7.9, P50 8.9, P85 10.2 kg.'
    },
    {
        id: 'who_wfa_5y_male',
        name: 'WHO Weight-for-Age — 5 years (5y 0m) Boy (Male)',
        calculator: 'childWeightForAge',
        inputs: { years: 5, months: 0, sex: 'male' },
        expected: { p15Kg: 16.0, medianKg: 18.3, p85Kg: 21.1, totalMonths: 60, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Child Growth Standards (2006) — Weight-for-age BOYS, 5:0 (60 months): P15 16.0, P50 18.3, P85 21.1 kg.'
    },
    {
        id: 'who_wfa_5y_female',
        name: 'WHO Weight-for-Age — 5 years (5y 0m) Girl (Female)',
        calculator: 'childWeightForAge',
        inputs: { years: 5, months: 0, sex: 'female' },
        expected: { p15Kg: 15.7, medianKg: 18.2, p85Kg: 21.3, totalMonths: 60, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Child Growth Standards (2006) — Weight-for-age GIRLS, 5:0 (60 months): P15 15.7, P50 18.2, P85 21.3 kg.'
    },
    {
        id: 'who_wfa_10y_male',
        name: 'WHO Weight-for-Age — 10 years (10y 0m) Boy (Male)',
        calculator: 'childWeightForAge',
        inputs: { years: 10, months: 0, sex: 'male' },
        expected: { p15Kg: 26.6, medianKg: 31.2, p85Kg: 37.3, totalMonths: 120, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Growth Reference (2007) — Weight-for-age BOYS, 10:0 (120 months): P15 26.6, P50 31.2, P85 37.3 kg.'
    },
    {
        id: 'who_wfa_10y_female',
        name: 'WHO Weight-for-Age — 10 years (10y 0m) Girl (Female)',
        calculator: 'childWeightForAge',
        inputs: { years: 10, months: 0, sex: 'female' },
        expected: { p15Kg: 26.9, medianKg: 31.9, p85Kg: 38.5, totalMonths: 120, outOfRange: false },
        tolerance: 0.05,
        reference: 'WHO Growth Reference (2007) — Weight-for-age GIRLS, 10:0 (120 months): P15 26.9, P50 31.9, P85 38.5 kg.'
    }
];

function runClinicalGoldenCases(options) {
    const silent = Boolean(options && options.silent);
    const calculators = {
        liquidDose: typeof calculateLiquidDoseMetrics === 'function' ? calculateLiquidDoseMetrics : null,
        renal: typeof calculateRenalFunction === 'function' ? calculateRenalFunction : null,
        correctedCalcium: typeof calculateCorrectedCalciumMetrics === 'function' ? calculateCorrectedCalciumMetrics : null,
        childWeightForAge: typeof calculateChildWeightForAge === 'function' ? calculateChildWeightForAge : null
    };
    const presetsDefined = typeof LIQUID_DOSE_PRESETS === 'object' && LIQUID_DOSE_PRESETS !== null;

    const results = CLINICAL_GOLDEN_CASES.map((tc) => {
        try {
            const fn = calculators[tc.calculator];
            if (!fn) {
                return {
                    id: tc.id,
                    name: tc.name,
                    calculator: tc.calculator,
                    pass: false,
                    detail: `Missing calculator function for '${tc.calculator}'`,
                    reference: tc.reference
                };
            }
            if (tc.calculator === 'liquidDose' && !presetsDefined) {
                return {
                    id: tc.id,
                    name: tc.name,
                    calculator: tc.calculator,
                    pass: false,
                    detail: 'LIQUID_DOSE_PRESETS is not defined',
                    reference: tc.reference
                };
            }

            const actual = fn(tc.inputs);
            const issues = [];

            if (tc.expected === null) {
                if (actual !== null) {
                    issues.push(`expected null, got ${JSON.stringify(actual)}`);
                }
            } else if (!actual || typeof actual !== 'object') {
                issues.push(`expected object, got ${String(actual)}`);
            } else {
                const tol = typeof tc.tolerance === 'number' ? tc.tolerance : 0;
                Object.entries(tc.expected).forEach(([key, expVal]) => {
                    const actVal = actual[key];
                    if (typeof expVal === 'number') {
                        if (typeof actVal !== 'number' || !Number.isFinite(actVal)) {
                            issues.push(`${key}: expected ${expVal}, got ${String(actVal)}`);
                        } else if (Math.abs(actVal - expVal) > tol) {
                            issues.push(`${key}: expected ${expVal} (±${tol}), got ${actVal}`);
                        }
                    } else if (actVal !== expVal) {
                        issues.push(`${key}: expected ${JSON.stringify(expVal)}, got ${JSON.stringify(actVal)}`);
                    }
                });

                if (tc.assertions) {
                    const warnEn = Array.isArray(actual.warningsEn) ? actual.warningsEn : [];
                    const warnAr = Array.isArray(actual.warningsAr) ? actual.warningsAr : [];

                    if (typeof tc.assertions.maxWarnings === 'number') {
                        if (warnEn.length > tc.assertions.maxWarnings || warnAr.length > tc.assertions.maxWarnings) {
                            issues.push(`expected <=${tc.assertions.maxWarnings} warning(s), got en=${warnEn.length}, ar=${warnAr.length}`);
                        }
                    }
                    if (typeof tc.assertions.minWarnings === 'number') {
                        if (warnEn.length < tc.assertions.minWarnings || warnAr.length < tc.assertions.minWarnings) {
                            issues.push(`expected >=${tc.assertions.minWarnings} warning(s), got en=${warnEn.length}, ar=${warnAr.length}`);
                        }
                    }
                    if (typeof tc.assertions.warningContainsEn === 'string') {
                        if (!warnEn.some((w) => String(w).includes(tc.assertions.warningContainsEn))) {
                            issues.push(`warningsEn missing "${tc.assertions.warningContainsEn}" (got ${JSON.stringify(warnEn)})`);
                        }
                    }
                    if (typeof tc.assertions.warningContainsAr === 'string') {
                        if (!warnAr.some((w) => String(w).includes(tc.assertions.warningContainsAr))) {
                            issues.push(`warningsAr missing "${tc.assertions.warningContainsAr}" (got ${JSON.stringify(warnAr)})`);
                        }
                    }
                }

                if (tc.parityWith && tc.parityWith.inputs && Array.isArray(tc.parityWith.fields)) {
                    const ref = fn(tc.parityWith.inputs);
                    if (!ref || typeof ref !== 'object') {
                        issues.push(`parity reference call returned ${String(ref)}`);
                    } else {
                        tc.parityWith.fields.forEach((field) => {
                            if (actual[field] !== ref[field]) {
                                issues.push(`parity ${field}: got ${JSON.stringify(actual[field])}, ref ${JSON.stringify(ref[field])}`);
                            }
                        });
                    }
                }
            }

            return {
                id: tc.id,
                name: tc.name,
                calculator: tc.calculator,
                pass: issues.length === 0,
                detail: issues.length === 0 ? 'Matched expected values' : issues.join('; '),
                reference: tc.reference
            };
        } catch (err) {
            return {
                id: tc.id,
                name: tc.name,
                calculator: tc.calculator,
                pass: false,
                detail: `Exception: ${err && err.message ? err.message : String(err)}`,
                reference: tc.reference
            };
        }
    });

    const passed = results.filter((r) => r.pass).length;
    const failed = results.length - passed;
    const report = {
        ok: failed === 0,
        passed,
        failed,
        total: results.length,
        timestamp: new Date().toISOString(),
        summary: `${passed}/${results.length} golden cases passed${failed ? ` (${failed} failed)` : ''}`,
        cases: results
    };

    if (!silent && typeof console !== 'undefined') {
        const icon = report.ok ? '✅' : '❌';
        if (typeof console.groupCollapsed === 'function') {
            console.groupCollapsed(`${icon} Clinical Golden Cases: ${report.summary}`);
            if (typeof console.table === 'function') {
                console.table(results.map((r) => ({
                    status: r.pass ? 'PASS' : 'FAIL',
                    calculator: r.calculator,
                    id: r.id,
                    detail: r.detail
                })));
            } else {
                console.log(report);
            }
            console.groupEnd();
        } else {
            console.log(`${icon} Clinical Golden Cases: ${report.summary}`, report);
        }
    }

    return report;
}

if (typeof window !== 'undefined') {
    window.CLINICAL_GOLDEN_CASES = CLINICAL_GOLDEN_CASES;
    window.runClinicalGoldenCases = runClinicalGoldenCases;
}
