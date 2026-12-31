import Phaser from 'phaser';
import { BasePlatformerScene, PlatformSegment } from './BasePlatformerScene';
import { LevelId } from '../../data/gameContent';
import { gameBus } from '../eventBus';
import { soundEngine } from '../../systems/audio';

export class Level2Scene extends BasePlatformerScene {
  protected levelId: LevelId = 2;

  private farLayer!: Phaser.GameObjects.TileSprite;
  private fogBandA!: Phaser.GameObjects.TileSprite;
  private fogBandB!: Phaser.GameObjects.TileSprite;
  private skyOverlay!: Phaser.GameObjects.Rectangle;
  private waterGfx!: Phaser.GameObjects.Graphics;
  private mammoth!: Phaser.GameObjects.Sprite;
  private portals: Phaser.GameObjects.Image[] = [];
  private activeEraKey = 'l2_miosen_far';

  constructor() {
    super('Level2Scene');
  }

  public create(): void {
    this.worldWidth = 4200;
    this.worldHeight = 760;
    this.currentZoneName = 'Zaman Miosen (23–5 Juta Tahun)';
    this.extraMetric = 'Formula: M-P-P-H';
    this.portals = [];
    this.activeEraKey = 'l2_miosen_far';

    this.buildFourEraBackdrop();
    this.buildFourEraTerrain();
    this.initPlatformerBase(130, 505);
    this.buildFourEraLandmarksAndWildlife();
    this.refreshMissionMarkers();
    this.emitHudState();

    if (this.completedMissions.size === 0) {
      this.time.delayedCall(420, () => {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Level 2: Pengembaraan Rentas Masa! Zaman Air Batu ialah tempoh suhu bumi sangat rendah sehingga litupan ais meliputi kawasan yang luas. Lompat merentasi setiap zaman melalui portal masa dua hala!',
            factHighlight: 'SP 2.1.2: Menerangkan Zaman Air Batu · Gunakan formula M-P-P-H: Miosen, Pliosen, Pleistosen, Holosen.',
          },
        ]);
      });
    }
  }

  private buildFourEraBackdrop(): void {
    // Base atmospheric skies for each of the 4 geological eras side-by-side (1050px per era)
    const sky = this.add.graphics().setDepth(0);
    // 1. Miosen (0..1050): Warm amber-emerald sky
    sky.fillGradientStyle(0x0c3d59, 0x0e7490, 0x38bdf8, 0xfde68a, 1);
    sky.fillRect(0, 0, 1050, 760);
    // 2. Pliosen (1050..2100): Cooling alpine slate-blue sky
    sky.fillGradientStyle(0x0b1f38, 0x1e3a5f, 0x60a5fa, 0xbae6fd, 1);
    sky.fillRect(1050, 0, 1050, 760);
    // 3. Pleistosen (2100..3150): Deep Ice Age glacial twilight sky
    sky.fillGradientStyle(0x061529, 0x0c3454, 0x38bdf8, 0xe0f2fe, 1);
    sky.fillRect(2100, 0, 1050, 760);
    // 4. Holosen (3150..4200): Warm golden-blue sunlit modern valley
    sky.fillGradientStyle(0x0369a1, 0x0ea5e9, 0x7dd3fc, 0xfef3c7, 1);
    sky.fillRect(3150, 0, 1050, 760);

    // Subtle atmospheric era transition tint
    this.skyOverlay = this.add
      .rectangle(640, 360, 1280, 720, 0xf59e0b, 0.05)
      .setScrollFactor(0)
      .setDepth(2)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Smooth scrolling organic mountain range parallax (switches texture smoothly per era!)
    this.farLayer = this.add
      .tileSprite(640, 445, 1340, 380, 'l2_miosen_far')
      .setScrollFactor(0)
      .setDepth(5);

    // Volumetric sunlight & glacial rays across all four eras
    this.addAtmosphericGodRays([380, 1460, 2540, 3620], 0xe0f2fe, 0.22);

    // Shimmering water / glacial melt inlets beneath chasms
    this.waterGfx = this.add.graphics().setDepth(13);

    // Drifting mist layers
    this.fogBandA = this.add
      .tileSprite(640, 560, 1340, 160, 'l1_fog_wisp')
      .setScrollFactor(0)
      .setDepth(14)
      .setAlpha(0.45);
    this.fogBandB = this.add
      .tileSprite(640, 680, 1340, 160, 'l1_fog_wisp')
      .setScrollFactor(0)
      .setDepth(42)
      .setAlpha(0.32);

    // Crisp snowfall strictly across the Pleistosen glacier zone (2100..3150)
    this.add
      .particles(0, 0, 'particle_snow', {
        x: { min: 2100, max: 3150 },
        y: -10,
        lifespan: 6200,
        speedY: { min: 55, max: 115 },
        speedX: { min: -36, max: 12 },
        scale: { start: 0.72, end: 0.25 },
        frequency: 48,
        quantity: 2,
      })
      .setDepth(39);

    // Atmospheric drifting motes across the world
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: 0, max: this.worldWidth },
        y: { min: 110, max: 600 },
        speedY: { min: -12, max: 8 },
        speedX: { min: -10, max: 14 },
        scale: { start: 0.36, end: 0 },
        alpha: { start: 0.45, end: 0 },
        lifespan: 4800,
        frequency: 165,
        tint: [0xfef3c7, 0xbae6fd, 0x99f6e4],
      })
      .setDepth(37);

    this.addForegroundSilhouettes([420, 1490, 2610, 3680]);
  }

  private buildFourEraTerrain(): void {
    const layout: PlatformSegment[] = [
      // ERA 1: MIOSEN (0 – 1050) — Lush terraced grassland ridges
      { x: 0, y: 565, w: 480, h: 205, theme: 'grass', glowColor: 0x34d399 },
      { x: 525, y: 520, w: 215, h: 250, theme: 'grass', glowColor: 0x10b981 },
      { x: 560, y: 408, w: 155, h: 34, theme: 'floating', glowColor: 0xfbbf24 }, // Secret Artifact #1 ledge
      { x: 785, y: 555, w: 220, h: 215, theme: 'grass', glowColor: 0x2dd4bf },

      // ERA 2: PLIOSEN (1050 – 2100) — Cooling dry steppe & emerging frost ledges
      { x: 1095, y: 555, w: 445, h: 215, theme: 'steppe', glowColor: 0x7dd3fc },
      { x: 1585, y: 515, w: 205, h: 255, theme: 'steppe', glowColor: 0xbae6fd },
      { x: 1615, y: 402, w: 155, h: 34, theme: 'floating', glowColor: 0x38bdf8 }, // Secret Artifact #2 ledge
      { x: 1835, y: 545, w: 220, h: 225, theme: 'ice', glowColor: 0x7dd3fc },

      // ERA 3: PLEISTOSEN (2100 – 3150) — Towering snow & ice tundra ledges
      { x: 2145, y: 555, w: 430, h: 215, theme: 'snow', glowColor: 0xbae6fd },
      { x: 2210, y: 432, w: 165, h: 34, theme: 'floating', glowColor: 0x60a5fa }, // Secret Artifact #3 ledge
      { x: 2615, y: 530, w: 265, h: 240, theme: 'ice', glowColor: 0xe0f2fe },
      { x: 2920, y: 550, w: 195, h: 220, theme: 'snow', glowColor: 0x38bdf8 },

      // ERA 4: HOLOSEN (3150 – 4200) — Sunlit emerald valley terraces
      { x: 3195, y: 555, w: 420, h: 215, theme: 'grass', glowColor: 0x34d399 },
      { x: 3655, y: 515, w: 545, h: 255, theme: 'grass', glowColor: 0xfbbf24 },
    ];

    this.renderSculptedPlatforms(layout, 20);
  }

  private buildFourEraLandmarksAndWildlife(): void {
    // --- ERA 1: MIOSEN ---
    this.add.image(155, 570, 'hd_tropical_tree').setOrigin(0.5, 0.94).setDepth(18).setScale(0.92);
    this.add.image(680, 524, 'hd_tropical_tree').setOrigin(0.5, 0.94).setDepth(18).setScale(0.84);
    this.add.image(330, 566, 'l1_prehistoric_fern').setOrigin(0.5, 0.9).setDepth(26);

    this.add.image(395, 567, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);
    this.registerDiscovery(
      'l2_miosen_info',
      395,
      530,
      'Periksa Stesen Kajian Zaman Miosen',
      () => {
        this.completeMission(0);
        this.showDialogue([
          {
            speaker: 'Catatan Sejarah',
            portrait: 'scroll',
            text: 'Selamat datang ke Zaman Miosen (23–5 juta tahun dahulu). Lihat padang rumput luas yang terbentang di sekelilingmu!',
            factHighlight: 'Miosen (23–5 juta tahun dahulu): Iklim bumi beransur-ansur menjadi lebih sejuk dan padang rumput semakin luas.',
          },
        ]);
      },
      115,
      0x10b981,
      [0]
    );
    this.placeRelic('art_2_miocene', 636, 405);
    this.createTimePortal(915, 554, 1215, 505, 'Masuk Portal Masa → Zaman Pliosen');

    // --- ERA 2: PLIOSEN ---
    this.createTimePortal(1155, 554, 835, 505, 'Portal Pulang ← Zaman Miosen', 0x38bdf8);
    this.add.image(1290, 558, 'hd_pine_tree').setOrigin(0.5, 0.94).setDepth(18).setScale(0.92);
    this.add.image(1740, 518, 'hd_pine_tree').setOrigin(0.5, 0.94).setDepth(18).setScale(0.96);

    this.add.image(1445, 556, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);
    this.registerDiscovery(
      'l2_pliosen_info',
      1445,
      520,
      'Periksa Stesen Kajian Zaman Pliosen',
      () => {
        this.completeMission(1);
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Udara terasa semakin dingin dan kering! Pada Zaman Pliosen (5–2.5 juta tahun dahulu), lapisan ais mula menebal di kawasan kutub.',
            factHighlight: 'Pliosen (5–2.5 juta tahun dahulu): Iklim semakin sejuk dan kering · Litupan ais di kawasan kutub bertambah.',
          },
        ]);
      },
      115,
      0x38bdf8,
      [1]
    );
    this.placeRelic('art_2_icecore', 1692, 400);
    this.createTimePortal(1955, 544, 2270, 505, 'Masuk Portal Masa → Zaman Pleistosen');

    // --- ERA 3: PLEISTOSEN ---
    this.createTimePortal(2195, 554, 1875, 500, 'Portal Pulang ← Zaman Pliosen', 0x38bdf8);
    this.add.image(2370, 557, 'hd_cave_shelter').setOrigin(0.5, 0.95).setDepth(22);
    this.add.image(2475, 556, 'hd_early_human').setOrigin(0.5, 0.95).setDepth(28);
    this.add.image(2845, 534, 'hd_pine_tree').setOrigin(0.5, 0.94).setDepth(18).setScale(0.95);

    this.mammoth = this.add
      .sprite(2720, 532, 'hd_mammoth_0')
      .setOrigin(0.5, 0.92)
      .setDepth(29);
    this.mammoth.play('hd-mammoth-walk');

    this.add.image(2805, 532, 'hd_smilodon').setOrigin(0.5, 0.92).setDepth(27);

    this.registerDiscovery(
      'l2_pleistosen_mammoth',
      2680,
      495,
      'Perhatikan Mamot Berbulu & Manusia Awal',
      () => {
        this.completeMission(2);
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Zaman Air Batu ialah tempoh suhu bumi sangat rendah sehingga litupan ais meliputi kawasan yang luas.',
            factHighlight: 'Zaman Air Batu ialah tempoh suhu bumi sangat rendah sehingga litupan ais meliputi kawasan yang luas.',
          },
          {
            speaker: 'Pemburu Awal',
            portrait: 'human',
            text: 'Pada Zaman Pleistosen, zaman glasial berlaku berulang kali. Kami hidup sezaman dengan mamot berbulu dan mula tersebar mencari makanan.',
            factHighlight: 'Pleistosen (2.5 juta–10,000 tahun dahulu): Zaman glasial berlaku berulang kali · Zaman Air Batu Akhir berlaku · Mamot berbulu hidup · Manusia awal tersebar.',
          },
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Ingat dua istilah penting: Zaman glasial ialah tempoh sejuk, manakala zaman interglasial ialah tempoh panas di antara zaman glasial!',
            factHighlight: 'Zaman Air Batu Akhir berakhir kira-kira 10,000 tahun dahulu.',
          },
        ]);
      },
      135,
      0x60a5fa,
      [2]
    );
    this.placeRelic('art_2_mammoth', 2292, 430);
    this.createTimePortal(3025, 548, 3310, 505, 'Masuk Portal Masa → Zaman Holosen');

    // --- ERA 4: HOLOSEN ---
    this.createTimePortal(3245, 554, 2945, 500, 'Portal Pulang ← Zaman Pleistosen', 0x38bdf8);
    this.add.image(3325, 558, 'hd_tropical_tree').setOrigin(0.5, 0.94).setDepth(18).setScale(0.95);
    this.add.image(3470, 557, 'hd_holosen_hut').setOrigin(0.5, 0.95).setDepth(23);
    this.add.image(3565, 556, 'hd_early_human').setOrigin(0.5, 0.95).setDepth(28).setFlipX(true);

    this.registerDiscovery(
      'l2_holosen_settlement',
      3500,
      515,
      'Temui Petempatan Awal Zaman Holosen',
      () => {
        this.completeMission(3);
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Suhu bumi telah meningkat! Ais mencair, aras laut meningkat dan banyak haiwan besar seperti mamot pupus. Manusia mula menetap dan bercucuk tanam.',
            factHighlight: 'Holosen (10,000 tahun dahulu hingga kini): Manusia hari ini hidup dalam tahap masa Holosen!',
          },
        ]);
      },
      125,
      0x2dd4bf,
      [3]
    );

    // Final M-P-P-H Chronology Research Station
    this.add.image(3825, 517, 'hd_research_station').setOrigin(0.5, 0.95).setDepth(24);
    this.registerDiscovery(
      'l2_mpph_gate',
      3825,
      480,
      'Aktifkan Stesen Kronologi M-P-P-H',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l2_mpph_timeline' });
      },
      120,
      0xf59e0b,
      [4]
    );
  }

  private createTimePortal(
    x: number,
    y: number,
    destX: number,
    destY: number,
    label: string,
    glowColor = 0x2dd4bf
  ): void {
    const portal = this.add.image(x, y - 62, 'hd_time_portal').setDepth(25).setScale(0.86);
    if (glowColor !== 0x2dd4bf) {
      portal.setTint(0x93c5fd);
    }
    this.portals.push(portal);

    this.registerDiscovery(
      `portal_${x}`,
      x,
      y - 30,
      label,
      () => {
        soundEngine.playPortal();
        this.cameras.main.flash(320, 125, 211, 252);
        this.player.x = destX;
        this.player.y = destY;
        this.vx = 0;
        this.vy = -80;
        this.lastSafePos = { x: destX, y: destY };
        this.spawnBurst(destX, destY - 24, glowColor);
      },
      92,
      glowColor
    );
  }

  protected override onChallengeSolved(type: string): void {
    if (type === 'l2_mpph_timeline') {
      this.completeMission(4);
      if (!this.cinematicActive) {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: this.crystalCollected
              ? 'Ulang kaji selesai! Urutan kronologi M-P-P-H (Miosen → Pliosen → Pleistosen → Holosen) tetap tepat sekali!'
              : 'Cemerlang! Urutan kronologi M-P-P-H (Miosen → Pliosen → Pleistosen → Holosen) tepat sekali! Ambil Kristal Masa di hadapanmu!',
            factHighlight: 'SP 2.1.2 dikuasai: 4 tahap Zaman Air Batu serta perbezaan zaman glasial dan interglasial.',
          },
        ]);
      }
    }
  }

  protected override getCrystalSpawnPosition(): { x: number; y: number } {
    return { x: 4045, y: 458 };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 40) * 0.001;
    this.elapsed += dt;

    // Parallax scrolling & mist animation
    const camX = this.cameras.main.scrollX;
    this.farLayer.tilePositionX = camX * 0.22;
    this.fogBandA.tilePositionX = camX * 0.58 + this.elapsed * 14;
    this.fogBandB.tilePositionX = camX * 1.06 - this.elapsed * 22;

    // Animated chasm water crests
    this.waterGfx.clear();
    const camLeft = Math.max(0, camX - 60);
    const camRight = Math.min(this.worldWidth, camX + 1360);
    this.waterGfx.fillStyle(0x0369a1, 0.8);
    this.waterGfx.fillRect(camLeft, 650, camRight - camLeft, 120);
    this.waterGfx.lineStyle(2, 0xbae6fd, 0.55);
    this.waterGfx.beginPath();
    for (let x = Math.floor(camLeft / 32) * 32; x <= camRight; x += 32) {
      const wy = 652 + Math.sin(x * 0.025 + this.elapsed * 2.6) * 3;
      if (x <= camLeft + 32) this.waterGfx.moveTo(x, wy);
      else this.waterGfx.lineTo(x, wy);
    }
    this.waterGfx.strokePath();

    // Animate Woolly Mammoth pacing gently across ice ledge
    if (this.mammoth) {
      this.mammoth.x = 2715 + Math.sin(this.elapsed * 0.55) * 44;
      this.mammoth.setFlipX(Math.cos(this.elapsed * 0.55) < 0);
    }

    // Subtle shimmer on chrono portals
    this.portals.forEach((p, idx) => {
      p.setScale(0.86 + Math.sin(this.elapsed * 2.6 + idx) * 0.045);
    });

    // Dynamic era atmosphere & parallax mountain switching
    let z = 'Zaman Miosen (23–5 Juta Tahun)';
    let eraKey = 'l2_miosen_far';
    let tint = 0xf59e0b;
    if (this.player.x >= 3150) {
      z = 'Zaman Holosen (10,000 Tahun – Kini)';
      eraKey = 'l2_holosen_far';
      tint = 0x2dd4bf;
    } else if (this.player.x >= 2100) {
      z = 'Zaman Pleistosen (2.5 Juta–10,000 Tahun)';
      eraKey = 'l2_pleistosen_far';
      tint = 0x38bdf8;
    } else if (this.player.x >= 1050) {
      z = 'Zaman Pliosen (5–2.5 Juta Tahun)';
      eraKey = 'l2_pliosen_far';
      tint = 0x60a5fa;
    }

    if (eraKey !== this.activeEraKey) {
      this.activeEraKey = eraKey;
      this.farLayer.setTexture(eraKey);
      this.skyOverlay.setFillStyle(tint, 0.07);
    }
    if (z !== this.currentZoneName) {
      this.currentZoneName = z;
      this.emitHudState();
    }

    this.updatePlatformerMovement(dt, delta);
  }
}
