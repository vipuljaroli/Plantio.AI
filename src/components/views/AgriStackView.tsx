import React, { useState } from 'react';
import { LAND_PARCELS } from '../../data/mockData';
import { LandParcel } from '../../types';

interface AgriStackViewProps {
  onSelectParcel: (parcel: LandParcel) => void;
}

export const AgriStackView: React.FC<AgriStackViewProps> = ({ onSelectParcel }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVillage, setSelectedVillage] = useState<string>('All');
  const [selectedParcel, setSelectedParcel] = useState<LandParcel>(LAND_PARCELS[0]);
  const [consentApproved, setConsentApproved] = useState(true);

  const filteredParcels = LAND_PARCELS.filter((p) => {
    const matchesSearch =
      p.parcelId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.farmerId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVillage = selectedVillage === 'All' || p.village === selectedVillage;
    return matchesSearch && matchesVillage;
  });

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Top Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              National Agrarian Registry
            </span>
            <span className="text-xs text-slate-500 font-mono">UFSI Protocol v2.1</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">AgriStack &amp; UFSI Cadastral Hub</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Unified digital public infrastructure linking 253 Million+ agricultural plots with verified
            farmer IDs, geo-referenced spatial polygons, and consent-gated credit APIs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-right">
            <span className="text-[11px] text-slate-500 block">Total Synchronized</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">253.4M Plots</span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-right">
            <span className="text-[11px] text-emerald-700 font-medium block">Verification Rate</span>
            <span className="text-lg font-bold text-emerald-800 tabular-nums">98.9%</span>
          </div>
        </div>
      </div>

      {/* Grid: Search/List & Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left List: 7 cols */}
        <div className="xl:col-span-7 bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative w-full">
                <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 top-2.5">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Search Parcel ID, Farmer ID, or Name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">Village:</span>
              <select
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 py-1 px-2 rounded-lg text-xs focus:outline-none focus:border-emerald-600"
              >
                <option value="All">All Sectors</option>
                <option value="Kuldhara">Kuldhara</option>
                <option value="Bhuana">Bhuana</option>
                <option value="Sankhra">Sankhra</option>
                <option value="Lathi">Lathi</option>
                <option value="Danwar">Danwar</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-200">
                  <th className="py-2.5 font-medium">Parcel ID / GIS</th>
                  <th className="py-2.5 font-medium">Farmer &amp; ID</th>
                  <th className="py-2.5 font-medium">Area</th>
                  <th className="py-2.5 font-medium">Soil Moisture</th>
                  <th className="py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredParcels.map((parcel) => (
                  <tr
                    key={parcel.parcelId}
                    onClick={() => {
                      setSelectedParcel(parcel);
                      onSelectParcel(parcel);
                    }}
                    className={`cursor-pointer transition-colors ${
                      selectedParcel.parcelId === parcel.parcelId
                        ? 'bg-emerald-50/70 text-slate-900 font-medium'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <td className="py-3">
                      <div className="font-mono text-slate-900 font-medium">{parcel.parcelId}</div>
                      <div className="text-[11px] text-slate-500">{parcel.coordinates}</div>
                    </td>
                    <td className="py-3">
                      <div className="font-medium text-slate-900">{parcel.farmerName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{parcel.farmerId}</div>
                    </td>
                    <td className="py-3 tabular-nums">{parcel.areaHa} ha</td>
                    <td className="py-3 tabular-nums font-mono font-medium text-emerald-700">
                      {parcel.soilMoisture} m³/m³
                    </td>
                    <td className="py-3 text-right">
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {parcel.verificationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Inspector: 5 cols */}
        <div className="xl:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <span className="text-xs text-slate-400 block font-medium">Selected Cadastral Record</span>
                <h3 className="text-base font-bold text-slate-900 font-mono">
                  {selectedParcel.parcelId}
                </h3>
              </div>
              <span className="px-2 py-1 rounded bg-slate-100 text-slate-700 text-xs font-mono font-medium">
                {selectedParcel.village}, Jaisalmer
              </span>
            </div>

            <div className="space-y-3 mb-5">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                <span className="text-[11px] text-slate-500 uppercase block font-semibold">
                  Landholder Identity
                </span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-sm font-bold text-slate-900">{selectedParcel.farmerName}</span>
                  <span className="text-xs font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {selectedParcel.farmerId}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium mt-1.5">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  <span>Aadhaar e-KYC Verified &amp; Bank Account Linked</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                  <span className="text-[11px] text-slate-500 block">Cultivated Crop</span>
                  <span className="text-xs font-bold text-slate-900 mt-0.5 block">
                    {selectedParcel.crop}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                  <span className="text-[11px] text-slate-500 block">Khadin System Link</span>
                  <span
                    className={`text-xs font-bold mt-0.5 block ${
                      selectedParcel.khadinConnected ? 'text-emerald-700' : 'text-slate-600'
                    }`}
                  >
                    {selectedParcel.khadinConnected ? 'Active Drainage Catchment' : 'Dry Uplands'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-slate-700 font-medium">Farmer Consent Status</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      consentApproved
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {consentApproved ? 'Consent Active' : 'Revoked / Suspended'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                  Farmer has authorized encrypted data sharing with certified public rural credit
                  institutions (NABARD/SBI) for priority crop underwriting.
                </p>
                <button
                  onClick={() => setConsentApproved(!consentApproved)}
                  className="w-full py-1.5 px-3 rounded text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
                >
                  {consentApproved ? 'Toggle Revoke Consent' : 'Re-verify Consent Protocol'}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
            <button
              onClick={() => {
                alert(`Exporting official UFSI Land Certificate for parcel ${selectedParcel.parcelId}...`);
              }}
              className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span className="material-symbols-outlined text-[16px]">description</span>
              <span>Download Digital Record</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
