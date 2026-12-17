import React, { useState, useMemo } from 'react';
import { ParcelCropLifecycle, CropGrowthStage, ActiveTab } from '../../types';
import { PARCEL_CROP_LIFECYCLES } from '../../data/parcelGrowthData';

interface CropGrowthStageTimelineProps {
  initialParcelId?: string;
  onOpenBroadcast?: () => void;
  onPlayVoiceResponse?: (text: string) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const CropGrowthStageTimeline: React.FC<CropGrowthStageTimelineProps> = ({
  initialParcelId,
  onOpenBroadcast,
  onPlayVoiceResponse,
  onNavigateTab
}) => {
  const [selectedParcelId, setSelectedParcelId] = useState<string>(
    initialParcelId || PARCEL_CROP_LIFECYCLES[0].parcelId
  );

  const parcel: ParcelCropLifecycle = useMemo(() => {
    return (
      PARCEL_CROP_LIFECYCLES.find((p) => p.parcelId === selectedParcelId) ||
      PARCEL_CROP_LIFECYCLES[0]
    );
  }, [selectedParcelId]);

  // Stage selection state (defaults to active stage)
  const [selectedStageId, setSelectedStageId] = useState<string>(parcel.currentStageId);

  // When parcel changes, select its current active stage
  const handleParcelSelect = (id: string) => {
    setSelectedParcelId(id);
    const targetParcel = PARCEL_CROP_LIFECYCLES.find((p) => p.parcelId === id);
    if (targetParcel) {
      setSelectedStageId(targetParcel.currentStageId);
      setSimulatedDay(targetParcel.currentDayAfterSowing);
    }
  };

  // Day simulation / scrubber state
  const [isSimulatingDay, setIsSimulatingDay] = useState(false);
  const [simulatedDay, setSimulatedDay] = useState<number>(parcel.currentDayAfterSowing);

  // Determine stage based on current or simulated day
  const effectiveDay = isSimulatingDay ? simulatedDay : parcel.currentDayAfterSowing;
  const effectiveProgressPct = Math.min(
    100,
    Math.max(0, Math.round((effectiveDay / parcel.totalDurationDays) * 100))
  );

  // Selected stage details
  const selectedStage: CropGrowthStage = useMemo(() => {
    const found = parcel.stages.find((s) => s.id === selectedStageId);
    return found || parcel.stages.find((s) => s.id === parcel.currentStageId) || parcel.stages[0];
  }, [parcel, selectedStageId]);

  // Calculate day difference from harvest
  const daysToHarvest = Math.max(0, parcel.totalDurationDays - effectiveDay);

  // Soil moisture delta for selected stage
  const moistureDelta = Number((parcel.currentMoistureM3 - selectedStage.optimalMoistureM3).toFixed(3));
  const moistureAdequacy =
    moistureDelta >= 0
      ? 'Optimal (+surplus)'
      : moistureDelta > -0.03
      ? 'Mild Deficit (-stressed)'
      : 'Severe Stress (-critical)';

  // Dialect audio helper
  const handleSpeakStageAdvisory = () => {
    const advisoryText = `${parcel.cropName} के ${selectedStage.name} चरण (${selectedStage.marwariName}) में: ${selectedStage.keyAgronomicTask}। मिट्टी में नमी आवश्यकता ${selectedStage.optimalMoistureM3} घन मीटर प्रति घन मीटर है।`;
    if (onPlayVoiceResponse) {
      onPlayVoiceResponse(advisoryText);
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(advisoryText);
      utterance.lang = 'hi-IN';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs mb-6 overflow-hidden">
      {/* 1. Header Section */}
      <div className="p-5 md:p-6 border-b border-slate-100 bg-linear-to-r from-slate-50/70 via-white to-emerald-50/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                Crop Phenology Lifecycle
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Germination → Harvest Stage Tracker
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 font-medium">
                Sentinel-1 SAR Verified
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-medium">
                ICAR-CAZRI Protocol
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Parcel Crop Growth Stage Timeline</span>
              <span className="text-sm font-normal text-slate-500">
                ({parcel.cropName} • {parcel.cultivar})
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-3xl leading-relaxed">
              Real-time monitoring of crop growth stages across registered farmland parcels. Displays
              water requirements, growing degree days (GDD), critical agronomic interventions, and radar
              backscatter phenology from seeding to final harvest.
            </p>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <button
              onClick={() => {
                setIsSimulatingDay(!isSimulatingDay);
                if (isSimulatingDay) {
                  setSimulatedDay(parcel.currentDayAfterSowing);
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                isSimulatingDay
                  ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
              title="Scrub along the growth timeline to simulate future or past stages"
            >
              <span className="material-symbols-outlined text-[16px]">
                {isSimulatingDay ? 'tune' : 'timeline'}
              </span>
              <span>{isSimulatingDay ? 'Exit Day Simulation' : 'Scrub / Simulate Day'}</span>
            </button>

            <button
              onClick={handleSpeakStageAdvisory}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-medium transition-all cursor-pointer shadow-xs"
              title="Listen to stage agronomic instructions in Hindi/Marwari audio"
            >
              <span className="material-symbols-outlined text-emerald-600 text-[16px]">
                volume_up
              </span>
              <span>Stage Advisory Audio</span>
            </button>

            {onOpenBroadcast && (
              <button
                onClick={onOpenBroadcast}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-all cursor-pointer shadow-xs"
                title="Send regional IVR broadcast to farmers at this stage"
              >
                <span className="material-symbols-outlined text-[16px]">campaign</span>
                <span>IVR Broadcast</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. Parcel Selector Cards */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-slate-500 text-[16px]">
                grid_view
              </span>
              Select Farmland Parcel to Inspect Lifecycle:
            </span>
            <span className="text-[11px] text-slate-400">
              5 Farmland Units Monitored ({parcel.village} Basin)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {PARCEL_CROP_LIFECYCLES.map((p) => {
              const isSelected = p.parcelId === selectedParcelId;
              const activeStageObj = p.stages.find((s) => s.id === p.currentStageId) || p.stages[0];

              return (
                <button
                  key={p.parcelId}
                  onClick={() => handleParcelSelect(p.parcelId)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                    isSelected
                      ? 'bg-emerald-50/90 border-emerald-500 shadow-sm ring-2 ring-emerald-500/20'
                      : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                  )}
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span
                        className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-emerald-200/60 text-emerald-900'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {p.parcelId.split('-').slice(2).join('-')}
                      </span>
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                          p.radarHealth === 'Optimal'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.radarHealth === 'Healthy'
                            ? 'bg-sky-100 text-sky-800'
                            : p.radarHealth === 'Moisture Deficit'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {p.radarHealth}
                      </span>
                    </div>

                    <div className="font-semibold text-xs text-slate-900 truncate">
                      {p.farmerName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {p.cropName} • {p.village}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      Day <strong className="text-slate-800 font-bold">{p.currentDayAfterSowing}</strong>/{p.totalDurationDays}
                    </span>
                    <span className="font-medium text-emerald-700 truncate max-w-[85px]" title={activeStageObj.name}>
                      {activeStageObj.name.split(' ')[0]}...
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Parcel Status & Scrubber Banner */}
      <div className="px-5 md:px-6 py-3.5 bg-slate-50/90 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-600">
              Active Parcel: <strong className="text-slate-900">{parcel.farmerName}</strong> ({parcel.parcelId})
            </span>
          </div>
          <span className="text-slate-300 hidden md:inline">•</span>
          <div className="text-slate-600">
            Cultivar: <strong className="text-slate-900">{parcel.cultivar}</strong>
          </div>
          <span className="text-slate-300 hidden md:inline">•</span>
          <div className="text-slate-600">
            Sown: <span className="font-medium text-slate-800">{parcel.sowingDate}</span> → Est. Harvest:{' '}
            <span className="font-medium text-slate-800">{parcel.expectedHarvestDate}</span>
          </div>
          <span className="text-slate-300 hidden md:inline">•</span>
          <div className="text-slate-600">
            Area: <strong className="text-slate-900">{parcel.areaHa} ha</strong> ({parcel.khadinConnected ? '💧 Khadin Fed' : '🏜 Rainfed/Drip'})
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-md border border-slate-200">
            <span className="material-symbols-outlined text-amber-600 text-[16px]">schedule</span>
            <span className="text-slate-600">Harvest In:</span>
            <span className="font-bold text-amber-700">{daysToHarvest} days</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-md border border-slate-200">
            <span className="material-symbols-outlined text-emerald-600 text-[16px]">trending_up</span>
            <span className="text-slate-600">Cycle:</span>
            <span className="font-bold text-emerald-700">{effectiveProgressPct}% complete</span>
          </div>
        </div>
      </div>

      {/* Optional Interactive Simulation Slider */}
      {isSimulatingDay && (
        <div className="p-4 bg-amber-50/80 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-700 text-[20px]">tune</span>
            <div>
              <span className="font-bold text-amber-900">Phenological Day Scrubber:</span>
              <span className="text-amber-700 ml-1">
                Viewing Day <strong className="text-amber-950 font-bold">{effectiveDay}</strong> of {parcel.totalDurationDays}
                {effectiveDay === parcel.currentDayAfterSowing ? ' (Today)' : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-1 max-w-md">
            <span className="text-slate-500 font-mono text-[11px]">Day 0</span>
            <input
              type="range"
              min={0}
              max={parcel.totalDurationDays}
              value={effectiveDay}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setSimulatedDay(val);
                // automatically select matching stage
                const matchedStage = parcel.stages.find(
                  (s) => val >= s.dayStart && val <= s.dayEnd
                );
                if (matchedStage) {
                  setSelectedStageId(matchedStage.id);
                }
              }}
              className="w-full accent-amber-600 cursor-pointer h-2 bg-amber-200 rounded-lg"
            />
            <span className="text-slate-500 font-mono text-[11px]">Day {parcel.totalDurationDays}</span>
          </div>

          <button
            onClick={() => {
              setSimulatedDay(parcel.currentDayAfterSowing);
              const cur = parcel.stages.find((s) => s.id === parcel.currentStageId);
              if (cur) setSelectedStageId(cur.id);
            }}
            className="px-2.5 py-1 rounded bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 font-medium cursor-pointer"
          >
            Reset to Today (Day {parcel.currentDayAfterSowing})
          </button>
        </div>
      )}

      {/* 4. Horizontal Growth Stage Timeline (Core Visualization) */}
      <div className="p-5 md:p-6 bg-linear-to-b from-white to-slate-50/40">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-6">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Crop Lifecycle Stages:</span>
            <span className="text-slate-400">Click any stage node below to inspect agronomic requirements</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-slate-600">Completed</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-300"></span>
              <span className="text-slate-900 font-semibold">Active Current</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200 border border-slate-300"></span>
              <span className="text-slate-400">Upcoming</span>
            </span>
          </div>
        </div>

        {/* Timeline Container with horizontal scroll on small devices */}
        <div className="relative overflow-x-auto pb-4 pt-6 px-2">
          {/* Global Progress Track Line */}
          <div className="absolute top-12 left-8 right-8 h-1.5 bg-slate-200 rounded-full z-0 hidden md:block">
            <div
              className="h-1.5 bg-linear-to-r from-emerald-500 via-emerald-600 to-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${effectiveProgressPct}%` }}
            ></div>
          </div>

          {/* Stages Grid / Flex */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10 min-w-[700px] md:min-w-0">
            {parcel.stages.map((stage) => {
              // Calculate dynamic status based on effective day
              const isPast = effectiveDay > stage.dayEnd;
              const isCurrent = effectiveDay >= stage.dayStart && effectiveDay <= stage.dayEnd;
              const isUpcoming = effectiveDay < stage.dayStart;
              const isSelected = stage.id === selectedStageId;

              // Stage progress within itself
              const stageSpan = Math.max(1, stage.dayEnd - stage.dayStart);
              const daysInStage = Math.max(0, Math.min(stageSpan, effectiveDay - stage.dayStart));
              const currentStagePct = isPast ? 100 : isUpcoming ? 0 : Math.round((daysInStage / stageSpan) * 100);

              return (
                <div
                  key={stage.id}
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`flex flex-col rounded-xl border p-3.5 transition-all cursor-pointer relative bg-white ${
                    isSelected
                      ? 'border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                      : isCurrent
                      ? 'border-amber-400 shadow-xs hover:border-amber-500'
                      : isPast
                      ? 'border-slate-200 hover:border-slate-300'
                      : 'border-slate-200/70 opacity-80 hover:opacity-100 hover:border-slate-300'
                  }`}
                >
                  {/* Top Node Indicator & Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {/* Circle Node */}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                        isCurrent
                          ? 'bg-amber-500 text-white ring-4 ring-amber-100 shadow-sm animate-pulse'
                          : isPast
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-500 border border-slate-300'
                      }`}
                    >
                      {isPast ? (
                        <span className="material-symbols-outlined text-[18px]">check</span>
                      ) : (
                        <span className="material-symbols-outlined text-[18px]">{stage.iconName}</span>
                      )}
                    </div>

                    {/* Status Pill */}
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isCurrent
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : isPast
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {isCurrent ? 'ACTIVE' : isPast ? 'COMPLETED' : 'UPCOMING'}
                    </span>
                  </div>

                  {/* Stage Order & Day Span */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="font-mono font-medium">Stage {stage.order} of 5</span>
                    <span className="font-semibold text-slate-600">
                      DAS {stage.dayStart}–{stage.dayEnd}
                    </span>
                  </div>

                  {/* Stage Name */}
                  <h4 className="font-bold text-slate-900 text-xs line-clamp-1 mb-0.5">
                    {stage.name}
                  </h4>
                  <p className="text-[11px] text-emerald-700 font-medium mb-2">
                    {stage.marwariName} • {stage.hindiName}
                  </p>

                  {/* Intra-Stage Progress Bar */}
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-2.5">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        isCurrent ? 'bg-amber-500' : isPast ? 'bg-emerald-600' : 'bg-slate-200'
                      }`}
                      style={{ width: `${currentStagePct}%` }}
                    ></div>
                  </div>

                  {/* Quick Stage Metrics */}
                  <div className="space-y-1 text-[11px] pt-2 border-t border-slate-100 text-slate-500">
                    <div className="flex items-center justify-between">
                      <span>Req. Moisture:</span>
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {stage.optimalMoistureM3} m³/m³
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Heat Unit (GDD):</span>
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {stage.gddTarget} °C-d
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Stress Risk:</span>
                      <span
                        className={`font-semibold ${
                          stage.vulnerabilityIndex === 'Critical'
                            ? 'text-rose-600'
                            : stage.vulnerabilityIndex === 'High'
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                        }`}
                      >
                        {stage.vulnerabilityIndex}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-2.5 pt-1.5 text-center text-[10px] font-semibold text-emerald-700 uppercase tracking-wider bg-emerald-50/80 rounded py-0.5 border border-emerald-200/60">
                      Inspecting Details ▼
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. Deep-Dive Detailed Stage Card */}
        <div className="mt-4 p-5 rounded-xl border border-emerald-200 bg-linear-to-b from-emerald-50/40 via-white to-slate-50/50 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-emerald-600 text-white">
                  Stage {selectedStage.order}: {selectedStage.name}
                </span>
                <span className="text-xs font-semibold text-emerald-900 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded">
                  मारवाड़ी: {selectedStage.marwariName}
                </span>
                <span className="text-xs text-slate-500">
                  (Duration: {selectedStage.durationDays} Days • Days After Sowing: {selectedStage.dayStart} to {selectedStage.dayEnd})
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-4xl leading-relaxed">
                {selectedStage.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleSpeakStageAdvisory}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer shadow-xs transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">volume_up</span>
                <span>Listen to Advisory</span>
              </button>
              {onNavigateTab && (
                <button
                  onClick={() => onNavigateTab('radar')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer border border-slate-300 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">satellite</span>
                  <span>View Radar SAR</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Metric Inspection Widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 my-4">
            {/* Widget 1: Moisture Adequacy */}
            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Soil Moisture Status</span>
                <span className="material-symbols-outlined text-sky-600 text-[18px]">water_drop</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 tabular-nums">
                  {parcel.currentMoistureM3}
                </span>
                <span className="text-xs text-slate-400">m³/m³</span>
              </div>
              <div className="mt-2 text-xs flex items-center justify-between">
                <span className="text-slate-500">Stage Target:</span>
                <span className="font-semibold text-slate-700 tabular-nums">
                  {selectedStage.optimalMoistureM3} m³/m³
                </span>
              </div>
              <div className="mt-1 text-[11px] font-medium flex items-center justify-between">
                <span className="text-slate-500">Adequacy:</span>
                <span
                  className={
                    moistureDelta >= 0
                      ? 'text-emerald-700 font-bold'
                      : moistureDelta > -0.03
                      ? 'text-amber-700 font-bold'
                      : 'text-rose-700 font-bold'
                  }
                >
                  {moistureAdequacy}
                </span>
              </div>
            </div>

            {/* Widget 2: Growing Degree Days (GDD) */}
            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Thermal Heat Units (GDD)</span>
                <span className="material-symbols-outlined text-amber-600 text-[18px]">wb_sunny</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-amber-700 tabular-nums">
                  {selectedStage.gddTarget}
                </span>
                <span className="text-xs text-slate-400">°C-days</span>
              </div>
              <div className="mt-2 text-xs flex items-center justify-between">
                <span className="text-slate-500">Base Temperature:</span>
                <span className="font-semibold text-slate-700">5.5°C (Arid Legumes)</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Heat unit accumulation matches seasonal trajectory.
              </div>
            </div>

            {/* Widget 3: Vulnerability Level */}
            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Phenological Vulnerability</span>
                <span className="material-symbols-outlined text-rose-500 text-[18px]">warning</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span
                  className={`text-xl font-bold tracking-tight ${
                    selectedStage.vulnerabilityIndex === 'Critical'
                      ? 'text-rose-600'
                      : selectedStage.vulnerabilityIndex === 'High'
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {selectedStage.vulnerabilityIndex}
                </span>
                <span className="text-xs text-slate-400">Sensitivity</span>
              </div>
              <div className="mt-2 text-xs flex items-center justify-between">
                <span className="text-slate-500">Water Stress Index:</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {parcel.waterStressIndex.toFixed(2)} CWSI
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Pest &amp; drought impacts yield heavily at this window.
              </div>
            </div>

            {/* Widget 4: Radar SAR Signature */}
            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Sentinel-1 SAR Signature</span>
                <span className="material-symbols-outlined text-purple-600 text-[18px]">radar</span>
              </div>
              <div className="text-xs font-mono font-bold text-slate-800 mt-1 truncate">
                {selectedStage.radarSarSignatures.split(':')[0]}
              </div>
              <div className="text-[11px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                {selectedStage.radarSarSignatures}
              </div>
              <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Coherence: 0.88 Verified</span>
              </div>
            </div>
          </div>

          {/* Deep-Dive Agronomic & Irrigation Guidelines */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
            {/* Left Card: Tasks & Protocols */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <h5 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 mb-2.5">
                <span className="material-symbols-outlined text-emerald-600 text-[18px]">
                  task_alt
                </span>
                <span>Critical Agronomic Interventions &amp; Farmer Tasks:</span>
              </h5>
              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                  <div>
                    <strong className="text-slate-800">Primary Operation:</strong>{' '}
                    {selectedStage.keyAgronomicTask}
                  </div>
                </div>
                {selectedStage.fertilizerTopDressing && (
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0"></span>
                    <div>
                      <strong className="text-slate-800">Nutrient Top-Dressing:</strong>{' '}
                      {selectedStage.fertilizerTopDressing}
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
                  <div>
                    <strong className="text-slate-800">Pest &amp; Blight Surveillance:</strong>{' '}
                    {selectedStage.pestVulnerability}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Card: Irrigation Scheduling & Water Harvesting */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
              <h5 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 mb-2.5">
                <span className="material-symbols-outlined text-sky-600 text-[18px]">
                  water
                </span>
                <span>Water Allocation &amp; Soil Moisture Advisory:</span>
              </h5>
              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0"></span>
                  <div>
                    <strong className="text-slate-800">Hydraulic Guidance:</strong>{' '}
                    {selectedStage.irrigationGuidance}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 shrink-0"></span>
                  <div>
                    <strong className="text-slate-800">Yield Expectation:</strong> Projected harvest yield{' '}
                    <strong className="text-emerald-700">{parcel.expectedYieldKgHa} kg/ha</strong> (vs 5-Year Benchmark{' '}
                    {parcel.historicalAvgYieldKgHa} kg/ha).
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0"></span>
                  <div>
                    <strong className="text-slate-800">Khadin Reservoir Status:</strong>{' '}
                    {parcel.khadinConnected
                      ? 'Sluice gate connected to seasonal runoff catchments; deep subsoil water storage available.'
                      : 'Dependent on isolated tube-well or pressurized micro-drip regime.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
