import Phaser from 'phaser';

/**
 * Shared visual feedback helpers for collectibles (crystals & artifacts)
 * and learning station state markers across ALL 5 levels.
 */

export function createCompletedStationBadge(
  scene: Phaser.Scene,
  x: number,
  y: number
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y - 92).setDepth(38);

  const bg = scene.add.graphics();
  bg.fillStyle(0x064e3b, 0.92);
  bg.fillRoundedRect(-46, -13, 92, 26, 7);
  bg.lineStyle(1.8, 0x34d399, 0.95);
  bg.strokeRoundedRect(-46, -13, 92, 26, 7);

  // Crisp vector checkmark
  const check = scene.add.graphics();
  check.lineStyle(2.6, 0x6ee7b7, 1);
  check.beginPath();
  check.moveTo(-34, 0);
  check.lineTo(-29, 5);
  check.lineTo(-20, -5);
  check.strokePath();

  const label = scene.add
    .text(-13, 0, 'SELESAI', {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ecfdf5',
    })
    .setOrigin(0, 0.5);

  container.add([bg, check, label]);
  return container;
}

export function createNextMissionHighlight(
  scene: Phaser.Scene,
  x: number,
  y: number,
  glowHex: number
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y - 102).setDepth(39);

  // Outer pulsing guidance ring
  const ring = scene.add.circle(0, 2, 22, glowHex, 0.2);
  ring.setStrokeStyle(2, 0xfde68a, 0.85);
  scene.tweens.add({
    targets: ring,
    scale: { from: 0.88, to: 1.38 },
    alpha: { from: 0.65, to: 0.12 },
    duration: 1150,
    repeat: -1,
    ease: 'Sine.easeOut',
  });

  // Compact active objective banner + downward chevron
  const tagBg = scene.add.graphics();
  tagBg.fillStyle(0x091c30, 0.94);
  tagBg.fillRoundedRect(-44, -22, 88, 22, 6);
  tagBg.lineStyle(1.8, 0xfbbf24, 0.95);
  tagBg.strokeRoundedRect(-44, -22, 88, 22, 6);

  // Downward pointer triangle
  tagBg.fillStyle(0xfbbf24, 1);
  tagBg.beginPath();
  tagBg.moveTo(-6, 1);
  tagBg.lineTo(6, 1);
  tagBg.lineTo(0, 9);
  tagBg.closePath();
  tagBg.fillPath();

  const txt = scene.add
    .text(0, -11, 'MISI AKTIF', {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#fde68a',
    })
    .setOrigin(0.5);

  const core = scene.add.circle(0, 15, 5.5, 0xfef08a, 0.98);

  container.add([ring, tagBg, txt, core]);

  scene.tweens.add({
    targets: container,
    y: y - 114,
    duration: 950,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  return container;
}

export function createSubtlePendingMarker(
  scene: Phaser.Scene,
  x: number,
  y: number,
  glowHex: number
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y - 90).setDepth(37);
  const halo = scene.add.circle(0, 0, 11, glowHex, 0.18);
  const core = scene.add.circle(0, 0, 4.2, 0xe0f2fe, 0.8);
  container.add([halo, core]);

  scene.tweens.add({
    targets: container,
    y: y - 98,
    duration: 1550,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  return container;
}

/**
 * Satisfying screen-space flight animation sending a newly collected crystal
 * directly toward the top-right HUD Crystal counter.
 */
export function animateCrystalToHud(
  scene: Phaser.Scene,
  worldX: number,
  worldY: number,
  textureKey: string,
  crystalHex: number,
  onArrive?: () => void
): void {
  const cam = scene.cameras.main;
  const startX = Phaser.Math.Clamp(worldX - cam.scrollX, 80, cam.width - 80);
  const startY = Phaser.Math.Clamp(worldY - cam.scrollY, 80, cam.height - 80);

  // Target aligns with the top-right HUD Crystal slots
  const targetX = cam.width - 315;
  const targetY = 36;

  const halo = scene.add
    .circle(startX, startY, 34, crystalHex, 0.48)
    .setScrollFactor(0)
    .setDepth(64)
    .setBlendMode(Phaser.BlendModes.ADD);

  const flyingCrystal = scene.add
    .image(startX, startY, textureKey)
    .setScrollFactor(0)
    .setDepth(65)
    .setScale(1.28);

  const trail = scene.add
    .particles(0, 0, 'l1_soft_mote', {
      follow: flyingCrystal,
      lifespan: 460,
      speed: { min: 14, max: 52 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 0.88, end: 0 },
      frequency: 28,
      tint: [crystalHex, 0xfef08a, 0xffffff],
    })
    .setScrollFactor(0)
    .setDepth(63);

  // Stage 1: Joyful lift & scale pop
  scene.tweens.add({
    targets: [flyingCrystal, halo],
    y: startY - 56,
    scale: 1.62,
    duration: 240,
    ease: 'Back.easeOut',
    onComplete: () => {
      // Stage 2: Smooth glide to the HUD Crystal counter
      scene.tweens.add({
        targets: flyingCrystal,
        x: targetX,
        y: targetY,
        scale: 0.42,
        angle: 360,
        duration: 620,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          trail.stop();
          const arrivalBurst = scene.add
            .particles(targetX, targetY, 'l1_soft_mote', {
              speed: { min: 35, max: 120 },
              scale: { start: 0.72, end: 0 },
              lifespan: 480,
              tint: [crystalHex, 0xfbbf24],
              emitting: false,
            })
            .setScrollFactor(0)
            .setDepth(66);
          arrivalBurst.explode(16);

          flyingCrystal.destroy();
          halo.destroy();
          scene.time.delayedCall(520, () => {
            trail.destroy();
            arrivalBurst.destroy();
          });
          onArrive?.();
        },
      });
      scene.tweens.add({
        targets: halo,
        x: targetX,
        y: targetY,
        scale: 0.35,
        alpha: 0,
        duration: 620,
        ease: 'Cubic.easeInOut',
      });
    },
  });
}

/**
 * Satisfying screen-space flight animation sending a newly collected artifact
 * directly toward the top-right HUD Artifact counter.
 */
export function animateArtifactToHud(
  scene: Phaser.Scene,
  worldX: number,
  worldY: number,
  onArrive?: () => void
): void {
  const cam = scene.cameras.main;
  const startX = Phaser.Math.Clamp(worldX - cam.scrollX, 70, cam.width - 70);
  const startY = Phaser.Math.Clamp(worldY - cam.scrollY, 70, cam.height - 70);

  // Target aligns with the top-right HUD Artifact button
  const targetX = cam.width - 215;
  const targetY = 36;

  const halo = scene.add
    .circle(startX, startY, 24, 0xfbbf24, 0.45)
    .setScrollFactor(0)
    .setDepth(64)
    .setBlendMode(Phaser.BlendModes.ADD);

  const flyingRelic = scene.add
    .image(startX, startY, 'l1_glowing_relic')
    .setScrollFactor(0)
    .setDepth(65)
    .setScale(0.95);

  const trail = scene.add
    .particles(0, 0, 'l1_soft_mote', {
      follow: flyingRelic,
      lifespan: 380,
      speed: { min: 10, max: 40 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.85, end: 0 },
      frequency: 34,
      tint: [0xfbbf24, 0xfef3c7],
    })
    .setScrollFactor(0)
    .setDepth(63);

  scene.tweens.add({
    targets: [flyingRelic, halo],
    y: startY - 40,
    scale: 1.32,
    duration: 200,
    ease: 'Back.easeOut',
    onComplete: () => {
      scene.tweens.add({
        targets: flyingRelic,
        x: targetX,
        y: targetY,
        scale: 0.34,
        angle: 270,
        duration: 540,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          trail.stop();
          const burst = scene.add
            .particles(targetX, targetY, 'l1_soft_mote', {
              speed: { min: 30, max: 95 },
              scale: { start: 0.6, end: 0 },
              lifespan: 420,
              tint: 0xfbbf24,
              emitting: false,
            })
            .setScrollFactor(0)
            .setDepth(66);
          burst.explode(12);

          flyingRelic.destroy();
          halo.destroy();
          scene.time.delayedCall(480, () => {
            trail.destroy();
            burst.destroy();
          });
          onArrive?.();
        },
      });
      scene.tweens.add({
        targets: halo,
        x: targetX,
        y: targetY,
        scale: 0.25,
        alpha: 0,
        duration: 540,
        ease: 'Cubic.easeInOut',
      });
    },
  });
}
