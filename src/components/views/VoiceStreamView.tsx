import React, { useState } from 'react';
import { INITIAL_VOICE_QUERIES } from '../../data/mockData';
import { VoiceQuery } from '../../types';

interface VoiceStreamViewProps {
  onOpenBroadcast: () => void;
  onPlayVoiceResponse: (text: string) => void;
  isPlayingVoice: boolean;
}

export const VoiceStreamView: React.FC<VoiceStreamViewProps> = ({
  onOpenBroadcast,
  onPlayVoiceResponse,
  isPlayingVoice,
}) => {
  const [queries, setQueries] = useState<VoiceQuery[]>(INITIAL_VOICE_QUERIES);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [customQuestion, setCustomQuestion] = useState('');
  const [isRecordingSim, setIsRecordingSim] = useState(false);

  const filteredQueries = queries.filter(
    (q) => selectedCategory === 'All' || q.category === selectedCategory
  );

  const handleSimulateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;

    const newQuery: VoiceQuery = {
      id: `VQ-${Math.floor(1000 + Math.random() * 9000)}`,
      farmerName: 'Kailash Choudhary',
      village: 'Pokhran, Jaisalmer',
      district: 'Jaisalmer',
      timestamp: 'Just now',
      audioDb: '-13.8 dB',
      category: 'Irrigation Timing',
      marwariText: customQuestion,
      translation: `Farmer query regarding: "${customQuestion}"`,
      aiResponse:
        'रडार सैटेलाइट डेटा के अनुसार आपके खेत में 19% मृदा नमी उपलब्ध है। अगले 6 दिनों तक अतिरिक्त सिंचाई की आवश्यकता नहीं है।',
      status: 'actionable',
    };

    setQueries([newQuery, ...queries]);
    setCustomQuestion('');
    onPlayVoiceResponse(newQuery.aiResponse);
  };

  const startVoiceInput = () => {
    setIsRecordingSim(true);
    setTimeout(() => {
      setIsRecordingSim(false);
      setCustomQuestion('चना में इब पानी देवणो है के नी? जमीन में नमी कितरी बची है?');
    }, 1800);
  };

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Top Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              Indic Speech AI Core
            </span>
            <span className="text-xs text-slate-500 font-mono">Dialect: Marwari / Mewari / Hindi</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Farmer Voice Advisory Stream</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Zero-literacy voice interface processing spoken farmer queries from feature phones and
            smartphones into verified soil moisture recommendations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenBroadcast}
            className="py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">campaign</span>
            <span>Broadcast Regional Alert</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Live Inbound Feed (7 cols) */}
        <div className="xl:col-span-7 bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <h2 className="text-sm font-bold text-slate-900">Live Inbound Audio Stream</h2>
            </div>

            {/* Filter pills */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
              {(['All', 'Irrigation Timing', 'Pest Advisory', 'Solar Agro-voltaic', 'PMFBY Claim'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 rounded transition-all font-medium ${
                      selectedCategory === cat
                        ? 'bg-white text-emerald-700 shadow-xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Query list */}
          <div className="space-y-4">
            {filteredQueries.map((query) => (
              <div
                key={query.id}
                className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-all flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{query.farmerName}</span>
                    <span className="text-slate-400 font-mono">({query.village})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {query.category}
                    </span>
                    <span className="text-slate-400 text-[11px]">{query.timestamp}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-amber-800 uppercase block">
                    Spoken Query (Marwari Dialect):
                  </span>
                  <p className="text-xs text-slate-800 font-medium bg-white p-2 rounded border border-slate-200/60 mt-1">
                    "{query.marwariText}"
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-sky-800 uppercase block">
                    English Translation:
                  </span>
                  <p className="text-xs text-slate-600 mt-0.5">"{query.translation}"</p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-800 uppercase">
                      Automated Agronomic Response:
                    </span>
                    <button
                      onClick={() => onPlayVoiceResponse(query.aiResponse)}
                      className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium hover:text-emerald-800 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {isPlayingVoice ? 'volume_up' : 'play_circle'}
                      </span>
                      <span>Play Speech</span>
                    </button>
                  </div>
                  <p className="text-xs text-emerald-950 font-medium bg-emerald-50/80 p-2.5 rounded border border-emerald-200/60">
                    "{query.aiResponse}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Audio Query Simulator (5 cols) */}
        <div className="xl:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-emerald-600 text-[20px]">mic</span>
              <h3 className="text-base font-bold text-slate-900">Voice Query Simulator</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Test dialect speech recognition and automated agronomic advice engine calibrated for
              arid Rajasthan pulses and oilseeds.
            </p>

            <form onSubmit={handleSimulateQuestion} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Dialect Question Input:
                </label>
                <div className="relative">
                  <textarea
                    rows={3}
                    value={customQuestion}
                    onChange={(e) => setCustomQuestion(e.target.value)}
                    placeholder="Enter or speak question (e.g. चना में इब पानी देवणो है के नी?)..."
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    onClick={startVoiceInput}
                    disabled={isRecordingSim}
                    className="absolute right-2.5 bottom-2.5 p-1.5 rounded-md bg-emerald-100 text-emerald-800 hover:bg-emerald-200 text-xs flex items-center gap-1 cursor-pointer"
                    title="Simulate Microphone Input"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isRecordingSim ? 'graphic_eq' : 'mic'}
                    </span>
                    <span>{isRecordingSim ? 'Listening...' : 'Record Voice'}</span>
                  </button>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Acoustic Acoustic Model:</span>
                  <span className="font-semibold text-slate-800">Conformer-Indic 800M</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Dialect Confidence:</span>
                  <span className="font-semibold text-emerald-700">96.4% (Marwari)</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Inference Latency:</span>
                  <span className="font-semibold text-slate-800">18 ms on device</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
                <span>Process Voice Query &amp; Synthesize Advice</span>
              </button>
            </form>

            {/* Quick Templates */}
            <div className="mt-5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Preset Regional Farmer Inquiries
              </span>
              <div className="flex flex-col gap-1.5">
                {[
                  'चना में इब पानी देवणो है के नी? जमीन में नमी कितरी बची है?',
                  'सरसों रा पाना पीळा पड़ रिया है, कीड़ो लाग्यो दीखे है कई करां?',
                  'सोलर प्लेट रो छायो जीरा री फसल ने नुकसान तो कोनी करे?',
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCustomQuestion(sample);
                    }}
                    className="text-left p-2 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200/70 text-xs text-slate-700 transition-colors"
                  >
                    "{sample}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
