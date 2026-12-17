import React from 'react';
import { CropGrowthAnomalyAlert } from '../../types';

interface CropAnomalyNotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: CropGrowthAnomalyAlert[];
  onToggleAcknowledge: (id: string) => void;
  onPlayVoice: (alert: CropGrowthAnomalyAlert) => void;
  onNavigateToOverview: () => void;
}

export const CropAnomalyNotificationDrawer: React.FC<CropAnomalyNotificationDrawerProps> = ({
  isOpen,
  onClose,
  alerts,
  onToggleAcknowledge,
  onPlayVoice,
  onNavigateToOverview,
}) => {
  if (!isOpen) return null;

  const activeAlerts = alerts.filter((a) => !a.acknowledged);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-250">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">notifications_active</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">Crop Anomaly Sentinel</h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white font-mono">
                    {activeAlerts.length} Active
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Growth deviations vs 5-Yr historical averages</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Alert List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
            {activeAlerts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <span className="material-symbols-outlined text-[44px] text-emerald-500">check_circle</span>
                <p className="text-xs font-bold text-slate-700">All Crop Growth Trajectories Normal</p>
                <p className="text-[11px] text-slate-500">
                  No active deviations exceeding configured historical tolerance threshold.
                </p>
              </div>
            ) : (
              activeAlerts.map((alert) => {
                const isCritical = alert.severity === 'critical';
                const isWarning = alert.severity === 'warning';
                const isPositive = alert.severity === 'positive';

                return (
                  <div
                    key={alert.id}
                    className={`p-3.5 rounded-xl border text-xs transition-all ${
                      isCritical
                        ? 'bg-rose-50/40 border-rose-200'
                        : isWarning
                        ? 'bg-amber-50/40 border-amber-200'
                        : isPositive
                        ? 'bg-emerald-50/40 border-emerald-200'
                        : 'bg-sky-50/40 border-sky-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isCritical ? 'bg-rose-600 animate-ping' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                        />
                        <span className="font-bold text-slate-900">{alert.cropName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">({alert.parcelId})</span>
                      </div>
                      <span
                        className={`text-[11px] font-extrabold tabular-nums px-1.5 py-0.2 rounded ${
                          alert.deviationPercent < 0 ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {alert.deviationPercent < 0 ? '' : '+'}
                        {alert.deviationPercent}% Dev
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800 text-xs mb-1">{alert.title}</h4>
                    <p className="text-[11px] text-slate-600 mb-2 leading-relaxed">{alert.diagnosis}</p>

                    <div className="p-2 bg-white rounded border border-slate-200/80 mb-2.5 text-[11px]">
                      <span className="font-semibold text-emerald-800 block mb-0.5">Mitigation Action:</span>
                      <span className="text-slate-700">{alert.recommendation}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                      <button
                        onClick={() => onPlayVoice(alert)}
                        className="text-[11px] font-medium text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[14px]">volume_up</span>
                        <span>Play Voice IVR</span>
                      </button>

                      <button
                        onClick={() => onToggleAcknowledge(alert.id)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                      >
                        Acknowledge
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
            <button
              onClick={() => {
                onClose();
                onNavigateToOverview();
              }}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Inspect Overview Anomaly Dashboard</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
            <span className="text-[11px] text-slate-400 font-mono">UFSI v2.1</span>
          </div>
        </div>
      </div>
    </div>
  );
};
