import Phaser from 'phaser';
import { generateAllGameTextures } from '../textureGenerator';
import { buildLevel1PainterlyAssets } from '../level1ArtBuilder';
import { buildWorldPainterlyAssets } from '../worldArtBuilder';
import { gameBus } from '../eventBus';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public create(): void {
    generateAllGameTextures(this);
    buildLevel1PainterlyAssets(this);
    buildWorldPainterlyAssets(this);
    gameBus.emit('GAME_READY');
    this.scene.start('MenuScene');
  }
}
