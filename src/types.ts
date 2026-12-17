export type ActiveTab = 'overview' | 'agristack' | 'radar' | 'voice' | 'insurance' | 'campaigns';

export interface HistoricalSoilMoisturePoint {
  date: string;
  label: string;
  surface10cm: number;
  rootZone30cm: number;
  subsoil50cm: number;
  radarEstimated: number;
  rainfallMm: number;
  status: 'optimal' | 'stress' | 'surplus';
}

export interface HistoricalCropYield {
  year: string;
  chickpea: number;
  mustard: number;
  barley: number;
  cumin: number;
  clusterBean: number;
  annualRainfallMm: number;
  khadinFillPct: number;
  notes: string;
}

export interface PredictedHarvestYieldMoisturePoint {
  day: number;
  date: string;
  growthStage: string;
  // Soil Moisture at 30cm root-zone in m3/m3
  moistureBaseline: number;
  moistureDroughtRisk: number;
  moistureOptimized: number;
  // Predicted Harvest Yield in kg/ha
  predictedYieldBaseline: number;
  predictedYieldDroughtRisk: number;
  predictedYieldOptimized: number;
  // Yield Confidence Envelope (kg/ha)
  yieldConfidenceUpper: number;
  yieldConfidenceLower: number;
  // Irrigation Intervention (mm)
  plannedIrrigationMm: number;
  // Crop Water Stress Index (0.0 - 1.0)
  cropWaterStressIndex: number;
  // Agronomic advisory recommendation
  actionRecommendation: string;
}


export interface DanceCampaign {
  id: string;
  title: string;
  style: string;
  region: string;
  participants: number;
  targetAudience: string;
  fitnessFocus: string;
  caloriesBurnPerHour: number;
  schedule: string;
  status: 'Active' | 'Enrolling' | 'Upcoming';
  description: string;
  badgeColor: string;
}

export interface FitnessProgram {
  id: string;
  name: string;
  category: 'Ergonomics' | 'Cardio Endurance' | 'Mobility' | 'Core & Strength';
  instructor: string;
  durationMin: number;
  difficulty: 'Gentle' | 'Moderate' | 'Intense';
  activeFarmers: number;
  benefits: string[];
}

export interface AgriCommodityStock {
  symbol: string;
  name: string;
  exchange: 'NCDEX' | 'MCX' | 'MANDI SPOT';
  currentPrice: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  unit: string;
  history: number[];
}

export interface CropData {
  id: 'chickpea' | 'mustard' | 'barley';
  name: string;
  subTitle: string;
  yieldValue: string;
  yieldUnit: string;
  yieldDesc: string;
  vsBarley: string;
  vsMustard: string;
  waterEfficiency: string;
  schedule: string;
  scheduleDetail: string;
  agronomicAction: string;
  curveSvgPathMoisture: string;
  curveSvgPathGrowth: string;
  peakLabel: string;
  peakY: number;
}

export interface VoiceQuery {
  id: string;
  farmerName: string;
  village: string;
  district: string;
  timestamp: string;
  audioDb: string;
  category: string;
  marwariText: string;
  translation: string;
  aiResponse: string;
  status: 'verified' | 'actionable' | 'pending';
}

export interface LandParcel {
  parcelId: string;
  farmerId: string;
  farmerName: string;
  village: string;
  crop: string;
  areaHa: number;
  soilMoisture: number; // m3/m3
  khadinConnected: boolean;
  radarHealth: 'Optimal' | 'Moisture Deficit' | 'Healthy' | 'Critical';
  verificationStatus: 'UFSI Verified' | 'Pending Survey';
  coordinates: string;
}

export interface InsuranceClaim {
  claimId: string;
  parcelId: string;
  farmerName: string;
  cropType: string;
  declaredLoss: string;
  sarVerifiedLoss: string;
  disputeStatus: 'Auto-Resolved' | 'Zero Dispute' | 'In Review';
  disbursementAmount: string;
  processingTimeMin: number;
  date: string;
}

export type AnomalySeverity = 'critical' | 'warning' | 'advisory' | 'positive';

export interface CropGrowthAnomalyAlert {
  id: string;
  timestamp: string;
  cropId: 'chickpea' | 'mustard' | 'barley' | 'cumin' | 'clusterBean';
  cropName: string;
  parcelId: string;
  farmerName: string;
  village: string;
  growthStage: string;
  currentValue: number; // e.g. current projected yield or growth metric
  historicalAvg: number; // 5-year historical benchmark
  unit: string; // e.g. 'kg/ha' or 'm³/m³'
  deviationPercent: number; // e.g. -14.2%
  deviationType: 'yield_deficit' | 'phenology_lag' | 'moisture_stress' | 'vigor_surplus';
  severity: AnomalySeverity;
  title: string;
  diagnosis: string;
  recommendation: string;
  automatedDispatchStatus: 'Dispatched SMS' | 'Dispatched IVR' | 'Pending Intervention' | 'Canal Gate Calibrated';
  acknowledged: boolean;
  radarHealth: 'Optimal' | 'Moisture Deficit' | 'Healthy' | 'Critical';
  historicalYearlyData?: { year: string; yield: number }[];
}

export interface AnomalyDetectionConfig {
  deviationTolerancePct: number; // e.g. 10 (%)
  alertSoundEnabled: boolean;
  smsAutoDispatch: boolean;
  autoScanIntervalSec: number;
  monitoredCrops: Array<'chickpea' | 'mustard' | 'barley' | 'cumin' | 'clusterBean'>;
}

export interface CropGrowthStage {
  id: string;
  order: number;
  name: string;
  hindiName: string;
  marwariName: string;
  dayStart: number;
  dayEnd: number;
  durationDays: number;
  description: string;
  status: 'completed' | 'active' | 'upcoming';
  progressPct: number; // 0 to 100 within this stage
  optimalMoistureM3: number; // in m³/m³
  gddTarget: number; // growing degree days (°C-days)
  vulnerabilityIndex: 'Low' | 'Moderate' | 'High' | 'Critical';
  keyAgronomicTask: string;
  irrigationGuidance: string;
  fertilizerTopDressing?: string;
  pestVulnerability: string;
  radarSarSignatures: string;
  iconName: string;
  accentColor: string;
}

export interface ParcelCropLifecycle {
  parcelId: string;
  farmerId: string;
  farmerName: string;
  village: string;
  cropName: string;
  cropKey: 'chickpea' | 'mustard' | 'barley' | 'cumin' | 'clusterBean';
  cultivar: string;
  sowingDate: string;
  expectedHarvestDate: string;
  totalDurationDays: number;
  currentDayAfterSowing: number;
  currentStageId: string;
  overallProgressPct: number;
  areaHa: number;
  currentMoistureM3: number;
  soilMoistureStatus: 'Optimal' | 'Adequate' | 'Deficit' | 'Critical';
  radarHealth: 'Optimal' | 'Moisture Deficit' | 'Healthy' | 'Critical';
  expectedYieldKgHa: number;
  historicalAvgYieldKgHa: number;
  khadinConnected: boolean;
  waterStressIndex: number;
  stages: CropGrowthStage[];
}

export interface RootZoneTelemetryPoint {
  dayIndex: number;
  date: string;
  isoDate: string;
  rootZoneVwc: number; // m3/m3 at 30cm root-zone
  rootZonePct: number; // % VWC (0-100)
  historicalMeanVwc: number; // 5-year district mean at 30cm
  historicalMeanPct: number;
  soilTempC: number; // 30cm soil temperature
  matricPotentialKpa: number; // negative kPa tension (e.g. -28)
  evapotranspirationMm: number; // daily crop ETc mm/day
  irrigationOrRainMm: number; // daily rain or irrigation pulse mm
  sarBackscatterDb: number; // Sentinel-1 / NISAR backscatter dB
  status: 'optimal' | 'moderate_deficit' | 'critical_deficit' | 'surplus';
}

export interface RootZoneProbeProfile {
  parcelId: string;
  probeId: string;
  label: string;
  shortLabel: string;
  farmerName: string;
  village: string;
  crop: string;
  soilType: string;
  depthLabel: string;
  khadinConnected: boolean;
  radarHealth: 'Optimal' | 'Moisture Deficit' | 'Healthy' | 'Critical';
  batteryPct: number;
  signalDbm: number;
  points: RootZoneTelemetryPoint[];
}

export type SoilNutrientKey = 'nitrogen' | 'phosphorus' | 'potassium' | 'ph' | 'organicCarbon';

export interface NutrientDeficiencyTip {
  nutrientKey: SoilNutrientKey;
  nutrientLabel: string;
  severity: 'Critical' | 'Low' | 'Balanced';
  observedDisplay: string;
  targetDisplay: string;
  sufficiencyScore: number;
  amendmentTitle: string;
  dosageGuidance: string;
  timingNote: string;
}

export interface ParcelSoilNutrientProfile {
  parcelId: string;
  shortLabel: string;
  farmerName: string;
  village: string;
  crop: string;
  cropKey: 'chickpea' | 'mustard' | 'barley' | 'cumin' | 'clusterBean';
  soilTexture: string;
  sampleDate: string;
  labSampleId: string;
  color: string;
  // Raw Soil Health Card Measurements
  nitrogenKgHa: number;
  phosphorusKgHa: number;
  potassiumKgHa: number;
  soilPh: number;
  organicCarbonPct: number;
  // Normalized 0-100 Sufficiency Scores
  scores: Record<SoilNutrientKey, number>;
  overallFertilityStatus: 'Optimal' | 'Moderate Imbalance' | 'Nutrient Deficit';
}

export type DopplerRadarMode = 'live' | 'squall_drill';

export interface DopplerParcelSector {
  id: string;
  code: string;
  name: string;
  shortName: string;
  farmerName: string;
  crop: string;
  khadinConnected: boolean;
  polygon: [number, number][];
  centroid: [number, number];
}

export interface DopplerStormCell {
  id: string;
  label: string;
  x: number; // SVG space X (0..660)
  y: number; // SVG space Y (0..440)
  radiusX: number;
  radiusY: number;
  rotationDeg: number;
  peakDbz: number; // e.g. 22 - 56 dBZ
  rainRateMmHr: number;
  stormSpeedKmH: number;
}

export interface DopplerRadarFrame {
  index: number;
  offsetMinutes: number; // -120 to +180 in 15m steps
  label: string; // e.g. "-2h 00m", "NOW", "+1h 30m"
  clockTime: string; // e.g. "01:45"
  isForecast: boolean;
  windSpeedKmH: number;
  windGustsKmH: number;
  windDirectionDeg: number; // meteorological bearing (from)
  pressureHpa: number;
  cells: DopplerStormCell[];
}

export interface DopplerAtmosphericFeed {
  source: 'open-meteo' | 'fallback';
  stationName: string;
  coordinatesLabel: string;
  fetchedAtTime: string;
  temperatureC: number;
  humidityPct: number;
  pressureHpa: number;
  windSpeedKmH: number;
  windGustsKmH: number;
  windDirectionDeg: number;
  precipitationMm: number;
  rainProbabilityPct: number;
  cloudCoverPct: number;
  weatherSummary: string;
}

export interface ParcelStormImpact {
  parcel: DopplerParcelSector;
  currentDbz: number;
  peakDbzNext3h: number;
  peakRainMmHr: number;
  etaMinutes: number | null; // 0 = currently over parcel, >0 = approaching, null = clear
  windGustKmH: number;
  severity: 'Severe' | 'Moderate' | 'Light' | 'Clear';
  advisoryAction: string;
}


