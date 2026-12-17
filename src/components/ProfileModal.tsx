import React from 'react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl relative animate-in fade-in duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
              <span className="material-symbols-outlined text-[22px]">domain</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">MoA&amp;FW / ICAR-CAZRI</h3>
              <p className="text-xs text-slate-500">Central Arid Zone Research Institute</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="space-y-3.5 text-xs text-slate-600">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
            <div className="text-slate-400 uppercase text-[10px] font-bold">Operational Jurisdiction</div>
            <div className="font-semibold text-slate-900 text-sm">North-West Agricultural Zone (Zone 1 Arid)</div>
            <div className="text-slate-500">Districts: Jaisalmer, Barmer, Bikaner, Jodhpur, Nagaur</div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80">
              <span className="text-[11px] text-slate-500 block">AgriStack Node</span>
              <span className="font-bold text-slate-900 font-mono">AS-NODE-RAJ-01</span>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80">
              <span className="text-[11px] text-slate-500 block">UFSI Clearance</span>
              <span className="font-bold text-emerald-700">Tier-1 Sovereign</span>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900">
            <div className="font-semibold mb-1">ICAR-CAZRI Research Mandate:</div>
            <p className="text-[11px] leading-relaxed text-emerald-800">
              Traditional Khadin runoff harvesting optimization, desert agro-voltaic dual harvesting,
              and hyper-spectral drought trigger calibration for smallholder insurance.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close Information
          </button>
        </div>
      </div>
    </div>
  );
};
