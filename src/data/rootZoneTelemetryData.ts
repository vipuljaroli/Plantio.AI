import { RootZoneProbeProfile, RootZoneTelemetryPoint } from '../types';

interface ProbeSeedConfig {
  parcelId: string;
  probeId: string;
  label: string;
  shortLabel: string;
  farmerName: string;
  village: string;
  crop: string;
  soilType: string;
  khadinConnected: boolean;
  radarHealth: 'Optimal' | 'Moisture Deficit' | 'Healthy' | 'Critical';
  batteryPct: number;
  signalDbm: number;
  targetEndVwc: number;
  baseStartVwc: number;
  decayRate: number;
  rechargeEvents: Record<number, number>; // dayIndex (0..29) -> mm
  tempBaseC: number;
}

const PROBE_CONFIGS: ProbeSeedConfig[] = [
  {
    parcelId: 'RAJ-JSL-KH-09823',
    probeId: 'THETA-JSL-098',
    label: 'Kuldhara Khadin · Chickpea',
    shortLabel: 'Kuldhara (Chickpea)',
    farmerName: 'Ramkishan Jat',
    village: 'Kuldhara',
    crop: 'Chickpea (Desi Gram)',
    soilType: 'Deep Alluvial Silt-Clay',
    khadinConnected: true,
    radarHealth: 'Optimal',
    batteryPct: 96,
    signalDbm: -78,
    targetEndVwc: 0.198,
    baseStartVwc: 0.242,
    decayRate: 0.0044,
    rechargeEvents: { 3: 11.2, 15: 22.4, 24: 6.5 },
    tempBaseC: 21.4,
  },
  {
    parcelId: 'RAJ-JSL-SM-04112',
    probeId: 'THETA-SM-041',
    label: 'Bhuana Basin · Mustard',
    shortLabel: 'Bhuana (Mustard)',
    farmerName: 'Ganga Devi',
    village: 'Bhuana',
    crop: 'Mustard (Varuna)',
    soilType: 'Sandy Loam with Gravel',
    khadinConnected: false,
    radarHealth: 'Moisture Deficit',
    batteryPct: 89,
    signalDbm: -84,
    targetEndVwc: 0.142,
    baseStartVwc: 0.214,
    decayRate: 0.0056,
    rechargeEvents: { 4: 8.5, 13: 14.0 },
    tempBaseC: 23.1,
  },
  {
    parcelId: 'RAJ-JSL-PK-11048',
    probeId: 'THETA-PK-110',
    label: 'Sankhra PV · Cumin',
    shortLabel: 'Sankhra (Cumin)',
    farmerName: 'Mohan Ram Bishnoi',
    village: 'Sankhra',
    crop: 'Agri-Voltaic Cumin',
    soilType: 'Silt Loam (PV Shaded)',
    khadinConnected: true,
    radarHealth: 'Healthy',
    batteryPct: 99,
    signalDbm: -74,
    targetEndVwc: 0.185,
    baseStartVwc: 0.219,
    decayRate: 0.0034,
    rechargeEvents: { 6: 9.0, 17: 16.5, 25: 5.0 },
    tempBaseC: 19.8,
  },
  {
    parcelId: 'RAJ-JSL-LT-07821',
    probeId: 'THETA-LT-078',
    label: 'Lathi Sector · Barley',
    shortLabel: 'Lathi (Barley)',
    farmerName: 'Suraj Mal Gurjar',
    village: 'Lathi',
    crop: 'Barley (RD-2552)',
    soilType: 'Aeolian Dry Sandy Loam',
    khadinConnected: false,
    radarHealth: 'Critical',
    batteryPct: 82,
    signalDbm: -91,
    targetEndVwc: 0.121,
    baseStartVwc: 0.196,
    decayRate: 0.0059,
    rechargeEvents: { 2: 6.2, 11: 9.5 },
    tempBaseC: 24.5,
  },
  {
    parcelId: 'RAJ-JSL-DN-02941',
    probeId: 'THETA-DN-029',
    label: 'Danwar Alluvial · Guar',
    shortLabel: 'Danwar (Guar)',
    farmerName: 'Kailash Chand',
    village: 'Danwar',
    crop: 'Cluster Bean (Guar)',
    soilType: 'Deep Alluvial Loam',
    khadinConnected: true,
    radarHealth: 'Optimal',
    batteryPct: 94,
    signalDbm: -80,
    targetEndVwc: 0.174,
    baseStartVwc: 0.228,
    decayRate: 0.0046,
    rechargeEvents: { 5: 10.4, 16: 18.2, 23: 4.5 },
    tempBaseC: 22.0,
  },
];

function classifyMoistureStatus(vwc: number): RootZoneTelemetryPoint['status'] {
  if (vwc < 0.13) return 'critical_deficit';
  if (vwc < 0.16) return 'moderate_deficit';
  if (vwc > 0.26) return 'surplus';
  return 'optimal';
}

function formatShortDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

function generate30DaySeries(config: ProbeSeedConfig): RootZoneTelemetryPoint[] {
  const today = new Date();
  const rawValues: number[] = [];
  let current = config.baseStartVwc;

  for (let i = 0; i < 30; i++) {
    const rechargeMm = config.rechargeEvents[i] || 0;
    if (rechargeMm > 0) {
      // Realistic infiltration boost at 30cm root zone (~0.0028 m3/m3 per effective mm)
      current = Math.min(0.285, current + rechargeMm * 0.0026);
    } else {
      // Smooth evaporative & root-uptake drawdown with slight deterministic wave
      const wave = Math.sin(i * 0.7) * 0.0012;
      current = Math.max(0.085, current - config.decayRate + wave);
    }
    rawValues.push(current);
  }

  // Smoothly calibrate tail so day 29 matches targetEndVwc accurately
  const rawEnd = rawValues[29];
  const shift = config.targetEndVwc - rawEnd;

  const points: RootZoneTelemetryPoint[] = [];

  for (let i = 0; i < 30; i++) {
    const pointDate = new Date(today);
    pointDate.setDate(today.getDate() - (29 - i));

    // Progressive linear blend so early days keep natural dynamics and final day hits targetEndVwc
    const blendFactor = i / 29;
    const calibratedVwc = Number(
      Math.max(0.08, Math.min(0.295, rawValues[i] + shift * blendFactor)).toFixed(3)
    );

    const rechargeMm = config.rechargeEvents[i] || 0;
    const histBase = Number(
      (0.188 - i * 0.0005 + Math.sin(i * 0.35) * 0.008).toFixed(3)
    );

    // Matric suction tension (-kPa) rises sharply in magnitude as sandy-loam dries
    const drynessRatio = Math.max(0, (0.28 - calibratedVwc) / 0.2);
    const matricPotentialKpa = -Math.round(12 + Math.pow(drynessRatio, 1.8) * 145);

    const soilTempC = Number(
      (config.tempBaseC + Math.cos(i * 0.4) * 1.3 - (rechargeMm > 0 ? 1.4 : 0)).toFixed(1)
    );

    const evapotranspirationMm = Number(
      Math.max(1.4, 3.6 + Math.sin(i * 0.5) * 0.5 - (rechargeMm > 0 ? 0.7 : 0)).toFixed(1)
    );

    const sarBackscatterDb = Number(
      (-16.2 + (calibratedVwc - 0.1) * 26 + Math.sin(i * 0.6) * 0.25).toFixed(2)
    );

    points.push({
      dayIndex: i + 1,
      date: i === 29 ? `${formatShortDate(pointDate)} (Today)` : formatShortDate(pointDate),
      isoDate: pointDate.toISOString().split('T')[0],
      rootZoneVwc: calibratedVwc,
      rootZonePct: Number((calibratedVwc * 100).toFixed(1)),
      historicalMeanVwc: histBase,
      historicalMeanPct: Number((histBase * 100).toFixed(1)),
      soilTempC,
      matricPotentialKpa,
      evapotranspirationMm,
      irrigationOrRainMm: rechargeMm,
      sarBackscatterDb,
      status: classifyMoistureStatus(calibratedVwc),
    });
  }

  return points;
}

export function buildRootZoneProbeProfiles(): RootZoneProbeProfile[] {
  const individualProfiles: RootZoneProbeProfile[] = PROBE_CONFIGS.map((cfg) => ({
    parcelId: cfg.parcelId,
    probeId: cfg.probeId,
    label: cfg.label,
    shortLabel: cfg.shortLabel,
    farmerName: cfg.farmerName,
    village: cfg.village,
    crop: cfg.crop,
    soilType: cfg.soilType,
    depthLabel: '30cm Active Root-Zone',
    khadinConnected: cfg.khadinConnected,
    radarHealth: cfg.radarHealth,
    batteryPct: cfg.batteryPct,
    signalDbm: cfg.signalDbm,
    points: generate30DaySeries(cfg),
  }));

  // Aggregate All-Basin Average Profile
  const aggPoints: RootZoneTelemetryPoint[] = individualProfiles[0].points.map((basePt, idx) => {
    const count = individualProfiles.length;
    const meanVwc = Number(
      (
        individualProfiles.reduce((sum, p) => sum + p.points[idx].rootZoneVwc, 0) / count
      ).toFixed(3)
    );
    const meanHist = Number(
      (
        individualProfiles.reduce((sum, p) => sum + p.points[idx].historicalMeanVwc, 0) / count
      ).toFixed(3)
    );
    const meanTemp = Number(
      (
        individualProfiles.reduce((sum, p) => sum + p.points[idx].soilTempC, 0) / count
      ).toFixed(1)
    );
    const meanKpa = Math.round(
      individualProfiles.reduce((sum, p) => sum + p.points[idx].matricPotentialKpa, 0) / count
    );
    const meanEtc = Number(
      (
        individualProfiles.reduce((sum, p) => sum + p.points[idx].evapotranspirationMm, 0) / count
      ).toFixed(1)
    );
    const meanRain = Number(
      (
        individualProfiles.reduce((sum, p) => sum + p.points[idx].irrigationOrRainMm, 0) / count
      ).toFixed(1)
    );
    const meanSar = Number(
      (
        individualProfiles.reduce((sum, p) => sum + p.points[idx].sarBackscatterDb, 0) / count
      ).toFixed(2)
    );

    return {
      dayIndex: basePt.dayIndex,
      date: basePt.date,
      isoDate: basePt.isoDate,
      rootZoneVwc: meanVwc,
      rootZonePct: Number((meanVwc * 100).toFixed(1)),
      historicalMeanVwc: meanHist,
      historicalMeanPct: Number((meanHist * 100).toFixed(1)),
      soilTempC: meanTemp,
      matricPotentialKpa: meanKpa,
      evapotranspirationMm: meanEtc,
      irrigationOrRainMm: meanRain,
      sarBackscatterDb: meanSar,
      status: classifyMoistureStatus(meanVwc),
    };
  });

  const basinAggregate: RootZoneProbeProfile = {
    parcelId: 'ALL_BASIN',
    probeId: 'CLUSTER-JSL-5X',
    label: 'Jaisalmer Basin · 5-Probe Mean',
    shortLabel: 'All Parcels (Mean)',
    farmerName: '5 Monitored Smallholders',
    village: 'Jaisalmer District Grid',
    crop: 'Multi-Crop Arid Portfolio',
    soilType: 'Composite Arid Basin Profile',
    depthLabel: '30cm Active Root-Zone (Network Avg)',
    khadinConnected: true,
    radarHealth: 'Healthy',
    batteryPct: 92,
    signalDbm: -81,
    points: aggPoints,
  };

  return [basinAggregate, ...individualProfiles];
}
