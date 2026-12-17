import React, { useState } from 'react';

export interface SoilThresholdConfig {
  minOptimal: number; // m3/m3, e.g. 0.16
  maxOptimal: number; // m3/m3, e.g. 0.26
  criticalWilting: number; // m3/m3, e.g. 0.10
  waterloggingLimit: number; // m3/m3, e.g. 0.29
  alertSoundEnabled: boolean;
  smsNotificationEnabled: boolean;
  activeSensors: string[]; // e.g. ['sensor-10cm', 'sensor-30cm', 'sensor-50cm']
}

export interface SoilAlert {
  id: string;
  timestamp: string;
  sensorDepth: '10cm (Surface)' | '30cm (Root-Zone)' | '50cm (Deep Subsoil)' | 'SAR Radar Pass';
  currentValue: number;
  type: 'deficit' | 'surplus' | 'critical_drought' | 'optimal';
  severity: 'high' | 'medium' | 'info';
  message: string;
  recommendation: string;
  acknowledged: boolean;
}

interface SoilMoistureThresholdWidgetProps {
  currentMoisture30cm?: number;
  currentMoisture10cm?: number;
  currentMoisture50cm?: number;
  onOpenBroadcast?: () => void;
  onThresholdChange?: (config: SoilThresholdConfig) => void;
}

const DEFAULT_THRESHOLD: SoilThresholdConfig = {
  minOptimal: 0.16,
  maxOptimal: 0.26,
  criticalWilting: 0.10,
  waterloggingLimit: 0.29,
  alertSoundEnabled: true,
  smsNotificationEnabled: true,
  activeSensors: ['10cm (Surface)', '30cm (Root-Zone)', '50cm (Deep Subsoil)'],
};

export const SoilMoistureThresholdWidget: React.FC<SoilMoistureThresholdWidgetProps> = ({
  currentMoisture30cm = 0.198,
  currentMoisture10cm = 0.142,
  currentMoisture50cm = 0.235,
  onOpenBroadcast,
  onThresholdChange,
}) => {
  const [thresholds, setThresholds] = useState<SoilThresholdConfig>(DEFAULT_THRESHOLD);
  const [isEditing, setIsEditing] = useState(false);
  const [tempThresholds, setTempThresholds] = useState<SoilThresholdConfig>(DEFAULT_THRESHOLD);
  const [activeTab, setActiveTab] = useState<'status' | 'alerts' | 'config'>('status');

  // Simulated live sensor alerts based on thresholds
  const [alerts, setAlerts] = useState<SoilAlert[]>([
    {
      id: 'ALT-1082',
      timestamp: '14 min ago',
      sensorDepth: '10cm (Surface)',
      currentValue: currentMoisture10cm,
      type: currentMoisture10cm < thresholds.minOptimal ? 'deficit' : 'optimal',
      severity: currentMoisture10cm < thresholds.criticalWilting ? 'high' : 'medium',
      message: `Surface (10cm) soil moisture (${currentMoisture10cm} m³/m³) fell below the ${thresholds.minOptimal} m³/m³ optimal floor.`,
      recommendation: 'Topsoil crusting risk. Recommend straw/crop residue mulching or evening micro-sprinkler misting.',
      acknowledged: false,
    },
    {
      id: 'ALT-1081',
      timestamp: '2 hours ago',
      sensorDepth: '30cm (Root-Zone)',
      currentValue: currentMoisture30cm,
      type: 'optimal',
      severity: 'info',
      message: `Root-Zone (30cm) moisture (${currentMoisture30cm} m³/m³) is holding stable within optimal boundary [${thresholds.minOptimal} - ${thresholds.maxOptimal}].`,
      recommendation: 'Khadin clay sub-stratum retention active. No supplementary irrigation required for 6 days.',
      acknowledged: true,
    },
    {
      id: 'ALT-1079',
      timestamp: 'Yesterday',
      sensorDepth: 'SAR Radar Pass',
      currentValue: 0.125,
      type: 'deficit',
      severity: 'medium',
      message: 'Upland un-bunded perimeter parcels detected localized moisture deficit of 0.125 m³/m³.',
      recommendation: 'Check check-dam sluice gate 03 to divert Khadin overflow into western quadrant.',
      acknowledged: true,
    },
  ]);

  // Compute live deviation status for the primary root zone
  const getMoistureStatus = (val: number) => {
    if (val < thresholds.criticalWilting) {
      return {
        label: 'CRITICAL WILTING HAZARD',
        color: 'text-rose-700 bg-rose-50 border-rose-200',
        badge: 'Critical Deficit',
        desc: 'Severe osmotic stress. Stomata closing. Yield penalty imminent without emergency watering.',
      };
    }
    if (val < thresholds.minOptimal) {
      return {
        label: 'BELOW OPTIMAL DEFICIT',
        color: 'text-amber-800 bg-amber-50 border-amber-200',
        badge: 'Moisture Stress',
        desc: `Current level (${val} m³/m³) is ${(thresholds.minOptimal - val).toFixed(3)} m³/m³ below set floor of ${thresholds.minOptimal} m³/m³.`,
      };
    }
    if (val > thresholds.waterloggingLimit) {
      return {
        label: 'SATURATION / WATERLOG RISK',
        color: 'text-sky-800 bg-sky-50 border-sky-200',
        badge: 'Surplus',
        desc: 'Soil pore hypoxia risk. Restrict supplementary drainage into active root-zone.',
      };
    }
    return {
      label: 'OPTIMAL CROPPING BAND',
      color: 'text-emerald-800 bg-emerald-50 border-emerald-200',
      badge: 'Balanced Moisture',
      desc: `Volumetric moisture is within calibrated comfort range [${thresholds.minOptimal} – ${thresholds.maxOptimal} m³/m³].`,
    };
  };

  const rootStatus = getMoistureStatus(currentMoisture30cm);
  const surfaceStatus = getMoistureStatus(currentMoisture10cm);
  const subsoilStatus = getMoistureStatus(currentMoisture50cm);

  const unreadAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setThresholds(tempThresholds);
    setIsEditing(false);
    if (onThresholdChange) {
      onThresholdChange(tempThresholds);
    }

    // Refresh surface alert based on new threshold
    setAlerts((prev) => [
      {
        id: `ALT-${Date.now().toString().slice(-4)}`,
        timestamp: 'Just now',
        sensorDepth: '30cm (Root-Zone)',
        currentValue: currentMoisture30cm,
        type: currentMoisture30cm < tempThresholds.minOptimal ? 'deficit' : 'optimal',
        severity: currentMoisture30cm < tempThresholds.minOptimal ? 'medium' : 'info',
        message: `Threshold re-calibrated: Target window [${tempThresholds.minOptimal} - ${tempThresholds.maxOptimal} m³/m³]. Root-zone currently at ${currentMoisture30cm} m³/m³.`,
        recommendation: 'Sensors synchronized with new threshold envelope.',
        acknowledged: false,
      },
      ...prev,
    ]);
  };

  const handleAcknowledge = (id: string) => {
    setAlerts((prev) =>
      prev.map((alt) => (alt.id === id ? { ...alt, acknowledged: true } : alt))
    );
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs mb-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
            <span className="material-symbols-outlined text-[20px]">notifications_active</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Moisture Sentinel
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] text-slate-500 font-medium">Custom Range Guard</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Soil Moisture Threshold Alerts &amp; Deviation Guard
            </h2>
          </div>
        </div>

        {/* Tab Switcher & Edit Trigger */}
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveTab('status')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'status'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Gauge
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'alerts'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Alert Log</span>
              {unreadAlertsCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadAlertsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab('config');
                setTempThresholds(thresholds);
                setIsEditing(true);
              }}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                activeTab === 'config'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">tune</span>
              <span>Set Thresholds</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab 1: Live Status & Sensor Deviation Gauges */}
      {activeTab === 'status' && (
        <div>
          {/* Active Threshold Overview Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 mb-4 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-slate-400 block text-[10px]">Optimal Target Window</span>
                <span className="font-bold text-slate-800 font-mono text-sm tabular-nums">
                  {thresholds.minOptimal} – {thresholds.maxOptimal} m³/m³
                </span>
              </div>
              <span className="text-slate-300">|</span>
              <div>
                <span className="text-slate-400 block text-[10px]">Critical Wilting Floor</span>
                <span className="font-bold text-rose-700 font-mono text-sm tabular-nums">
                  &lt; {thresholds.criticalWilting} m³/m³
                </span>
              </div>
              <span className="text-slate-300">|</span>
              <div>
                <span className="text-slate-400 block text-[10px]">Waterlogging Ceiling</span>
                <span className="font-bold text-sky-700 font-mono text-sm tabular-nums">
                  &gt; {thresholds.waterloggingLimit} m³/m³
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">
                Audible Alert: <strong>{thresholds.alertSoundEnabled ? 'ON' : 'OFF'}</strong>
              </span>
              <button
                onClick={() => {
                  setActiveTab('config');
                  setTempThresholds(thresholds);
                  setIsEditing(true);
                }}
                className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-700 font-semibold border border-slate-200 transition-colors shadow-2xs"
              >
                Adjust Range
              </button>
            </div>
          </div>

          {/* 3 Sensor Depth Real-Time Meters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* 10cm Surface Layer */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-700">Surface Layer (10cm)</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${surfaceStatus.color}`}>
                    {surfaceStatus.badge}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                    {currentMoisture10cm}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">m³/m³</span>
                  {currentMoisture10cm < thresholds.minOptimal && (
                    <span className="text-[11px] text-amber-700 font-semibold ml-auto flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[14px]">warning</span>
                      <span>-{(thresholds.minOptimal - currentMoisture10cm).toFixed(3)} Deficit</span>
                    </span>
                  )}
                </div>

                {/* Range Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2 mb-1.5 overflow-hidden relative">
                  {/* Target optimal range indicator bar */}
                  <div
                    className="absolute bg-emerald-100 h-full border-x border-emerald-300"
                    style={{
                      left: `${thresholds.minOptimal * 250}%`,
                      width: `${(thresholds.maxOptimal - thresholds.minOptimal) * 250}%`,
                    }}
                  ></div>
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      currentMoisture10cm < thresholds.minOptimal
                        ? 'bg-amber-500'
                        : currentMoisture10cm > thresholds.maxOptimal
                        ? 'bg-sky-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, currentMoisture10cm * 250)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-2">
                  <span>0.00</span>
                  <span className="text-emerald-700 font-semibold">{thresholds.minOptimal} (Floor)</span>
                  <span>{thresholds.maxOptimal} (Ceiling)</span>
                  <span>0.40</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                Directly impacted by {surfaceStatus.label.toLowerCase()}. High evaporative solar load.
              </p>
            </div>

            {/* 30cm Root-Zone (Primary Anchor) */}
            <div className="p-4 rounded-xl border-2 border-emerald-200/90 bg-emerald-50/20 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">Root-Zone Active (30cm)</span>
                    <span className="text-[9px] font-semibold px-1 py-0.2 bg-emerald-100 text-emerald-800 rounded">
                      Primary
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${rootStatus.color}`}>
                    {rootStatus.badge}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-2xl font-bold font-mono text-emerald-950 tabular-nums">
                    {currentMoisture30cm}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">m³/m³</span>
                  <span className="text-[11px] text-emerald-700 font-semibold ml-auto flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    <span>In Safe Zone</span>
                  </span>
                </div>

                {/* Range Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2 mb-1.5 overflow-hidden relative">
                  <div
                    className="absolute bg-emerald-200 h-full border-x border-emerald-400"
                    style={{
                      left: `${thresholds.minOptimal * 250}%`,
                      width: `${(thresholds.maxOptimal - thresholds.minOptimal) * 250}%`,
                    }}
                  ></div>
                  <div
                    className="h-2 rounded-full bg-emerald-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, currentMoisture30cm * 250)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-2">
                  <span>0.00</span>
                  <span className="text-emerald-700 font-semibold">{thresholds.minOptimal}</span>
                  <span className="text-emerald-700 font-semibold">{thresholds.maxOptimal}</span>
                  <span>0.40</span>
                </div>
              </div>
              <p className="text-[11px] text-emerald-800 leading-relaxed pt-2 border-t border-emerald-100">
                {rootStatus.desc}
              </p>
            </div>

            {/* 50cm Subsoil Reservoir */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-700">Deep Subsoil (50cm)</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${subsoilStatus.color}`}>
                    {subsoilStatus.badge}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                    {currentMoisture50cm}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">m³/m³</span>
                  <span className="text-[11px] text-slate-500 font-mono ml-auto">
                    Khadin Aquifer
                  </span>
                </div>

                {/* Range Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2 mb-1.5 overflow-hidden relative">
                  <div
                    className="absolute bg-emerald-100 h-full border-x border-emerald-300"
                    style={{
                      left: `${thresholds.minOptimal * 250}%`,
                      width: `${(thresholds.maxOptimal - thresholds.minOptimal) * 250}%`,
                    }}
                  ></div>
                  <div
                    className="h-2 rounded-full bg-slate-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, currentMoisture50cm * 250)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-2">
                  <span>0.00</span>
                  <span>{thresholds.minOptimal}</span>
                  <span>{thresholds.maxOptimal}</span>
                  <span>0.40</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                Deep capillary recharge buffer protecting taproots during pod maturation.
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-amber-50/60 rounded-lg border border-amber-200/80 text-xs">
            <div className="flex items-center gap-2 text-amber-900">
              <span className="material-symbols-outlined text-[18px] text-amber-700">warning_amber</span>
              <span>
                <strong>Automated Alert Rule:</strong> If Root-Zone (30cm) drops below {thresholds.minOptimal} m³/m³, an automated IVR voice call &amp; SMS is queued to 140M+ farmers.
              </span>
            </div>

            {onOpenBroadcast && (
              <button
                onClick={onOpenBroadcast}
                className="py-1 px-3 rounded bg-amber-700 hover:bg-amber-800 text-white font-semibold text-xs shadow-2xs transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[14px]">campaign</span>
                <span>Send Warning Dispatch</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Tab 2: Alert History & Notification Queue */}
      {activeTab === 'alerts' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
            <span>Real-Time Sensor Deviation Audit Log</span>
            <span className="font-mono text-slate-400">Panchayat Hub: Jaisalmer Kuldhara</span>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3.5 transition-colors ${
                  !alert.acknowledged ? 'bg-amber-50/40' : 'bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        alert.severity === 'high'
                          ? 'bg-rose-100 text-rose-700'
                          : alert.severity === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {alert.severity === 'high'
                          ? 'error'
                          : alert.severity === 'medium'
                          ? 'warning'
                          : 'check_circle'}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-xs text-slate-900">{alert.sensorDepth}</span>
                        <span className="text-[10px] font-mono text-slate-400">({alert.timestamp})</span>
                        {!alert.acknowledged && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-600 text-white animate-pulse">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-800 font-medium mb-1">{alert.message}</p>
                      <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded border border-slate-200/60">
                        <strong>Agronomic Action:</strong> {alert.recommendation}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono font-bold text-slate-800 text-xs tabular-nums block mb-1">
                      {alert.currentValue} m³/m³
                    </span>
                    {!alert.acknowledged ? (
                      <button
                        onClick={() => handleAcknowledge(alert.id)}
                        className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-[11px] transition-colors shadow-2xs cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">✓ Logged</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Tab 3: Custom Threshold Configuration Form */}
      {activeTab === 'config' && (
        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 mb-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Calibrate Soil Moisture Deviation Parameters
            </h3>
            <p className="text-xs text-slate-500">
              Set customized volumetric thresholds ($m^3/m^3$) adapted to specific cultivars (Chickpea, Mustard, Barley) and local soil texture (Sandy Loam / Clay Khadin Bed).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Input 1: Minimum Optimal Floor */}
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Optimal Floor (Min Moisture)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.05"
                  max="0.25"
                  value={tempThresholds.minOptimal}
                  onChange={(e) =>
                    setTempThresholds({
                      ...tempThresholds,
                      minOptimal: parseFloat(e.target.value) || 0.16,
                    })
                  }
                  className="w-full p-2 text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded focus:border-emerald-600 focus:outline-none"
                />
                <span className="text-xs text-slate-400 font-mono">m³/m³</span>
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">Triggers deficit advisories</span>
            </div>

            {/* Input 2: Maximum Optimal Ceiling */}
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Optimal Ceiling (Max Moisture)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.20"
                  max="0.35"
                  value={tempThresholds.maxOptimal}
                  onChange={(e) =>
                    setTempThresholds({
                      ...tempThresholds,
                      maxOptimal: parseFloat(e.target.value) || 0.26,
                    })
                  }
                  className="w-full p-2 text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded focus:border-emerald-600 focus:outline-none"
                />
                <span className="text-xs text-slate-400 font-mono">m³/m³</span>
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">Recommended cutoff point</span>
            </div>

            {/* Input 3: Critical Wilting Point */}
            <div className="p-3 bg-white rounded-lg border border-rose-200 bg-rose-50/20">
              <label className="text-xs font-bold text-rose-900 block mb-1">
                Permanent Wilting Point (PWP)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.05"
                  max="0.15"
                  value={tempThresholds.criticalWilting}
                  onChange={(e) =>
                    setTempThresholds({
                      ...tempThresholds,
                      criticalWilting: parseFloat(e.target.value) || 0.10,
                    })
                  }
                  className="w-full p-2 text-xs font-mono font-bold bg-white border border-rose-300 rounded text-rose-950 focus:border-rose-600 focus:outline-none"
                />
                <span className="text-xs text-slate-400 font-mono">m³/m³</span>
              </div>
              <span className="text-[10px] text-rose-600 block mt-1">Immediate drought alarm</span>
            </div>

            {/* Input 4: Waterlogging Limit */}
            <div className="p-3 bg-white rounded-lg border border-sky-200 bg-sky-50/20">
              <label className="text-xs font-bold text-sky-900 block mb-1">
                Waterlogging / Saturated Limit
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.25"
                  max="0.40"
                  value={tempThresholds.waterloggingLimit}
                  onChange={(e) =>
                    setTempThresholds({
                      ...tempThresholds,
                      waterloggingLimit: parseFloat(e.target.value) || 0.29,
                    })
                  }
                  className="w-full p-2 text-xs font-mono font-bold bg-white border border-sky-300 rounded text-sky-950 focus:border-sky-600 focus:outline-none"
                />
                <span className="text-xs text-slate-400 font-mono">m³/m³</span>
              </div>
              <span className="text-[10px] text-sky-600 block mt-1">Sluice drainage trigger</span>
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tempThresholds.alertSoundEnabled}
                  onChange={(e) =>
                    setTempThresholds({
                      ...tempThresholds,
                      alertSoundEnabled: e.target.checked,
                    })
                  }
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-medium text-slate-700">Audible Beacon Alert</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tempThresholds.smsNotificationEnabled}
                  onChange={(e) =>
                    setTempThresholds({
                      ...tempThresholds,
                      smsNotificationEnabled: e.target.checked,
                    })
                  }
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-medium text-slate-700">Automated IVR/SMS Push</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTempThresholds(DEFAULT_THRESHOLD);
                }}
                className="px-3 py-1.5 rounded text-xs font-medium text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Reset to ICAR-CAZRI Defaults
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              >
                Apply &amp; Arm Sentinel
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
