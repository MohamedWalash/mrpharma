// ===== CLINICAL GOLDEN CASES SUITE (Loaded Only When ?debug=1) =====
// Side-effect-free reference test cases for the three pure calculator functions:
//   - calculateLiquidDoseMetrics(params)   (+ LIQUID_DOSE_PRESETS)
//   - calculateRenalFunction(params)       (CKD-EPI 2021, Cockcroft-Gault 1976, Devine IBW / AdjBW)
//   - calculateCorrectedCalciumMetrics(params) (Payne et al., BMJ 1973)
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
    }
];

function runClinicalGoldenCases(options) {
    const silent = Boolean(options && options.silent);
    const calculators = {
        liquidDose: typeof calculateLiquidDoseMetrics === 'function' ? calculateLiquidDoseMetrics : null,
        renal: typeof calculateRenalFunction === 'function' ? calculateRenalFunction : null,
        correctedCalcium: typeof calculateCorrectedCalciumMetrics === 'function' ? calculateCorrectedCalciumMetrics : null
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
