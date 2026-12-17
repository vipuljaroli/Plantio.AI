import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';

export interface FarmSector {
  id: string;
  name: string;
  code: string;
  polygon: [number, number][]; // SVG coordinate points
  soilMoisture: number; // m3/m3 (0.08 - 0.29)
  dielectricConstant: number; // mS/m (8.5 - 22.4)
  crop: string;
  areaHa: number;
  soilType: string;
  bundHeightM: number;
  khadinConnected: boolean;
  status: 'Optimal' | 'Moisture Deficit' | 'Critical Wilting' | 'High Retention';
  recommendation: string;
}

const FARM_SECTORS: FarmSector[] = [
  {
    id: 'SEC-A1',
    name: 'Kuldhara Khadin Bed (Core Basin)',
    code: 'RAJ-JSL-KH-09823',
    polygon: [
      [140, 90],
      [270, 80],
      [310, 150],
      [280, 220],
      [160, 230],
      [110, 160],
    ],
    soilMoisture: 0.238,
    dielectricConstant: 18.6,
    crop: 'Chickpea (Desi Gram)',
    areaHa: 18.4,
    soilType: 'Deep Alluvial Silt-Clay',
    bundHeightM: 2.4,
    khadinConnected: true,
    status: 'Optimal',
    recommendation: 'Deep moisture retention intact. Withhold supplementary irrigation for 6 days.',
  },
  {
    id: 'SEC-A2',
    name: 'Kuldhara North-East Slopes',
    code: 'RAJ-JSL-KH-09824',
    polygon: [
      [270, 80],
      [420, 60],
      [450, 130],
      [330, 170],
      [310, 150],
    ],
    soilMoisture: 0.174,
    dielectricConstant: 13.8,
    crop: 'Mustard (T-59 Varuna)',
    areaHa: 12.2,
    soilType: 'Sandy Loam with Gravel',
    bundHeightM: 1.6,
    khadinConnected: false,
    status: 'Optimal',
    recommendation: 'Adequate vegetative moisture. Schedule rosette inspection at Day 25.',
  },
  {
    id: 'SEC-B1',
    name: 'Bhuana Drip Terraces',
    code: 'RAJ-JSL-SM-04112',
    polygon: [
      [330, 170],
      [450, 130],
      [510, 210],
      [440, 270],
      [340, 250],
    ],
    soilMoisture: 0.142,
    dielectricConstant: 11.2,
    crop: 'Mustard (Varuna)',
    areaHa: 15.6,
    soilType: 'Arid Sandy Loam',
    bundHeightM: 1.4,
    khadinConnected: false,
    status: 'Moisture Deficit',
    recommendation: 'Topsoil deficit of 0.018 m³/m³. Micro-drip irrigation recommended tonight.',
  },
  {
    id: 'SEC-B2',
    name: 'Pokhran Agri-Voltaic Solar Array',
    code: 'RAJ-JSL-PK-11048',
    polygon: [
      [440, 270],
      [570, 240],
      [610, 320],
      [480, 360],
      [420, 330],
    ],
    soilMoisture: 0.198,
    dielectricConstant: 15.4,
    crop: 'Agri-Voltaic Cumin (Jeera)',
    areaHa: 10.0,
    soilType: 'Partial-Shaded Sandy Loam',
    bundHeightM: 1.8,
    khadinConnected: true,
    status: 'Optimal',
    recommendation: 'Solar canopy shade has cut evaporative demand by 38%. Zero stress observed.',
  },
  {
    id: 'SEC-C1',
    name: 'Lathi Arid Ridge & Dune Margin',
    code: 'RAJ-JSL-LT-07821',
    polygon: [
      [40, 210],
      [140, 200],
      [170, 290],
      [110, 360],
      [30, 310],
    ],
    soilMoisture: 0.108,
    dielectricConstant: 8.9,
    crop: 'Barley (RD-2552)',
    areaHa: 22.0,
    soilType: 'Coarse Desert Sand',
    bundHeightM: 0.9,
    khadinConnected: false,
    status: 'Critical Wilting',
    recommendation: 'Critical wilting threshold reached. Emergency supplementary pulse advised.',
  },
  {
    id: 'SEC-C2',
    name: 'Sankhra Southern Depression',
    code: 'RAJ-JSL-SK-05491',
    polygon: [
      [170, 290],
      [280, 280],
      [320, 370],
      [220, 410],
      [150, 380],
    ],
    soilMoisture: 0.185,
    dielectricConstant: 14.9,
    crop: 'Cluster Bean (Guar)',
    areaHa: 14.5,
    soilType: 'Medium Sandy Loam',
    bundHeightM: 2.0,
    khadinConnected: true,
    status: 'Optimal',
    recommendation: 'Soil pore moisture steady. Root nodulation progressing favorably.',
  },
  {
    id: 'SEC-D1',
    name: 'Danwar Khadin Runoff Inflow',
    code: 'RAJ-JSL-DN-02941',
    polygon: [
      [280, 220],
      [340, 250],
      [420, 330],
      [320, 370],
      [280, 280],
    ],
    soilMoisture: 0.265,
    dielectricConstant: 21.0,
    crop: 'Desi Chickpea & Legumes',
    areaHa: 16.8,
    soilType: 'Heavy Clay Khadin Inflow',
    bundHeightM: 2.8,
    khadinConnected: true,
    status: 'High Retention',
    recommendation: 'Sluice gate 02 retaining 68% Khadin inflow. Optimal moisture reservoir.',
  },
  {
    id: 'SEC-D2',
    name: 'Ramgarh Western Border Outpost',
    code: 'RAJ-JSL-RM-08204',
    polygon: [
      [480, 110],
      [620, 90],
      [650, 190],
      [540, 220],
      [490, 170],
    ],
    soilMoisture: 0.134,
    dielectricConstant: 10.4,
    crop: 'Drought-Tolerant Mustard',
    areaHa: 19.1,
    soilType: 'Calcareous Sandy Loam',
    bundHeightM: 1.2,
    khadinConnected: false,
    status: 'Moisture Deficit',
    recommendation: 'Windward desert breeze accelerating soil crusting. Mulching recommended.',
  },
];

interface D3SoilMoistureMapProps {
  onSelectSector?: (sector: FarmSector) => void;
  onOpenBroadcast?: () => void;
}

export const D3SoilMoistureMap: React.FC<D3SoilMoistureMapProps> = ({
  onSelectSector,
  onOpenBroadcast,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [selectedSector, setSelectedSector] = useState<FarmSector>(FARM_SECTORS[0]);
  const [hoveredSector, setHoveredSector] = useState<FarmSector | null>(null);
  const [metricMode, setMetricMode] = useState<'moisture' | 'dielectric' | 'flow'>('moisture');
  const [cropFilter, setCropFilter] = useState<string>('All');
  const [zoomScale, setZoomScale] = useState<number>(1);

  // Filtered sectors
  const filteredSectors = useMemo(() => {
    if (cropFilter === 'All') return FARM_SECTORS;
    return FARM_SECTORS.filter((s) => s.crop.toLowerCase().includes(cropFilter.toLowerCase()));
  }, [cropFilter]);

  // D3 Color Scales
  const moistureColorScale = useMemo(() => {
    // 0.08 (Wilting) to 0.28 (Field capacity)
    return d3
      .scaleLinear<string>()
      .domain([0.09, 0.14, 0.20, 0.28])
      .range(['#f43f5e', '#f59e0b', '#10b981', '#0284c7'])
      .clamp(true);
  }, []);

  const dielectricColorScale = useMemo(() => {
    return d3
      .scaleLinear<string>()
      .domain([8.0, 12.0, 16.0, 22.0])
      .range(['#fb7185', '#fbbf24', '#34d399', '#38bdf8'])
      .clamp(true);
  }, []);

  // Hydrological drainage stream lines that flow towards Khadin depressions
  const streamLines = useMemo(() => {
    return [
      'M 420,60 Q 350,110 270,140 T 210,180',
      'M 540,100 Q 480,180 380,220 T 290,260',
      'M 80,180 Q 120,230 160,250 T 230,320',
      'M 580,240 Q 490,280 390,310 T 290,320',
    ];
  }, []);

  // Initialize and update D3 Map
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const g = svg.select<SVGGElement>('#map-viewport-group');

    // Zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 3.5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        setZoomScale(event.transform.k);
      });

    svg.call(zoom);

    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  const handleZoomIn = () => {
    if (!svgRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(d3.zoom<SVGSVGElement, unknown>().scaleBy, 1.3);
  };

  const handleZoomOut = () => {
    if (!svgRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(d3.zoom<SVGSVGElement, unknown>().scaleBy, 0.7);
  };

  const handleResetZoom = () => {
    if (!svgRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(400)
      .call(d3.zoom<SVGSVGElement, unknown>().transform, d3.zoomIdentity);
  };

  const getSectorColor = (sector: FarmSector) => {
    if (metricMode === 'moisture') {
      return moistureColorScale(sector.soilMoisture);
    }
    if (metricMode === 'dielectric') {
      return dielectricColorScale(sector.dielectricConstant);
    }
    return sector.khadinConnected ? '#059669' : '#d97706';
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs mb-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
            <span className="material-symbols-outlined text-[20px]">map</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                D3 Spatial Cartography
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] text-slate-500 font-medium">SAR Backscatter &amp; Cadastral Mesh</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Sector-Wise SAR Soil Moisture &amp; Khadin Hydrological Grid
            </h2>
          </div>
        </div>

        {/* Layer & Crop Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Metric Selector */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setMetricMode('moisture')}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                metricMode === 'moisture'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Moisture ($m^3/m^3$)
            </button>
            <button
              onClick={() => setMetricMode('dielectric')}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                metricMode === 'dielectric'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dielectric ($\epsilon_r$)
            </button>
            <button
              onClick={() => setMetricMode('flow')}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                metricMode === 'flow'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Drainage Flow
            </button>
          </div>

          {/* Crop Filter */}
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-emerald-600"
          >
            <option value="All">All Crops</option>
            <option value="Chickpea">Chickpea (Gram)</option>
            <option value="Mustard">Mustard</option>
            <option value="Barley">Barley</option>
            <option value="Cumin">Cumin (Jeera)</option>
          </select>
        </div>
      </div>

      {/* Main Grid: D3 Map (7 cols) + Sector Detail Panel (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Map Canvas: 7 cols */}
        <div
          ref={containerRef}
          className="xl:col-span-7 bg-slate-950 rounded-xl overflow-hidden relative border border-slate-800 shadow-inner flex flex-col justify-between"
          style={{ minHeight: '440px' }}
        >
          {/* Top HUD Controls Overlay */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
            <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 text-[11px] text-slate-200 pointer-events-auto flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-mono">Sentinel-1C &amp; NISAR Dual-Pol (Pass 108)</span>
              <span className="text-slate-500">|</span>
              <span className="text-emerald-400 font-mono font-semibold">10m Cadastral Mesh</span>
            </div>

            {/* D3 Zoom Buttons */}
            <div className="flex items-center gap-1 pointer-events-auto">
              <button
                onClick={handleZoomIn}
                className="w-7 h-7 rounded bg-slate-800/90 text-slate-200 hover:bg-slate-700 border border-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                title="Zoom In"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
              </button>
              <button
                onClick={handleZoomOut}
                className="w-7 h-7 rounded bg-slate-800/90 text-slate-200 hover:bg-slate-700 border border-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <span className="material-symbols-outlined text-[16px]">remove</span>
              </button>
              <button
                onClick={handleResetZoom}
                className="px-2 h-7 rounded bg-slate-800/90 text-slate-300 hover:bg-slate-700 border border-slate-600 text-[10px] font-mono flex items-center justify-center transition-colors cursor-pointer"
                title="Reset View"
              >
                Reset
              </button>
            </div>
          </div>

          {/* D3 SVG Canvas */}
          <svg
            ref={svgRef}
            viewBox="0 0 700 450"
            className="w-full h-full cursor-grab active:cursor-grabbing select-none"
            style={{ minHeight: '440px' }}
          >
            <defs>
              {/* Subtle Grid Pattern */}
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.4" />
              </pattern>

              {/* Glowing hover filter */}
              <filter id="sector-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Viewport group for Zoom/Pan */}
            <g id="map-viewport-group">
              {/* Grid Background */}
              <rect x="-200" y="-200" width="1100" height="850" fill="url(#grid-pattern)" />

              {/* Topographic Contour Water Catchment Area */}
              <ellipse cx="230" cy="180" rx="190" ry="140" fill="#0284c7" fillOpacity="0.06" stroke="#0284c7" strokeWidth="1" strokeDasharray="4 4" />
              <ellipse cx="230" cy="180" rx="110" ry="80" fill="#059669" fillOpacity="0.08" stroke="#059669" strokeWidth="1" strokeDasharray="3 3" />

              {/* Hydrological Drainage Runoff Streamlines */}
              {streamLines.map((pathStr, idx) => (
                <path
                  key={`stream-${idx}`}
                  d={pathStr}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={metricMode === 'flow' ? 2.5 : 1.2}
                  strokeDasharray="5 4"
                  strokeOpacity={metricMode === 'flow' ? 0.9 : 0.4}
                  className={metricMode === 'flow' ? 'animate-pulse' : ''}
                />
              ))}

              {/* Farm Sector Polygons */}
              {filteredSectors.map((sector) => {
                const pointsStr = sector.polygon.map((p) => p.join(',')).join(' ');
                const isSelected = selectedSector.id === sector.id;
                const isHovered = hoveredSector?.id === sector.id;
                const fillColor = getSectorColor(sector);

                // Calculate centroid for label
                const cx = sector.polygon.reduce((acc, p) => acc + p[0], 0) / sector.polygon.length;
                const cy = sector.polygon.reduce((acc, p) => acc + p[1], 0) / sector.polygon.length;

                return (
                  <g
                    key={sector.id}
                    onClick={() => {
                      setSelectedSector(sector);
                      if (onSelectSector) onSelectSector(sector);
                    }}
                    onMouseEnter={() => setHoveredSector(sector)}
                    onMouseLeave={() => setHoveredSector(null)}
                    className="cursor-pointer transition-all duration-200"
                  >
                    {/* Polygon boundary */}
                    <polygon
                      points={pointsStr}
                      fill={fillColor}
                      fillOpacity={isSelected ? 0.85 : isHovered ? 0.75 : 0.55}
                      stroke={isSelected ? '#ffffff' : isHovered ? '#38bdf8' : '#94a3b8'}
                      strokeWidth={isSelected ? 3 : isHovered ? 2 : 1}
                      filter={isSelected || isHovered ? 'url(#sector-glow)' : undefined}
                    />

                    {/* Sector Code label */}
                    <text
                      x={cx}
                      y={cy - 6}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={11}
                      fontWeight="bold"
                      fontFamily="monospace"
                      className="pointer-events-none drop-shadow"
                    >
                      {sector.id}
                    </text>

                    {/* Moisture readout */}
                    <text
                      x={cx}
                      y={cy + 8}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize={10}
                      fontWeight="600"
                      fontFamily="monospace"
                      className="pointer-events-none drop-shadow"
                    >
                      {metricMode === 'moisture'
                        ? `${sector.soilMoisture} m³`
                        : metricMode === 'dielectric'
                        ? `${sector.dielectricConstant} ε`
                        : `${sector.areaHa} ha`}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Bottom HUD: Legend and Dynamic Status */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            {/* Color Gradient Legend Bar */}
            <div className="bg-slate-900/90 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-700/80 text-[11px] pointer-events-auto">
              <div className="flex items-center justify-between text-slate-300 text-[10px] mb-1">
                <span className="text-rose-400 font-semibold">Wilting (0.09)</span>
                <span className="text-slate-400">0.14</span>
                <span className="text-emerald-400 font-semibold">Optimal (0.20)</span>
                <span className="text-sky-400 font-semibold">Capacity (0.28 m³/m³)</span>
              </div>
              <div
                className="w-56 h-2 rounded-full"
                style={{
                  background:
                    'linear-gradient(to right, #f43f5e 0%, #f59e0b 35%, #10b981 70%, #0284c7 100%)',
                }}
              ></div>
            </div>

            {/* Coordinates & Active Scale */}
            <div className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-slate-700/80 text-[10px] text-slate-400 font-mono pointer-events-auto">
              Zoom: {Math.round(zoomScale * 100)}% • Khadin Bund Sluice: Active
            </div>
          </div>
        </div>

        {/* Sector Detail & Agronomic Inspector Panel: 5 cols */}
        <div className="xl:col-span-5 bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex flex-col justify-between">
          <div>
            {/* Sector Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-slate-900 text-white">
                    {selectedSector.id}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                      selectedSector.status === 'Optimal' || selectedSector.status === 'High Retention'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : selectedSector.status === 'Moisture Deficit'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {selectedSector.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{selectedSector.name}</h3>
                <span className="text-[11px] font-mono text-slate-500">{selectedSector.code}</span>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-400 block">Cadastral Area</span>
                <span className="text-base font-bold text-slate-900 tabular-nums">
                  {selectedSector.areaHa} ha
                </span>
              </div>
            </div>

            {/* Core Radar & Soil Metrics */}
            <div className="grid grid-cols-2 gap-2.5 mb-3">
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                  Volumetric Moisture
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold font-mono text-emerald-700 tabular-nums">
                    {selectedSector.soilMoisture}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">m³/m³</span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-1">
                  PWP Margin: +{(selectedSector.soilMoisture - 0.09).toFixed(3)}
                </span>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                  SAR Dielectric Constant
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold font-mono text-sky-700 tabular-nums">
                    {selectedSector.dielectricConstant}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">mS/m</span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-1">
                  C-band Penetration: ~5.6cm
                </span>
              </div>
            </div>

            {/* Soil Texture & Hydrology */}
            <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-1.5 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Cultivated Crop:</span>
                <span className="font-semibold text-slate-800">{selectedSector.crop}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Soil Classification:</span>
                <span className="font-semibold text-slate-800">{selectedSector.soilType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Khadin Earthen Bund:</span>
                <span className="font-semibold text-emerald-700 font-mono">
                  {selectedSector.bundHeightM}m Height • {selectedSector.khadinConnected ? 'Active Drainage' : 'Dry Upland'}
                </span>
              </div>
            </div>

            {/* Agronomic Radar Recommendation */}
            <div className="p-3 bg-emerald-50/70 rounded-lg border border-emerald-200 text-xs space-y-1 mb-2">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <span className="material-symbols-outlined text-[16px] text-emerald-700">psychology</span>
                <span>SAR Agronomic Recommendation:</span>
              </div>
              <p className="text-emerald-800 text-[11px] leading-relaxed">
                {selectedSector.recommendation}
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
            {onOpenBroadcast && (
              <button
                onClick={onOpenBroadcast}
                className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">campaign</span>
                <span>Dispatch Sector Advisory</span>
              </button>
            )}

            <button
              onClick={() =>
                alert(
                  `Exporting high-resolution GeoTIFF SAR vector parcel data for ${selectedSector.code}...`
                )
              }
              className="py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-700 font-medium text-xs border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
              title="Download Shapefile"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              <span>GIS Vector</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
