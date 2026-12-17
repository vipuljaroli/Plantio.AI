import React, { useState } from 'react';

interface BroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (message: string, dialect: string) => void;
}

export const BroadcastModal: React.FC<BroadcastModalProps> = ({ isOpen, onClose, onSend }) => {
  const [dialect, setDialect] = useState('Marwari');
  const [advisoryType, setAdvisoryType] = useState('Irrigation Deficit Warning');
  const [message, setMessage] = useState(
    'खदीन में नमी पर्याप्त है। अभी सिंचाई टालें; 8 दिन बाद फली बनते समय 20mm पूरक पानी दें।'
  );
  const [sentCount, setSentCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSentCount(140200000);
    onSend(message, dialect);
    setTimeout(() => {
      onClose();
      setSentCount(null);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-xl relative animate-in fade-in duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <span className="material-symbols-outlined text-[18px]">campaign</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Broadcast Dialect Voice Advisory</h3>
              <p className="text-xs text-slate-500">Reach 140M+ smallholders via Automated IVR &amp; SMS</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {sentCount ? (
          <div className="py-8 text-center space-y-2">
            <span className="material-symbols-outlined text-emerald-600 text-[48px] animate-bounce">
              check_circle
            </span>
            <h4 className="text-base font-bold text-slate-900">Advisory Successfully Broadcast!</h4>
            <p className="text-xs text-slate-500">
              Dispatched to <strong>140,200,000 households</strong> across Rajasthan Arid Zone in {dialect}.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Target Dialect</label>
                <select
                  value={dialect}
                  onChange={(e) => setDialect(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs p-2 rounded-lg focus:outline-none focus:border-emerald-600"
                >
                  <option value="Marwari">Marwari (Western Rajasthan)</option>
                  <option value="Mewari">Mewari (Southern Zone)</option>
                  <option value="Dhundhari">Dhundhari (Eastern Zone)</option>
                  <option value="Hindi">Standard Hindi</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Advisory Trigger</label>
                <select
                  value={advisoryType}
                  onChange={(e) => setAdvisoryType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs p-2 rounded-lg focus:outline-none focus:border-emerald-600"
                >
                  <option value="Irrigation Deficit Warning">Irrigation Deficit Warning</option>
                  <option value="Precipitation Anomaly Alert">Precipitation Anomaly Alert</option>
                  <option value="Pest Aphid Early Alert">Pest Aphid Early Alert</option>
                  <option value="Khadin Reservoir Status">Khadin Reservoir Status</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Audio Message Script (Localized)
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="flex items-center justify-between">
                <span>UFSI Protocol Queue:</span>
                <span className="font-semibold text-emerald-700">Instant Broadcast Ready</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Voice Audio Synthesis:</span>
                <span className="font-semibold text-slate-800">Conformer TTS Neural Pitch</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
                <span>Send Regional Broadcast</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
