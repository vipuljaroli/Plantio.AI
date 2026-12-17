import React from 'react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  radarFreq: string;
  signalStrength: string;
  voiceEngineOnline: boolean;
  setVoiceEngineOnline: React.Dispatch<React.SetStateAction<boolean>>;
  onTuneRadar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  mobileMenuOpen,
  setMobileMenuOpen,
  radarFreq,
  signalStrength,
  voiceEngineOnline,
  setVoiceEngineOnline,
  onTuneRadar,
}) => {
  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-slate-200 z-40 flex flex-col py-4 justify-between transition-transform duration-200 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-1 px-3">
          <div className="px-3 py-1.5 mb-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Main Navigation
            </span>
          </div>

          <nav className="flex flex-col gap-1">
            <button
              onClick={() => handleNavClick('overview')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                activeTab === 'overview'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  activeTab === 'overview' ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                dashboard
              </span>
              <span>Executive Overview</span>
            </button>

            <button
              onClick={() => handleNavClick('agristack')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                activeTab === 'agristack'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  activeTab === 'agristack' ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                hub
              </span>
              <span>AgriStack &amp; UFSI Hub</span>
            </button>

            <button
              onClick={() => handleNavClick('radar')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                activeTab === 'radar'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  activeTab === 'radar' ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                satellite_alt
              </span>
              <span>Geospatial Radar</span>
            </button>

            <button
              onClick={() => handleNavClick('voice')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                activeTab === 'voice'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  activeTab === 'voice' ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                record_voice_over
              </span>
              <span>Voice Advisory Stream</span>
            </button>

            <button
              onClick={() => handleNavClick('insurance')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                activeTab === 'insurance'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  activeTab === 'insurance' ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                shield_with_heart
              </span>
              <span>Crop Insurance Audit</span>
            </button>

            <button
              onClick={() => handleNavClick('campaigns')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                activeTab === 'campaigns'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-100'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  activeTab === 'campaigns' ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                celebration
              </span>
              <div className="flex items-center justify-between w-full">
                <span>Dance, Fitness &amp; Stocks</span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                  New
                </span>
              </div>
            </button>
          </nav>
        </div>

        {/* Sidebar Bottom Status */}
        <div className="px-3 flex flex-col gap-2">
          <div
            onClick={onTuneRadar}
            title="Click to cycle satellite frequency / test SAR telemetry sync"
            className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 flex flex-col gap-1.5 text-xs hover:border-slate-300 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-slate-500 group-hover:text-slate-700">Radar Frequency</span>
              <span className="font-semibold text-slate-700 font-mono">{radarFreq}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 group-hover:text-slate-700">Signal Sync</span>
              <span className="font-semibold text-emerald-700 font-mono">3.200 GHz</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 group-hover:text-slate-700">Signal Strength</span>
              <span className="font-semibold text-slate-800 font-mono">{signalStrength}</span>
            </div>
          </div>

          <button
            onClick={() => setVoiceEngineOnline((prev) => !prev)}
            className={`p-2.5 rounded-lg border text-xs flex items-center justify-between transition-colors ${
              voiceEngineOnline
                ? 'bg-emerald-50 border-emerald-200/60 text-emerald-900'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={`material-symbols-outlined text-[16px] ${
                  voiceEngineOnline ? 'text-emerald-600 animate-spin-slow' : 'text-slate-400'
                }`}
              >
                sync
              </span>
              <span className="font-medium">Voice AI Engine</span>
            </div>
            <span
              className={`font-bold ${
                voiceEngineOnline ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              {voiceEngineOnline ? 'ONLINE' : 'STANDBY'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};
