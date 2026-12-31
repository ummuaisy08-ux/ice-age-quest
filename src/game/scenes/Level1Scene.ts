import Phaser from 'phaser';
import { ARTIFACTS, DialogueLine, INTRO_STORY, LevelId, LEVELS } from '../../data/gameContent';
import { gameBus, VirtualInputState } from '../eventBus';
import { soundEngine } from '../../systems/audio';
import { loadSaveData } from '../../systems/storage';
import { buildLevel1PainterlyAssets } from '../level1ArtBuilder';
import {
  animateArtifactToHud,
  animateCrystalToHud,
  createCompletedStationBadge,
  createNextMissionHighlight,
  createSubtlePendingMarker,
} from '../collectibleFeedback';

interface PlatformBox {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'basalt' | 'moss' | 'floating' | 'bridge' | 'summit';
  glowColor?: number;
  active?: boolean;
}

interface DiscoverySpot {
  id: string;
  x: number;
  y: number;
  radius: number;
  baseLabel: string;
  label: string;
  glowHex: number;
  enabled: boolean;
  missionIndices?: number[];
  beacon?: Phaser.GameObjects.Container;
  nextHighlight?: Phaser.GameObjects.Container;
  completedBadge?: Phaser.GameObjects.Container;
  hitZone?: Phaser.GameObjects.Zone;
  onInteract: () => void;
}

export class Level1Scene extends Phaser.Scene {
  private readonly levelId: LevelId = 1;
  private readonly worldWidth = 3840;
  private readonly worldHeight = 760;

  // Player platforming state
  private player!: Phaser.GameObjects.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private lanternLight!: Phaser.GameObjects.Arc;
  private vx = 0;
  private vy = 0;
  private onGround = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private runHoldTimer = 0;
  private facing = 1;
  private lastSafePos = { x: 170, y: 520 };
  private lastSavedCheckpointX = 170;

  // Parallax & animated world layers
  private earthLiveTex: Phaser.Textures.CanvasTexture | null = null;
  private earthSurfaceOffset = 0;
  private earthCloudOffset = 0;
  private earthRefreshTimer = 0;
  private farMountains!: Phaser.GameObjects.TileSprite;
  private midCliffs!: Phaser.GameObjects.TileSprite;
  private fogBandA!: Phaser.GameObjects.TileSprite;
  private fogBandB!: Phaser.GameObjects.TileSprite;
  private oceanGfx!: Phaser.GameObjects.Graphics;
  private eraTintOverlay!: Phaser.GameObjects.Rectangle;
  private driftingSlabs: Array<{ obj: Phaser.GameObjects.Graphics; baseX: number; amp: number; speed: number }> = [];
  private tectonicBridgeObj: Phaser.GameObjects.Container | null = null;
  private tectonicBridgePlatform!: PlatformBox;

  // Gameplay state
  private platforms: PlatformBox[] = [];
  private spots: DiscoverySpot[] = [];
  private nearestSpot: DiscoverySpot | null = null;
  private lastPrompt = '';
  private completedMissions = new Set<number>();
  private collectedArtifacts = new Set<string>();
  private crystalSpawned = false;
  private crystalCollected = false;
  private crystalSprite: Phaser.GameObjects.Image | null = null;
  private crystalAura: Phaser.GameObjects.Arc | null = null;
  private inputLocked = false;
  private cinematicActive = false;
  private currentZoneName = 'Kawah Pembentukan Bumi';
  private elapsed = 0;
  private stepTimer = 0;

  // Inputs
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
  };
  private virtualInput: VirtualInputState = { dx: 0, dy: 0, interactPressed: false };
  private busUnsubs: Array<() => void> = [];

  constructor() {
    super('Level1Scene');
  }

  public create(): void {
    buildLevel1PainterlyAssets(this);

    this.platforms = [];
    this.spots = [];
    this.driftingSlabs = [];
    this.nearestSpot = null;
    this.lastPrompt = '';
    this.crystalSpawned = false;
    this.inputLocked = false;
    this.cinematicActive = false;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.runHoldTimer = 0;
    this.facing = 1;
    this.elapsed = 0;
    this.stepTimer = 0;
    this.earthSurfaceOffset = 0;
    this.earthCloudOffset = 0;
    this.earthRefreshTimer = 0;
    this.currentZoneName = 'Kawah Pembentukan Bumi';
    this.tectonicBridgeObj = null;
    this.virtualInput = { dx: 0, dy: 0, interactPressed: false };

    const save = loadSaveData();
    this.completedMissions = new Set<number>(save.completedMissions[1] || []);
    this.collectedArtifacts = new Set<string>(save.artifactsFound || []);
    this.crystalCollected = save.crystalsCollected.includes(1);
    this.crystalSprite = null;
    this.crystalAura = null;

    const savedCp = save.checkpoints?.[1];
    const startX =
      savedCp && savedCp.x >= 48 && savedCp.x <= this.worldWidth - 48
        ? savedCp.x
        : 170;
    const startY =
      savedCp && savedCp.y >= 80 && savedCp.y <= 640
        ? savedCp.y
        : 520;
    this.lastSafePos = { x: startX, y: startY };
    this.lastSavedCheckpointX = startX;

    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.fadeIn(550, 4, 14, 26);

    this.buildParallaxCosmosAndEarth();
    this.buildTerrainAndPlatforms();
    this.buildEnvironmentalLandmarks();
    this.buildPlayerAndLighting(startX, startY);
    this.buildForegroundAtmosphere();
    this.setupInputsAndBus();

    // If Pangea split mission already done in save, raise tectonic bridge immediately
    if (this.completedMissions.has(2)) {
      this.activateTectonicBridge(true);
    }

    // Only spawn the crystal on reload if all missions are done AND crystal is NOT yet collected
    const meta = LEVELS[0];
    if (this.completedMissions.size >= meta.missionTitles.length && !this.crystalCollected) {
      this.spawnCrystalImmediate();
    }

    this.emitHudState();

    // Opening poetic narrative if starting fresh
    if (this.completedMissions.size === 0 && !savedCp) {
      this.time.delayedCall(550, () => {
        this.showDialogue([
          ...INTRO_STORY,
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Lihat langit kosmik di atasmu! Kita berada di permulaan sejarah Bumi — 4.6 bilion tahun yang lalu. Lompat merentasi tebing purba dan selidiki kawah meteorit di hadapan!',
            factHighlight: 'SP 2.1.1: Menyatakan perubahan dunia · Gunakan A/D untuk bergerak, W atau Ruang untuk melompat, Shift untuk berlari dan E untuk berinteraksi.',
          },
        ]);
      });
    }
  }

  private buildParallaxCosmosAndEarth(): void {
    // Layer 0: Deep Cosmic Nebula & Stars (fixed sky)
    this.add.image(640, 360, 'l1_nebula_sky').setScrollFactor(0).setDepth(0);

    // Dynamic atmospheric colour wash that shifts across geological periods
    this.eraTintOverlay = this.add
      .rectangle(640, 360, 1280, 720, 0xf97316, 0.08)
      .setScrollFactor(0)
      .setDepth(1)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Layer 1: Detailed Rotating Ancient Earth (WebGL + Canvas safe clipped 3D sphere compositor)
    const earthX = 875;
    const earthY = 195;
    if (this.textures.exists('l1_earth_live')) {
      this.earthLiveTex = this.textures.get('l1_earth_live') as Phaser.Textures.CanvasTexture;
    } else {
      this.earthLiveTex = this.textures.createCanvas('l1_earth_live', 380, 380);
    }
    this.earthSurfaceOffset = 0;
    this.earthCloudOffset = 0;
    this.earthRefreshTimer = 0;
    this.renderRotatingEarth();

    this.add
      .image(earthX, earthY, 'l1_earth_live')
      .setScrollFactor(0.06)
      .setDepth(3);

    // Layer 2: Organic Distant Volcanic Mountain Range (scrollFactor 0.20)
    this.farMountains = this.add
      .tileSprite(640, 465, 1340, 420, 'l1_far_mountains')
      .setScrollFactor(0)
      .setDepth(6);

    // Layer 3: Midground Sea Cliffs & Cascading Waterfalls (scrollFactor 0.42)
    this.midCliffs = this.add
      .tileSprite(640, 515, 1340, 400, 'l1_mid_cliffs')
      .setScrollFactor(0)
      .setDepth(9);

    // Layer 4: Drifting Continental Rock Slabs in Distant Panthalassa Ocean
    const slabDefs = [
      { x: 960, y: 540, w: 140, h: 42, amp: 24, speed: 0.45 },
      { x: 1620, y: 530, w: 190, h: 52, amp: 32, speed: 0.38 },
      { x: 2420, y: 525, w: 165, h: 48, amp: 28, speed: 0.5 },
      { x: 3150, y: 538, w: 150, h: 44, amp: 22, speed: 0.42 },
    ];
    slabDefs.forEach((s) => {
      const g = this.add.graphics().setDepth(11).setScrollFactor(0.68);
      g.fillStyle(0x0f2d42, 0.92);
      g.beginPath();
      g.moveTo(0, s.h);
      g.lineTo(s.w * 0.14, s.h * 0.28);
      g.lineTo(s.w * 0.46, 0);
      g.lineTo(s.w * 0.82, s.h * 0.2);
      g.lineTo(s.w, s.h);
      g.closePath();
      g.fillPath();
      g.lineStyle(2, 0x38bdf8, 0.28);
      g.lineBetween(s.w * 0.14, s.h * 0.28, s.w * 0.46, 0);
      g.setPosition(s.x, s.y);
      this.driftingSlabs.push({ obj: g, baseX: s.x, amp: s.amp, speed: s.speed });
    });

    // Animated Panthalassa Ocean surface & shimmering wave crests
    this.oceanGfx = this.add.graphics().setDepth(13);

    // Translucent drifting mist ribbons over Panthalassa
    this.fogBandA = this.add
      .tileSprite(640, 565, 1340, 160, 'l1_fog_wisp')
      .setScrollFactor(0)
      .setDepth(14)
      .setAlpha(0.55);
  }

  private buildTerrainAndPlatforms(): void {
    // Rich multi-elevation natural terrain segments (with real chasms, ledges, cavern & summit!)
    const layout: PlatformBox[] = [
      // Zone 1: Primordial Basalt Plateau (Formation of Earth)
      { x: 0, y: 580, w: 690, h: 200, kind: 'basalt', glowColor: 0xf97316, active: true },
      // Jumpable volcanic stepping ledge holding Secret Artifact #1 (Meteorite)
      { x: 245, y: 458, w: 175, h: 36, kind: 'floating', glowColor: 0xf59e0b, active: true },
      // Basalt bridge stepping up to Pangea Shoreline
      { x: 755, y: 535, w: 180, h: 245, kind: 'basalt', glowColor: 0x38bdf8, active: true },

      // Zone 2: Emerald Pangea Shoreline overlooking Panthalassa
      { x: 990, y: 565, w: 670, h: 215, kind: 'moss', glowColor: 0x2dd4bf, active: true },
      // Elevated coastal overhang (holds Secret Artifact #2)
      { x: 1365, y: 445, w: 185, h: 36, kind: 'floating', glowColor: 0x2dd4bf, active: true },

      // Zone 3: Tectonic Rift Cliff (Laurasia & Gondwana split point)
      { x: 1715, y: 535, w: 330, h: 245, kind: 'basalt', glowColor: 0xf59e0b, active: true },

      // Interactive Tectonic Energy Bridge (rises across the chasm once Pangea is split!)
      // Even before solving, players can jump via stepping stones OR solve the split to bridge cleanly!
      { x: 2065, y: 515, w: 225, h: 28, kind: 'bridge', glowColor: 0x2dd4bf, active: false },

      // Zone 4: Drifting Continental Stepping-Stones & Subterranean Fossil Shelf
      { x: 2120, y: 590, w: 120, h: 32, kind: 'floating', glowColor: 0x38bdf8, active: true },
      { x: 2320, y: 555, w: 240, h: 225, kind: 'moss', glowColor: 0x10b981, active: true },
      // Floating continental rock islands leading to Continent Compass Station
      { x: 2575, y: 480, w: 260, h: 44, kind: 'floating', glowColor: 0x34d399, active: true },
      // Lower Fossil Cave Niche beneath the floating continent (holds Secret Artifact #3!)
      { x: 2610, y: 630, w: 260, h: 150, kind: 'basalt', glowColor: 0xf59e0b, active: true },
      { x: 2885, y: 545, w: 210, h: 235, kind: 'moss', glowColor: 0x2dd4bf, active: true },

      // Zone 5: Ascending Puncak Penemuan Bumi (Geological Discovery Summit)
      { x: 3145, y: 505, w: 695, h: 275, kind: 'summit', glowColor: 0x38bdf8, active: true },
    ];

    this.platforms = layout;
    this.tectonicBridgePlatform = layout.find((p) => p.kind === 'bridge')!;

    // Render every natural sculpted rock cliff with organic jagged sides, strata layers & moss/ice caps
    const terrainGfx = this.add.graphics().setDepth(20);

    layout.forEach((p) => {
      if (p.kind === 'bridge') {
        this.createTectonicBridgeVisual(p);
        return;
      }

      if (p.kind === 'floating') {
        // Sculpted tapering floating rock slab with glowing underside veins
        terrainGfx.fillStyle(0x1e293b, 1);
        terrainGfx.beginPath();
        terrainGfx.moveTo(p.x, p.y + 8);
        terrainGfx.lineTo(p.x + p.w, p.y + 8);
        terrainGfx.lineTo(p.x + p.w - 18, p.y + p.h + 10);
        terrainGfx.lineTo(p.x + p.w * 0.55, p.y + p.h + 22);
        terrainGfx.lineTo(p.x + 22, p.y + p.h + 8);
        terrainGfx.closePath();
        terrainGfx.fillPath();

        // Moss / mineral top crust
        terrainGfx.fillStyle(p.glowColor === 0xf59e0b ? 0x78350f : 0x059669, 1);
        terrainGfx.fillRoundedRect(p.x - 2, p.y, p.w + 4, 12, 5);

        // Rim highlight & subtle glowing crystal veins
        terrainGfx.lineStyle(2, p.glowColor ?? 0x38bdf8, 0.55);
        terrainGfx.lineBetween(p.x + 12, p.y + 2, p.x + p.w - 12, p.y + 2);
        terrainGfx.lineBetween(p.x + p.w * 0.35, p.y + 18, p.x + p.w * 0.52, p.y + p.h + 12);
        return;
      }

      // Main deep cliff mass with stratified painterly rock layers
      terrainGfx.fillStyle(0x0b1929, 1);
      terrainGfx.fillRect(p.x, p.y + 12, p.w, p.h);

      // Rock strata diagonal shading
      terrainGfx.fillStyle(0x152c42, 0.92);
      for (let sx = p.x; sx < p.x + p.w - 28; sx += 58) {
        const drop = 26 + ((sx * 17) % 34);
        terrainGfx.beginPath();
        terrainGfx.moveTo(sx, p.y + 12);
        terrainGfx.lineTo(sx + 48, p.y + 12);
        terrainGfx.lineTo(sx + 36, p.y + 12 + drop);
        terrainGfx.lineTo(sx + 6, p.y + 12 + drop * 0.75);
        terrainGfx.closePath();
        terrainGfx.fillPath();
      }

      // Organic cragged top cap (basalt volcanic / lush ancient moss / crystalline summit)
      const capColor =
        p.kind === 'moss' ? 0x065f46 : p.kind === 'summit' ? 0x1e3a5f : 0x334155;
      const topHighlight =
        p.kind === 'moss' ? 0x10b981 : p.kind === 'summit' ? 0x7dd3fc : 0x64748b;

      terrainGfx.fillStyle(capColor, 1);
      terrainGfx.fillRoundedRect(p.x - 4, p.y, p.w + 8, 18, 6);
      terrainGfx.fillStyle(topHighlight, 0.85);
      terrainGfx.fillRoundedRect(p.x - 2, p.y, p.w + 4, 6, 3);

      // Glowing subterranean tectonic mineral seams
      terrainGfx.lineStyle(2, p.glowColor ?? 0x38bdf8, 0.32);
      for (let vx = p.x + 40; vx < p.x + p.w - 40; vx += 145) {
        terrainGfx.beginPath();
        terrainGfx.moveTo(vx, p.y + 22);
        terrainGfx.lineTo(vx + 22, p.y + 62);
        terrainGfx.lineTo(vx + 8, p.y + 112);
        terrainGfx.strokePath();
      }
    });

    // Organic prehistoric ferns & flora along cliff edges
    const fernSpots = [
      { x: 110, y: 582, s: 0.75 },
      { x: 635, y: 582, s: 0.85 },
      { x: 1035, y: 567, s: 1.05 },
      { x: 1320, y: 567, s: 0.92 },
      { x: 1595, y: 567, s: 1.0 },
      { x: 2370, y: 557, s: 0.95 },
      { x: 2940, y: 547, s: 0.9 },
      { x: 3210, y: 507, s: 0.85 },
      { x: 3740, y: 507, s: 1.0 },
    ];
    fernSpots.forEach((f) => {
      this.add.image(f.x, f.y, 'l1_prehistoric_fern').setOrigin(0.5, 0.92).setScale(f.s).setDepth(22);
    });
  }

  private createTectonicBridgeVisual(p: PlatformBox): void {
    const container = this.add.container(p.x + p.w / 2, p.y + 65).setDepth(19).setAlpha(0.18);
    const gfx = this.add.graphics();
    gfx.fillStyle(0x0f2942, 0.95);
    gfx.fillRoundedRect(-p.w / 2, -10, p.w, 22, 6);
    gfx.lineStyle(2.5, 0x2dd4bf, 0.9);
    gfx.strokeRoundedRect(-p.w / 2, -10, p.w, 22, 6);
    // Runic bridge stepping glow lines
    for (let rx = -p.w / 2 + 24; rx < p.w / 2 - 16; rx += 32) {
      gfx.fillStyle(0x7dd3fc, 0.75);
      gfx.fillRect(rx, -4, 14, 4);
    }
    container.add(gfx);
    this.tectonicBridgeObj = container;
  }

  private activateTectonicBridge(instant = false): void {
    this.tectonicBridgePlatform.active = true;
    if (!this.tectonicBridgeObj) return;
    if (instant) {
      this.tectonicBridgeObj.setY(this.tectonicBridgePlatform.y + 10).setAlpha(1);
    } else {
      this.cameras.main.shake(380, 0.006);
      this.tweens.add({
        targets: this.tectonicBridgeObj,
        y: this.tectonicBridgePlatform.y + 10,
        alpha: 1,
        duration: 950,
        ease: 'Cubic.easeOut',
      });
      this.spawnBurst(this.tectonicBridgePlatform.x + 110, this.tectonicBridgePlatform.y, 0x2dd4bf);
    }
  }

  private buildEnvironmentalLandmarks(): void {
    // 1. Primordial Meteorite Crater (4.6 Billion Years & Evolusi)
    this.add.image(495, 582, 'l1_landmark_meteor').setOrigin(0.5, 0.88).setDepth(24);
    // Subtle rising volcanic ember particles from meteorite crater
    this.add
      .particles(495, 530, 'l1_soft_mote', {
        x: { min: -42, max: 42 },
        speedY: { min: -45, max: -18 },
        speedX: { min: -12, max: 12 },
        scale: { start: 0.45, end: 0 },
        alpha: { start: 0.85, end: 0 },
        lifespan: 2200,
        frequency: 110,
        tint: [0xfb923c, 0xfde68a, 0xf97316],
      })
      .setDepth(25);

    this.registerDiscovery(
      'l1_m0_earth',
      495,
      545,
      'Periksa Kawah Meteorit Purba',
      () => {
        this.completeMission(0);
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Batu meteorit yang masih berbara ini membuktikan kita berada pada era awal kosmos! Bumi dianggarkan terbentuk kira-kira 4.6 bilion tahun dahulu.',
            factHighlight: 'Bumi terbentuk kira-kira 4.6 bilion tahun dahulu. Evolusi bermaksud perubahan secara beransur-ansur.',
          },
          {
            speaker: 'Penjelajah Muda',
            portrait: 'explorer',
            text: 'Hebatnya! Jadi planet Bumi berubah sedikit demi sedikit melalui proses evolusi sebelum membentuk daratan dan lautan!',
          },
        ]);
      },
      115,
      0xf97316,
      [0]
    );

    // 2. Ancient Pangea Shoreline Stone Arch overlooking Panthalassa
    this.add.image(1185, 567, 'l1_landmark_pangea_arch').setOrigin(0.5, 0.96).setDepth(24);
    this.registerDiscovery(
      'l1_m1_pangea',
      1185,
      525,
      'Selidiki Gerbang Batu Pangea & Panthalassa',
      () => {
        this.completeMission(1);
        this.showDialogue([
          {
            speaker: 'Catatan Sejarah',
            portrait: 'scroll',
            text: 'Pandang lautan luas di hadapan tebing ini! Pada jutaan tahun dahulu, seluruh daratan Bumi bercantum menjadi satu benua raksasa bernama Pangea.',
            factHighlight: 'Pangea ialah satu benua besar yang dikelilingi oleh lautan luas bernama Panthalassa.',
          },
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: 'Teruskan perjalanan ke Rekahan Tektonik di timur untuk menyaksikan Pangea berpecah kepada dua daratan utama!',
          },
        ]);
      },
      115,
      0x2dd4bf,
      [1]
    );

    // 3. Tectonic Fault Rift Totem (Laurasia & Gondwana interactive split)
    this.add.image(1900, 537, 'l1_landmark_tectonic_rift').setOrigin(0.5, 0.96).setDepth(24);
    this.registerDiscovery(
      'l1_m2_split',
      1900,
      495,
      'Aktifkan Rekahan Tektonik Pangea',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l1_pangea_split' });
      },
      115,
      0xf59e0b,
      [2]
    );

    // 4. Geological Continent Compass on the Floating Continental Island (Seven Continents)
    this.add.image(2705, 482, 'l1_landmark_astrolabe').setOrigin(0.5, 0.96).setDepth(24);
    this.registerDiscovery(
      'l1_m3_continents',
      2705,
      440,
      'Laraskan Kompas Tujuh Benua',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l1_seven_continents' });
      },
      115,
      0x10b981,
      [3]
    );

    // 5. Four-Aspect Geological Discovery Station at Puncak Penemuan Bumi
    this.add.image(3360, 507, 'l1_landmark_discovery_station').setOrigin(0.5, 0.96).setDepth(24);
    this.registerDiscovery(
      'l1_m4_aspects',
      3360,
      465,
      'Kaji Stesen Empat Aspek Perubahan Dunia',
      () => {
        gameBus.emit('OPEN_CHALLENGE', { type: 'l1_four_aspects' });
      },
      125,
      0x38bdf8,
      [4]
    );

    // 3 Hidden Exploration Artifacts tucked on scenic ledges & in the fossil cavern!
    this.placeRelic('art_1_meteor', 332, 430);
    this.placeRelic('art_1_pangea', 1455, 418);
    this.placeRelic('art_1_fern', 2740, 602);
  }

  private registerDiscovery(
    id: string,
    x: number,
    y: number,
    label: string,
    onInteract: () => void,
    radius = 110,
    glowHex = 0x38bdf8,
    missionIndices?: number[]
  ): DiscoverySpot {
    let beacon: Phaser.GameObjects.Container | undefined;
    if (!missionIndices || missionIndices.length === 0) {
      beacon = this.add.container(x, y - 92).setDepth(38);
      const halo = this.add.circle(0, 0, 14, glowHex, 0.24);
      const core = this.add.circle(0, 0, 5.5, 0xfef9c3, 0.95);
      beacon.add([halo, core]);

      this.tweens.add({
        targets: beacon,
        y: y - 104,
        duration: 1300,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    const hitZone = this.add
      .zone(x, y - 20, radius * 1.35, radius * 1.45)
      .setInteractive({ useHandCursor: true })
      .setDepth(39);

    const spot: DiscoverySpot = {
      id,
      x,
      y,
      radius,
      baseLabel: label,
      label,
      glowHex,
      enabled: true,
      missionIndices,
      beacon,
      hitZone,
      onInteract,
    };

    hitZone.on('pointerdown', () => {
      if (this.inputLocked || this.cinematicActive || !spot.enabled) return;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
      if (dist <= radius * 2.1) {
        soundEngine.playInteract();
        spot.onInteract();
      }
    });

    this.spots.push(spot);
    if (missionIndices && missionIndices.length > 0) {
      this.refreshMissionMarkers();
    }
    return spot;
  }

  private refreshMissionMarkers(): void {
    const meta = LEVELS[0];
    const nextMissionIdx = meta.missionTitles.findIndex((_, i) => !this.completedMissions.has(i));

    for (const spot of this.spots) {
      if (!spot.missionIndices || spot.missionIndices.length === 0) continue;

      const isDone = spot.missionIndices.every((idx) => this.completedMissions.has(idx));
      const isNext = !isDone && nextMissionIdx !== -1 && spot.missionIndices.includes(nextMissionIdx);

      if (isDone) {
        if (spot.beacon) {
          spot.beacon.destroy();
          spot.beacon = undefined;
        }
        if (spot.nextHighlight) {
          spot.nextHighlight.destroy();
          spot.nextHighlight = undefined;
        }
        if (!spot.completedBadge) {
          spot.completedBadge = createCompletedStationBadge(this, spot.x, spot.y);
        }
        spot.label = `Ulang Kaji: ${spot.baseLabel}`;
      } else if (isNext) {
        if (spot.completedBadge) {
          spot.completedBadge.destroy();
          spot.completedBadge = undefined;
        }
        if (spot.beacon) {
          spot.beacon.destroy();
          spot.beacon = undefined;
        }
        if (!spot.nextHighlight) {
          spot.nextHighlight = createNextMissionHighlight(this, spot.x, spot.y, spot.glowHex);
        }
        spot.label = spot.baseLabel;
      } else {
        if (spot.completedBadge) {
          spot.completedBadge.destroy();
          spot.completedBadge = undefined;
        }
        if (spot.nextHighlight) {
          spot.nextHighlight.destroy();
          spot.nextHighlight = undefined;
        }
        if (!spot.beacon) {
          spot.beacon = createSubtlePendingMarker(this, spot.x, spot.y, spot.glowHex);
        }
        spot.label = spot.baseLabel;
      }
    }

    if (this.nearestSpot && this.nearestSpot.enabled && this.nearestSpot.label !== this.lastPrompt) {
      this.lastPrompt = this.nearestSpot.label;
      gameBus.emit('INTERACT_PROMPT', { visible: true, label: this.lastPrompt });
    }
  }

  private placeRelic(artifactId: string, x: number, y: number): void {
    // Never respawn previously collected artifacts!
    if (this.collectedArtifacts.has(artifactId) || loadSaveData().artifactsFound.includes(artifactId)) {
      this.collectedArtifacts.add(artifactId);
      return;
    }
    const artifact = ARTIFACTS.find((a) => a.id === artifactId);
    if (!artifact) return;

    const relicAura = this.add
      .circle(x, y, 25, 0xfbbf24, 0.24)
      .setDepth(27)
      .setBlendMode(Phaser.BlendModes.ADD);

    const img = this.add.image(x, y, 'l1_glowing_relic').setDepth(28).setScale(0.88);
    this.tweens.add({
      targets: [img, relicAura],
      y: y - 10,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const spot = this.registerDiscovery(
      `relic_${artifactId}`,
      x,
      y,
      `Kumpul Artifak: ${artifact.name}`,
      () => {
        if (this.collectedArtifacts.has(artifactId) || !spot.enabled) return;
        this.collectedArtifacts.add(artifactId);

        const collectX = img.x;
        const collectY = img.y;

        // Immediately remove artifact, glow, floating marker, hit zone & interaction prompt
        spot.enabled = false;
        spot.beacon?.destroy();
        spot.beacon = undefined;
        spot.hitZone?.disableInteractive();
        spot.hitZone?.destroy();
        spot.hitZone = undefined;
        img.destroy();
        relicAura.destroy();

        if (this.nearestSpot === spot) {
          this.nearestSpot = null;
        }
        this.lastPrompt = '';
        gameBus.emit('INTERACT_PROMPT', { visible: false, label: '' });

        soundEngine.playArtifact();
        this.spawnBurst(collectX, collectY, 0xfbbf24);
        animateArtifactToHud(this, collectX, collectY);
        gameBus.emit('ARTIFACT_COLLECTED', { artifactId });

        this.time.delayedCall(320, () => {
          this.showDialogue([
            {
              speaker: 'Catatan Sejarah',
              portrait: 'scroll',
              text: `Artifak purba ditemui: ${artifact.name} (${artifact.era}). ${artifact.summary}`,
              factHighlight: artifact.fact,
            },
          ]);
        });
      },
      90,
      0xfbbf24
    );
  }

  private buildPlayerAndLighting(startX: number, startY: number): void {
    this.playerShadow = this.add.ellipse(startX, startY + 2, 46, 12, 0x020617, 0.45).setDepth(29);

    this.lanternLight = this.add
      .circle(startX + 15, startY - 46, 88, 0xfbbf24, 0.12)
      .setDepth(31)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.player = this.add
      .sprite(startX, startY, 'hero_idle_0')
      .setOrigin(0.5, 0.88)
      .setScale(1.06)
      .setDepth(32);
    this.player.play('hero-idle');

    // Smooth cinematic camera with gentle horizontal look-ahead
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setFollowOffset(-90, 55);
  }

  private buildForegroundAtmosphere(): void {
    // Volumetric diagonal god-rays illuminating key landmarks
    const rayXs = [480, 1185, 1900, 2705, 3360, 3580];
    rayXs.forEach((rx, idx) => {
      const ray = this.add
        .image(rx, 240, 'l1_god_ray')
        .setDepth(36)
        .setAlpha(idx >= 4 ? 0.65 : 0.42)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: ray,
        alpha: idx >= 4 ? 0.92 : 0.6,
        duration: 2800 + idx * 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // Floating atmospheric starlight & mist motes drifting across the whole world
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: 0, max: this.worldWidth },
        y: { min: 90, max: 620 },
        speedY: { min: -14, max: 8 },
        speedX: { min: -12, max: 16 },
        scale: { start: 0.42, end: 0 },
        alpha: { start: 0.55, end: 0 },
        lifespan: 5200,
        frequency: 140,
        tint: [0xbae6fd, 0x99f6e4, 0xfef3c7],
      })
      .setDepth(37);

    // Lower foreground drifting mist band (slightly faster parallax for cinematic depth)
    this.fogBandB = this.add
      .tileSprite(640, 675, 1340, 160, 'l1_fog_wisp')
      .setScrollFactor(0)
      .setDepth(42)
      .setAlpha(0.36);

    // Dark foreground parallax silhouette rocks & prehistoric fern mounds sliding past the camera bottom edge
    const fgGfx = this.add.graphics().setDepth(44).setScrollFactor(1.15);
    fgGfx.fillStyle(0x030b14, 0.82);
    [340, 1280, 2240, 3260, 4120].forEach((fx) => {
      fgGfx.beginPath();
      fgGfx.moveTo(fx - 105, 760);
      const pts: Array<[number, number]> = [
        [fx - 82, 718],
        [fx - 52, 684],
        [fx - 20, 678],
        [fx + 14, 704],
        [fx + 44, 672],
        [fx + 76, 676],
        [fx + 106, 716],
        [fx + 128, 760],
      ];
      pts.forEach(([px, py]) => fgGfx.lineTo(px, py));
      fgGfx.closePath();
      fgGfx.fillPath();
    });
  }

  private setupInputsAndBus(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        SHIFT: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      };
    }

    this.busUnsubs.forEach((u) => u());
    this.busUnsubs = [
      gameBus.on('SET_VIRTUAL_INPUT', (v) => {
        this.virtualInput = v;
        if (v.dy < -0.65) {
          this.jumpBufferTimer = 140;
        }
      }),
      gameBus.on('TRIGGER_JUMP', () => {
        if (!this.inputLocked && !this.cinematicActive) {
          this.jumpBufferTimer = 140;
        }
      }),
      gameBus.on('TRIGGER_INTERACT', () => this.tryInteract()),
      gameBus.on('DIALOGUE_SHOW', () => {
        this.inputLocked = true;
        this.vx = 0;
      }),
      gameBus.on('DIALOGUE_FINISHED', () => {
        this.inputLocked = false;
      }),
      gameBus.on('OPEN_CHALLENGE', () => {
        this.inputLocked = true;
        this.vx = 0;
      }),
      gameBus.on('CHALLENGE_CLOSED', () => {
        this.inputLocked = false;
      }),
      gameBus.on('CHALLENGE_SOLVED', ({ type }) => {
        this.inputLocked = false;
        this.handleChallengeSolved(type);
      }),
      gameBus.on('PAUSE_STATE', ({ paused }) => {
        this.inputLocked = paused;
      }),
    ];

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.busUnsubs.forEach((u) => u());
      this.busUnsubs = [];
      gameBus.emit('INTERACT_PROMPT', { visible: false, label: '' });
    });
  }

  private handleChallengeSolved(type: string): void {
    if (type === 'l1_pangea_split') {
      const isNew = this.completeMission(2);
      if (isNew) {
        this.activateTectonicBridge(false);
      }
      this.showDialogue([
        {
          speaker: 'Prof. Dr. Maya',
          portrait: 'maya',
          text: 'Lihat jambatan tektonik yang menghubungkan benua ini! Pangea telah berpecah kepada Laurasia di bahagian utara dan Gondwana di bahagian selatan.',
          factHighlight: 'Laurasia → Amerika Utara, Eropah, sebahagian besar Asia · Gondwana → Afrika, Amerika Selatan, Antartika, Australia.',
        },
      ]);
    } else if (type === 'l1_seven_continents') {
      this.completeMission(3);
      this.showDialogue([
        {
          speaker: 'Catatan Sejarah',
          portrait: 'scroll',
          text: 'Pergerakan kerak bumi secara beransur-ansur telah memisahkan daratan purba lalu membentuk tujuh benua moden hari ini!',
          factHighlight: 'Tujuh benua: Asia, Afrika, Amerika Utara, Amerika Selatan, Antartika, Eropah dan Australia.',
        },
      ]);
    } else if (type === 'l1_four_aspects') {
      this.completeMission(4);
      if (!this.crystalSpawned && !this.crystalCollected) {
        this.playCinematicCrystalDiscovery();
      } else {
        this.showDialogue([
          {
            speaker: 'Prof. Dr. Maya',
            portrait: 'maya',
            text: this.crystalCollected
              ? 'Ulang kaji selesai! Keempat-empat aspek perubahan dunia telah kamu kuasai sepenuhnya.'
              : 'Keempat-empat aspek perubahan dunia telah diaktifkan! Kristal Evolusi kini tersedia di Puncak Penemuan Bumi!',
            factHighlight: 'Perubahan dunia melibatkan bentuk muka bumi, iklim, aras laut dan hidupan.',
          },
        ]);
      }
    }
  }

  private completeMission(missionIndex: number): boolean {
    const isNew = !this.completedMissions.has(missionIndex);
    if (isNew) {
      this.completedMissions.add(missionIndex);
      soundEngine.playSuccess();
      gameBus.emit('MISSION_COMPLETED', { levelId: this.levelId, missionIndex });
      this.recordCheckpoint(true);
    }
    this.refreshMissionMarkers();

    const meta = LEVELS[0];
    if (
      this.completedMissions.size >= meta.missionTitles.length &&
      !this.crystalSpawned &&
      !this.crystalCollected &&
      missionIndex !== 4
    ) {
      this.playCinematicCrystalDiscovery();
    }
    this.emitHudState();
    return isNew;
  }

  /** Dramatic Indie-Adventure Crystal Discovery Sequence */
  private playCinematicCrystalDiscovery(): void {
    if (this.crystalSpawned || this.crystalCollected) return;
    this.crystalSpawned = true;
    this.cinematicActive = true;
    this.vx = 0;

    const cx = 3590;
    const cy = 445;

    // 1. Pan camera smoothly to the Summit Crystal Discovery Site
    this.cameras.main.stopFollow();
    this.cameras.main.pan(cx, cy - 30, 1100, 'Sine.easeInOut');
    soundEngine.playPortal();

    // 2. Descend bright light beam over the discovery site
    this.time.delayedCall(900, () => {
      const beam = this.add
        .rectangle(cx, 250, 74, 520, 0x38bdf8, 0)
        .setDepth(35)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: beam,
        alpha: 0.35,
        duration: 600,
        yoyo: true,
        hold: 800,
        onComplete: () => beam.destroy(),
      });

      this.cameras.main.flash(450, 186, 230, 253);
      this.spawnBurst(cx, cy, 0x38bdf8);
      this.spawnBurst(cx, cy, 0xfbbf24);
      soundEngine.playCrystalFanfare();

      this.crystalAura = this.add
        .circle(cx, cy - 12, 42, 0x38bdf8, 0.28)
        .setDepth(33)
        .setBlendMode(Phaser.BlendModes.ADD);

      // Rise the glowing Kristal Evolusi out of the summit stone!
      const crystal = this.add.image(cx, cy + 55, 'crystal_1').setDepth(34).setScale(0.2);
      this.crystalSprite = crystal;

      this.tweens.add({
        targets: crystal,
        y: cy - 12,
        scale: 1.32,
        duration: 1100,
        ease: 'Back.easeOut',
        onComplete: () => {
          if (!crystal.active) return;
          this.tweens.add({
            targets: [crystal, this.crystalAura].filter(Boolean),
            y: cy - 26,
            duration: 1150,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        },
      });

      this.registerCrystalCollectHotspot(cx, cy + 25);
    });

    // 3. Glide camera back to Explorer and deliver triumphant discovery line
    this.time.delayedCall(2750, () => {
      this.cinematicActive = false;
      this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
      this.showDialogue([
        {
          speaker: 'Prof. Dr. Maya',
          portrait: 'maya',
          text: 'Lihat penemuan itu! Pancaran tenaga telah mendedahkan Kristal Evolusi di Puncak Penemuan Bumi! Pergi dan ambil kristal pertama kita!',
          factHighlight: 'Perubahan dunia melibatkan bentuk muka bumi, iklim, aras laut dan hidupan.',
        },
      ]);
      this.emitHudState();
    });
  }

  private spawnCrystalImmediate(): void {
    // Never respawn an already collected crystal!
    if (this.crystalSpawned || this.crystalCollected) return;
    this.crystalSpawned = true;
    const cx = 3590;
    const cy = 445;

    this.crystalAura = this.add
      .circle(cx, cy - 12, 42, 0x38bdf8, 0.28)
      .setDepth(33)
      .setBlendMode(Phaser.BlendModes.ADD);

    const crystal = this.add.image(cx, cy - 12, 'crystal_1').setDepth(34).setScale(1.28);
    this.crystalSprite = crystal;

    this.tweens.add({
      targets: [crystal, this.crystalAura],
      y: cy - 26,
      duration: 1150,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.registerCrystalCollectHotspot(cx, cy + 25);
  }

  private registerCrystalCollectHotspot(cx: number, cy: number): void {
    if (this.crystalCollected) return;
    const meta = LEVELS[0];
    const spot = this.registerDiscovery(
      'crystal_reward_1',
      cx,
      cy,
      `Ambil ${meta.crystalName}!`,
      () => {
        if (this.crystalCollected || !spot.enabled) return;
        this.crystalCollected = true;

        const spriteX = this.crystalSprite?.x ?? cx;
        const spriteY = this.crystalSprite?.y ?? cy - 18;

        // Immediately remove crystal, aura, beacon, hit zone & interaction prompt
        spot.enabled = false;
        spot.beacon?.destroy();
        spot.beacon = undefined;
        spot.hitZone?.disableInteractive();
        spot.hitZone?.destroy();
        spot.hitZone = undefined;

        this.crystalSprite?.destroy();
        this.crystalSprite = null;
        this.crystalAura?.destroy();
        this.crystalAura = null;

        if (this.nearestSpot === spot) {
          this.nearestSpot = null;
        }
        this.lastPrompt = '';
        gameBus.emit('INTERACT_PROMPT', { visible: false, label: '' });

        soundEngine.playCrystalFanfare();
        this.spawnBurst(spriteX, spriteY, meta.crystalHex);
        this.spawnBurst(spriteX, spriteY, 0xfbbf24);
        animateCrystalToHud(this, spriteX, spriteY, 'crystal_1', meta.crystalHex);

        gameBus.emit('CRYSTAL_COLLECTED', { levelId: 1 });
        this.emitHudState();

        this.time.delayedCall(520, () => {
          this.showDialogue(
            [
              {
                speaker: 'Prof. Dr. Maya',
                portrait: 'maya',
                text: 'Tahniah! Kamu berjaya memperoleh Kristal Evolusi! Bersedia untuk meneruskan pengembaraan ke Level 2: Pengembaraan Rentas Masa!',
                factHighlight: 'SP 2.1.1 (Menyatakan perubahan dunia) berjaya dikuasai!',
              },
            ],
            'level_complete_1'
          );
        });
      },
      125,
      meta.crystalHex
    );
  }

  private spawnBurst(x: number, y: number, tint: number): void {
    const emitter = this.add.particles(x, y, 'l1_soft_mote', {
      speed: { min: 55, max: 195 },
      scale: { start: 0.9, end: 0 },
      lifespan: 820,
      tint,
      emitting: false,
    });
    emitter.setDepth(45);
    emitter.explode(24);
    this.time.delayedCall(950, () => emitter.destroy());
  }

  private spawnFootDust(x: number, y: number, count = 4): void {
    const dust = this.add.particles(x, y, 'l1_soft_mote', {
      speedX: { min: -45, max: 45 },
      speedY: { min: -35, max: -8 },
      scale: { start: 0.42, end: 0 },
      alpha: { start: 0.55, end: 0 },
      lifespan: 420,
      tint: 0xbae6fd,
      emitting: false,
    });
    dust.setDepth(30);
    dust.explode(count);
    this.time.delayedCall(500, () => dust.destroy());
  }

  private recordCheckpoint(force = false): void {
    const x = Math.round(this.lastSafePos.x);
    const y = Math.round(this.lastSafePos.y);
    if (!force && Math.abs(x - this.lastSavedCheckpointX) < 160) return;
    this.lastSavedCheckpointX = x;
    gameBus.emit('CHECKPOINT_UPDATED', { levelId: this.levelId, x, y });
  }

  private showDialogue(lines: DialogueLine[], onCompleteId?: string): void {
    gameBus.emit('DIALOGUE_SHOW', { lines, onCompleteId });
  }

  private emitHudState(): void {
    const meta = LEVELS[0];
    const nextIdx = meta.missionTitles.findIndex((_, i) => !this.completedMissions.has(i));
    const objectiveText =
      nextIdx === -1
        ? this.crystalCollected
          ? 'Kristal Evolusi terkumpul · Semua misi selesai'
          : 'Ambil Kristal Evolusi yang bersinar di Puncak Penemuan Bumi'
        : meta.missionTitles[nextIdx];

    gameBus.emit('HUD_UPDATE', {
      levelId: 1,
      zoneName: this.currentZoneName,
      objectiveText,
      completedMissions: Array.from(this.completedMissions),
      totalMissions: meta.missionTitles.length,
      crystalReady: this.crystalSpawned && !this.crystalCollected,
      extraMetric: '4.6 Bilion Tahun · SP 2.1.1',
    });
  }

  private tryInteract(): void {
    if (this.inputLocked || this.cinematicActive || !this.nearestSpot) return;
    soundEngine.playInteract();
    this.nearestSpot.onInteract();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 40) * 0.001;
    this.elapsed += dt;

    // 1. Animate Rotating Ancient Earth & Drifting Clouds (~28fps crisp sphere refresh)
    this.earthSurfaceOffset = (this.earthSurfaceOffset + 14 * dt) % 720;
    this.earthCloudOffset = (this.earthCloudOffset + 23 * dt) % 720;
    this.earthRefreshTimer += delta;
    if (this.earthRefreshTimer >= 36) {
      this.earthRefreshTimer = 0;
      this.renderRotatingEarth();
    }

    // 2. Parallax scrolling tied smoothly to camera scrollX
    const camX = this.cameras.main.scrollX;
    if (this.farMountains) this.farMountains.tilePositionX = camX * 0.18;
    if (this.midCliffs) this.midCliffs.tilePositionX = camX * 0.42;
    if (this.fogBandA) this.fogBandA.tilePositionX = camX * 0.62 + this.elapsed * 16;
    if (this.fogBandB) this.fogBandB.tilePositionX = camX * 1.08 - this.elapsed * 24;

    // 3. Drifting continental slabs & shimmering Panthalassa Ocean waves
    this.driftingSlabs.forEach((s) => {
      s.obj.x = s.baseX + Math.sin(this.elapsed * s.speed) * s.amp;
    });
    this.redrawAnimatedOcean();

    // 4. Dynamic geological atmosphere tint transitions as player journeys east
    this.updateGeologicalAtmosphere();

    // 5. Player Platforming Physics & Animations
    this.updatePlayerPhysics(dt, delta);
  }

  private renderRotatingEarth(): void {
    if (!this.earthLiveTex) return;
    const ctx = this.earthLiveTex.context;
    const surfaceSrc = this.textures.get('l1_earth_surface_strip')?.getSourceImage() as HTMLCanvasElement | undefined;
    const cloudsSrc = this.textures.get('l1_earth_clouds_strip')?.getSourceImage() as HTMLCanvasElement | undefined;
    const shadingSrc = this.textures.get('l1_earth_shading_ring')?.getSourceImage() as HTMLCanvasElement | undefined;
    if (!surfaceSrc || !cloudsSrc || !shadingSrc) return;

    ctx.clearRect(0, 0, 380, 380);
    ctx.save();
    ctx.beginPath();
    ctx.arc(190, 190, 148, 0, Math.PI * 2);
    ctx.clip();

    const sx = ((this.earthSurfaceOffset % 720) + 720) % 720;
    ctx.drawImage(surfaceSrc, -sx, 30);
    ctx.drawImage(surfaceSrc, 720 - sx, 30);

    const cx = ((this.earthCloudOffset % 720) + 720) % 720;
    ctx.globalAlpha = 0.78;
    ctx.drawImage(cloudsSrc, -cx, 30);
    ctx.drawImage(cloudsSrc, 720 - cx, 30);
    ctx.globalAlpha = 1;
    ctx.restore();

    // Overlay 3D terminator shadow, sunlit highlight, and glowing turquoise outer atmosphere
    ctx.drawImage(shadingSrc, 0, 0);
    this.earthLiveTex.refresh();
  }

  private redrawAnimatedOcean(): void {
    this.oceanGfx.clear();
    const camLeft = Math.max(0, this.cameras.main.scrollX - 80);
    const camRight = Math.min(this.worldWidth, this.cameras.main.scrollX + 1380);

    // Deep Panthalassa shimmering water band across chasms
    this.oceanGfx.fillStyle(0x0369a1, 0.85);
    this.oceanGfx.fillRect(camLeft, 648, camRight - camLeft, 130);
    this.oceanGfx.fillStyle(0x0284c7, 0.55);
    this.oceanGfx.fillRect(camLeft, 648, camRight - camLeft, 28);

    // Animated glistening crest lines
    this.oceanGfx.lineStyle(2.2, 0x7dd3fc, 0.65);
    this.oceanGfx.beginPath();
    for (let x = Math.floor(camLeft / 32) * 32; x <= camRight; x += 32) {
      const waveY = 650 + Math.sin(x * 0.025 + this.elapsed * 2.8) * 3.5;
      if (x <= camLeft + 32) this.oceanGfx.moveTo(x, waveY);
      else this.oceanGfx.lineTo(x, waveY);
    }
    this.oceanGfx.strokePath();
  }

  private updateGeologicalAtmosphere(): void {
    const px = this.player.x;
    let tint = 0xf97316; // Primordial ember cosmos
    let alpha = 0.08;
    let zone = 'Kawah Pembentukan Bumi (4.6 Bilion Tahun)';

    if (px > 3080) {
      tint = 0x38bdf8;
      alpha = 0.11;
      zone = 'Puncak Penemuan Bumi';
    } else if (px > 2240) {
      tint = 0x10b981;
      alpha = 0.09;
      zone = 'Kepulauan Benua Terapung';
    } else if (px > 1680) {
      tint = 0xf59e0b;
      alpha = 0.11;
      zone = 'Rekahan Tektonik Laurasia & Gondwana';
    } else if (px > 940) {
      tint = 0x2dd4bf;
      alpha = 0.09;
      zone = 'Pesisir Pangea & Lautan Panthalassa';
    }

    this.eraTintOverlay.setFillStyle(tint, alpha);
    if (zone !== this.currentZoneName) {
      this.currentZoneName = zone;
      this.emitHudState();
    }
  }

  private updatePlayerPhysics(dt: number, deltaMs: number): void {
    if (this.inputLocked || this.cinematicActive) {
      this.player.play('hero-idle', true);
      if (this.lastPrompt !== '') {
        this.lastPrompt = '';
        gameBus.emit('INTERACT_PROMPT', { visible: false, label: '' });
      }
      return;
    }

    // Horizontal Input (Keyboard + Virtual Joystick)
    let moveX = this.virtualInput.dx;
    let sprintHeld = Math.abs(this.virtualInput.dx) > 0.85;

    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.A.isDown) moveX = -1;
      else if (this.cursors.right.isDown || this.keys.D.isDown) moveX = 1;

      if (this.keys.SHIFT.isDown) sprintHeld = true;

      if (
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.keys.W) ||
        Phaser.Input.Keyboard.JustDown(this.keys.SPACE)
      ) {
        this.jumpBufferTimer = 140;
      }

      if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
        this.tryInteract();
      }
    }

    if (Math.abs(moveX) > 0.1) {
      this.facing = moveX < 0 ? -1 : 1;
      this.player.setFlipX(this.facing < 0);
      this.runHoldTimer += deltaMs;
    } else {
      this.runHoldTimer = 0;
    }

    const isRunning = Math.abs(moveX) > 0.1 && (sprintHeld || this.runHoldTimer > 650);
    const targetSpeed = Math.abs(moveX) > 0.1 ? moveX * (isRunning ? 345 : 235) : 0;

    // Smooth indie-platformer acceleration & friction
    const accel = this.onGround ? 12 : 7;
    this.vx = Phaser.Math.Linear(this.vx, targetSpeed, Math.min(1, accel * dt));

    // Coyote time & Jump buffer
    if (this.onGround) this.coyoteTimer = 125;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - deltaMs);

    if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - deltaMs);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -595;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      soundEngine.playStep();
      this.spawnFootDust(this.player.x, this.player.y, 6);
    }

    // Gravity
    const prevY = this.player.y;
    const wasOnGround = this.onGround;
    this.vy = Math.min(820, this.vy + 1480 * dt);

    // Apply movement
    this.player.x = Phaser.Math.Clamp(this.player.x + this.vx * dt, 44, this.worldWidth - 44);
    this.player.y += this.vy * dt;

    // Resolve one-way / solid cliff top collisions
    this.onGround = false;
    const footHalfW = 16;
    for (const p of this.platforms) {
      if (p.active === false) continue;
      const withinX = this.player.x + footHalfW > p.x && this.player.x - footHalfW < p.x + p.w;
      if (withinX && this.vy >= 0 && prevY <= p.y + 18 && this.player.y >= p.y) {
        this.player.y = p.y;
        this.vy = 0;
        this.onGround = true;
        // Record safe ledge spot (not near edge)
        if (this.player.x > p.x + 28 && this.player.x < p.x + p.w - 28) {
          this.lastSafePos = { x: this.player.x, y: p.y - 4 };
          this.recordCheckpoint(false);
        }
        break;
      }
    }

    // Soft landing dust puff
    if (!wasOnGround && this.onGround) {
      this.spawnFootDust(this.player.x, this.player.y, 7);
      soundEngine.playStep();
    }

    // Chasm safety updraft (player can NEVER get trapped or die unfairly!)
    if (this.player.y > 700) {
      soundEngine.playPortal();
      this.spawnBurst(this.player.x, 660, 0x38bdf8);
      this.player.x = this.lastSafePos.x;
      this.player.y = this.lastSafePos.y - 30;
      this.vy = -220;
    }

    // Smooth camera look-ahead toward facing direction
    const targetOffsetX = this.facing > 0 ? -95 : 95;
    this.cameras.main.followOffset.x = Phaser.Math.Linear(
      this.cameras.main.followOffset.x,
      targetOffsetX,
      Math.min(1, 3.2 * dt)
    );

    // Character Animations (Idle, Walk, Run, Jump, Fall)
    if (!this.onGround) {
      this.player.play(this.vy < 0 ? 'hero-jump' : 'hero-fall', true);
    } else if (Math.abs(this.vx) > 250) {
      this.player.play('hero-run', true);
      this.stepTimer += deltaMs;
      if (this.stepTimer > 230) {
        this.stepTimer = 0;
        soundEngine.playStep();
        this.spawnFootDust(this.player.x - this.facing * 12, this.player.y, 3);
      }
    } else if (Math.abs(this.vx) > 26) {
      this.player.play('hero-walk', true);
      this.stepTimer += deltaMs;
      if (this.stepTimer > 340) {
        this.stepTimer = 0;
        soundEngine.playStep();
      }
    } else {
      this.player.play('hero-idle', true);
    }

    // Ground shadow & warm lantern light tracking
    this.playerShadow.setPosition(this.player.x, this.player.y + 2);
    this.playerShadow.setAlpha(this.onGround ? 0.45 : 0.14);
    this.lanternLight.setPosition(this.player.x + this.facing * 20, this.player.y - 46);

    // Scan nearby environmental landmarks
    let closest: DiscoverySpot | null = null;
    let closestDist = Infinity;
    for (const s of this.spots) {
      if (!s.enabled) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y - 36, s.x, s.y);
      if (d <= s.radius && d < closestDist) {
        closest = s;
        closestDist = d;
      }
    }
    this.nearestSpot = closest;

    const promptText = closest ? closest.label : '';
    if (promptText !== this.lastPrompt) {
      this.lastPrompt = promptText;
      gameBus.emit('INTERACT_PROMPT', { visible: Boolean(closest), label: promptText });
    }
  }
}
