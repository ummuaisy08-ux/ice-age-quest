import Phaser from 'phaser';
import { BasePlatformerScene, PlatformSegment } from './BasePlatformerScene';
import { LevelId } from '../../data/gameContent';
import { gameBus } from '../eventBus';

interface MistBand {
  img: Phaser.GameObjects.Image;
  speed: number;
}

export class Level4Scene extends BasePlatformerScene {
  protected levelId: LevelId = 4;

  private farMountains!: Phaser.GameObjects.TileSprite;
  private midTundra!: Phaser.GameObjects.TileSprite;
  private mistBands: MistBand[] = [];
  private seaGfx!: Phaser.GameObjects.Graphics;
  private mammoth!: Phaser.GameObjects.Sprite;
  private migrantHuman!: Phaser.GameObjects.Image;
  private campfireGlow!: Phaser.GameObjects.Arc;
  private auroraOverlay!: Phaser.GameObjects.Rectangle;

  constructor() {
    super('Level4Scene');
  }

  public create(): void {
    this.worldWidth = 3150;
    this.worldHeight = 760;
    this.currentZoneName = 'Fizikal Bumi, Suhu & Aras Laut';
    this.extraMetric = 'SP 2.1.4 · 6 Ciri Utama';

    this.buildFrozenWorldBackdrop();
    this.buildFrozenTerrainAndProps();
    this.initPlatformerBase(150, 554);
    this.registerLevel4MissionsAndRelics();

    this.emitHudState();

    if (this.completedMissions.size === 0) {
      this.time.delayedCall(420, () => {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Selamat tiba di Level 4: Dunia Beku Prasejarah! Lompat merentasi dataran ais dan kaji enam ciri utama Zaman Air Batu Akhir — fizikal bumi, suhu dan aras laut, binatang, tumbuhan, kehidupan manusia dan pergerakan.',
            factHighlight: 'SP 2.1.4: Menghuraikan ciri-ciri Zaman Air Batu Akhir.',
          },
        ]);
      });
    }
  }

  private buildFrozenWorldBackdrop(): void {
    // Rich Northern Lights twilight sky
    this.add.image(640, 360, 'l4_aurora_sky').setScrollFactor(0).setDepth(1);

    // Subtle pulsing aurora atmosphere wash
    this.auroraOverlay = this.add
      .rectangle(640, 175, 1280, 350, 0x2dd4bf, 0.06)
      .setScrollFactor(0)
      .setDepth(2)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Multi-layer parallax glacier mountains & frozen tundra hills
    this.farMountains = this.add
      .tileSprite(640, 336, 1280, 400, 'l3_mountains_far')
      .setScrollFactor(0)
      .setDepth(4)
      .setTint(0xbce3fa);

    this.midTundra = this.add
      .tileSprite(640, 466, 1280, 360, 'l4_tundra_mid')
      .setScrollFactor(0)
      .setDepth(7);

    // Drifting icy mist wisps
    this.mistBands = [];
    for (let i = 0; i < 7; i++) {
      const img = this.add
        .image(220 + i * 440, 360 + (i % 3) * 58, 'l1_fog_wisp')
        .setDepth(11)
        .setScale(1.15 + (i % 2) * 0.45)
        .setAlpha(0.24)
        .setTint(0xcffafe);
      this.mistBands.push({ img, speed: 9 + (i % 3) * 5 });
    }

    // Volumetric teal aurora god-rays
    this.addAtmosphericGodRays([430, 1080, 1780, 2440, 2930], 0x99f6e4, 0.22);

    // Live animated icy low-sea-level channel & ice floes at bottom
    this.seaGfx = this.add.graphics().setDepth(15);

    // Crisp continuous snowfall particles
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: 0, max: this.worldWidth },
        y: -14,
        lifespan: 6800,
        speedY: { min: 42, max: 98 },
        speedX: { min: -34, max: -6 },
        scale: { start: 0.46, end: 0.14 },
        alpha: { start: 0.78, end: 0.1 },
        frequency: 50,
        quantity: 2,
        tint: [0xf0f9ff, 0xe0f2fe, 0xbae6fd],
      })
      .setDepth(37);

    // Gentle shimmering aurora motes rising into the twilight
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: 0, max: this.worldWidth },
        y: { min: 80, max: 320 },
        lifespan: 4600,
        speedY: { min: -14, max: -4 },
        speedX: { min: -10, max: 14 },
        scale: { start: 0.35, end: 0 },
        alpha: { start: 0.45, end: 0 },
        frequency: 190,
        tint: [0x5eead4, 0x38bdf8, 0xc4b5fd],
      })
      .setDepth(12);

    // Foreground depth silhouettes
    this.addForegroundSilhouettes([360, 1140, 1980, 2760], 0x031121);
  }

  private buildFrozenTerrainAndProps(): void {
    const layout: PlatformSegment[] = [
      // Zone 1: Glacial Start & Fizikal Bumi / Suhu / Aras Laut
      { x: 20, y: 560, w: 690, h: 200, theme: 'snow', glowColor: 0xe0f2fe },
      // Ice Crossing + Floating Artifact 1 ledge
      { x: 750, y: 536, w: 230, h: 224, theme: 'ice', glowColor: 0x7dd3fc },
      { x: 800, y: 428, w: 150, h: 36, theme: 'floating', glowColor: 0xfbbf24 },
      // Zone 2: Tundra Wildlife Plain (Binatang & Tumbuhan)
      { x: 1020, y: 554, w: 650, h: 206, theme: 'snow', glowColor: 0x34d399 },
      // Rocky Glacial Ridge + Floating Artifact 2 ledge
      { x: 1710, y: 522, w: 190, h: 238, theme: 'rock', glowColor: 0x94a3b8 },
      { x: 1730, y: 410, w: 155, h: 36, theme: 'floating', glowColor: 0xfbbf24 },
      // Zone 3: Cave Shelter & Human Migration Path
      { x: 1930, y: 544, w: 560, h: 216, theme: 'rock', glowColor: 0xfbbf24 },
      // Floating Artifact 3 ledge above glacial channel
      { x: 2450, y: 432, w: 150, h: 36, theme: 'floating', glowColor: 0xfbbf24 },
      // Zone 4: Six-Characteristics Discovery Station & Crystal Summit
      { x: 2530, y: 526, w: 600, h: 234, theme: 'ice', glowColor: 0x2dd4bf },
    ];

    this.renderSculptedPlatforms(layout, 20);

    // Painterly snowy conifers framing the tundra
    [
      { x: 105, y: 562, s: 0.96 },
      { x: 340, y: 562, s: 0.84 },
      { x: 655, y: 562, s: 0.92 },
      { x: 1075, y: 556, s: 1.02 },
      { x: 1615, y: 556, s: 0.9 },
      { x: 1975, y: 546, s: 0.88 },
      { x: 2435, y: 546, s: 0.94 },
      { x: 2600, y: 528, s: 0.86 },
      { x: 3075, y: 528, s: 0.95 },
    ].forEach((t) => {
      this.add.image(t.x, t.y, 'hd_pine_tree').setOrigin(0.5, 0.94).setScale(t.s).setDepth(18);
    });

    // Creeping cold-climate tundra shrubs (Tumbuhan ciri SP 2.1.4)
    [
      { x: 260, y: 562, s: 0.9 },
      { x: 1135, y: 556, s: 1.05 },
      { x: 1215, y: 556, s: 0.92 },
      { x: 1390, y: 556, s: 1.0 },
      { x: 1545, y: 556, s: 0.94 },
      { x: 2025, y: 546, s: 0.88 },
      { x: 2350, y: 546, s: 0.92 },
    ].forEach((sh) => {
      this.add.image(sh.x, sh.y, 'hd_tundra_shrub').setOrigin(0.5, 0.86).setScale(sh.s).setDepth(24);
    });

    // Station 1: Fizikal Bumi, Suhu & Aras Laut
    this.add.image(520, 562, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);

    // Station 2: Animated HD Woolly Mammoth & Sabre-tooth Tiger (Smilodon)
    this.mammoth = this.add
      .sprite(1290, 556, 'hd_mammoth_0')
      .setOrigin(0.5, 0.92)
      .setScale(0.98)
      .setDepth(26);
    this.mammoth.play('hd-mammoth-walk');

    this.add.image(1475, 556, 'hd_smilodon').setOrigin(0.5, 0.92).setScale(0.96).setDepth(26);

    // Station 3: Prehistoric Cave Shelter with Glowing Campfire & Early Human Hunter
    this.add.image(2125, 548, 'hd_cave_shelter').setOrigin(0.5, 0.94).setScale(1.04).setDepth(23);
    this.campfireGlow = this.add
      .circle(2128, 520, 74, 0xf97316, 0.24)
      .setDepth(25)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.migrantHuman = this.add
      .image(2248, 546, 'hd_early_human')
      .setOrigin(0.5, 0.94)
      .setScale(0.96)
      .setFlipX(true)
      .setDepth(26);

    // Station 4: Six-Characteristics Discovery Station
    this.add.image(2725, 528, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);

    // Crystal summit stone dais
    const dais = this.add.graphics().setDepth(22);
    dais.fillStyle(0x0f2942, 0.92);
    dais.fillRoundedRect(2932, 514, 108, 16, 5);
    dais.lineStyle(2, 0x2dd4bf, 0.85);
    dais.strokeRoundedRect(2932, 514, 108, 16, 5);

    // Subtle landmark signs
    [
      { x: 520, y: 410, t: '1. Fizikal Bumi, Suhu & Aras Laut' },
      { x: 1345, y: 404, t: '2. Binatang & Tumbuhan Tundra' },
      { x: 2185, y: 368, t: '3. Kehidupan Manusia & Pergerakan' },
      { x: 2725, y: 376, t: '4. Stesen Enam Ciri' },
    ].forEach((m) => {
      this.add
        .text(m.x, m.y, m.t, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#e0f2fe',
          backgroundColor: 'rgba(5, 16, 28, 0.72)',
          padding: { x: 9, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(25);
    });
  }

  private registerLevel4MissionsAndRelics(): void {
    // Mission 0: Fizikal Bumi + Suhu dan Aras Laut
    this.registerDiscovery(
      'l4_m0_physical',
      520,
      542,
      'Periksa Fizikal Bumi, Suhu & Aras Laut',
      () => {
        this.completeMission(0);
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Lihatlah ciri fizikal bumi pada Zaman Air Batu Akhir! Sebahagian besar permukaan bumi dilitupi ais dan salji tebal manakala kawasan daratan lebih luas dan bersambung.',
            factHighlight:
              'Fizikal bumi: Permukaan bumi dilitupi ais dan salji · Suhu dan aras laut: Suhu sangat sejuk sehingga air membeku menjadi glasier dan aras laut menjadi rendah.',
          },
        ]);
      },
      115,
      0x38bdf8,
      [0]
    );

    // Mission 1: Binatang & Tumbuhan
    this.registerDiscovery(
      'l4_m1_animals_plants',
      1355,
      534,
      'Kaji Binatang Berbulu & Tumbuhan Tundra',
      () => {
        this.completeMission(1);
        this.showDialogue([
          {
            speaker: 'Catatan Sejarah',
            portrait: 'scroll',
            text: 'Walaupun iklim amat sejuk, binatang berbulu tebal seperti mamot berbulu, badak berbulu dan harimau bertaring pedang mampu bertahan hidup di dataran ini.',
            factHighlight:
              'Binatang: Haiwan berbulu tebal seperti mamot dan harimau bertaring pedang · Tumbuhan: Rumput dan tumbuhan renek yang menjalar di kawasan sejuk.',
          },
        ]);
      },
      135,
      0x10b981,
      [1]
    );

    // Mission 2: Kehidupan Manusia & Pergerakan
    this.registerDiscovery(
      'l4_m2_human_migration',
      2195,
      526,
      'Temui Manusia Awal & Laluan Pergerakan',
      () => {
        this.completeMission(2);
        this.showDialogue([
          {
            speaker: 'Pemburu Awal',
            portrait: 'human',
            text: 'Kami hidup secara nomad, berlindung di dalam gua, memburu binatang dan mengumpul makanan. Apabila cuaca terlalu sejuk, kami bergerak merentasi daratan bersambung untuk mencari kawasan lebih panas.',
            factHighlight:
              'Kehidupan manusia: Hidup secara nomad, berlindung di gua, memburu dan mengumpul makanan · Pergerakan: Manusia dan binatang bergerak merentasi jambatan daratan mencari kawasan panas dan makanan.',
          },
        ]);
      },
      130,
      0xf59e0b,
      [2]
    );

    // Mission 3: Interactive Six-Characteristics Challenge
    this.registerDiscovery(
      'l4_m3_six_chars',
      2725,
      508,
      'Aktifkan Stesen Enam Ciri Zaman Air Batu Akhir',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l4_six_characteristics' });
      },
      120,
      0x2dd4bf,
      [3]
    );

    // 3 Collectible Artifacts on jumpable floating ledges (exact IDs preserved!)
    this.placeRelic('art_4_sunda', 875, 428);
    this.placeRelic('art_4_niah', 1808, 410);
    this.placeRelic('art_4_river', 2525, 432);
  }

  protected override getCrystalSpawnPosition(): { x: number; y: number } {
    return { x: 2985, y: 492 };
  }

  protected override onChallengeSolved(type: string): void {
    if (type === 'l4_six_characteristics') {
      this.completeMission(3);
      if (!this.cinematicActive) {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: this.crystalCollected
              ? 'Ulang kaji selesai! Keenam-enam ciri Zaman Air Batu Akhir telah kamu kuasai dengan cemerlang.'
              : 'Cemerlang! Keenam-enam ciri Zaman Air Batu Akhir telah berjaya dipadankan. Ambil Kristal Zaman di hadapanmu!',
            factHighlight:
              'SP 2.1.4 dikuasai: Fizikal bumi, suhu dan aras laut, binatang, tumbuhan, kehidupan manusia dan pergerakan.',
          },
        ]);
      }
    }
  }

  private drawFrozenSeaChannel(): void {
    this.seaGfx.clear();
    // Deep cold glacial ocean channel beneath the exposed land bridges
    this.seaGfx.fillStyle(0x072640, 0.92);
    this.seaGfx.fillRect(0, 672, this.worldWidth, 92);

    // Animated glistening cold wave crest
    this.seaGfx.lineStyle(2.4, 0x7dd3fc, 0.55);
    this.seaGfx.beginPath();
    for (let x = 0; x <= this.worldWidth; x += 28) {
      const wy = 674 + Math.sin(x * 0.022 + this.elapsed * 2.1) * 3.2;
      if (x === 0) this.seaGfx.moveTo(x, wy);
      else this.seaGfx.lineTo(x, wy);
    }
    this.seaGfx.strokePath();

    // Floating drift ice floes
    this.seaGfx.fillStyle(0xe0f2fe, 0.65);
    for (let i = 0; i < 12; i++) {
      const fx = ((i * 290 + this.elapsed * 14) % (this.worldWidth + 120)) - 60;
      const fy = 682 + Math.sin(this.elapsed * 1.6 + i) * 2.5;
      this.seaGfx.fillRoundedRect(fx, fy, 54 + (i % 3) * 18, 9, 4);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    this.updatePlatformerMovement(dt, delta);

    // Parallax scrolling synchronized to camera
    const camX = this.cameras.main.scrollX;
    this.farMountains.tilePositionX = camX * 0.16;
    this.midTundra.tilePositionX = camX * 0.4;

    // Gentle aurora shimmer & mist drift
    this.auroraOverlay.setAlpha(0.05 + Math.sin(this.elapsed * 0.9) * 0.035);
    for (const band of this.mistBands) {
      band.img.x += band.speed * dt;
      if (band.img.x > this.worldWidth + 240) band.img.x = -240;
    }

    // Animated Woolly Mammoth patrol & campfire flicker
    if (this.mammoth) {
      this.mammoth.x = 1285 + Math.sin(this.elapsed * 0.48) * 62;
      this.mammoth.setFlipX(Math.cos(this.elapsed * 0.48) < 0);
    }
    if (this.migrantHuman) {
      this.migrantHuman.y = 546 + Math.sin(this.elapsed * 2.1) * 2.4;
    }
    if (this.campfireGlow) {
      this.campfireGlow.setAlpha(0.18 + Math.sin(this.elapsed * 7.5) * 0.07);
      this.campfireGlow.setScale(0.96 + Math.sin(this.elapsed * 5.2) * 0.07);
    }

    this.drawFrozenSeaChannel();

    // Zone HUD indicator
    let z = 'Fizikal Bumi, Suhu & Aras Laut';
    if (this.player.x > 2480) z = 'Stesen Enam Ciri Zaman Air Batu';
    else if (this.player.x > 1880) z = 'Gua Manusia Awal & Laluan Pergerakan';
    else if (this.player.x > 980) z = 'Habitat Binatang & Tumbuhan Tundra';
    if (z !== this.currentZoneName) {
      this.currentZoneName = z;
      this.emitHudState();
    }
  }
}
