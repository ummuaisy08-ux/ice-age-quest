import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, BookOpen, CheckCircle2, Compass, Hand, Home, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ARTIFACTS, LEVELS } from '../data/gameContent';
import { gameBus, InteractPromptPayload, LevelHudState } from '../game/eventBus';
import { SaveData } from '../systems/storage';
import { CrystalGemSvg } from './ArtifactIcon';
import { soundEngine } from '../systems/audio';

interface GameHUDProps {
  hudState: LevelHudState;
  saveData: SaveData;
  interactPrompt: InteractPromptPayload;
  onOpenMenu: () => void;
  onOpenLevelSelect: () => void;
  onOpenArtifacts: () => void;
  onToggleSfx: () => void;
  dialogueOrModalOpen: boolean;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hudState,
  saveData,
  interactPrompt,
  onOpenMenu,
  onOpenLevelSelect,
  onOpenArtifacts,
  onToggleSfx,
  dialogueOrModalOpen,
}) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [crystalPulse, setCrystalPulse] = useState(false);
  const [artifactPulse, setArtifactPulse] = useState(false);
  const prevCrystalCount = useRef(saveData.crystalsCollected.length);
  const prevArtifactCount = useRef(saveData.artifactsFound.length);
  const padRef = useRef<HTMLDivElement | null>(null);
  const activeTouchId = useRef<number | null>(null);

  useEffect(() => {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
    setIsTouchDevice(coarse);
  }, []);

  useEffect(() => {
    if (saveData.crystalsCollected.length > prevCrystalCount.current) {
      setCrystalPulse(true);
      const t = window.setTimeout(() => setCrystalPulse(false), 950);
      prevCrystalCount.current = saveData.crystalsCollected.length;
      return () => window.clearTimeout(t);
    }
    prevCrystalCount.current = saveData.crystalsCollected.length;
  }, [saveData.crystalsCollected.length]);

  useEffect(() => {
    if (saveData.artifactsFound.length > prevArtifactCount.current) {
      setArtifactPulse(true);
      const t = window.setTimeout(() => setArtifactPulse(false), 850);
      prevArtifactCount.current = saveData.artifactsFound.length;
      return () => window.clearTimeout(t);
    }
    prevArtifactCount.current = saveData.artifactsFound.length;
  }, [saveData.artifactsFound.length]);

  const showTouchControls =
    !dialogueOrModalOpen &&
    (saveData.settings.touchControls === 'always' ||
      (saveData.settings.touchControls === 'auto' && isTouchDevice));

  const levelMeta = LEVELS.find((l) => l.id === hudState.levelId)!;
  const isPlatformerLevel = true;
  const levelArtifacts = ARTIFACTS.filter((a) => a.level === hudState.levelId);
  const levelArtifactsFound = levelArtifacts.filter((a) =>
    saveData.artifactsFound.includes(a.id)
  ).length;
  const allMissionsDone = hudState.completedMissions.length >= hudState.totalMissions;
  const levelCrystalCollected = saveData.crystalsCollected.includes(hudState.levelId);

  const updateJoystickFromPoint = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const rawX = clientX - cx;
    const rawY = clientY - cy;
    const dist = Math.hypot(rawX, rawY);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(rawY, rawX);
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;
    setKnobOffset({ x: ox, y: oy });
    gameBus.emit('SET_VIRTUAL_INPUT', {
      dx: dist > 6 ? ox / maxR : 0,
      dy: dist > 6 ? oy / maxR : 0,
      interactPressed: false,
    });
  };

  const resetJoystick = () => {
    activeTouchId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    gameBus.emit('SET_VIRTUAL_INPUT', { dx: 0, dy: 0, interactPressed: false });
  };

  return (
    <>
      {/* Top Atmospheric Indie HUD */}
      <header className="fixed top-0 left-0 right-0 z-20 px-4 sm:px-6 pt-3.5 pointer-events-none">
        <div className="max-w-7xl mx-auto flex flex-wrap items-start justify-between gap-3">
          {/* Left: Frameless translucent expedition compass */}
          <div className="pointer-events-none max-w-lg drop-shadow-[0_2px_10px_rgba(2,8,18,0.92)]">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs text-sky-200/90 font-medium tracking-wide">
              <span className="font-display font-bold text-white text-sm sm:text-base tracking-normal">
                {levelMeta.title}
              </span>
              <span className="text-sky-300/60" aria-hidden="true">·</span>
              <span className="text-sky-300/90">{hudState.zoneName}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold mt-0.5 leading-snug">
              {allMissionsDone && levelCrystalCollected ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : allMissionsDone ? (
                <Sparkles className="w-4 h-4 text-sky-300 shrink-0" />
              ) : (
                <span className="inline-block w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)] shrink-0" />
              )}
              <span className={allMissionsDone && levelCrystalCollected ? 'text-emerald-300' : 'text-amber-200'}>
                {!allMissionsDone ? `Misi Seterusnya: ${hudState.objectiveText}` : hudState.objectiveText}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1.5">
              {/* Mission progress pips */}
              <div className="flex items-center gap-1" aria-label={`Progres ${hudState.completedMissions.length} daripada ${hudState.totalMissions}`}>
                {Array.from({ length: hudState.totalMissions }).map((_, idx) => {
                  const done = hudState.completedMissions.includes(idx);
                  return (
                    <span
                      key={idx}
                      className={`block h-1.5 rounded-sm transition-all duration-300 ${
                        done ? 'w-5 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]' : 'w-3 bg-sky-200/25'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-[11px] font-mono-num text-sky-100/85">
                Misi: {hudState.completedMissions.length}/{hudState.totalMissions}
              </span>
              <span className="text-sky-300/45" aria-hidden="true">·</span>
              <span
                className={`text-[11px] font-mono-num font-semibold transition-colors ${
                  levelArtifactsFound >= levelArtifacts.length ? 'text-emerald-300' : 'text-amber-200'
                }`}
              >
                Artifak: {levelArtifactsFound}/{levelArtifacts.length}
              </span>
              {hudState.extraMetric && (
                <span className="text-[11px] font-mono-num text-teal-200/95">
                  · {hudState.extraMetric}
                </span>
              )}
            </div>
          </div>

          {/* Right: Sleek translucent utility bar */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-[#04101d]/65 backdrop-blur-md border border-sky-200/15 rounded-xl px-2.5 py-1.5 shadow-lg shadow-black/30">
            <div
              className={`hidden sm:flex items-center gap-1 pr-2 border-r border-sky-200/15 transition-transform duration-300 ${
                crystalPulse ? 'scale-110' : 'scale-100'
              }`}
              title={`Kristal Evolusi: ${saveData.crystalsCollected.length}/5`}
            >
              {LEVELS.map((l) => (
                <CrystalGemSvg
                  key={l.id}
                  color={l.crystalColor}
                  collected={saveData.crystalsCollected.includes(l.id)}
                  size={19}
                />
              ))}
              <span className="ml-1 text-[11px] font-mono-num font-bold text-sky-100">
                {saveData.crystalsCollected.length}/5
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenArtifacts();
              }}
              className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-sky-300/15 text-xs font-semibold text-amber-200 transition-all cursor-pointer whitespace-nowrap ${
                artifactPulse ? 'bg-amber-400/25 scale-110 text-amber-100' : ''
              }`}
              title={`Koleksi Artifak Keseluruhan: ${saveData.artifactsFound.length}/${ARTIFACTS.length}`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="font-mono-num">
                {saveData.artifactsFound.length}/{ARTIFACTS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenLevelSelect();
              }}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-sky-300/15 text-xs font-semibold text-sky-100 transition-colors cursor-pointer whitespace-nowrap"
              title="Peta Level"
            >
              <Compass className="w-4 h-4 text-teal-300" />
              <span className="hidden md:inline">Peta</span>
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              className="p-1.5 rounded-lg hover:bg-sky-300/15 text-sky-100 transition-colors cursor-pointer"
              title={saveData.settings.sfxEnabled ? 'Matikan Kesan Bunyi' : 'Hidupkan Kesan Bunyi'}
              aria-label="Kesan Bunyi"
            >
              {saveData.settings.sfxEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenMenu();
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-400/15 hover:bg-sky-400/25 text-xs font-semibold text-sky-100 transition-colors cursor-pointer whitespace-nowrap"
              title="Menu Utama"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Proximity Action Prompt (Clickable on desktop & mobile!) */}
      {!dialogueOrModalOpen && interactPrompt.visible && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            type="button"
            onClick={() => gameBus.emit('TRIGGER_INTERACT')}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#071828] font-bold text-sm shadow-xl shadow-black/50 border border-amber-100/70 transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Hand className="w-4 h-4 shrink-0" />
            <span>{interactPrompt.label}</span>
            <span className="hidden sm:inline text-xs font-mono-num opacity-75">· [E]</span>
          </button>
        </div>
      )}

      {/* Desktop Controls Quiet Footer Hint */}
      {!dialogueOrModalOpen && !showTouchControls && !interactPrompt.visible && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="bg-[#04101d]/55 backdrop-blur-sm border border-sky-200/12 rounded-lg px-4 py-1.5 text-xs text-sky-100/80 whitespace-nowrap shadow-md">
            {isPlatformerLevel
              ? 'Gerak: A / D atau Anak Panah · Lari: Shift · Lompat: W / Ruang · Interaksi: E atau Klik Objek'
              : 'Gerak: Kekunci W A S D / Anak Panah · Interaksi: Kekunci E / Ruang atau Klik Objek'}
          </div>
        </div>
      )}

      {/* Mobile / Touch Virtual Joystick + Jump (Level 1) + Interact Action Buttons */}
      {showTouchControls && (
        <>
          <div
            ref={padRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              activeTouchId.current = e.pointerId;
              updateJoystickFromPoint(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (activeTouchId.current === e.pointerId) {
                updateJoystickFromPoint(e.clientX, e.clientY);
              }
            }}
            onPointerUp={resetJoystick}
            onPointerCancel={resetJoystick}
            className="fixed bottom-6 left-6 z-20 w-28 h-28 rounded-full bg-[#04101d]/65 border-2 border-sky-300/30 backdrop-blur-sm flex items-center justify-center touch-none select-none"
            aria-label="Kayu Ria Kawalan Sentuh"
          >
            <div
              className="w-12 h-12 rounded-full bg-sky-400/85 border-2 border-white shadow-lg pointer-events-none"
              style={{
                transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
              }}
            />
          </div>

          <div className="fixed bottom-7 right-6 z-20 flex items-end gap-3">
            {isPlatformerLevel && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  gameBus.emit('TRIGGER_JUMP');
                }}
                className="w-16 h-16 rounded-full font-bold text-[11px] shadow-xl border-2 bg-[#0b233a]/85 border-sky-300/45 text-sky-100 flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 touch-none select-none"
                aria-label="Lompat"
              >
                <ArrowUp className="w-5 h-5" />
                <span>LOMPAT</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => gameBus.emit('TRIGGER_INTERACT')}
              className={`w-20 h-20 rounded-full font-bold text-xs shadow-xl border-2 flex flex-col items-center justify-center gap-1 transition-transform active:scale-95 ${
                interactPrompt.visible
                  ? 'bg-amber-400 border-amber-100 text-[#071828]'
                  : 'bg-[#0b233a]/85 border-sky-300/35 text-sky-100'
              }`}
            >
              <Hand className="w-5 h-5" />
              <span>PERIKSA</span>
            </button>
          </div>
        </>
      )}
    </>
  );
};

