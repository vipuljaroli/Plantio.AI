import {
  NutrientDeficiencyTip,
  ParcelSoilNutrientProfile,
  SoilNutrientKey,
} from '../types';

export interface NutrientAxisMeta {
  key: SoilNutrientKey;
  axisLabel: string;
  shortCode: string;
  unit: string;
  idealTargetScore: number;
  idealRangeLabel: string;
}

export const SOIL_NUTRIENT_AXES: NutrientAxisMeta[] = [
  {
    key: 'nitrogen',
    axisLabel: 'Nitrogen (N)',
    shortCode: 'N',
    unit: 'kg/ha',
    idealTargetScore: 86,
    idealRangeLabel: '240–300 kg/ha',
  },
  {
    key: 'phosphorus',
    axisLabel: 'Phosphorus (P)',
    shortCode: 'P',
    unit: 'kg/ha',
    idealTargetScore: 85,
    idealRangeLabel: '22–34 kg/ha',
  },
  {
    key: 'potassium',
    axisLabel: 'Potassium (K)',
    shortCode: 'K',
    unit: 'kg/ha',
    idealTargetScore: 88,
    idealRangeLabel: '220–290 kg/ha',
  },
  {
    key: 'ph',
    axisLabel: 'Soil pH Balance',
    shortCode: 'pH',
    unit: 'pH',
    idealTargetScore: 90,
    idealRangeLabel: '6.8–7.6 pH',
  },
  {
    key: 'organicCarbon',
    axisLabel: 'Organic Carbon',
    shortCode: 'OC',
    unit: '%',
    idealTargetScore: 84,
    idealRangeLabel: '0.50–0.75%',
  },
];

// Normalize raw measurements into 0-100 sufficiency index
function computeSufficiencyScores(
  n: number,
  p: number,
  k: number,
  ph: number,
  oc: number
): Record<SoilNutrientKey, number> {
  const nScore = Math.min(100, Math.max(15, Math.round((n / 285) * 90)));
  const pScore = Math.min(100, Math.max(15, Math.round((p / 28) * 88)));
  const kScore = Math.min(100, Math.max(20, Math.round((k / 260) * 90)));
  // Ideal pH centered around 7.2 (arid Rajasthan soils trend alkaline 7.4 - 8.7)
  const phDeviation = Math.abs(ph - 7.2);
  const phScore = Math.min(100, Math.max(22, Math.round(96 - phDeviation * 38)));
  const ocScore = Math.min(100, Math.max(15, Math.round((oc / 0.62) * 88)));

  return {
    nitrogen: nScore,
    phosphorus: pScore,
    potassium: kScore,
    ph: phScore,
    organicCarbon: ocScore,
  };
}

export const PARCEL_SOIL_NUTRIENTS: ParcelSoilNutrientProfile[] = [
  {
    parcelId: 'RAJ-JSL-KH-09823',
    shortLabel: 'Kuldhara · Chickpea',
    farmerName: 'Ramkishan Jat',
    village: 'Kuldhara',
    crop: 'Chickpea (Desi Gram)',
    cropKey: 'chickpea',
    soilTexture: 'Deep Khadin Silt-Clay',
    sampleDate: '12 Dec 2026',
    labSampleId: 'SHC-JSL-8841',
    color: '#059669',
    nitrogenKgHa: 248,
    phosphorusKgHa: 27.4,
    potassiumKgHa: 268,
    soilPh: 7.4,
    organicCarbonPct: 0.56,
    scores: computeSufficiencyScores(248, 27.4, 268, 7.4, 0.56),
    overallFertilityStatus: 'Optimal',
  },
  {
    parcelId: 'RAJ-JSL-SM-04112',
    shortLabel: 'Bhuana · Mustard',
    farmerName: 'Ganga Devi',
    village: 'Bhuana',
    crop: 'Mustard (Varuna)',
    cropKey: 'mustard',
    soilTexture: 'Sandy Loam with Gravel',
    sampleDate: '10 Dec 2026',
    labSampleId: 'SHC-JSL-8819',
    color: '#D97706',
    nitrogenKgHa: 168,
    phosphorusKgHa: 16.5,
    potassiumKgHa: 214,
    soilPh: 8.1,
    organicCarbonPct: 0.34,
    scores: computeSufficiencyScores(168, 16.5, 214, 8.1, 0.34),
    overallFertilityStatus: 'Moderate Imbalance',
  },
  {
    parcelId: 'RAJ-JSL-PK-11048',
    shortLabel: 'Sankhra · Cumin',
    farmerName: 'Mohan Ram Bishnoi',
    village: 'Sankhra',
    crop: 'Agri-Voltaic Cumin',
    cropKey: 'cumin',
    soilTexture: 'PV-Shaded Silt Loam',
    sampleDate: '11 Dec 2026',
    labSampleId: 'SHC-PKR-4102',
    color: '#2563EB',
    nitrogenKgHa: 226,
    phosphorusKgHa: 23.8,
    potassiumKgHa: 245,
    soilPh: 7.6,
    organicCarbonPct: 0.49,
    scores: computeSufficiencyScores(226, 23.8, 245, 7.6, 0.49),
    overallFertilityStatus: 'Optimal',
  },
  {
    parcelId: 'RAJ-JSL-LT-07821',
    shortLabel: 'Lathi · Barley',
    farmerName: 'Suraj Mal Gurjar',
    village: 'Lathi',
    crop: 'Barley (RD-2552)',
    cropKey: 'barley',
    soilTexture: 'Aeolian Dry Sandy Loam',
    sampleDate: '09 Dec 2026',
    labSampleId: 'SHC-LTH-2093',
    color: '#E11D48',
    nitrogenKgHa: 132,
    phosphorusKgHa: 12.2,
    potassiumKgHa: 175,
    soilPh: 8.5,
    organicCarbonPct: 0.23,
    scores: computeSufficiencyScores(132, 12.2, 175, 8.5, 0.23),
    overallFertilityStatus: 'Nutrient Deficit',
  },
  {
    parcelId: 'RAJ-JSL-DN-02941',
    shortLabel: 'Danwar · Guar',
    farmerName: 'Kailash Chand',
    village: 'Danwar',
    crop: 'Cluster Bean (Guar)',
    cropKey: 'clusterBean',
    soilTexture: 'Alluvial Basin Loam',
    sampleDate: '14 Dec 2026',
    labSampleId: 'SHC-DNW-5510',
    color: '#7C3AED',
    nitrogenKgHa: 212,
    phosphorusKgHa: 21.0,
    potassiumKgHa: 252,
    soilPh: 7.7,
    organicCarbonPct: 0.44,
    scores: computeSufficiencyScores(212, 21.0, 252, 7.7, 0.44),
    overallFertilityStatus: 'Moderate Imbalance',
  },
];

export function evaluateNutrientDeficiencies(
  parcel: ParcelSoilNutrientProfile
): NutrientDeficiencyTip[] {
  const tips: NutrientDeficiencyTip[] = [];
  const isLegume = parcel.cropKey === 'chickpea' || parcel.cropKey === 'clusterBean';

  // 1. Nitrogen (N)
  const nScore = parcel.scores.nitrogen;
  if (nScore < 60) {
    tips.push({
      nutrientKey: 'nitrogen',
      nutrientLabel: 'Nitrogen (N)',
      severity: 'Critical',
      observedDisplay: `${parcel.nitrogenKgHa} kg/ha`,
      targetDisplay: '240–300 kg/ha',
      sufficiencyScore: nScore,
      amendmentTitle: isLegume
        ? 'Rhizobium Bio-Booster + 2% Urea Foliar'
        : 'Split Neem-Coated Urea Top-Dressing',
      dosageGuidance: isLegume
        ? 'Apply 2% foliar Urea spray (20 g/L) with Rhizobium inoculation.'
        : 'Apply 45 kg/ha Neem-Coated Urea in two split doses after light irrigation.',
      timingNote: 'Immediate vegetative intervention',
    });
  } else if (nScore < 75) {
    tips.push({
      nutrientKey: 'nitrogen',
      nutrientLabel: 'Nitrogen (N)',
      severity: 'Low',
      observedDisplay: `${parcel.nitrogenKgHa} kg/ha`,
      targetDisplay: '240–300 kg/ha',
      sufficiencyScore: nScore,
      amendmentTitle: isLegume ? 'DAP Starter + Rhizobium' : '25 kg/ha Urea Supplement',
      dosageGuidance: isLegume
        ? 'Support root nodulation with 15 kg/ha starter Nitrogen.'
        : 'Top-dress 25 kg/ha Urea prior to pre-flowering watering.',
      timingNote: 'Within next 7 days',
    });
  } else {
    tips.push({
      nutrientKey: 'nitrogen',
      nutrientLabel: 'Nitrogen (N)',
      severity: 'Balanced',
      observedDisplay: `${parcel.nitrogenKgHa} kg/ha`,
      targetDisplay: '240–300 kg/ha',
      sufficiencyScore: nScore,
      amendmentTitle: 'Maintain Symbiotic / Basal Balance',
      dosageGuidance: 'No supplemental Nitrogen required; avoid lush vegetative lodging.',
      timingNote: 'Routine monitoring',
    });
  }

  // 2. Phosphorus (P)
  const pScore = parcel.scores.phosphorus;
  if (pScore < 60) {
    tips.push({
      nutrientKey: 'phosphorus',
      nutrientLabel: 'Phosphorus (P)',
      severity: 'Critical',
      observedDisplay: `${parcel.phosphorusKgHa} kg/ha`,
      targetDisplay: '22–34 kg/ha',
      sufficiencyScore: pScore,
      amendmentTitle: 'DAP + PSB Solubilizer',
      dosageGuidance:
        'Side-dress 40 kg/ha DAP paired with Phosphate Solubilizing Bacteria (PSB) to unlock fixed soil P.',
      timingNote: 'Priority root-zone application',
    });
  } else if (pScore < 75) {
    tips.push({
      nutrientKey: 'phosphorus',
      nutrientLabel: 'Phosphorus (P)',
      severity: 'Low',
      observedDisplay: `${parcel.phosphorusKgHa} kg/ha`,
      targetDisplay: '22–34 kg/ha',
      sufficiencyScore: pScore,
      amendmentTitle: 'Water-Soluble 19:19:19 NPK',
      dosageGuidance: 'Fertigate 5 kg/ha water-soluble NPK or 1% DAP foliar mist before flowering.',
      timingNote: 'Pre-flowering window',
    });
  } else {
    tips.push({
      nutrientKey: 'phosphorus',
      nutrientLabel: 'Phosphorus (P)',
      severity: 'Balanced',
      observedDisplay: `${parcel.phosphorusKgHa} kg/ha`,
      targetDisplay: '22–34 kg/ha',
      sufficiencyScore: pScore,
      amendmentTitle: 'Phosphorus Adequate for Root & Pod Set',
      dosageGuidance: 'Maintain native PSB microbial activity with residual moisture.',
      timingNote: 'Routine monitoring',
    });
  }

  // 3. Potassium (K)
  const kScore = parcel.scores.potassium;
  if (kScore < 65) {
    tips.push({
      nutrientKey: 'potassium',
      nutrientLabel: 'Potassium (K)',
      severity: 'Low',
      observedDisplay: `${parcel.potassiumKgHa} kg/ha`,
      targetDisplay: '220–290 kg/ha',
      sufficiencyScore: kScore,
      amendmentTitle: 'Muriate of Potash (MOP) / KNO3',
      dosageGuidance:
        'Apply 25 kg/ha MOP or 1% KNO3 foliar spray to strengthen stomatal drought resilience.',
      timingNote: 'Crucial for dry wind defense',
    });
  } else {
    tips.push({
      nutrientKey: 'potassium',
      nutrientLabel: 'Potassium (K)',
      severity: 'Balanced',
      observedDisplay: `${parcel.potassiumKgHa} kg/ha`,
      targetDisplay: '220–290 kg/ha',
      sufficiencyScore: kScore,
      amendmentTitle: 'Optimal Stomatal & Drought Regulation',
      dosageGuidance: 'Native illite-rich desert silt supplies sufficient exchangeable K.',
      timingNote: 'Routine monitoring',
    });
  }

  // 4. Soil pH Balance
  const phScore = parcel.scores.ph;
  if (phScore < 60) {
    tips.push({
      nutrientKey: 'ph',
      nutrientLabel: 'Soil pH Balance',
      severity: 'Critical',
      observedDisplay: `${parcel.soilPh.toFixed(1)} pH`,
      targetDisplay: '6.8–7.6 pH',
      sufficiencyScore: phScore,
      amendmentTitle: 'Agricultural Gypsum + Elemental Sulfur',
      dosageGuidance:
        'High alkalinity locks Zinc and Phosphorus. Incorporate 250 kg/ha Gypsum + 20 kg/ha Sulfur.',
      timingNote: 'Pre-irrigation reclamation',
    });
  } else if (phScore < 76) {
    tips.push({
      nutrientKey: 'ph',
      nutrientLabel: 'Soil pH Balance',
      severity: 'Low',
      observedDisplay: `${parcel.soilPh.toFixed(1)} pH`,
      targetDisplay: '6.8–7.6 pH',
      sufficiencyScore: phScore,
      amendmentTitle: 'Elemental Sulfur Conditioning',
      dosageGuidance:
        'Mild alkalinity detected. Apply 15 kg/ha Bentonite Sulfur (especially beneficial for Mustard oil synthesis).',
      timingNote: 'Next irrigation cycle',
    });
  } else {
    tips.push({
      nutrientKey: 'ph',
      nutrientLabel: 'Soil pH Balance',
      severity: 'Balanced',
      observedDisplay: `${parcel.soilPh.toFixed(1)} pH`,
      targetDisplay: '6.8–7.6 pH',
      sufficiencyScore: phScore,
      amendmentTitle: 'Neutral-Mild Alkaline Sweet Spot',
      dosageGuidance: 'Micronutrient availability (Fe, Zn, B) remains uninhibited.',
      timingNote: 'Routine monitoring',
    });
  }

  // 5. Organic Carbon (OC)
  const ocScore = parcel.scores.organicCarbon;
  if (ocScore < 55) {
    tips.push({
      nutrientKey: 'organicCarbon',
      nutrientLabel: 'Organic Carbon',
      severity: 'Critical',
      observedDisplay: `${parcel.organicCarbonPct.toFixed(2)}%`,
      targetDisplay: '0.50–0.75%',
      sufficiencyScore: ocScore,
      amendmentTitle: 'Enriched Vermicompost + Crop Residue Mulch',
      dosageGuidance:
        'Sandy desert soil severely depleted. Apply 2.5 t/ha Vermicompost + surface straw mulching to rebuild humus.',
      timingNote: 'Urgent moisture-retention boost',
    });
  } else if (ocScore < 75) {
    tips.push({
      nutrientKey: 'organicCarbon',
      nutrientLabel: 'Organic Carbon',
      severity: 'Low',
      observedDisplay: `${parcel.organicCarbonPct.toFixed(2)}%`,
      targetDisplay: '0.50–0.75%',
      sufficiencyScore: ocScore,
      amendmentTitle: 'FYM / Compost & Green Manure',
      dosageGuidance:
        'Incorporate 1.5 t/ha well-decomposed Farmyard Manure (FYM) or Trichoderma compost.',
      timingNote: 'Post-harvest / basal prep',
    });
  } else {
    tips.push({
      nutrientKey: 'organicCarbon',
      nutrientLabel: 'Organic Carbon',
      severity: 'Balanced',
      observedDisplay: `${parcel.organicCarbonPct.toFixed(2)}%`,
      targetDisplay: '0.50–0.75%',
      sufficiencyScore: ocScore,
      amendmentTitle: 'Healthy Khadin Silt Humus Reserve',
      dosageGuidance: 'Retain post-harvest stubble to preserve microbial biomass carbon.',
      timingNote: 'Routine monitoring',
    });
  }

  return tips;
}
