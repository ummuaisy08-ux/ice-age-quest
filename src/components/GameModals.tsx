import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Award, CheckCircle2, Lock, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { ARTIFACTS, LevelId, LEVELS } from '../data/gameContent';
import { GameSettings, SaveData } from '../systems/storage';
import { ArtifactIconSvg, CrystalGemSvg } from './ArtifactIcon';
import { soundEngine } from '../systems/audio';

const ModalShell: React.FC<{ title: string; subtitle?: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  subtitle,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 z-40 bg-[#030d17]/78 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
    <div className="relative w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#081c2e] border border-sky-300/30 rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-sky-200/15">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">{title}</h2>
          {subtitle && <p className="text-xs sm:text-sm text-sky-200/80 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-sky-100 transition-colors cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-5 sm:p-6 overflow-y-auto quest-scroll">{children}</div>
    </div>
  </div>
);

/* ---------------- PILIH LEVEL ---------------- */
export const LevelSelectModal: React.FC<{
  saveData: SaveData;
  onSelectLevel: (id: LevelId) => void;
  onClose: () => void;
}> = ({ saveData, onSelectLevel, onClose }) => (
  <ModalShell
    title="PETA & PILIH LEVEL PENGEMBARAAN"
    subtitle={`Kristal Evolusi: ${saveData.crystalsCollected.length}/5 · Artifak Keseluruhan: ${saveData.artifactsFound.length}/${ARTIFACTS.length} · Sejarah Tingkatan 1 (SP 2.1.1 – SP 2.1.5)`}
    onClose={onClose}
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {LEVELS.map((lvl) => {
        const unlocked = saveData.unlockedLevels.includes(lvl.id);
        const crystalGot = saveData.crystalsCollected.includes(lvl.id);
        const completedList = saveData.completedMissions[lvl.id] || [];
        const doneCount = completedList.length;
        const nextMissionIdx = lvl.missionTitles.findIndex((_, i) => !completedList.includes(i));
        const lvlArtifacts = ARTIFACTS.filter((a) => a.level === lvl.id);
        const lvlArtifactsFound = lvlArtifacts.filter((a) =>
          saveData.artifactsFound.includes(a.id)
        ).length;

        return (
          <div
            key={lvl.id}
            className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
              unlocked
                ? 'bg-[#0b233a] border-sky-300/25'
                : 'bg-[#061422]/80 border-slate-700/40 opacity-75'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-medium text-sky-300">
                  {lvl.standard} · {lvl.crystalName}
                </div>
                <div className="flex items-center gap-1.5">
                  {crystalGot && (
                    <span className="text-[10px] font-bold text-emerald-300 tracking-wide">
                      TERKUMPUL
                    </span>
                  )}
                  <CrystalGemSvg color={lvl.crystalColor} collected={crystalGot} size={22} />
                </div>
              </div>

              <h3 className="font-display text-lg font-bold text-white mt-1">{lvl.title}</h3>
              <p className="text-xs text-sky-100/75 mt-1 leading-relaxed">{lvl.environmentSummary}</p>

              {/* Mission checklist distinguishing completed, next active, and remaining missions */}
              <ul className="mt-3 space-y-1.5 border-t border-sky-200/10 pt-2.5">
                {lvl.missionTitles.map((mTitle, idx) => {
                  const isDone = completedList.includes(idx);
                  const isNext = unlocked && !isDone && idx === nextMissionIdx;
                  return (
                    <li
                      key={idx}
                      className={`flex items-start gap-2 text-[11px] leading-snug ${
                        isDone
                          ? 'text-emerald-200/90'
                          : isNext
                          ? 'text-amber-200 font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : isNext ? (
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(251,191,36,0.9)] shrink-0 mt-1 ml-0.5" />
                      ) : (
                        <span className="inline-block w-2 h-2 rounded-full border border-slate-500 shrink-0 mt-1 ml-0.5" />
                      )}
                      <span className="flex-1">{mTitle}</span>
                      {isDone && (
                        <span className="text-[10px] font-bold text-emerald-400 shrink-0">SELESAI</span>
                      )}
                      {isNext && (
                        <span className="text-[10px] font-bold text-amber-300 shrink-0">AKTIF</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-3 border-t border-sky-200/10 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono-num">
                <span className={doneCount >= lvl.missionTitles.length ? 'text-emerald-300 font-semibold' : 'text-teal-300'}>
                  Misi: {doneCount}/{lvl.missionTitles.length}
                </span>
                <span className="text-sky-300/40" aria-hidden="true">·</span>
                <span className={lvlArtifactsFound >= lvlArtifacts.length ? 'text-emerald-300 font-semibold' : 'text-amber-200'}>
                  Artifak: {lvlArtifactsFound}/{lvlArtifacts.length}
                </span>
              </div>

              {unlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAudio();
                    soundEngine.playClick();
                    onSelectLevel(lvl.id);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-[#051423] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {crystalGot ? 'Ulang Kaji' : 'Terokai'}
                </button>
              ) : (
                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <Lock className="w-3.5 h-3.5" />
                  Terkunci
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </ModalShell>
);

/* ---------------- KOLEKSI ARTIFAK ---------------- */
export const ArtifactCodexModal: React.FC<{
  saveData: SaveData;
  onClose: () => void;
}> = ({ saveData, onClose }) => {
  const [filterLevel, setFilterLevel] = useState<'all' | LevelId>('all');
  const filtered =
    filterLevel === 'all' ? ARTIFACTS : ARTIFACTS.filter((a) => a.level === filterLevel);

  return (
    <ModalShell
      title="KOLEKSI ARTIFAK SEJARAH"
      subtitle={`Ditemui: ${saveData.artifactsFound.length} daripada ${ARTIFACTS.length} artifak purba.`}
      onClose={onClose}
    >
      {/* Interactive Level Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#05121f] border border-sky-300/20 w-fit mb-4">
        {(['all', 1, 2, 3, 4, 5] as const).map((tab) => (
          <button
            key={String(tab)}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setFilterLevel(tab);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filterLevel === tab
                ? 'bg-sky-400 text-[#051423]'
                : 'text-sky-200 hover:text-white'
            }`}
          >
            {tab === 'all' ? 'Semua Level' : `Level ${tab}`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((art) => {
          const found = saveData.artifactsFound.includes(art.id);
          return (
            <div
              key={art.id}
              className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                found
                  ? 'bg-[#0b233a] border-sky-300/25'
                  : 'bg-[#061422]/75 border-slate-700/40'
              }`}
            >
              <ArtifactIconSvg iconKey={art.iconKey} unlocked={found} />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-amber-300 font-medium">
                  Level {art.level} · {art.era}
                </div>

                <h3 className="font-bold text-sm text-white mt-0.5">
                  {found ? art.name : 'Artifak Belum Ditemui'}
                </h3>
                <p className="text-xs text-sky-100/80 mt-1 leading-relaxed">
                  {found
                    ? art.fact
                    : `Terokai dunia Level ${art.level} dan cari relik emas yang bersinar untuk membuka catatan artifak ini.`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

/* ---------------- CARA BERMAIN ---------------- */
export const HowToPlayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalShell
    title="CARA BERMAIN"
    subtitle="Panduan ringkas mengembara merentasi Zaman Air Batu."
    onClose={onClose}
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-sky-100">
      <div className="p-4 rounded-xl bg-[#0b233a] border border-sky-300/20 space-y-2">
        <h3 className="font-display font-bold text-amber-300 text-base">1. Kawalan Komputer & Mudah Alih</h3>
        <p className="leading-relaxed text-sky-100/85">
          <strong>Komputer:</strong> Gunakan kekunci <strong>A / D</strong> atau <strong>Anak Panah Kiri / Kanan</strong> untuk berjalan, tahan <strong>Shift</strong> untuk berlari, tekan <strong>W</strong>, <strong>Anak Panah Atas</strong> atau <strong>Ruang (Space)</strong> untuk melompat, dan tekan <strong>E</strong> atau klik terus objek bercahaya untuk berinteraksi.
        </p>
        <p className="leading-relaxed text-sky-100/85">
          <strong>Telefon / Tablet:</strong> Gunakan kayu ria sentuh di sebelah kiri, butang <strong>LOMPAT</strong> dan <strong>PERIKSA</strong> di sebelah kanan, atau sentuh terus objek di dalam dunia permainan.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#0b233a] border border-sky-300/20 space-y-2">
        <h3 className="font-display font-bold text-teal-300 text-base">2. Misi & Kristal Evolusi</h3>
        <p className="leading-relaxed text-sky-100/85">
          Setiap level mewakili satu Standard Pembelajaran Sejarah Tingkatan 1 (SP 2.1.1 hingga SP 2.1.5). Ikuti penanda misi di bahagian atas skrin dan selesaikan setiap cabaran visual serta simulasi.
        </p>
        <p className="leading-relaxed text-sky-100/85">
          Apabila semua misi dalam satu level selesai, <strong>Kristal Evolusi</strong> akan muncul di hujung peta untuk membuka level seterusnya!
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#0b233a] border border-sky-300/20 space-y-2">
        <h3 className="font-display font-bold text-sky-300 text-base">3. Koleksi Artifak Sejarah</h3>
        <p className="leading-relaxed text-sky-100/85">
          Cari 3 relik emas tersembunyi di setiap level (15 kesemuanya) untuk melengkapkan <strong>Koleksi Artifak</strong>.
        </p>
        <p className="leading-relaxed text-sky-100/85">
          Setiap artifak yang ditemui menyimpan catatan ringkas fakta sejarah yang boleh dibuka semula pada bila-bila masa melalui menu Koleksi Artifak.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#0b233a] border border-sky-300/20 space-y-2">
        <h3 className="font-display font-bold text-emerald-300 text-base">4. Simpanan Automatik</h3>
        <p className="leading-relaxed text-sky-100/85">
          Semua kemajuan level, kristal dan artifak disimpan secara automatik di dalam pelayar anda (LocalStorage) tanpa memerlukan pendaftaran akaun atau internet berkelajuan tinggi.
        </p>
      </div>
    </div>
  </ModalShell>
);

/* ---------------- TETAPAN ---------------- */
export const SettingsModal: React.FC<{
  settings: GameSettings;
  onChangeSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}> = ({ settings, onChangeSettings, onResetProgress, onClose }) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const sfxPercent = Math.round((settings.sfxVolume ?? 1) * 100);

  return (
    <ModalShell
      title="TETAPAN PERMAINAN"
      subtitle="Laraskan kesan bunyi, suasana muzik, kawalan sentuh dan data simpanan."
      onClose={onClose}
    >
      <div className="space-y-4 max-w-2xl">
        {/* SFX & Ambient */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#0b233a] border border-sky-300/20">
            <span className="font-semibold text-sm text-white">Kesan Bunyi</span>
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, sfxEnabled: !settings.sfxEnabled })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                settings.sfxEnabled ? 'bg-sky-400 text-[#051423]' : 'bg-slate-700 text-slate-200'
              }`}
            >
              {settings.sfxEnabled ? 'Aktif' : 'Senyap'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#0b233a] border border-sky-300/20">
            <span className="font-semibold text-sm text-white">Suasana Muzik</span>
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, ambientEnabled: !settings.ambientEnabled })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                settings.ambientEnabled ? 'bg-sky-400 text-[#051423]' : 'bg-slate-700 text-slate-200'
              }`}
            >
              {settings.ambientEnabled ? 'Aktif' : 'Senyap'}
            </button>
          </div>
        </div>

        {/* SFX Volume */}
        <div className="p-4 rounded-xl bg-[#0b233a] border border-sky-300/20">
          <div className="flex items-center justify-between text-sm font-semibold text-white">
            <span>Kelantangan Kesan Bunyi</span>
            <span className="font-mono-num text-xs text-sky-300">{sfxPercent}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.sfxVolume ?? 1}
            disabled={!settings.sfxEnabled}
            onChange={(e) => {
              const nextVol = Number(e.target.value);
              onChangeSettings({ ...settings, sfxVolume: nextVol });
            }}
            onMouseUp={() => soundEngine.playClick()}
            onTouchEnd={() => soundEngine.playClick()}
            className="w-full mt-2 accent-sky-400 cursor-pointer disabled:opacity-45"
          />
        </div>

        {/* Virtual Touch Joystick Mode */}
        <div className="p-4 rounded-xl bg-[#0b233a] border border-sky-300/20">
          <div className="font-semibold text-sm text-white mb-2">Kayu Ria Kawalan Sentuh (Telefon / Tablet)</div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#05121f] w-fit">
            {(
              [
                ['auto', 'Automatik'],
                ['always', 'Sentiasa Papar'],
                ['off', 'Sembunyikan'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => onChangeSettings({ ...settings, touchControls: val })}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  settings.touchControls === val ? 'bg-sky-400 text-[#051423]' : 'text-sky-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Reset Progress */}
        <div className="p-4 rounded-xl bg-rose-950/35 border border-rose-400/25 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm text-rose-100">Set Semula Kemajuan Permainan</div>
            <div className="text-xs text-rose-200/75 mt-0.5">Memadam semua kristal, level terbuka dan koleksi artifak.</div>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-500/25 hover:bg-rose-500/40 text-rose-100 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Padam Data
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
                onClose();
              }}
              className="px-3.5 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Sahkan Padam
            </button>
          )}
        </div>
      </div>
    </ModalShell>
  );
};

/* ---------------- FINALE VICTORY MODAL ---------------- */
export const EndingModal: React.FC<{
  saveData: SaveData;
  onReturnMenu: () => void;
  onOpenArtifacts: () => void;
}> = ({ saveData, onReturnMenu, onOpenArtifacts }) => (
  <div className="fixed inset-0 z-50 bg-[#030d17]/88 backdrop-blur-md flex items-center justify-center p-4">
    <div className="w-full max-w-2xl bg-[#081c2e] border border-amber-300/45 rounded-2xl p-6 sm:p-8 text-center shadow-2xl">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-400/15 border border-amber-300/40 text-amber-300 mb-4">
        <Award className="w-9 h-9" />
      </div>

      <p className="text-xs font-semibold text-teal-300">
        Epilog · Kepulangan ke Dunia Moden · Sejarah Tingkatan 1 (KP2027)
      </p>
      <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-2">
        MESIN MASA BERJAYA DIPULIHKAN!
      </h2>
      <p className="text-sm sm:text-base text-sky-100/90 mt-3 leading-relaxed">
        Tahniah, Penjelajah Muda! Dengan kelima-lima Kristal Evolusi bersatu, portal masa terbuka dan kamu selamat pulang ke zaman Holosen moden sambil membawa ilmu sejarah bumi yang tidak ternilai.
      </p>

      {/* 5 Crystals Earned */}
      <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
        {LEVELS.map((l) => (
          <div key={l.id} className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl bg-[#0b233a] border border-sky-300/20">
            <CrystalGemSvg color={l.crystalColor} collected={true} size={28} />
            <span className="text-[11px] font-bold text-white">{l.crystalName}</span>
            <span className="text-[10px] font-mono-num text-teal-300">{l.standard}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-center gap-4 text-xs text-amber-200 font-mono-num">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 5/5 Standard Pembelajaran Dikuasai
        </span>
        <span aria-hidden="true">·</span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-300" /> {saveData.artifactsFound.length}/{ARTIFACTS.length} Artifak
        </span>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenArtifacts();
          }}
          className="px-5 py-3 rounded-xl bg-[#0d253d] hover:bg-[#14375a] border border-sky-300/30 text-sky-100 font-bold text-sm cursor-pointer"
        >
          Lihat Koleksi Artifak
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onReturnMenu();
          }}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-teal-400 hover:from-amber-300 hover:to-teal-300 text-[#051423] font-bold text-sm cursor-pointer"
        >
          Kembali ke Menu Utama
        </button>
      </div>
    </div>
  </div>
);

/* ---------------- CINEMATIC LEVEL COMPLETION MODAL ---------------- */
export const LevelCompleteModal: React.FC<{
  levelId: LevelId;
  saveData: SaveData;
  onNextLevel: () => void;
  onStayInLevel: () => void;
  onOpenArtifacts: () => void;
}> = ({ levelId, saveData, onNextLevel, onStayInLevel, onOpenArtifacts }) => {
  const levelMeta = LEVELS.find((l) => l.id === levelId)!;
  const nextMeta = LEVELS.find((l) => l.id === levelId + 1);
  const levelArtifacts = ARTIFACTS.filter((a) => a.level === levelId);
  const foundLevelArtifacts = levelArtifacts.filter((a) =>
    saveData.artifactsFound.includes(a.id)
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-[#030c16]/86 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-[#0b233a] via-[#081a2c] to-[#05121f] border border-sky-300/35 rounded-2xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Soft cinematic crystal radial aura */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-56 rounded-full blur-3xl opacity-25"
          style={{ backgroundColor: levelMeta.crystalColor }}
          aria-hidden="true"
        />

        <div className="relative text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#061524] border border-sky-200/30 shadow-xl mb-4">
            <CrystalGemSvg color={levelMeta.crystalColor} collected={true} size={50} />
          </div>

          <p className="text-xs font-semibold tracking-wider text-teal-300 uppercase">
            {levelMeta.standard} · {levelMeta.standardTitle}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
            LEVEL {levelId} SELESAI!
          </h2>
          <p className="text-sm sm:text-base text-sky-100/90 mt-2">
            Kamu berjaya memperoleh <strong className="text-amber-300">{levelMeta.crystalName}</strong> di{' '}
            <strong className="text-white">{levelMeta.subtitle}</strong>.
          </p>
        </div>

        {/* Mastered learning milestones */}
        <div className="relative mt-5 p-4 rounded-xl bg-[#061524]/85 border border-sky-200/15">
          <div className="text-xs font-semibold text-sky-300 mb-2.5">
            Pencapaian Pembelajaran Dikuasai
          </div>
          <ul className="space-y-1.5 text-left">
            {levelMeta.missionTitles.map((mTitle, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-sky-100/90">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{mTitle}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Expedition progress stats */}
        <div className="relative mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-mono-num text-amber-200">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-300" />
            Artifak Level {levelId}: {foundLevelArtifacts}/{levelArtifacts.length}
          </span>
          <span aria-hidden="true" className="text-sky-300/40">·</span>
          <span className="flex items-center gap-1.5 text-teal-200">
            <Award className="w-4 h-4 text-teal-300" />
            Kristal Evolusi: {saveData.crystalsCollected.length}/5
          </span>
        </div>

        {/* Primary Next Level CTA */}
        <div className="relative mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {nextMeta && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                soundEngine.playClick();
                onNextLevel();
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-teal-400 hover:from-amber-300 hover:to-teal-300 text-[#051423] font-extrabold text-sm tracking-wide shadow-lg shadow-amber-500/20 transition-transform active:scale-[0.98] cursor-pointer"
            >
              <span>TERUSKAN KE LEVEL SETERUSNYA</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onStayInLevel();
            }}
            className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-[#0d253d] hover:bg-[#14375a] border border-sky-300/25 text-sky-100 font-semibold text-sm transition-colors cursor-pointer"
          >
            Terus Terokai Level Ini
          </button>
        </div>

        {nextMeta && (
          <div className="relative mt-4 pt-3 border-t border-sky-200/10 flex items-center justify-between gap-3 text-xs text-sky-200/80">
            <span>
              Destinasi Seterusnya: <strong className="text-white">{nextMeta.title}</strong> ({nextMeta.standard})
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenArtifacts();
              }}
              className="text-amber-300 hover:text-amber-200 font-semibold underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Koleksi Artifak
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- PENGESAHAN PENGEMBARAAN BAHARU ---------------- */
export const NewGameConfirmModal: React.FC<{
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ onCancel, onConfirm }) => (
  <div
    className="fixed inset-0 z-50 bg-[#030d17]/84 backdrop-blur-md flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="new-game-confirm-title"
  >
    <div className="w-full max-w-md bg-[#081c2e] border border-amber-300/40 rounded-2xl p-6 shadow-2xl">
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h2
            id="new-game-confirm-title"
            className="font-display text-xl font-bold text-white leading-snug"
          >
            Mulakan Pengembaraan Baharu?
          </h2>
          <p className="text-sm text-sky-100/88 mt-2 leading-relaxed">
            Semua kemajuan permainan, kristal dan artifak terdahulu pada peranti ini akan dipadam. Adakah anda pasti mahu memulakan pengembaraan baharu?
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onCancel();
          }}
          className="px-4 py-2.5 rounded-xl bg-[#0d253d] hover:bg-[#14375a] border border-sky-300/25 text-sky-100 font-bold text-xs tracking-wide transition-colors cursor-pointer whitespace-nowrap"
        >
          BATAL
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.unlockAudio();
            soundEngine.playClick();
            onConfirm();
          }}
          className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs tracking-wide shadow-lg shadow-rose-950/50 transition-colors cursor-pointer whitespace-nowrap"
        >
          YA, MULAKAN SEMULA
        </button>
      </div>
    </div>
  </div>
);


