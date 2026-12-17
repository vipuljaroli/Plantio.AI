import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import {
  PARCEL_SOIL_NUTRIENTS,
  SOIL_NUTRIENT_AXES,
  evaluateNutrientDeficiencies,
} from '../../data/soilNutrientData';
import { ParcelSoilNutrientProfile, SoilNutrientKey } from '../../types';

interface SoilNutrientRadarCardProps {
  onOpenBroadcast?: () => void;
}

const DEFAULT_PARCEL_IDS = ['RAJ-JSL-KH-09823', 'RAJ-JSL-LT-07821'];

function getRawDisplayValue(parcel: ParcelSoilNutrientProfile, key: SoilNutrientKey): string {
  switch (key) {
    case 'nitrogen':
      return `${parcel.nitrogenKgHa} kg/ha`;
    case 'phosphorus':
      return `${parcel.phosphorusKgHa} kg/ha`;
    case 'potassium':
      return `${parcel.potassiumKgHa} kg/ha`;
    case 'ph':
      return `${parcel.soilPh.toFixed(1)} pH`;
    case 'organicCarbon':
      return `${parcel.organicCarbonPct.toFixed(2)}%`;
  }
}

export const SoilNutrientRadarCard: React.FC<SoilNutrientRadarCardProps> = ({
  onOpenBroadcast,
}) => {
  const [selectedParcelIds, setSelectedParcelIds] = useState<string[]>(DEFAULT_PARCEL_IDS);
  const [showTargetBand, setShowTargetBand] = useState<boolean>(true);
  const [focusedParcelId, setFocusedParcelId] = useState<string>(DEFAULT_PARCEL_IDS[1]);

  const activeParcels = useMemo(
    () => PARCEL_SOIL_NUTRIENTS.filter((p) => selectedParcelIds.includes(p.parcelId)),
    [selectedParcelIds]
  );

  const focusedParcel = useMemo(() => {
    const inSelected = activeParcels.find((p) => p.parcelId === focusedParcelId);
    if (inSelected) return inSelected;
    if (activeParcels.length > 0) return activeParcels[0];
    return PARCEL_SOIL_NUTRIENTS[0];
  }, [activeParcels, focusedParcelId]);

  const toggleParcel = (parcelId: string) => {
    setSelectedParcelIds((prev) => {
      const exists = prev.includes(parcelId);
      if (exists) {
        const next = prev.filter((id) => id !== parcelId);
        if (focusedParcelId === parcelId && next.length > 0) {
          setFocusedParcelId(next[0]);
        }
        return next;
      }
      setFocusedParcelId(parcelId);
      return [...prev, parcelId];
    });
  };

  const handleSelectAll = () => {
    setSelectedParcelIds(PARCEL_SOIL_NUTRIENTS.map((p) => p.parcelId));
  };

  const handleRestoreDefaults = () => {
    setSelectedParcelIds(DEFAULT_PARCEL_IDS);
    setFocusedParcelId(DEFAULT_PARCEL_IDS[1]);
    setShowTargetBand(true);
  };

  // Build Recharts radar dataset: one row per nutrient axis
  const radarData = useMemo(() => {
    return SOIL_NUTRIENT_AXES.map((axis) => {
      const row: Record<string, string | number> = {
        axisKey: axis.key,
        axisLabel: axis.axisLabel,
        shortCode: axis.shortCode,
        idealTarget: axis.idealTargetScore,
        idealRangeLabel: axis.idealRangeLabel,
      };
      PARCEL_SOIL_NUTRIENTS.forEach((p) => {
        row[p.parcelId] = p.scores[axis.key];
      });
      return row;
    });
  }, []);

  const deficiencyTips = useMemo(
    () => evaluateNutrientDeficiencies(focusedParcel),
    [focusedParcel]
  );

  const actionTips = useMemo(
    () => deficiencyTips.filter((t) => t.severity !== 'Balanced'),
    [deficiencyTips]
  );

  const fertilityStatusLabel =
    focusedParcel.overallFertilityStatus === 'Optimal'
      ? { text: '● Optimal Balance', cls: 'text-emerald-700' }
      : focusedParcel.overallFertilityStatus === 'Moderate Imbalance'
      ? { text: '▲ Moderate Imbalance', cls: 'text-amber-700' }
      : { text: '✖ Nutrient Deficit', cls: 'text-rose-700' };

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
            <span className="font-medium text-emerald-700">Soil Health Card Telemetry</span>
            <span aria-hidden="true">·</span>
            <span>ICAR-CAZRI Jaisalmer Basin</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">5-Axis Sufficiency Index (0–100)</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Soil Nutrient Distribution Across Parcels (NPK, pH &amp; Organic Carbon)
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-3xl leading-relaxed">
            Compare Nitrogen, Phosphorus, Potassium, Soil pH balance, and Organic Carbon sufficiency
            across monitored farmland parcels against the ideal agronomic target envelope.
          </p>
        </div>

        {/* Target Band & Quick Comparison Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowTargetBand((prev) => !prev)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
              showTargetBand
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-xs border ${
                showTargetBand
                  ? 'bg-emerald-500/30 border-emerald-600'
                  : 'bg-slate-100 border-slate-400'
              }`}
            ></span>
            <span>Ideal Target Band</span>
          </button>

          <button
            type="button"
            onClick={
              selectedParcelIds.length === PARCEL_SOIL_NUTRIENTS.length
                ? handleRestoreDefaults
                : handleSelectAll
            }
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {selectedParcelIds.length === PARCEL_SOIL_NUTRIENTS.length
              ? 'Reset Comparison'
              : 'Overlay All 5 Parcels'}
          </button>
        </div>
      </div>

      {/* Parcel Overlay Toggle Bar */}
      <div className="py-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-slate-700">
            Parcel Polygon Overlays ({selectedParcelIds.length} of {PARCEL_SOIL_NUTRIENTS.length}{' '}
            active)
          </span>
          <span className="text-xs text-slate-400">
            Toggle parcels to compare nutrient profiles on the radar
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PARCEL_SOIL_NUTRIENTS.map((parcel) => {
            const isSelected = selectedParcelIds.includes(parcel.parcelId);
            return (
              <button
                key={parcel.parcelId}
                type="button"
                onClick={() => toggleParcel(parcel.parcelId)}
                className={`px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: parcel.color }}
                ></span>
                <span className="font-medium">{parcel.shortLabel}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isSelected ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {parcel.nitrogenKgHa}/{parcel.phosphorusKgHa.toFixed(0)}/{parcel.potassiumKgHa}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric 12-Column Split: 7 Cols Radar Canvas | 5 Cols Breakdown & Deficiency Tips */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-5 items-stretch">
        {/* Left 7 Columns: Recharts Radar Visualization */}
        <div className="xl:col-span-7 flex flex-col justify-between">
          {activeParcels.length === 0 && !showTargetBand ? (
            <div className="h-[380px] rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center p-6 text-center">
              <span className="material-symbols-outlined text-slate-400 text-[34px] mb-2">
                radar
              </span>
              <p className="text-sm font-semibold text-slate-800">
                No farmland parcels selected for radar overlay
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Enable one or more parcels above, or restore the default comparison pair to inspect
                NPK, pH, and Organic Carbon balance.
              </p>
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
              >
                Restore Default Parcels
              </button>
            </div>
          ) : (
            <div className="w-full h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarData}>
                  <PolarGrid stroke="#cbd5e1" gridType="polygon" />
                  <PolarAngleAxis
                    dataKey="axisLabel"
                    tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tickCount={5}
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={false}
                  />

                  {showTargetBand && (
                    <Radar
                      name="Ideal Target Band"
                      dataKey="idealTarget"
                      stroke="#10B981"
                      strokeWidth={1.75}
                      strokeDasharray="5 4"
                      fill="#10B981"
                      fillOpacity={0.11}
                      isAnimationActive={false}
                    />
                  )}

                  {activeParcels.map((parcel) => (
                    <Radar
                      key={parcel.parcelId}
                      name={parcel.shortLabel}
                      dataKey={parcel.parcelId}
                      stroke={parcel.color}
                      strokeWidth={parcel.parcelId === focusedParcel.parcelId ? 2.75 : 2}
                      fill={parcel.color}
                      fillOpacity={parcel.parcelId === focusedParcel.parcelId ? 0.2 : 0.12}
                      dot={{ r: 3, fill: parcel.color, strokeWidth: 0 }}
                      isAnimationActive={false}
                    />
                  ))}

                  <Tooltip
                    content={
                      <NutrientRadarTooltip
                        activeParcels={activeParcels}
                        showTargetBand={showTargetBand}
                      />
                    }
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Clean Radar Legend Footer */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-4">
              {showTargetBand && (
                <div className="flex items-center gap-1.5">
                  <span className="w-4 border-t-2 border-dashed border-emerald-500"></span>
                  <span className="text-slate-700 font-medium">Ideal Crop Target</span>
                </div>
              )}
              {activeParcels.map((parcel) => (
                <button
                  key={parcel.parcelId}
                  type="button"
                  onClick={() => setFocusedParcelId(parcel.parcelId)}
                  className={`flex items-center gap-1.5 cursor-pointer transition-opacity ${
                    parcel.parcelId === focusedParcel.parcelId
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: parcel.color }}
                  ></span>
                  <span>{parcel.shortLabel}</span>
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              Normalized Sufficiency (0–100) · Ideal ≥ 75
            </span>
          </div>
        </div>

        {/* Right 5 Columns: Raw Nutrient Breakdown & Fertilizer Deficiency Tips */}
        <div className="xl:col-span-5 flex flex-col justify-between border-t xl:border-t-0 xl:border-l border-slate-100 pt-5 xl:pt-0 xl:pl-6">
          <div>
            {/* Focused Parcel Selector Tabs */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-700">
                Inspect Parcel Prescription
              </span>
              <span className={`text-xs font-semibold ${fertilityStatusLabel.cls}`}>
                {fertilityStatusLabel.text}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg mb-4">
              {(activeParcels.length > 0 ? activeParcels : PARCEL_SOIL_NUTRIENTS).map((p) => {
                const isFocused = p.parcelId === focusedParcel.parcelId;
                return (
                  <button
                    key={p.parcelId}
                    type="button"
                    onClick={() => setFocusedParcelId(p.parcelId)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isFocused
                        ? 'bg-white text-slate-900 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {p.village}
                  </button>
                );
              })}
            </div>

            {/* Quiet Unboxed Sample Metadata */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 pb-3 mb-3 border-b border-slate-100">
              <span className="font-semibold text-slate-800">{focusedParcel.farmerName}</span>
              <span aria-hidden="true">·</span>
              <span>{focusedParcel.crop}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{focusedParcel.labSampleId}</span>
              <span aria-hidden="true">·</span>
              <span>{focusedParcel.sampleDate}</span>
            </div>

            {/* 5-Axis Nutrient Breakdown Table */}
            <div className="overflow-x-auto mb-5">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[11px] text-slate-400 border-b border-slate-100">
                    <th className="pb-2 font-medium">Nutrient</th>
                    <th className="pb-2 font-medium text-right">Measured</th>
                    <th className="pb-2 font-medium text-right">Index</th>
                    <th className="pb-2 font-medium text-right">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deficiencyTips.map((tip) => {
                    const statusCls =
                      tip.severity === 'Critical'
                        ? 'text-rose-700 font-semibold'
                        : tip.severity === 'Low'
                        ? 'text-amber-700 font-semibold'
                        : 'text-emerald-700 font-medium';
                    const statusPrefix =
                      tip.severity === 'Critical'
                        ? '✖ '
                        : tip.severity === 'Low'
                        ? '▲ '
                        : '● ';

                    return (
                      <tr key={tip.nutrientKey} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-2 font-medium text-slate-800">{tip.nutrientLabel}</td>
                        <td className="py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {tip.observedDisplay}
                        </td>
                        <td className="py-2 text-right font-mono text-slate-600 tabular-nums">
                          {tip.sufficiencyScore}/100
                        </td>
                        <td className={`py-2 text-right whitespace-nowrap ${statusCls}`}>
                          {statusPrefix}
                          {tip.severity}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Fertilizer Deficiency & Remediation Tips */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Fertilizer Deficiency &amp; Remediation Tips
                </h3>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {actionTips.length === 0
                    ? 'All 5 metrics optimal'
                    : `${actionTips.length} action${actionTips.length > 1 ? 's' : ''} flagged`}
                </span>
              </div>

              {actionTips.length === 0 ? (
                <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/40 text-xs text-slate-700 leading-relaxed">
                  <div className="font-semibold text-emerald-800 mb-1">
                    Balanced Soil Health Profile
                  </div>
                  <p className="text-slate-600">
                    All macronutrients (N, P, K), pH balance, and Organic Carbon meet ICAR-CAZRI
                    thresholds for {focusedParcel.crop}. Continue residue mulching and scheduled
                    bio-inoculants.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[210px] overflow-y-auto pr-1">
                  {actionTips.map((tip) => (
                    <div
                      key={tip.nutrientKey}
                      className={`p-3 rounded-lg border text-xs ${
                        tip.severity === 'Critical'
                          ? 'bg-rose-50/40 border-rose-200'
                          : 'bg-amber-50/40 border-amber-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-slate-900">{tip.amendmentTitle}</span>
                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap ${
                            tip.severity === 'Critical' ? 'text-rose-700' : 'text-amber-800'
                          }`}
                        >
                          {tip.nutrientLabel} · {tip.severity}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{tip.dosageGuidance}</p>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Target: {tip.targetDisplay}</span>
                        <span className="font-medium text-slate-700">{tip.timingNote}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Bar */}
          {onOpenBroadcast && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 truncate">
                {focusedParcel.soilTexture}
              </span>
              <button
                type="button"
                onClick={onOpenBroadcast}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[15px]">campaign</span>
                <span>Send Advisory to {focusedParcel.farmerName}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

interface RadarTooltipRow {
  axisKey: SoilNutrientKey;
  axisLabel: string;
  idealTarget: number;
  idealRangeLabel: string;
}

interface RadarTooltipPayloadItem {
  payload: RadarTooltipRow;
}

interface NutrientRadarTooltipProps {
  active?: boolean;
  payload?: RadarTooltipPayloadItem[];
  activeParcels: ParcelSoilNutrientProfile[];
  showTargetBand: boolean;
}

const NutrientRadarTooltip: React.FC<NutrientRadarTooltipProps> = ({
  active,
  payload,
  activeParcels,
  showTargetBand,
}) => {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;

  return (
    <div className="bg-white/95 backdrop-blur-sm p-3.5 rounded-lg border border-slate-200 shadow-md text-xs min-w-[245px]">
      <div className="pb-2 mb-2 border-b border-slate-100 flex items-center justify-between gap-3">
        <span className="font-bold text-slate-900">{row.axisLabel}</span>
        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
          Target: {row.idealRangeLabel}
        </span>
      </div>

      <div className="space-y-1.5">
        {showTargetBand && (
          <div className="flex items-center justify-between gap-3 text-emerald-700">
            <span className="font-medium">Ideal Target Score</span>
            <span className="font-mono font-semibold tabular-nums">{row.idealTarget}/100</span>
          </div>
        )}

        {activeParcels.map((parcel) => {
          const score = parcel.scores[row.axisKey];
          const raw = getRawDisplayValue(parcel, row.axisKey);
          return (
            <div key={parcel.parcelId} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: parcel.color }}
                ></span>
                <span className="text-slate-700 truncate">{parcel.shortLabel}</span>
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
                <span className="font-semibold text-slate-900">{raw}</span>
                <span className="text-[11px] text-slate-400">({score})</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
