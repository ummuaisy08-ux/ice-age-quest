import { DialogueLine, LevelId } from '../data/gameContent';

export type ChallengeType =
  | 'l1_pangea_split'
  | 'l1_seven_continents'
  | 'l1_four_aspects'
  | 'l2_mpph_timeline'
  | 'l3_temp_machine'
  | 'l3_coastline_compare'
  | 'l3_causal_chain'
  | 'l4_six_characteristics'
  | 'l4_migration_match'
  | 'l5_sunda_sahul_sim'
  | 'l5_sea_impacts'
  | 'l5_time_machine';

export interface VirtualInputState {
  dx: number;
  dy: number;
  interactPressed: boolean;
}

export interface InteractPromptPayload {
  visible: boolean;
  label: string;
}

export interface LevelHudState {
  levelId: LevelId;
  zoneName: string;
  objectiveText: string;
  completedMissions: number[];
  totalMissions: number;
  crystalReady: boolean;
  extraMetric?: string;
}

export interface EventMap {
  GAME_READY: void;
  START_LEVEL: { levelId: LevelId };
  RETURN_TO_MENU: void;
  HUD_UPDATE: LevelHudState;
  DIALOGUE_SHOW: { lines: DialogueLine[]; onCompleteId?: string };
  DIALOGUE_FINISHED: { onCompleteId?: string };
  INTERACT_PROMPT: InteractPromptPayload;
  OPEN_CHALLENGE: { type: ChallengeType; initialTemp?: number };
  CHALLENGE_SOLVED: { type: ChallengeType; payload?: Record<string, unknown> };
  CHALLENGE_CLOSED: { type: ChallengeType };
  ARTIFACT_COLLECTED: { artifactId: string };
  MISSION_COMPLETED: { levelId: LevelId; missionIndex: number };
  CRYSTAL_COLLECTED: { levelId: LevelId };
  CHECKPOINT_UPDATED: { levelId: LevelId; x: number; y: number };
  SET_VIRTUAL_INPUT: VirtualInputState;
  TRIGGER_INTERACT: void;
  TRIGGER_JUMP: void;
  LEVEL3_TEMP_CHANGE: { temperature: number };
  LEVEL5_SEA_CHANGE: { seaLevelMeters: number };
  GAME_FINALE_TRIGGERED: void;
  PAUSE_STATE: { paused: boolean };
}

type Listener<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<keyof EventMap, Set<Listener<unknown>>>();

  public on<K extends keyof EventMap>(event: K, fn: Listener<EventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const set = this.listeners.get(event)!;
    set.add(fn as Listener<unknown>);
    return () => {
      set.delete(fn as Listener<unknown>);
    };
  }

  public emit<K extends keyof EventMap>(
    event: K,
    ...args: EventMap[K] extends void ? [] : [EventMap[K]]
  ): void {
    const set = this.listeners.get(event);
    if (!set) return;
    const payload = args[0] as EventMap[K];
    set.forEach((fn) => fn(payload));
  }
}

export const gameBus = new TypedEventBus();
