import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  Brush,
} from 'recharts';
import { RootZoneProbeProfile, RootZoneTelemetryPoint } from '../../types';
import { buildRootZoneProbeProfiles } from '../../data/rootZoneTelemetryData';

interface RootZoneSoilMoistureTelemetryChartProps {
  onOpenBroadcast?: () => void;
}

type WindowRange = '30D' | '14D' | '7D';
type MoistureUnit = 'vwc' | 'pct';

export const RootZoneSoilMoistureTelemetryChart: React.FC<
  RootZoneSoilMoistureTelemetryChartProps
> = ({ onOpenBroadcast }) => {
  const [profiles, setProfiles] = useState<RootZoneProbeProfile[]>(() =>
    buildRootZoneProbeProfiles()
  );
  const [selectedParcelId, setSelectedParcelId] = useState<string>('RAJ-JSL-KH-09823');
  const [windowRange, setWindowRange] = useState<WindowRange>('30D');
  const [unit, setUnit] = useState<MoistureUnit>('vwc');
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  const [lastTickTime, setLastTickTime] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  const [irrigationAppliedIds, setIrrigationAppliedIds] = useState<Record<string, boolean>>({});

  // Series visibility toggles
  const [layers, setLayers] = useState({
    rootZone: true,
    historicalMean: true,
    recharge: true,
    optimalBand: true,
  });

  // Brush zoom window state
  const [brushWindow, setBrushWindow] = useState<{ startIndex: number; endIndex: number } | null>(
    null
  );

  // Live probe telemetry polling (updates latest 30cm reading with micro-fluctuations)
  useEffect(() => {
    if (!isLiveStreaming) return;

    const timer = setInterval(() => {
      setProfiles((prevProfiles) =>
        prevProfiles.map((profile) => {
          if (profile.parcelId === 'ALL_BASIN') return profile;
          const pts = [...profile.points];
          const lastIdx = pts.length - 1;
          const latest = pts[lastIdx];

          // Realistic ThetaProbe micro-noise +/- 0.002 m3/m3
          const delta = (Math.random() - 0.48) * 0.002;
          const nextVwc = Number(
            Math.max(0.085, Math.min(0.295, latest.rootZoneVwc + delta)).toFixed(3)
          );
          const drynessRatio = Math.max(0, (0.28 - nextVwc) / 0.2);
          const nextKpa = -Math.round(12 + Math.pow(drynessRatio, 1.8) * 145);

          pts[lastIdx] = {
            ...latest,
            rootZoneVwc: nextVwc,
            rootZonePct: Number((nextVwc * 100).toFixed(1)),
            matricPotentialKpa: nextKpa,
            status:
              nextVwc < 0.13
                ? 'critical_deficit'
                : nextVwc < 0.16
                ? 'moderate_deficit'
                : nextVwc > 0.26
                ? 'surplus'
                : 'optimal',
          };

          return { ...profile, points: pts };
        })
      );

      // Re-sync ALL_BASIN aggregate after individual ticks
      setProfiles((prevProfiles) => {
        const singles = prevProfiles.filter((p) => p.parcelId !== 'ALL_BASIN');
        const agg = prevProfiles.find((p) => p.parcelId === 'ALL_BASIN');
        if (!agg || singles.length === 0) return prevProfiles;

        const pts = [...agg.points];
        const lastIdx = pts.length - 1;
        const meanVwc = Number(
          (
            singles.reduce((sum, p) => sum + p.points[lastIdx].rootZoneVwc, 0) / singles.length
          ).toFixed(3)
        );
        const meanKpa = Math.round(
          singles.reduce((sum, p) => sum + p.points[lastIdx].matricPotentialKpa, 0) / singles.length
        );

        pts[lastIdx] = {
          ...pts[lastIdx],
          rootZoneVwc: meanVwc,
          rootZonePct: Number((meanVwc * 100).toFixed(1)),
          matricPotentialKpa: meanKpa,
          status:
            meanVwc < 0.13
              ? 'critical_deficit'
              : meanVwc < 0.16
              ? 'moderate_deficit'
              : meanVwc > 0.26
              ? 'surplus'
              : 'optimal',
        };

        return prevProfiles.map((p) => (p.parcelId === 'ALL_BASIN' ? { ...agg, points: pts } : p));
      });

      setLastTickTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 3200);

    return () => clearInterval(timer);
  }, [isLiveStreaming]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.parcelId === selectedParcelId) || profiles[0],
    [profiles, selectedParcelId]
  );

  // Slice points based on selected window range (30D / 14D / 7D)
  const rangedPoints = useMemo(() => {
    const pts = activeProfile.points;
    if (windowRange === '7D') return pts.slice(-7);
    if (windowRange === '14D') return pts.slice(-14);
    return pts;
  }, [activeProfile.points, windowRange]);

  // Reset brush window whenever range or parcel changes
  const handleRangeChange = (range: WindowRange) => {
    setWindowRange(range);
    setBrushWindow(null);
  };

  const handleParcelChange = (parcelId: string) => {
    setSelectedParcelId(parcelId);
    setBrushWindow(null);
  };

  // Points currently visible inside Brush selection (for dynamic KPI stats)
  const visibleSlice = useMemo(() => {
    if (!brushWindow) return rangedPoints;
    const start = Math.max(0, brushWindow.startIndex);
    const end = Math.min(rangedPoints.length - 1, brushWindow.endIndex);
    if (end <= start) return rangedPoints;
    return rangedPoints.slice(start, end + 1);
  }, [rangedPoints, brushWindow]);

  // Transform points for active unit (m3/m3 vs %)
  const chartData = useMemo(() => {
    return rangedPoints.map((pt) => ({
      ...pt,
      displayRootZone: unit === 'vwc' ? pt.rootZoneVwc : pt.rootZonePct,
      displayHistoricalMean: unit === 'vwc' ? pt.historicalMeanVwc : pt.historicalMeanPct,
    }));
  }, [rangedPoints, unit]);

  // Dynamic KPIs computed over visibleSlice
  const kpiStats = useMemo(() => {
    const latest = visibleSlice[visibleSlice.length - 1];
    const first = visibleSlice[0];
    const avgVwc =
      visibleSlice.reduce((sum, pt) => sum + pt.rootZoneVwc, 0) / visibleSlice.length;
    const minVwc = Math.min(...visibleSlice.map((pt) => pt.rootZoneVwc));
    const maxVwc = Math.max(...visibleSlice.map((pt) => pt.rootZoneVwc));
    const optimalDays = visibleSlice.filter(
      (pt) => pt.rootZoneVwc >= 0.16 && pt.rootZoneVwc <= 0.26
    ).length;
    const totalRecharge = visibleSlice.reduce((sum, pt) => sum + pt.irrigationOrRainMm, 0);
    const periodDelta = latest.rootZoneVwc - first.rootZoneVwc;

    return {
      latest,
      avgVwc: Number(avgVwc.toFixed(3)),
      minVwc: Number(minVwc.toFixed(3)),
      maxVwc: Number(maxVwc.toFixed(3)),
      optimalDays,
      totalDays: visibleSlice.length,
      totalRecharge: Number(totalRecharge.toFixed(1)),
      periodDelta: Number(periodDelta.toFixed(3)),
    };
  }, [visibleSlice]);

  // Simulate 15mm supplemental drip irrigation pulse on today's reading
  const handleSimulateIrrigation = useCallback(() => {
    if (selectedParcelId === 'ALL_BASIN') return;
    setProfiles((prev) =>
      prev.map((profile) => {
        if (profile.parcelId !== selectedParcelId) return profile;
        const pts = [...profile.points];
        const lastIdx = pts.length - 1;
        const latest = pts[lastIdx];
        const boostedVwc = Number(Math.min(0.265, latest.rootZoneVwc + 0.042).toFixed(3));
        const drynessRatio = Math.max(0, (0.28 - boostedVwc) / 0.2);

        pts[lastIdx] = {
          ...latest,
          rootZoneVwc: boostedVwc,
          rootZonePct: Number((boostedVwc * 100).toFixed(1)),
          irrigationOrRainMm: Number((latest.irrigationOrRainMm + 15.0).toFixed(1)),
          matricPotentialKpa: -Math.round(12 + Math.pow(drynessRatio, 1.8) * 145),
          status:
            boostedVwc < 0.13
              ? 'critical_deficit'
              : boostedVwc < 0.16
              ? 'moderate_deficit'
              : boostedVwc > 0.26
              ? 'surplus'
              : 'optimal',
        };
        return { ...profile, points: pts };
      })
    );
    setIrrigationAppliedIds((prev) => ({ ...prev, [selectedParcelId]: true }));
  }, [selectedParcelId]);

  const handleResetTelemetry = useCallback(() => {
    setProfiles(buildRootZoneProbeProfiles());
    setIrrigationAppliedIds({});
    setBrushWindow(null);
  }, []);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const formatMetric = (vwcValue: number) =>
    unit === 'vwc' ? `${vwcValue.toFixed(3)} m³/m³` : `${(vwcValue * 100).toFixed(1)}%`;

  const currentStatusBadge = useMemo(() => {
    const vwc = kpiStats.latest.rootZoneVwc;
    if (vwc < 0.13) {
      return {
        label: 'Critical Deficit',
        classes: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500',
      };
    }
    if (vwc < 0.16) {
      return {
        label: 'Moisture Stress',
        classes: 'bg-amber-50 text-amber-800 border-amber-200',
        dot: 'bg-amber-500',
      };
    }
    if (vwc > 0.26) {
      return {
        label: 'Surplus Saturation',
        classes: 'bg-sky-50 text-sky-800 border-sky-200',
        dot: 'bg-sky-500',
      };
    }
    return {
      label: 'Optimal Root-Zone',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
    };
  }, [kpiStats.latest.rootZoneVwc]);

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveStreaming ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
              ></span>
              {isLiveStreaming ? 'Live 30cm Probe Telemetry' : 'Telemetry Paused'}
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Probe: {activeProfile.probeId} • {activeProfile.depthLabel}
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              Tick: {lastTickTime}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Root-Zone Soil Moisture Telemetry (Past 30 Days)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
            Dynamic 30-day time-series tracking 30cm active root-zone volumetric water content,
            5-year district baseline, matric suction tension, and Khadin/drip recharge events.
          </p>
        </div>

        {/* Live Polling & Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsLiveStreaming((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isLiveStreaming
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs hover:bg-emerald-700'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {isLiveStreaming ? 'pause_circle' : 'play_circle'}
            </span>
            <span>{isLiveStreaming ? 'Live Stream: ON' : 'Resume Live Feed'}</span>
          </button>

          {selectedParcelId !== 'ALL_BASIN' && (
            <button
              onClick={handleSimulateIrrigation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-all cursor-pointer"
              title="Simulate a 15mm supplemental drip irrigation pulse on today's root-zone reading"
            >
              <span className="material-symbols-outlined text-[16px]">water_drop</span>
              <span>
                {irrigationAppliedIds[selectedParcelId]
                  ? '+15mm Pulse Applied'
                  : 'Simulate 15mm Drip'}
              </span>
            </button>
          )}

          {(Object.keys(irrigationAppliedIds).length > 0 || brushWindow !== null) && (
            <button
              onClick={handleResetTelemetry}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">restart_alt</span>
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Parcel Probe Selector Strip */}
      <div className="mb-5">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-emerald-600">sensors</span>
            Select Monitored Farmland Probe (30cm Root-Zone):
          </span>
          <span className="text-[11px] text-slate-400">
            {activeProfile.farmerName} • {activeProfile.soilType}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {profiles.map((p) => {
            const isSelected = p.parcelId === selectedParcelId;
            const latestVal = p.points[p.points.length - 1].rootZoneVwc;
            const dotColor =
              latestVal < 0.13
                ? 'bg-rose-500'
                : latestVal < 0.16
                ? 'bg-amber-500'
                : 'bg-emerald-500';

            return (
              <button
                key={p.parcelId}
                onClick={() => handleParcelChange(p.parcelId)}
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50/90 border-emerald-500 shadow-xs ring-1 ring-emerald-500/30'
                    : 'bg-slate-50/70 hover:bg-slate-100/80 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[11px] font-semibold text-slate-800 truncate">
                    {p.shortLabel}
                  </span>
                  <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`}></span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                    {formatMetric(latestVal)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {p.parcelId === 'ALL_BASIN' ? '5x' : p.parcelId.split('-').slice(-1)[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Period KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-medium text-slate-500">
              Latest 30cm Root-Zone VWC
            </span>
            <span
              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border flex items-center gap-1 ${currentStatusBadge.classes}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${currentStatusBadge.dot}`}></span>
              {currentStatusBadge.label}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900 font-mono tabular-nums">
              {unit === 'vwc'
                ? kpiStats.latest.rootZoneVwc.toFixed(3)
                : kpiStats.latest.rootZonePct.toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">{unit === 'vwc' ? 'm³/m³' : '% VWC'}</span>
          </div>
          <div className="text-[11px] mt-1 flex items-center justify-between text-slate-500">
            <span>{kpiStats.totalDays}-Day Net Shift:</span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                kpiStats.periodDelta >= 0 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {kpiStats.periodDelta >= 0 ? '+' : ''}
              {unit === 'vwc'
                ? kpiStats.periodDelta.toFixed(3)
                : (kpiStats.periodDelta * 100).toFixed(1)}
              {unit === 'vwc' ? '' : '%'}
            </span>
          </div>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
          <span className="text-[11px] font-medium text-slate-500 block mb-1">
            Period Mean &amp; Spread
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-slate-900 font-mono tabular-nums">
              {unit === 'vwc' ? kpiStats.avgVwc.toFixed(3) : (kpiStats.avgVwc * 100).toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">{unit === 'vwc' ? 'm³/m³ avg' : '% avg'}</span>
          </div>
          <div className="text-[11px] mt-1 text-slate-500 flex items-center justify-between">
            <span>Min / Max:</span>
            <span className="font-mono font-medium text-slate-700 tabular-nums">
              {unit === 'vwc'
                ? `${kpiStats.minVwc.toFixed(3)} – ${kpiStats.maxVwc.toFixed(3)}`
                : `${(kpiStats.minVwc * 100).toFixed(1)}% – ${(kpiStats.maxVwc * 100).toFixed(1)}%`}
            </span>
          </div>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
          <span className="text-[11px] font-medium text-slate-500 block mb-1">
            Soil Suction &amp; Temp (30cm)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-sky-700 font-mono tabular-nums">
              {kpiStats.latest.matricPotentialKpa}
            </span>
            <span className="text-xs text-slate-500">kPa</span>
            <span className="text-xs text-slate-300">|</span>
            <span className="text-sm font-bold text-amber-700 font-mono tabular-nums">
              {kpiStats.latest.soilTempC}°C
            </span>
          </div>
          <div className="text-[11px] mt-1 text-slate-500 flex items-center justify-between">
            <span>Daily Crop ETc Loss:</span>
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              {kpiStats.latest.evapotranspirationMm} mm/day
            </span>
          </div>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
          <span className="text-[11px] font-medium text-slate-500 block mb-1">
            Optimal Zone Compliance
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-emerald-700 font-mono tabular-nums">
              {kpiStats.optimalDays}/{kpiStats.totalDays}
            </span>
            <span className="text-xs text-slate-500">days in band</span>
          </div>
          <div className="text-[11px] mt-1 text-slate-500 flex items-center justify-between">
            <span>Total Recharge Pulse:</span>
            <span className="font-mono font-semibold text-sky-700 tabular-nums">
              {kpiStats.totalRecharge} mm
            </span>
          </div>
        </div>
      </div>

      {/* Controls Toolbar: Window Range + Unit + Layer Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Range Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            {(
              [
                { id: '30D', label: '30 Days' },
                { id: '14D', label: '14 Days' },
                { id: '7D', label: '7 Days' },
              ] as { id: WindowRange; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleRangeChange(opt.id)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all cursor-pointer ${
                  windowRange === opt.id
                    ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Unit Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setUnit('vwc')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all cursor-pointer ${
                unit === 'vwc'
                  ? 'bg-white text-slate-900 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              m³/m³
            </button>
            <button
              onClick={() => setUnit('pct')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all cursor-pointer ${
                unit === 'pct'
                  ? 'bg-white text-slate-900 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              % Vol
            </button>
          </div>
        </div>

        {/* Layer Visibility Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => toggleLayer('rootZone')}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-all cursor-pointer ${
              layers.rootZone
                ? 'bg-emerald-50 text-emerald-800 font-semibold border-emerald-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Root-Zone (30cm)</span>
          </button>

          <button
            onClick={() => toggleLayer('historicalMean')}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-all cursor-pointer ${
              layers.historicalMean
                ? 'bg-indigo-50 text-indigo-800 font-semibold border-indigo-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            <span>5-Yr Mean</span>
          </button>

          <button
            onClick={() => toggleLayer('recharge')}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-all cursor-pointer ${
              layers.recharge
                ? 'bg-sky-50 text-sky-800 font-semibold border-sky-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-sky-500"></span>
            <span>Rain / Drip (mm)</span>
          </button>

          <button
            onClick={() => toggleLayer('optimalBand')}
            className={`px-2.5 py-1 rounded flex items-center gap-1.5 border transition-all cursor-pointer ${
              layers.optimalBand
                ? 'bg-emerald-50/70 text-emerald-700 font-semibold border-emerald-200'
                : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-sm bg-emerald-400/60 border border-emerald-600"></span>
            <span>Optimal Band</span>
          </button>
        </div>
      </div>

      {/* Main Recharts Time-Series Graph */}
      <div className="w-full h-88 pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 12, right: 18, left: -6, bottom: 8 }}
          >
            <defs>
              <linearGradient id="rootZoneAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />

            <XAxis
              dataKey="date"
              tickLine={false}
              stroke="#94a3b8"
              fontSize={11}
              tickMargin={8}
              minTickGap={16}
            />

            {/* Primary YAxis: Root-Zone Volumetric Water Content */}
            <YAxis
              yAxisId="moisture"
              domain={unit === 'vwc' ? [0.06, 0.31] : [6, 31]}
              tickLine={false}
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(val: number) =>
                unit === 'vwc' ? val.toFixed(2) : `${val.toFixed(0)}%`
              }
              label={{
                value: unit === 'vwc' ? 'Root-Zone VWC (m³/m³)' : 'Volumetric Moisture (%)',
                angle: -90,
                position: 'insideLeft',
                offset: 14,
                style: { fontSize: 10, fill: '#64748b' },
              }}
            />

            {/* Secondary YAxis: Irrigation / Rainfall (mm) */}
            <YAxis
              yAxisId="recharge"
              orientation="right"
              domain={[0, 35]}
              tickLine={false}
              stroke="#7dd3fc"
              fontSize={10}
              tickFormatter={(val: number) => `${val}mm`}
            />

            <Tooltip content={<TelemetryTooltip unit={unit} />} />

            {/* Optimal Cropping Moisture Band (0.16 - 0.26 m3/m3) */}
            {layers.optimalBand && (
              <ReferenceArea
                yAxisId="moisture"
                y1={unit === 'vwc' ? 0.16 : 16}
                y2={unit === 'vwc' ? 0.26 : 26}
                fill="#10b981"
                fillOpacity={0.07}
                strokeOpacity={0}
              />
            )}

            {/* Stress Floor Reference Line */}
            <ReferenceLine
              yAxisId="moisture"
              y={unit === 'vwc' ? 0.16 : 16}
              stroke="#d97706"
              strokeDasharray="4 4"
              strokeWidth={1.25}
              label={{
                value: unit === 'vwc' ? 'Stress Floor (0.16)' : 'Stress Floor (16%)',
                position: 'insideTopRight',
                fill: '#b45309',
                fontSize: 10,
              }}
            />

            {/* Critical Wilting Point Reference Line */}
            <ReferenceLine
              yAxisId="moisture"
              y={unit === 'vwc' ? 0.1 : 10}
              stroke="#e11d48"
              strokeDasharray="3 3"
              strokeWidth={1.25}
              label={{
                value: unit === 'vwc' ? 'Wilting Point (0.10)' : 'Wilting Point (10%)',
                position: 'insideBottomRight',
                fill: '#be123c',
                fontSize: 10,
              }}
            />

            {/* Rain / Supplemental Drip Bars */}
            {layers.recharge && (
              <Bar
                yAxisId="recharge"
                dataKey="irrigationOrRainMm"
                name="Rain / Drip Pulse (mm)"
                fill="#38bdf8"
                opacity={0.55}
                radius={[4, 4, 0, 0]}
                barSize={10}
              />
            )}

            {/* 5-Year District Historical Baseline */}
            {layers.historicalMean && (
              <Line
                yAxisId="moisture"
                type="monotone"
                dataKey="displayHistoricalMean"
                name="5-Yr District Baseline"
                stroke="#6366f1"
                strokeWidth={1.75}
                strokeDasharray="5 4"
                dot={false}
                activeDot={{ r: 4, fill: '#6366f1' }}
              />
            )}

            {/* Primary 30cm Root-Zone Area + Line */}
            {layers.rootZone && (
              <Area
                yAxisId="moisture"
                type="monotone"
                dataKey="displayRootZone"
                name="Root-Zone Active (30cm)"
                stroke="#059669"
                strokeWidth={2.75}
                fill="url(#rootZoneAreaFill)"
                dot={{ r: 2, fill: '#059669', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            )}

            {/* Interactive Time-Series Scrubber Brush */}
            {chartData.length > 7 && (
              <Brush
                dataKey="date"
                height={24}
                stroke="#059669"
                fill="#f8fafc"
                travellerWidth={8}
                startIndex={brushWindow?.startIndex}
                endIndex={brushWindow?.endIndex}
                onChange={(range) => {
                  if (
                    range &&
                    typeof range.startIndex === 'number' &&
                    typeof range.endIndex === 'number'
                  ) {
                    setBrushWindow({
                      startIndex: range.startIndex,
                      endIndex: range.endIndex,
                    });
                  }
                }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Metadata & Action Prompt */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Sensor: CAZRI ML3 ThetaProbe @ 30cm</span>
          </span>
          <span className="text-slate-300 hidden sm:inline">|</span>
          <span className="font-mono text-slate-500">
            LoRaWAN Battery: {activeProfile.batteryPct}% • RSSI: {activeProfile.signalDbm} dBm
          </span>
          <span className="text-slate-300 hidden md:inline">|</span>
          <span className="text-slate-400">Drag bottom scrubber handles to zoom into any date slice</span>
        </div>

        {kpiStats.latest.rootZoneVwc < 0.16 && onOpenBroadcast && (
          <button
            onClick={onOpenBroadcast}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]">campaign</span>
            <span>Dispatch Irrigation Alert to {activeProfile.farmerName}</span>
          </button>
        )}
      </div>
    </div>
  );
};

interface CustomTooltipPayload {
  payload: RootZoneTelemetryPoint;
}

interface TelemetryTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayload[];
  unit: MoistureUnit;
}

const TelemetryTooltip: React.FC<TelemetryTooltipProps> = ({ active, payload, unit }) => {
  if (!active || !payload || !payload.length) return null;

  const pt = payload[0].payload;
  const diffFromMean = pt.rootZoneVwc - pt.historicalMeanVwc;

  const statusLabel =
    pt.status === 'critical_deficit'
      ? { text: 'Critical Deficit', cls: 'bg-rose-50 text-rose-700 border-rose-200' }
      : pt.status === 'moderate_deficit'
      ? { text: 'Moderate Stress', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
      : pt.status === 'surplus'
      ? { text: 'Surplus Moisture', cls: 'bg-sky-50 text-sky-700 border-sky-200' }
      : { text: 'Optimal Band', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };

  return (
    <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-xl border border-slate-200 shadow-lg text-xs min-w-[240px]">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100">
        <div>
          <span className="font-bold text-slate-900 block">{pt.date}</span>
          <span className="text-[10px] font-mono text-slate-400">
            Day {pt.dayIndex} of 30 • {pt.isoDate}
          </span>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${statusLabel.cls}`}>
          {statusLabel.text}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-slate-600 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            Root-Zone (30cm):
          </span>
          <span className="font-mono font-bold text-slate-900 tabular-nums">
            {unit === 'vwc' ? `${pt.rootZoneVwc.toFixed(3)} m³/m³` : `${pt.rootZonePct.toFixed(1)}%`}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-600 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            5-Yr District Mean:
          </span>
          <span className="font-mono font-semibold text-slate-700 tabular-nums">
            {unit === 'vwc'
              ? `${pt.historicalMeanVwc.toFixed(3)} m³/m³`
              : `${pt.historicalMeanPct.toFixed(1)}%`}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-500">Anomaly vs. Mean:</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              diffFromMean >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {diffFromMean >= 0 ? '+' : ''}
            {unit === 'vwc'
              ? `${diffFromMean.toFixed(3)} m³/m³`
              : `${(diffFromMean * 100).toFixed(1)}%`}
          </span>
        </div>

        <div className="pt-1.5 mt-1.5 border-t border-slate-100 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Tension:</span>
            <span className="font-mono font-semibold text-sky-700">{pt.matricPotentialKpa} kPa</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Soil Temp:</span>
            <span className="font-mono font-semibold text-amber-700">{pt.soilTempC}°C</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Crop ETc:</span>
            <span className="font-mono text-slate-700">{pt.evapotranspirationMm} mm</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Recharge:</span>
            <span className="font-mono font-semibold text-sky-600">
              {pt.irrigationOrRainMm > 0 ? `+${pt.irrigationOrRainMm} mm` : '0 mm'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
