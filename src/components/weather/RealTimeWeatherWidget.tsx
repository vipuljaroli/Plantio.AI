import React, { useState, useEffect } from 'react';

interface WeatherStation {
  id: string;
  name: string;
  coordinates: string;
  elevation: string;
  tempC: number;
  feelsLikeC: number;
  humidity: number; // percentage
  rainProbability: number; // percentage
  windSpeedKm: number;
  windDirection: string;
  uvIndex: number;
  solarRadiation: number; // W/m2
  dewPointC: number;
  evapotranspiration: number; // mm/day
  condition: 'Sunny' | 'Partly Cloudy' | 'Dry Heat' | 'Dust Haze';
  conditionIcon: string;
  soilMoistureEvapImpact: string;
  hourly: { time: string; temp: number; rainProb: number; humidity: number }[];
}

const WEATHER_STATIONS: WeatherStation[] = [
  {
    id: 'AWS-JSL-04',
    name: 'ICAR-CAZRI Jaisalmer AWS',
    coordinates: '26.9157° N, 70.9083° E',
    elevation: '225m AMSL',
    tempC: 34.2,
    feelsLikeC: 36.8,
    humidity: 28,
    rainProbability: 18,
    windSpeedKm: 16.4,
    windDirection: 'SW (220°)',
    uvIndex: 9,
    solarRadiation: 885,
    dewPointC: 12.4,
    evapotranspiration: 4.8,
    condition: 'Dry Heat',
    conditionIcon: 'wb_sunny',
    soilMoistureEvapImpact: 'Accelerated topsoil drying (0-10cm: -0.014 m³/day). Root-zone (30cm) remains insulated in Khadin basin.',
    hourly: [
      { time: '10:00', temp: 32, rainProb: 10, humidity: 32 },
      { time: '12:00', temp: 35, rainProb: 15, humidity: 26 },
      { time: '14:00', temp: 37, rainProb: 20, humidity: 22 },
      { time: '16:00', temp: 36, rainProb: 18, humidity: 25 },
      { time: '18:00', temp: 33, rainProb: 12, humidity: 30 },
      { time: '20:00', temp: 30, rainProb: 5, humidity: 38 },
    ],
  },
  {
    id: 'AWS-PKR-02',
    name: 'Pokhran Agrarian Field Station',
    coordinates: '26.8834° N, 71.1205° E',
    elevation: '233m AMSL',
    tempC: 35.6,
    feelsLikeC: 37.9,
    humidity: 24,
    rainProbability: 12,
    windSpeedKm: 19.2,
    windDirection: 'WSW (245°)',
    uvIndex: 10,
    solarRadiation: 910,
    dewPointC: 10.8,
    evapotranspiration: 5.2,
    condition: 'Sunny',
    conditionIcon: 'sunny',
    soilMoistureEvapImpact: 'High atmospheric evaporative demand. Supplemental drip irrigation advised for mustard plots.',
    hourly: [
      { time: '10:00', temp: 33, rainProb: 8, humidity: 28 },
      { time: '12:00', temp: 36, rainProb: 10, humidity: 23 },
      { time: '14:00', temp: 38, rainProb: 14, humidity: 19 },
      { time: '16:00', temp: 37, rainProb: 12, humidity: 22 },
      { time: '18:00', temp: 34, rainProb: 10, humidity: 27 },
      { time: '20:00', temp: 31, rainProb: 5, humidity: 34 },
    ],
  },
  {
    id: 'AWS-BMR-07',
    name: 'Barmer Arid Basin Hub',
    coordinates: '25.7521° N, 71.3967° E',
    elevation: '182m AMSL',
    tempC: 36.1,
    feelsLikeC: 38.5,
    humidity: 22,
    rainProbability: 8,
    windSpeedKm: 21.0,
    windDirection: 'S (185°)',
    uvIndex: 10,
    solarRadiation: 925,
    dewPointC: 9.6,
    evapotranspiration: 5.6,
    condition: 'Dry Heat',
    conditionIcon: 'local_fire_department',
    soilMoistureEvapImpact: 'Critical moisture loss on un-mulched sandy loam. Solar panel shading reduces soil water loss by 42%.',
    hourly: [
      { time: '10:00', temp: 34, rainProb: 5, humidity: 25 },
      { time: '12:00', temp: 37, rainProb: 8, humidity: 20 },
      { time: '14:00', temp: 39, rainProb: 10, humidity: 17 },
      { time: '16:00', temp: 38, rainProb: 8, humidity: 19 },
      { time: '18:00', temp: 35, rainProb: 5, humidity: 24 },
      { time: '20:00', temp: 32, rainProb: 2, humidity: 30 },
    ],
  },
];

export const RealTimeWeatherWidget: React.FC = () => {
  const [selectedStationId, setSelectedStationId] = useState<string>('AWS-JSL-04');
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('Just now');

  const currentStation =
    WEATHER_STATIONS.find((s) => s.id === selectedStationId) || WEATHER_STATIONS[0];

  const toDisplayTemp = (celsius: number) => {
    if (unit === 'F') {
      return ((celsius * 9) / 5 + 32).toFixed(1) + '°F';
    }
    return celsius.toFixed(1) + '°C';
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastUpdated('Updated just now');
    }, 600);
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs mb-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
            <span className="material-symbols-outlined text-[20px]">cloud</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                Hyperlocal Agro-Meteorology
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] text-slate-500 font-medium">IMD &amp; Doppler Ground Station</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Real-Time Atmospheric &amp; Soil Evaporative Telemetry
            </h2>
          </div>
        </div>

        {/* Station Selector & Unit Toggle */}
        <div className="flex items-center gap-2 text-xs">
          <select
            value={selectedStationId}
            onChange={(e) => setSelectedStationId(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-sky-600"
          >
            {WEATHER_STATIONS.map((station) => (
              <option key={station.id} value={station.id}>
                {station.name} ({station.id})
              </option>
            ))}
          </select>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setUnit('C')}
              className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                unit === 'C' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => setUnit('F')}
              className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                unit === 'F' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              °F
            </button>
          </div>

          <button
            onClick={handleRefresh}
            title="Refresh weather sensor feed"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors border border-slate-200 cursor-pointer flex items-center justify-center"
          >
            <span
              className={`material-symbols-outlined text-[16px] ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            >
              refresh
            </span>
          </button>
        </div>
      </div>

      {/* Main 3 Core Weather Indicators + Telemetry Context Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Core Metric 1: Current Temperature */}
        <div className="bg-gradient-to-br from-amber-50/70 to-orange-50/40 p-4 rounded-xl border border-amber-200/80 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-amber-900 block mb-1">
                Ambient Temperature
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-amber-950 tracking-tight font-mono tabular-nums">
                  {toDisplayTemp(currentStation.tempC)}
                </span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-amber-100/80 border border-amber-200 flex items-center justify-center text-amber-700">
              <span className="material-symbols-outlined text-[20px]">
                {currentStation.conditionIcon}
              </span>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-amber-200/60 text-xs flex items-center justify-between text-amber-800">
            <span>Feels like: <strong>{toDisplayTemp(currentStation.feelsLikeC)}</strong></span>
            <span className="text-[11px] font-semibold px-1.5 py-0.2 rounded bg-amber-200/60">
              {currentStation.condition}
            </span>
          </div>
        </div>

        {/* Core Metric 2: Relative Humidity */}
        <div className="bg-gradient-to-br from-sky-50/70 to-blue-50/40 p-4 rounded-xl border border-sky-200/80 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-sky-900 block mb-1">
                Relative Humidity
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-sky-950 tracking-tight font-mono tabular-nums">
                  {currentStation.humidity}%
                </span>
                <span className="text-xs font-semibold text-sky-700">RH (Arid)</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-sky-100/80 border border-sky-200 flex items-center justify-center text-sky-700">
              <span className="material-symbols-outlined text-[20px]">humidity_percentage</span>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-sky-200/60 text-xs">
            <div className="flex items-center justify-between mb-1 text-sky-800">
              <span>Vapour Deficit:</span>
              <span className="font-semibold font-mono">3.42 kPa (High)</span>
            </div>
            <div className="w-full bg-sky-200/60 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-sky-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${currentStation.humidity}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Core Metric 3: Rainfall Probability */}
        <div className="bg-gradient-to-br from-emerald-50/70 to-teal-50/40 p-4 rounded-xl border border-emerald-200/80 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-emerald-900 block mb-1">
                Rainfall Probability (PoP)
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-emerald-950 tracking-tight font-mono tabular-nums">
                  {currentStation.rainProbability}%
                </span>
                <span className="text-xs font-semibold text-emerald-700">Next 12h</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-emerald-100/80 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <span className="material-symbols-outlined text-[20px]">rainy</span>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-emerald-200/60 text-xs flex items-center justify-between text-emerald-800">
            <span>Precipitation Total:</span>
            <span className="font-bold font-mono">0.0 mm Today</span>
          </div>
        </div>

        {/* Core Metric 4: Solar Irradiance & Evapotranspiration */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block mb-1">
                Atmospheric Water Demand
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {currentStation.evapotranspiration}
                </span>
                <span className="text-xs text-slate-500 font-medium">mm / day (ETo)</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600">
              <span className="material-symbols-outlined text-[20px]">air</span>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-200/80 text-xs space-y-1 text-slate-600">
            <div className="flex items-center justify-between">
              <span>Solar Irradiance:</span>
              <span className="font-semibold text-slate-800 font-mono">{currentStation.solarRadiation} W/m²</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Wind Velocity:</span>
              <span className="font-semibold text-slate-800 font-mono">{currentStation.windSpeedKm} km/h {currentStation.windDirection}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hourly Trend Bar + Soil Telemetry Correlation Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2">
        {/* Left: 6-Hour Forecast Timeline (7 cols) */}
        <div className="lg:col-span-7 bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2 font-medium">
            <span>Diurnal Forecast Timeline (Next 10 Hours)</span>
            <span className="text-slate-400 font-mono">{currentStation.elevation}</span>
          </div>

          <div className="grid grid-cols-6 gap-2 text-center text-xs">
            {currentStation.hourly.map((h, i) => (
              <div
                key={i}
                className="p-2 bg-white rounded-md border border-slate-200/70 flex flex-col items-center justify-between"
              >
                <span className="text-[11px] text-slate-400 font-mono">{h.time}</span>
                <div className="text-sm font-bold text-slate-800 font-mono my-1">
                  {unit === 'F' ? `${Math.round((h.temp * 9) / 5 + 32)}°` : `${h.temp}°`}
                </div>
                <div className="flex items-center gap-0.5 text-[10px] text-sky-700 font-medium font-mono">
                  <span className="material-symbols-outlined text-[11px]">water_drop</span>
                  <span>{h.rainProb}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Soil Moisture Telemetry Cross-Correlation (5 cols) */}
        <div className="lg:col-span-5 bg-emerald-50/50 p-3.5 rounded-lg border border-emerald-200/70 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900 mb-1">
              <span className="material-symbols-outlined text-[16px] text-emerald-600">insights</span>
              <span>Soil Telemetry Synergy Note</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              {currentStation.soilMoistureEvapImpact}
            </p>
          </div>

          <div className="mt-2 pt-2 border-t border-emerald-200/60 flex items-center justify-between text-[11px] text-emerald-700">
            <span>Station ID: <strong className="font-mono">{currentStation.id}</strong></span>
            <span className="font-mono text-slate-400">{lastUpdated}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
