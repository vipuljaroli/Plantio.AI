import React, { useEffect, useState } from 'react';
import { useApp } from './contexts/AppContext';
import { LAND_PARCELS } from './data/mockData';
import { ALL_BASIN_ID } from './utils/units';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ConnectivityStrip } from './components/ui/PWAControls';
import { SectionErrorBoundary } from './components/ErrorBoundary';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OverviewView } from './components/views/OverviewView';
import { WeatherView } from './components/views/WeatherView';
import { SoilView } from './components/views/SoilView';
import { CropsView } from './components/views/CropsView';
import { GeospatialView } from './components/views/GeospatialView';
import { AdvisoryView } from './components/views/AdvisoryView';
import { WorkspaceHubView } from './components/views/WorkspaceHubView';
import { AboutView } from './components/views/AboutView';
import { CommandPaletteModal } from './components/modals/CommandPaletteModal';
import { DispatchConfirmModal } from './components/modals/DispatchConfirmModal';
import { SoilMoistureDepthHeatmapModal } from './components/modals/SoilMoistureDepthHeatmapModal';
import { LoginBriefingModal } from './components/modals/LoginBriefingModal';
import { CropAnomalyNotificationDrawer } from './components/notifications/CropAnomalyNotificationDrawer';
import { ProfileModal } from './components/ProfileModal';

export function App() {
  const {
    activeTab,
    prefs,
    updatePrefs,
    toastMessage,
    setCommandPaletteOpen,
    heatmapModalOpen,
    setHeatmapModalOpen,
    showToast,
  } = useApp();

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Global Google Maps quota warning listener (top-level so it persists across tab switches)
  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCommandPaletteOpen]);

  const renderWorkspace = () => {
    switch (activeTab) {
      case 'weather':
        return (
          <SectionErrorBoundary title="Weather & Doppler Radar">
            <WeatherView />
          </SectionErrorBoundary>
        );
      case 'soil':
        return (
          <SectionErrorBoundary title="Soil & Nutrient Telemetry">
            <SoilView />
          </SectionErrorBoundary>
        );
      case 'crops':
        return (
          <SectionErrorBoundary title="Crops & Yield">
            <CropsView />
          </SectionErrorBoundary>
        );
      case 'geospatial':
        return (
          <SectionErrorBoundary title="Maps & Parcels">
            <GeospatialView />
          </SectionErrorBoundary>
        );
      case 'advisory':
        return (
          <SectionErrorBoundary title="Voice & Insurance">
            <AdvisoryView />
          </SectionErrorBoundary>
        );
      case 'workspace':
        return (
          <SectionErrorBoundary title="Farm Workspace">
            <WorkspaceHubView />
          </SectionErrorBoundary>
        );
      case 'about':
        return (
          <SectionErrorBoundary title="About & Founder">
            <AboutView />
          </SectionErrorBoundary>
        );
      case 'overview':
      default:
        return (
          <SectionErrorBoundary title="Executive Overview">
            <OverviewView />
          </SectionErrorBoundary>
        );
    }
  };

  return (
    <div
      className="app-shell-print h-dvh w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <Sidebar />

      <div className="app-shell-print flex-1 flex flex-col min-w-0 h-dvh overflow-hidden">
        {mapsQuotaExceeded && (
          <div className="no-print bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <Header />
        <ConnectivityStrip />

        <main className="flex-1 overflow-y-auto overflow-x-hidden workspace-scroll px-3.5 sm:px-6 py-4 sm:py-5 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-6 min-w-0">
          <div className="max-w-[1440px] mx-auto w-full min-w-0">{renderWorkspace()}</div>
        </main>
      </div>

      <MobileBottomNav />
      <CommandPaletteModal />
      <DispatchConfirmModal />
      <CropAnomalyNotificationDrawer />
      <ProfileModal />
      <LoginBriefingModal />

      <SoilMoistureDepthHeatmapModal
        isOpen={heatmapModalOpen}
        onClose={() => setHeatmapModalOpen(false)}
        initialParcelId={prefs.activeParcelId === ALL_BASIN_ID ? undefined : prefs.activeParcelId}
        parcels={LAND_PARCELS}
        onSelectParcel={(parcel) => {
          updatePrefs({ activeParcelId: parcel.parcelId });
          showToast(`Active parcel set to ${parcel.parcelId}`);
        }}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] lg:bottom-5 right-4 z-50 px-4 py-2.5 rounded-lg border shadow-lg text-xs font-medium flex items-center gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm"
          style={{
            backgroundColor: 'var(--sidebar-bg)',
            borderColor: 'var(--sidebar-active)',
            color: '#FFFFFF',
          }}
        >
          <span className="material-symbols-outlined text-[16px]" style={{ color: '#49BD81' }}>
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
