import { LevelId } from '../data/gameContent';

export interface GameSettings {
  sfxEnabled: boolean;
  sfxVolume: number;
  ambientEnabled: boolean;
  touchControls: 'auto' | 'always' | 'off';
}

export interface PlayerCheckpoint {
  x: number;
  y: number;
}

export interface SaveData {
  hasStarted: boolean;
  currentLevel: LevelId;
  unlockedLevels: LevelId[];
  crystalsCollected: LevelId[];
  artifactsFound: string[];
  completedMissions: Record<number, number[]>;
  checkpoints: Partial<Record<LevelId, PlayerCheckpoint>>;
  gameCompleted: boolean;
  lastSavedAt: string;
  settings: GameSettings;
}

const STORAGE_KEY = 'ice_age_quest_lost_world_save_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  sfxEnabled: true,
  sfxVolume: 1,
  ambientEnabled: true,
  touchControls: 'auto',
};

function sanitizeSettings(rawSettings?: Partial<GameSettings>): GameSettings {
  return {
    sfxEnabled:
      typeof rawSettings?.sfxEnabled === 'boolean'
        ? rawSettings.sfxEnabled
        : DEFAULT_SETTINGS.sfxEnabled,
    sfxVolume:
      typeof rawSettings?.sfxVolume === 'number' &&
      Number.isFinite(rawSettings.sfxVolume)
        ? Math.max(0, Math.min(1, rawSettings.sfxVolume))
        : DEFAULT_SETTINGS.sfxVolume,
    ambientEnabled:
      typeof rawSettings?.ambientEnabled === 'boolean'
        ? rawSettings.ambientEnabled
        : DEFAULT_SETTINGS.ambientEnabled,
    touchControls:
      rawSettings?.touchControls === 'auto' ||
      rawSettings?.touchControls === 'always' ||
      rawSettings?.touchControls === 'off'
        ? rawSettings.touchControls
        : DEFAULT_SETTINGS.touchControls,
  };
}

function sanitizeCheckpoints(
  raw?: Partial<Record<LevelId, PlayerCheckpoint>>
): Partial<Record<LevelId, PlayerCheckpoint>> {
  const clean: Partial<Record<LevelId, PlayerCheckpoint>> = {};
  if (!raw || typeof raw !== 'object') return clean;
  ([1, 2, 3, 4, 5] as LevelId[]).forEach((lvl) => {
    const cp = raw[lvl];
    if (
      cp &&
      typeof cp.x === 'number' &&
      Number.isFinite(cp.x) &&
      typeof cp.y === 'number' &&
      Number.isFinite(cp.y)
    ) {
      clean[lvl] = { x: Math.round(cp.x), y: Math.round(cp.y) };
    }
  });
  return clean;
}

export function createDefaultSave(
  preservedSettings?: Partial<GameSettings>
): SaveData {
  return {
    hasStarted: false,
    currentLevel: 1,
    unlockedLevels: [1],
    crystalsCollected: [],
    artifactsFound: [],
    completedMissions: {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
    },
    checkpoints: {},
    gameCompleted: false,
    lastSavedAt: new Date().toISOString(),
    settings: sanitizeSettings(preservedSettings),
  };
}

export function hasSavedProgress(data: SaveData): boolean {
  const hasCompletedMission = Object.values(data.completedMissions || {}).some(
    (list) => Array.isArray(list) && list.length > 0
  );
  const hasCheckpoints = Object.keys(data.checkpoints || {}).length > 0;
  return (
    data.hasStarted ||
    data.currentLevel > 1 ||
    data.unlockedLevels.some((lvl) => lvl > 1) ||
    data.crystalsCollected.length > 0 ||
    data.artifactsFound.length > 0 ||
    hasCompletedMission ||
    hasCheckpoints ||
    data.gameCompleted
  );
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createDefaultSave();
    const mergedSettings = sanitizeSettings(parsed.settings);
    const validCurrentLevel: LevelId =
      parsed.currentLevel === 1 ||
      parsed.currentLevel === 2 ||
      parsed.currentLevel === 3 ||
      parsed.currentLevel === 4 ||
      parsed.currentLevel === 5
        ? parsed.currentLevel
        : 1;

    const unlocked =
      Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0
        ? (Array.from(
            new Set(
              parsed.unlockedLevels.filter(
                (n): n is LevelId => n === 1 || n === 2 || n === 3 || n === 4 || n === 5
              )
            )
          ) as LevelId[])
        : ([1] as LevelId[]);

    if (!unlocked.includes(1)) unlocked.unshift(1);

    const crystals = Array.isArray(parsed.crystalsCollected)
      ? (Array.from(
          new Set(
            parsed.crystalsCollected.filter(
              (n): n is LevelId => n === 1 || n === 2 || n === 3 || n === 4 || n === 5
            )
          )
        ) as LevelId[])
      : [];

    const artifacts = Array.isArray(parsed.artifactsFound)
      ? Array.from(
          new Set(parsed.artifactsFound.filter((id): id is string => typeof id === 'string'))
        )
      : [];

    const completedMissions: Record<number, number[]> = {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
    };
    if (parsed.completedMissions && typeof parsed.completedMissions === 'object') {
      ([1, 2, 3, 4, 5] as LevelId[]).forEach((lvl) => {
        const list = parsed.completedMissions?.[lvl];
        if (Array.isArray(list)) {
          completedMissions[lvl] = Array.from(
            new Set(list.filter((n): n is number => typeof n === 'number' && Number.isInteger(n)))
          );
        }
      });
    }

    return {
      ...defaults,
      hasStarted: Boolean(parsed.hasStarted),
      currentLevel: validCurrentLevel,
      unlockedLevels: unlocked,
      crystalsCollected: crystals,
      artifactsFound: artifacts,
      completedMissions,
      checkpoints: sanitizeCheckpoints(parsed.checkpoints),
      gameCompleted: Boolean(parsed.gameCompleted),
      lastSavedAt:
        typeof parsed.lastSavedAt === 'string' ? parsed.lastSavedAt : defaults.lastSavedAt,
      settings: mergedSettings,
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    const updated: SaveData = {
      ...data,
      lastSavedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Gracefully ignore storage quota / private mode issues
  }
}

/**
 * Resets ONLY ICE AGE QUEST gameplay progress (never calls localStorage.clear()),
 * while preserving user preferences such as sound effects, volume, ambient music and touch controls.
 */
export function resetGameplayProgress(
  preservedSettings?: Partial<GameSettings>
): SaveData {
  const settingsToKeep = preservedSettings ?? loadSaveData().settings;
  const fresh = createDefaultSave(settingsToKeep);
  persistSaveData(fresh);
  return fresh;
}

export function resetSaveData(preservedSettings?: Partial<GameSettings>): SaveData {
  return resetGameplayProgress(preservedSettings);
}
