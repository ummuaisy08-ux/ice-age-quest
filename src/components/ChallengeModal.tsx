import React, { useMemo, useState } from 'react';
import { Check, Flame, RotateCcw, Snowflake, Sparkles, Thermometer, Waves, X } from 'lucide-react';
import {
  FOUR_EVOLUTION_ASPECTS,
  ICE_AGE_PERIODS,
  LEVELS,
  MELTING_CHAIN_STEPS,
  PANGEA_CONTINENTS,
  SEA_IMPACT_QUESTIONS,
  SEVEN_CONTINENT_SLOTS,
  SIX_ICE_AGE_CHARACTERISTICS,
} from '../data/gameContent';
import { ChallengeType, gameBus } from '../game/eventBus';
import { soundEngine } from '../systems/audio';
import { CrystalGemSvg } from './ArtifactIcon';

interface ChallengeModalProps {
  type: ChallengeType;
  initialTemp?: number;
  onClose: () => void;
  onSolved: (type: ChallengeType) => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  type,
  initialTemp = -6,
  onClose,
  onSolved,
}) => {
  const handleClose = () => {
    soundEngine.playClick();
    onClose();
  };

  const completeNow = () => {
    soundEngine.playSuccess();
    onSolved(type);
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#030d17]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto quest-scroll bg-[#081c2e] border border-sky-300/30 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-sky-100 transition-colors cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        {type === 'l1_pangea_split' && <PangeaSplitChallenge onComplete={completeNow} />}
        {type === 'l1_seven_continents' && <SevenContinentsChallenge onComplete={completeNow} />}
        {type === 'l1_four_aspects' && <FourAspectsChallenge onComplete={completeNow} />}
        {type === 'l2_mpph_timeline' && <MpphTimelineChallenge onComplete={completeNow} />}
        {type === 'l3_temp_machine' && (
          <TempMachineChallenge initialTemp={initialTemp} onComplete={completeNow} />
        )}
        {type === 'l3_coastline_compare' && <CoastlineCompareChallenge onComplete={completeNow} />}
        {type === 'l3_causal_chain' && <CausalChainChallenge onComplete={completeNow} />}
        {type === 'l4_six_characteristics' && <SixCharacteristicsChallenge onComplete={completeNow} />}
        {type === 'l5_sunda_sahul_sim' && <SundaSahulSimChallenge onComplete={completeNow} />}
        {type === 'l5_sea_impacts' && <SeaImpactsChallenge onComplete={completeNow} />}
        {type === 'l5_time_machine' && <TimeMachineRepairChallenge onComplete={completeNow} />}
      </div>
    </div>
  );
};

/* ---------------- LEVEL 1A: SPLIT PANGEA ---------------- */
const PangeaSplitChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [driftStage, setDriftStage] = useState(0); // 0 = Pangea utuh, 100 = Terpisah ke Laurasia & Gondwana
  const [splitDone, setSplitDone] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [assigned, setAssigned] = useState<Record<string, 'Laurasia' | 'Gondwana'>>({});
  const [feedback, setFeedback] = useState('');

  const remaining = PANGEA_CONTINENTS.filter((c) => !assigned[c.id]);
  const progress = driftStage / 100;

  const triggerSplit = () => {
    soundEngine.playPortal();
    setDriftStage(100);
    setSplitDone(true);
  };

  const handleSliderChange = (val: number) => {
    setDriftStage(val);
    if (val >= 75 && !splitDone) {
      soundEngine.playPortal();
      setSplitDone(true);
    }
  };

  const placeInto = (target: 'Laurasia' | 'Gondwana') => {
    if (!selectedId) {
      setFeedback('Pilih satu benua di bawah terlebih dahulu, kemudian klik Laurasia atau Gondwana.');
      return;
    }
    const item = PANGEA_CONTINENTS.find((c) => c.id === selectedId);
    if (!item) return;

    if (item.parent === target) {
      soundEngine.playSuccess();
      const next = { ...assigned, [item.id]: target };
      setAssigned(next);
      setSelectedId(null);
      setFeedback(`Betul! ${item.name} terbentuk daripada ${target}.`);
      if (Object.keys(next).length === PANGEA_CONTINENTS.length) {
        setTimeout(onComplete, 550);
      }
    } else {
      soundEngine.playError();
      setFeedback('Cuba lagi! Petunjuk: Laurasia berada di Utara, Gondwana berada di Selatan.');
    }
  };

  const northShiftY = -progress * 24;
  const southShiftY = progress * 24;
  const riftGlowOpacity = Math.sin(progress * Math.PI) * 0.95 + (progress > 0.15 ? 0.35 : 0);

  return (
    <div>
      <p className="text-xs font-medium text-sky-300">Level 1 · SP 2.1.1 · Pembinaan Semula Tektonik</p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Pemisahan Superbenua Pangea</h2>
      <p className="text-sm text-sky-100/85 mt-1">
        {splitDone
          ? 'Klik satu benua di bawah, lalu letakkan sama ada di Laurasia (Utara) atau Gondwana (Selatan).'
          : 'Leretkan kawalan masa tektonik atau tekan butang di bawah untuk memisahkan Pangea kepada Laurasia dan Gondwana.'}
      </p>

      {/* Rich Illustrated Tectonic Canvas */}
      <div className="mt-4 rounded-xl bg-[#04101e] border border-sky-300/25 p-3.5 shadow-inner">
        <svg viewBox="0 0 640 230" className="w-full h-44 sm:h-52 rounded-lg overflow-hidden">
          <defs>
            <radialGradient id="panthalassaOcean" cx="50%" cy="48%" r="65%">
              <stop offset="0%" stopColor="#0f4c75" />
              <stop offset="55%" stopColor="#082f49" />
              <stop offset="100%" stopColor="#041526" />
            </radialGradient>
            <linearGradient id="laurasiaLand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="55%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="gondwanaLand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <linearGradient id="tectonicMagma" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0" />
              <stop offset="30%" stopColor="#fb923c" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#fef08a" stopOpacity="1" />
              <stop offset="70%" stopColor="#f97316" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Panthalassa Ocean backdrop */}
          <rect width="640" height="230" fill="url(#panthalassaOcean)" />

          {/* Subtle bathymetry & ocean current contours */}
          <g stroke="#38bdf8" strokeOpacity="0.14" fill="none" strokeWidth="1">
            <ellipse cx="320" cy="115" rx="265" ry="96" strokeDasharray="6 6" />
            <ellipse cx="320" cy="115" rx="210" ry="74" />
            <path d="M24,62 Q90,48 150,64 T260,52" strokeOpacity="0.16" />
            <path d="M390,188 Q465,174 540,188 T620,176" strokeOpacity="0.16" />
          </g>

          {/* Subtle compass rose */}
          <g transform="translate(592, 40)" opacity="0.55">
            <circle r="18" fill="none" stroke="#7dd3fc" strokeWidth="0.8" />
            <path d="M0,-14 L3.5,0 L0,14 L-3.5,0 Z" fill="#7dd3fc" />
            <path d="M-12,0 L0,-3 L12,0 L0,3 Z" fill="#38bdf8" opacity="0.65" />
            <text x="0" y="-21" textAnchor="middle" fill="#bae6fd" fontSize="8" fontWeight="700">U</text>
          </g>

          {/* Ocean label */}
          <text x="18" y="24" fill="#7dd3fc" fontSize="11" fontWeight="700" letterSpacing="0.8">
            LAUTAN PANTHALASSA
          </text>
          <text x="18" y="40" fill="#bae6fd" fillOpacity="0.72" fontSize="9.5">
            {progress < 0.35
              ? '±250 Juta Tahun Lalu · Satu Superbenua'
              : '±200 Juta Tahun Lalu · Hanyutan Benua Aktif'}
          </text>

          {/* Glowing Tectonic Rift / Tethys seam */}
          <g opacity={riftGlowOpacity}>
            <path
              d="M175,112 Q245,104 318,113 T466,108"
              fill="none"
              stroke="url(#tectonicMagma)"
              strokeWidth={progress > 0.6 ? 5 : 8}
              strokeLinecap="round"
            />
            {progress > 0.45 && (
              <text
                x="320"
                y="117"
                textAnchor="middle"
                fill="#7dd3fc"
                fontSize="9.5"
                fontWeight="700"
                letterSpacing="1.2"
              >
                REKAHAN TEKTONIK &amp; LAUTAN
              </text>
            )}
          </g>

          {/* LAURASIA (North Supercontinent) */}
          <g
            transform={`translate(0, ${northShiftY})`}
            style={{ transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            {/* Continental shelf halo */}
            <path
              d="M158,96 C152,66 190,42 238,38 C286,34 328,28 386,36 C434,42 480,58 486,86 C476,106 432,110 388,108 C332,106 276,112 222,108 C184,106 164,108 158,96 Z"
              fill="#38bdf8"
              fillOpacity="0.18"
            />
            {/* Organic landmass */}
            <path
              d="M168,94 C166,70 196,48 238,44 C272,41 304,35 346,38 C394,41 446,52 474,72 C482,84 468,98 442,101 C402,105 362,99 318,103 C266,107 216,104 182,101 Z"
              fill="url(#laurasiaLand)"
              stroke="#d1fae5"
              strokeWidth="1.6"
            />
            {/* Mountain range relief ridges */}
            <path
              d="M210,72 L222,60 L236,71 L250,58 L266,72 M338,66 L354,52 L370,65 L388,54 L406,68"
              fill="none"
              stroke="#064e3b"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Highlight badges for placed northern continents */}
            {assigned.na && (
              <circle cx="214" cy="78" r="5" fill="#fef08a" stroke="#064e3b" strokeWidth="1.2" />
            )}
            {assigned.eu && (
              <circle cx="316" cy="72" r="5" fill="#fef08a" stroke="#064e3b" strokeWidth="1.2" />
            )}
            {assigned.as && (
              <circle cx="412" cy="76" r="5" fill="#fef08a" stroke="#064e3b" strokeWidth="1.2" />
            )}
            <text
              x="322"
              y="84"
              textAnchor="middle"
              fill="#022c22"
              fontSize="13"
              fontWeight="800"
              letterSpacing="0.8"
            >
              {progress > 0.35 ? 'LAURASIA (UTARA)' : 'SUPERBENUA PANGEA'}
            </text>
          </g>

          {/* GONDWANA (South Supercontinent) */}
          <g
            transform={`translate(0, ${southShiftY})`}
            style={{ transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            {/* Continental shelf halo */}
            <path
              d="M174,116 C224,110 286,112 346,110 C406,108 456,114 468,128 C472,158 432,188 372,194 C312,200 242,192 202,172 C176,158 166,134 174,116 Z"
              fill="#38bdf8"
              fillOpacity="0.18"
            />
            {/* Organic landmass */}
            <path
              d="M184,118 C236,114 294,118 352,115 C404,113 446,119 456,132 C458,158 424,180 370,186 C312,192 250,186 212,166 C188,152 178,132 184,118 Z"
              fill="url(#gondwanaLand)"
              stroke="#fef3c7"
              strokeWidth="1.6"
            />
            {/* Highland ridges */}
            <path
              d="M236,152 L252,140 L268,153 M334,158 L352,144 L370,158 L386,147"
              fill="none"
              stroke="#78350f"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {assigned.sa && (
              <circle cx="232" cy="146" r="5" fill="#ecfeff" stroke="#78350f" strokeWidth="1.2" />
            )}
            {assigned.af && (
              <circle cx="308" cy="142" r="5" fill="#ecfeff" stroke="#78350f" strokeWidth="1.2" />
            )}
            {assigned.an && (
              <circle cx="332" cy="174" r="5" fill="#ecfeff" stroke="#78350f" strokeWidth="1.2" />
            )}
            {assigned.au && (
              <circle cx="412" cy="152" r="5" fill="#ecfeff" stroke="#78350f" strokeWidth="1.2" />
            )}
            {progress > 0.35 && (
              <text
                x="320"
                y="156"
                textAnchor="middle"
                fill="#451a03"
                fontSize="13"
                fontWeight="800"
                letterSpacing="0.8"
              >
                GONDWANA (SELATAN)
              </text>
            )}
          </g>
        </svg>

        {/* Interactive Drift Reconstruction Slider */}
        <div className="mt-3 flex flex-col sm:flex-row items-center gap-3">
          <div className="w-full sm:flex-1 flex items-center gap-2.5 text-xs text-sky-200/85">
            <span className="whitespace-nowrap font-medium">Pangea</span>
            <input
              type="range"
              min={0}
              max={100}
              value={driftStage}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              aria-label="Simulasi pemisahan Pangea"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <span className="whitespace-nowrap font-medium text-amber-300">Terpisah</span>
          </div>

          {!splitDone && (
            <button
              type="button"
              onClick={triggerSplit}
              className="shrink-0 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#071828] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Pisahkan Pangea
            </button>
          )}
        </div>
      </div>

      {splitDone && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => placeInto('Laurasia')}
              className="text-left p-4 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-400/35 transition-colors cursor-pointer"
            >
              <div className="text-sm font-bold text-emerald-300">LAURASIA · Bahagian Utara</div>
              <div className="text-xs text-emerald-100/75 mt-0.5">Klik di sini untuk letakkan benua utara</div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {PANGEA_CONTINENTS.filter((c) => assigned[c.id] === 'Laurasia').map((c) => (
                  <span key={c.id} className="text-xs font-semibold text-white bg-emerald-700/75 px-2.5 py-1 rounded-md">
                    {c.name}
                  </span>
                ))}
              </div>
            </button>

            <button
              type="button"
              onClick={() => placeInto('Gondwana')}
              className="text-left p-4 rounded-xl bg-amber-950/55 hover:bg-amber-900/55 border border-amber-400/35 transition-colors cursor-pointer"
            >
              <div className="text-sm font-bold text-amber-300">GONDWANA · Bahagian Selatan</div>
              <div className="text-xs text-amber-100/75 mt-0.5">Klik di sini untuk letakkan benua selatan</div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {PANGEA_CONTINENTS.filter((c) => assigned[c.id] === 'Gondwana').map((c) => (
                  <span key={c.id} className="text-xs font-semibold text-white bg-amber-700/75 px-2.5 py-1 rounded-md">
                    {c.name}
                  </span>
                ))}
              </div>
            </button>
          </div>

          <div>
            <div className="text-xs text-sky-200/80 mb-2">
              Pilih benua ({remaining.length} baki):
            </div>
            <div className="flex flex-wrap gap-2">
              {remaining.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedId(c.id);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold border transition-all cursor-pointer ${
                    selectedId === c.id
                      ? 'bg-sky-400 text-[#051423] border-white scale-[1.03]'
                      : 'bg-[#0d253d] text-sky-100 border-sky-300/25 hover:border-sky-300/60'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {feedback && <p className="text-xs sm:text-sm font-medium text-amber-200">{feedback}</p>}
        </div>
      )}
    </div>
  );
};

/* ---------------- LEVEL 1B: SEVEN CONTINENTS MAP ---------------- */
const SevenContinentsChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Pilih nama benua di bawah, kemudian klik kedudukannya pada peta dunia.');

  const unplaced = SEVEN_CONTINENT_SLOTS.filter((c) => !placed.includes(c.id));

  const handlePinClick = (slotId: string) => {
    if (!selectedId) {
      setFeedback('Sila pilih satu kad nama benua di bawah terlebih dahulu.');
      return;
    }
    if (selectedId === slotId) {
      soundEngine.playSuccess();
      const next = [...placed, slotId];
      setPlaced(next);
      setSelectedId(null);
      const found = SEVEN_CONTINENT_SLOTS.find((s) => s.id === slotId)!;
      setFeedback(`Tepat! ${found.name} berada di kedudukan yang betul.`);
      if (next.length === SEVEN_CONTINENT_SLOTS.length) {
        setTimeout(onComplete, 550);
      }
    } else {
      soundEngine.playError();
      setFeedback('Belum tepat. Perhatikan arah utara, selatan, timur dan barat pada peta!');
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-emerald-300">Level 1 · SP 2.1.1 · Pergerakan Kerak Bumi</p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Susun Tujuh Benua Dunia</h2>
      <p className="text-sm text-sky-100/85 mt-1">{feedback}</p>

      {/* Rich Illustrated Cartographic World Map with Drift Vectors */}
      <div className="relative mt-4 w-full aspect-[16/9] rounded-xl overflow-hidden bg-[#062238] border border-sky-300/30 shadow-inner">
        <svg viewBox="0 0 100 56" className="w-full h-full">
          <defs>
            <radialGradient id="worldOceanGrad" cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#0f4c75" />
              <stop offset="65%" stopColor="#082f49" />
              <stop offset="100%" stopColor="#041729" />
            </radialGradient>
            <linearGradient id="continentSolved" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="continentUnsolved" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#264b73" />
              <stop offset="100%" stopColor="#16324f" />
            </linearGradient>
            <linearGradient id="antarcticaSolved" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>

          <rect width="100" height="56" fill="url(#worldOceanGrad)" />

          {/* Cartographic Latitude / Longitude Graticule */}
          <g stroke="#7dd3fc" strokeOpacity="0.11" strokeWidth="0.22" fill="none">
            <line x1="0" y1="14" x2="100" y2="14" />
            <line x1="0" y1="28" x2="100" y2="28" strokeDasharray="1.2 1.2" strokeOpacity="0.22" />
            <line x1="0" y1="42" x2="100" y2="42" />
            <line x1="25" y1="0" x2="25" y2="56" />
            <line x1="50" y1="0" x2="50" y2="56" />
            <line x1="75" y1="0" x2="75" y2="56" />
          </g>

          {/* Tectonic Drift Vector Trails radiating from ancient Pangea center (46, 30) */}
          <g stroke="#fbbf24" strokeOpacity="0.24" strokeWidth="0.32" strokeDasharray="1.2 1.2" fill="none">
            <path d="M46,29 Q34,21 21,18" />
            <path d="M46,31 Q37,35 30,37" />
            <path d="M47,28 Q58,20 71,19" />
            <path d="M48,31 Q65,36 80,39" />
            <path d="M47,33 Q49,42 52,49" />
          </g>

          {/* North America */}
          <path
            d="M7,12 C11,8 20,7 27,9 C31,11 32,15 29,19 C26,22 24,25 22,28 C20,28 17,25 14,22 C11,19 6,16 7,12 Z"
            fill={placed.includes('na') ? 'url(#continentSolved)' : 'url(#continentUnsolved)'}
            stroke={placed.includes('na') ? '#d1fae5' : '#7dd3fc'}
            strokeWidth="0.4"
          />

          {/* South America */}
          <path
            d="M23,29 C27,29 33,31 35,35 C36,39 33,44 29,47 C27,47 26,44 25,40 C24,36 21,32 23,29 Z"
            fill={placed.includes('sa') ? 'url(#continentSolved)' : 'url(#continentUnsolved)'}
            stroke={placed.includes('sa') ? '#d1fae5' : '#7dd3fc'}
            strokeWidth="0.4"
          />

          {/* Europe */}
          <path
            d="M44,11 C48,8 55,9 58,12 C59,15 57,19 53,20 C49,21 44,20 43,17 C42,15 43,12 44,11 Z"
            fill={placed.includes('eu') ? 'url(#continentSolved)' : 'url(#continentUnsolved)'}
            stroke={placed.includes('eu') ? '#d1fae5' : '#7dd3fc'}
            strokeWidth="0.4"
          />

          {/* Africa */}
          <path
            d="M43,22 C48,21 55,22 59,25 C61,29 59,34 56,39 C54,42 50,43 48,40 C46,36 45,32 43,28 C41,25 41,23 43,22 Z"
            fill={placed.includes('af') ? 'url(#continentSolved)' : 'url(#continentUnsolved)'}
            stroke={placed.includes('af') ? '#d1fae5' : '#7dd3fc'}
            strokeWidth="0.4"
          />

          {/* Asia */}
          <path
            d="M59,10 C67,8 78,9 87,13 C90,16 88,22 83,26 C78,28 73,29 68,28 C64,26 60,24 59,20 C58,16 58,12 59,10 Z"
            fill={placed.includes('as') ? 'url(#continentSolved)' : 'url(#continentUnsolved)'}
            stroke={placed.includes('as') ? '#d1fae5' : '#7dd3fc'}
            strokeWidth="0.4"
          />

          {/* Australia */}
          <path
            d="M74,35 C78,33 85,34 88,37 C89,41 86,44 81,44 C76,44 73,41 73,38 C73,36 73,35 74,35 Z"
            fill={placed.includes('au') ? 'url(#continentSolved)' : 'url(#continentUnsolved)'}
            stroke={placed.includes('au') ? '#d1fae5' : '#7dd3fc'}
            strokeWidth="0.4"
          />

          {/* Antarctica */}
          <path
            d="M27,49 C36,47 48,47 58,47 C67,47 75,48 79,51 C76,54 64,55 52,55 C40,55 29,54 27,49 Z"
            fill={placed.includes('an') ? 'url(#antarcticaSolved)' : 'url(#continentUnsolved)'}
            stroke="#bae6fd"
            strokeWidth="0.4"
          />
        </svg>

        {SEVEN_CONTINENT_SLOTS.map((slot) => {
          const isDone = placed.includes(slot.id);
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => !isDone && handlePinClick(slot.id)}
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-xs font-bold border shadow-md transition-transform cursor-pointer whitespace-nowrap ${
                isDone
                  ? 'bg-emerald-400 text-[#042f2e] border-emerald-100'
                  : 'bg-[#051423]/90 hover:bg-amber-400 hover:text-[#071828] text-amber-200 border-amber-300/70'
              }`}
            >
              {isDone ? slot.name : '?'}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {unplaced.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSelectedId(c.id);
            }}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold border transition-all cursor-pointer ${
              selectedId === c.id
                ? 'bg-amber-400 text-[#071828] border-white scale-[1.03]'
                : 'bg-[#0d253d] text-sky-100 border-sky-300/25 hover:border-sky-300/60'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ---------------- LEVEL 1C: FOUR ASPECTS OF EVOLUTION ---------------- */
const FourAspectsChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [idx, setIdx] = useState(0);
  const [err, setErr] = useState('');
  const current = FOUR_EVOLUTION_ASPECTS[idx];

  const pick = (id: string) => {
    if (id === current.id) {
      soundEngine.playSuccess();
      setErr('');
      if (idx + 1 >= FOUR_EVOLUTION_ASPECTS.length) {
        onComplete();
      } else {
        setIdx((v) => v + 1);
      }
    } else {
      soundEngine.playError();
      setErr('Kurang tepat — baca petunjuk perubahan dunia di atas dengan teliti.');
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-sky-300">
        Level 1 · SP 2.1.1 · Puncak Penemuan Bumi ({idx + 1}/{FOUR_EVOLUTION_ASPECTS.length})
      </p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Empat Aspek Perubahan Dunia</h2>
      <p className="text-sm text-sky-100/85 mt-1">
        Aktifkan keempat-empat penanda kajian dengan memadankan petunjuk kepada aspek perubahan dunia yang betul.
      </p>

      {/* Four Geological Research Markers visual progress */}
      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {FOUR_EVOLUTION_ASPECTS.map((aspect, pillarIdx) => {
          const lit = pillarIdx < idx;
          const active = pillarIdx === idx;
          return (
            <div
              key={aspect.id}
              className={`rounded-lg px-2.5 py-2 border text-center transition-colors ${
                lit
                  ? 'bg-sky-500/20 border-sky-300/60 text-sky-100'
                  : active
                    ? 'bg-amber-400/15 border-amber-300/60 text-amber-200'
                    : 'bg-[#071828]/80 border-sky-200/15 text-slate-400'
              }`}
            >
              <div className="text-[11px] font-mono-num font-bold">Penanda {pillarIdx + 1}</div>
              <div className="text-[11px] mt-0.5 truncate">
                {lit ? aspect.title : active ? 'Aktif' : 'Belum Aktif'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 p-4 rounded-xl bg-[#0d253d] border border-sky-300/25">
        <div className="text-xs text-amber-300 font-semibold">Petunjuk Penanda {idx + 1}:</div>
        <p className="text-base text-white font-medium mt-1">{current.clue}</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {FOUR_EVOLUTION_ASPECTS.map((aspect) => (
          <button
            key={aspect.id}
            type="button"
            onClick={() => pick(aspect.id)}
            className="p-4 rounded-xl bg-[#0b233a] hover:bg-sky-500/25 border border-sky-300/25 text-left text-sm font-bold text-sky-50 transition-colors cursor-pointer"
          >
            {aspect.title}
          </button>
        ))}
      </div>

      {err && <p className="mt-3 text-xs font-medium text-amber-300">{err}</p>}
    </div>
  );
};

/* ---------------- LEVEL 2: M-P-P-H TIMELINE ---------------- */
const MpphTimelineChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const shuffled = useMemo(() => [ICE_AGE_PERIODS[2], ICE_AGE_PERIODS[0], ICE_AGE_PERIODS[3], ICE_AGE_PERIODS[1]], []);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [phase, setPhase] = useState<'order' | 'glacial'>('order');
  const [feedback, setFeedback] = useState('Susun 4 tahap Zaman Air Batu dari paling awal hingga kini (Formula M-P-P-H).');

  const pickEra = (id: string) => {
    if (selectedOrder.includes(id)) return;
    const expected = ICE_AGE_PERIODS[selectedOrder.length];
    if (expected.id === id) {
      soundEngine.playSuccess();
      const next = [...selectedOrder, id];
      setSelectedOrder(next);
      setFeedback(`Betul! Tahap ${next.length} ialah ${expected.name} (${expected.years}).`);
      if (next.length === 4) {
        setTimeout(() => setPhase('glacial'), 500);
      }
    } else {
      soundEngine.playError();
      setFeedback('Belum tepat! Ingat formula M-P-P-H: Miosen → Pliosen → Pleistosen → Holosen.');
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-teal-300">Level 2 · SP 2.1.2 · Stesen Kronologi</p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Cabaran Kronologi M-P-P-H</h2>

      {phase === 'order' ? (
        <>
          <p className="text-sm text-sky-100/85 mt-1">{feedback}</p>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[0, 1, 2, 3].map((slotIdx) => {
              const id = selectedOrder[slotIdx];
              const item = ICE_AGE_PERIODS.find((p) => p.id === id);
              return (
                <div
                  key={slotIdx}
                  className={`p-3 rounded-xl border text-center ${
                    item
                      ? 'bg-teal-950/75 border-teal-400/50 text-white'
                      : 'bg-[#05121f] border-sky-300/20 text-sky-300/60'
                  }`}
                >
                  <div className="text-xs font-mono-num">Tahap {slotIdx + 1}</div>
                  <div className="font-bold text-base mt-1">{item ? item.name : '?'}</div>
                  {item && <div className="text-[11px] text-teal-200 mt-0.5">{item.years}</div>}
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {shuffled.map((era) => {
              const used = selectedOrder.includes(era.id);
              return (
                <button
                  key={era.id}
                  type="button"
                  disabled={used}
                  onClick={() => pickEra(era.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    used
                      ? 'bg-slate-900/50 border-slate-700/40 text-slate-500 cursor-not-allowed'
                      : 'bg-[#0d253d] hover:bg-teal-900/50 border-sky-300/25 text-sky-50 cursor-pointer'
                  }`}
                >
                  <div className="font-bold text-sm">
                    {era.name} · <span className="font-mono-num text-xs text-sky-300">{era.years}</span>
                  </div>
                  <div className="text-xs text-sky-100/75 mt-1">{era.traits}</div>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-sky-100">
            Satu kunci terakhir untuk membuka Kristal Masa! Apakah maksud <strong>Zaman Glasial</strong> dan <strong>Zaman Interglasial</strong>?
          </p>
          <div className="space-y-2.5">
            {[
              {
                text: 'Zaman Glasial ialah tempoh sejuk; Zaman Interglasial ialah tempoh panas di antara zaman glasial',
                ok: true,
              },
              {
                text: 'Zaman Glasial ialah zaman gunung berapi; Zaman Interglasial ialah zaman pembentukan Pangea',
                ok: false,
              },
              {
                text: 'Kedua-duanya berlaku selepas tahun 2000 Masihi sahaja',
                ok: false,
              },
            ].map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (opt.ok) {
                    onComplete();
                  } else {
                    soundEngine.playError();
                    setFeedback('Cuba semula! Glasial berkaitan ais (sejuk), Interglasial ialah tempoh panas antaranya.');
                  }
                }}
                className="w-full p-3.5 rounded-xl bg-[#0d253d] hover:bg-teal-500/20 border border-sky-300/25 text-left text-sm text-sky-50 font-medium transition-colors cursor-pointer"
              >
                {opt.text}
              </button>
            ))}
          </div>
          {feedback && <p className="text-xs text-amber-300">{feedback}</p>}
        </div>
      )}
    </div>
  );
};

/* ---------------- LEVEL 3A: LIVE TEMPERATURE MACHINE ---------------- */
const TempMachineChallenge: React.FC<{ initialTemp: number; onComplete: () => void }> = ({
  initialTemp,
  onComplete,
}) => {
  const [temp, setTemp] = useState(initialTemp);
  const [observedWarm, setObservedWarm] = useState(initialTemp >= 10);

  const meltRatio = (temp + 6) / 21;
  const seaRise = Math.round(meltRatio * 120);
  const glacierPct = Math.round((1 - meltRatio * 0.85) * 100);

  const handleSlider = (next: number) => {
    setTemp(next);
    gameBus.emit('LEVEL3_TEMP_CHANGE', { temperature: next });
    if (next >= 10 && !observedWarm) {
      soundEngine.playIceMelt();
      setObservedWarm(true);
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-sky-300">Level 3 · SP 2.1.3 · Simulasi Interaktif</p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Mesin Kawalan Suhu Bumi</h2>
      <p className="text-sm text-sky-100/85 mt-1">
        Luncurkan kawalan suhu dari Zaman Air Batu Akhir (-6°C) ke Zaman Holosen (+15°C) dan perhatikan glasier mencair serta aras laut meningkat!
      </p>

      {/* Live Visual Cross-Section Simulation */}
      <div className="mt-4 rounded-xl overflow-hidden border border-sky-300/25 bg-[#05121f] p-4">
        <svg viewBox="0 0 600 175" className="w-full h-40">
          <rect
            width="600"
            height="175"
            rx="8"
            fill={temp > 5 ? '#0e7490' : '#0c2d48'}
          />
          {/* Sun / Frost indicator */}
          <circle cx="535" cy="36" r={16 + meltRatio * 10} fill={temp > 4 ? '#fbbf24' : '#bae6fd'} opacity="0.9" />

          {/* Shrinking Glacier Block */}
          <polygon
            points={`25,135 ${65 + meltRatio * 20},${135 - Math.max(18, 105 * (1 - meltRatio * 0.84))} ${160 - meltRatio * 45},${135 - Math.max(15, 92 * (1 - meltRatio * 0.84))} ${225 - meltRatio * 75},135`}
            fill="#bae6fd"
            stroke="#f0f9ff"
            strokeWidth="2"
          />
          <text x="45" y="152" fill="#e0f2fe" fontSize="11" fontWeight="600">
            Glasier ({glacierPct}%)
          </text>

          {/* Coastal shelf & raised peak that becomes an island */}
          <path d="M210,135 L335,135 L385,102 L435,135 L600,135 L600,175 L210,175 Z" fill="#78563a" />
          <path d="M350,122 L385,98 L420,122 Z" fill="#10b981" />

          {/* Rising Ocean */}
          <rect
            x="190"
            y={152 - meltRatio * 40}
            width="410"
            height={23 + meltRatio * 40}
            fill="#0284c7"
            opacity="0.82"
          />
          {meltRatio > 0.65 && (
            <>
              <text x="385" y="90" textAnchor="middle" fill="#fef3c7" fontSize="11" fontWeight="700">
                Pulau Terbentuk
              </text>
              <text x="295" y="128" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">
                Selat & Teluk
              </text>
            </>
          )}
        </svg>

        {/* Tactile Slider */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-100 mb-2">
            <span className="flex items-center gap-1 text-sky-300">
              <Snowflake className="w-3.5 h-3.5" /> -6°C (Zaman Air Batu Akhir)
            </span>
            <span className="font-mono-num text-base text-amber-300">
              {temp > 0 ? `+${temp}°C` : `${temp}°C`}
            </span>
            <span className="flex items-center gap-1 text-amber-300">
              <Flame className="w-3.5 h-3.5" /> +15°C (Holosen)
            </span>
          </div>
          <input
            type="range"
            min={-6}
            max={15}
            step={1}
            value={temp}
            onChange={(e) => handleSlider(Number(e.target.value))}
            className="w-full accent-amber-400 h-2.5 bg-slate-700 rounded-lg cursor-pointer"
          />
        </div>

        {/* Live Quantitative Telemetry */}
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="p-2.5 rounded-lg bg-[#0b233a] border border-sky-300/15">
            <div className="text-[11px] text-sky-300 flex items-center justify-center gap-1">
              <Thermometer className="w-3.5 h-3.5" /> Suhu Bumi
            </div>
            <div className="font-mono-num font-bold text-white mt-0.5">
              {temp > 0 ? `+${temp}°C` : `${temp}°C`}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0b233a] border border-sky-300/15">
            <div className="text-[11px] text-sky-300 flex items-center justify-center gap-1">
              <Snowflake className="w-3.5 h-3.5" /> Litupan Glasier
            </div>
            <div className="font-mono-num font-bold text-white mt-0.5">{glacierPct}%</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#0b233a] border border-sky-300/15">
            <div className="text-[11px] text-teal-300 flex items-center justify-center gap-1">
              <Waves className="w-3.5 h-3.5" /> Kenaikan Laut
            </div>
            <div className="font-mono-num font-bold text-white mt-0.5">+{seaRise} m</div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-sky-200/85">
          {observedWarm
            ? 'Pemerhatian berjaya: Glasier mencair, aras laut naik dan pentas benua tenggelam!'
            : 'Naikkan suhu sekurang-kurangnya ke +10°C untuk melengkapkan simulasi.'}
        </p>
        <button
          type="button"
          disabled={!observedWarm}
          onClick={onComplete}
          className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap ${
            observedWarm
              ? 'bg-amber-400 hover:bg-amber-300 text-[#071828] cursor-pointer'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          Rekod Pemerhatian
        </button>
      </div>
    </div>
  );
};

/* ---------------- LEVEL 3B: COASTLINE COMPARE ---------------- */
const CoastlineCompareChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [view, setView] = useState<'ancient' | 'modern'>('ancient');
  const [visitedModern, setVisitedModern] = useState(false);

  return (
    <div>
      <p className="text-xs font-medium text-teal-300">Level 3 · SP 2.1.3 · Perbandingan Geografi</p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Garis Pantai Purba vs Moden</h2>
      <p className="text-sm text-sky-100/85 mt-1">
        Tukar paparan di bawah untuk membandingkan bentuk daratan sebelum dan selepas Zaman Air Batu Akhir berakhir.
      </p>

      <div className="mt-4 flex items-center gap-1 p-1 rounded-xl bg-[#05121f] border border-sky-300/20 w-fit">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setView('ancient');
          }}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            view === 'ancient' ? 'bg-sky-400 text-[#051423]' : 'text-sky-200 hover:text-white'
          }`}
        >
          Garis Pantai Purba (Ais Tebal)
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setView('modern');
            setVisitedModern(true);
          }}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            view === 'modern' ? 'bg-teal-400 text-[#051423]' : 'text-sky-200 hover:text-white'
          }`}
        >
          Garis Pantai Moden (Selepas Ais Cair)
        </button>
      </div>

      <div className="mt-4 rounded-xl bg-[#05121f] border border-sky-300/20 p-4">
        <svg viewBox="0 0 600 180" className="w-full h-40">
          <rect width="600" height="180" rx="8" fill="#0369a1" />
          {view === 'ancient' ? (
            <g>
              <path d="M20,15 L520,20 L555,95 L480,155 L20,160 Z" fill="#10b981" stroke="#d1fae5" strokeWidth="2" />
              <path d="M40,25 L210,25 L190,70 L40,70 Z" fill="#e0f2fe" />
              <text x="115" y="52" textAnchor="middle" fill="#0c4a6e" fontSize="12" fontWeight="700">
                Litupan Glasier
              </text>
              <text x="340" y="95" textAnchor="middle" fill="#042f2e" fontSize="14" fontWeight="700">
                Daratan Luas & Pentas Benua Terdedah
              </text>
            </g>
          ) : (
            <g>
              {/* Mainland with bay & lake */}
              <path d="M20,15 L290,20 L250,70 L300,115 L240,160 L20,160 Z" fill="#10b981" stroke="#d1fae5" strokeWidth="2" />
              {/* Glacial Lake */}
              <ellipse cx="145" cy="90" rx="40" ry="22" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
              <text x="145" y="94" textAnchor="middle" fill="#082f49" fontSize="11" fontWeight="700">
                Tasik
              </text>
              {/* Newly separated islands */}
              <ellipse cx="425" cy="65" rx="58" ry="30" fill="#10b981" stroke="#d1fae5" strokeWidth="2" />
              <text x="425" y="69" textAnchor="middle" fill="#042f2e" fontSize="12" fontWeight="700">
                Pulau
              </text>
              <ellipse cx="495" cy="132" rx="44" ry="22" fill="#10b981" stroke="#d1fae5" strokeWidth="2" />
              <text x="340" y="88" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="700">
                Selat
              </text>
              <text x="275" y="138" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="700">
                Teluk
              </text>
            </g>
          )}
        </svg>

        <p className="mt-3 text-sm text-sky-100 leading-relaxed">
          {view === 'ancient'
            ? 'Pada Zaman Air Batu Akhir, paras laut rendah menyebabkan pentas benua dan tanah rendah menjadi daratan kering yang luas.'
            : 'Selepas ais mencair, aras laut meningkat lalu menenggelamkan tanah rendah — membentuk pulau, selat, teluk dan tasik baharu.'}
        </p>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          disabled={!visitedModern}
          onClick={onComplete}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${
            visitedModern
              ? 'bg-teal-400 hover:bg-teal-300 text-[#051423] cursor-pointer'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          {visitedModern ? 'Sahkan Perbandingan Garis Pantai' : 'Klik "Garis Pantai Moden" dahulu'}
        </button>
      </div>
    </div>
  );
};

/* ---------------- LEVEL 3C: CAUSAL CHAIN SEQUENCER ---------------- */
const CausalChainChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const scrambled = useMemo(
    () => [
      MELTING_CHAIN_STEPS[2],
      MELTING_CHAIN_STEPS[0],
      MELTING_CHAIN_STEPS[4],
      MELTING_CHAIN_STEPS[1],
      MELTING_CHAIN_STEPS[3],
    ],
    []
  );
  const [picked, setPicked] = useState<string[]>([]);
  const [msg, setMsg] = useState('Susun 5 langkah rantaian perubahan bumi Zaman Air Batu Akhir mengikut urutan sebab-akibat.');

  const handlePick = (id: string) => {
    if (picked.includes(id)) return;
    const expected = MELTING_CHAIN_STEPS[picked.length];
    if (expected.id === id) {
      soundEngine.playSuccess();
      const next = [...picked, id];
      setPicked(next);
      setMsg(`Tepat! Langkah ${next.length}: ${expected.label}`);
      if (next.length === MELTING_CHAIN_STEPS.length) {
        setTimeout(onComplete, 550);
      }
    } else {
      soundEngine.playError();
      setMsg('Cuba semula! Fikirkan punca pertama (suhu) hingga kesan terakhir (bentuk muka bumi baharu).');
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-sky-300">Level 3 · SP 2.1.3 · Rantaian Sebab-Akibat</p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Urutan Dunia Mencair</h2>
      <p className="text-sm text-sky-100/85 mt-1">{msg}</p>

      <div className="mt-4 space-y-2">
        {MELTING_CHAIN_STEPS.map((step, i) => {
          const filledId = picked[i];
          const filled = MELTING_CHAIN_STEPS.find((s) => s.id === filledId);
          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm ${
                filled
                  ? 'bg-sky-900/60 border-sky-400/50 text-white font-semibold'
                  : 'bg-[#05121f] border-sky-300/15 text-sky-300/50'
              }`}
            >
              <span className="font-mono-num text-xs text-amber-300 w-6">0{i + 1}.</span>
              <span>{filled ? filled.label : 'Pilih langkah seterusnya di bawah...'}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {scrambled.map((s) => {
          const used = picked.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              disabled={used}
              onClick={() => handlePick(s.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                used
                  ? 'bg-slate-900/50 border-slate-700/40 text-slate-500 cursor-not-allowed'
                  : 'bg-[#0d253d] hover:bg-sky-500/25 border-sky-300/25 text-sky-50 cursor-pointer'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- LEVEL 4: SIX CHARACTERISTICS OF ZAMAN AIR BATU AKHIR ---------------- */
const SixCharacteristicsChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState('');
  const current = SIX_ICE_AGE_CHARACTERISTICS[idx];

  const handlePick = (id: string) => {
    if (id === current.id) {
      soundEngine.playSuccess();
      setFeedback(`Betul! Ciri "${current.title}" berjaya dikenal pasti.`);
      if (idx + 1 >= SIX_ICE_AGE_CHARACTERISTICS.length) {
        setTimeout(onComplete, 550);
      } else {
        setTimeout(() => {
          setIdx((v) => v + 1);
          setFeedback('');
        }, 500);
      }
    } else {
      soundEngine.playError();
      setFeedback('Belum tepat. Baca huraian ciri Zaman Air Batu Akhir di atas dengan teliti.');
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-emerald-300">
        Level 4 · SP 2.1.4 · Ciri {idx + 1}/{SIX_ICE_AGE_CHARACTERISTICS.length}
      </p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">
        Enam Ciri Zaman Air Batu Akhir
      </h2>
      <p className="text-sm text-sky-100/85 mt-1">
        Padankan setiap huraian dengan ciri Zaman Air Batu Akhir yang tepat untuk membuka Kristal Zaman.
      </p>

      <div className="mt-4 p-4 rounded-xl bg-[#0d253d] border border-sky-300/25">
        <div className="text-xs font-semibold text-amber-300">
          Huraian Ciri {idx + 1}:
        </div>
        <p className="text-base text-white font-medium mt-1 leading-relaxed">{current.clue}</p>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {SIX_ICE_AGE_CHARACTERISTICS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handlePick(item.id)}
            className="p-3.5 rounded-xl bg-[#0b233a] hover:bg-emerald-500/25 border border-sky-300/25 text-left text-sm font-bold text-sky-50 transition-colors cursor-pointer"
          >
            {item.title}
          </button>
        ))}
      </div>

      {feedback && <p className="mt-3 text-xs sm:text-sm font-medium text-amber-200">{feedback}</p>}
    </div>
  );
};

/* ---------------- LEVEL 5A: PENTAS SUNDA & PENTAS SAHUL SEA-LEVEL SIM ---------------- */
const SundaSahulSimChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [seaMeters, setSeaMeters] = useState(0);
  const reachedHigh = seaMeters >= 90;

  const updateSea = (val: number) => {
    setSeaMeters(val);
    gameBus.emit('LEVEL5_SEA_CHANGE', { seaLevelMeters: val });
  };

  return (
    <div>
      <p className="text-xs font-medium text-teal-300">
        Level 5 · SP 2.1.5 · Simulasi Asia Tenggara
      </p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">
        Pentas Sunda, Pentas Sahul & Peningkatan Aras Laut
      </h2>
      <p className="text-sm text-sky-100/85 mt-1">
        Luncurkan paras laut daripada 0 meter ke +100 meter untuk melihat pencairan ais menenggelamkan kawasan rendah Pentas Sunda dan Pentas Sahul lalu membentuk bentuk muka bumi Malaysia serta laluan laut!
      </p>

      <div className="mt-4 rounded-xl bg-[#05121f] border border-teal-400/25 p-4">
        <svg viewBox="0 0 640 215" className="w-full h-44 sm:h-48">
          <rect width="640" height="215" rx="8" fill="#0369a1" />

          {/* Exposed Pentas Sunda shelf (West) */}
          <path
            d="M45,28 L330,32 L345,165 L55,172 Z"
            fill="#15803d"
            opacity={Math.max(0.05, 1 - seaMeters / 100)}
          />
          {/* Exposed Pentas Sahul shelf (East) */}
          <path
            d="M430,80 L605,78 L610,198 L420,195 Z"
            fill="#0f766e"
            opacity={Math.max(0.05, 1 - seaMeters / 100)}
          />

          {/* High islands / mainland that remain above water */}
          {/* Tanah Melayu */}
          <path d="M85,35 L122,38 L142,108 L112,114 Z" fill="#10b981" stroke="#d1fae5" strokeWidth="1.8" />
          {/* Sumatera */}
          <path d="M62,78 L104,104 L145,152 L112,164 L52,112 Z" fill="#10b981" stroke="#d1fae5" strokeWidth="1.8" />
          {/* Jawa */}
          <path d="M162,158 L272,162 L268,180 L158,176 Z" fill="#10b981" stroke="#d1fae5" strokeWidth="1.8" />
          {/* Borneo (Sabah & Sarawak) */}
          <path d="M235,55 L325,62 L310,136 L230,130 Z" fill="#10b981" stroke="#d1fae5" strokeWidth="1.8" />

          {/* New Guinea & Australia (Pentas Sahul) */}
          <path d="M445,86 L575,92 L582,118 L442,112 Z" fill="#2dd4bf" stroke="#ccfbf1" strokeWidth="1.8" />
          <path d="M438,136 L588,134 L594,192 L434,188 Z" fill="#2dd4bf" stroke="#ccfbf1" strokeWidth="1.8" />

          {/* Labels */}
          <text x="112" y="72" textAnchor="middle" fill="#042f2e" fontSize="10" fontWeight="700">Malaysia</text>
          <text x="95" y="132" textAnchor="middle" fill="#042f2e" fontSize="10" fontWeight="700">Sumatera</text>
          <text x="215" y="173" textAnchor="middle" fill="#042f2e" fontSize="10" fontWeight="700">Jawa</text>
          <text x="278" y="100" textAnchor="middle" fill="#042f2e" fontSize="10" fontWeight="700">Borneo</text>
          <text x="510" y="104" textAnchor="middle" fill="#042f2e" fontSize="10" fontWeight="700">New Guinea</text>
          <text x="512" y="168" textAnchor="middle" fill="#042f2e" fontSize="11" fontWeight="700">Australia</text>

          {seaMeters < 55 ? (
            <>
              <text x="188" y="24" textAnchor="middle" fill="#fef3c7" fontSize="12" fontWeight="700">
                PENTAS SUNDA
              </text>
              <text x="515" y="70" textAnchor="middle" fill="#ccfbf1" fontSize="12" fontWeight="700">
                PENTAS SAHUL
              </text>
            </>
          ) : (
            <>
              <text x="185" y="80" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">
                Laut China Selatan
              </text>
              <text x="108" y="102" textAnchor="middle" fill="#fef3c7" fontSize="9.5" fontWeight="700">
                Selat Melaka
              </text>
              <path
                d="M78,108 Q135,126 190,88 T340,62"
                stroke="#fbbf24"
                strokeWidth="2.4"
                strokeDasharray="5 4"
                fill="none"
              />
              <text x="382" y="54" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">
                Laluan Laut & Perdagangan
              </text>
            </>
          )}
        </svg>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-100 mb-2">
            <span>0m · Pentas Sunda & Sahul Terdedah</span>
            <span className="font-mono-num text-base text-amber-300">+{seaMeters} meter</span>
            <span>+100m · Selat, Pulau & Laluan Laut</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={seaMeters}
            onChange={(e) => updateSea(Number(e.target.value))}
            className="w-full accent-amber-400 h-2.5 bg-slate-700 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-sky-200/85">
          {reachedHigh
            ? 'Pencairan ais menenggelamkan kawasan rendah — membentuk bentuk muka bumi Malaysia, Selat Melaka, Laut China Selatan dan laluan perdagangan!'
            : 'Naikkan aras laut sekurang-kurangnya ke +90m untuk melengkapkan simulasi.'}
        </p>
        <button
          type="button"
          disabled={!reachedHigh}
          onClick={onComplete}
          className={`px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap ${
            reachedHigh
              ? 'bg-amber-400 hover:bg-amber-300 text-[#051423] cursor-pointer'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          Rekod Penemuan
        </button>
      </div>
    </div>
  );
};

/* ---------------- LEVEL 5B: SOUTHEAST ASIA IMPACTS ---------------- */
const SeaImpactsChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  const q = SEA_IMPACT_QUESTIONS[step];

  const handleAnswer = (opt: string) => {
    if (opt === q.answer) {
      soundEngine.playSuccess();
      setFeedback(q.explanation);
      if (step + 1 >= SEA_IMPACT_QUESTIONS.length) {
        setTimeout(onComplete, 700);
      } else {
        setTimeout(() => {
          setStep((s) => s + 1);
          setFeedback('');
        }, 800);
      }
    } else {
      soundEngine.playError();
      setFeedback('Belum tepat — teliti kesan pencairan ais terhadap geografi, laluan laut, flora, fauna dan manusia di Asia Tenggara.');
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-teal-300">
        Level 5 · SP 2.1.5 · {q.topic} ({step + 1}/{SEA_IMPACT_QUESTIONS.length})
      </p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">
        Kesan Zaman Air Batu di Asia Tenggara
      </h2>
      <p className="text-sm sm:text-base text-sky-50 font-medium mt-3 leading-relaxed">
        {q.question}
      </p>

      <div className="mt-4 space-y-2.5">
        {q.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleAnswer(opt)}
            className="w-full p-3.5 rounded-xl bg-[#0d253d] hover:bg-teal-500/20 border border-sky-300/25 text-left text-sm text-sky-50 font-medium transition-colors cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
      {feedback && <p className="mt-3 text-xs sm:text-sm text-amber-200">{feedback}</p>}
    </div>
  );
};

/* ---------------- LEVEL 5B: TIME MACHINE REPAIR ---------------- */
const TimeMachineRepairChallenge: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [activated, setActivated] = useState<number[]>([]);

  const toggleCrystal = (id: number) => {
    if (activated.includes(id)) return;
    soundEngine.playInteract();
    const next = [...activated, id];
    setActivated(next);
  };

  const allReady = activated.length === 5;

  return (
    <div>
      <p className="text-xs font-medium text-amber-300">Level 5 · Klimaks · Mesin Masa Purba</p>
      <h2 className="font-display text-2xl font-bold text-white mt-1">Aktifkan Lima Teras Kristal Evolusi</h2>
      <p className="text-sm text-sky-100/85 mt-1">
        Klik setiap soket Kristal Evolusi (SP 2.1.1 – SP 2.1.5) untuk menyelaraskan tenaga Mesin Masa dan membuka portal pulang ke dunia moden!
      </p>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {LEVELS.map((lvl) => {
          const on = activated.includes(lvl.id);
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => toggleCrystal(lvl.id)}
              className={`p-3 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer ${
                on
                  ? 'bg-sky-900/60 border-amber-300/70 text-white'
                  : 'bg-[#05121f] hover:bg-[#0d253d] border-sky-300/20 text-sky-200/80'
              }`}
            >
              <CrystalGemSvg color={lvl.crystalColor} collected={on} size={34} />
              <div className="text-xs font-bold mt-2">{lvl.crystalName}</div>
              <div className="text-[11px] font-mono-num text-sky-300 mt-0.5">{lvl.standard}</div>
              {on && <Check className="w-4 h-4 text-emerald-300 mt-1" />}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActivated([])}
          className="flex items-center gap-1.5 text-xs text-sky-300 hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Set Semula
        </button>

        <button
          type="button"
          disabled={!allReady}
          onClick={onComplete}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${
            allReady
              ? 'bg-gradient-to-r from-amber-400 to-teal-400 text-[#051423] cursor-pointer'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Hidupkan Mesin Masa!
        </button>
      </div>
    </div>
  );
};
