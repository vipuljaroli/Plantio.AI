import {
  DopplerAtmosphericFeed,
  DopplerParcelSector,
  DopplerRadarFrame,
  DopplerRadarMode,
  DopplerStormCell,
  ParcelStormImpact,
} from '../types';

export const DOPPLER_PARCEL_SECTORS: DopplerParcelSector[] = [
  {
    id: 'SEC-A1',
    code: 'RAJ-JSL-KH-09823',
    name: 'Kuldhara Khadin Bed (Core Basin)',
    shortName: 'Kuldhara Core',
    farmerName: 'Ramkishan Jat',
    crop: 'Chickpea (Desi Gram)',
    khadinConnected: true,
    polygon: [
      [140, 90],
      [270, 80],
      [310, 150],
      [280, 220],
      [160, 230],
      [110, 160],
    ],
    centroid: [212, 155],
  },
  {
    id: 'SEC-A2',
    code: 'RAJ-JSL-KH-09824',
    name: 'Kuldhara North-East Slopes',
    shortName: 'Kuldhara NE',
    farmerName: 'Hariram Choudhary',
    crop: 'Mustard (T-59 Varuna)',
    khadinConnected: false,
    polygon: [
      [270, 80],
      [420, 60],
      [450, 130],
      [330, 170],
      [310, 150],
    ],
    centroid: [356, 118],
  },
  {
    id: 'SEC-B1',
    code: 'RAJ-JSL-SM-04112',
    name: 'Bhuana Drip Terraces',
    shortName: 'Bhuana',
    farmerName: 'Ganga Devi',
    crop: 'Mustard (Varuna)',
    khadinConnected: false,
    polygon: [
      [330, 170],
      [450, 130],
      [510, 210],
      [440, 270],
      [340, 250],
    ],
    centroid: [414, 206],
  },
  {
    id: 'SEC-B2',
    code: 'RAJ-JSL-PK-11048',
    name: 'Pokhran Agri-Voltaic Array',
    shortName: 'Pokhran PV',
    farmerName: 'Mohan Ram Bishnoi',
    crop: 'Agri-Voltaic Cumin',
    khadinConnected: true,
    polygon: [
      [440, 270],
      [570, 240],
      [610, 320],
      [480, 360],
      [420, 330],
    ],
    centroid: [504, 304],
  },
  {
    id: 'SEC-C1',
    code: 'RAJ-JSL-LT-07821',
    name: 'Lathi Arid Ridge & Dune Margin',
    shortName: 'Lathi Ridge',
    farmerName: 'Suraj Mal Gurjar',
    crop: 'Barley (RD-2552)',
    khadinConnected: false,
    polygon: [
      [40, 210],
      [140, 200],
      [170, 290],
      [110, 360],
      [30, 310],
    ],
    centroid: [98, 274],
  },
  {
    id: 'SEC-D1',
    code: 'RAJ-JSL-DN-02941',
    name: 'Danwar Khadin Runoff Inflow',
    shortName: 'Danwar Inflow',
    farmerName: 'Kailash Chand',
    crop: 'Cluster Bean (Guar)',
    khadinConnected: true,
    polygon: [
      [280, 220],
      [340, 250],
      [420, 330],
      [320, 370],
      [220, 410],
      [170, 290],
    ],
    centroid: [292, 312],
  },
];

export function getCardinalBearing(deg: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  return dirs[idx];
}

export function dbzToRainRate(dbz: number): number {
  if (dbz < 15) return 0;
  // Marshall-Palmer Z-R relation approximation: Z = 200 * R^1.6
  const z = Math.pow(10, dbz / 10);
  const r = Math.pow(z / 200, 1 / 1.6);
  return Number(Math.min(85, r).toFixed(1));
}

export async function fetchLiveBasinDopplerFeed(): Promise<DopplerAtmosphericFeed> {
  const lat = 26.9157;
  const lon = 70.9083;
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code&hourly=precipitation_probability,precipitation&timezone=auto&forecast_days=1`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const curr = data.current;
    const hourIdx = Math.min(23, new Date().getHours());
    const rainProb = data.hourly?.precipitation_probability?.[hourIdx] ?? 12;

    const precip = Number(curr?.precipitation ?? 0);
    const cloud = Number(curr?.cloud_cover ?? 18);
    const windSpeed = Number(curr?.wind_speed_10m ?? 16.4);
    const windGusts = Number(curr?.wind_gusts_10m ?? windSpeed * 1.38);
    const windDir = Number(curr?.wind_direction_10m ?? 235);

    const summary =
      precip >= 2.5
        ? 'Active Convective Rain Band'
        : precip > 0
        ? 'Light Desert Shower Echoes'
        : cloud > 60
        ? 'Overcast Moisture Convergence'
        : 'Clear Dry Atmospheric Window';

    return {
      source: 'open-meteo',
      stationName: 'Jaisalmer Doppler Sector (IMD / Open-Meteo)',
      coordinatesLabel: '26.92° N, 70.91° E',
      fetchedAtTime: nowStr,
      temperatureC: Number((curr?.temperature_2m ?? 26.8).toFixed(1)),
      humidityPct: Math.round(curr?.relative_humidity_2m ?? 34),
      pressureHpa: Math.round(curr?.surface_pressure ?? 1014),
      windSpeedKmH: Number(windSpeed.toFixed(1)),
      windGustsKmH: Number(windGusts.toFixed(1)),
      windDirectionDeg: Math.round(windDir),
      precipitationMm: Number(precip.toFixed(1)),
      rainProbabilityPct: Math.round(rainProb),
      cloudCoverPct: Math.round(cloud),
      weatherSummary: summary,
    };
  } catch {
    return {
      source: 'fallback',
      stationName: 'Jaisalmer Doppler Sector (Cached Telemetry)',
      coordinatesLabel: '26.92° N, 70.91° E',
      fetchedAtTime: nowStr,
      temperatureC: 27.4,
      humidityPct: 36,
      pressureHpa: 1013,
      windSpeedKmH: 18.2,
      windGustsKmH: 25.4,
      windDirectionDeg: 238,
      precipitationMm: 0.0,
      rainProbabilityPct: 14,
      cloudCoverPct: 22,
      weatherSummary: 'Clear Dry Atmospheric Window',
    };
  }
}

function formatOffsetLabel(offsetMinutes: number): string {
  if (offsetMinutes === 0) return 'NOW';
  const sign = offsetMinutes > 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  if (hrs === 0) return `${sign}${mins}m`;
  if (mins === 0) return `${sign}${hrs}h`;
  return `${sign}${hrs}h ${mins}m`;
}

export function buildDopplerRadarTimeline(
  feed: DopplerAtmosphericFeed,
  mode: DopplerRadarMode
): DopplerRadarFrame[] {
  const now = new Date();
  const frames: DopplerRadarFrame[] = [];

  // Wind blows FROM windDirectionDeg -> advect cells TOWARD (windDirectionDeg + 180)
  const effectiveWindDeg = mode === 'squall_drill' ? 236 : feed.windDirectionDeg;
  const effectiveWindSpeed =
    mode === 'squall_drill' ? Math.max(28, feed.windSpeedKmH) : feed.windSpeedKmH;
  const effectiveGusts =
    mode === 'squall_drill' ? Math.max(46, feed.windGustsKmH) : feed.windGustsKmH;

  const moveAngleRad = ((effectiveWindDeg + 180 - 90) * Math.PI) / 180;
  const dirX = Math.cos(moveAngleRad);
  const dirY = Math.sin(moveAngleRad);

  // Base storm cells at NOW (frame index 8, offsetMinutes = 0)
  const hasLiveRain = feed.precipitationMm > 0 || feed.rainProbabilityPct >= 45;

  const baseCellsNow: DopplerStormCell[] =
    mode === 'squall_drill'
      ? [
          {
            id: 'CELL-ALPHA',
            label: 'Convective Squall Core A',
            x: 175,
            y: 265,
            radiusX: 78,
            radiusY: 54,
            rotationDeg: -22,
            peakDbz: 52,
            rainRateMmHr: dbzToRainRate(52),
            stormSpeedKmH: 34,
          },
          {
            id: 'CELL-BETA',
            label: 'Trailing Stratiform Band',
            x: 92,
            y: 318,
            radiusX: 96,
            radiusY: 62,
            rotationDeg: -18,
            peakDbz: 39,
            rainRateMmHr: dbzToRainRate(39),
            stormSpeedKmH: 32,
          },
          {
            id: 'CELL-GAMMA',
            label: 'Leading Pre-Frontal Shower',
            x: 278,
            y: 196,
            radiusX: 60,
            radiusY: 42,
            rotationDeg: -25,
            peakDbz: 32,
            rainRateMmHr: dbzToRainRate(32),
            stormSpeedKmH: 34,
          },
        ]
      : hasLiveRain
      ? [
          {
            id: 'LIVE-CELL-1',
            label: 'Western Disturbance Echo',
            x: 225,
            y: 215,
            radiusX: 84,
            radiusY: 52,
            rotationDeg: -16,
            peakDbz: feed.precipitationMm >= 2.5 ? 43 : 29,
            rainRateMmHr: Math.max(feed.precipitationMm, dbzToRainRate(29)),
            stormSpeedKmH: Math.round(effectiveWindSpeed * 1.15),
          },
          {
            id: 'LIVE-CELL-2',
            label: 'Peripheral Moisture Band',
            x: 120,
            y: 295,
            radiusX: 68,
            radiusY: 44,
            rotationDeg: -20,
            peakDbz: 24,
            rainRateMmHr: dbzToRainRate(24),
            stormSpeedKmH: Math.round(effectiveWindSpeed * 1.1),
          },
        ]
      : [
          {
            id: 'VIRGA-1',
            label: 'Distant High-Altitude Virga',
            x: 78,
            y: 108,
            radiusX: 54,
            radiusY: 34,
            rotationDeg: -12,
            peakDbz: 18,
            rainRateMmHr: 0.2,
            stormSpeedKmH: Math.round(effectiveWindSpeed),
          },
        ];

  // 21 frames: -120m to +180m in 15-minute steps (index 8 = NOW)
  for (let i = 0; i <= 20; i++) {
    const offsetMinutes = (i - 8) * 15;
    const stepUnits = i - 8; // each step = 15 min
    const frameDate = new Date(now.getTime() + offsetMinutes * 60_000);
    const clockTime = frameDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Translate cells by wind vector (~19 px per 15-min step in drill, scaled by wind in live)
    const stepPx = mode === 'squall_drill' ? 21 : Math.max(8, effectiveWindSpeed * 0.55);
    const cells: DopplerStormCell[] = baseCellsNow.map((cell, cIdx) => {
      // Slight cell evolution: intensifies near +15m..+60m, gradually weakens past +120m
      const evolutionBoost =
        mode === 'squall_drill'
          ? Math.round(Math.sin((i / 20) * Math.PI) * 5 - (cIdx === 2 ? 2 : 0))
          : 0;
      const peakDbz = Math.max(15, Math.min(56, cell.peakDbz + evolutionBoost));
      return {
        ...cell,
        x: Number((cell.x + dirX * stepPx * stepUnits).toFixed(1)),
        y: Number((cell.y + dirY * stepPx * stepUnits).toFixed(1)),
        peakDbz,
        rainRateMmHr: dbzToRainRate(peakDbz),
      };
    });

    frames.push({
      index: i,
      offsetMinutes,
      label: formatOffsetLabel(offsetMinutes),
      clockTime,
      isForecast: offsetMinutes > 0,
      windSpeedKmH: Number(
        (effectiveWindSpeed + Math.sin(i * 0.45) * 1.8).toFixed(1)
      ),
      windGustsKmH: Number(
        (effectiveGusts + Math.cos(i * 0.35) * 2.5).toFixed(1)
      ),
      windDirectionDeg: Math.round(effectiveWindDeg + Math.sin(i * 0.3) * 4),
      pressureHpa: Math.round(feed.pressureHpa - (mode === 'squall_drill' ? 4 : 0) + Math.cos(i * 0.3)),
      cells,
    });
  }

  return frames;
}

// Compute effective dBZ at point (px, py) from a list of storm cells
export function evaluatePointDbz(px: number, py: number, cells: DopplerStormCell[]): number {
  let maxDbz = 0;
  for (const cell of cells) {
    const rad = (-cell.rotationDeg * Math.PI) / 180;
    const dx = px - cell.x;
    const dy = py - cell.y;
    const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
    const normDist = Math.sqrt((rx / cell.radiusX) ** 2 + (ry / cell.radiusY) ** 2);

    if (normDist <= 1.25) {
      // Smooth Gaussian-like radial falloff
      const atten = Math.max(0, 1 - Math.pow(normDist / 1.25, 1.7));
      const localDbz = Math.round(cell.peakDbz * (0.35 + 0.65 * atten));
      if (localDbz > maxDbz) maxDbz = localDbz;
    }
  }
  return maxDbz;
}

export function computeParcelStormImpacts(
  frames: DopplerRadarFrame[],
  currentFrameIndex: number
): ParcelStormImpact[] {
  const currentFrame = frames[currentFrameIndex] || frames[8];
  const futureFrames = frames.slice(currentFrameIndex); // current frame onward

  return DOPPLER_PARCEL_SECTORS.map((parcel) => {
    const [cx, cy] = parcel.centroid;
    const currentDbz = evaluatePointDbz(cx, cy, currentFrame.cells);

    let peakDbzNext3h = currentDbz;
    let etaMinutes: number | null = currentDbz >= 22 ? 0 : null;

    for (const f of futureFrames) {
      const dbz = evaluatePointDbz(cx, cy, f.cells);
      if (dbz > peakDbzNext3h) {
        peakDbzNext3h = dbz;
      }
      if (etaMinutes === null && dbz >= 24) {
        etaMinutes = Math.max(0, f.offsetMinutes - currentFrame.offsetMinutes);
      }
    }

    const peakRainMmHr = dbzToRainRate(peakDbzNext3h);
    const windGustKmH = currentFrame.windGustsKmH;

    let severity: ParcelStormImpact['severity'] = 'Clear';
    let advisoryAction = 'Clear for foliar spraying & field operations';

    if (peakDbzNext3h >= 45) {
      severity = 'Severe';
      advisoryAction = parcel.khadinConnected
        ? 'Open Khadin sluice gate & cover harvested grain piles'
        : 'Halt all spraying; secure solar equipment & drainage bunds';
    } else if (peakDbzNext3h >= 30) {
      severity = 'Moderate';
      advisoryAction = parcel.khadinConnected
        ? 'Prepare Khadin inflow channels; pause pesticide spray'
        : 'Pause foliar spraying; skip scheduled evening drip cycle';
    } else if (peakDbzNext3h >= 20) {
      severity = 'Light';
      advisoryAction =
        windGustKmH >= 24
          ? 'Caution: High wind drift (>24 km/h) — delay misting'
          : 'Light shower window; monitor topsoil moisture uptake';
    } else if (windGustKmH >= 25) {
      severity = 'Light';
      advisoryAction = 'Dry gusts >25 km/h — reschedule foliar pesticide spray';
    }

    return {
      parcel,
      currentDbz,
      peakDbzNext3h,
      peakRainMmHr,
      etaMinutes,
      windGustKmH,
      severity,
      advisoryAction,
    };
  }).sort((a, b) => b.peakDbzNext3h - a.peakDbzNext3h);
}
