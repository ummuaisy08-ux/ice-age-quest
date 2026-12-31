import { useCallback, useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { createPhaserGame, switchToLevelScene, switchToMenuScene } from './game/createGame';
import { ChallengeType, gameBus, InteractPromptPayload, LevelHudState } from './game/eventBus';
import { DialogueLine, LevelId, LEVELS } from './data/gameContent';
import {
  GameSettings,
  hasSavedProgress,
  loadSaveData,
  persistSaveData,
  resetGameplayProgress,
  SaveData,
} from './systems/storage';
import { soundEngine } from './systems/audio';
import { MainMenuOverlay } from './components/MainMenuOverlay';
import { GameHUD } from './components/GameHUD';
import { DialogueBox } from './components/DialogueBox';
import { ChallengeModal } from './components/ChallengeModal';
import {
  ArtifactCodexModal,
  EndingModal,
  HowToPlayModal,
  LevelCompleteModal,
  LevelSelectModal,
  NewGameConfirmModal,
  SettingsModal,
} from './components/GameModals';

type ActiveModal =
  | 'none'
  | 'levels'
  | 'artifacts'
  | 'howto'
  | 'settings'
  | 'confirm_new_game'
  | 'level_complete'
  | 'ending';

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const phaserRef = useRef<Phaser.Game | null>(null);

  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const saveDataRef = useRef<SaveData>(saveData);
  const [screenMode, setScreenMode] = useState<'menu' | 'playing'>('menu');
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [completedLevelId, setCompletedLevelId] = useState<LevelId | null>(null);
  const [dialogue, setDialogue] = useState<{ lines: DialogueLine[]; onCompleteId?: string } | null>(null);
  const [activeChallenge, setActiveChallenge] = useState<{ type: ChallengeType; initialTemp?: number } | null>(null);
  const [interactPrompt, setInteractPrompt] = useState<InteractPromptPayload>({ visible: false, label: '' });
  const [hudState, setHudState] = useState<LevelHudState>({
    levelId: 1,
    zoneName: LEVELS[0].subtitle,
    objectiveText: LEVELS[0].missionTitles[0],
    completedMissions: [],
    totalMissions: LEVELS[0].missionTitles.length,
    crystalReady: false,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync audio engine settings whenever saveData.settings changes
  useEffect(() => {
    soundEngine.updateSettings(saveData.settings);
  }, [saveData.settings]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    const next = updater(saveDataRef.current);
    if (next === saveDataRef.current) return;
    saveDataRef.current = next;
    persistSaveData(next);
    setSaveData(next);
  }, []);

  const launchLevel = useCallback(
    (levelId: LevelId) => {
      soundEngine.unlockAudio();
      setActiveModal('none');
      setActiveChallenge(null);
      setDialogue(null);
      setInteractPrompt({ visible: false, label: '' });

      const meta = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
      const existingMissions = saveDataRef.current.completedMissions[levelId] || [];
      setHudState({
        levelId,
        zoneName: meta.subtitle,
        objectiveText: meta.missionTitles[0],
        completedMissions: [...existingMissions],
        totalMissions: meta.missionTitles.length,
        crystalReady: false,
      });

      setScreenMode('playing');

      updateSave((prev) => ({
        ...prev,
        hasStarted: true,
        currentLevel: levelId,
        unlockedLevels: prev.unlockedLevels.includes(levelId)
          ? prev.unlockedLevels
          : [...prev.unlockedLevels, levelId],
      }));

      switchToLevelScene(phaserRef.current, levelId);
    },
    [updateSave]
  );

  // Boot Phaser 3 once
  useEffect(() => {
    if (!containerRef.current || phaserRef.current) return;
    phaserRef.current = createPhaserGame(containerRef.current);

    return () => {
      soundEngine.stopAmbient();
      phaserRef.current?.destroy(true);
      phaserRef.current = null;
    };
  }, []);

  // Subscribe to Phaser EventBus
  useEffect(() => {
    const unsubs = [
      gameBus.on('HUD_UPDATE', (state) => {
        setHudState(state);
      }),
      gameBus.on('INTERACT_PROMPT', (prompt) => {
        setInteractPrompt(prompt);
      }),
      gameBus.on('DIALOGUE_SHOW', (payload) => {
        setDialogue(payload);
      }),
      gameBus.on('OPEN_CHALLENGE', (payload) => {
        setActiveChallenge(payload);
      }),
      gameBus.on('ARTIFACT_COLLECTED', ({ artifactId }) => {
        if (saveDataRef.current.artifactsFound.includes(artifactId)) return;
        updateSave((prev) => {
          if (prev.artifactsFound.includes(artifactId)) return prev;
          return { ...prev, artifactsFound: [...prev.artifactsFound, artifactId] };
        });
        showToast('Artifak sejarah baharu disimpan ke dalam Koleksi Artifak!');
      }),
      gameBus.on('MISSION_COMPLETED', ({ levelId, missionIndex }) => {
        updateSave((prev) => {
          const list = prev.completedMissions[levelId] || [];
          if (list.includes(missionIndex)) return prev;
          return {
            ...prev,
            completedMissions: {
              ...prev.completedMissions,
              [levelId]: [...list, missionIndex],
            },
          };
        });
      }),
      gameBus.on('CRYSTAL_COLLECTED', ({ levelId }) => {
        if (saveDataRef.current.crystalsCollected.includes(levelId)) return;
        const meta = LEVELS.find((l) => l.id === levelId)!;
        const nextLevel = (levelId < 5 ? levelId + 1 : 5) as LevelId;
        updateSave((prev) => {
          if (prev.crystalsCollected.includes(levelId)) return prev;
          return {
            ...prev,
            crystalsCollected: [...prev.crystalsCollected, levelId],
            unlockedLevels: prev.unlockedLevels.includes(nextLevel)
              ? prev.unlockedLevels
              : [...prev.unlockedLevels, nextLevel],
            gameCompleted: prev.gameCompleted || levelId === 5,
          };
        });
        showToast(`${meta.crystalName} berjaya diperoleh!`);
      }),
      gameBus.on('CHECKPOINT_UPDATED', ({ levelId, x, y }) => {
        updateSave((prev) => {
          const existing = prev.checkpoints?.[levelId];
          if (existing && existing.x === x && existing.y === y) return prev;
          return {
            ...prev,
            checkpoints: {
              ...prev.checkpoints,
              [levelId]: { x, y },
            },
          };
        });
      }),
      gameBus.on('GAME_FINALE_TRIGGERED', () => {
        setActiveModal('ending');
      }),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [showToast, updateSave]);

  // Pause Phaser movement whenever a React modal is open
  useEffect(() => {
    gameBus.emit('PAUSE_STATE', { paused: activeModal !== 'none' });
  }, [activeModal]);

  const handleStartAdventure = () => {
    if (hasSavedProgress(saveDataRef.current)) {
      setActiveModal('confirm_new_game');
      return;
    }
    launchLevel(1);
  };

  const handleConfirmNewGame = () => {
    const fresh = resetGameplayProgress(saveDataRef.current.settings);
    saveDataRef.current = fresh;
    setSaveData(fresh);
    setCompletedLevelId(null);
    setActiveChallenge(null);
    setDialogue(null);
    setActiveModal('none');
    setInteractPrompt({ visible: false, label: '' });
    launchLevel(1);
  };

  const handleContinueAdventure = () => {
    const saved = loadSaveData();
    if (!hasSavedProgress(saved)) return;
    saveDataRef.current = saved;
    setSaveData(saved);
    launchLevel(saved.currentLevel);
  };

  const handleReturnToMenu = () => {
    setDialogue(null);
    setActiveChallenge(null);
    setActiveModal('none');
    setInteractPrompt({ visible: false, label: '' });
    setScreenMode('menu');
    switchToMenuScene(phaserRef.current);
  };

  const handleDialogueFinish = () => {
    const finishedId = dialogue?.onCompleteId;
    setDialogue(null);
    gameBus.emit('DIALOGUE_FINISHED', { onCompleteId: finishedId });

    if (finishedId === 'game_finale') {
      setActiveModal('ending');
    } else if (finishedId && finishedId.startsWith('level_complete_')) {
      const parsed = Number(finishedId.replace('level_complete_', '')) as LevelId;
      if (parsed >= 1 && parsed <= 4) {
        setCompletedLevelId(parsed);
        setActiveModal('level_complete');
      }
    }
  };

  const handleUpdateSettings = (next: GameSettings) => {
    updateSave((prev) => ({ ...prev, settings: next }));
  };

  const handleResetProgress = () => {
    const fresh = resetGameplayProgress(saveDataRef.current.settings);
    saveDataRef.current = fresh;
    setSaveData(fresh);
    setCompletedLevelId(null);
    handleReturnToMenu();
    showToast('Data permainan telah diset semula.');
  };

  const dialogueOrModalOpen =
    Boolean(dialogue) || Boolean(activeChallenge) || activeModal !== 'none';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#06131f]">
      {/* Full-Bleed Phaser 3 Canvas Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Main Menu Overlay (hidden cleanly while INTRO_STORY dialogue is playing) */}
      {screenMode === 'menu' && !dialogue && (
        <MainMenuOverlay
          saveData={saveData}
          onStartNew={handleStartAdventure}
          onContinue={handleContinueAdventure}
          onOpenLevelSelect={() => setActiveModal('levels')}
          onOpenSettings={() => setActiveModal('settings')}
          onOpenHowToPlay={() => setActiveModal('howto')}
          onOpenArtifacts={() => setActiveModal('artifacts')}
        />
      )}

      {/* Active Gameplay HUD & Virtual Touch Joystick */}
      {screenMode === 'playing' && (
        <GameHUD
          hudState={hudState}
          saveData={saveData}
          interactPrompt={interactPrompt}
          onOpenMenu={handleReturnToMenu}
          onOpenLevelSelect={() => setActiveModal('levels')}
          onOpenArtifacts={() => setActiveModal('artifacts')}
          onToggleSfx={() =>
            handleUpdateSettings({ ...saveData.settings, sfxEnabled: !saveData.settings.sfxEnabled })
          }
          dialogueOrModalOpen={dialogueOrModalOpen}
        />
      )}

      {/* RPG Dialogue Box */}
      {dialogue && (
        <DialogueBox
          lines={dialogue.lines}
          onFinish={handleDialogueFinish}
        />
      )}

      {/* Interactive Environmental Puzzle / Simulation Modal */}
      {activeChallenge && (
        <ChallengeModal
          type={activeChallenge.type}
          initialTemp={activeChallenge.initialTemp}
          onClose={() => {
            const t = activeChallenge.type;
            setActiveChallenge(null);
            gameBus.emit('CHALLENGE_CLOSED', { type: t });
          }}
          onSolved={(t) => {
            setActiveChallenge(null);
            gameBus.emit('CHALLENGE_SOLVED', { type: t });
          }}
        />
      )}

      {/* Secondary Game Modals */}
      {activeModal === 'levels' && (
        <LevelSelectModal
          saveData={saveData}
          onSelectLevel={launchLevel}
          onClose={() => setActiveModal('none')}
        />
      )}
      {activeModal === 'artifacts' && (
        <ArtifactCodexModal saveData={saveData} onClose={() => setActiveModal('none')} />
      )}
      {activeModal === 'howto' && <HowToPlayModal onClose={() => setActiveModal('none')} />}
      {activeModal === 'settings' && (
        <SettingsModal
          settings={saveData.settings}
          onChangeSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setActiveModal('none')}
        />
      )}
      {activeModal === 'confirm_new_game' && (
        <NewGameConfirmModal
          onCancel={() => setActiveModal('none')}
          onConfirm={handleConfirmNewGame}
        />
      )}
      {activeModal === 'level_complete' && completedLevelId && (
        <LevelCompleteModal
          levelId={completedLevelId}
          saveData={saveData}
          onNextLevel={() => {
            const nextId = (completedLevelId < 5 ? completedLevelId + 1 : 5) as LevelId;
            setCompletedLevelId(null);
            launchLevel(nextId);
          }}
          onStayInLevel={() => setActiveModal('none')}
          onOpenArtifacts={() => setActiveModal('artifacts')}
        />
      )}
      {activeModal === 'ending' && (
        <EndingModal
          saveData={saveData}
          onReturnMenu={handleReturnToMenu}
          onOpenArtifacts={() => setActiveModal('artifacts')}
        />
      )}

      {/* Subtle Discovery Toast */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="px-4 py-2.5 rounded-xl bg-amber-400 text-[#051423] font-bold text-xs sm:text-sm shadow-xl whitespace-nowrap">
            {toastMessage}
          </div>
        </div>
      )}
    </main>
  );
}
