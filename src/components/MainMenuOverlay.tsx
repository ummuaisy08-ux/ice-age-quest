import React from 'react';
import { ArrowRight, BookOpen, Compass, HelpCircle, Play, RotateCcw, Settings } from 'lucide-react';
import { hasSavedProgress, SaveData } from '../systems/storage';
import { ARTIFACTS, LEVELS } from '../data/gameContent';
import { CrystalGemSvg } from './ArtifactIcon';
import { soundEngine } from '../systems/audio';

interface MainMenuOverlayProps {
  saveData: SaveData;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenLevelSelect: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenArtifacts: () => void;
}

export const MainMenuOverlay: React.FC<MainMenuOverlayProps> = ({
  saveData,
  onStartNew,
  onContinue,
  onOpenLevelSelect,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenArtifacts,
}) => {
  const canContinue = hasSavedProgress(saveData);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center lg:justify-start pointer-events-none px-4 sm:px-8 lg:px-12 py-4">
      {/* Measured directional contrast scrim preserving the cinematic glacier, mammoth, explorer & portal on the right */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#030b16]/90 via-[#041325]/62 to-[#041325]/15 lg:via-[#041325]/52 lg:to-transparent pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#030b16]/65 via-transparent to-[#030b16]/35 pointer-events-none"
        aria-hidden="true"
      />

      {/* Refined Single-Elevation Frosted Glacier Glass Panel */}
      <section
        aria-label="Menu Utama Ice Age Quest"
        className="relative z-10 w-full max-w-[500px] max-h-[92dvh] overflow-y-auto quest-scroll pointer-events-auto rounded-2xl bg-[#041222]/68 backdrop-blur-xl border border-sky-200/20 shadow-[0_24px_64px_rgba(2,8,20,0.72)] p-6 sm:p-8"
      >
        {/* Subtle luminous glacier-gold top hairline */}
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/65 to-transparent"
          aria-hidden="true"
        />

        {/* Curriculum Metadata (clean unboxed typography with subtle separators) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-sky-200/90 tracking-wide">
          <span>Sejarah Tingkatan 1</span>
          <span className="text-sky-400/55" aria-hidden="true">·</span>
          <span>Kurikulum Persekolahan 2027</span>
          <span className="text-sky-400/55" aria-hidden="true">·</span>
          <span className="text-teal-300 font-semibold">SP 2.1.1–2.1.5</span>
        </div>

        {/* Cinematic Title Lockup */}
        <div className="mt-4">
          <h1
            className="font-display text-3xl sm:text-[44px] font-extrabold tracking-tight leading-[1.06] bg-gradient-to-b from-white via-sky-50 to-sky-200 bg-clip-text text-transparent drop-shadow-[0_6px_22px_rgba(14,165,233,0.4)]"
            style={{ textWrap: 'balance' }}
          >
            ICE AGE QUEST
          </h1>

          <div className="mt-1.5 flex items-center gap-3">
            <span className="h-px w-7 bg-gradient-to-r from-amber-300/80 to-amber-300/10" aria-hidden="true" />
            <p className="font-display text-base sm:text-lg font-bold tracking-[0.22em] text-amber-300 drop-shadow-[0_2px_10px_rgba(245,158,11,0.35)]">
              THE LOST WORLD
            </p>
            <span className="h-px flex-1 bg-gradient-to-r from-amber-300/35 to-transparent" aria-hidden="true" />
          </div>
        </div>

        {/* Updated Adventure Description */}
        <p className="mt-4 text-sm sm:text-[15px] text-sky-100/90 leading-relaxed">
          Evolusi Dunia: Zaman Air Batu — Terokai lima misi pengembaraan prasejarah, kumpulkan Kristal Evolusi dan bongkar misteri perubahan dunia.
        </p>

        {/* Expedition Progress Row (Clean inline counters with tabular numerals) */}
        <div className="mt-5 py-3.5 border-y border-sky-200/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              {LEVELS.map((lvl) => (
                <CrystalGemSvg
                  key={lvl.id}
                  color={lvl.crystalColor}
                  collected={saveData.crystalsCollected.includes(lvl.id)}
                  size={22}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-sky-100 font-mono-num ml-1">
              {saveData.crystalsCollected.length}/5 Kristal
            </span>
          </div>

          <span className="text-xs font-semibold text-amber-200 font-mono-num">
            {saveData.artifactsFound.length}/{ARTIFACTS.length} Artifak
          </span>
        </div>

        {/* Primary & Secondary Action Stack */}
        <div className="mt-5 flex flex-col gap-2.5">
          {/* Dominant Primary CTA */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlockAudio();
              soundEngine.playClick();
              onStartNew();
            }}
            className="group w-full min-h-[48px] flex items-center justify-between px-5 py-3.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 hover:from-sky-300 hover:via-cyan-200 hover:to-teal-200 text-[#031321] font-extrabold text-sm tracking-wide shadow-[0_10px_28px_rgba(14,165,233,0.34)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>MULA PENGEMBARAAN</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
          </button>

          {/* Continue Adventure */}
          <button
            type="button"
            disabled={!canContinue}
            onClick={() => {
              soundEngine.unlockAudio();
              soundEngine.playClick();
              onContinue();
            }}
            className={`w-full min-h-[46px] flex items-center justify-between px-5 py-3 rounded-xl border text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 whitespace-nowrap ${
              canContinue
                ? 'bg-[#092037]/85 hover:bg-[#0e2d4b]/95 border-sky-300/35 hover:border-teal-300/60 text-sky-50 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
                : 'bg-[#061626]/50 border-sky-200/10 text-slate-400/80 cursor-not-allowed'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>SAMBUNG PERMAINAN</span>
            </span>
            {canContinue && (
              <span className="text-xs font-mono-num text-amber-300">
                Level {saveData.currentLevel}
              </span>
            )}
          </button>

          {/* Secondary Utility Navigation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                soundEngine.playClick();
                onOpenLevelSelect();
              }}
              className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#071a2d]/82 hover:bg-[#0d2a45]/95 border border-sky-200/18 hover:border-sky-300/45 text-sky-100 hover:text-white text-xs sm:text-[13px] font-semibold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-sky-300 shrink-0" />
              <span>PILIH LEVEL</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                soundEngine.playClick();
                onOpenArtifacts();
              }}
              className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#071a2d]/82 hover:bg-[#0d2a45]/95 border border-sky-200/18 hover:border-amber-300/45 text-sky-100 hover:text-white text-xs sm:text-[13px] font-semibold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
              <span>KOLEKSI ARTIFAK</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                soundEngine.playClick();
                onOpenHowToPlay();
              }}
              className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#071a2d]/82 hover:bg-[#0d2a45]/95 border border-sky-200/18 hover:border-teal-300/45 text-sky-100 hover:text-white text-xs sm:text-[13px] font-semibold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-teal-300 shrink-0" />
              <span>CARA BERMAIN</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                soundEngine.playClick();
                onOpenSettings();
              }}
              className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#071a2d]/82 hover:bg-[#0d2a45]/95 border border-sky-200/18 hover:border-sky-300/45 text-sky-100 hover:text-white text-xs sm:text-[13px] font-semibold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-4 h-4 text-sky-300 shrink-0" />
              <span>TETAPAN</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
