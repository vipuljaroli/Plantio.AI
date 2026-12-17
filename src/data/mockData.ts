import { CropData, LandParcel, VoiceQuery, InsuranceClaim, HistoricalSoilMoisturePoint, DanceCampaign, FitnessProgram, AgriCommodityStock, HistoricalCropYield, PredictedHarvestYieldMoisturePoint } from '../types';

export const HISTORICAL_CROP_YIELDS_5YEARS: HistoricalCropYield[] = [
  {
    year: '2022',
    chickpea: 1480,
    mustard: 1320,
    barley: 1210,
    cumin: 720,
    clusterBean: 1410,
    annualRainfallMm: 168,
    khadinFillPct: 45,
    notes: 'Severe drought year; baseline rainfed benchmarks before Khadin catchment restoration.',
  },
  {
    year: '2023',
    chickpea: 1650,
    mustard: 1440,
    barley: 1300,
    cumin: 810,
    clusterBean: 1580,
    annualRainfallMm: 215,
    khadinFillPct: 62,
    notes: 'Partial monsoon recovery; micro-bunding and soil moisture retention pilots deployed.',
  },
  {
    year: '2024',
    chickpea: 1820,
    mustard: 1590,
    barley: 1420,
    cumin: 890,
    clusterBean: 1750,
    annualRainfallMm: 242,
    khadinFillPct: 78,
    notes: 'Introduction of SAR satellite radar moisture advisories and automated canal gates.',
  },
  {
    year: '2025',
    chickpea: 1960,
    mustard: 1680,
    barley: 1510,
    cumin: 960,
    clusterBean: 1910,
    annualRainfallMm: 195,
    khadinFillPct: 72,
    notes: 'Sub-normal rainfall shielded by agrivoltaic dual-shading & precision irrigation.',
  },
  {
    year: '2026 (Est.)',
    chickpea: 2047,
    mustard: 1720,
    barley: 1550,
    cumin: 1000,
    clusterBean: 2008,
    annualRainfallMm: 230,
    khadinFillPct: 84,
    notes: 'All-time peak yield under UFSI v2.1 protocol integration & NISAR SAR telemetry.',
  },
];

export const HISTORICAL_SOIL_MOISTURE_30D: HistoricalSoilMoisturePoint[] = [
  { date: 'Sep 01', label: 'Day 1', surface10cm: 0.22, rootZone30cm: 0.25, subsoil50cm: 0.27, radarEstimated: 0.23, rainfallMm: 14.5, status: 'optimal' },
  { date: 'Sep 02', label: 'Day 2', surface10cm: 0.24, rootZone30cm: 0.26, subsoil50cm: 0.28, radarEstimated: 0.25, rainfallMm: 8.2, status: 'optimal' },
  { date: 'Sep 03', label: 'Day 3', surface10cm: 0.23, rootZone30cm: 0.25, subsoil50cm: 0.28, radarEstimated: 0.24, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 04', label: 'Day 4', surface10cm: 0.21, rootZone30cm: 0.24, subsoil50cm: 0.27, radarEstimated: 0.22, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 05', label: 'Day 5', surface10cm: 0.20, rootZone30cm: 0.23, subsoil50cm: 0.27, radarEstimated: 0.21, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 06', label: 'Day 6', surface10cm: 0.19, rootZone30cm: 0.22, subsoil50cm: 0.26, radarEstimated: 0.20, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 07', label: 'Day 7', surface10cm: 0.18, rootZone30cm: 0.21, subsoil50cm: 0.26, radarEstimated: 0.19, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 08', label: 'Day 8', surface10cm: 0.17, rootZone30cm: 0.21, subsoil50cm: 0.25, radarEstimated: 0.18, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 09', label: 'Day 9', surface10cm: 0.16, rootZone30cm: 0.20, subsoil50cm: 0.25, radarEstimated: 0.17, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 10', label: 'Day 10', surface10cm: 0.15, rootZone30cm: 0.19, subsoil50cm: 0.24, radarEstimated: 0.16, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 11', label: 'Day 11', surface10cm: 0.14, rootZone30cm: 0.18, subsoil50cm: 0.24, radarEstimated: 0.15, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 12', label: 'Day 12', surface10cm: 0.13, rootZone30cm: 0.17, subsoil50cm: 0.23, radarEstimated: 0.14, rainfallMm: 0, status: 'stress' },
  { date: 'Sep 13', label: 'Day 13', surface10cm: 0.12, rootZone30cm: 0.16, subsoil50cm: 0.23, radarEstimated: 0.13, rainfallMm: 0, status: 'stress' },
  { date: 'Sep 14', label: 'Day 14', surface10cm: 0.11, rootZone30cm: 0.15, subsoil50cm: 0.22, radarEstimated: 0.12, rainfallMm: 0, status: 'stress' },
  { date: 'Sep 15', label: 'Day 15', surface10cm: 0.11, rootZone30cm: 0.14, subsoil50cm: 0.22, radarEstimated: 0.12, rainfallMm: 0, status: 'stress' },
  { date: 'Sep 16', label: 'Day 16', surface10cm: 0.26, rootZone30cm: 0.27, subsoil50cm: 0.28, radarEstimated: 0.27, rainfallMm: 28.4, status: 'surplus' }, // Supplemental Irrigation & Runoff event
  { date: 'Sep 17', label: 'Day 17', surface10cm: 0.25, rootZone30cm: 0.26, subsoil50cm: 0.28, radarEstimated: 0.26, rainfallMm: 4.1, status: 'optimal' },
  { date: 'Sep 18', label: 'Day 18', surface10cm: 0.24, rootZone30cm: 0.25, subsoil50cm: 0.27, radarEstimated: 0.24, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 19', label: 'Day 19', surface10cm: 0.23, rootZone30cm: 0.24, subsoil50cm: 0.27, radarEstimated: 0.23, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 20', label: 'Day 20', surface10cm: 0.22, rootZone30cm: 0.23, subsoil50cm: 0.26, radarEstimated: 0.22, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 21', label: 'Day 21', surface10cm: 0.21, rootZone30cm: 0.22, subsoil50cm: 0.26, radarEstimated: 0.21, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 22', label: 'Day 22', surface10cm: 0.20, rootZone30cm: 0.21, subsoil50cm: 0.25, radarEstimated: 0.20, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 23', label: 'Day 23', surface10cm: 0.19, rootZone30cm: 0.20, subsoil50cm: 0.25, radarEstimated: 0.19, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 24', label: 'Day 24', surface10cm: 0.19, rootZone30cm: 0.20, subsoil50cm: 0.24, radarEstimated: 0.19, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 25', label: 'Day 25', surface10cm: 0.18, rootZone30cm: 0.19, subsoil50cm: 0.24, radarEstimated: 0.18, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 26', label: 'Day 26', surface10cm: 0.19, rootZone30cm: 0.20, subsoil50cm: 0.24, radarEstimated: 0.19, rainfallMm: 2.0, status: 'optimal' },
  { date: 'Sep 27', label: 'Day 27', surface10cm: 0.19, rootZone30cm: 0.20, subsoil50cm: 0.23, radarEstimated: 0.19, rainfallMm: 0, status: 'optimal' },
  { date: 'Sep 28', label: 'Day 28', surface10cm: 0.198, rootZone30cm: 0.205, subsoil50cm: 0.235, radarEstimated: 0.198, rainfallMm: 0, status: 'optimal' },
];

export const DANCE_CAMPAIGNS: DanceCampaign[] = [
  {
    id: 'DANCE-01',
    title: 'Ghoomar Harvest Jubilee Dance Workshop',
    style: 'Traditional Ghoomar & Rajasthani Folk',
    region: 'Jaisalmer & Jodhpur Rural Mandals',
    participants: 12450,
    targetAudience: 'Women Farmers & Rural Self-Help Groups',
    fitnessFocus: 'Core Balance, Pelvic Floor & Postural Alignment',
    caloriesBurnPerHour: 340,
    schedule: 'Every Morning 06:30 AM & Evening Sunset',
    status: 'Active',
    description: 'Centuries-old agrarian spinning dance celebrating wheat and mustard sowing, promoting rotational core strength and joint mobility after intensive stooping farm work.',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    id: 'DANCE-02',
    title: 'Kalbelia Desert Rhythm & Stamina Sessions',
    style: 'Kalbelia Snake-Charm Rhythm Aerobics',
    region: 'Thar Desert Basin & Pokhran',
    participants: 8900,
    targetAudience: 'Youth & Young Agronomists',
    fitnessFocus: 'High-Intensity Cardio, Lumbar Flexibility & Reflex Agility',
    caloriesBurnPerHour: 480,
    schedule: 'Tue, Thu, Sat at Community Khadin Amphitheaters',
    status: 'Active',
    description: 'Fast-paced, sinuous desert folk choreography that elevates cardiovascular stamina and protects lower back health against repetitive bending.',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    id: 'DANCE-03',
    title: 'Dandiya Raas Agri-Celebration Campaign',
    style: 'Brisk Stick Rhythm & Dynamic Footwork',
    region: 'Barmer & Bikaner Belt',
    participants: 15300,
    targetAudience: 'All Farming Families & Cooperative Members',
    fitnessFocus: 'Upper Body Shoulder Conditioning & Bilateral Coordination',
    caloriesBurnPerHour: 410,
    schedule: 'Seasonal Harvest Festival Campaign (Navratri to Rabi Sowing)',
    status: 'Enrolling',
    description: 'High-energy rhythmic stick folk dance promoting shoulder endurance, hand-eye coordination, and celebratory community cohesion post-harvest.',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200'
  },
  {
    id: 'DANCE-04',
    title: 'Chari Fire & Balance Dance Training',
    style: 'Chari Brass Pot Equilibrium Movement',
    region: 'Kishangarh & Nagaur Agrarian Sector',
    participants: 6200,
    targetAudience: 'Rural Women & Youth Guilds',
    fitnessFocus: 'Cervical Spine Support, Neck Posture & Steady Core',
    caloriesBurnPerHour: 290,
    schedule: 'Mon & Fri Sunset Circles',
    status: 'Active',
    description: 'Graceful pot-balancing folk dance designed to relieve thoracic stress and improve spinal decompression after carrying water vessels and grain sacks.',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  {
    id: 'DANCE-05',
    title: 'Bhavai Acrobatic Agrarian Dance Camp',
    style: 'Multi-Tiered Earthen Pot Balance',
    region: 'Shekhawati & Marwar Hub',
    participants: 4100,
    targetAudience: 'Athletic Farm Workers & Youth Leagues',
    fitnessFocus: 'Extreme Proprioception, Ankle Stability & Full-Body Synergy',
    caloriesBurnPerHour: 520,
    schedule: 'Weekend Masterclasses with Folk Masters',
    status: 'Upcoming',
    description: 'Daring Rajasthani balance folk dance performed on edge of swords or brass plates, developing elite balance and preventing trip-and-fall injuries on rugged arid terrain.',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200'
  }
];

export const FITNESS_PROGRAMS: FitnessProgram[] = [
  {
    id: 'FIT-01',
    name: 'Agronomic Ergonomics & Spinal Health',
    category: 'Ergonomics',
    instructor: 'Dr. Meena Sharma (Rural Physio)',
    durationMin: 25,
    difficulty: 'Gentle',
    activeFarmers: 18200,
    benefits: ['Prevent sciatica during seed sowing', 'Hamstring release after furrowing', 'Lumbar extension drills']
  },
  {
    id: 'FIT-02',
    name: 'Extreme Heatwave Hydration & Cardio Stamina',
    category: 'Cardio Endurance',
    instructor: 'Coach Rajveer Singh',
    durationMin: 35,
    difficulty: 'Moderate',
    activeFarmers: 14600,
    benefits: ['Core temperature adaptation', 'Electrolyte timing with farm shifts', 'Zone 2 breathing techniques']
  },
  {
    id: 'FIT-03',
    name: 'Farmer Power Lifting & Heavy Sack Transport Form',
    category: 'Core & Strength',
    instructor: 'Surendra Pahalwan',
    durationMin: 30,
    difficulty: 'Intense',
    activeFarmers: 11900,
    benefits: ['Hip-hinge mechanics for 50kg grain bags', 'Grip strength resilience', 'Rotator cuff stabilization']
  },
  {
    id: 'FIT-04',
    name: 'Surya Namaskar & Field Yoga for Joint Health',
    category: 'Mobility',
    instructor: 'Acharya Devvrat',
    durationMin: 20,
    difficulty: 'Gentle',
    activeFarmers: 26400,
    benefits: ['Early morning stiffness relief', 'Full musculoskeletal decompression', 'Mental focus before field operations']
  }
];

export const AGRI_COMMODITY_STOCKS: AgriCommodityStock[] = [
  {
    symbol: 'CHANA-NCDEX',
    name: 'Chickpea (Desi Gram Futures)',
    exchange: 'NCDEX',
    currentPrice: 5840,
    changePercent: +2.14,
    dayHigh: 5890,
    dayLow: 5710,
    unit: '₹ / Quintal',
    history: [5620, 5680, 5700, 5690, 5740, 5790, 5840]
  },
  {
    symbol: 'MUSTARD-NCDEX',
    name: 'Mustard Seed (RM Seed)',
    exchange: 'NCDEX',
    currentPrice: 5425,
    changePercent: +1.65,
    dayHigh: 5460,
    dayLow: 5350,
    unit: '₹ / Quintal',
    history: [5310, 5340, 5380, 5360, 5390, 5410, 5425]
  },
  {
    symbol: 'JEERA-NCDEX',
    name: 'Cumin Seed Futures (Unjha/Jodhpur)',
    exchange: 'NCDEX',
    currentPrice: 24850,
    changePercent: -0.85,
    dayHigh: 25200,
    dayLow: 24600,
    unit: '₹ / Quintal',
    history: [25600, 25400, 25200, 25000, 24900, 24850]
  },
  {
    symbol: 'GUARSEED10-NCDEX',
    name: 'Guar Seed 10 MT (Arid Legume)',
    exchange: 'NCDEX',
    currentPrice: 5210,
    changePercent: +3.42,
    dayHigh: 5260,
    dayLow: 5080,
    unit: '₹ / Quintal',
    history: [4980, 5020, 5060, 5100, 5150, 5210]
  },
  {
    symbol: 'BARLEY-SPOT',
    name: 'Barley Jaisalmer Mandi Spot',
    exchange: 'MANDI SPOT',
    currentPrice: 2180,
    changePercent: +0.45,
    dayHigh: 2210,
    dayLow: 2160,
    unit: '₹ / Quintal',
    history: [2140, 2150, 2160, 2165, 2170, 2180]
  },
  {
    symbol: 'SOLAR-KW-CREDIT',
    name: 'Agri-Voltaic Clean Energy REC',
    exchange: 'MCX',
    currentPrice: 382,
    changePercent: +4.80,
    dayHigh: 390,
    dayLow: 360,
    unit: '₹ / MWh Credit',
    history: [340, 350, 355, 365, 372, 382]
  }
];

export const CROPS_DATA: Record<'chickpea' | 'mustard' | 'barley', CropData> = {
  chickpea: {
    id: 'chickpea',
    name: 'Chickpea (Gram)',
    subTitle: 'Deep soil moisture conservation with supplementary irrigation',
    yieldValue: '2,047',
    yieldUnit: 'kg/ha',
    yieldDesc: 'Chickpea yield under deep soil moisture conservation with one supplementary irrigation.',
    vsBarley: '+32.0%',
    vsMustard: '+20.0%',
    waterEfficiency: '0.82 kg/m³',
    schedule: '2-Stage Irrigation Schedule',
    scheduleDetail: 'Pre-flowering (Day 30) + Pod-filling (Day 65)',
    agronomicAction: 'Mechanical Nipping at Day 35',
    curveSvgPathMoisture: 'M 0,90 Q 90,40 180,60 T 360,75 T 480,45 T 600,100 T 700,85',
    curveSvgPathGrowth: 'M 0,145 C 100,140 200,120 300,80 C 400,45 520,30 700,22',
    peakLabel: '2,047 kg/ha Peak',
    peakY: 24,
  },
  mustard: {
    id: 'mustard',
    name: 'Mustard Protocol',
    subTitle: 'Brassica juncea protocol under saline-arid micro-sprinkler regime',
    yieldValue: '1,720',
    yieldUnit: 'kg/ha',
    yieldDesc: 'T-59 Varuna cultivar under deficit drip irrigation with sulfur soil conditioning.',
    vsBarley: '+11.2%',
    vsMustard: 'Baseline',
    waterEfficiency: '0.69 kg/m³',
    schedule: '3-Stage Micro-Drip Schedule',
    scheduleDetail: 'Rosette stage (Day 25) + Siliquae dev (Day 55) + Seed fill (Day 75)',
    agronomicAction: 'Aphid Bio-spray alert at 18°C humid window',
    curveSvgPathMoisture: 'M 0,95 Q 110,50 200,70 T 380,80 T 500,55 T 620,95 T 700,90',
    curveSvgPathGrowth: 'M 0,145 C 90,135 180,110 290,75 C 410,40 530,35 700,32',
    peakLabel: '1,720 kg/ha Peak',
    peakY: 34,
  },
  barley: {
    id: 'barley',
    name: 'Barley Baseline',
    subTitle: 'Hordeum vulgare dual-purpose grain & forage arid control',
    yieldValue: '1,550',
    yieldUnit: 'kg/ha',
    yieldDesc: 'Six-rowed drought-tolerant RD-2552 cultivar on dry sandy loam.',
    vsBarley: 'Baseline',
    vsMustard: '-9.8%',
    waterEfficiency: '0.61 kg/m³',
    schedule: 'Single Emergency Crown Irrigation',
    scheduleDetail: 'Crown root initiation (Day 21) only',
    agronomicAction: 'Nitrogen split top-dressing after light shower',
    curveSvgPathMoisture: 'M 0,105 Q 100,65 190,85 T 370,95 T 490,70 T 610,110 T 700,100',
    curveSvgPathGrowth: 'M 0,145 C 100,138 210,125 320,90 C 430,60 540,48 700,45',
    peakLabel: '1,550 kg/ha Peak',
    peakY: 46,
  },
};

export const SOLAR_CROPS = [
  { crop: 'Chickpea', underPanelYield: '2,490 kg/ha', diff: '-6.6%', feasibility: 'Optimal', badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  { crop: 'Mung Bean', underPanelYield: '1,155 kg/ha', diff: '-4.6%', feasibility: 'Minimal Change', badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  { crop: 'Cumin (Jeera)', underPanelYield: '1,000 kg/ha', diff: '-10.3%', feasibility: 'Benefited', badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200' },
  { crop: 'Cluster Bean', underPanelYield: '2,008 kg/ha', diff: '-11.8%', feasibility: 'Acceptable', badgeClass: 'bg-slate-100 text-slate-700 border border-slate-200' },
];

export const INITIAL_VOICE_QUERIES: VoiceQuery[] = [
  {
    id: 'VQ-1092',
    farmerName: 'Ramkishan Jat',
    village: 'Kuldhara, Jaisalmer',
    district: 'Jaisalmer',
    timestamp: '2 min ago',
    audioDb: '-14.2 dB',
    category: 'Irrigation Timing',
    marwariText: 'चना में इब पानी देवणो है के नी? जमीन में नमी कितरी बची है?',
    translation: 'Should I irrigate the chickpea crop now? How much soil moisture remains in the field?',
    aiResponse: 'खदीन में नमी पर्याप्त है। अभी सिंचाई टालें; 8 दिन बाद फली बनते समय 20mm पूरक पानी दें।',
    status: 'actionable',
  },
  {
    id: 'VQ-1091',
    farmerName: 'Ganga Devi',
    village: 'Bhuana, Pokhran',
    district: 'Jaisalmer',
    timestamp: '14 min ago',
    audioDb: '-16.8 dB',
    category: 'Pest Advisory',
    marwariText: 'सरसों रा पाना पीळा पड़ रिया है, कीड़ो लाग्यो दीखे है कई करां?',
    translation: 'Mustard leaves are turning yellow, looks like insect infestation, what should we do?',
    aiResponse: 'यह एफिड (माहो) का शुरुआती प्रकोप है। नीम तेल (5 मिली/लीटर पानी) का तुरंत छिड़काव करें।',
    status: 'verified',
  },
  {
    id: 'VQ-1090',
    farmerName: 'Mohan Ram Bishnoi',
    village: 'Sankhra, Jaisalmer',
    district: 'Jaisalmer',
    timestamp: '32 min ago',
    audioDb: '-12.5 dB',
    category: 'Solar Agro-voltaic',
    marwariText: 'सोलर प्लेट रो छायो जीरा री फसल ने नुकसान तो कोनी करे?',
    translation: 'Will the shade from solar panels damage the cumin (jeera) crop underneath?',
    aiResponse: 'दोपहर की चिलचिलाती धूप से बचाव कर सोलर प्लेट जीरे में आंशिक छाया से 14% तक नमी सुरक्षित रखती है।',
    status: 'verified',
  },
  {
    id: 'VQ-1089',
    farmerName: 'Suraj Mal Gurjar',
    village: 'Lathi Basin',
    district: 'Jaisalmer',
    timestamp: '1 hr ago',
    audioDb: '-15.1 dB',
    category: 'PMFBY Claim',
    marwariText: 'म्हारा खेत रो ओलावृष्टि बीमा रो क्लेम कद तांई मिलेला?',
    translation: 'When will the hailstorm insurance claim for my farm plot be settled?',
    aiResponse: 'सैटेलाइट रडार से आपका 4.2 हेक्टेयर रकबा सत्यापित हो चुका है। 48 घंटे में सीधे बैंक खाते में भुगतान हो जाएगा।',
    status: 'actionable',
  },
];

export const LAND_PARCELS: LandParcel[] = [
  {
    parcelId: 'RAJ-JSL-KH-09823',
    farmerId: 'AGRI-RJ-749102',
    farmerName: 'Ramkishan Jat',
    village: 'Kuldhara',
    crop: 'Chickpea (Desi Gram)',
    areaHa: 14.8,
    soilMoisture: 0.198,
    khadinConnected: true,
    radarHealth: 'Optimal',
    verificationStatus: 'UFSI Verified',
    coordinates: '26.9157° N, 70.9083° E',
  },
  {
    parcelId: 'RAJ-JSL-SM-04112',
    farmerId: 'AGRI-RJ-819204',
    farmerName: 'Ganga Devi',
    village: 'Bhuana',
    crop: 'Mustard (Varuna)',
    areaHa: 8.4,
    soilMoisture: 0.142,
    khadinConnected: false,
    radarHealth: 'Moisture Deficit',
    verificationStatus: 'UFSI Verified',
    coordinates: '26.8834° N, 71.1205° E',
  },
  {
    parcelId: 'RAJ-JSL-PK-11048',
    farmerId: 'AGRI-RJ-330192',
    farmerName: 'Mohan Ram Bishnoi',
    village: 'Sankhra',
    crop: 'Agri-Voltaic Cumin',
    areaHa: 12.0,
    soilMoisture: 0.185,
    khadinConnected: true,
    radarHealth: 'Healthy',
    verificationStatus: 'UFSI Verified',
    coordinates: '27.0211° N, 71.8742° E',
  },
  {
    parcelId: 'RAJ-JSL-LT-07821',
    farmerId: 'AGRI-RJ-552910',
    farmerName: 'Suraj Mal Gurjar',
    village: 'Lathi',
    crop: 'Barley (RD-2552)',
    areaHa: 16.5,
    soilMoisture: 0.121,
    khadinConnected: false,
    radarHealth: 'Critical',
    verificationStatus: 'UFSI Verified',
    coordinates: '26.7891° N, 71.5033° E',
  },
  {
    parcelId: 'RAJ-JSL-DN-02941',
    farmerId: 'AGRI-RJ-992014',
    farmerName: 'Kailash Chand',
    village: 'Danwar',
    crop: 'Cluster Bean (Guar)',
    areaHa: 10.2,
    soilMoisture: 0.174,
    khadinConnected: true,
    radarHealth: 'Optimal',
    verificationStatus: 'UFSI Verified',
    coordinates: '27.1450° N, 70.8201° E',
  },
];

export const INSURANCE_CLAIMS: InsuranceClaim[] = [
  {
    claimId: 'PMFBY-2026-081',
    parcelId: 'RAJ-JSL-LT-07821',
    farmerName: 'Suraj Mal Gurjar',
    cropType: 'Barley (RD-2552)',
    declaredLoss: '38% Moisture Stress',
    sarVerifiedLoss: '39.4% Radar Loss Confirmed',
    disputeStatus: 'Auto-Resolved',
    disbursementAmount: '₹68,400',
    processingTimeMin: 38,
    date: 'Today, 04:15 UTC',
  },
  {
    claimId: 'PMFBY-2026-082',
    parcelId: 'RAJ-JSL-SM-04112',
    farmerName: 'Ganga Devi',
    cropType: 'Mustard (Varuna)',
    declaredLoss: '25% Canopy Wilting',
    sarVerifiedLoss: '24.8% Radar Index Confirmed',
    disputeStatus: 'Zero Dispute',
    disbursementAmount: '₹42,100',
    processingTimeMin: 41,
    date: 'Today, 03:50 UTC',
  },
  {
    claimId: 'PMFBY-2026-083',
    parcelId: 'RAJ-JSL-PK-11048',
    farmerName: 'Mohan Ram Bishnoi',
    cropType: 'Agri-Voltaic Cumin',
    declaredLoss: 'No Loss (Microclimate Buffer)',
    sarVerifiedLoss: '0% Nil Deficit Under PV',
    disputeStatus: 'Zero Dispute',
    disbursementAmount: '₹0 (Healthy Shield)',
    processingTimeMin: 12,
    date: 'Yesterday',
  },
];

const generate30DayCropForecast = (
  baseCrop: 'mustard' | 'barley' | 'cumin',
  targetYieldBase: number,
  yieldRiskDrop: number,
  yieldOptBoost: number,
  irrDays: number[]
): PredictedHarvestYieldMoisturePoint[] => {
  const cropNames = {
    mustard: { name: 'Mustard (Varuna)', stages: ['Sowing', 'Cotyledon', 'Rosette', 'Stem Elongation', 'Branching', 'Silique Setting'] },
    barley: { name: 'Barley (RD-2552)', stages: ['Sowing', 'Emergence', 'CRI', 'Tillering', 'Jointing', 'Booting'] },
    cumin: { name: 'Cumin (GC-4)', stages: ['Sowing', 'Pre-emergence', 'Slow Emergence', 'Vegetative', 'Branching', 'Umbel Setup'] }
  };
  const meta = cropNames[baseCrop];

  return Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    const dateObj = new Date(2026, 9, 17 + i); // October 17 + i
    const monthStr = dateObj.toLocaleDateString('en-US', { month: 'short' });
    const dayStr = String(dateObj.getDate()).padStart(2, '0');
    const date = `${monthStr} ${dayStr}`;

    const stageIdx = Math.min(Math.floor((day - 1) / 5), meta.stages.length - 1);
    const stage = meta.stages[stageIdx];

    const isIrrDay = irrDays.includes(day);
    const plannedIrrigationMm = isIrrDay ? 20 : 0;

    // Moisture calculation
    let moistureBaseline = 0.198 - (day * 0.0035);
    if (day > irrDays[0]) moistureBaseline += 0.045;
    if (irrDays[1] && day > irrDays[1]) moistureBaseline += 0.038;
    moistureBaseline = Math.max(0.13, Math.min(0.24, moistureBaseline));

    const moistureDroughtRisk = Math.max(0.08, 0.198 - (day * 0.0042));
    const moistureOptimized = Math.min(0.23, 0.205 + (Math.sin(day / 3) * 0.015));

    // Yield projection
    const yieldProgress = Math.min(1, day / 25);
    const predictedYieldBaseline = Math.round(targetYieldBase + (yieldProgress * 45));
    const predictedYieldDroughtRisk = Math.round(targetYieldBase - (yieldProgress * yieldRiskDrop));
    const predictedYieldOptimized = Math.round(targetYieldBase + (yieldProgress * yieldOptBoost));

    return {
      day,
      date,
      growthStage: stage,
      moistureBaseline: Number(moistureBaseline.toFixed(3)),
      moistureDroughtRisk: Number(moistureDroughtRisk.toFixed(3)),
      moistureOptimized: Number(moistureOptimized.toFixed(3)),
      predictedYieldBaseline,
      predictedYieldDroughtRisk,
      predictedYieldOptimized,
      yieldConfidenceUpper: Math.round(predictedYieldBaseline + 65),
      yieldConfidenceLower: Math.round(predictedYieldBaseline - 65),
      plannedIrrigationMm,
      cropWaterStressIndex: Number(Math.max(0.05, Math.min(0.45, (0.22 - moistureBaseline) * 3)).toFixed(2)),
      actionRecommendation: isIrrDay 
        ? `Execute ${plannedIrrigationMm}mm irrigation pulse to secure ${stage} yield potential.`
        : moistureBaseline < 0.15 
          ? `Moisture entering low buffer zone (${(moistureBaseline * 100).toFixed(1)}%). Prepare irrigation valve.` 
          : `Moisture within ideal target. Growth stage: ${stage}.`
    };
  });
};

export const PREDICTED_YIELD_MOISTURE_FORECAST: Record<'chickpea' | 'mustard' | 'barley' | 'cumin', PredictedHarvestYieldMoisturePoint[]> = {
  chickpea: [
    { day: 1, date: 'Oct 17', growthStage: 'Sowing / Emergence', moistureBaseline: 0.198, moistureDroughtRisk: 0.198, moistureOptimized: 0.210, predictedYieldBaseline: 1980, predictedYieldDroughtRisk: 1980, predictedYieldOptimized: 2050, yieldConfidenceUpper: 2060, yieldConfidenceLower: 1900, plannedIrrigationMm: 0, cropWaterStressIndex: 0.10, actionRecommendation: 'Optimal sowing bed moisture (19.8%). Initiate seed drill calibration.' },
    { day: 2, date: 'Oct 18', growthStage: 'Sowing / Emergence', moistureBaseline: 0.194, moistureDroughtRisk: 0.193, moistureOptimized: 0.208, predictedYieldBaseline: 1980, predictedYieldDroughtRisk: 1970, predictedYieldOptimized: 2055, yieldConfidenceUpper: 2065, yieldConfidenceLower: 1895, plannedIrrigationMm: 0, cropWaterStressIndex: 0.12, actionRecommendation: 'Soil crusting check. Fine seedbed aeration confirmed.' },
    { day: 3, date: 'Oct 19', growthStage: 'Radicle Emergence', moistureBaseline: 0.190, moistureDroughtRisk: 0.187, moistureOptimized: 0.207, predictedYieldBaseline: 1985, predictedYieldDroughtRisk: 1960, predictedYieldOptimized: 2060, yieldConfidenceUpper: 2070, yieldConfidenceLower: 1900, plannedIrrigationMm: 0, cropWaterStressIndex: 0.13, actionRecommendation: 'Early radical penetration into 15cm layer. No supplemental water required.' },
    { day: 4, date: 'Oct 20', growthStage: 'Coleoptile Unfolding', moistureBaseline: 0.186, moistureDroughtRisk: 0.181, moistureOptimized: 0.205, predictedYieldBaseline: 1990, predictedYieldDroughtRisk: 1950, predictedYieldOptimized: 2070, yieldConfidenceUpper: 2075, yieldConfidenceLower: 1905, plannedIrrigationMm: 0, cropWaterStressIndex: 0.15, actionRecommendation: 'Steady evaporative demand. 88% uniform seedling emergence recorded.' },
    { day: 5, date: 'Oct 21', growthStage: 'Crown Root Initiation', moistureBaseline: 0.182, moistureDroughtRisk: 0.174, moistureOptimized: 0.204, predictedYieldBaseline: 1990, predictedYieldDroughtRisk: 1935, predictedYieldOptimized: 2080, yieldConfidenceUpper: 2080, yieldConfidenceLower: 1900, plannedIrrigationMm: 0, cropWaterStressIndex: 0.17, actionRecommendation: 'Crown root nodes forming. Monitor 30cm root-zone tension.' },
    { day: 6, date: 'Oct 22', growthStage: 'Crown Root Initiation', moistureBaseline: 0.177, moistureDroughtRisk: 0.167, moistureOptimized: 0.202, predictedYieldBaseline: 1995, predictedYieldDroughtRisk: 1920, predictedYieldOptimized: 2090, yieldConfidenceUpper: 2085, yieldConfidenceLower: 1905, plannedIrrigationMm: 0, cropWaterStressIndex: 0.19, actionRecommendation: 'Surface 10cm drying rapidly. Root zone moisture remains sufficient.' },
    { day: 7, date: 'Oct 23', growthStage: 'Crown Root Initiation', moistureBaseline: 0.172, moistureDroughtRisk: 0.159, moistureOptimized: 0.200, predictedYieldBaseline: 1995, predictedYieldDroughtRisk: 1900, predictedYieldOptimized: 2100, yieldConfidenceUpper: 2090, yieldConfidenceLower: 1900, plannedIrrigationMm: 0, cropWaterStressIndex: 0.21, actionRecommendation: 'Prepare drip irrigation lines for scheduled Day +8 irrigation pulse.' },
    { day: 8, date: 'Oct 24', growthStage: 'Vegetative Flushing', moistureBaseline: 0.224, moistureDroughtRisk: 0.151, moistureOptimized: 0.235, predictedYieldBaseline: 2020, predictedYieldDroughtRisk: 1875, predictedYieldOptimized: 2130, yieldConfidenceUpper: 2115, yieldConfidenceLower: 1925, plannedIrrigationMm: 25, cropWaterStressIndex: 0.08, actionRecommendation: 'Applied 25mm scheduled drip pulse. Moisture rebound to 22.4%.' },
    { day: 9, date: 'Oct 25', growthStage: 'Vegetative Flushing', moistureBaseline: 0.219, moistureDroughtRisk: 0.144, moistureOptimized: 0.230, predictedYieldBaseline: 2025, predictedYieldDroughtRisk: 1850, predictedYieldOptimized: 2145, yieldConfidenceUpper: 2120, yieldConfidenceLower: 1930, plannedIrrigationMm: 0, cropWaterStressIndex: 0.09, actionRecommendation: 'Nutrient uptake accelerated post-irrigation. High photosynthetic vigor.' },
    { day: 10, date: 'Oct 26', growthStage: 'Vegetative Flushing', moistureBaseline: 0.213, moistureDroughtRisk: 0.138, moistureOptimized: 0.226, predictedYieldBaseline: 2030, predictedYieldDroughtRisk: 1820, predictedYieldOptimized: 2155, yieldConfidenceUpper: 2130, yieldConfidenceLower: 1930, plannedIrrigationMm: 0, cropWaterStressIndex: 0.11, actionRecommendation: 'Foliar canopy expanding. Soil moisture drawdown 0.6% / day.' },
    { day: 11, date: 'Oct 27', growthStage: 'Primary Branching', moistureBaseline: 0.207, moistureDroughtRisk: 0.132, moistureOptimized: 0.222, predictedYieldBaseline: 2035, predictedYieldDroughtRisk: 1790, predictedYieldOptimized: 2165, yieldConfidenceUpper: 2135, yieldConfidenceLower: 1935, plannedIrrigationMm: 0, cropWaterStressIndex: 0.13, actionRecommendation: 'Primary branch nodes appearing. Zero stress detected.' },
    { day: 12, date: 'Oct 28', growthStage: 'Primary Branching', moistureBaseline: 0.201, moistureDroughtRisk: 0.126, moistureOptimized: 0.219, predictedYieldBaseline: 2035, predictedYieldDroughtRisk: 1760, predictedYieldOptimized: 2170, yieldConfidenceUpper: 2140, yieldConfidenceLower: 1930, plannedIrrigationMm: 0, cropWaterStressIndex: 0.14, actionRecommendation: 'Khadin recharge perimeter stable. Water productivity index 1.22.' },
    { day: 13, date: 'Oct 29', growthStage: 'Secondary Branching', moistureBaseline: 0.195, moistureDroughtRisk: 0.121, moistureOptimized: 0.215, predictedYieldBaseline: 2040, predictedYieldDroughtRisk: 1725, predictedYieldOptimized: 2180, yieldConfidenceUpper: 2145, yieldConfidenceLower: 1935, plannedIrrigationMm: 0, cropWaterStressIndex: 0.16, actionRecommendation: 'Secondary branching profusion. Deep taproot established down to 35cm.' },
    { day: 14, date: 'Oct 30', growthStage: 'Secondary Branching', moistureBaseline: 0.189, moistureDroughtRisk: 0.116, moistureOptimized: 0.211, predictedYieldBaseline: 2040, predictedYieldDroughtRisk: 1690, predictedYieldOptimized: 2185, yieldConfidenceUpper: 2145, yieldConfidenceLower: 1935, plannedIrrigationMm: 0, cropWaterStressIndex: 0.18, actionRecommendation: 'Forecasted solar radiation high. Soil shading reduces soil evaporation.' },
    { day: 15, date: 'Oct 31', growthStage: 'Canopy Closure', moistureBaseline: 0.183, moistureDroughtRisk: 0.112, moistureOptimized: 0.208, predictedYieldBaseline: 2045, predictedYieldDroughtRisk: 1650, predictedYieldOptimized: 2190, yieldConfidenceUpper: 2150, yieldConfidenceLower: 1940, plannedIrrigationMm: 0, cropWaterStressIndex: 0.20, actionRecommendation: 'Canopy cover 74%. Rainfed risk benchmark crosses critical threshold.' },
    { day: 16, date: 'Nov 01', growthStage: 'Canopy Closure', moistureBaseline: 0.178, moistureDroughtRisk: 0.108, moistureOptimized: 0.204, predictedYieldBaseline: 2045, predictedYieldDroughtRisk: 1610, predictedYieldOptimized: 2195, yieldConfidenceUpper: 2155, yieldConfidenceLower: 1935, plannedIrrigationMm: 0, cropWaterStressIndex: 0.22, actionRecommendation: 'Micro-climate under agrivoltaics buffers daytime temp by 3.2°C.' },
    { day: 17, date: 'Nov 02', growthStage: 'Pre-Flowering', moistureBaseline: 0.172, moistureDroughtRisk: 0.105, moistureOptimized: 0.201, predictedYieldBaseline: 2040, predictedYieldDroughtRisk: 1570, predictedYieldOptimized: 2200, yieldConfidenceUpper: 2150, yieldConfidenceLower: 1930, plannedIrrigationMm: 0, cropWaterStressIndex: 0.24, actionRecommendation: 'Pre-flowering differentiation stage. Moisture critical to flower count.' },
    { day: 18, date: 'Nov 03', growthStage: 'Pre-Flowering', moistureBaseline: 0.166, moistureDroughtRisk: 0.102, moistureOptimized: 0.198, predictedYieldBaseline: 2035, predictedYieldDroughtRisk: 1530, predictedYieldOptimized: 2200, yieldConfidenceUpper: 2145, yieldConfidenceLower: 1925, plannedIrrigationMm: 0, cropWaterStressIndex: 0.26, actionRecommendation: 'Soil moisture entering moderate depletion. Window for 2nd irrigation opens.' },
    { day: 19, date: 'Nov 04', growthStage: 'Flower Bud Formation', moistureBaseline: 0.160, moistureDroughtRisk: 0.099, moistureOptimized: 0.195, predictedYieldBaseline: 2030, predictedYieldDroughtRisk: 1490, predictedYieldOptimized: 2205, yieldConfidenceUpper: 2140, yieldConfidenceLower: 1920, plannedIrrigationMm: 0, cropWaterStressIndex: 0.28, actionRecommendation: 'Flower bud initiation. Confirm solar pump availability for tomorrow.' },
    { day: 20, date: 'Nov 05', growthStage: 'Flower Bud Formation', moistureBaseline: 0.155, moistureDroughtRisk: 0.096, moistureOptimized: 0.192, predictedYieldBaseline: 2025, predictedYieldDroughtRisk: 1450, predictedYieldOptimized: 2205, yieldConfidenceUpper: 2135, yieldConfidenceLower: 1915, plannedIrrigationMm: 0, cropWaterStressIndex: 0.30, actionRecommendation: 'Moisture reaches 15.5%. Scheduled supplemental irrigation tomorrow morning.' },
    { day: 21, date: 'Nov 06', growthStage: 'Anthesis / Flowering', moistureBaseline: 0.218, moistureDroughtRisk: 0.094, moistureOptimized: 0.230, predictedYieldBaseline: 2045, predictedYieldDroughtRisk: 1420, predictedYieldOptimized: 2215, yieldConfidenceUpper: 2160, yieldConfidenceLower: 1930, plannedIrrigationMm: 20, cropWaterStressIndex: 0.09, actionRecommendation: 'Applied 20mm drip irrigation. Prevents flower drop; ensures pod setting.' },
    { day: 22, date: 'Nov 07', growthStage: 'Anthesis / Flowering', moistureBaseline: 0.212, moistureDroughtRisk: 0.092, moistureOptimized: 0.226, predictedYieldBaseline: 2048, predictedYieldDroughtRisk: 1390, predictedYieldOptimized: 2220, yieldConfidenceUpper: 2165, yieldConfidenceLower: 1935, plannedIrrigationMm: 0, cropWaterStressIndex: 0.10, actionRecommendation: 'High flower retention. Beneficial pollinator activity peak.' },
    { day: 23, date: 'Nov 08', growthStage: 'Peak Flowering', moistureBaseline: 0.206, moistureDroughtRisk: 0.090, moistureOptimized: 0.222, predictedYieldBaseline: 2050, predictedYieldDroughtRisk: 1370, predictedYieldOptimized: 2225, yieldConfidenceUpper: 2170, yieldConfidenceLower: 1930, plannedIrrigationMm: 0, cropWaterStressIndex: 0.12, actionRecommendation: 'Peak blooming. Predicted yield stabilized above 2,050 kg/ha.' },
    { day: 24, date: 'Nov 09', growthStage: 'Peak Flowering', moistureBaseline: 0.200, moistureDroughtRisk: 0.088, moistureOptimized: 0.218, predictedYieldBaseline: 2050, predictedYieldDroughtRisk: 1350, predictedYieldOptimized: 2225, yieldConfidenceUpper: 2170, yieldConfidenceLower: 1930, plannedIrrigationMm: 0, cropWaterStressIndex: 0.13, actionRecommendation: 'Pod initial nodes setting without stress.' },
    { day: 25, date: 'Nov 10', growthStage: 'Early Pod Development', moistureBaseline: 0.194, moistureDroughtRisk: 0.086, moistureOptimized: 0.214, predictedYieldBaseline: 2048, predictedYieldDroughtRisk: 1340, predictedYieldOptimized: 2220, yieldConfidenceUpper: 2168, yieldConfidenceLower: 1928, plannedIrrigationMm: 0, cropWaterStressIndex: 0.15, actionRecommendation: 'First pod elongation visible in lower canopy nodes.' },
    { day: 26, date: 'Nov 11', growthStage: 'Early Pod Development', moistureBaseline: 0.188, moistureDroughtRisk: 0.085, moistureOptimized: 0.210, predictedYieldBaseline: 2046, predictedYieldDroughtRisk: 1335, predictedYieldOptimized: 2218, yieldConfidenceUpper: 2165, yieldConfidenceLower: 1925, plannedIrrigationMm: 0, cropWaterStressIndex: 0.17, actionRecommendation: 'Soil moisture steady. Low risk of pod abortion.' },
    { day: 27, date: 'Nov 12', growthStage: 'Pod Setting', moistureBaseline: 0.182, moistureDroughtRisk: 0.084, moistureOptimized: 0.206, predictedYieldBaseline: 2045, predictedYieldDroughtRisk: 1330, predictedYieldOptimized: 2215, yieldConfidenceUpper: 2165, yieldConfidenceLower: 1925, plannedIrrigationMm: 0, cropWaterStressIndex: 0.18, actionRecommendation: '92% pod set efficiency. Yield forecast robust.' },
    { day: 28, date: 'Nov 13', growthStage: 'Pod Setting', moistureBaseline: 0.176, moistureDroughtRisk: 0.083, moistureOptimized: 0.202, predictedYieldBaseline: 2045, predictedYieldDroughtRisk: 1330, predictedYieldOptimized: 2215, yieldConfidenceUpper: 2165, yieldConfidenceLower: 1925, plannedIrrigationMm: 0, cropWaterStressIndex: 0.20, actionRecommendation: 'Pod wall thickening. Favorable night temperatures.' },
    { day: 29, date: 'Nov 14', growthStage: 'Pod Filling Initiation', moistureBaseline: 0.170, moistureDroughtRisk: 0.082, moistureOptimized: 0.198, predictedYieldBaseline: 2047, predictedYieldDroughtRisk: 1330, predictedYieldOptimized: 2210, yieldConfidenceUpper: 2170, yieldConfidenceLower: 1925, plannedIrrigationMm: 0, cropWaterStressIndex: 0.21, actionRecommendation: 'Early grain filling. Soil moisture reserves adequate.' },
    { day: 30, date: 'Nov 15', growthStage: 'Pod Filling Initiation', moistureBaseline: 0.165, moistureDroughtRisk: 0.081, moistureOptimized: 0.195, predictedYieldBaseline: 2047, predictedYieldDroughtRisk: 1330, predictedYieldOptimized: 2210, yieldConfidenceUpper: 2172, yieldConfidenceLower: 1922, plannedIrrigationMm: 0, cropWaterStressIndex: 0.23, actionRecommendation: '30-day forecast concluded. Harvest potential validated at 2,047 kg/ha.' }
  ],
  mustard: generate30DayCropForecast('mustard', 1680, 400, 150, [8, 21]),
  barley: generate30DayCropForecast('barley', 1510, 310, 140, [8, 22]),
  cumin: generate30DayCropForecast('cumin', 970, 290, 150, [8, 22])
};


