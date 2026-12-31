import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { Level1Scene } from './scenes/Level1Scene';
import { Level2Scene } from './scenes/Level2Scene';
import { Level3Scene } from './scenes/Level3Scene';
import { Level4Scene } from './scenes/Level4Scene';
import { Level5Scene } from './scenes/Level5Scene';
import { LevelId, LEVELS } from '../data/gameContent';

export function createPhaserGame(parent: HTMLElement): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: 1280,
    height: 720,
    backgroundColor: '#06131f',
    scale: {
      mode: Phaser.Scale.ENVELOP,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      pixelArt: false,
    },
    scene: [
      BootScene,
      MenuScene,
      Level1Scene,
      Level2Scene,
      Level3Scene,
      Level4Scene,
      Level5Scene,
    ],
  };

  return new Phaser.Game(config);
}

const MANAGED_SCENES = [
  'MenuScene',
  'Level1Scene',
  'Level2Scene',
  'Level3Scene',
  'Level4Scene',
  'Level5Scene',
] as const;

function stopAllManagedScenes(game: Phaser.Game): void {
  MANAGED_SCENES.forEach((key) => {
    if (
      game.scene.isActive(key) ||
      game.scene.isPaused(key) ||
      game.scene.isSleeping(key)
    ) {
      game.scene.stop(key);
    }
  });
}

export function switchToLevelScene(game: Phaser.Game | null, levelId: LevelId): void {
  if (!game) return;
  const meta = LEVELS.find((l) => l.id === levelId);
  if (!meta) return;

  stopAllManagedScenes(game);
  game.scene.start(meta.sceneKey);
}

export function switchToMenuScene(game: Phaser.Game | null): void {
  if (!game) return;
  stopAllManagedScenes(game);
  game.scene.start('MenuScene');
}
