import Phaser from 'phaser';
import { BasePlatformerScene, PlatformSegment } from './BasePlatformerScene';
import { LevelId } from '../../data/gameContent';
import { gameBus } from '../eventBus';
import { soundEngine } from '../../systems/audio';

interface MistBand {
  img: Phaser.GameObjects.Image;
  speed: number;
}

export class Level5Scene extends BasePlatformerScene {
  protected levelId: LevelId = 5;

  private farVolcanoes!: Phaser.GameObjects.TileSprite;
  private midRainforest!: Phaser.GameObjects.TileSprite;
  private mistBands: MistBand[] = [];
  private floodGfx!: Phaser.GameObjects.Graphics;
  private timeMachine!: Phaser.GameObjects.Image;
  private timeMachineAura!: Phaser.GameObjects.Arc;
  private seaLevelMeters = 0;
  private targetSeaLevelMeters = 0;
  private seaUnsub: (() => void) | null = null;

  constructor() {
    super('Level5Scene');
  }

  public create(): void {
    this.worldWidth = 3150;
    this.worldHeight = 760;
    this.seaLevelMeters = 0;
    this.targetSeaLevelMeters = 0;
    this.currentZoneName = 'Pentas Sunda & Pentas Sahul';
    this.extraMetric = 'SP 2.1.5 · Aras Laut: +0m';

    this.buildSoutheastAsiaBackdrop();
    this.buildSoutheastAsiaTerrainAndProps();
    this.initPlatformerBase(150, 550);
    this.registerLevel5MissionsAndRelics();

    // If Mission 1 (Sea-Level Simulation) was already completed in saved progress, reflect risen ocean
    if (this.completedMissions.has(1)) {
      this.seaLevelMeters = 100;
      this.targetSeaLevelMeters = 100;
      this.updateSeaMetricText();
    }

    this.seaUnsub = gameBus.on('LEVEL5_SEA_CHANGE', ({ seaLevelMeters }) => {
      this.targetSeaLevelMeters = Phaser.Math.Clamp(seaLevelMeters, 0, 100);
      this.seaLevelMeters = this.targetSeaLevelMeters;
      this.updateSeaMetricText();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.seaUnsub?.();
      this.seaUnsub = null;
    });

    this.emitHudState();

    if (this.completedMissions.size === 0) {
      this.time.delayedCall(420, () => {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Inilah destinasi terakhir kita di Asia Tenggara Purba! Terokai Pentas Sunda dan Pentas Sahul, kaji kesan peningkatan aras laut terhadap Malaysia, laluan perdagangan, flora, fauna dan manusia, lalu baiki Mesin Masa!',
            factHighlight: 'SP 2.1.5: Menjelaskan kesan perubahan Zaman Air Batu di Asia Tenggara.',
          },
        ]);
      });
    }
  }

  private buildSoutheastAsiaBackdrop(): void {
    // Equatorial golden-emerald Holosen sunrise sky
    this.add.image(640, 360, 'l5_tropical_sky').setScrollFactor(0).setDepth(1);

    // Distant volcanic islands & emerald rainforest hills parallax
    this.farVolcanoes = this.add
      .tileSprite(640, 340, 1280, 390, 'l5_volcanic_far')
      .setScrollFactor(0)
      .setDepth(4);

    this.midRainforest = this.add
      .tileSprite(640, 466, 1280, 350, 'l5_rainforest_mid')
      .setScrollFactor(0)
      .setDepth(7);

    // Warm tropical morning mist bands
    this.mistBands = [];
    for (let i = 0; i < 7; i++) {
      const img = this.add
        .image(200 + i * 440, 365 + (i % 3) * 52, 'l1_fog_wisp')
        .setDepth(11)
        .setScale(1.1 + (i % 2) * 0.4)
        .setAlpha(0.22)
        .setTint(i % 2 === 0 ? 0xfef3c7 : 0xa7f3d0);
      this.mistBands.push({ img, speed: 7 + (i % 3) * 4 });
    }

    // Golden tropical sunlight god-rays
    this.addAtmosphericGodRays([430, 1080, 1740, 2380, 2890], 0xfef3c7, 0.27);

    // Dynamic rising South China Sea & Strait of Malacca animated water layer
    this.floodGfx = this.add.graphics().setDepth(23);

    // Warm floating forest pollen & golden chrono motes
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: 0, max: this.worldWidth },
        y: { min: 140, max: 540 },
        lifespan: 4600,
        speedY: { min: -16, max: 8 },
        speedX: { min: -12, max: 18 },
        scale: { start: 0.44, end: 0 },
        alpha: { start: 0.62, end: 0 },
        frequency: 135,
        tint: [0xfde68a, 0x34d399, 0x38bdf8],
      })
      .setDepth(35);

    // Foreground tropical foliage silhouettes
    this.addForegroundSilhouettes([320, 1080, 1890, 2690], 0x031a15);
  }

  private buildSoutheastAsiaTerrainAndProps(): void {
    const layout: PlatformSegment[] = [
      // Zone 1: Pentas Sunda & Pentas Sahul Overview Terrace
      { x: 20, y: 556, w: 690, h: 204, theme: 'tropical', glowColor: 0x34d399 },
      // Ancient Sunda River Sandbar + Floating Artifact 1 ledge
      { x: 750, y: 534, w: 230, h: 226, theme: 'sand', glowColor: 0xfef3c7 },
      { x: 795, y: 422, w: 150, h: 36, theme: 'floating', glowColor: 0xfbbf24 },
      // Zone 2: Ice Melting & Rising Sea Observatory
      { x: 1020, y: 544, w: 540, h: 216, theme: 'tropical', glowColor: 0x38bdf8 },
      // Coastal Island Step + Floating Artifact 2 ledge
      { x: 1600, y: 518, w: 200, h: 242, theme: 'sand', glowColor: 0x2dd4bf },
      { x: 1625, y: 406, w: 150, h: 36, theme: 'floating', glowColor: 0xfbbf24 },
      // Zone 3: Kepulauan Melayu Settlement (Malaysia, Perdagangan, Flora, Fauna & Manusia)
      { x: 1840, y: 536, w: 550, h: 224, theme: 'tropical', glowColor: 0x10b981 },
      // Floating Chrono Relic 3 ledge
      { x: 2365, y: 422, w: 150, h: 36, theme: 'floating', glowColor: 0xfbbf24 },
      // Zone 4: Tapak Mesin Masa Purba & Kristal Nusantara Summit
      { x: 2430, y: 516, w: 700, h: 244, theme: 'rock', glowColor: 0xfbbf24 },
    ];

    this.renderSculptedPlatforms(layout, 20);

    // Lush rainforest canopy trees
    [
      { x: 100, y: 560, s: 0.96 },
      { x: 350, y: 560, s: 0.86 },
      { x: 645, y: 560, s: 0.94 },
      { x: 1090, y: 548, s: 0.98 },
      { x: 1495, y: 548, s: 0.9 },
      { x: 1905, y: 540, s: 0.95 },
      { x: 2325, y: 540, s: 0.92 },
      { x: 2515, y: 520, s: 0.86 },
      { x: 3085, y: 520, s: 0.94 },
    ].forEach((tr) => {
      this.add.image(tr.x, tr.y, 'hd_tropical_tree').setOrigin(0.5, 0.93).setScale(tr.s).setDepth(18);
    });

    // Lush equatorial ferns along the sculpted ridges
    [
      { x: 230, y: 558, s: 0.95 },
      { x: 440, y: 558, s: 0.82 },
      { x: 1185, y: 546, s: 0.9 },
      { x: 1395, y: 546, s: 0.86 },
      { x: 1975, y: 538, s: 0.92 },
      { x: 2255, y: 538, s: 0.88 },
    ].forEach((f) => {
      this.add.image(f.x, f.y, 'l1_prehistoric_fern').setOrigin(0.5, 0.9).setScale(f.s).setDepth(24);
    });

    // Station 1: Pentas Sunda & Pentas Sahul Map Research Station
    this.add.image(520, 558, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);

    // Station 2: Sea-Level Rise Observatory Station
    this.add.image(1290, 546, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);

    // Station 3: Coastal Holosen Settlement & Early Maritime Community
    this.add.image(2075, 540, 'hd_holosen_hut').setOrigin(0.5, 0.94).setScale(1.02).setDepth(24);
    this.add
      .image(2190, 538, 'hd_early_human')
      .setOrigin(0.5, 0.94)
      .setScale(0.95)
      .setFlipX(true)
      .setDepth(26);

    // Station 4: Ancient Time Machine with Glowing Golden Chrono Aura
    this.timeMachineAura = this.add
      .circle(2745, 438, 108, 0xfbbf24, 0.2)
      .setDepth(23)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.timeMachine = this.add
      .image(2745, 520, 'hd_time_machine')
      .setOrigin(0.5, 0.95)
      .setScale(1.04)
      .setDepth(25);

    // Crystal summit pedestal
    const dais = this.add.graphics().setDepth(22);
    dais.fillStyle(0x1e293b, 0.94);
    dais.fillRoundedRect(2944, 504, 106, 16, 5);
    dais.lineStyle(2, 0xfbbf24, 0.88);
    dais.strokeRoundedRect(2944, 504, 106, 16, 5);

    // Clear Bahasa Melayu landmark signs
    [
      { x: 520, y: 404, t: '1. Pentas Sunda & Pentas Sahul' },
      { x: 1290, y: 392, t: '2. Pencairan Ais & Aras Laut' },
      { x: 2115, y: 368, t: '3. Malaysia, Perdagangan, Flora, Fauna & Manusia' },
      { x: 2745, y: 300, t: '4. Mesin Masa Purba' },
    ].forEach((tg) => {
      this.add
        .text(tg.x, tg.y, tg.t, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ecfdf5',
          backgroundColor: 'rgba(5, 22, 18, 0.76)',
          padding: { x: 9, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(25);
    });
  }

  private registerLevel5MissionsAndRelics(): void {
    // Mission 0: Explore Pentas Sunda & Pentas Sahul
    this.registerDiscovery(
      'l5_m0_sunda_sahul',
      520,
      536,
      'Periksa Peta Pentas Sunda & Pentas Sahul',
      () => {
        this.completeMission(0);
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Sebelum ais mencair, Asia Tenggara terdiri daripada dua daratan luas utama: Pentas Sunda di barat (menyambungkan Tanah Melayu, Sumatera, Jawa dan Borneo) serta Pentas Sahul di timur (menyambungkan Australia dan New Guinea).',
            factHighlight:
              'Pentas Sunda dan Pentas Sahul wujud ketika aras laut masih rendah pada Zaman Air Batu Akhir.',
          },
        ]);
      },
      115,
      0x10b981,
      [0]
    );

    // Mission 1: Interactive Ice Melting & Rising Sea Level Simulation (Pentas Sunda + Sahul)
    this.registerDiscovery(
      'l5_m1_sea_sim',
      1290,
      524,
      'Aktifkan Simulasi Pencairan Ais & Aras Laut',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l5_sunda_sahul_sim' });
      },
      120,
      0x38bdf8,
      [1]
    );

    // Mission 2: Study Impacts on Malaysia Landforms, Sea Routes/Trade, Flora/Fauna & Human Life
    this.registerDiscovery(
      'l5_m2_impacts',
      2125,
      516,
      'Kaji Kesan kepada Malaysia, Laluan Laut, Flora, Fauna & Manusia',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l5_sea_impacts' });
      },
      130,
      0x2dd4bf,
      [2]
    );

    // Mission 3: Repair the Ancient Time Machine with All 5 Evolution Crystals
    this.registerDiscovery(
      'l5_m3_timemachine',
      2745,
      496,
      'Pulihkan Mesin Masa Purba (Lima Kristal Evolusi)',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l5_time_machine' });
      },
      135,
      0xf59e0b,
      [3]
    );

    // 3 Final Artifacts on jumpable floating ledges (exact IDs preserved!)
    this.placeRelic('art_5_seed', 870, 422);
    this.placeRelic('art_5_prism', 1700, 406);
    this.placeRelic('art_5_gear', 2440, 422);
  }

  private updateSeaMetricText(): void {
    const rounded = Math.round(this.seaLevelMeters);
    this.extraMetric =
      rounded >= 80
        ? `Aras Laut: +${rounded}m · Selat Melaka & Laut China Selatan`
        : `Aras Laut: +${rounded}m · Pentas Sunda & Sahul`;
    this.emitHudState();
  }

  private drawAnimatedTropicalSea(): void {
    this.floodGfx.clear();
    const ratio = Phaser.Math.Clamp(this.seaLevelMeters / 100, 0, 1);

    // Base coastal water rises smoothly from y = 696 up to y = 588 (always safely below platform tops)
    const waterTopY = 696 - ratio * 108;

    // Deep cerulean sea fill
    this.floodGfx.fillStyle(0x0369a1, 0.72 + ratio * 0.16);
    this.floodGfx.fillRect(0, waterTopY + 6, this.worldWidth, 760 - waterTopY);

    // Turquoise sunlit shallow crest band
    this.floodGfx.fillStyle(0x0ea5e9, 0.45);
    this.floodGfx.fillRect(0, waterTopY, this.worldWidth, 14);

    // Live animated sinusoidal ocean wave highlight
    this.floodGfx.lineStyle(2.8, 0xbae6fd, 0.85);
    this.floodGfx.beginPath();
    for (let x = 0; x <= this.worldWidth; x += 26) {
      const wy = waterTopY + Math.sin(x * 0.02 + this.elapsed * 2.6) * 3.8;
      if (x === 0) this.floodGfx.moveTo(x, wy);
      else this.floodGfx.lineTo(x, wy);
    }
    this.floodGfx.strokePath();

    // Secondary sparkling wave foam line
    this.floodGfx.lineStyle(1.6, 0xe0f2fe, 0.42);
    this.floodGfx.beginPath();
    for (let x = 0; x <= this.worldWidth; x += 32) {
      const wy = waterTopY + 18 + Math.cos(x * 0.018 - this.elapsed * 2.0) * 2.6;
      if (x === 0) this.floodGfx.moveTo(x, wy);
      else this.floodGfx.lineTo(x, wy);
    }
    this.floodGfx.strokePath();
  }

  protected override getCrystalSpawnPosition(): { x: number; y: number } {
    return { x: 2995, y: 484 };
  }

  protected override onChallengeSolved(type: string): void {
    if (type === 'l5_sunda_sahul_sim') {
      soundEngine.playIceMelt();
      this.targetSeaLevelMeters = 100;
      this.completeMission(1);
      this.showDialogue([
        {
          speaker: 'Prof. Dr. Maya',
          portrait: 'maya',
          text: 'Pencairan ais telah menaikkan aras laut lalu menenggelamkan kawasan rendah Pentas Sunda dan Pentas Sahul! Terbentuklah Selat Melaka, Laut China Selatan dan gugusan kepulauan di Malaysia serta Asia Tenggara.',
          factHighlight:
            'Kesan bentuk muka bumi Malaysia: Terbentuk pulau, selat, teluk, sungai besar dan tanah pamah pantai.',
        },
      ]);
    } else if (type === 'l5_sea_impacts') {
      this.completeMission(2);
      this.showDialogue([
        {
          speaker: 'Prof. Dr. Maya',
          portrait: 'maya',
          text: 'Syabas! Kamu telah memahami bagaimana peningkatan aras laut membentuk laluan laut dan perdagangan, memperkaya flora dan fauna tropika, serta membentuk masyarakat manusia serumpun di rantau ini!',
          factHighlight: 'Kini menuju ke Mesin Masa Purba untuk menyatukan kelima-lima Kristal Evolusi!',
        },
      ]);
    } else if (type === 'l5_time_machine') {
      const isNew = this.completeMission(3);
      if (isNew) {
        this.spawnBurst(2745, 440, 0xf59e0b);
      }
      if (!this.cinematicActive) {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: this.crystalCollected
              ? 'Ulang kaji selesai! Mesin Masa Purba telah pulih dan kelima-lima Kristal Evolusi telah kamu miliki!'
              : 'Mesin Masa Purba telah pulih sepenuhnya! Ambil Kristal Nusantara terakhir di sebelah kanan untuk pulang ke dunia moden!',
            factHighlight:
              'SP 2.1.1 hingga SP 2.1.5 Unit 2: Evolusi Dunia – Zaman Air Batu berjaya dikuasai!',
          },
        ]);
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    this.updatePlatformerMovement(dt, delta);

    // Smooth rising ocean transition when simulation triggers
    if (Math.abs(this.seaLevelMeters - this.targetSeaLevelMeters) > 0.2) {
      this.seaLevelMeters = Phaser.Math.Linear(
        this.seaLevelMeters,
        this.targetSeaLevelMeters,
        Math.min(1, dt * 1.8)
      );
      this.updateSeaMetricText();
    }

    this.drawAnimatedTropicalSea();

    // Parallax scrolling synchronized to camera
    const camX = this.cameras.main.scrollX;
    this.farVolcanoes.tilePositionX = camX * 0.16;
    this.midRainforest.tilePositionX = camX * 0.38;

    for (const band of this.mistBands) {
      band.img.x += band.speed * dt;
      if (band.img.x > this.worldWidth + 240) band.img.x = -240;
    }

    // Pulsing Time Machine chrono aura
    if (this.timeMachine) {
      this.timeMachine.setScale(1.03 + Math.sin(this.elapsed * 2.1) * 0.025);
    }
    if (this.timeMachineAura) {
      this.timeMachineAura.setAlpha(0.16 + Math.sin(this.elapsed * 2.8) * 0.09);
      this.timeMachineAura.setScale(0.95 + Math.sin(this.elapsed * 1.9) * 0.08);
    }

    // Zone HUD indicator
    let z = 'Pentas Sunda & Pentas Sahul';
    if (this.player.x > 2400) z = 'Tapak Mesin Masa Purba';
    else if (this.player.x > 1790) z = 'Kesan di Malaysia & Kepulauan Melayu';
    else if (this.player.x > 990) z = 'Zon Pencairan Ais & Laluan Laut';
    if (z !== this.currentZoneName) {
      this.currentZoneName = z;
      this.emitHudState();
    }
  }
}
