import React, { useState } from 'react';

export const RadarView: React.FC = () => {
  const [activeLayer, setActiveLayer] = useState<'dielectric' | 'runoff' | 'ndvi' | 'roughness'>('dielectric');
  const [polarization, setPolarization] = useState<'VV+VH' | 'VV' | 'VH'>('VV+VH');
  const [zoomLevel, setZoomLevel] = useState(1);

  const satelliteImgUrl =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAWPpfE6hQHj9CPDlW102BQF3Ozk82SdsOljY25oBeGh3I_Qdch3z9ao165UXtDk3Sbp6YvtxFc0f-xRlWPX4DP9JcUOlvRBrf-9ZVb-dW6iVmZ6a2EKkCj-BQtq12E7Y3BnUglWgfRxadsexZbQThS9PmTrfVgdvfSmfpGfYwq0mvM_LIIWA122V8aFUjdKKVc0Q-ttbKN9Ggg9qvYq0wDIwgIRYJA08tj3lb2jmLBZzUunfrrmqyeRQ';

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Top Header */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
              SAR &amp; Spaceborne GIS
            </span>
            <span className="text-xs text-slate-500 font-mono">NISAR / Sentinel-1 Sync</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Geospatial Radar &amp; Soil Telemetry</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            10-meter synthetic aperture radar penetration mapping root-zone volumetric moisture,
            sub-surface Khadin runoff accumulation, and arid saline crust dynamics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
            <span className="text-slate-400 block">Orbit Cycle</span>
            <span className="font-semibold text-slate-800">12 Days (Pass 108)</span>
          </div>
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
            <span className="text-emerald-700 font-medium block">Ground Resolution</span>
            <span className="font-bold text-emerald-800 tabular-nums">10m × 10m Pixel</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Canvas: 8 cols */}
        <div className="xl:col-span-8 bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">Multi-Spectral Radar Viewport</span>
                <span className="text-[11px] font-mono text-slate-400">Jaisalmer Arid Basin</span>
              </div>

              {/* Layer switch buttons */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                <button
                  onClick={() => setActiveLayer('dielectric')}
                  className={`px-2.5 py-1 rounded transition-all font-medium ${
                    activeLayer === 'dielectric'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Soil Dielectric
                </button>
                <button
                  onClick={() => setActiveLayer('runoff')}
                  className={`px-2.5 py-1 rounded transition-all font-medium ${
                    activeLayer === 'runoff'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Khadin Runoff
                </button>
                <button
                  onClick={() => setActiveLayer('ndvi')}
                  className={`px-2.5 py-1 rounded transition-all font-medium ${
                    activeLayer === 'ndvi'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  NDVI Vigor
                </button>
                <button
                  onClick={() => setActiveLayer('roughness')}
                  className={`px-2.5 py-1 rounded transition-all font-medium ${
                    activeLayer === 'roughness'
                      ? 'bg-white text-emerald-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Roughness
                </button>
              </div>
            </div>

            {/* Satellite container with overlays */}
            <div className="relative w-full h-[400px] rounded-lg overflow-hidden bg-slate-950 border border-slate-200">
              <img
                src={satelliteImgUrl}
                alt="Synthetic aperture radar and multi-spectral satellite imagery of an arid agrarian basin in Rajasthan"
                className="w-full h-full object-cover transition-transform duration-300"
                style={{ transform: `scale(${zoomLevel})` }}
              />

              {/* Dynamic HUD Overlay based on layer */}
              <div className="absolute inset-0 p-4 pointer-events-none flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div className="bg-white/95 backdrop-blur-md p-2.5 rounded-lg border border-slate-200 text-xs shadow-xs space-y-1 pointer-events-auto">
                    <div className="font-semibold text-slate-800">
                      Active Layer:{' '}
                      <span className="text-emerald-700 font-bold uppercase">
                        {activeLayer}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Center: 26.9157° N, 70.9083° E
                    </div>
                    <div className="text-[11px] text-sky-700 font-medium">
                      Backscatter Coefficient: -16.4 dB (VH) / -9.2 dB (VV)
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    <button
                      onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2))}
                      className="w-7 h-7 rounded bg-white text-slate-700 shadow-xs border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      title="Zoom In"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                    </button>
                    <button
                      onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 1))}
                      className="w-7 h-7 rounded bg-white text-slate-700 shadow-xs border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      title="Zoom Out"
                    >
                      <span className="material-symbols-outlined text-[16px]">remove</span>
                    </button>
                    <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded text-xs text-slate-700 border border-slate-200 font-mono">
                      {Math.round(zoomLevel * 100)}%
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div className="bg-white/95 backdrop-blur-md p-2.5 rounded-lg border border-slate-200 text-xs shadow-xs pointer-events-auto space-y-0.5">
                    <div className="text-slate-600 font-medium">
                      Khadin Bed Retention: <strong className="text-emerald-700">68% Storage</strong>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Subsurface Moisture Depth: 0 - 45 cm
                    </div>
                  </div>

                  <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 shadow-xs pointer-events-auto">
                    Polarization Mode: <span className="text-sky-700">{polarization}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Bottom Telemetry Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <span className="text-xs text-slate-500 block">Root Soil Moisture</span>
              <span className="text-base font-bold text-emerald-700 font-mono">0.198 m³/m³</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <span className="text-xs text-slate-500 block">Surface Roughness</span>
              <span className="text-base font-bold text-slate-800 font-mono">1.24 cm RMS</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <span className="text-xs text-slate-500 block">Vegetation Index (NDVI)</span>
              <span className="text-base font-bold text-sky-700 font-mono">0.582 (Healthy)</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
              <span className="text-xs text-slate-500 block">Evapotranspiration</span>
              <span className="text-base font-bold text-amber-700 font-mono">4.2 mm/day</span>
            </div>
          </div>
        </div>

        {/* Right Radar Settings & Analysis: 4 cols */}
        <div className="xl:col-span-4 bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3">SAR Calibration Parameters</h3>

            <div className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                <span className="text-xs font-semibold text-slate-700 block mb-2">
                  Polarization Channel Selection
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['VV+VH', 'VV', 'VH'] as const).map((pol) => (
                    <button
                      key={pol}
                      onClick={() => setPolarization(pol)}
                      className={`py-1.5 text-xs rounded font-medium transition-colors ${
                        polarization === pol
                          ? 'bg-emerald-600 text-white shadow-xs font-bold'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {pol}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Dielectric Constant (ε):</span>
                  <span className="font-mono font-bold text-sky-700">14.8 mS/m</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Penetration Wavelength:</span>
                  <span className="font-mono font-bold text-slate-800">C-band (5.6 cm)</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Incidence Angle:</span>
                  <span className="font-mono font-bold text-slate-800">38.4°</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Salinity Index:</span>
                  <span className="font-mono font-bold text-emerald-700">Low (0.4 dS/m)</span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
                <span className="text-xs font-semibold text-slate-800 block mb-1">
                  Arid Water Harvesting Advisory
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Due to deep clay sub-stratum retention in the Khadin depression, soil moisture at
                  20cm depth is 34% higher than surrounding desert tracts. Zero emergency irrigation
                  needed for 8 days.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={() => alert('Radar pass export initiated: Raw GeoTIFF (VV+VH) downloading.')}
              className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span className="material-symbols-outlined text-[16px]">file_download</span>
              <span>Export Raw SAR GeoTIFF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
