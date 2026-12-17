import React, { useState } from 'react';
import { DANCE_CAMPAIGNS, FITNESS_PROGRAMS, AGRI_COMMODITY_STOCKS } from '../../data/mockData';
import { DanceCampaign, FitnessProgram, AgriCommodityStock } from '../../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

interface CampaignsViewProps {
  onOpenToast: (msg: string) => void;
}

export const CampaignsView: React.FC<CampaignsViewProps> = ({ onOpenToast }) => {
  const [activeSubTab, setActiveSubTab] = useState<'dance' | 'fitness' | 'stocks'>('dance');
  const [danceList, setDanceList] = useState<DanceCampaign[]>(DANCE_CAMPAIGNS);
  const [selectedDance, setSelectedDance] = useState<DanceCampaign>(DANCE_CAMPAIGNS[0]);
  const [selectedStock, setSelectedStock] = useState<AgriCommodityStock>(AGRI_COMMODITY_STOCKS[0]);
  const [enrolledCampaigns, setEnrolledCampaigns] = useState<string[]>(['DANCE-01']);
  const [isRhythmPlaying, setIsRhythmPlaying] = useState(false);

  // New campaign modal state
  const [showNewCampaignModal, setShowNewCampaignModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStyle, setNewStyle] = useState('Ghoomar');
  const [newFocus, setNewFocus] = useState('Core & Spine Mobility');

  const handleEnroll = (id: string, title: string) => {
    if (enrolledCampaigns.includes(id)) {
      setEnrolledCampaigns((prev) => prev.filter((item) => item !== id));
      onOpenToast(`Withdrawn enrollment from ${title}`);
    } else {
      setEnrolledCampaigns((prev) => [...prev, id]);
      onOpenToast(`Enrolled your village cluster in ${title}!`);
    }
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newCamp: DanceCampaign = {
      id: `DANCE-0${danceList.length + 1}`,
      title: newTitle,
      style: newStyle,
      region: 'Jaisalmer Central Agricultural Block',
      participants: 450,
      targetAudience: 'Agrarian Community Guilds',
      fitnessFocus: newFocus,
      caloriesBurnPerHour: 390,
      schedule: 'Daily Post-Harvest Twilight Sessions',
      status: 'Enrolling',
      description: 'Community-led agrarian rhythmic movement and folk fitness designed to strengthen field labor stamina and uplift community morale.',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    };

    setDanceList([newCamp, ...danceList]);
    setSelectedDance(newCamp);
    setShowNewCampaignModal(false);
    setNewTitle('');
    onOpenToast(`Successfully launched new campaign: ${newCamp.title}`);
  };

  const toggleRhythmAudio = () => {
    setIsRhythmPlaying(!isRhythmPlaying);
    if (!isRhythmPlaying) {
      onOpenToast(`Playing Rajasthani Dholak & Manjira rhythmic cadence for ${selectedDance.title}`);
    }
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Top Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
              Community Welfare &amp; Mandi Markets
            </span>
            <span className="text-xs text-slate-400 font-mono">Allied Agricultural Initiatives</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Agrarian Community Campaigns: Folk Dance, Fitness &amp; Commodity Stocks
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Holistic rural intelligence: Celebrating harvest folk dances for musculoskeletal health, farmer ergonomics fitness programs, and live NCDEX/Mandi commodity stocks hedging.
          </p>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewCampaignModal(true)}
            className="py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>Launch New Campaign</span>
          </button>
        </div>
      </div>

      {/* Sub navigation pills */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveSubTab('dance')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'dance'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">celebration</span>
          <span>Dance &amp; Folk Rhythm Campaigns ({danceList.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('fitness')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'fitness'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">fitness_center</span>
          <span>Farmer Ergonomics &amp; Fitness ({FITNESS_PROGRAMS.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('stocks')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'stocks'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">trending_up</span>
          <span>NCDEX Commodity Stocks &amp; Mandis ({AGRI_COMMODITY_STOCKS.length})</span>
        </button>
      </div>

      {/* SubTab 1: Dance Campaigns */}
      {activeSubTab === 'dance' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left Column: Dance Campaign Cards (7 cols) */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Active Rajasthani Agrarian Dance Initiatives</span>
              <span className="font-mono">Total Enrolled: {danceList.reduce((acc, c) => acc + c.participants, 0).toLocaleString()} Farmers</span>
            </div>

            {danceList.map((campaign) => {
              const isEnrolled = enrolledCampaigns.includes(campaign.id);
              const isSelected = selectedDance.id === campaign.id;

              return (
                <div
                  key={campaign.id}
                  onClick={() => setSelectedDance(campaign)}
                  className={`bg-white rounded-xl p-5 border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${campaign.badgeColor}`}>
                          {campaign.style}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {campaign.region}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{campaign.title}</h3>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-700 font-mono tabular-nums block">
                        {campaign.participants.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400">Enrolled Dancers</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    {campaign.description}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 bg-slate-50 rounded-lg border border-slate-200/80 text-xs mb-3">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Fitness Focus</span>
                      <span className="font-semibold text-slate-800">{campaign.fitnessFocus}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Energy Exertion</span>
                      <span className="font-semibold text-emerald-700">{campaign.caloriesBurnPerHour} kcal/hr</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Session Schedule</span>
                      <span className="font-semibold text-slate-700">{campaign.schedule}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500">
                      Target: <strong>{campaign.targetAudience}</strong>
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEnroll(campaign.id, campaign.title);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isEnrolled
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                      }`}
                    >
                      {isEnrolled ? '✓ Enrolled (Active Cluster)' : 'Enroll Village Cluster'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Selected Dance Inspector & Audio/Rhythm Simulator (5 cols) */}
          <div className="xl:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div>
                  <span className="text-xs font-semibold text-emerald-700 uppercase">
                    Cultural Ergonomics Spotlight
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{selectedDance.title}</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <span className="material-symbols-outlined text-[22px]">music_note</span>
                </div>
              </div>

              {/* Rhythmic beat simulator */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 mb-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-700">Folk Percussion Cadence (Dholak / Manjira)</span>
                  <span className="font-mono text-emerald-700 font-bold">116 BPM</span>
                </div>

                <div className="flex items-end justify-center gap-1.5 h-14 py-2 bg-white rounded-lg border border-slate-200/80 mb-3">
                  {[20, 45, 80, 60, 95, 30, 75, 100, 50, 85, 40, 70, 90, 60, 35].map((h, i) => (
                    <span
                      key={i}
                      className={`w-1.5 rounded-full transition-all duration-300 ${
                        isRhythmPlaying
                          ? 'bg-emerald-600 animate-pulse'
                          : 'bg-slate-300'
                      }`}
                      style={{ height: `${isRhythmPlaying ? Math.max(15, h) : 20}%` }}
                    ></span>
                  ))}
                </div>

                <button
                  onClick={toggleRhythmAudio}
                  className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    isRhythmPlaying
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {isRhythmPlaying ? 'stop' : 'play_arrow'}
                  </span>
                  <span>{isRhythmPlaying ? 'Pause Folk Rhythm Beat' : 'Play Dance Cadence & Rhythm'}</span>
                </button>
              </div>

              {/* Health and biomechanical benefits */}
              <div className="space-y-3 mb-4">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Field Ergonomic Biomechanics
                </h4>

                <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-200/70 text-xs space-y-1.5">
                  <div className="font-semibold text-emerald-900 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-emerald-700">healing</span>
                    <span>Decompresses Lumbar Spine</span>
                  </div>
                  <p className="text-emerald-800 text-[11px] leading-relaxed">
                    Stooping while sowing chickpea &amp; weeding fields exerts up to 340N force on L4-L5 vertebrae. The rotational pelvic movement in {selectedDance.style} restores sacral flexibility and prevents chronic lower-back sprains.
                  </p>
                </div>

                <div className="p-3 bg-sky-50/60 rounded-lg border border-sky-200/70 text-xs space-y-1.5">
                  <div className="font-semibold text-sky-900 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-sky-700">psychology</span>
                    <span>Agrarian Stress &amp; Mental Vitality</span>
                  </div>
                  <p className="text-sky-800 text-[11px] leading-relaxed">
                    Group rhythmic folk dancing elevates endorphins, lowers drought anxiety, and reinforces village cooperative bonding across 140M+ smallholders.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
              <button
                onClick={() => onOpenToast(`Exporting village participation schedule for ${selectedDance.title}`)}
                className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                <span>Download Panchayat Schedule</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 2: Fitness Programs */}
      {activeSubTab === 'fitness' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FITNESS_PROGRAMS.map((program) => (
            <div
              key={program.id}
              className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {program.category}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {program.durationMin} mins • {program.difficulty}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-1">{program.name}</h3>
                <span className="text-xs text-slate-500 block mb-3">
                  Instructor: <strong>{program.instructor}</strong> • {program.activeFarmers.toLocaleString()} Practicing Farmers
                </span>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 mb-4">
                  <span className="text-[11px] font-semibold text-slate-600 block mb-1.5 uppercase">
                    Agrarian Health Benefits:
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {program.benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-emerald-600 text-[16px]">check_circle</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => onOpenToast(`Starting guided audio session: ${program.name}`)}
                  className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">play_circle</span>
                  <span>Start 20-Min Guided Routine</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SubTab 3: Commodity Stocks & Mandi Spot Prices */}
      {activeSubTab === 'stocks' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left Column: Live Stock Cards (7 cols) */}
          <div className="xl:col-span-7 bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 className="text-sm font-bold text-slate-900">National Commodity &amp; Derivatives Exchange (NCDEX)</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">Real-time Arid Mandi Feeds</span>
            </div>

            <div className="divide-y divide-slate-100">
              {AGRI_COMMODITY_STOCKS.map((stock) => {
                const isSelected = selectedStock.symbol === stock.symbol;
                const isPositive = stock.changePercent >= 0;

                return (
                  <div
                    key={stock.symbol}
                    onClick={() => setSelectedStock(stock)}
                    className={`p-3.5 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected ? 'bg-emerald-50/80 font-medium' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm font-mono">{stock.symbol}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                          {stock.exchange}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">{stock.name}</span>
                    </div>

                    {/* Mini Sparkline Chart */}
                    <div className="w-28 h-9 hidden sm:block">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stock.history.map((val, idx) => ({ idx, val }))}>
                          <Line
                            type="monotone"
                            dataKey="val"
                            stroke={isPositive ? '#059669' : '#dc2626'}
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                        ₹{stock.currentPrice.toLocaleString()}
                      </div>
                      <div
                        className={`text-xs font-semibold tabular-nums ${
                          isPositive ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {stock.changePercent}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Stock Detail & Mandi Hedging Tool (5 cols) */}
          <div className="xl:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div>
                  <span className="text-xs text-slate-400 font-mono block">{selectedStock.exchange}</span>
                  <h3 className="text-lg font-bold text-slate-900 font-mono">{selectedStock.symbol}</h3>
                  <span className="text-xs text-slate-500">{selectedStock.name}</span>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                    ₹{selectedStock.currentPrice.toLocaleString()}
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">{selectedStock.unit}</span>
                </div>
              </div>

              {/* Price Graph for Selected Stock */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 mb-4">
                <span className="text-xs font-semibold text-slate-700 block mb-2">
                  7-Day Price Trajectory (₹/Quintal)
                </span>
                <div className="w-full h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={selectedStock.history.map((val, idx) => ({
                        day: `D-${7 - idx}`,
                        price: val,
                      }))}
                    >
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={10}
                        domain={['dataMin - 50', 'dataMax + 50']}
                        tickLine={false}
                        tickFormatter={(v) => `₹${v}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                          fontSize: '11px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="price"
                        stroke="#059669"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#059669' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Day High / Low */}
              <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80">
                  <span className="text-slate-400 block text-[10px]">24h Day High</span>
                  <span className="font-bold text-slate-900 font-mono tabular-nums">
                    ₹{selectedStock.dayHigh.toLocaleString()}
                  </span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80">
                  <span className="text-slate-400 block text-[10px]">24h Day Low</span>
                  <span className="font-bold text-slate-900 font-mono tabular-nums">
                    ₹{selectedStock.dayLow.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-amber-50/70 rounded-lg border border-amber-200 text-xs space-y-1">
                <span className="font-bold text-amber-900 block">Agronomic Mandi Advisory:</span>
                <p className="text-amber-800 leading-relaxed text-[11px]">
                  High moisture retention in Khadin fields has protected pulse yields. Lock in future sale contracts now on NCDEX while prices remain above ₹5,800/quintal benchmark.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center gap-2">
              <button
                onClick={() => onOpenToast(`Simulating forward delivery contract for ${selectedStock.symbol}...`)}
                className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span>Lock Forward Mandi Contract</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Launch New Campaign */}
      {showNewCampaignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl relative animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                  <span className="material-symbols-outlined text-[18px]">celebration</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Launch Folk Dance &amp; Fitness Campaign</h3>
                  <p className="text-xs text-slate-500">Mobilize regional farm workers through cultural rhythm</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewCampaignModal(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Campaign Title</label>
                <input
                  type="text"
                  placeholder="e.g. Pokhran Mustard Harvest Dandiya Circle"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-emerald-600"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Dance Style</label>
                  <select
                    value={newStyle}
                    onChange={(e) => setNewStyle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2 rounded-lg focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Ghoomar">Traditional Ghoomar</option>
                    <option value="Kalbelia">Kalbelia Snake-Charm</option>
                    <option value="Dandiya Raas">Dandiya Raas Rhythm</option>
                    <option value="Chari Dance">Chari Pot Balancing</option>
                    <option value="Bhavai Acrobatics">Bhavai Acrobatic Dance</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Fitness Focus</label>
                  <select
                    value={newFocus}
                    onChange={(e) => setNewFocus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2 rounded-lg focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Core & Spine Mobility">Core &amp; Spine Mobility</option>
                    <option value="High-Intensity Cardio">High-Intensity Cardio</option>
                    <option value="Shoulder Conditioning">Shoulder Conditioning</option>
                    <option value="Thoracic Balance">Thoracic Balance</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-600 space-y-1 text-[11px]">
                <div>Panchayat Coverage: <strong>24 Desert Villages</strong></div>
                <div>Automated IVR Voice Push: <strong>Included in Marwari &amp; Hindi</strong></div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewCampaignModal(false)}
                  className="px-4 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs cursor-pointer"
                >
                  Create &amp; Broadcast Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
