import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CropGrowthAnomalyAlert,
  AnomalyDetectionConfig,
  AnomalySeverity,
  ActiveTab
} from '../../types';
import {
  getHistoricalCropAverages,
  INITIAL_CROP_ANOMALY_ALERTS,
  DEFAULT_ANOMALY_CONFIG,
  playAnomalySound,
  runAutomatedCropAnomalyScan,
  CropHistoricalSummary
} from '../../services/cropAnomalyEngine';

interface CropGrowthAnomalyAlertSystemProps {
  onOpenBroadcast?: () => void;
  onPlayVoiceResponse?: (text: string) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const CropGrowthAnomalyAlertSystem: React.FC<CropGrowthAnomalyAlertSystemProps> = ({
  onOpenBroadcast,
  onPlayVoiceResponse,
}) => {
  const [alerts, setAlerts] = useState<CropGrowthAnomalyAlert[]>(INITIAL_CROP_ANOMALY_ALERTS);
  const [config, setConfig] = useState<AnomalyDetectionConfig>(DEFAULT_ANOMALY_CONFIG);
  const [showConfig, setShowConfig] = useState(false);
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState<'all' | AnomalySeverity>('all');
  const [selectedCropFilter, setSelectedCropFilter] = useState<'all' | 'chickpea' | 'mustard' | 'barley' | 'cumin' | 'clusterBean'>('all');
  const [showAcknowledged, setShowAcknowledged] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanTime, setLastScanTime] = useState<string>('Just now');
  const [expandedYearlyCrop, setExpandedYearlyCrop] = useState<string | null>(null);
  const [toastNotification, setToastNotification] = useState<string | null>(null);

  // Compute 5-year historical averages
  const historicalAverages = useMemo(() => getHistoricalCropAverages(), []);

  // Display toast helper
  const showToast = useCallback((msg: string) => {
    setToastNotification(msg);
    setTimeout(() => setToastNotification(null), 3500);
  }, []);

  // Run automated scan function
  const handleTriggerScan = useCallback(() => {
    setIsScanning(true);
    setTimeout(() => {
      const { newAlerts, newlyDetectedCount } = runAutomatedCropAnomalyScan(config, alerts);
      setAlerts(newAlerts);
      setIsScanning(false);
      const now = new Date();
      setLastScanTime(`${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}:${String(now.getUTCSeconds()).padStart(2, '0')} UTC`);

      if (newlyDetectedCount > 0) {
        if (config.alertSoundEnabled) {
          playAnomalySound(newAlerts[0].severity);
        }
        showToast(`Automated engine detected ${newlyDetectedCount} new growth anomaly deviating >${config.deviationTolerancePct}% from historical 5-yr average.`);
      } else {
        showToast('Growth scan completed: All current monitored crops are within the configured deviation envelope.');
      }
    }, 850);
  }, [alerts, config, showToast]);

  // Periodic automatic scan according to user config
  useEffect(() => {
    if (config.autoScanIntervalSec <= 0) return;
    const interval = setInterval(() => {
      handleTriggerScan();
    }, config.autoScanIntervalSec * 1000);
    return () => clearInterval(interval);
  }, [config.autoScanIntervalSec, handleTriggerScan]);

  // Acknowledge alert toggle
  const toggleAcknowledge = (id: string) => {
    setAlerts((prev) =>
      prev.map((alert) => {
        if (alert.id === id) {
          const nextState = !alert.acknowledged;
          showToast(nextState ? `Alert ${id} acknowledged and logged.` : `Alert ${id} marked active.`);
          return { ...alert, acknowledged: nextState };
        }
        return alert;
      })
    );
  };

  // Test sound chime
  const handleTestChime = (sev: AnomalySeverity) => {
    playAnomalySound(sev);
    showToast(`Test audio chime synthesized (${sev} tone).`);
  };

  // Dispatch automated voice alert
  const handleDispatchVoice = (alert: CropGrowthAnomalyAlert) => {
    const text = `${alert.cropName} alert in ${alert.village}. Growth is deviating ${alert.deviationPercent}% from historical baseline. Action: ${alert.recommendation}`;
    if (onPlayVoiceResponse) {
      onPlayVoiceResponse(text);
    }
    showToast(`Automated voice dispatch initiated for ${alert.farmerName} (${alert.village}).`);
  };

  // Filtered alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (!showAcknowledged && a.acknowledged) return false;
      if (selectedSeverityFilter !== 'all' && a.severity !== selectedSeverityFilter) return false;
      if (selectedCropFilter !== 'all' && a.cropId !== selectedCropFilter) return false;
      return true;
    });
  }, [alerts, showAcknowledged, selectedSeverityFilter, selectedCropFilter]);

  // Severity count badges
  const stats = useMemo(() => {
    const active = alerts.filter((a) => !a.acknowledged);
    return {
      totalActive: active.length,
      critical: active.filter((a) => a.severity === 'critical').length,
      warning: active.filter((a) => a.severity === 'warning').length,
      advisory: active.filter((a) => a.severity === 'advisory').length,
      positive: active.filter((a) => a.severity === 'positive').length,
    };
  }, [alerts]);

  return (
    <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6 relative">
      {/* Toast Alert */}
      {toastNotification && (
        <div className="absolute top-4 right-4 z-30 bg-slate-900 text-white px-3.5 py-2 rounded-lg text-xs shadow-lg border border-slate-700 flex items-center gap-2 animate-in fade-in duration-200">
          <span className="material-symbols-outlined text-emerald-400 text-[16px]">notifications_active</span>
          <span>{toastNotification}</span>
        </div>
      )}

      {/* Main Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              Automated Crop Growth Sentinel
            </span>
            <span className="text-xs text-slate-400 font-mono">
              UFSI Rule Engine • 5-Year Historical Baseline (2022-2026)
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Automated Growth Pattern Deviation &amp; Anomaly Notification System
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Continuously evaluates satellite radar moisture, phenological growth rate, and biomass accumulation against 5-year historical averages to trigger automated farmer advisories and intervention alerts.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowConfig(!showConfig)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              showConfig
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span>Threshold Rules</span>
          </button>

          <button
            onClick={handleTriggerScan}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className={`material-symbols-outlined text-[16px] ${isScanning ? 'animate-spin' : ''}`}>
              radar
            </span>
            <span>{isScanning ? 'Evaluating Crop Telemetry...' : 'Run Anomaly Scan'}</span>
          </button>
        </div>
      </div>

      {/* Threshold & Configuration Drawer */}
      {showConfig && (
        <div className="my-4 p-4 rounded-xl bg-slate-50 border border-slate-200/90 text-xs animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-700 text-[18px]">rule</span>
              <span className="font-bold text-slate-800">Automated Deviation Thresholds &amp; Dispatch Rules</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">Real-time Rule Engine Config</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Deviation Tolerance Slider */}
            <div className="bg-white p-3 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-slate-700">Deviation Trigger Floor</span>
                <span className="text-emerald-700 font-bold font-mono">±{config.deviationTolerancePct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="25"
                step="1"
                value={config.deviationTolerancePct}
                onChange={(e) => setConfig({ ...config, deviationTolerancePct: Number(e.target.value) })}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Alert fires if growth or yield differs by ≥ {config.deviationTolerancePct}% from 5-yr baseline.
              </p>
            </div>

            {/* Auto-Scan Interval */}
            <div className="bg-white p-3 rounded-lg border border-slate-200">
              <span className="font-semibold text-slate-700 block mb-1.5">Auto-Scan Interval</span>
              <select
                value={config.autoScanIntervalSec}
                onChange={(e) => setConfig({ ...config, autoScanIntervalSec: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
              >
                <option value="30">Every 30 seconds</option>
                <option value="45">Every 45 seconds (Default)</option>
                <option value="60">Every 60 seconds</option>
                <option value="120">Every 2 minutes</option>
                <option value="0">Manual scans only</option>
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Background evaluation against latest radar passes.
              </p>
            </div>

            {/* Audio Chime Notification */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-700">Audio Alert Chime</span>
                  <input
                    type="checkbox"
                    checked={config.alertSoundEnabled}
                    onChange={(e) => setConfig({ ...config, alertSoundEnabled: e.target.checked })}
                    className="accent-emerald-600 rounded cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Plays harmonic acoustic tones when new deviations occur.
                </p>
              </div>
              <div className="mt-2 flex items-center gap-1.5 pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleTestChime('critical')}
                  className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-medium hover:bg-rose-100"
                >
                  Test High Tone
                </button>
                <button
                  type="button"
                  onClick={() => handleTestChime('warning')}
                  className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-medium hover:bg-amber-100"
                >
                  Test Warning
                </button>
              </div>
            </div>

            {/* Automated SMS & IVR Dispatch */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-700">Automated Dialect Dispatch</span>
                  <input
                    type="checkbox"
                    checked={config.smsAutoDispatch}
                    onChange={(e) => setConfig({ ...config, smsAutoDispatch: e.target.checked })}
                    className="accent-emerald-600 rounded cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Automatically schedules Marwari IVR voice call &amp; SMS alerts to affected plot smallholders.
                </p>
              </div>
              <div className="mt-2 text-[11px] text-emerald-700 font-semibold flex items-center gap-1 pt-1 border-t border-slate-100">
                <span className="material-symbols-outlined text-[14px]">phone_in_talk</span>
                <span>IVR Gateway: Ready</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Historical Baseline Benchmark Cards (5-Year Average vs Current) */}
      <div className="mt-4 mb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              5-Year Historical Baselines (2022–2026 ICAR-CAZRI Benchmarks)
            </span>
            <span className="text-[11px] text-slate-400">
              Click any crop to inspect multi-year deviation envelope
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Last Scan: {lastScanTime}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {Object.values(historicalAverages).map((cropSummary: CropHistoricalSummary) => {
            const isSelected = expandedYearlyCrop === cropSummary.cropId;
            const isNegative = cropSummary.currentDeviationPct < 0;

            return (
              <div
                key={cropSummary.cropId}
                onClick={() => setExpandedYearlyCrop(isSelected ? null : cropSummary.cropId)}
                className={`p-3 rounded-xl border transition-all cursor-pointer text-xs ${
                  isSelected
                    ? 'bg-emerald-50/70 border-emerald-400 shadow-xs'
                    : 'bg-slate-50 border-slate-200/80 hover:border-slate-300 hover:bg-slate-100/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-800 truncate">{cropSummary.cropName}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold tabular-nums ${
                      isNegative
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isNegative ? '' : '+'}
                    {cropSummary.currentDeviationPct}%
                  </span>
                </div>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-base font-extrabold text-slate-900 tabular-nums">
                    {cropSummary.fiveYearAvgYield}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">kg/ha (5-Yr Avg)</span>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Current Projected:</span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    {cropSummary.currentMonitoredYield} kg/ha
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Expanded 5-Year History Curve Drawer */}
        {expandedYearlyCrop && (
          <div className="mt-3 p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 text-xs animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-emerald-200/60">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-700 text-[18px]">query_stats</span>
                <span className="font-bold text-emerald-900">
                  {historicalAverages[expandedYearlyCrop]?.cropName} — 5-Year Comparative Historical Trajectory
                </span>
              </div>
              <button
                onClick={() => setExpandedYearlyCrop(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {historicalAverages[expandedYearlyCrop]?.yearlyTrend.map((pt) => {
                const avg = historicalAverages[expandedYearlyCrop]?.fiveYearAvgYield || 1;
                const deltaFromAvg = Number((((pt.yield - avg) / avg) * 100).toFixed(1));
                const isUnder = deltaFromAvg < 0;

                return (
                  <div key={pt.year} className="bg-white p-2.5 rounded-lg border border-emerald-100 shadow-2xs">
                    <span className="text-[11px] font-bold text-slate-500 block mb-0.5">{pt.year}</span>
                    <span className="text-sm font-extrabold text-slate-900 tabular-nums">{pt.yield}</span>
                    <span className="text-[10px] text-slate-400 ml-0.5">kg/ha</span>
                    <div className="mt-1.5 flex items-center justify-between text-[10px]">
                      <span className="text-slate-400">vs. Avg:</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          isUnder ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {isUnder ? '' : '+'}
                        {deltaFromAvg}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-emerald-800 mt-2.5 font-medium">
              Benchmark source: 5-Year ICAR-CAZRI and PMFBY historical district crop-cutting experiment (CCE) registry.
            </p>
          </div>
        )}
      </div>

      {/* Filter & Status Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pt-3 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-medium mr-1">Filter Severity:</span>
          <button
            onClick={() => setSelectedSeverityFilter('all')}
            className={`px-2.5 py-1 rounded-md transition-all ${
              selectedSeverityFilter === 'all'
                ? 'bg-slate-800 text-white font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({alerts.length})
          </button>
          <button
            onClick={() => setSelectedSeverityFilter('critical')}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
              selectedSeverityFilter === 'critical'
                ? 'bg-rose-600 text-white font-semibold'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <span>Critical Deficit</span>
            <span className="px-1 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
              {stats.critical}
            </span>
          </button>
          <button
            onClick={() => setSelectedSeverityFilter('warning')}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
              selectedSeverityFilter === 'warning'
                ? 'bg-amber-600 text-white font-semibold'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <span>Warning</span>
            <span className="px-1 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
              {stats.warning}
            </span>
          </button>
          <button
            onClick={() => setSelectedSeverityFilter('advisory')}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
              selectedSeverityFilter === 'advisory'
                ? 'bg-sky-600 text-white font-semibold'
                : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
            }`}
          >
            <span>Advisory</span>
            <span className="px-1 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
              {stats.advisory}
            </span>
          </button>
          <button
            onClick={() => setSelectedSeverityFilter('positive')}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
              selectedSeverityFilter === 'positive'
                ? 'bg-emerald-600 text-white font-semibold'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <span>Vigor Surplus</span>
            <span className="px-1 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
              {stats.positive}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {/* Crop Filter Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Crop:</span>
            <select
              value={selectedCropFilter}
              onChange={(e) => setSelectedCropFilter(e.target.value as unknown as typeof selectedCropFilter)}
              className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-800 text-xs focus:outline-none focus:border-emerald-600"
            >
              <option value="all">All Monitored Crops</option>
              <option value="chickpea">Chickpea</option>
              <option value="mustard">Mustard</option>
              <option value="barley">Barley</option>
              <option value="cumin">Cumin</option>
              <option value="clusterBean">Cluster Bean</option>
            </select>
          </div>

          {/* Show Acknowledged Toggle */}
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 select-none">
            <input
              type="checkbox"
              checked={showAcknowledged}
              onChange={(e) => setShowAcknowledged(e.target.checked)}
              className="accent-emerald-600 rounded"
            />
            <span>Show Resolved</span>
          </label>
        </div>
      </div>

      {/* Alert Feed Cards */}
      <div className="space-y-3.5">
        {filteredAlerts.length === 0 ? (
          <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <span className="material-symbols-outlined text-slate-400 text-[32px]">task_alt</span>
            <p className="text-xs font-semibold text-slate-700 mt-1">No Alerts Matching Selected Filter</p>
            <p className="text-[11px] text-slate-400">All crop growth trends are tracking within tolerance.</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isNegative = alert.deviationPercent < 0;
            const severityStyles = {
              critical: {
                badge: 'bg-rose-100 text-rose-800 border-rose-300',
                border: 'border-rose-200 hover:border-rose-300 bg-rose-50/20',
                icon: 'warning',
                iconColor: 'text-rose-600',
              },
              warning: {
                badge: 'bg-amber-100 text-amber-800 border-amber-300',
                border: 'border-amber-200 hover:border-amber-300 bg-amber-50/20',
                icon: 'report_problem',
                iconColor: 'text-amber-600',
              },
              advisory: {
                badge: 'bg-sky-100 text-sky-800 border-sky-300',
                border: 'border-sky-200 hover:border-sky-300 bg-sky-50/20',
                icon: 'info',
                iconColor: 'text-sky-600',
              },
              positive: {
                badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
                border: 'border-emerald-200 hover:border-emerald-300 bg-emerald-50/20',
                icon: 'trending_up',
                iconColor: 'text-emerald-600',
              },
            }[alert.severity];

            return (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition-all ${severityStyles.border} ${
                  alert.acknowledged ? 'opacity-60 bg-slate-50' : 'bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                        alert.severity === 'critical'
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : alert.severity === 'warning'
                          ? 'bg-amber-50 border-amber-200 text-amber-600'
                          : alert.severity === 'positive'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                          : 'bg-sky-50 border-sky-200 text-sky-600'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{severityStyles.icon}</span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${severityStyles.badge}`}>
                          {alert.severity === 'critical'
                            ? 'Critical Deviation'
                            : alert.severity === 'warning'
                            ? 'Growth Warning'
                            : alert.severity === 'positive'
                            ? 'Vigor Outlier (+)'
                            : 'Field Advisory'}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{alert.cropName}</span>
                        <span className="text-[11px] text-slate-400">•</span>
                        <span className="text-xs font-mono text-slate-600 font-semibold">{alert.parcelId}</span>
                        <span className="text-[11px] text-slate-400">•</span>
                        <span className="text-xs text-slate-600">{alert.farmerName} ({alert.village})</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{alert.title}</h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-mono">{alert.timestamp}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      alert.radarHealth === 'Critical'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : alert.radarHealth === 'Moisture Deficit'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      SAR: {alert.radarHealth}
                    </span>
                  </div>
                </div>

                {/* Quantitative Comparison Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 my-3 p-3 rounded-lg bg-slate-50/90 border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                      Phenological Stage
                    </span>
                    <span className="font-bold text-slate-800">{alert.growthStage}</span>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                      Monitored Projected Metric
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {alert.currentValue}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">{alert.unit}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                      5-Yr Historical Average
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-bold text-slate-600 tabular-nums">
                        {alert.historicalAvg}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">{alert.unit}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                      Growth Deviation (Δ%)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-sm font-extrabold tabular-nums px-2 py-0.5 rounded ${
                          isNegative
                            ? alert.severity === 'critical'
                              ? 'bg-rose-600 text-white'
                              : 'bg-amber-500 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {isNegative ? '' : '+'}
                        {alert.deviationPercent}%
                      </span>
                      <span className="text-[10px] text-slate-500">vs 5-Yr Mean</span>
                    </div>
                  </div>
                </div>

                {/* Automated Diagnosis & Agronomic Recommendation */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-start gap-1.5 text-slate-700">
                    <span className="font-bold text-slate-900 shrink-0">Automated Diagnosis:</span>
                    <span>{alert.diagnosis}</span>
                  </div>

                  <div className="flex items-start gap-1.5 text-slate-700 bg-white p-2.5 rounded border border-slate-200/70">
                    <span className="material-symbols-outlined text-emerald-600 text-[16px] shrink-0">
                      psychology_alt
                    </span>
                    <div>
                      <span className="font-bold text-emerald-900 mr-1">Recommended Mitigation:</span>
                      <span className="text-slate-800">{alert.recommendation}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Actions & Dispatch Status */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-[11px]">Dispatch Channel:</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium">
                      <span className="material-symbols-outlined text-[13px] text-emerald-600">verified</span>
                      <span>{alert.automatedDispatchStatus}</span>
                    </span>
                    {alert.acknowledged && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                        Resolved
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDispatchVoice(alert)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium flex items-center gap-1 transition-colors cursor-pointer"
                      title="Dispatch automated IVR dialect voice advisory to farmer"
                    >
                      <span className="material-symbols-outlined text-[15px] text-emerald-700">volume_up</span>
                      <span>Play Voice Advisory</span>
                    </button>

                    {onOpenBroadcast && (
                      <button
                        onClick={onOpenBroadcast}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium border border-emerald-200 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">campaign</span>
                        <span>Open Regional Broadcast</span>
                      </button>
                    )}

                    <button
                      onClick={() => toggleAcknowledge(alert.id)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer border ${
                        alert.acknowledged
                          ? 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                      }`}
                    >
                      {alert.acknowledged ? 'Mark Active' : 'Acknowledge Alert'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
