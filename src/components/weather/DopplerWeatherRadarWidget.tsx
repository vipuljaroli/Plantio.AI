import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DopplerAtmosphericFeed,
  DopplerRadarMode,
  ParcelStormImpact,
} from '../../types';
import {
  DOPPLER_PARCEL_SECTORS,
  buildDopplerRadarTimeline,
  computeParcelStormImpacts,
  dbzToRainRate,
  evaluatePointDbz,
  fetchLiveBasinDopplerFeed,
  getCardinalBearing,
} from '../../data/dopplerRadarData';

interface DopplerWeatherRadarWidgetProps {
  onOpenBroadcast?: () => void;
}

const WIND_GRID_ANCHORS: [number, number][] = [
  [85, 75],
  [215, 75],
  [355, 75],
  [495, 75],
  [595, 75],
  [125, 175],
  [265, 175],
  [405, 175],
  [545, 175],
  [85, 280],
  [215, 280],
  [355, 280],
  [495, 280],
  [595, 280],
  [145, 375],
  [295, 375],
  [445, 375],
  [565, 375],
];

const DBZ_SCALE = [
  { dbz: '15–24', label: 'Light Mist', color: '#38BDF8' },
  { dbz: '25–34', label: 'Moderate', color: '#10B981' },
  { dbz: '35–44', label: 'Heavy Rain', color: '#FACC15' },
  { dbz: '45–54', label: 'Squall Core', color: '#F97316' },
  { dbz: '55+', label: 'Severe Hail', color: '#EF4444' },
];

export const DopplerWeatherRadarWidget: React.FC<DopplerWeatherRadarWidgetProps> = ({
  onOpenBroadcast,
}) => {
  const [mode, setMode] = useState<DopplerRadarMode>('squall_drill');
  const [feed, setFeed] = useState<DopplerAtmosphericFeed>({
    source: 'fallback',
    stationName: 'Jaisalmer Doppler Sector (IMD / Open-Meteo)',
    coordinatesLabel: '26.92° N, 70.91° E',
    fetchedAtTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Playback state across 21 frames (-2h to +3h in 15-min steps; index 8 = NOW)
  const [frameIndex, setFrameIndex] = useState<number>(8);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2>(1);

  // Interactive Layer Toggles
  const [layers, setLayers] = useState({
    precip: true,
    windVectors: true,
    stormCone: true,
    parcels: true,
  });

  // Selected parcel & pointer probe
  const [selectedParcelId, setSelectedParcelId] = useState<string>('SEC-A1');
  const [cursorProbe, setCursorProbe] = useState<{
    x: number;
    y: number;
    dbz: number;
    rainMmHr: number;
  } | null>(null);

  const syncLiveFeed = useCallback(async () => {
    setIsSyncing(true);
    const liveData = await fetchLiveBasinDopplerFeed();
    setFeed(liveData);
    setIsSyncing(false);
  }, []);

  useEffect(() => {
    syncLiveFeed();
  }, [syncLiveFeed]);

  // Build 21-frame radar timeline
  const frames = useMemo(() => buildDopplerRadarTimeline(feed, mode), [feed, mode]);
  const activeFrame = frames[frameIndex] || frames[8];

  // Auto-advance time-loop playback
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = playbackSpeed === 2 ? 420 : 820;
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev >= frames.length - 1 ? 0 : prev + 1));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, frames.length]);

  // Per-parcel storm impact & ETA ranking
  const parcelImpacts = useMemo(
    () => computeParcelStormImpacts(frames, frameIndex),
    [frames, frameIndex]
  );

  const selectedImpact: ParcelStormImpact = useMemo(
    () =>
      parcelImpacts.find((imp) => imp.parcel.id === selectedParcelId) ||
      parcelImpacts[0],
    [parcelImpacts, selectedParcelId]
  );

  const impactedCount = useMemo(
    () => parcelImpacts.filter((imp) => imp.severity !== 'Clear').length,
    [parcelImpacts]
  );

  const maxFrameDbz = useMemo(() => {
    if (activeFrame.cells.length === 0) return 0;
    return Math.max(...activeFrame.cells.map((c) => c.peakDbz));
  }, [activeFrame.cells]);

  // Wind arrow movement vector (wind blows FROM windDirectionDeg -> TOWARD windDirectionDeg + 180)
  const windToDeg = (activeFrame.windDirectionDeg + 180) % 360;
  const windRad = ((windToDeg - 90) * Math.PI) / 180;
  const vecDx = Math.cos(windRad);
  const vecDy = Math.sin(windRad);

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 660;
    const y = ((e.clientY - rect.top) / rect.height) * 440;
    const dbz = layers.precip ? evaluatePointDbz(x, y, activeFrame.cells) : 0;
    setCursorProbe({
      x: Math.round(x),
      y: Math.round(y),
      dbz,
      rainMmHr: dbzToRainRate(dbz),
    });
  };

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const formatEtaBadge = (etaMinutes: number | null): string => {
    if (etaMinutes === null) return 'Clear';
    if (etaMinutes === 0) return 'Overhead';
    if (etaMinutes < 60) return `ETA +${etaMinutes}m`;
    const hrs = Math.floor(etaMinutes / 60);
    const mins = etaMinutes % 60;
    return mins === 0 ? `ETA +${hrs}h` : `ETA +${hrs}h ${mins}m`;
  };

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700">
              {isPlaying && (
                <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
              )}
              <span>Live Doppler Sweep</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{feed.coordinatesLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{feed.source === 'open-meteo' ? 'Open-Meteo Live Wind' : 'Regional Cache'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Synced {feed.fetchedAtTime}</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Doppler Weather Radar Overlay &amp; Wind Vector Tracking
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-3xl leading-relaxed">
            Track impending convective precipitation reflectivity (dBZ), basin wind shear vectors,
            and parcel-level storm arrival ETAs across the `-2h` observed to `+3h` nowcast window.
          </p>
        </div>

        {/* Mode Switch & Refresh Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMode('live');
                setFrameIndex(8);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'live'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Atmospheric Feed
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('squall_drill');
                setFrameIndex(8);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'squall_drill'
                  ? 'bg-white text-amber-800 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Convective Squall Drill
            </button>
          </div>

          <button
            type="button"
            onClick={syncLiveFeed}
            disabled={isSyncing}
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 disabled:opacity-60"
          >
            <span
              className={`material-symbols-outlined text-[15px] ${
                isSyncing ? 'animate-spin' : ''
              }`}
            >
              refresh
            </span>
            <span>{isSyncing ? 'Syncing...' : 'Sync Feed'}</span>
          </button>
        </div>
      </div>

      {/* Layer Toggles Strip */}
      <div className="py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700 mr-1">Radar Layers:</span>
          <button
            type="button"
            onClick={() => toggleLayer('precip')}
            className={`px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              layers.precip
                ? 'bg-sky-50 text-sky-800 border-sky-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            Precipitation dBZ
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('windVectors')}
            className={`px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              layers.windVectors
                ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            Wind Vectors
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('stormCone')}
            className={`px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              layers.stormCone
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            Storm Trajectory Cone
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('parcels')}
            className={`px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              layers.parcels
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            Parcel Grid
          </button>
        </div>

        <div className="text-xs text-slate-500 font-mono tabular-nums">
          {mode === 'squall_drill'
            ? 'Drill Mode: SW Monsoon Squall Simulation'
            : `Live Sky: ${feed.weatherSummary} (${feed.cloudCoverPct}% Cloud)`}
        </div>
      </div>

      {/* Main 12-Column Split: 8 Cols Radar Canvas & Scrubber | 4 Cols Storm ETA Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-5 items-stretch">
        {/* Left 8 Columns: Radar Viewport + dBZ Scale + Time-Loop Scrubber */}
        <div className="xl:col-span-8 flex flex-col justify-between">
          {/* Dark Slate Doppler Radar Map */}
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#0B1220]">
            {/* Top-Left Live Radar HUD */}
            <div className="absolute top-3 left-3 z-10 pointer-events-none flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums">
              <div className="px-2.5 py-1 rounded bg-slate-950/80 border border-slate-700/80 text-slate-100">
                <span className={activeFrame.isForecast ? 'text-amber-400' : 'text-sky-400'}>
                  {activeFrame.isForecast ? 'NOWCAST' : activeFrame.offsetMinutes === 0 ? 'LIVE' : 'OBSERVED'}
                </span>
                <span className="mx-1.5 text-slate-500">·</span>
                <span>{activeFrame.label}</span>
                <span className="mx-1.5 text-slate-500">·</span>
                <span className="text-slate-300">{activeFrame.clockTime}</span>
              </div>

              {cursorProbe && (
                <div className="px-2.5 py-1 rounded bg-slate-950/80 border border-slate-700/80 text-slate-200">
                  <span>Echo: </span>
                  <strong className="text-cyan-300">{cursorProbe.dbz} dBZ</strong>
                  <span className="mx-1.5 text-slate-500">·</span>
                  <span>{cursorProbe.rainMmHr} mm/h</span>
                </div>
              )}
            </div>

            {/* Top-Right Compass & Wind Bearing HUD */}
            <div className="absolute top-3 right-3 z-10 pointer-events-none px-2.5 py-1 rounded bg-slate-950/80 border border-slate-700/80 text-[11px] font-mono text-slate-200 tabular-nums">
              Wind {getCardinalBearing(activeFrame.windDirectionDeg)} ({activeFrame.windDirectionDeg}°) ·{' '}
              <span className="text-cyan-300">{activeFrame.windSpeedKmH} km/h</span>
            </div>

            <svg
              viewBox="0 0 660 440"
              className="w-full h-[380px] sm:h-[420px] block cursor-crosshair select-none"
              onMouseMove={handleSvgMouseMove}
              onMouseLeave={() => setCursorProbe(null)}
            >
              <defs>
                <radialGradient id="dbzSevereGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.88" />
                  <stop offset="36%" stopColor="#F97316" stopOpacity="0.72" />
                  <stop offset="65%" stopColor="#FACC15" stopOpacity="0.52" />
                  <stop offset="86%" stopColor="#10B981" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="dbzModerateGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FACC15" stopOpacity="0.76" />
                  <stop offset="45%" stopColor="#10B981" stopOpacity="0.52" />
                  <stop offset="80%" stopColor="#38BDF8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="dbzLightGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.48" />
                  <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Background Coordinate Grid */}
              <g stroke="#1E293B" strokeWidth="1">
                {[110, 220, 330, 440, 550].map((x) => (
                  <line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={440} strokeDasharray="3 5" />
                ))}
                {[88, 176, 264, 352].map((y) => (
                  <line key={`gy-${y}`} x1={0} y1={y} x2={660} y2={y} strokeDasharray="3 5" />
                ))}
              </g>

              {/* Range Rings Centered on Jaisalmer Basin */}
              <g fill="none" stroke="#334155" strokeWidth="1">
                <circle cx={330} cy={220} r={85} strokeDasharray="4 4" />
                <circle cx={330} cy={220} r={165} strokeDasharray="4 4" />
                <circle cx={330} cy={220} r={245} strokeDasharray="4 4" />
              </g>
              <g fill="#64748B" fontSize="9" fontFamily="monospace">
                <text x={334} y={132}>15 km</text>
                <text x={334} y={52}>30 km</text>
                <text x={552} y={216}>45 km</text>
              </g>

              {/* Storm Trajectory Cone (Forward +3h Vector Projection) */}
              {layers.stormCone &&
                activeFrame.cells
                  .filter((c) => c.peakDbz >= 26)
                  .map((cell) => {
                    const projLen = 195;
                    const endX = cell.x + vecDx * projLen;
                    const endY = cell.y + vecDy * projLen;
                    const perpX = -vecDy;
                    const perpY = vecDx;
                    const spread = 56;
                    const conePoints = [
                      `${cell.x + perpX * 16},${cell.y + perpY * 16}`,
                      `${endX + perpX * spread},${endY + perpY * spread}`,
                      `${endX - perpX * spread},${endY - perpY * spread}`,
                      `${cell.x - perpX * 16},${cell.y - perpY * 16}`,
                    ].join(' ');

                    return (
                      <g key={`cone-${cell.id}`}>
                        <polygon
                          points={conePoints}
                          fill="#F59E0B"
                          fillOpacity={0.09}
                          stroke="#F59E0B"
                          strokeOpacity={0.45}
                          strokeWidth={1}
                          strokeDasharray="4 4"
                        />
                        <line
                          x1={cell.x}
                          y1={cell.y}
                          x2={endX}
                          y2={endY}
                          stroke="#FBBF24"
                          strokeWidth={1.5}
                          strokeDasharray="5 4"
                        />
                        <circle cx={cell.x + vecDx * 65} cy={cell.y + vecDy * 65} r={2.5} fill="#FBBF24" />
                        <circle cx={cell.x + vecDx * 130} cy={cell.y + vecDy * 130} r={2.5} fill="#FBBF24" />
                      </g>
                    );
                  })}

              {/* Animated Precipitation dBZ Radar Echo Cells */}
              {layers.precip &&
                activeFrame.cells.map((cell) => {
                  const gradUrl =
                    cell.peakDbz >= 45
                      ? 'url(#dbzSevereGrad)'
                      : cell.peakDbz >= 32
                      ? 'url(#dbzModerateGrad)'
                      : 'url(#dbzLightGrad)';

                  return (
                    <g
                      key={cell.id}
                      transform={`translate(${cell.x}, ${cell.y}) rotate(${cell.rotationDeg})`}
                      style={{ transition: 'transform 350ms linear' }}
                    >
                      <ellipse
                        cx={0}
                        cy={0}
                        rx={cell.radiusX * 1.25}
                        ry={cell.radiusY * 1.25}
                        fill={gradUrl}
                      />
                      <ellipse
                        cx={0}
                        cy={0}
                        rx={cell.radiusX * 0.62}
                        ry={cell.radiusY * 0.62}
                        fill={gradUrl}
                      />
                      <text
                        x={0}
                        y={-cell.radiusY - 6}
                        textAnchor="middle"
                        fill="#E2E8F0"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        {cell.peakDbz} dBZ
                      </text>
                    </g>
                  );
                })}

              {/* Farmland Parcel Grid Overlay */}
              {layers.parcels &&
                DOPPLER_PARCEL_SECTORS.map((parcel) => {
                  const isSelected = parcel.id === selectedParcelId;
                  const impact = parcelImpacts.find((i) => i.parcel.id === parcel.id);
                  const etaLabel = impact ? formatEtaBadge(impact.etaMinutes) : 'Clear';

                  const strokeColor = isSelected
                    ? '#34D399'
                    : impact?.severity === 'Severe'
                    ? '#FB7185'
                    : impact?.severity === 'Moderate'
                    ? '#FBBF24'
                    : '#64748B';

                  const fillColor = isSelected
                    ? '#10B981'
                    : impact?.severity === 'Severe'
                    ? '#EF4444'
                    : impact?.severity === 'Moderate'
                    ? '#F59E0B'
                    : '#1E293B';

                  const fillOpacity = isSelected ? 0.24 : impact?.severity === 'Clear' ? 0.16 : 0.2;

                  return (
                    <g
                      key={parcel.id}
                      onClick={() => setSelectedParcelId(parcel.id)}
                      className="cursor-pointer"
                    >
                      <polygon
                        points={parcel.polygon.map((pt) => pt.join(',')).join(' ')}
                        fill={fillColor}
                        fillOpacity={fillOpacity}
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 2.25 : 1.25}
                      />
                      <circle
                        cx={parcel.centroid[0]}
                        cy={parcel.centroid[1]}
                        r={isSelected ? 4 : 2.5}
                        fill={strokeColor}
                      />
                      <text
                        x={parcel.centroid[0]}
                        y={parcel.centroid[1] - 9}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {parcel.shortName}
                      </text>
                      <text
                        x={parcel.centroid[0]}
                        y={parcel.centroid[1] + 15}
                        textAnchor="middle"
                        fill={
                          impact?.severity === 'Severe'
                            ? '#FDA4AF'
                            : impact?.severity === 'Moderate'
                            ? '#FDE68A'
                            : '#94A3B8'
                        }
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {etaLabel}
                      </text>
                    </g>
                  );
                })}

              {/* Animated Wind Vector Field */}
              {layers.windVectors &&
                WIND_GRID_ANCHORS.map(([ax, ay], idx) => {
                  const len = Math.min(28, Math.max(14, activeFrame.windSpeedKmH * 0.72));
                  const x2 = ax + vecDx * len;
                  const y2 = ay + vecDy * len;
                  const headLen = 5.5;
                  const leftAngle = windRad + Math.PI * 0.78;
                  const rightAngle = windRad - Math.PI * 0.78;

                  return (
                    <g
                      key={`vec-${idx}`}
                      opacity={0.78}
                      style={{ transition: 'transform 350ms ease-out' }}
                    >
                      <line
                        x1={ax}
                        y1={ay}
                        x2={x2}
                        y2={y2}
                        stroke="#38BDF8"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        strokeDasharray="4 3"
                      >
                        <animate
                          attributeName="stroke-dashoffset"
                          from="14"
                          to="0"
                          dur={activeFrame.windSpeedKmH > 25 ? '0.9s' : '1.6s'}
                          repeatCount="indefinite"
                        />
                      </line>
                      <polyline
                        points={`${x2 + Math.cos(leftAngle) * headLen},${
                          y2 + Math.sin(leftAngle) * headLen
                        } ${x2},${y2} ${x2 + Math.cos(rightAngle) * headLen},${
                          y2 + Math.sin(rightAngle) * headLen
                        }`}
                        fill="none"
                        stroke="#7DD3FC"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  );
                })}
            </svg>
          </div>

          {/* dBZ Reflectivity Legend Strip */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 text-[11px]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-slate-700">Reflectivity (dBZ):</span>
              {DBZ_SCALE.map((band) => (
                <div key={band.dbz} className="flex items-center gap-1.5">
                  <span
                    className="w-3 h-2 rounded-xs"
                    style={{ backgroundColor: band.color }}
                  ></span>
                  <span className="font-mono text-slate-700 tabular-nums">{band.dbz}</span>
                  <span className="text-slate-400">{band.label}</span>
                </div>
              ))}
            </div>
            <span className="text-slate-400 font-mono">Click any parcel sector to inspect ETA</span>
          </div>

          {/* Time-Loop Playback Scrubber (-2h to +3h) */}
          <div className="mt-4 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                  <span>{isPlaying ? 'Pause Loop' : 'Play Loop'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIndex((prev) => Math.max(0, prev - 1));
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-mono cursor-pointer"
                  title="Step back 15 minutes"
                >
                  -15m
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIndex((prev) => Math.min(frames.length - 1, prev + 1));
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-mono cursor-pointer"
                  title="Step forward 15 minutes"
                >
                  +15m
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIndex(8);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    frameIndex === 8
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Now
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {activeFrame.label} ({activeFrame.clockTime})
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setPlaybackSpeed((s) => (s === 1 ? 2 : 1))}
                  className="px-2 py-1 rounded bg-white border border-slate-200 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  {playbackSpeed}x Speed
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={frames.length - 1}
              value={frameIndex}
              onChange={(e) => {
                setIsPlaying(false);
                setFrameIndex(Number(e.target.value));
              }}
              aria-label="Doppler radar time-loop scrubber from minus 2 hours to plus 3 hours"
              className="w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mt-1.5 tabular-nums">
              <span>-2h (Observed)</span>
              <span>-1h</span>
              <span className="font-bold text-emerald-700">NOW (0h)</span>
              <span>+1h</span>
              <span>+2h</span>
              <span>+3h (Nowcast)</span>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Atmospheric Telemetry, Parcel Storm ETA Queue & Broadcast Trigger */}
        <div className="xl:col-span-4 flex flex-col justify-between border-t xl:border-t-0 xl:border-l border-slate-100 pt-5 xl:pt-0 xl:pl-6">
          <div>
            {/* 4 Live Radar Telemetry Readouts */}
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] text-slate-500 block">Wind Vector</span>
                <div className="text-base font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                  {activeFrame.windSpeedKmH} <span className="text-xs font-normal text-slate-500">km/h</span>
                </div>
                <span className="text-[11px] font-mono text-sky-700">
                  {getCardinalBearing(activeFrame.windDirectionDeg)} ({activeFrame.windDirectionDeg}°)
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] text-slate-500 block">Peak Gusts</span>
                <div className="text-base font-bold font-mono text-amber-700 tabular-nums mt-0.5">
                  {activeFrame.windGustsKmH} <span className="text-xs font-normal text-slate-500">km/h</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {activeFrame.windGustsKmH >= 24 ? 'Spray drift caution' : 'Low drift risk'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] text-slate-500 block">Peak Basin Echo</span>
                <div className="text-base font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                  {maxFrameDbz} <span className="text-xs font-normal text-slate-500">dBZ</span>
                </div>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  ~{dbzToRainRate(maxFrameDbz)} mm/hr max
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] text-slate-500 block">Basin Pressure</span>
                <div className="text-base font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                  {activeFrame.pressureHpa} <span className="text-xs font-normal text-slate-500">hPa</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {impactedCount} of {DOPPLER_PARCEL_SECTORS.length} parcels in path
                </span>
              </div>
            </div>

            {/* Selected Parcel Storm ETA Focus Box */}
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 mb-4">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-slate-900">
                  {selectedImpact.parcel.name}
                </span>
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${
                    selectedImpact.severity === 'Severe'
                      ? 'text-rose-700'
                      : selectedImpact.severity === 'Moderate'
                      ? 'text-amber-700'
                      : selectedImpact.severity === 'Light'
                      ? 'text-sky-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {formatEtaBadge(selectedImpact.etaMinutes)}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mb-2">
                {selectedImpact.parcel.farmerName} · {selectedImpact.parcel.crop} ·{' '}
                {selectedImpact.parcel.khadinConnected ? 'Khadin Connected' : 'Rainfed/Drip'}
              </div>
              <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-200/70 text-[11px] font-mono tabular-nums mb-2">
                <div>
                  <span className="text-slate-400 block">Frame Echo</span>
                  <strong className="text-slate-900">{selectedImpact.currentDbz} dBZ</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">3h Peak</span>
                  <strong className="text-slate-900">{selectedImpact.peakDbzNext3h} dBZ</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Rain Rate</span>
                  <strong className="text-sky-700">{selectedImpact.peakRainMmHr} mm/h</strong>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Field Directive:</strong>{' '}
                {selectedImpact.advisoryAction}
              </p>
            </div>

            {/* Parcel Storm ETA Queue */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-slate-900">Parcel Storm ETA Queue</span>
                <span className="text-[11px] text-slate-400 font-mono">Sorted by Peak dBZ</span>
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {parcelImpacts.map((imp) => {
                  const isActive = imp.parcel.id === selectedParcelId;
                  const sevCls =
                    imp.severity === 'Severe'
                      ? 'text-rose-700 font-semibold'
                      : imp.severity === 'Moderate'
                      ? 'text-amber-700 font-semibold'
                      : imp.severity === 'Light'
                      ? 'text-sky-700 font-medium'
                      : 'text-emerald-700 font-medium';

                  return (
                    <button
                      key={imp.parcel.id}
                      type="button"
                      onClick={() => setSelectedParcelId(imp.parcel.id)}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isActive ? 'bg-slate-100' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">
                          {imp.parcel.shortName}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {imp.parcel.farmerName}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className={`text-[11px] ${sevCls}`}>
                          {formatEtaBadge(imp.etaMinutes)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {imp.peakDbzNext3h} dBZ · {imp.peakRainMmHr} mm/h
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Farmer Storm Broadcast Trigger */}
          {onOpenBroadcast && (
            <div className="mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onOpenBroadcast}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]">campaign</span>
                <span>
                  Broadcast Storm Alert ({impactedCount > 0 ? `${impactedCount} Parcels` : 'Basin Advisory'})
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
