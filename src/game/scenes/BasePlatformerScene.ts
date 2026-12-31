import Phaser from 'phaser';
import { ARTIFACTS, DialogueLine, LevelId, LEVELS } from '../../data/gameContent';
import { gameBus, VirtualInputState } from '../eventBus';
import { loadSaveData } from '../../systems/storage';
import { soundEngine } from '../../systems/audio';
import {
  animateArtifactToHud,
  animateCrystalToHud,
  createCompletedStationBadge,
  createNextMissionHighlight,
  createSubtlePendingMarker,
} from '../collectibleFeedback';

export type TerrainTheme =
  | 'grass'
  | 'steppe'
  | 'ice'
  | 'snow'
  | 'rock'
  | 'tropical'
  | 'sand'
  | 'floating';

export interface PlatformSegment {
  x: number;
  y: number;
  w: number;
  h: number;
  theme: TerrainTheme;
  glowColor?: number;
  active?: boolean;
}

export interface DiscoveryPoint {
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

export abstract class BasePlatformerScene extends Phaser.Scene {
  protected abstract levelId: LevelId;

  protected worldWidth = 3400;
  protected worldHeight = 760;

  // Consistent larger high-res animated Explorer across all levels
  protected player!: Phaser.GameObjects.Sprite;
  protected playerShadow!: Phaser.GameObjects.Ellipse;
  protected lanternLight!: Phaser.GameObjects.Arc;
  protected vx = 0;
  protected vy = 0;
  protected onGround = false;
  protected coyoteTimer = 0;
  protected jumpBufferTimer = 0;
  protected runHoldTimer = 0;
  protected facing = 1;
  protected lastSafePos = { x: 180, y: 500 };
  protected lastSavedCheckpointX = 180;

  protected platforms: PlatformSegment[] = [];
  protected spots: DiscoveryPoint[] = [];
  protected nearestSpot: DiscoveryPoint | null = null;
  protected lastPrompt = '';
  protected completedMissions = new Set<number>();
  protected collectedArtifacts = new Set<string>();
  protected crystalSpawned = false;
  protected crystalCollected = false;
  protected crystalSprite: Phaser.GameObjects.Image | null = null;
  protected crystalAura: Phaser.GameObjects.Arc | null = null;
  protected inputLocked = false;
  protected cinematicActive = false;
  protected currentZoneName = '';
  protected extraMetric = '';
  protected elapsed = 0;
  protected stepTimer = 0;

  // Inputs
  protected cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  protected keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
  };
  protected virtualInput: VirtualInputState = { dx: 0, dy: 0, interactPressed: false };
  private busUnsubs: Array<() => void> = [];

  protected initPlatformerBase(spawnX: number, spawnY: number): void {
    const save = loadSaveData();
    this.completedMissions = new Set(save.completedMissions[this.levelId] || []);
    this.collectedArtifacts = new Set(save.artifactsFound || []);
    this.crystalCollected = save.crystalsCollected.includes(this.levelId);
    this.crystalSpawned = false;
    this.crystalSprite = null;
    this.crystalAura = null;
    this.inputLocked = false;
    this.cinematicActive = false;
    this.spots = [];
    this.nearestSpot = null;
    this.lastPrompt = '';
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.runHoldTimer = 0;
    this.facing = 1;
    this.elapsed = 0;
    this.stepTimer = 0;
    this.virtualInput = { dx: 0, dy: 0, interactPressed: false };

    const savedCp = save.checkpoints?.[this.levelId];
    const startX =
      savedCp && savedCp.x >= 48 && savedCp.x <= this.worldWidth - 48
        ? savedCp.x
        : spawnX;
    const startY =
      savedCp && savedCp.y >= 80 && savedCp.y <= 640
        ? savedCp.y
        : spawnY;

    this.lastSafePos = { x: startX, y: startY };
    this.lastSavedCheckpointX = startX;

    // Consistent larger Explorer sprite (112x128 scaled 0.94 matching Level 1)
    this.playerShadow = this.add.ellipse(startX, startY + 4, 46, 12, 0x020617, 0.45).setDepth(27);
    this.lanternLight = this.add
      .circle(startX + 18, startY - 46, 92, 0xfbbf24, 0.13)
      .setDepth(29)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.player = this.add
      .sprite(startX, startY, 'hero_idle_0')
      .setOrigin(0.5, 0.94)
      .setDepth(32)
      .setScale(0.94);
    this.player.play('hero-idle');

    // Cinematic camera with smooth horizontal look-ahead
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setFollowOffset(-90, 48);
    this.cameras.main.fadeIn(450, 4, 12, 24);

    this.setupPlatformerInputsAndBus();

    // Only spawn the crystal on revisit if all missions are done AND the crystal has NOT been collected yet!
    const meta = LEVELS.find((l) => l.id === this.levelId)!;
    if (this.completedMissions.size >= meta.missionTitles.length && !this.crystalCollected) {
      this.spawnCrystalImmediate();
    }
  }

  protected renderSculptedPlatforms(layout: PlatformSegment[], depth = 20): Phaser.GameObjects.Graphics {
    this.platforms = layout;
    const g = this.add.graphics().setDepth(depth);

    const palette: Record<
      TerrainTheme,
      { body: number; strata: number; top: number; edge: number }
    > = {
      grass: { body: 0x3b2a1e, strata: 0x543c2a, top: 0x10b981, edge: 0x34d399 },
      steppe: { body: 0x453122, strata: 0x694932, top: 0xb47b47, edge: 0xfde68a },
      ice: { body: 0x133b5c, strata: 0x1d5b8a, top: 0x7dd3fc, edge: 0xe0f2fe },
      snow: { body: 0x263f59, strata: 0x3b5c7d, top: 0xe0f2fe, edge: 0xffffff },
      rock: { body: 0x1e293b, strata: 0x334155, top: 0x64748b, edge: 0x94a3b8 },
      tropical: { body: 0x2d241b, strata: 0x423526, top: 0x059669, edge: 0x34d399 },
      sand: { body: 0x57412b, strata: 0x785a3a, top: 0xd9a05b, edge: 0xfef3c7 },
      floating: { body: 0x1e293b, strata: 0x334155, top: 0x38bdf8, edge: 0xbae6fd },
    };

    layout.forEach((p) => {
      if (p.active === false) return;
      const c = palette[p.theme];

      if (p.theme === 'floating') {
        g.fillStyle(c.body, 1);
        g.beginPath();
        g.moveTo(p.x, p.y + 8);
        g.lineTo(p.x + p.w, p.y + 8);
        g.lineTo(p.x + p.w - 14, p.y + p.h);
        g.lineTo(p.x + p.w * 0.64, p.y + p.h + 15);
        g.lineTo(p.x + p.w * 0.34, p.y + p.h + 9);
        g.lineTo(p.x + 14, p.y + p.h);
        g.closePath();
        g.fillPath();
      } else {
        g.fillStyle(c.body, 1);
        g.beginPath();
        g.moveTo(p.x - 10, p.y + p.h);
        g.lineTo(p.x, p.y + 10);
        g.lineTo(p.x + p.w, p.y + 10);
        g.lineTo(p.x + p.w + 10, p.y + p.h);
        g.closePath();
        g.fillPath();

        // Organic geological strata bands
        g.fillStyle(c.strata, 0.55);
        for (let sy = p.y + 34; sy < p.y + p.h - 24; sy += 28) {
          g.fillRect(p.x + 8, sy, p.w - 16, 7);
        }
      }

      // Natural textured top cap
      g.fillStyle(c.top, 1);
      g.fillRoundedRect(p.x - 3, p.y - 2, p.w + 6, 15, 6);

      // Luminous sunlit rim line
      g.lineStyle(2.2, p.glowColor ?? c.edge, 0.72);
      g.lineBetween(p.x + 4, p.y, p.x + p.w - 4, p.y);
    });

    return g;
  }

  protected addAtmosphericGodRays(positions: number[], color = 0xe0f2fe, alpha = 0.24): void {
    positions.forEach((rx, idx) => {
      const ray = this.add
        .image(rx, 240, 'l1_god_ray')
        .setDepth(16)
        .setAlpha(alpha)
        .setTint(color)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: ray,
        alpha: { from: alpha * 0.55, to: alpha * 1.45 },
        duration: 2800 + idx * 450,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });
  }

  protected addForegroundSilhouettes(xs: number[], color = 0x030b14): void {
    const fgGfx = this.add.graphics().setDepth(44).setScrollFactor(1.14);
    fgGfx.fillStyle(color, 0.78);
    xs.forEach((fx) => {
      fgGfx.beginPath();
      fgGfx.moveTo(fx - 100, 760);
      const pts: Array<[number, number]> = [
        [fx - 78, 720],
        [fx - 46, 688],
        [fx - 12, 684],
        [fx + 18, 708],
        [fx + 52, 678],
        [fx + 84, 686],
        [fx + 116, 760],
      ];
      pts.forEach(([px, py]) => fgGfx.lineTo(px, py));
      fgGfx.closePath();
      fgGfx.fillPath();
    });
  }

  protected registerDiscovery(
    id: string,
    x: number,
    y: number,
    label: string,
    onInteract: () => void,
    radius = 115,
    glowHex = 0x38bdf8,
    missionIndices?: number[]
  ): DiscoveryPoint {
    // Non-mission spots (artifacts, portals, crystal) get a clean glowing beacon;
    // mission stations get state-driven markers via refreshMissionMarkers().
    let beacon: Phaser.GameObjects.Container | undefined;
    if (!missionIndices || missionIndices.length === 0) {
      beacon = this.add.container(x, y - 92).setDepth(38);
      const halo = this.add.circle(0, 0, 14, glowHex, 0.24);
      const core = this.add.circle(0, 0, 5.5, 0xfef9c3, 0.95);
      beacon.add([halo, core]);

      this.tweens.add({
        targets: beacon,
        y: y - 104,
        duration: 1350,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    const hitZone = this.add
      .zone(x, y - 28, Math.max(96, radius * 1.1), 130)
      .setInteractive({ useHandCursor: true })
      .setDepth(40);

    const spot: DiscoveryPoint = {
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
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y - 36, spot.x, spot.y);
      if (dist <= spot.radius + 95) {
        soundEngine.playInteract();
        spot.onInteract();
      } else {
        soundEngine.playClick();
        const target = spot.nextHighlight ?? spot.beacon;
        if (target) {
          this.tweens.add({
            targets: target,
            scale: { from: 1, to: 1.25 },
            duration: 240,
            yoyo: true,
          });
        }
      }
    });

    this.spots.push(spot);
    if (missionIndices && missionIndices.length > 0) {
      this.refreshMissionMarkers();
    }
    return spot;
  }

  /**
   * Synchronizes every learning station's visual marker with current progress:
   * - Completed stations: removes active mission beacon, shows green checkmark + "SELESAI", remains clickable for revision.
   * - Next incomplete mission: highlighted with pulsing "MISI AKTIF" guidance indicator.
   * - Later incomplete missions: understated subtle orb so only the active objective stands out.
   */
  protected refreshMissionMarkers(): void {
    const meta = LEVELS.find((l) => l.id === this.levelId);
    if (!meta) return;

    const nextMissionIdx = meta.missionTitles.findIndex((_, i) => !this.completedMissions.has(i));

    for (const spot of this.spots) {
      if (!spot.missionIndices || spot.missionIndices.length === 0) continue;

      const isDone = spot.missionIndices.every((idx) => this.completedMissions.has(idx));
      const isNext = !isDone && nextMissionIdx !== -1 && spot.missionIndices.includes(nextMissionIdx);

      if (isDone) {
        // Remove any active/pending mission markers
        if (spot.beacon) {
          spot.beacon.destroy();
          spot.beacon = undefined;
        }
        if (spot.nextHighlight) {
          spot.nextHighlight.destroy();
          spot.nextHighlight = undefined;
        }
        // Display clean green checkmark + SELESAI badge while keeping station open for revision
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

    // Immediately refresh active prompt label if player is standing next to a just-completed station
    if (this.nearestSpot && this.nearestSpot.enabled && this.nearestSpot.label !== this.lastPrompt) {
      this.lastPrompt = this.nearestSpot.label;
      gameBus.emit('INTERACT_PROMPT', { visible: true, label: this.lastPrompt });
    }
  }

  protected placeRelic(artifactId: string, x: number, y: number): void {
    // Check saved progress first — NEVER respawn previously collected artifacts!
    if (this.collectedArtifacts.has(artifactId) || loadSaveData().artifactsFound.includes(artifactId)) {
      this.collectedArtifacts.add(artifactId);
      return;
    }
    const item = ARTIFACTS.find((a) => a.id === artifactId);
    if (!item) return;

    const relicAura = this.add
      .circle(x, y - 22, 26, 0xfbbf24, 0.24)
      .setDepth(27)
      .setBlendMode(Phaser.BlendModes.ADD);

    const relic = this.add.image(x, y - 22, 'l1_glowing_relic').setDepth(28);
    this.tweens.add({
      targets: [relic, relicAura],
      y: y - 34,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const spot = this.registerDiscovery(
      `art_${artifactId}`,
      x,
      y,
      `Kumpul Artifak: ${item.name}`,
      () => {
        // Guard strictly against duplicate collection & duplicate rewards
        if (this.collectedArtifacts.has(artifactId) || !spot.enabled) return;
        this.collectedArtifacts.add(artifactId);

        const collectX = relic.x;
        const collectY = relic.y;

        // Immediately remove artifact, aura, floating marker, hit zone & interaction prompt
        spot.enabled = false;
        spot.beacon?.destroy();
        spot.beacon = undefined;
        spot.hitZone?.disableInteractive();
        spot.hitZone?.destroy();
        spot.hitZone = undefined;
        relic.destroy();
        relicAura.destroy();

        if (this.nearestSpot === spot) {
          this.nearestSpot = null;
        }
        this.lastPrompt = '';
        gameBus.emit('INTERACT_PROMPT', { visible: false, label: '' });

        // Sound, burst, fly-to-HUD animation, and immediate HUD + LocalStorage update
        soundEngine.playArtifact();
        this.spawnBurst(collectX, collectY, 0xfbbf24);
        animateArtifactToHud(this, collectX, collectY);
        gameBus.emit('ARTIFACT_COLLECTED', { artifactId });

        this.time.delayedCall(320, () => {
          this.showDialogue([
            {
              speaker: 'Catatan Sejarah',
              portrait: 'scroll',
              text: `Artifak ditemui: ${item.name} (${item.era}). ${item.summary}`,
              factHighlight: item.fact,
            },
          ]);
        });
      },
      92,
      0xfbbf24
    );
  }

  /**
   * Marks a mission complete. Returns true if newly completed, false if already completed (revision mode).
   * Prevents duplicate reward sounds or duplicate mission emissions on replay.
   */
  protected completeMission(missionIndex: number): boolean {
    const isNew = !this.completedMissions.has(missionIndex);
    if (isNew) {
      this.completedMissions.add(missionIndex);
      soundEngine.playSuccess();
      gameBus.emit('MISSION_COMPLETED', { levelId: this.levelId, missionIndex });
      this.recordCheckpoint(true);
    }
    this.refreshMissionMarkers();

    const meta = LEVELS.find((l) => l.id === this.levelId)!;
    if (
      this.completedMissions.size >= meta.missionTitles.length &&
      !this.crystalSpawned &&
      !this.crystalCollected
    ) {
      this.playCinematicCrystalDiscovery();
    }
    this.emitHudState();
    return isNew;
  }

  protected abstract getCrystalSpawnPosition(): { x: number; y: number };
  protected abstract onChallengeSolved(type: string): void;

  protected getCrystalDiscoveryAnnouncement(): DialogueLine[] {
    const meta = LEVELS.find((l) => l.id === this.levelId)!;
    return [
      {
        speaker: 'Prof. Dr. Maya',
        portrait: 'maya',
        text: `Hebat! Semua misi selesai dan ${meta.crystalName} kini muncul bersinar di penghujung laluan! Pergi dan ambil kristal itu!`,
        factHighlight: `${meta.standard}: ${meta.standardTitle}`,
      },
    ];
  }

  protected playCinematicCrystalDiscovery(): void {
    if (this.crystalSpawned || this.crystalCollected) return;
    this.crystalSpawned = true;
    this.cinematicActive = true;
    this.vx = 0;

    const meta = LEVELS.find((l) => l.id === this.levelId)!;
    const { x: cx, y: cy } = this.getCrystalSpawnPosition();

    this.cameras.main.stopFollow();
    this.cameras.main.pan(cx, cy - 30, 1050, 'Sine.easeInOut');
    soundEngine.playPortal();

    this.time.delayedCall(850, () => {
      const beam = this.add
        .rectangle(cx, 250, 74, 520, meta.crystalHex, 0)
        .setDepth(35)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: beam,
        alpha: 0.36,
        duration: 580,
        yoyo: true,
        hold: 750,
        onComplete: () => beam.destroy(),
      });

      this.cameras.main.flash(420, 186, 230, 253);
      this.spawnBurst(cx, cy, meta.crystalHex);
      this.spawnBurst(cx, cy, 0xfbbf24);
      soundEngine.playCrystalFanfare();

      this.crystalAura = this.add
        .circle(cx, cy - 14, 42, meta.crystalHex, 0.28)
        .setDepth(33)
        .setBlendMode(Phaser.BlendModes.ADD);

      const crystal = this.add.image(cx, cy + 50, `crystal_${this.levelId}`).setDepth(34).setScale(0.2);
      this.crystalSprite = crystal;

      this.tweens.add({
        targets: crystal,
        y: cy - 14,
        scale: 1.32,
        duration: 1050,
        ease: 'Back.easeOut',
        onComplete: () => {
          if (!crystal.active) return;
          this.tweens.add({
            targets: [crystal, this.crystalAura].filter(Boolean),
            y: cy - 28,
            duration: 1150,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        },
      });

      this.registerCrystalCollectHotspot(cx, cy + 20);
    });

    this.time.delayedCall(2600, () => {
      this.cinematicActive = false;
      this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
      this.showDialogue(this.getCrystalDiscoveryAnnouncement());
      this.emitHudState();
    });
  }

  protected spawnCrystalImmediate(): void {
    // Never respawn an already collected crystal!
    if (this.crystalSpawned || this.crystalCollected) return;
    this.crystalSpawned = true;
    const meta = LEVELS.find((l) => l.id === this.levelId)!;
    const { x: cx, y: cy } = this.getCrystalSpawnPosition();

    this.crystalAura = this.add
      .circle(cx, cy - 14, 42, meta.crystalHex, 0.28)
      .setDepth(33)
      .setBlendMode(Phaser.BlendModes.ADD);

    const crystal = this.add.image(cx, cy - 14, `crystal_${this.levelId}`).setDepth(34).setScale(1.28);
    this.crystalSprite = crystal;

    this.tweens.add({
      targets: [crystal, this.crystalAura],
      y: cy - 28,
      duration: 1150,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.registerCrystalCollectHotspot(cx, cy + 20);
  }

  private registerCrystalCollectHotspot(cx: number, cy: number): void {
    if (this.crystalCollected) return;
    const meta = LEVELS.find((l) => l.id === this.levelId)!;

    const spot = this.registerDiscovery(
      `crystal_reward_${this.levelId}`,
      cx,
      cy,
      `Ambil ${meta.crystalName}!`,
      () => {
        // Strictly prevent duplicate collection and duplicate rewards
        if (this.crystalCollected || !spot.enabled) return;
        this.crystalCollected = true;

        const spriteX = this.crystalSprite?.x ?? cx;
        const spriteY = this.crystalSprite?.y ?? cy - 18;

        // Immediately remove crystal, glow aura, floating beacon, hit zone & interaction prompt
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

        // Play celebratory sound, burst & fly-to-HUD animation, and update counter immediately
        soundEngine.playCrystalFanfare();
        this.spawnBurst(spriteX, spriteY, meta.crystalHex);
        this.spawnBurst(spriteX, spriteY, 0xfbbf24);
        animateCrystalToHud(this, spriteX, spriteY, `crystal_${this.levelId}`, meta.crystalHex);

        gameBus.emit('CRYSTAL_COLLECTED', { levelId: this.levelId });
        this.emitHudState();

        const nextMeta = LEVELS.find((l) => l.id === this.levelId + 1);
        const onCompleteId = this.levelId === 5 ? 'game_finale' : `level_complete_${this.levelId}`;

        this.time.delayedCall(520, () => {
          this.showDialogue(
            [
              {
                speaker: 'Prof. Dr. Maya',
                portrait: 'maya',
                text:
                  this.levelId === 5
                    ? `Syabas! ${meta.crystalName} melengkapkan kelima-lima Kristal Evolusi! Mesin Masa Purba kini bersedia membawa kita pulang!`
                    : `Tahniah! Kamu berjaya memperoleh ${meta.crystalName}! Bersedia untuk meneruskan ekspedisi ke ${nextMeta?.title}!`,
                factHighlight: `${meta.standard} (${meta.standardTitle}) berjaya dikuasai!`,
              },
            ],
            onCompleteId
          );
        });
      },
      125,
      meta.crystalHex
    );
  }

  protected spawnBurst(x: number, y: number, tint: number): void {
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

  protected spawnFootDust(x: number, y: number, count = 4): void {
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

  protected recordCheckpoint(force = false): void {
    const x = Math.round(this.lastSafePos.x);
    const y = Math.round(this.lastSafePos.y);
    if (!force && Math.abs(x - this.lastSavedCheckpointX) < 160) return;
    this.lastSavedCheckpointX = x;
    gameBus.emit('CHECKPOINT_UPDATED', { levelId: this.levelId, x, y });
  }

  protected showDialogue(lines: DialogueLine[], onCompleteId?: string): void {
    gameBus.emit('DIALOGUE_SHOW', { lines, onCompleteId });
  }

  protected emitHudState(): void {
    const meta = LEVELS.find((l) => l.id === this.levelId)!;
    const nextIdx = meta.missionTitles.findIndex((_, i) => !this.completedMissions.has(i));
    const objectiveText =
      nextIdx === -1
        ? this.crystalCollected
          ? `${meta.crystalName} terkumpul · Semua misi selesai`
          : `Ambil ${meta.crystalName} yang bersinar di penghujung laluan`
        : meta.missionTitles[nextIdx];

    gameBus.emit('HUD_UPDATE', {
      levelId: this.levelId,
      zoneName: this.currentZoneName || meta.subtitle,
      objectiveText,
      completedMissions: Array.from(this.completedMissions),
      totalMissions: meta.missionTitles.length,
      crystalReady: this.crystalSpawned && !this.crystalCollected,
      extraMetric: this.extraMetric || undefined,
    });
  }

  private setupPlatformerInputsAndBus(): void {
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
        this.onChallengeSolved(type);
      }),
      gameBus.on('PAUSE_STATE', ({ paused }) => {
        this.inputLocked = paused;
        if (paused) this.vx = 0;
      }),
    ];

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.busUnsubs.forEach((u) => u());
      this.busUnsubs = [];
      gameBus.emit('INTERACT_PROMPT', { visible: false, label: '' });
    });
  }

  protected tryInteract(): void {
    if (this.inputLocked || this.cinematicActive || !this.nearestSpot || !this.nearestSpot.enabled) return;
    soundEngine.playInteract();
    this.nearestSpot.onInteract();
  }

  protected updatePlatformerMovement(dt: number, deltaMs: number): void {
    if (this.inputLocked || this.cinematicActive) {
      this.player.play('hero-idle', true);
      if (this.lastPrompt !== '') {
        this.lastPrompt = '';
        gameBus.emit('INTERACT_PROMPT', { visible: false, label: '' });
      }
      return;
    }

    let moveX = this.virtualInput.dx;
    let sprintHeld = Math.abs(this.virtualInput.dx) > 0.85;

    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.A.isDown) moveX = -1;
      else if (this.cursors.right.isDown || this.keys.D.isDown) moveX = 1;

      if (this.keys.SHIFT.isDown) sprintHeld = true;

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.W) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.keys.SPACE)
      ) {
        this.jumpBufferTimer = 140;
      }

      if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
        this.tryInteract();
      }
    }

    if (Math.abs(moveX) > 0.15) {
      this.runHoldTimer += deltaMs;
      this.facing = moveX > 0 ? 1 : -1;
      this.player.setFlipX(this.facing < 0);
    } else {
      this.runHoldTimer = 0;
    }

    const isRunning = sprintHeld || this.runHoldTimer > 520;
    const maxSpeed = isRunning ? 335 : 225;
    const accel = this.onGround ? 1900 : 1250;
    const targetVx = moveX * maxSpeed;

    if (this.vx < targetVx) {
      this.vx = Math.min(targetVx, this.vx + accel * dt);
    } else if (this.vx > targetVx) {
      this.vx = Math.max(targetVx, this.vx - accel * dt);
    }

    if (this.onGround) this.coyoteTimer = 125;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - deltaMs);

    if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - deltaMs);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -610;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      soundEngine.playClick();
      this.spawnFootDust(this.player.x, this.player.y, 6);
    }

    // Gravity & platform landing sweep
    this.vy = Math.min(920, this.vy + 1480 * dt);
    const prevY = this.player.y;
    const wasOnGround = this.onGround;

    this.player.x = Phaser.Math.Clamp(this.player.x + this.vx * dt, 48, this.worldWidth - 48);
    this.player.y += this.vy * dt;

    this.onGround = false;
    const footHalfW = 16;
    for (const p of this.platforms) {
      if (p.active === false) continue;
      const withinX = this.player.x + footHalfW > p.x && this.player.x - footHalfW < p.x + p.w;
      if (withinX && this.vy >= 0 && prevY <= p.y + 18 && this.player.y >= p.y) {
        this.player.y = p.y;
        this.vy = 0;
        this.onGround = true;
        if (this.player.x > p.x + 28 && this.player.x < p.x + p.w - 28) {
          this.lastSafePos = { x: this.player.x, y: p.y - 4 };
          this.recordCheckpoint(false);
        }
        break;
      }
    }

    if (!wasOnGround && this.onGround) {
      this.spawnFootDust(this.player.x, this.player.y, 7);
      soundEngine.playStep();
    }

    // Safety chasm updraft so players can NEVER get trapped
    if (this.player.y > 700) {
      soundEngine.playPortal();
      this.spawnBurst(this.player.x, 660, 0x38bdf8);
      this.player.x = this.lastSafePos.x;
      this.player.y = this.lastSafePos.y - 30;
      this.vy = -220;
    }

    const targetOffsetX = this.facing > 0 ? -95 : 95;
    this.cameras.main.followOffset.x = Phaser.Math.Linear(
      this.cameras.main.followOffset.x,
      targetOffsetX,
      Math.min(1, 3.2 * dt)
    );

    // Smooth Idle / Walk / Run / Jump / Fall animations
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

    this.playerShadow.setPosition(this.player.x, this.player.y + 2);
    this.playerShadow.setAlpha(this.onGround ? 0.45 : 0.14);
    this.lanternLight.setPosition(this.player.x + this.facing * 20, this.player.y - 46);

    // Proximity discovery scanner
    let closest: DiscoveryPoint | null = null;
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
