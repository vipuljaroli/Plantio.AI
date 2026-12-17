import React from 'react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  onOpenProfile: () => void;
  unreadAnomalyCount?: number;
  onOpenAnomalyNotifications?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  mobileMenuOpen,
  setMobileMenuOpen,
  onOpenProfile,
  unreadAnomalyCount = 2,
  onOpenAnomalyNotifications,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="h-16 w-full px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Logo & Status Badges */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            <span className="material-symbols-outlined text-[22px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          <div
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-xs">
              <span className="material-symbols-outlined text-[20px]">eco</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-slate-900">
                  Plantio.ai
                </span>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  v4.2
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Agricultural Data &amp; Farm Intelligence
              </p>
            </div>
          </div>

          <div className="hidden 2xl:flex items-center gap-2 pl-3 bg-slate-50 border border-slate-200/80 py-1 px-3 rounded-lg">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-slate-500">AgriStack Records:</span>
              <span className="text-xs text-slate-800 font-semibold tabular-nums">253M+ plots</span>
            </div>
            <span className="text-slate-300 text-xs">|</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500"></span>
              <span className="text-xs text-slate-500">Satellite Orbit:</span>
              <span className="text-xs text-slate-800 font-semibold">Cycle Active</span>
            </div>
            <span className="text-slate-300 text-xs">|</span>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-amber-600">verified_user</span>
              <span className="text-xs text-slate-500">Data Consent:</span>
              <span className="text-xs text-amber-700 font-semibold">Verified</span>
            </div>
          </div>
        </div>

        {/* Top Center Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg border border-slate-200/60">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'overview'
                ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/70 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('agristack')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'agristack'
                ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/70 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            AgriStack &amp; UFSI
          </button>
          <button
            onClick={() => setActiveTab('radar')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'radar'
                ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/70 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Satellite Radar GIS
          </button>
          <button
            onClick={() => setActiveTab('voice')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'voice'
                ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/70 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Voice &amp; Edge AI
          </button>
          <button
            onClick={() => setActiveTab('insurance')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'insurance'
                ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/70 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Insurance Risk
          </button>
          <button
            onClick={() => setActiveTab('campaigns')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'campaigns'
                ? 'bg-white text-emerald-700 shadow-xs border border-slate-200/70 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <span>Dance, Fitness &amp; Stocks</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
          </button>
        </nav>

        {/* Right User / Profile section */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col items-end">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
              <span className="text-xs text-slate-800 font-semibold">MoA&amp;FW / ICAR-CAZRI</span>
            </div>
            <span className="text-[11px] text-slate-500">North-West Agricultural Zone</span>
          </div>
          {/* Crop Anomaly Notification Bell */}
          <button
            onClick={onOpenAnomalyNotifications}
            title="Crop Growth Anomaly Sentinel Alerts"
            className="relative w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]">notifications</span>
            {unreadAnomalyCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs animate-pulse">
                {unreadAnomalyCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenProfile}
            title="Operational Station Profile"
            className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
          </button>
        </div>
      </div>
    </header>
  );
};
