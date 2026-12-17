import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { HISTORICAL_SOIL_MOISTURE_30D } from '../../data/mockData';

interface HistoricalSoilMoistureChartProps {
  onRefresh?: () => void;
}

export const HistoricalSoilMoistureChart: React.FC<HistoricalSoilMoistureChartProps> = () => {
  const [timeRange, setTimeRange] = useState<'7D' | '14D' | '30D'>('30D');
  const [visibleSeries, setVisibleSeries] = useState({
    surface: true,
    rootZone: true,
    subsoil: true,
    radar: true,
    rainfall: true,
  });

  // Filter data based on time range
  const data = React.useMemo(() => {
    if (timeRange === '7D') return HISTORICAL_SOIL_MOISTURE_30D.slice(-7);
    if (timeRange === '14D') return HISTORICAL_SOIL_MOISTURE_30D.slice(-14);
    return HISTORICAL_SOIL_MOISTURE_30D;
  }, [timeRange]);

  const toggleSeries = (key: keyof typeof visibleSeries) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Summary statistics for the active range
  const avgRootMoisture = (
    data.reduce((acc, curr) => acc + curr.rootZone30cm, 0) / data.length
  ).toFixed(3);
  const totalRainfall = data.reduce((acc, curr) => acc + curr.rainfallMm, 0).toFixed(1);
  const currentMoisture = data[data.length - 1].rootZone30cm;

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6">
      {/* Header section with controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
              Recharts Sensor Telemetry
            </span>
            <span className="text-xs text-slate-400 font-mono">ICAR-CAZRI Field Sensors &amp; SAR Overpass</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Historical Soil Moisture Dynamics &amp; Precipitation Correlation
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Continuous 30-day volumetric water content ($m^3/m^3$) profile measured across 3 soil depths alongside spaceborne SAR backscatter.
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setTimeRange('7D')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                timeRange === '7D'
                  ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => setTimeRange('14D')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                timeRange === '14D'
                  ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              14 Days
            </button>
            <button
              onClick={() => setTimeRange('30D')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                timeRange === '30D'
                  ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30-Day Cycle
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
          <span className="text-[11px] font-medium text-slate-500 block">Current Root Moisture (30cm)</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-lg font-bold text-emerald-700 font-mono tabular-nums">{currentMoisture}</span>
            <span className="text-xs text-slate-400">m³/m³</span>
          </div>
          <span className="text-[10px] text-emerald-600 font-semibold block mt-1">● Optimal Range</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
          <span className="text-[11px] font-medium text-slate-500 block">Period Average (Root Zone)</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">{avgRootMoisture}</span>
            <span className="text-xs text-slate-400">m³/m³</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">Target: &gt;0.180 m³/m³</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
          <span className="text-[11px] font-medium text-slate-500 block">Total Cumulative Rainfall</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-lg font-bold text-sky-700 font-mono tabular-nums">{totalRainfall}</span>
            <span className="text-xs text-slate-400">mm</span>
          </div>
          <span className="text-[10px] text-sky-600 font-semibold block mt-1">2 Recharge Pulses</span>
        </div>

        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
          <span className="text-[11px] font-medium text-slate-500 block">Wilting Point Buffer</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-lg font-bold text-amber-700 font-mono tabular-nums">+0.108</span>
            <span className="text-xs text-slate-400">m³/m³ above PWP</span>
          </div>
          <span className="text-[10px] text-amber-600 font-semibold block mt-1">Low Drought Vulnerability</span>
        </div>
      </div>

      {/* Layer Visibility Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <span className="text-slate-500 font-medium">Toggle Series:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => toggleSeries('rootZone')}
            className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              visibleSeries.rootZone
                ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200'
                : 'bg-slate-50 text-slate-400 border border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Root-Zone (30cm)</span>
          </button>

          <button
            onClick={() => toggleSeries('surface')}
            className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              visibleSeries.surface
                ? 'bg-sky-50 text-sky-800 font-semibold border border-sky-200'
                : 'bg-slate-50 text-slate-400 border border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-sky-600"></span>
            <span>Surface Layer (10cm)</span>
          </button>

          <button
            onClick={() => toggleSeries('subsoil')}
            className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              visibleSeries.subsoil
                ? 'bg-slate-100 text-slate-800 font-semibold border border-slate-300'
                : 'bg-slate-50 text-slate-400 border border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-slate-600"></span>
            <span>Deep Subsoil (50cm)</span>
          </button>

          <button
            onClick={() => toggleSeries('radar')}
            className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              visibleSeries.radar
                ? 'bg-amber-50 text-amber-800 font-semibold border border-amber-200'
                : 'bg-slate-50 text-slate-400 border border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-600"></span>
            <span>SAR Radar Estimate</span>
          </button>

          <button
            onClick={() => toggleSeries('rainfall')}
            className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              visibleSeries.rainfall
                ? 'bg-blue-50 text-blue-800 font-semibold border border-blue-200'
                : 'bg-slate-50 text-slate-400 border border-slate-200 line-through'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span>Rainfall (mm)</span>
          </button>
        </div>
      </div>

      {/* Main Recharts Container */}
      <div className="w-full h-80 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              stroke="#94a3b8"
              fontSize={11}
              tickMargin={8}
            />
            {/* Left YAxis: Volumetric Moisture (m3/m3) */}
            <YAxis
              yAxisId="left"
              domain={[0.05, 0.35]}
              tickLine={false}
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(v) => `${v.toFixed(2)}`}
              label={{
                value: 'Moisture (m³/m³)',
                angle: -90,
                position: 'insideLeft',
                offset: 15,
                style: { fontSize: 10, fill: '#64748b' },
              }}
            />
            {/* Right YAxis: Precipitation (mm) */}
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 40]}
              tickLine={false}
              stroke="#93c5fd"
              fontSize={10}
              tickFormatter={(v) => `${v}mm`}
            />

            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 11 }} />

            {/* Agronomic Threshold Reference Lines */}
            <ReferenceLine
              yAxisId="left"
              y={0.28}
              label={{
                value: 'Field Capacity (0.28 m³/m³)',
                fill: '#0284c7',
                fontSize: 10,
                position: 'insideTopRight',
              }}
              stroke="#0284c7"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <ReferenceLine
              yAxisId="left"
              y={0.09}
              label={{
                value: 'Permanent Wilting Point (0.09 m³/m³)',
                fill: '#e11d48',
                fontSize: 10,
                position: 'insideBottomRight',
              }}
              stroke="#f43f5e"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />

            {/* Rainfall Bars on right axis */}
            {visibleSeries.rainfall && (
              <Bar
                yAxisId="right"
                dataKey="rainfallMm"
                name="Rainfall / Runoff (mm)"
                fill="#93c5fd"
                opacity={0.65}
                radius={[4, 4, 0, 0]}
                barSize={12}
              />
            )}

            {/* Deep Subsoil 50cm Line */}
            {visibleSeries.subsoil && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="subsoil50cm"
                name="Deep Subsoil (50cm)"
                stroke="#64748b"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            )}

            {/* Surface 10cm Line */}
            {visibleSeries.surface && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="surface10cm"
                name="Surface Layer (10cm)"
                stroke="#0284c7"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            )}

            {/* Primary Root Zone 30cm Line */}
            {visibleSeries.rootZone && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="rootZone30cm"
                name="Root-Zone Active (30cm)"
                stroke="#059669"
                strokeWidth={3}
                dot={{ r: 2, fill: '#059669' }}
                activeDot={{ r: 6, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
              />
            )}

            {/* Spaceborne SAR Estimate Line (Dashed) */}
            {visibleSeries.radar && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="radarEstimated"
                name="SAR Radar Scan (Pass 108)"
                stroke="#d97706"
                strokeWidth={2}
                strokeDasharray="5 3"
                dot={false}
                activeDot={{ r: 5 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Verified against CAZRI Deep Moisture Probes (Model ML3 ThetaProbe)</span>
        </div>
        <span className="font-mono text-slate-400">Sampling Interval: 24h Aggregation • RMSE: 0.012 m³/m³</span>
      </div>
    </div>
  );
};

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
  dataKey: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-white/95 backdrop-blur-md p-3 rounded-lg border border-slate-200 shadow-md text-xs min-w-[200px]">
      <div className="font-bold text-slate-900 pb-1.5 mb-1.5 border-b border-slate-100 flex items-center justify-between">
        <span>{label}</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
          Jaisalmer Plot
        </span>
      </div>
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              ></span>
              <span className="text-slate-600">{entry.name}:</span>
            </div>
            <span className="font-mono font-bold text-slate-900 tabular-nums">
              {entry.dataKey === 'rainfallMm' ? `${entry.value} mm` : `${entry.value.toFixed(3)} m³/m³`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
