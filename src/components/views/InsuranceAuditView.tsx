import React, { useState } from 'react';
import { INSURANCE_CLAIMS } from '../../data/mockData';
import { InsuranceClaim } from '../../types';

export const InsuranceAuditView: React.FC = () => {
  const [claims, setClaims] = useState<InsuranceClaim[]>(INSURANCE_CLAIMS);
  const [disbursingId, setDisbursingId] = useState<string | null>(null);

  const handleDisburse = (claimId: string) => {
    setDisbursingId(claimId);
    setTimeout(() => {
      setClaims((prev) =>
        prev.map((c) =>
          c.claimId === claimId
            ? { ...c, disputeStatus: 'Auto-Resolved', processingTimeMin: 2 }
            : c
        )
      );
      setDisbursingId(null);
    }, 1200);
  };

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Top Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
              Parametric Risk Protocol
            </span>
            <span className="text-xs text-slate-500 font-mono">PMFBY Automated Settlement</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Crop Insurance Audit &amp; Settlement</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Eliminating physical crop-cutting experiments (CCE) delays via orbital synthetic aperture
            radar triggers. Direct-to-bank insurance disbursements in 38 minutes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-right">
            <span className="text-[11px] text-amber-800 font-medium block">Dispute Reduction</span>
            <span className="text-lg font-bold text-amber-900 tabular-nums">72% Net Drop</span>
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-right">
            <span className="text-[11px] text-emerald-700 font-medium block">Avg Settlement Speed</span>
            <span className="text-lg font-bold text-emerald-800 tabular-nums">38 min</span>
          </div>
        </div>
      </div>

      {/* KPI Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Traditional CCE Timeline</span>
          <div className="text-2xl font-bold text-slate-400 tabular-nums line-through">21 Days</div>
          <p className="text-xs text-slate-500 mt-2">
            Manual field enumerations, revenue surveyor queues, and disputed yield claims.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs border-emerald-300 bg-emerald-50/20">
          <span className="text-xs text-emerald-700 font-semibold block mb-1">
            Plantio.ai Radar Parametric Trigger
          </span>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums">38 Minutes</div>
          <p className="text-xs text-slate-600 mt-2">
            Pixel-level dielectric moisture stress confirmed by spaceborne SAR overpass.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Capital Shielded Across Region</span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">₹4,820 Cr</div>
          <p className="text-xs text-slate-500 mt-2">
            Guaranteed liquidity for smallholders before the start of next cropping season.
          </p>
        </div>
      </div>

      {/* Claims Audit Table */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">verified</span>
            <h2 className="text-sm font-bold text-slate-900">
              Parametric Claim Settlement Queue (Jaisalmer Arid Zone)
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">UFSI Integrated</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-200">
                <th className="py-2.5 font-medium">Claim ID / Date</th>
                <th className="py-2.5 font-medium">Farmer &amp; Parcel</th>
                <th className="py-2.5 font-medium">Crop Cultivated</th>
                <th className="py-2.5 font-medium">SAR Radar Loss Assessment</th>
                <th className="py-2.5 font-medium">Disbursement</th>
                <th className="py-2.5 font-medium text-right">Audit Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {claims.map((claim) => (
                <tr key={claim.claimId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3">
                    <div className="font-mono font-bold text-slate-900">{claim.claimId}</div>
                    <div className="text-[11px] text-slate-400">{claim.date}</div>
                  </td>
                  <td className="py-3">
                    <div className="font-medium text-slate-900">{claim.farmerName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{claim.parcelId}</div>
                  </td>
                  <td className="py-3 text-slate-800">{claim.cropType}</td>
                  <td className="py-3">
                    <div className="font-medium text-slate-800">{claim.sarVerifiedLoss}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Declared: {claim.declaredLoss}
                    </div>
                  </td>
                  <td className="py-3 font-bold text-emerald-700 font-mono tabular-nums">
                    {claim.disbursementAmount}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleDisburse(claim.claimId)}
                      disabled={disbursingId === claim.claimId}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors shadow-xs cursor-pointer disabled:opacity-60"
                    >
                      {disbursingId === claim.claimId
                        ? 'Verifying...'
                        : claim.disputeStatus === 'Auto-Resolved'
                        ? 'Re-Audit DBT'
                        : 'Approve DBT'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
