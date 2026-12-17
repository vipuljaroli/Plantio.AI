/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ActiveTab, LandParcel } from './types';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/views/OverviewView';
import { AgriStackView } from './components/views/AgriStackView';
import { RadarView } from './components/views/RadarView';
import { VoiceStreamView } from './components/views/VoiceStreamView';
import { InsuranceAuditView } from './components/views/InsuranceAuditView';
import { CampaignsView } from './components/views/CampaignsView';
import { BroadcastModal } from './components/BroadcastModal';
import { ConfigModal } from './components/ConfigModal';
import { ProfileModal } from './components/ProfileModal';
import { CropAnomalyNotificationDrawer } from './components/notifications/CropAnomalyNotificationDrawer';
import { INITIAL_CROP_ANOMALY_ALERTS } from './services/cropAnomalyEngine';
import { CropGrowthAnomalyAlert } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('05:42:19 UTC');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Radar & Engine status
  const [radarFreq, setRadarFreq] = useState('1.257 GHz');
  const [signalStrength, setSignalStrength] = useState('28.4 dB');
  const [voiceEngineOnline, setVoiceEngineOnline] = useState(true);
  const [voiceDialect, setVoiceDialect] = useState('Marwari / Hindi');

  // Modals & Notifications
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [anomalyDrawerOpen, setAnomalyDrawerOpen] = useState(false);
  const [anomalyAlerts, setAnomalyAlerts] = useState<CropGrowthAnomalyAlert[]>(INITIAL_CROP_ANOMALY_ALERTS);

  // Audio Playback state
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleToggleAcknowledgeAlert = (id: string) => {
    setAnomalyAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: !a.acknowledged } : a))
    );
  };

  // Real-time UTC clock updater
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const minutes = String(now.getUTCMinutes()).padStart(2, '0');
      const seconds = String(now.getUTCSeconds()).padStart(2, '0');
      setLastSyncTime(`${hours}:${minutes}:${seconds} UTC`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const minutes = String(now.getUTCMinutes()).padStart(2, '0');
      const seconds = String(now.getUTCSeconds()).padStart(2, '0');
      setLastSyncTime(`${hours}:${minutes}:${seconds} UTC`);
      setIsRefreshing(false);
      triggerToast('Telemetry synchronized with Spaceborne Radar Orbit Pass 108.');
    }, 700);
  };

  const handleTuneRadar = () => {
    const freqs = ['1.257 GHz', '3.200 GHz', '5.405 GHz'];
    const currentIdx = freqs.indexOf(radarFreq);
    const nextFreq = freqs[(currentIdx + 1) % freqs.length];
    setRadarFreq(nextFreq);
    const newDb = (27 + Math.random() * 2.5).toFixed(1) + ' dB';
    setSignalStrength(newDb);
    triggerToast(`SAR Carrier Frequency shifted to ${nextFreq} (${newDb})`);
  };

  // Web Speech API / Synthetic Speech
  const handlePlayVoiceResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      // Try to find a Hindi voice or fallback
      const voices = window.speechSynthesis.getVoices();
      const hindiVoice = voices.find(
        (v) => v.lang.includes('hi') || v.name.toLowerCase().includes('india')
      );
      if (hindiVoice) {
        utterance.voice = hindiVoice;
      }
      utterance.rate = 0.95;
      utterance.onstart = () => setIsPlayingVoice(true);
      utterance.onend = () => setIsPlayingVoice(false);
      utterance.onerror = () => setIsPlayingVoice(false);

      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlayingVoice(true);
      setTimeout(() => setIsPlayingVoice(false), 2400);
    }
  };

  const handleSelectParcel = (parcel: LandParcel) => {
    triggerToast(`Inspecting Cadastral Parcel ${parcel.parcelId} (${parcel.village})`);
  };

  const handleBroadcastSend = (message: string, dialect: string) => {
    triggerToast(`Dispatched regional advisory to 140M+ farmers in ${dialect}`);
    handlePlayVoiceResponse(message);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg border border-slate-700 text-xs flex items-center gap-2 animate-in slide-in-from-top duration-200">
          <span className="material-symbols-outlined text-emerald-400 text-[18px]">info</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onOpenProfile={() => setProfileOpen(true)}
        unreadAnomalyCount={anomalyAlerts.filter((a) => !a.acknowledged).length}
        onOpenAnomalyNotifications={() => setAnomalyDrawerOpen(true)}
      />

      {/* Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        radarFreq={radarFreq}
        signalStrength={signalStrength}
        voiceEngineOnline={voiceEngineOnline}
        setVoiceEngineOnline={setVoiceEngineOnline}
        onTuneRadar={handleTuneRadar}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64">
        <main className="w-full pt-20 px-4 sm:px-6 min-h-screen bg-[#f8fafc]">
          {activeTab === 'overview' && (
            <OverviewView
              lastSyncTime={lastSyncTime}
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
              onOpenBroadcast={() => setBroadcastOpen(true)}
              onOpenConfig={() => setConfigOpen(true)}
              onNavigateTab={setActiveTab}
              onPlayVoiceResponse={handlePlayVoiceResponse}
              isPlayingVoice={isPlayingVoice}
            />
          )}

          {activeTab === 'agristack' && (
            <AgriStackView onSelectParcel={handleSelectParcel} />
          )}

          {activeTab === 'radar' && <RadarView />}

          {activeTab === 'voice' && (
            <VoiceStreamView
              onOpenBroadcast={() => setBroadcastOpen(true)}
              onPlayVoiceResponse={handlePlayVoiceResponse}
              isPlayingVoice={isPlayingVoice}
            />
          )}

          {activeTab === 'insurance' && <InsuranceAuditView />}

          {activeTab === 'campaigns' && <CampaignsView onOpenToast={triggerToast} />}
        </main>
      </div>

      {/* Modals */}
      <BroadcastModal
        isOpen={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
        onSend={handleBroadcastSend}
      />

      <ConfigModal
        isOpen={configOpen}
        onClose={() => setConfigOpen(false)}
        radarFreq={radarFreq}
        setRadarFreq={setRadarFreq}
        signalStrength={signalStrength}
        voiceDialect={voiceDialect}
        setVoiceDialect={setVoiceDialect}
      />

      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />

      {/* Crop Anomaly Sentinel Drawer */}
      <CropAnomalyNotificationDrawer
        isOpen={anomalyDrawerOpen}
        onClose={() => setAnomalyDrawerOpen(false)}
        alerts={anomalyAlerts}
        onToggleAcknowledge={handleToggleAcknowledgeAlert}
        onPlayVoice={(alert) => handlePlayVoiceResponse(`${alert.cropName} alert in ${alert.village}: ${alert.recommendation}`)}
        onNavigateToOverview={() => {
          setActiveTab('overview');
          setAnomalyDrawerOpen(false);
        }}
      />
    </div>
  );
}
