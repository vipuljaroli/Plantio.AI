import React, { useState, useMemo } from 'react';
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
  Legend,
  ReferenceLine,
} from 'recharts';
import { PREDICTED_YIELD_MOISTURE_FORECAST } from '../../data/mockData';

interface PredictedHarvestYieldVsMoistureChartProps {
  initialCrop?: 'chickpea' | 'mustard' | 'barley' | 'cumin';
  onNavigateTab?: (tab: string) => void;
}

type ScenarioType = 'baseline' | 'droughtRisk' | 'optimized';
type HorizonRange = '30D' | '14D' | 'CRITICAL';
type YieldUnit = 'kgHa' | 'quintalAcre';

export const PredictedHarvestYieldVsMoistureChart: React.FC<PredictedHarvestYieldVsMoistureChartProps> = ({
  initialCrop = 'chickpea',
}) => {
  const [selectedCrop, setSelectedCrop] = useState<'chickpea' | 'mustard' | 'barley' | 'cumin'>(initialCrop);
  const [activeScenario, setActiveScenario] = useState<ScenarioType>('baseline');
  const [timeHorizon, setTimeHorizon] = useState<HorizonRange>('30D');
  const [yieldUnit, setYieldUnit] = useState<YieldUnit>('kgHa');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [showConfidenceBand, setShowConfidenceBand] = useState<boolean>(true);
  const [showIrrigationEvents, setShowIrrigationEvents] = useState<boolean>(true);

  // Raw 30-day forecast for the selected crop
  const rawDataset = useMemo(() => {
    return PREDICTED_YIELD_MOISTURE_FORECAST[selectedCrop] || PREDICTED_YIELD_MOISTURE_FORECAST.chickpea;
  }, [selectedCrop]);

  // Filter based on horizon
  const filteredData = useMemo(() => {
    if (timeHorizon === '14D') {
      return rawDataset.slice(0, 14);
    }
    if (timeHorizon === 'CRITICAL') {
      // Days 6 through 24 (crucial vegetative, branching, and pre-bloom)
      return rawDataset.slice(5, 24);
    }
    return rawDataset;
  }, [rawDataset, timeHorizon]);

  // Transform data for unit conversion and scenario visualization
  const chartData = useMemo(() => {
    // 1 kg/ha = 0.00404686 quintals/acre (since 1 quintal = 100 kg, and 1 ha = 2.471 acres)
    const factor = yieldUnit === 'quintalAcre' ? 0.004047 : 1.0;

    return filteredData.map((d) => {
      let activeYield = d.predictedYieldBaseline;
      let activeMoisture = d.moistureBaseline;

      if (activeScenario === 'droughtRisk') {
        activeYield = d.predictedYieldDroughtRisk;
        activeMoisture = d.moistureDroughtRisk;
      } else if (activeScenario === 'optimized') {
        activeYield = d.predictedYieldOptimized;
        activeMoisture = d.moistureOptimized;
      }

      return {
        ...d,
        moisturePct: Number((activeMoisture * 100).toFixed(1)),
        moistureBaselinePct: Number((d.moistureBaseline * 100).toFixed(1)),
        moistureDroughtRiskPct: Number((d.moistureDroughtRisk * 100).toFixed(1)),
        moistureOptimizedPct: Number((d.moistureOptimized * 100).toFixed(1)),
        displayYield: Math.round(activeYield * factor),
        displayYieldBaseline: Math.round(d.predictedYieldBaseline * factor),
        displayYieldDroughtRisk: Math.round(d.predictedYieldDroughtRisk * factor),
        displayYieldOptimized: Math.round(d.predictedYieldOptimized * factor),
        displayConfidenceUpper: Math.round(d.yieldConfidenceUpper * factor),
        displayConfidenceLower: Math.round(d.yieldConfidenceLower * factor),
        irrigationMm: d.plannedIrrigationMm,
      };
    });
  }, [filteredData, activeScenario, yieldUnit]);

  // Selected Day Details for the Inspector Drawer
  const activeDay = chartData[selectedDayIndex] || chartData[0];

  // Key KPI metrics for selected crop
  const finalDay = chartData[chartData.length - 1];
  const initialDay = chartData[0];
  const cropLabels = {
    chickpea: { name: 'Chickpea / Gram', variety: 'GNG-2144 (ICAR-CAZRI Arid Line)', target: 2000 },
    mustard: { name: 'Mustard / Rai', variety: 'Varuna (T-59 High-Erucic)', target: 1750 },
    barley: { name: 'Barley / Jau', variety: 'RD-2552 (Saline Soil Tolerant)', target: 1600 },
    cumin: { name: 'Cumin / Jeera', variety: 'GC-4 (High Volatile Oil)', target: 1050 },
  };
  const cropInfo = cropLabels[selectedCrop];

  const yieldDelta = finalDay.displayYield - initialDay.displayYield;
  const yieldDeltaPct = ((yieldDelta / initialDay.displayYield) * 100).toFixed(1);
  const yieldLossIfDrought = finalDay.displayYieldBaseline - finalDay.displayYieldDroughtRisk;

  const unitLabel = yieldUnit === 'kgHa' ? 'kg/ha' : 'q/acre';

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6">
      {/* Header section with title and metadata badge */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Forward Agronomic Recharts Graph
            </span>
            <span className="text-xs text-slate-400 font-mono">Next 30 Days Forecast • ICAR-UFSI Predictive Model</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Predicted Harvest Yield vs. Current Soil Moisture Levels (Next 30 Days)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
            Simulates the evolving harvest yield curve against root-zone soil moisture ($m^3/m^3$) under scheduled supplemental irrigation vs. rainfed drought stress to guide critical farmer intervention windows.
          </p>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setYieldUnit('kgHa')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                yieldUnit === 'kgHa'
                  ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              kg / Hectare
            </button>
            <button
              onClick={() => setYieldUnit('quintalAcre')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                yieldUnit === 'quintalAcre'
                  ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quintals / Acre
            </button>
          </div>
        </div>
      </div>

      {/* Primary Interactive Filter Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-5 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
        {/* Crop Selector */}
        <div className="lg:col-span-4 flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-emerald-600">psychiatry</span>
            Cultivar Selection
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['chickpea', 'mustard', 'barley', 'cumin'] as const).map((cropKey) => (
              <button
                key={cropKey}
                onClick={() => setSelectedCrop(cropKey)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all border ${
                  selectedCrop === cropKey
                    ? 'bg-emerald-800 text-white border-emerald-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{cropLabels[cropKey].name.split('/')[0]}</span>
                <span className={`text-[10px] px-1 rounded ${selectedCrop === cropKey ? 'bg-emerald-700 text-emerald-100' : 'bg-slate-100 text-slate-500'}`}>
                  {cropKey === 'chickpea' ? 'Pulse' : cropKey === 'mustard' ? 'Oil' : cropKey === 'barley' ? 'Grain' : 'Spice'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Planning Scenario Selector */}
        <div className="lg:col-span-5 flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-sky-600">water_drop</span>
            Irrigation Planning Scenario
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => setActiveScenario('baseline')}
              className={`p-2 rounded-lg text-left transition-all border flex flex-col justify-between ${
                activeScenario === 'baseline'
                  ? 'bg-sky-700 text-white border-sky-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-xs font-bold">Planned Drip</span>
                <span className={`text-[9px] px-1 rounded ${activeScenario === 'baseline' ? 'bg-sky-600' : 'bg-slate-100 text-slate-600'}`}>Reco</span>
              </div>
              <span className={`text-[10px] leading-tight ${activeScenario === 'baseline' ? 'text-sky-100' : 'text-slate-500'}`}>
                2 Scheduled Pulses (Day 8 &amp; 21)
              </span>
            </button>

            <button
              onClick={() => setActiveScenario('droughtRisk')}
              className={`p-2 rounded-lg text-left transition-all border flex flex-col justify-between ${
                activeScenario === 'droughtRisk'
                  ? 'bg-rose-700 text-white border-rose-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-xs font-bold">Rainfed Risk</span>
                <span className={`text-[9px] px-1 rounded ${activeScenario === 'droughtRisk' ? 'bg-rose-600' : 'bg-rose-50 text-rose-600 font-bold'}`}>Stress</span>
              </div>
              <span className={`text-[10px] leading-tight ${activeScenario === 'droughtRisk' ? 'text-rose-100' : 'text-slate-500'}`}>
                Zero Irrigation (Moisture Depletion)
              </span>
            </button>

            <button
              onClick={() => setActiveScenario('optimized')}
              className={`p-2 rounded-lg text-left transition-all border flex flex-col justify-between ${
                activeScenario === 'optimized'
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-xs font-bold">Precision Peak</span>
                <span className={`text-[9px] px-1 rounded ${activeScenario === 'optimized' ? 'bg-emerald-600' : 'bg-emerald-50 text-emerald-700 font-bold'}`}>Max</span>
              </div>
              <span className={`text-[10px] leading-tight ${activeScenario === 'optimized' ? 'text-emerald-100' : 'text-slate-500'}`}>
                Dynamic Micro-Dosing (Target 21%)
              </span>
            </button>
          </div>
        </div>

        {/* Time Horizon Selector */}
        <div className="lg:col-span-3 flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-amber-600">calendar_month</span>
            Planning Horizon
          </label>
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 h-[46px]">
            <button
              onClick={() => setTimeHorizon('30D')}
              className={`flex-1 py-1.5 rounded text-xs font-medium text-center transition-all ${
                timeHorizon === '30D'
                  ? 'bg-slate-800 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30 Days
            </button>
            <button
              onClick={() => setTimeHorizon('14D')}
              className={`flex-1 py-1.5 rounded text-xs font-medium text-center transition-all ${
                timeHorizon === '14D'
                  ? 'bg-slate-800 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              14 Days
            </button>
            <button
              onClick={() => setTimeHorizon('CRITICAL')}
              className={`flex-1 py-1.5 rounded text-xs font-medium text-center transition-all ${
                timeHorizon === 'CRITICAL'
                  ? 'bg-slate-800 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Critical
            </button>
          </div>
        </div>
      </div>

      {/* KPI Insight Strip for Selected Scenario */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Day +30 Yield Forecast</span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-xl font-extrabold text-slate-900">
              {finalDay.displayYield.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-slate-600">{unitLabel}</span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-[11px]">
            {Number(yieldDeltaPct) >= 0 ? (
              <span className="text-emerald-700 font-bold flex items-center">
                ↑ +{yieldDeltaPct}%
              </span>
            ) : (
              <span className="text-rose-600 font-bold flex items-center">
                ↓ {yieldDeltaPct}%
              </span>
            )}
            <span className="text-slate-400">vs Day 1 baseline</span>
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Current Soil Moisture</span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-xl font-extrabold text-emerald-700">
              {(initialDay.moistureBaseline * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-slate-500 font-mono">0.198 m³/m³</span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-[11px] text-emerald-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Optimal Sowing Reserve
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Next Scheduled Irrigation</span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-xl font-extrabold text-sky-800">Day +8</span>
            <span className="text-xs font-medium text-slate-600">(Oct 24)</span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-[11px] text-sky-700 font-medium">
            <span className="material-symbols-outlined text-[13px]">shower</span>
            Planned: 25mm Drip Pulse
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Protected Harvest Value</span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-xl font-extrabold text-amber-700">
              +{yieldLossIfDrought} {unitLabel}
            </span>
          </div>
          <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-500">
            Yield preserved vs drought risk
          </div>
        </div>
      </div>

      {/* Main Recharts Graphic: Yield vs Moisture Dual-Axis Area & Line Chart */}
      <div className="h-[360px] w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 15, right: 25, bottom: 25, left: 10 }}
            onClick={(state) => {
              if (state && typeof state.activeTooltipIndex === 'number') {
                setSelectedDayIndex(state.activeTooltipIndex);
              }
            }}
          >
            <defs>
              {/* Yield Area Gradient */}
              <linearGradient id="predictedYieldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={activeScenario === 'droughtRisk' ? '#e11d48' : '#059669'}
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor={activeScenario === 'droughtRisk' ? '#e11d48' : '#059669'}
                  stopOpacity={0.03}
                />
              </linearGradient>

              {/* Confidence Envelope Gradient */}
              <linearGradient id="confidenceEnvelopeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#64748b" stopOpacity={0.15} />
                <stop stopColor="#64748b" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />

            {/* X-Axis: 30-Day Timeline */}
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              dy={8}
            />

            {/* Left Y-Axis: Predicted Harvest Yield (kg/ha) */}
            <YAxis
              yAxisId="yieldAxis"
              stroke="#0f766e"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#0f766e' }}
              domain={['auto', 'auto']}
              tickFormatter={(v) => `${v.toLocaleString()}`}
              label={{
                value: `Predicted Harvest Yield (${unitLabel})`,
                angle: -90,
                position: 'insideLeft',
                offset: 5,
                fill: '#0f766e',
                fontSize: 11,
                fontWeight: 600,
              }}
            />

            {/* Right Y-Axis: Soil Moisture Level (%) */}
            <YAxis
              yAxisId="moistureAxis"
              orientation="right"
              stroke="#0284c7"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#0284c7' }}
              domain={[6, 28]}
              tickFormatter={(v) => `${v}%`}
              label={{
                value: 'Root Zone Soil Moisture (% VWC at 30cm)',
                angle: 90,
                position: 'insideRight',
                offset: 5,
                fill: '#0284c7',
                fontSize: 11,
                fontWeight: 600,
              }}
            />

            {/* Hidden Y-Axis for Irrigation Event Bars */}
            <YAxis
              yAxisId="irrigationAxis"
              orientation="right"
              domain={[0, 100]}
              hide={true}
            />

            {/* Reference Line: Critical Moisture Stress Threshold (12% VWC) */}
            <ReferenceLine
              yAxisId="moistureAxis"
              y={12}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: 'Critical Wilting Threshold (12% VWC)',
                position: 'insideBottomRight',
                fill: '#ef4444',
                fontSize: 10,
                fontWeight: 600,
              }}
            />

            {/* Reference Line: Optimal Moisture Band (18% VWC) */}
            <ReferenceLine
              yAxisId="moistureAxis"
              y={18}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{
                value: 'Optimal Moisture Baseline (18% VWC)',
                position: 'insideTopRight',
                fill: '#059669',
                fontSize: 10,
                fontWeight: 500,
              }}
            />

            {/* Interactive Tooltip */}
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const point = payload[0].payload as typeof chartData[0];

                return (
                  <div className="bg-slate-900/95 text-white p-3.5 rounded-xl shadow-xl border border-slate-700/80 text-xs backdrop-blur-xs max-w-xs">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="font-bold text-slate-100">{point.date}</span>
                        <span className="text-[11px] text-slate-400 font-mono">(Day +{point.day})</span>
                      </div>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700">
                        {point.growthStage}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <span className="w-2 h-0.5 bg-emerald-400 inline-block"></span>
                          Predicted Yield:
                        </span>
                        <span className="font-extrabold text-emerald-300 text-sm">
                          {point.displayYield.toLocaleString()} {unitLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 flex items-center gap-1">
                          <span className="w-2 h-0.5 bg-sky-400 inline-block"></span>
                          Soil Moisture:
                        </span>
                        <span className="font-bold text-sky-300">
                          {point.moisturePct}% VWC ({((point.moisturePct / 100)).toFixed(3)} m³/m³)
                        </span>
                      </div>

                      {point.plannedIrrigationMm > 0 && (
                        <div className="flex items-center justify-between bg-sky-950/70 p-1.5 rounded border border-sky-800 text-sky-200">
                          <span className="flex items-center gap-1 text-[11px]">
                            <span className="material-symbols-outlined text-[13px]">shower</span>
                            Intervention Event:
                          </span>
                          <span className="font-bold">{point.plannedIrrigationMm}mm Drip Pulse</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Crop Water Stress (CWSI):</span>
                        <span
                          className={`font-semibold ${
                            point.cropWaterStressIndex > 0.25
                              ? 'text-rose-400'
                              : point.cropWaterStressIndex > 0.15
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {point.cropWaterStressIndex} ({point.cropWaterStressIndex > 0.25 ? 'High Stress' : 'Tolerable'})
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-300 italic">
                        "{point.actionRecommendation}"
                      </div>
                    </div>
                  </div>
                );
              }}
            />

            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: '10px', fontSize: '11px' }}
            />

            {/* Planned Supplemental Irrigation Bars */}
            {showIrrigationEvents && (
              <Bar
                yAxisId="irrigationAxis"
                dataKey="irrigationMm"
                name="Planned Irrigation Pulse (mm)"
                fill="#38bdf8"
                opacity={0.65}
                barSize={12}
                radius={[4, 4, 0, 0]}
              />
            )}

            {/* Confidence Envelope (Upper & Lower) */}
            {showConfidenceBand && activeScenario === 'baseline' && (
              <Area
                yAxisId="yieldAxis"
                type="monotone"
                dataKey="displayConfidenceUpper"
                stroke="transparent"
                fill="url(#confidenceEnvelopeGrad)"
                name="90% Yield Confidence Envelope"
              />
            )}

            {/* Primary Area: Predicted Harvest Yield */}
            <Area
              yAxisId="yieldAxis"
              type="monotone"
              dataKey="displayYield"
              name={`Predicted Harvest Yield (${unitLabel})`}
              stroke={activeScenario === 'droughtRisk' ? '#e11d48' : '#059669'}
              strokeWidth={2.5}
              fill="url(#predictedYieldGrad)"
            />

            {/* Primary Line: Current/Projected Root-Zone Soil Moisture */}
            <Line
              yAxisId="moistureAxis"
              type="monotone"
              dataKey="moisturePct"
              name="Root Zone Soil Moisture (% VWC)"
              stroke="#0284c7"
              strokeWidth={2.5}
              dot={{ r: 2, fill: '#0284c7', strokeWidth: 1, stroke: '#ffffff' }}
              activeDot={{ r: 6, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Interactive Controls & Layer Visibility Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-600 text-[11px]">Chart Layers:</span>
          <button
            onClick={() => setShowConfidenceBand((v) => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all ${
              showConfidenceBand
                ? 'bg-slate-100 text-slate-800 border-slate-300 font-semibold'
                : 'bg-white text-slate-400 border-slate-200 line-through'
            }`}
          >
            Confidence Band
          </button>
          <button
            onClick={() => setShowIrrigationEvents((v) => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all ${
              showIrrigationEvents
                ? 'bg-sky-50 text-sky-700 border-sky-300 font-semibold'
                : 'bg-white text-slate-400 border-slate-200 line-through'
            }`}
          >
            Irrigation Bars (mm)
          </button>
        </div>

        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[14px] text-slate-400">touch_app</span>
          <span>Click any day bar to inspect scheduled agronomic actions below</span>
        </div>
      </div>

      {/* Day Inspector & Agronomic Action Guidance Box */}
      <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-emerald-900/5 via-sky-900/5 to-slate-900/5 border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-200/60">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-700">calendar_clock</span>
            <span className="font-bold text-slate-900 text-sm">
              Agronomic Action Planner: {activeDay.date} (Day +{activeDay.day} Forecast)
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
              Stage: {activeDay.growthStage}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-500">
              Moisture: <strong className="text-slate-800">{activeDay.moisturePct}% VWC</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">
              Projected Yield: <strong className="text-emerald-700">{activeDay.displayYield.toLocaleString()} {unitLabel}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-emerald-700 text-[20px] mt-0.5">tips_and_updates</span>
            <div>
              <p className="text-xs font-semibold text-slate-800">
                {activeDay.actionRecommendation}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Target Crop: <span className="font-medium text-slate-700">{cropInfo.variety}</span> • Recommended irrigation method: Micro-drip with solar pressure buffering.
              </p>
            </div>
          </div>

          {activeDay.plannedIrrigationMm > 0 ? (
            <div className="shrink-0 flex items-center gap-2 bg-sky-100 border border-sky-300 text-sky-800 px-3 py-1.5 rounded-lg text-xs font-bold">
              <span className="material-symbols-outlined text-[16px]">water</span>
              <span>{activeDay.plannedIrrigationMm}mm Drip Scheduled</span>
            </div>
          ) : (
            <div className="shrink-0 flex items-center gap-1.5 text-slate-500 text-xs bg-white px-2.5 py-1 rounded-lg border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Moisture Status: Adequate</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
