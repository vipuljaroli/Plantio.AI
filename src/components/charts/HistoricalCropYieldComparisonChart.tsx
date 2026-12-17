import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { HISTORICAL_CROP_YIELDS_5YEARS } from '../../data/mockData';

export const HistoricalCropYieldComparisonChart: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grouped_bar' | 'trend_line' | 'rainfall_correlation'>('grouped_bar');
  const [visibleCrops, setVisibleCrops] = useState({
    chickpea: true,
    mustard: true,
    barley: true,
    cumin: true,
    clusterBean: true,
    rainfall: true,
  });

  const toggleCrop = (cropKey: keyof typeof visibleCrops) => {
    setVisibleCrops((prev) => ({ ...prev, [cropKey]: !prev[cropKey] }));
  };

  // Crop definitions with colors and labels
  const cropConfig = useMemo(
    () => [
      { key: 'chickpea', name: 'Chickpea (Gram)', color: '#059669', baseYield: 1480, currentYield: 2047 },
      { key: 'mustard', name: 'Mustard (Varuna)', color: '#d97706', baseYield: 1320, currentYield: 1720 },
      { key: 'barley', name: 'Barley (RD-2552)', color: '#64748b', baseYield: 1210, currentYield: 1550 },
      { key: 'cumin', name: 'Cumin (Jeera)', color: '#8b5cf6', baseYield: 720, currentYield: 1000 },
      { key: 'clusterBean', name: 'Cluster Bean (Guar)', color: '#0284c7', baseYield: 1410, currentYield: 2008 },
    ],
    []
  );

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              5-Year Longitudinal Audit
            </span>
            <span className="text-xs text-slate-400 font-mono">2022 – 2026 ICAR-CAZRI Multi-Crop Field Trial</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Historical Crop Yield Performance &amp; Climate Resilience Analysis
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Comparative yield trajectories (kg/ha) across five major arid zone cultivars evaluated under changing annual rainfall and Khadin water harvesting protocols.
          </p>
        </div>

        {/* View Mode Controls */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
          <button
            onClick={() => setViewMode('grouped_bar')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'grouped_bar'
                ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bar Comparison
          </button>
          <button
            onClick={() => setViewMode('trend_line')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'trend_line'
                ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Trend Lines
          </button>
          <button
            onClick={() => setViewMode('rainfall_correlation')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'rainfall_correlation'
                ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Yield vs. Rainfall (Dual-Axis)
          </button>
        </div>
      </div>

      {/* 5-Year Net Growth Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
        {cropConfig.map((c) => {
          const deltaPct = (((c.currentYield - c.baseYield) / c.baseYield) * 100).toFixed(1);
          return (
            <div
              key={c.key}
              onClick={() => toggleCrop(c.key as keyof typeof visibleCrops)}
              className={`p-3 rounded-lg border transition-all cursor-pointer ${
                visibleCrops[c.key as keyof typeof visibleCrops]
                  ? 'bg-slate-50 border-slate-200/90 shadow-2xs hover:border-slate-300'
                  : 'bg-white border-slate-200 opacity-50'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }}></span>
                <span className="text-[11px] font-semibold text-slate-700 truncate">{c.name}</span>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
                  {c.currentYield} <span className="text-[10px] text-slate-400 font-normal">kg/ha</span>
                </span>
                <span className="text-xs font-bold text-emerald-700 font-mono tabular-nums">
                  +{deltaPct}%
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                2022: {c.baseYield} kg/ha
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Visibility Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <span className="text-slate-500 font-medium">Toggle Comparison Series:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {cropConfig.map((c) => {
            const isVisible = visibleCrops[c.key as keyof typeof visibleCrops];
            return (
              <button
                key={c.key}
                onClick={() => toggleCrop(c.key as keyof typeof visibleCrops)}
                className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  isVisible
                    ? 'bg-slate-100 text-slate-800 font-semibold border border-slate-300'
                    : 'bg-slate-50 text-slate-400 border border-slate-200 line-through'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }}></span>
                <span>{c.name}</span>
              </button>
            );
          })}

          <button
            onClick={() => toggleCrop('rainfall')}
            className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              visibleCrops.rainfall
                ? 'bg-sky-50 text-sky-800 font-semibold border border-sky-200'
                : 'bg-slate-50 text-slate-400 border border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-sky-400"></span>
            <span>Annual Rainfall (mm)</span>
          </button>
        </div>
      </div>

      {/* Recharts Chart Container */}
      <div className="w-full h-84 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={HISTORICAL_CROP_YIELDS_5YEARS}
            margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="year"
              tickLine={false}
              stroke="#64748b"
              fontSize={12}
              fontWeight={600}
              tickMargin={8}
            />
            {/* Left Y-Axis: Yield in kg/ha */}
            <YAxis
              yAxisId="yield"
              orientation="left"
              domain={[500, 2400]}
              tickLine={false}
              axisLine={false}
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(v) => `${v} kg`}
              width={65}
            />

            {/* Right Y-Axis: Rainfall in mm */}
            <YAxis
              yAxisId="rainfall"
              orientation="right"
              domain={[0, 350]}
              tickLine={false}
              axisLine={false}
              stroke="#0284c7"
              fontSize={11}
              tickFormatter={(v) => `${v} mm`}
              width={55}
            />

            {/* Benchmark Target Reference Line */}
            <ReferenceLine
              y={2000}
              yAxisId="yield"
              stroke="#10b981"
              strokeDasharray="4 4"
              label={{
                value: 'ICAR High Yield Target (2,000 kg/ha)',
                position: 'insideTopLeft',
                fill: '#059669',
                fontSize: 10,
                fontWeight: 600,
              }}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const dataPoint = payload[0]?.payload;
                  return (
                    <div className="bg-slate-900/95 text-white p-3.5 rounded-lg shadow-xl border border-slate-700 text-xs max-w-xs backdrop-blur-md">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700">
                        <span className="font-bold text-emerald-400 text-sm font-mono">{label}</span>
                        <div className="flex items-center gap-1 text-[11px] text-sky-300">
                          <span className="material-symbols-outlined text-[14px]">water_drop</span>
                          <span>{dataPoint?.annualRainfallMm} mm rainfall</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 mb-2.5">
                        {payload
                          .filter((p) => p.dataKey !== 'annualRainfallMm')
                          .map((entry, index) => (
                            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
                              <span className="flex items-center gap-1.5 text-slate-300">
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                />
                                {entry.name}:
                              </span>
                              <span className="font-mono font-bold text-white tabular-nums">
                                {entry.value?.toLocaleString()} kg/ha
                              </span>
                            </div>
                          ))}
                      </div>

                      {dataPoint?.notes && (
                        <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 italic leading-snug">
                          {dataPoint.notes}
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />

            <Legend
              wrapperStyle={{ paddingTop: 10, fontSize: 11 }}
              iconType="circle"
            />

            {/* Grouped Bar Mode */}
            {viewMode === 'grouped_bar' && (
              <>
                {visibleCrops.chickpea && (
                  <Bar yAxisId="yield" dataKey="chickpea" name="Chickpea" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={30} />
                )}
                {visibleCrops.mustard && (
                  <Bar yAxisId="yield" dataKey="mustard" name="Mustard" fill="#d97706" radius={[4, 4, 0, 0]} maxBarSize={30} />
                )}
                {visibleCrops.barley && (
                  <Bar yAxisId="yield" dataKey="barley" name="Barley" fill="#64748b" radius={[4, 4, 0, 0]} maxBarSize={30} />
                )}
                {visibleCrops.cumin && (
                  <Bar yAxisId="yield" dataKey="cumin" name="Cumin" fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={30} />
                )}
                {visibleCrops.clusterBean && (
                  <Bar yAxisId="yield" dataKey="clusterBean" name="Cluster Bean" fill="#0284c7" radius={[4, 4, 0, 0]} maxBarSize={30} />
                )}
                {visibleCrops.rainfall && (
                  <Line
                    yAxisId="rainfall"
                    type="monotone"
                    dataKey="annualRainfallMm"
                    name="Rainfall (mm)"
                    stroke="#38bdf8"
                    strokeWidth={2.5}
                    strokeDasharray="4 4"
                    dot={{ fill: '#0284c7', r: 4 }}
                  />
                )}
              </>
            )}

            {/* Trend Line Mode */}
            {viewMode === 'trend_line' && (
              <>
                {visibleCrops.chickpea && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="chickpea"
                    name="Chickpea"
                    stroke="#059669"
                    strokeWidth={3}
                    dot={{ fill: '#059669', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                )}
                {visibleCrops.mustard && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="mustard"
                    name="Mustard"
                    stroke="#d97706"
                    strokeWidth={3}
                    dot={{ fill: '#d97706', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                )}
                {visibleCrops.barley && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="barley"
                    name="Barley"
                    stroke="#64748b"
                    strokeWidth={2.5}
                    dot={{ fill: '#64748b', r: 4 }}
                  />
                )}
                {visibleCrops.cumin && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="cumin"
                    name="Cumin"
                    stroke="#8b5cf6"
                    strokeWidth={2.5}
                    dot={{ fill: '#8b5cf6', r: 4 }}
                  />
                )}
                {visibleCrops.clusterBean && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="clusterBean"
                    name="Cluster Bean"
                    stroke="#0284c7"
                    strokeWidth={3}
                    dot={{ fill: '#0284c7', r: 5 }}
                  />
                )}
                {visibleCrops.rainfall && (
                  <Line
                    yAxisId="rainfall"
                    type="monotone"
                    dataKey="annualRainfallMm"
                    name="Rainfall (mm)"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                    dot={{ fill: '#38bdf8', r: 3 }}
                  />
                )}
              </>
            )}

            {/* Rainfall Correlation Dual-Axis Mode */}
            {viewMode === 'rainfall_correlation' && (
              <>
                {visibleCrops.rainfall && (
                  <Bar
                    yAxisId="rainfall"
                    dataKey="annualRainfallMm"
                    name="Precipitation (mm)"
                    fill="#bae6fd"
                    fillOpacity={0.65}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={45}
                  />
                )}
                {visibleCrops.chickpea && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="chickpea"
                    name="Chickpea Yield"
                    stroke="#059669"
                    strokeWidth={3}
                    dot={{ fill: '#059669', r: 5 }}
                  />
                )}
                {visibleCrops.mustard && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="mustard"
                    name="Mustard Yield"
                    stroke="#d97706"
                    strokeWidth={3}
                    dot={{ fill: '#d97706', r: 5 }}
                  />
                )}
                {visibleCrops.clusterBean && (
                  <Line
                    yAxisId="yield"
                    type="monotone"
                    dataKey="clusterBean"
                    name="Guar Yield"
                    stroke="#0284c7"
                    strokeWidth={2.5}
                    dot={{ fill: '#0284c7', r: 4 }}
                  />
                )}
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Analytical Agronomic Synthesis Callout */}
      <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-100/70 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
            <span className="material-symbols-outlined text-[18px]">query_stats</span>
          </div>
          <div>
            <div className="font-bold text-slate-800">
              Agronomic Finding: +38.3% Chickpea &amp; +42.4% Guar Yield Resiliency
            </div>
            <p className="text-slate-600 mt-0.5">
              Integrating UFSI cadastral moisture data and micro-catchment runoff decoupled crop yields from rainfall deficit in 2025. Chickpea crossed the 2,000 kg/ha threshold for the first time in western Rajasthan trials.
            </p>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
          <span className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 font-mono font-semibold">
            WUE: 12.8 kg/ha/mm
          </span>
        </div>
      </div>
    </div>
  );
};
