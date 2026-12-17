import { HISTORICAL_CROP_YIELDS_5YEARS, CROPS_DATA, PREDICTED_YIELD_MOISTURE_FORECAST, LAND_PARCELS } from '../data/mockData';
import { CropGrowthAnomalyAlert, AnomalyDetectionConfig, AnomalySeverity } from '../types';

export interface CropHistoricalSummary {
  cropId: 'chickpea' | 'mustard' | 'barley' | 'cumin' | 'clusterBean';
  cropName: string;
  fiveYearAvgYield: number; // kg/ha
  minYearYield: { year: string; yield: number };
  maxYearYield: { year: string; yield: number };
  yearlyTrend: { year: string; yield: number }[];
  currentMonitoredYield: number; // Current 2026 / latest projected
  currentDeviationPct: number;
}

/**
 * Calculates 5-year historical benchmark metrics from HISTORICAL_CROP_YIELDS_5YEARS
 */
export const getHistoricalCropAverages = (): Record<string, CropHistoricalSummary> => {
  const years = HISTORICAL_CROP_YIELDS_5YEARS;
  const count = years.length;

  const cropKeys: Array<{ id: 'chickpea' | 'mustard' | 'barley' | 'cumin' | 'clusterBean'; name: string }> = [
    { id: 'chickpea', name: 'Chickpea (Gram)' },
    { id: 'mustard', name: 'Mustard (Varuna)' },
    { id: 'barley', name: 'Barley (RD-2552)' },
    { id: 'cumin', name: 'Cumin (GC-4)' },
    { id: 'clusterBean', name: 'Cluster Bean (Guar)' }
  ];

  const result: Record<string, CropHistoricalSummary> = {};

  cropKeys.forEach(({ id, name }) => {
    let sum = 0;
    let minVal = Infinity;
    let maxVal = -Infinity;
    let minYear = '';
    let maxYear = '';
    const yearlyTrend: { year: string; yield: number }[] = [];

    years.forEach((item) => {
      const val = item[id] as number;
      sum += val;
      yearlyTrend.push({ year: item.year, yield: val });

      if (val < minVal) {
        minVal = val;
        minYear = item.year;
      }
      if (val > maxVal) {
        maxVal = val;
        maxYear = item.year;
      }
    });

    const avg = Math.round(sum / count);
    const latestYearYield = years[years.length - 1][id] as number;
    const deviation = Number((((latestYearYield - avg) / avg) * 100).toFixed(1));

    result[id] = {
      cropId: id,
      cropName: name,
      fiveYearAvgYield: avg,
      minYearYield: { year: minYear, yield: minVal },
      maxYearYield: { year: maxYear, yield: maxVal },
      yearlyTrend,
      currentMonitoredYield: latestYearYield,
      currentDeviationPct: deviation,
    };
  });

  return result;
};

export const DEFAULT_ANOMALY_CONFIG: AnomalyDetectionConfig = {
  deviationTolerancePct: 10, // Alert triggered if deviation > 10%
  alertSoundEnabled: true,
  smsAutoDispatch: true,
  autoScanIntervalSec: 45,
  monitoredCrops: ['chickpea', 'mustard', 'barley', 'cumin', 'clusterBean'],
};

/**
 * Pre-calibrated initial automated alerts derived from existing crop data & historical averages
 */
export const INITIAL_CROP_ANOMALY_ALERTS: CropGrowthAnomalyAlert[] = [
  {
    id: 'ANOM-2026-001',
    timestamp: '8 min ago',
    cropId: 'barley',
    cropName: 'Barley (RD-2552)',
    parcelId: 'RAJ-JSL-LT-07821',
    farmerName: 'Suraj Mal Gurjar',
    village: 'Lathi Basin',
    growthStage: 'Crown Root Initiation (Day 21)',
    currentValue: 1210, // Projected drought risk
    historicalAvg: 1398, // 5-year average (1,398 kg/ha)
    unit: 'kg/ha',
    deviationPercent: -13.4,
    deviationType: 'yield_deficit',
    severity: 'critical',
    title: 'Crown Root Vegetative Stunt & Severe Yield Deficit',
    diagnosis: 'Surface (10cm) and root-zone moisture has dipped to 0.121 m³/m³, halting secondary nodal adventitious root development. Current projected yield is tracking -13.4% below the 5-year historical average (1,398 kg/ha).',
    recommendation: 'Immediate release of Khadin feeder channel valve 04 to supply 20mm supplemental water pulse before flowering initiation. Top-dress 15kg/ha nitrogen after wetting.',
    automatedDispatchStatus: 'Dispatched IVR',
    acknowledged: false,
    radarHealth: 'Critical',
    historicalYearlyData: [
      { year: '2022', yield: 1210 },
      { year: '2023', yield: 1300 },
      { year: '2024', yield: 1420 },
      { year: '2025', yield: 1510 },
      { year: '2026 Est.', yield: 1550 },
    ],
  },
  {
    id: 'ANOM-2026-002',
    timestamp: '23 min ago',
    cropId: 'mustard',
    cropName: 'Mustard (Varuna)',
    parcelId: 'RAJ-JSL-SM-04112',
    farmerName: 'Ganga Devi',
    village: 'Bhuana, Pokhran',
    growthStage: 'Rosette to Siliquae Development (Day 25)',
    currentValue: 1380,
    historicalAvg: 1550, // 5-year average (1,550 kg/ha)
    unit: 'kg/ha',
    deviationPercent: -11.0,
    deviationType: 'phenology_lag',
    severity: 'warning',
    title: 'Canopy Expansion Lag & Micro-Drip Flow Deficit',
    diagnosis: 'Leaf Area Index (LAI) expansion is lagging 6.5 days behind the 5-year historical phenological curve. Soil moisture of 0.142 m³/m³ is approaching the 0.140 m³/m³ deficit threshold.',
    recommendation: 'Switch micro-sprinkler schedule to morning misting window (06:00-08:00 AM) to suppress evapotranspiration. Check lateral drip lines for calcium carbonate clogging.',
    automatedDispatchStatus: 'Dispatched SMS',
    acknowledged: false,
    radarHealth: 'Moisture Deficit',
    historicalYearlyData: [
      { year: '2022', yield: 1320 },
      { year: '2023', yield: 1440 },
      { year: '2024', yield: 1590 },
      { year: '2025', yield: 1680 },
      { year: '2026 Est.', yield: 1720 },
    ],
  },
  {
    id: 'ANOM-2026-003',
    timestamp: '1 hour ago',
    cropId: 'cumin',
    cropName: 'Agri-Voltaic Cumin (GC-4)',
    parcelId: 'RAJ-JSL-PK-11048',
    farmerName: 'Mohan Ram Bishnoi',
    village: 'Sankhra, Jaisalmer',
    growthStage: 'Vegetative Branching & Umbel Setup',
    currentValue: 1000,
    historicalAvg: 876, // 5-year average (876 kg/ha)
    unit: 'kg/ha',
    deviationPercent: +14.2,
    deviationType: 'vigor_surplus',
    severity: 'positive',
    title: 'Agrivoltaic Microclimate Canopy Vigor Surge',
    diagnosis: 'Dual-axis solar photovoltaic shading has reduced mid-day soil evaporative loss by 28%. Vegetative umbel proliferation is outperforming the 5-year historical average by +14.2%.',
    recommendation: 'Maintain current sub-surface drip allocation. Document microclimate metrics for ICAR-CAZRI agrivoltaic dual-land yield scaling report.',
    automatedDispatchStatus: 'Canal Gate Calibrated',
    acknowledged: true,
    radarHealth: 'Healthy',
    historicalYearlyData: [
      { year: '2022', yield: 720 },
      { year: '2023', yield: 810 },
      { year: '2024', yield: 890 },
      { year: '2025', yield: 960 },
      { year: '2026 Est.', yield: 1000 },
    ],
  },
  {
    id: 'ANOM-2026-004',
    timestamp: '2 hours ago',
    cropId: 'chickpea',
    cropName: 'Chickpea (Desi Gram)',
    parcelId: 'RAJ-JSL-KH-09823',
    farmerName: 'Ramkishan Jat',
    village: 'Kuldhara Basin',
    growthStage: 'Pre-Flowering Differentiation (Day 30)',
    currentValue: 1680,
    historicalAvg: 1791, // 5-year average (1,791 kg/ha)
    unit: 'kg/ha',
    deviationPercent: -6.2,
    deviationType: 'moisture_stress',
    severity: 'advisory',
    title: 'Localized Topsoil Drawdown Near Khadin Peripheral Bund',
    diagnosis: 'Peripheral edge rows are experiencing localized evapotranspiration drawdown (0.165 m³/m³) compared to inner deep clay beds (0.198 m³/m³), resulting in minor -6.2% vegetative delay.',
    recommendation: 'Prepare tractor-mounted nipping at Day 35 to encourage bushy lateral branches and conserve basal moisture. No extra irrigation required for 8 days.',
    automatedDispatchStatus: 'Dispatched SMS',
    acknowledged: true,
    radarHealth: 'Optimal',
    historicalYearlyData: [
      { year: '2022', yield: 1480 },
      { year: '2023', yield: 1650 },
      { year: '2024', yield: 1820 },
      { year: '2025', yield: 1960 },
      { year: '2026 Est.', yield: 2047 },
    ],
  },
];

/**
 * Synthesizes a clean, pleasant notification tone via Web Audio API without audio files
 */
export const playAnomalySound = (severity: AnomalySeverity) => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();

    if (severity === 'critical') {
      // Rapid two-tone alert
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime + 0.12); // C5

      osc2.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc2.frequency.setValueAtTime(698.46, ctx.currentTime + 0.12); // F5

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.35);
      osc2.stop(ctx.currentTime + 0.35);
    } else if (severity === 'warning') {
      // Gentle chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(554.37, ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (severity === 'positive') {
      // Ascending pleasant chord
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch (err) {
    console.warn('Audio synthesis disabled or blocked by browser autoplay policy', err);
  }
};

/**
 * Scans crop data and returns newly evaluated alerts according to tolerance config
 */
export const runAutomatedCropAnomalyScan = (
  config: AnomalyDetectionConfig,
  existingAlerts: CropGrowthAnomalyAlert[]
): { newAlerts: CropGrowthAnomalyAlert[]; newlyDetectedCount: number } => {
  const historicalAverages = getHistoricalCropAverages();
  const tolerance = config.deviationTolerancePct;

  // Potential simulated anomaly scenarios drawn from parcel telemetry and 30-day forecast
  const potentialScenarios: CropGrowthAnomalyAlert[] = [
    {
      id: `ANOM-SCAN-${Date.now().toString().slice(-4)}`,
      timestamp: 'Just now',
      cropId: 'clusterBean',
      cropName: 'Cluster Bean (Guar)',
      parcelId: 'RAJ-JSL-DN-02941',
      farmerName: 'Kailash Chand',
      village: 'Danwar Basin',
      growthStage: 'Pod Setting Stage',
      currentValue: 1540,
      historicalAvg: historicalAverages.clusterBean?.fiveYearAvgYield || 1732,
      unit: 'kg/ha',
      deviationPercent: -11.1,
      deviationType: 'yield_deficit',
      severity: 'warning',
      title: 'Pod Filling Rate Deceleration in Danwar Sandy Sector',
      diagnosis: 'Soil water tension at 30cm root depth rose to 68 kPa after 4 days of dry arid wind. Predicted harvest potential dropped -11.1% under historical mean.',
      recommendation: 'Open Khadin secondary retention berm to allow sub-surface percolation into parcel DN-02941. Avoid midday cultivation.',
      automatedDispatchStatus: config.smsAutoDispatch ? 'Dispatched SMS' : 'Pending Intervention',
      acknowledged: false,
      radarHealth: 'Moisture Deficit',
      historicalYearlyData: historicalAverages.clusterBean?.yearlyTrend,
    },
    {
      id: `ANOM-SCAN-${(Date.now() + 1).toString().slice(-4)}`,
      timestamp: 'Just now',
      cropId: 'mustard',
      cropName: 'Mustard (Varuna)',
      parcelId: 'RAJ-JSL-SM-04112',
      farmerName: 'Ganga Devi',
      village: 'Bhuana',
      growthStage: 'Siliquae Setting (Day 55)',
      currentValue: 1310,
      historicalAvg: historicalAverages.mustard?.fiveYearAvgYield || 1550,
      unit: 'kg/ha',
      deviationPercent: -15.5,
      deviationType: 'yield_deficit',
      severity: 'critical',
      title: 'Aphid Bio-Stress & Siliquae Wilting Threshold Crossed',
      diagnosis: 'Thermal humidity index combined with sub-normal moisture (0.138 m³/m³) triggered -15.5% deviation from historical 5-year mustard yield benchmark.',
      recommendation: 'Immediate organic neem oil bio-spray (5ml/L) and 15mm micro-sprinkler cooling cycle before 10:00 AM.',
      automatedDispatchStatus: config.smsAutoDispatch ? 'Dispatched IVR' : 'Pending Intervention',
      acknowledged: false,
      radarHealth: 'Critical',
      historicalYearlyData: historicalAverages.mustard?.yearlyTrend,
    }
  ];

  // Pick one scenario that isn't already present
  const available = potentialScenarios.filter(
    (s) => Math.abs(s.deviationPercent) >= tolerance && !existingAlerts.some((a) => a.title === s.title)
  );

  if (available.length > 0) {
    const selected = available[0];
    return {
      newAlerts: [selected, ...existingAlerts],
      newlyDetectedCount: 1,
    };
  }

  return {
    newAlerts: existingAlerts,
    newlyDetectedCount: 0,
  };
};
