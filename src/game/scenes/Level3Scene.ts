import Phaser from 'phaser';
import { BasePlatformerScene, PlatformSegment } from './BasePlatformerScene';
import { LevelId } from '../../data/gameContent';
import { gameBus } from '../eventBus';
import { soundEngine } from '../../systems/audio';

export class Level3Scene extends BasePlatformerScene {
  protected levelId: LevelId = 3;
  private temperature = -6; // -6°C (Zaman Air Batu Akhir) to +15°C (Holosen)

  private farMountains!: Phaser.GameObjects.TileSprite;
  private midCliffs!: Phaser.GameObjects.TileSprite;
  private fogBandA!: Phaser.GameObjects.TileSprite;
  private fogBandB!: Phaser.GameObjects.TileSprite;
  private skyWarmOverlay!: Phaser.GameObjects.Rectangle;
  private glacierGraphics!: Phaser.GameObjects.Graphics;
  private oceanOverlay!: Phaser.GameObjects.Graphics;
  private snowEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private landformLabels: Phaser.GameObjects.Text[] = [];
  private tempUnsub: (() => void) | null = null;

  constructor() {
    super('Level3Scene');
  }

  public create(): void {
    this.worldWidth = 3150;
    this.worldHeight = 760;
    this.temperature = -6;
    this.currentZoneName = 'Lembah Glasier Zaman Air Batu Akhir';
    this.extraMetric = 'Suhu Bumi: -6°C · Aras Laut: +0m';

    this.buildGlacialParallaxBackdrop();
    this.buildGlacialTerrain();
    this.initPlatformerBase(140, 480);
    this.buildResearchStationsAndRelics();
    this.refreshMissionMarkers();

    if (this.completedMissions.has(1)) {
      this.temperature = 14;
    }

    this.tempUnsub = gameBus.on('LEVEL3_TEMP_CHANGE', ({ temperature }) => {
      this.applyTemperatureSimulation(temperature);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.tempUnsub?.();
      this.tempUnsub = null;
    });

    this.applyTemperatureSimulation(this.temperature);
    this.emitHudState();

    if (this.completedMissions.size === 0) {
      this.time.delayedCall(420, () => {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Selamat datang ke Level 3: Dunia Mencair! Lompat merentasi rabung glasier, kendalikan Mesin Kawalan Suhu Bumi dan saksikan sendiri glasier mencair serta aras laut meningkat!',
            factHighlight: 'SP 2.1.3: Suhu meningkat → Glasier mencair → Aras laut meningkat → Tanah rendah tenggelam → Pulau, selat, teluk dan tasik terbentuk.',
          },
        ]);
      });
    }
  }

  private buildGlacialParallaxBackdrop(): void {
    // Layer 0: Painterly glacial sky
    this.add.image(640, 360, 'l3_glacial_sky').setScrollFactor(0).setDepth(0);

    // Warm Holosen atmosphere tint that intensifies as Earth warms
    this.skyWarmOverlay = this.add
      .rectangle(640, 360, 1280, 720, 0xf59e0b, 0)
      .setScrollFactor(0)
      .setDepth(2)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Multi-layer parallax alpine ranges & melting ice cliffs
    this.farMountains = this.add
      .tileSprite(640, 435, 1340, 400, 'l3_mountains_far')
      .setScrollFactor(0)
      .setDepth(4);
    this.midCliffs = this.add
      .tileSprite(640, 495, 1340, 360, 'l3_ice_cliffs_mid')
      .setScrollFactor(0)
      .setDepth(7);

    // Dynamic sculpted glaciers that physically melt & shrink as temperature rises!
    this.glacierGraphics = this.add.graphics().setDepth(9);

    this.addAtmosphericGodRays([480, 1380, 2320], 0xe0f2fe, 0.24);

    // Coastal lowland shelf & hillocks that turn into islands and glacial lake when water rises
    const basin = this.add.graphics().setDepth(12);
    basin.fillStyle(0x57412b, 0.92);
    basin.fillRect(0, 610, this.worldWidth, 160);
    basin.fillStyle(0x047857, 0.95);
    basin.fillEllipse(840, 634, 190, 50);
    basin.fillEllipse(1780, 630, 210, 54);
    basin.fillEllipse(2510, 628, 190, 50);
    basin.fillStyle(0x334155, 0.95);
    basin.fillEllipse(1310, 650, 165, 36);

    // Dynamic rising sea level waves
    this.oceanOverlay = this.add.graphics().setDepth(14);

    // Subtle landform discovery markers revealed once water rises
    this.landformLabels = [
      this.createSubtleTag(840, 610, 'Pulau Terbentuk'),
      this.createSubtleTag(1310, 642, 'Tasik Glasier'),
      this.createSubtleTag(1780, 608, 'Selat & Teluk'),
      this.createSubtleTag(2510, 608, 'Garis Pantai Baharu'),
    ];

    // Drifting glacial mist ribbons
    this.fogBandA = this.add
      .tileSprite(640, 575, 1340, 160, 'l1_fog_wisp')
      .setScrollFactor(0)
      .setDepth(15)
      .setAlpha(0.42);
    this.fogBandB = this.add
      .tileSprite(640, 680, 1340, 160, 'l1_fog_wisp')
      .setScrollFactor(0)
      .setDepth(42)
      .setAlpha(0.32);

    // Active snowfall (ceases smoothly as temperature rises above 3°C)
    this.snowEmitter = this.add
      .particles(0, 0, 'particle_snow', {
        x: { min: 0, max: this.worldWidth },
        y: -10,
        lifespan: 6200,
        speedY: { min: 48, max: 102 },
        speedX: { min: -28, max: 14 },
        scale: { start: 0.7, end: 0.2 },
        frequency: 52,
        quantity: 2,
      })
      .setDepth(39);

    this.addForegroundSilhouettes([520, 1520, 2580]);
  }

  private buildGlacialTerrain(): void {
    const layout: PlatformSegment[] = [
      // Ridge 1: Glacier Inspection Plateau
      { x: 0, y: 540, w: 620, h: 220, theme: 'snow', glowColor: 0xbae6fd },
      { x: 675, y: 500, w: 205, h: 42, theme: 'floating', glowColor: 0x7dd3fc }, // Jump bridge + Artifact #1
      // Ridge 2: Climate Temperature Control Platform
      { x: 930, y: 535, w: 540, h: 225, theme: 'ice', glowColor: 0xf59e0b },
      { x: 1520, y: 485, w: 195, h: 40, theme: 'floating', glowColor: 0x38bdf8 }, // Elevated Artifact #2
      // Ridge 3: Coastline Observatory Cliffs
      { x: 1760, y: 525, w: 510, h: 235, theme: 'rock', glowColor: 0x2dd4bf },
      { x: 2320, y: 465, w: 185, h: 38, theme: 'floating', glowColor: 0x34d399 }, // Elevated Artifact #3
      // Ridge 4: Causal Chain & Crystal Summit
      { x: 2550, y: 515, w: 600, h: 245, theme: 'snow', glowColor: 0x60a5fa },
    ];
    this.renderSculptedPlatforms(layout, 20);
  }

  private buildResearchStationsAndRelics(): void {
    // Rich snow-dusted prehistoric pines along ridges
    [160, 560, 1010, 1410, 1840, 2220, 2610].forEach((tx, idx) => {
      const y = tx < 650 ? 542 : tx < 1500 ? 537 : tx < 2300 ? 527 : 517;
      this.add
        .image(tx, y, 'hd_pine_tree')
        .setOrigin(0.5, 0.94)
        .setDepth(18)
        .setScale(0.86 + (idx % 2) * 0.12);
    });

    // Mission 0: Inspect frozen glacier wall
    this.add.image(440, 542, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);
    this.registerDiscovery(
      'l3_m0_glacier',
      440,
      505,
      'Periksa Dinding Glasier Purba (-6°C)',
      () => {
        this.completeMission(0);
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Lihat lembah di hadapanmu! Pada kemuncak Zaman Air Batu Akhir, suhu sangat sejuk sehingga ais tebal mengikat sebahagian besar air laut.',
            factHighlight: 'Paras laut sangat rendah — tanah rendah dan pentas benua terdedah sebagai daratan kering!',
          },
        ]);
      },
      115,
      0x60a5fa,
      [0]
    );

    // Mission 1 & 2: Operate Temperature Control Machine
    this.add.image(1195, 537, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);
    this.registerDiscovery(
      'l3_m1_machine',
      1195,
      500,
      'Kendalikan Mesin Kawalan Suhu Bumi',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l3_temp_machine', initialTemp: this.temperature });
      },
      120,
      0xf59e0b,
      [1, 2]
    );

    // Mission 3: Compare Ancient vs Modern Coastline
    this.add.image(2025, 527, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);
    this.registerDiscovery(
      'l3_m3_coast',
      2025,
      490,
      'Bandingkan Garis Pantai Purba & Moden',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l3_coastline_compare' });
      },
      120,
      0x2dd4bf,
      [3]
    );

    // Mission 4: Sequence the 5-step causal chain
    this.add.image(2755, 517, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);
    this.registerDiscovery(
      'l3_m4_chain',
      2755,
      480,
      'Aktifkan Stesen Rantaian Dunia Mencair',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l3_causal_chain' });
      },
      120,
      0x38bdf8,
      [4]
    );

    // 3 Collectible Artifacts tucked on jumpable icy ledges
    this.placeRelic('art_3_boulder', 778, 496);
    this.placeRelic('art_3_shell', 1618, 482);
    this.placeRelic('art_3_lake', 2412, 462);
  }

  private createSubtleTag(x: number, y: number, text: string): Phaser.GameObjects.Text {
    return this.add
      .text(x, y, text, {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f0f9ff',
        backgroundColor: 'rgba(4, 16, 29, 0.72)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(26)
      .setAlpha(0);
  }

  private applyTemperatureSimulation(temp: number): void {
    this.temperature = Phaser.Math.Clamp(temp, -6, 15);
    const meltRatio = (this.temperature + 6) / 21;

    if (this.skyWarmOverlay) {
      this.skyWarmOverlay.setAlpha(meltRatio * 0.24);
    }
    if (this.snowEmitter) {
      this.snowEmitter.emitting = this.temperature < 3;
    }

    // Draw sculpted crystalline glaciers that physically retreat as Earth warms
    if (this.glacierGraphics) {
      this.glacierGraphics.clear();
      const scale = Math.max(0.14, 1 - meltRatio * 0.86);
      const peaks = [340, 880, 1460, 2060, 2680];
      peaks.forEach((px) => {
        const h = 235 * scale;
        const hw = 165 * scale;
        this.glacierGraphics.fillStyle(0x38bdf8, 0.82);
        this.glacierGraphics.beginPath();
        this.glacierGraphics.moveTo(px - hw, 540);
        this.glacierGraphics.lineTo(px - hw * 0.45, 540 - h * 0.82);
        this.glacierGraphics.lineTo(px - hw * 0.12, 540 - h);
        this.glacierGraphics.lineTo(px + hw * 0.35, 540 - h * 0.75);
        this.glacierGraphics.lineTo(px + hw, 540);
        this.glacierGraphics.closePath();
        this.glacierGraphics.fillPath();

        // Sunlit snow-white ice facet
        this.glacierGraphics.fillStyle(0xe0f2fe, 0.72);
        this.glacierGraphics.beginPath();
        this.glacierGraphics.moveTo(px - hw * 0.12, 540 - h);
        this.glacierGraphics.lineTo(px + hw * 0.15, 540);
        this.glacierGraphics.lineTo(px - hw * 0.6, 540);
        this.glacierGraphics.closePath();
        this.glacierGraphics.fillPath();
      });
    }

    const labelAlpha = meltRatio > 0.62 ? Math.min(1, (meltRatio - 0.62) * 3) : 0;
    this.landformLabels.forEach((lbl) => lbl.setAlpha(labelAlpha));

    const seaRiseMeters = Math.round(meltRatio * 120);
    this.extraMetric = `Suhu: ${this.temperature > 0 ? '+' : ''}${this.temperature}°C · Aras Laut: +${seaRiseMeters}m`;
    this.emitHudState();
  }

  protected override onChallengeSolved(type: string): void {
    if (type === 'l3_temp_machine') {
      soundEngine.playIceMelt();
      this.applyTemperatureSimulation(14);
      this.completeMission(1);
      this.completeMission(2);
      this.showDialogue([
        {
          speaker: 'Prof. Dr. Maya',
          portrait: 'maya',
          text: 'Lihat perubahan di sekelilingmu! Suhu meningkat telah mencairkan glasier, menaikkan aras laut dan menenggelamkan pentas benua!',
          factHighlight: 'Pulau, selat, teluk dan tasik baharu (seperti Tasik Dayang Bunting & Tasik Besar Amerika Utara) kini jelas kelihatan!',
        },
      ]);
    } else if (type === 'l3_coastline_compare') {
      this.completeMission(3);
      this.showDialogue([
        {
          speaker: 'Catatan Sejarah',
          portrait: 'scroll',
          text: 'Perbandingan garis pantai membuktikan keluasan daratan berkurang selepas ais mencair manakala kawasan laut menjadi lebih luas.',
          factHighlight: 'Bentuk muka bumi moden banyak dipengaruhi oleh pencairan glasier Zaman Air Batu Akhir.',
        },
      ]);
    } else if (type === 'l3_causal_chain') {
      this.completeMission(4);
      if (!this.cinematicActive) {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: this.crystalCollected
              ? 'Ulang kaji selesai! Rantaian sebab-akibat Dunia Mencair telah kamu kuasai dengan baik.'
              : 'Tepat sekali! Rantaian sebab-akibat Dunia Mencair telah dipulihkan. Kristal Glasier menantimu di hujung rabung!',
            factHighlight: 'SP 2.1.3 dikuasai: Suhu naik → Glasier cair → Aras laut naik → Tanah rendah tenggelam → Pulau, selat, teluk & tasik terbentuk.',
          },
        ]);
      }
    }
  }

  protected override getCrystalSpawnPosition(): { x: number; y: number } {
    return { x: 2995, y: 458 };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 40) * 0.001;
    this.elapsed += dt;

    const camX = this.cameras.main.scrollX;
    this.farMountains.tilePositionX = camX * 0.18;
    this.midCliffs.tilePositionX = camX * 0.42;
    this.fogBandA.tilePositionX = camX * 0.62 + this.elapsed * 15;
    this.fogBandB.tilePositionX = camX * 1.08 - this.elapsed * 22;

    // Animated rising ocean water crests reflecting current temperature melt ratio!
    const meltRatio = (this.temperature + 6) / 21;
    const waterTopY = 706 - meltRatio * 104;
    const camLeft = Math.max(0, camX - 60);
    const camRight = Math.min(this.worldWidth, camX + 1360);

    this.oceanOverlay.clear();
    this.oceanOverlay.fillStyle(0x0284c7, 0.8);
    this.oceanOverlay.fillRect(camLeft, waterTopY, camRight - camLeft, 760 - waterTopY);
    this.oceanOverlay.lineStyle(2.2, 0xbae6fd, 0.72);
    this.oceanOverlay.beginPath();
    for (let x = Math.floor(camLeft / 32) * 32; x <= camRight; x += 32) {
      const wy = waterTopY + Math.sin(x * 0.025 + this.elapsed * 2.8) * 3.2;
      if (x <= camLeft + 32) this.oceanOverlay.moveTo(x, wy);
      else this.oceanOverlay.lineTo(x, wy);
    }
    this.oceanOverlay.strokePath();

    // Update zone HUD smoothly
    let z = 'Dinding Glasier Zaman Air Batu Akhir';
    if (this.player.x > 2450) z = 'Stesen Rantaian Dunia Mencair';
    else if (this.player.x > 1700) z = 'Tebing Tinjau Garis Pantai Purba';
    else if (this.player.x > 880) z = 'Lembah Kawalan Suhu & Pencairan';
    if (z !== this.currentZoneName) {
      this.currentZoneName = z;
      this.emitHudState();
    }

    this.updatePlatformerMovement(dt, delta);
  }
}
