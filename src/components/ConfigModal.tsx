import React, { useState } from 'react';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  radarFreq: string;
  setRadarFreq: (freq: string) => void;
  signalStrength: string;
  voiceDialect: string;
  setVoiceDialect: (d: string) => void;
}

export const ConfigModal: React.FC<ConfigModalProps> = ({
  isOpen,
  onClose,
  radarFreq,
  setRadarFreq,
  signalStrength,
  voiceDialect,
  setVoiceDialect,
}) => {
  const [localFreq, setLocalFreq] = useState(radarFreq);
  const [localDialect, setLocalDialect] = useState(voiceDialect);
  const [orbitPass, setOrbitPass] = useState('Pass 108 (Descending)');

  if (!isOpen) return null;

  const handleSave = () => {
    setRadarFreq(localFreq);
    setVoiceDialect(localDialect);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl relative animate-in fade-in duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center border border-sky-200">
              <span className="material-symbols-outlined text-[18px]">tune</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Telemetry &amp; Engine Config</h3>
              <p className="text-xs text-slate-500">Tune Synthetic Aperture Radar &amp; Indic Speech</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Radar Carrier Frequency</label>
            <select
              value={localFreq}
              onChange={(e) => setLocalFreq(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2 rounded-lg focus:outline-none focus:border-emerald-600 font-mono"
            >
              <option value="1.257 GHz">1.257 GHz (L-Band SAR - Penetrative)</option>
              <option value="3.200 GHz">3.200 GHz (S-Band SAR - Soil Top Layer)</option>
              <option value="5.405 GHz">5.405 GHz (C-Band Sentinel-1)</option>
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Voice Dialect Engine</label>
            <select
              value={localDialect}
              onChange={(e) => setLocalDialect(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2 rounded-lg focus:outline-none focus:border-emerald-600"
            >
              <option value="Marwari / Hindi">Marwari (Western Rajasthan) + Hindi</option>
              <option value="Mewari / Hindi">Mewari (Southern Rajasthan) + Hindi</option>
              <option value="Gujarati Border">Gujarati Arid Border Dialect</option>
              <option value="English Diagnostic">English (Technical Mode)</option>
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Satellite Overpass Schedule</label>
            <input
              type="text"
              value={orbitPass}
              onChange={(e) => setOrbitPass(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-mono focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5 text-slate-600">
            <div className="flex items-center justify-between">
              <span>Current Antenna Gain:</span>
              <span className="font-semibold text-slate-800 font-mono">{signalStrength}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>UFSI Handshake Security:</span>
              <span className="font-semibold text-emerald-700">AES-256 Validated</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-5 border-t border-slate-100 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
