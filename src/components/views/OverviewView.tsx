import React, { useState } from 'react';
import { CROPS_DATA, SOLAR_CROPS, DANCE_CAMPAIGNS, FITNESS_PROGRAMS, AGRI_COMMODITY_STOCKS } from '../../data/mockData';
import { ActiveTab } from '../../types';
import { HistoricalSoilMoistureChart } from '../charts/HistoricalSoilMoistureChart';
import { RootZoneSoilMoistureTelemetryChart } from '../charts/RootZoneSoilMoistureTelemetryChart';
import { SoilNutrientRadarCard } from '../charts/SoilNutrientRadarCard';
import { HistoricalCropYieldComparisonChart } from '../charts/HistoricalCropYieldComparisonChart';
import { PredictedHarvestYieldVsMoistureChart } from '../charts/PredictedHarvestYieldVsMoistureChart';
import { RealTimeWeatherWidget } from '../weather/RealTimeWeatherWidget';
import { FarmlandLocalWeatherConditions } from '../weather/FarmlandLocalWeatherConditions';
import { DopplerWeatherRadarWidget } from '../weather/DopplerWeatherRadarWidget';
import { SoilMoistureThresholdWidget } from '../telemetry/SoilMoistureThresholdWidget';
import { D3SoilMoistureMap } from '../gis/D3SoilMoistureMap';
import { CropGrowthAnomalyAlertSystem } from '../notifications/CropGrowthAnomalyAlertSystem';
import { CropGrowthStageTimeline } from '../growth/CropGrowthStageTimeline';


interface OverviewViewProps {
  lastSyncTime: string;
  onRefresh: () => void;
  isRefreshing: boolean;
  onOpenBroadcast: () => void;
  onOpenConfig: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onPlayVoiceResponse: (text: string) => void;
  isPlayingVoice: boolean;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  lastSyncTime,
  onRefresh,
  isRefreshing,
  onOpenBroadcast,
  onOpenConfig,
  onNavigateTab,
  onPlayVoiceResponse,
  isPlayingVoice,
}) => {
  const [selectedCrop, setSelectedCrop] = useState<'chickpea' | 'mustard' | 'barley'>('chickpea');
  const [campaignSpotlightTab, setCampaignSpotlightTab] = useState<'dance' | 'fitness' | 'stocks'>('dance');
  const crop = CROPS_DATA[selectedCrop];

  // Satellite hotlink provided in prompt
  const satelliteImgUrl =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAWPpfE6hQHj9CPDlW102BQF3Ozk82SdsOljY25oBeGh3I_Qdch3z9ao165UXtDk3Sbp6YvtxFc0f-xRlWPX4DP9JcUOlvRBrf-9ZVb-dW6iVmZ6a2EKkCj-BQtq12E7Y3BnUglWgfRxadsexZbQThS9PmTrfVgdvfSmfpGfYwq0mvM_LIIWA122V8aFUjdKKVc0Q-ttbKN9Ggg9qvYq0wDIwgIRYJA08tj3lb2jmLBZzUunfrrmqyeRQ';

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Top Ticker / Header Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-4 mb-5 bg-white rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-emerald-700">LIVE MONITORING: ACTIVE</span>
          </div>
          <span className="text-slate-300 text-xs hidden md:inline">|</span>
          <div className="hidden md:flex items-center gap-1.5 text-xs">
            <span className="material-symbols-outlined text-sky-600 text-[16px]">satellite</span>
            <span className="text-slate-500">Satellite Orbit:</span>
            <span className="font-semibold text-slate-700">12-Day Cycle Validated</span>
          </div>
          <span className="text-slate-300 text-xs hidden lg:inline">|</span>
          <div className="hidden lg:flex items-center gap-1.5 text-xs">
            <span className="text-slate-500">Data Protocol:</span>
            <span className="font-semibold text-emerald-700">UFSI v2.1 Compliant</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">LAST SYNC:</span>
          <span className="text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-mono tabular-nums">
            {lastSyncTime}
          </span>
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition-colors border border-slate-200 cursor-pointer disabled:opacity-60"
          >
            <span
              className={`material-symbols-outlined text-[14px] ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            >
              refresh
            </span>
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Hyperlocal Real-Time Agro-Meteorology & Soil Evaporative Telemetry Widget */}
      <RealTimeWeatherWidget />

      {/* Section 1: KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* KPI Card 1 */}
        <div
          onClick={() => onNavigateTab('agristack')}
          className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                AgriStack Registry Footprint
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
                  140.2M
                </span>
                <span className="text-xs font-semibold text-emerald-600">Households</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[22px]">groups</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500">Smallholders (&lt;2 ha)</span>
              <span className="text-slate-800 font-bold tabular-nums">90.4%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" style={{ width: '90.4%' }}></div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span>Target: 155M FY26</span>
              <span className="text-emerald-700 font-medium">Verified ID</span>
            </div>
          </div>
        </div>

        {/* KPI Card 2 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                Monthly Farm Income
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
                  ₹13,661
                </span>
                <span className="text-xs font-medium text-slate-500">/mo</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
              <span className="material-symbols-outlined text-[22px]">account_balance_wallet</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">5-Year Growth Rate:</span>
              <span className="text-emerald-600 font-semibold tabular-nums">+9.5%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Rural Debt Ratio:</span>
              <span className="text-amber-700 font-semibold tabular-nums">47.0%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Allied Farm Income:</span>
              <span className="text-sky-700 font-semibold tabular-nums">88.2%</span>
            </div>
          </div>
        </div>

        {/* KPI Card 3 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                Arid Climate Risk Index
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-amber-700 tracking-tight tabular-nums">
                  36-65%
                </span>
                <span className="text-xs font-semibold text-amber-600">Rainfall Var.</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
              <span className="material-symbols-outlined text-[22px]">air</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500">Precipitation Band (West)</span>
              <span className="text-slate-700 font-semibold tabular-nums">100 - 450 mm</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: '50%' }}></div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-rose-600 font-medium">Drought Risk: 50%</span>
              <span className="text-slate-400">Zone 1 Arid Region</span>
            </div>
          </div>
        </div>

        {/* KPI Card 4 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                Irrigation Water Saved
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-emerald-600 tracking-tight tabular-nums">
                  28.4%
                </span>
                <span className="text-xs font-semibold text-emerald-600">Net Saved</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <span className="material-symbols-outlined text-[22px]">water_drop</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500">Schedule Compliance</span>
              <span className="text-slate-800 font-bold tabular-nums">84.1%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '84.1%' }}></div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span>Benchmark: 20-30%</span>
              <span className="text-sky-700 font-medium">3.1M m³ Conserved</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Interactive Agrarian Intelligence Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        {/* Left 7 Cols: Khadin Runoff & Crop Yield Amplification */}
        <div className="xl:col-span-7 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Soil Moisture &amp; Water Harvesting
                  </span>
                  <span className="text-xs text-slate-400">ICAR-CAZRI Field Data</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-1">
                  Water Retention &amp; Crop Yield Performance
                </h2>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  onClick={() => setSelectedCrop('chickpea')}
                  className={`px-2.5 py-1 rounded text-xs transition-all ${
                    selectedCrop === 'chickpea'
                      ? 'bg-white text-emerald-700 font-semibold shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  Chickpea (Gram)
                </button>
                <button
                  onClick={() => setSelectedCrop('mustard')}
                  className={`px-2.5 py-1 rounded text-xs transition-all ${
                    selectedCrop === 'mustard'
                      ? 'bg-white text-emerald-700 font-semibold shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  Mustard Protocol
                </button>
                <button
                  onClick={() => setSelectedCrop('barley')}
                  className={`px-2.5 py-1 rounded text-xs transition-all ${
                    selectedCrop === 'barley'
                      ? 'bg-white text-emerald-700 font-semibold shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  Barley Baseline
                </button>
              </div>
            </div>

            {/* 3 Sub cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
                <span className="text-xs font-medium text-slate-500 block">Harvest Yield</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-xl font-bold text-slate-900 tabular-nums">
                    {crop.yieldValue}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">{crop.yieldUnit}</span>
                </div>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {crop.yieldDesc}
                </p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
                <span className="text-xs font-medium text-slate-500 block">Yield Comparison</span>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">vs. Barley:</span>
                    <span className="text-emerald-600 font-semibold tabular-nums">{crop.vsBarley}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">vs. Mustard:</span>
                    <span className="text-emerald-600 font-semibold tabular-nums">{crop.vsMustard}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Water Efficiency:</span>
                    <span className="text-sky-700 font-semibold tabular-nums">{crop.waterEfficiency}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
                <span className="text-xs font-medium text-slate-500 block">Agronomic Guidelines</span>
                <div className="mt-2 text-xs text-slate-700 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-600 text-[16px]">
                      check_circle
                    </span>
                    <span className="font-medium">{crop.schedule}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 pl-5">{crop.scheduleDetail}</p>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <span className="material-symbols-outlined text-amber-600 text-[16px]">
                      content_cut
                    </span>
                    <span>{crop.agronomicAction}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SVG Chart */}
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200/80 mb-3">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    Satellite Soil Moisture vs. Crop Growth
                  </span>
                  <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                    Radar Data
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-1 bg-emerald-600 rounded"></span>
                    <span className="text-slate-600">Crop Growth Curve</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-1 bg-sky-500 rounded"></span>
                    <span className="text-slate-600">Soil Moisture (m³/m³)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-1 bg-rose-400 rounded"></span>
                    <span className="text-slate-600">Stress Level</span>
                  </div>
                </div>
              </div>

              <div className="w-full h-44">
                <svg
                  className="w-full h-full"
                  fill="none"
                  preserveAspectRatio="none"
                  viewBox="0 0 700 170"
                >
                  {/* Clean Grid Lines */}
                  <line stroke="#e2e8f0" strokeDasharray="3 3" x1="0" x2="700" y1="20" y2="20"></line>
                  <line stroke="#e2e8f0" strokeDasharray="3 3" x1="0" x2="700" y1="65" y2="65"></line>
                  <line stroke="#e2e8f0" strokeDasharray="3 3" x1="0" x2="700" y1="110" y2="110"></line>
                  <line stroke="#cbd5e1" x1="0" x2="700" y1="155" y2="155"></line>

                  {/* Stress Zone Shade */}
                  <rect
                    fill="#fee2e2"
                    fillOpacity="0.35"
                    height="45"
                    width="700"
                    x="0"
                    y="110"
                  ></rect>

                  {/* Soil Moisture Curve (Sky Blue) */}
                  <path
                    d={crop.curveSvgPathMoisture}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2.5"
                  ></path>
                  <path
                    d={`${crop.curveSvgPathMoisture} L 700,155 L 0,155 Z`}
                    fill="#e0f2fe"
                    fillOpacity="0.4"
                  ></path>

                  {/* Biomass Trajectory (Emerald Green) */}
                  <path
                    d={crop.curveSvgPathGrowth}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3"
                  ></path>

                  {/* Threshold Line (Rose/Amber) */}
                  <line
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                    x1="0"
                    x2="700"
                    y1="110"
                    y2="110"
                  ></line>

                  {/* Key Milestones */}
                  <circle cx="210" cy="115" fill="#f43f5e" r="4.5"></circle>
                  <text className="text-[10px] font-medium" fill="#e11d48" x="220" y="112">
                    Flowering Trigger (Day 30)
                  </text>

                  <circle cx="455" cy="50" fill="#059669" r="4.5"></circle>
                  <text className="text-[10px] font-medium" fill="#047857" x="465" y="47">
                    Pod Filling (Day 65)
                  </text>

                  <circle cx="680" cy={crop.peakY} fill="#059669" r="5"></circle>
                  <text className="text-[10px] font-bold" fill="#047857" x="560" y={crop.peakY - 4}>
                    {crop.peakLabel}
                  </text>
                </svg>
              </div>

              <div className="flex items-center justify-between text-slate-500 text-xs mt-2 px-1">
                <span>Day 0 (Sowing)</span>
                <span>Day 25 (Vegetative)</span>
                <span>Day 50 (Flowering)</span>
                <span>Day 75 (Grain Filling)</span>
                <span>Day 105 (Harvest)</span>
              </div>
            </div>
          </div>

          {/* Field Parcel Info Footer */}
          <div className="flex flex-wrap items-center justify-between bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-200/80 text-xs">
            <button
              onClick={() => onNavigateTab('agristack')}
              className="flex items-center gap-1.5 text-slate-700 hover:text-emerald-700 transition-colors text-left"
            >
              <span className="material-symbols-outlined text-emerald-600 text-[18px]">verified</span>
              <span>
                Parcel ID: <strong className="text-slate-900 font-mono">RAJ-JSL-KH-09823</strong>
              </span>
            </button>
            <span className="text-slate-500">Catchment: 14.8 ha • Bund Height: 2.1 m</span>
          </div>
        </div>

        {/* Right 5 Cols: Dual-Use Solar & Agriculture */}
        <div className="xl:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                  Dual-Use Farming
                </span>
                <span className="text-xs text-slate-400">Solar + Crops</span>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Return &gt;20.4%
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">Agri-Voltaic Solar Farming (100 kWp)</h2>
            <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
              Combined crop and energy harvest: Solar panels generate clean energy while providing
              optimal partial shade for arid crops.
            </p>

            {/* Generation Stats Pill */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 mb-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 block">Average Power Generation</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold text-sky-700 tabular-nums">342.6</span>
                  <span className="text-xs text-slate-500">kWh / day</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 block">Grid Feed-in Revenue</span>
                <div className="flex items-baseline gap-1 justify-end mt-0.5">
                  <span className="text-xl font-bold text-slate-900 tabular-nums">₹1,130</span>
                  <span className="text-xs font-medium text-emerald-600">/ day</span>
                </div>
              </div>
            </div>

            {/* Crop Yield Impact Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-200">
                    <th className="py-2 font-medium">Crop</th>
                    <th className="py-2 font-medium">Under-Panel Yield</th>
                    <th className="py-2 font-medium">Yield Diff</th>
                    <th className="py-2 font-medium text-right">Feasibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SOLAR_CROPS.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 font-medium text-slate-800 flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            idx < 2 ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        ></span>
                        {row.crop}
                      </td>
                      <td className="py-2.5 text-slate-700 tabular-nums">{row.underPanelYield}</td>
                      <td
                        className={`py-2.5 tabular-nums ${
                          row.diff.startsWith('-1') ? 'text-amber-700' : 'text-slate-500'
                        }`}
                      >
                        {row.diff}
                      </td>
                      <td className="py-2.5 text-right">
                        <span className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${row.badgeClass}`}>
                          {row.feasibility}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200/80">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-600 font-medium">Land Productivity Ratio (LER)</span>
              <span className="text-emerald-700 font-bold tabular-nums">1.54 LER</span>
            </div>
            <p className="text-xs text-slate-500">
              54% higher overall economic yield per hectare than separate single-purpose solar or
              traditional monoculture.
            </p>
          </div>
        </div>
      </div>

      {/* Horizontal Crop Growth Stage Lifecycle Timeline (Germination to Harvest across Farmland Parcels) */}
      <CropGrowthStageTimeline
        onOpenBroadcast={onOpenBroadcast}
        onPlayVoiceResponse={onPlayVoiceResponse}
        onNavigateTab={onNavigateTab}
      />

      {/* Custom Soil Moisture Threshold Alert & Deviation Sentinel Widget */}
      <SoilMoistureThresholdWidget
        currentMoisture30cm={0.198}
        currentMoisture10cm={0.142}
        currentMoisture50cm={0.235}
        onOpenBroadcast={onOpenBroadcast}
      />

      {/* Dynamic Recharts Time-Series: Root-Zone Soil Moisture Telemetry (Past 30 Days) */}
      <RootZoneSoilMoistureTelemetryChart onOpenBroadcast={onOpenBroadcast} />

      {/* Radar Soil Nutrient Distribution Card (NPK, pH & Organic Carbon across Parcels) */}
      <SoilNutrientRadarCard onOpenBroadcast={onOpenBroadcast} />

      {/* Interactive Recharts Line Graph: Historical Soil Moisture Dynamics */}
      <HistoricalSoilMoistureChart />

      {/* Second Recharts Graph: Predicted Harvest Yield vs Current/Projected Soil Moisture (Next 30 Days Forward Planning) */}
      <PredictedHarvestYieldVsMoistureChart initialCrop={selectedCrop} />

      {/* Automated Crop Growth Anomaly Notification System (Uses Existing Crop Data & 5-Year Historical Averages) */}
      <CropGrowthAnomalyAlertSystem
        onOpenBroadcast={onOpenBroadcast}
        onPlayVoiceResponse={onPlayVoiceResponse}
        onNavigateTab={onNavigateTab}
      />

      {/* Recharts 5-Year Historical Crop Yield Comparative Analysis */}
      <HistoricalCropYieldComparisonChart />


      {/* Interactive Campaign Spotlight: Dance, Fitness & Agri-Commodity Stocks */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                Allied Welfare &amp; Market Campaigns
              </span>
              <span className="text-xs text-slate-400 font-mono">Dance Traditions • Farmer Fitness • NCDEX Mandi Stocks</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Community Health, Folk Dance Movement &amp; Commodity Stocks
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Empowering 140M+ agrarian families through cultural dance ergonomics, rural fitness conditioning, and forward commodity price risk hedging.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
              <button
                onClick={() => setCampaignSpotlightTab('dance')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  campaignSpotlightTab === 'dance'
                    ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Folk Dance ({DANCE_CAMPAIGNS.length})
              </button>
              <button
                onClick={() => setCampaignSpotlightTab('fitness')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  campaignSpotlightTab === 'fitness'
                    ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Farmer Fitness ({FITNESS_PROGRAMS.length})
              </button>
              <button
                onClick={() => setCampaignSpotlightTab('stocks')}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  campaignSpotlightTab === 'stocks'
                    ? 'bg-white text-emerald-700 font-bold shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mandi Stocks ({AGRI_COMMODITY_STOCKS.length})
              </button>
            </div>

            <button
              onClick={() => onNavigateTab('campaigns')}
              className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
            >
              <span>Explore All Campaigns</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Dance Spotlight */}
        {campaignSpotlightTab === 'dance' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DANCE_CAMPAIGNS.slice(0, 3).map((dance) => (
              <div
                key={dance.id}
                onClick={() => onNavigateTab('campaigns')}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${dance.badgeColor}`}>
                      {dance.style}
                    </span>
                    <span className="font-mono text-emerald-700 font-bold tabular-nums">
                      {dance.participants.toLocaleString()} Enrolled
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">{dance.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                    {dance.description}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Burn: <strong>{dance.caloriesBurnPerHour} kcal/hr</strong></span>
                  <span className="text-emerald-700 font-medium">Join Circle →</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Fitness Spotlight */}
        {campaignSpotlightTab === 'fitness' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FITNESS_PROGRAMS.slice(0, 3).map((fit) => (
              <div
                key={fit.id}
                onClick={() => onNavigateTab('campaigns')}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {fit.category}
                    </span>
                    <span className="font-mono text-slate-500 text-[11px]">{fit.durationMin} mins</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">{fit.name}</h4>
                  <span className="text-xs text-slate-500 block mb-2">Coach: {fit.instructor}</span>
                  <div className="text-[11px] text-slate-600 space-y-1 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-emerald-600 text-[14px]">check</span>
                      <span className="line-clamp-1">{fit.benefits[0]}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{fit.activeFarmers.toLocaleString()} practicing</span>
                  <span className="text-emerald-700 font-medium">Start Session →</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Stocks Spotlight */}
        {campaignSpotlightTab === 'stocks' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {AGRI_COMMODITY_STOCKS.slice(0, 4).map((stock) => (
              <div
                key={stock.symbol}
                onClick={() => onNavigateTab('campaigns')}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs font-mono text-slate-900">{stock.symbol}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-white text-slate-500 border border-slate-200">
                    {stock.exchange}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 block truncate mb-2">{stock.name}</span>
                <div className="flex items-baseline justify-between pt-1 border-t border-slate-200/60">
                  <span className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                    ₹{stock.currentPrice.toLocaleString()}
                  </span>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      stock.changePercent >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {stock.changePercent >= 0 ? '+' : ''}
                    {stock.changePercent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 3: Agricultural Public Services & Credit Integration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Card 1 */}
        <div
          onClick={() => onNavigateTab('voice')}
          className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[18px]">public</span>
              </div>
              <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                Public Good Services
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1.5">Free Smallholder Advisories</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Hyperlocal weather alerts, pest early warnings in local dialects via voice, and
              cadastral moisture records available free to 140M+ farmers.
            </p>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center justify-between text-xs">
            <span className="text-slate-500">Cost to Farmer</span>
            <span className="text-emerald-700 font-bold">₹0.00 (Fully Subsidized)</span>
          </div>
        </div>

        {/* Card 2 */}
        <div
          onClick={() => onNavigateTab('agristack')}
          className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[18px]">account_balance</span>
              </div>
              <span className="text-xs font-semibold text-sky-800 uppercase tracking-wide">
                Banking &amp; Farm Credit
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1.5">Kisan Credit Underwriting</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Verified satellite historical yields and soil moisture history allow rural banks to
              instantly evaluate and disburse loans with low default risk.
            </p>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center justify-between text-xs">
            <span className="text-slate-500">Credit Processing Time</span>
            <span className="text-sky-700 font-bold tabular-nums">38 min (down from 21 days)</span>
          </div>
        </div>

        {/* Card 3 */}
        <div
          onClick={() => onNavigateTab('insurance')}
          className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
              </div>
              <span className="text-xs font-semibold text-amber-800 uppercase tracking-wide">
                PMFBY Insurance Settlement
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1.5">Automated Claim Verification</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Direct crop damage triggers verified via satellite radar eliminate traditional manual
              survey delays and fraudulent claim disputes.
            </p>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center justify-between text-xs">
            <span className="text-slate-500">Claim Dispute Rate</span>
            <span className="text-amber-800 font-bold tabular-nums">72% Dispute Reduction</span>
          </div>
        </div>
      </div>

      {/* Section 4: System Architecture & Data Pipeline */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                System Flow
              </span>
              <span className="text-xs text-slate-400">Integrated Agrarian Architecture</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1">End-to-End Operational Pipeline</h2>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Gateway: 253M+ Plots Synchronized</span>
          </div>
        </div>

        {/* 4-Stage Horizontal Pipeline Flow */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stage 1 */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col justify-between hover:border-slate-300 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400">STAGE 01</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                  Registry
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">Farmer &amp; Land Database</h4>
              <ul className="text-xs text-slate-600 space-y-1.5 mb-4">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Verified Farmer ID records</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Geo-tagged plot boundaries</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Seasonal digital crop surveys</span>
                </li>
              </ul>
            </div>
            <div className="text-[11px] font-medium p-2 bg-white rounded border border-slate-200 text-emerald-700 flex items-center justify-between">
              <span>Latency</span>
              <span>Real-time sync</span>
            </div>
          </div>

          {/* Stage 2 */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col justify-between hover:border-slate-300 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-sky-600">STAGE 02</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                  Data Network
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">Secure API Gateway</h4>
              <ul className="text-xs text-slate-600 space-y-1.5 mb-4">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                  <span>Standardized farm data APIs</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                  <span>Farmer data consent protocol</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                  <span>Encrypted privacy-safe ledger</span>
                </li>
              </ul>
            </div>
            <div className="text-[11px] font-medium p-2 bg-white rounded border border-slate-200 text-sky-700 flex items-center justify-between">
              <span>Throughput</span>
              <span className="tabular-nums">14,200 req/sec</span>
            </div>
          </div>

          {/* Stage 3 */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col justify-between hover:border-slate-300 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-600">STAGE 03</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Intelligence
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">Plantio AI Analytics</h4>
              <ul className="text-xs text-slate-600 space-y-1.5 mb-4">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Satellite soil moisture scans</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Crop phenology growth models</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>On-device voice translation</span>
                </li>
              </ul>
            </div>
            <div className="text-[11px] font-medium p-2 bg-white rounded border border-slate-200 text-emerald-700 flex items-center justify-between">
              <span>Model Speed</span>
              <span className="tabular-nums">18ms on device</span>
            </div>
          </div>

          {/* Stage 4 */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col justify-between hover:border-slate-300 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-amber-600">STAGE 04</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                  Action
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">Farmer &amp; Market Benefits</h4>
              <ul className="text-xs text-slate-600 space-y-1.5 mb-4">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  <span>Faster crop loss disbursements</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  <span>Targeted micro-irrigation advice</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  <span>Hassle-free instant farm credit</span>
                </li>
              </ul>
            </div>
            <div className="text-[11px] font-medium p-2 bg-white rounded border border-slate-200 text-amber-800 flex items-center justify-between">
              <span>Value Shielded</span>
              <span className="tabular-nums">₹4,820 Cr Capital</span>
            </div>
          </div>
        </div>
      </div>

      {/* Current Local Weather Conditions for Monitored Farmland (Live API & Ground Sensors) */}
      <FarmlandLocalWeatherConditions />

      {/* Live Doppler Weather Radar Overlay & Wind Vector Tracking */}
      <DopplerWeatherRadarWidget onOpenBroadcast={onOpenBroadcast} />

      {/* D3 Interactive Map Visualization: SAR Soil Moisture Across Farm Sectors */}
      <D3SoilMoistureMap onOpenBroadcast={onOpenBroadcast} />

      {/* Section 5: Real-time Field Telemetry & Visual Geospatial Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Geospatial Satellite imagery box */}
        <div className="lg:col-span-8 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Multi-Spectral Radar Observation
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  Rajasthan Arid Basin Soil Telemetry
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Orbit Pass 108
                </span>
                <span className="text-xs text-slate-500">Polarization: VV + VH</span>
              </div>
            </div>

            {/* Satellite image container with HUD labels */}
            <div className="relative w-full h-80 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 group">
              <img
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
                alt="Synthetic aperture radar and multi-spectral satellite imagery of an arid agrarian basin in Rajasthan India"
                src={satelliteImgUrl}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  // Fallback if network blocked
                  e.currentTarget.style.display = 'none';
                }}
              />

              {/* Styled Fallback / Map Canvas Overlay */}
              <div className="absolute inset-0 p-4 flex flex-col justify-between pointer-events-none">
                <div className="flex justify-between items-start">
                  <div className="bg-white/95 backdrop-blur-md p-2 rounded-lg text-[11px] text-slate-800 shadow-xs border border-slate-200 space-y-0.5 pointer-events-auto">
                    <div className="font-medium font-mono">26.9157° N, 70.9083° E (Jaisalmer)</div>
                    <div className="text-sky-700 font-semibold tabular-nums">
                      Dielectric Constant: 14.8 mS/m
                    </div>
                  </div>
                  <div className="bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-lg text-xs text-emerald-700 font-semibold shadow-xs border border-slate-200 flex items-center gap-1.5 pointer-events-auto">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Khadin Reservoir: 68% Filled</span>
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div className="bg-white/95 backdrop-blur-md p-2 rounded-lg text-[11px] shadow-xs border border-slate-200 pointer-events-auto">
                    <div className="text-slate-500">Rainfall Anomaly: -42mm deficit</div>
                    <div className="text-amber-700 font-bold">Supplemental irrigation advised</div>
                  </div>
                  <div className="text-[11px] font-semibold bg-emerald-700 text-white px-2.5 py-1 rounded shadow-xs">
                    10m x 10m Resolution
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Soil & Field metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                <span className="text-xs text-slate-500 block">Root Soil Moisture</span>
                <span className="text-sm font-bold text-emerald-700 tabular-nums">0.198 m³/m³</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                <span className="text-xs text-slate-500 block">Surface Roughness</span>
                <span className="text-sm font-bold text-slate-800 tabular-nums">1.24 cm RMS</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                <span className="text-xs text-slate-500 block">Vegetation Index (NDVI)</span>
                <span className="text-sm font-bold text-sky-700 tabular-nums">0.582 (Healthy)</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                <span className="text-xs text-slate-500 block">Evapotranspiration</span>
                <span className="text-sm font-bold text-amber-700 tabular-nums">4.2 mm/day</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Local Language Voice Advisory */}
        <div className="lg:col-span-4 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Voice Assistant
                </span>
                <span className="text-xs text-slate-400">Indic Speech Engine</span>
              </div>
              <span className="text-xs font-semibold text-emerald-700">Hindi / Marwari</span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Farmer Voice Queries</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
              Real-time speech translation and AI response for farmers asking questions in their native
              dialect.
            </p>

            {/* Audio Waveform Visualizer */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 mb-4">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>Acoustic Audio Input</span>
                <span className="font-semibold text-sky-700 tabular-nums">-14.2 dB</span>
              </div>
              <div className="flex items-end gap-1.5 h-12 py-1 justify-center">
                <span className="w-1.5 bg-emerald-500 rounded-full animate-pulse h-4"></span>
                <span className="w-1.5 bg-emerald-600 rounded-full animate-pulse h-8"></span>
                <span className="w-1.5 bg-emerald-600 rounded-full animate-pulse h-12"></span>
                <span className="w-1.5 bg-sky-500 rounded-full animate-pulse h-6"></span>
                <span className="w-1.5 bg-sky-600 rounded-full animate-pulse h-10"></span>
                <span className="w-1.5 bg-emerald-600 rounded-full animate-pulse h-11"></span>
                <span className="w-1.5 bg-emerald-500 rounded-full animate-pulse h-5"></span>
                <span className="w-1.5 bg-emerald-600 rounded-full animate-pulse h-9"></span>
                <span className="w-1.5 bg-sky-500 rounded-full animate-pulse h-4"></span>
                <span className="w-1.5 bg-emerald-600 rounded-full animate-pulse h-7"></span>
              </div>
              <div className="mt-2 pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                <span className="text-slate-500">Query Category:</span>
                <span className="text-emerald-700 font-semibold">Irrigation Timing</span>
              </div>
            </div>

            {/* Interactive Dialogue Card */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 space-y-2.5 mb-4">
              <div>
                <span className="text-[11px] font-semibold text-amber-800 uppercase block">
                  Farmer Inbound Audio (Marwari):
                </span>
                <p className="text-xs text-slate-800 mt-1 font-medium bg-white p-2 rounded border border-slate-200/60">
                  "चना में इब पानी देवणो है के नी? जमीन में नमी कितरी बची है?"
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-sky-800 uppercase block">
                  Instant Translation:
                </span>
                <p className="text-xs text-slate-600 mt-0.5">
                  "Should I irrigate the chickpea crop now? How much soil moisture remains in the field?"
                </p>
              </div>
              <div className="pt-2 border-t border-slate-200/80">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-emerald-800 uppercase block">
                    AI Automated Advice:
                  </span>
                  <button
                    onClick={() =>
                      onPlayVoiceResponse(
                        'खदीन में नमी पर्याप्त है। अभी सिंचाई टालें; 8 दिन बाद फली बनते समय 20mm पूरक पानी दें।'
                      )
                    }
                    className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium hover:text-emerald-800 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {isPlayingVoice ? 'volume_up' : 'play_circle'}
                    </span>
                    <span>{isPlayingVoice ? 'Playing...' : 'Play Audio'}</span>
                  </button>
                </div>
                <p className="text-xs text-emerald-900 mt-1 font-medium bg-emerald-50/80 p-2 rounded border border-emerald-200/60">
                  "खदीन में नमी पर्याप्त है। अभी सिंचाई टालें; 8 दिन बाद फली बनते समय 20mm पूरक पानी दें।"
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenBroadcast}
              className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">mic</span>
              <span>Broadcast Advisory</span>
            </button>
            <button
              onClick={onOpenConfig}
              className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors border border-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">tune</span>
              <span>Config</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
