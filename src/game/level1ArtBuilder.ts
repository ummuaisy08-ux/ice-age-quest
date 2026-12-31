import Phaser from 'phaser';

function createTex(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, w, h);
  draw(ctx, w, h);
  tex.refresh();
}

/** Deterministic pseudo-random helper for painterly organic rock/mountain ridges */
function seededNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Multi-octave 1D organic ridge generator (replaces cheap geometric triangles) */
function sampleRidge(x: number, seed: number, baseH: number, amp: number): number {
  const n1 = Math.sin(x * 0.0045 + seed) * amp * 0.52;
  const n2 = Math.sin(x * 0.0115 + seed * 2.1) * amp * 0.28;
  const n3 = Math.sin(x * 0.027 + seed * 3.7) * amp * 0.14;
  const n4 = Math.cos(x * 0.062 + seed * 5.3) * amp * 0.06;
  return baseH - Math.abs(n1 + n2) + n3 + n4;
}

/**
 * Larger, richly illustrated indie-adventure Explorer sprite (112x128)
 * with layered shading, flowing scarf, chrono-lantern, boots, fur-trimmed expedition coat,
 * and smooth Idle, Walk, Run, and Jump animation poses.
 */
function drawHeroExplorer(
  ctx: CanvasRenderingContext2D,
  mode: 'idle' | 'walk' | 'run' | 'jump',
  frame: number
): void {
  const t = (frame / 6) * Math.PI * 2;
  let bob = 0;
  let lean = 0;
  let leftLeg = 0;
  let rightLeg = 0;
  let armSwing = 0;
  let scarfWave = Math.sin(t) * 6;
  let legLift = 0;

  if (mode === 'idle') {
    bob = Math.sin((frame / 4) * Math.PI * 2) * 2.2;
    scarfWave = Math.sin((frame / 4) * Math.PI * 2) * 5;
  } else if (mode === 'walk') {
    bob = Math.abs(Math.sin(t)) * 4;
    lean = 0.06;
    leftLeg = Math.sin(t) * 14;
    rightLeg = -Math.sin(t) * 14;
    armSwing = -Math.sin(t) * 11;
    scarfWave = Math.sin(t + 0.8) * 9;
  } else if (mode === 'run') {
    bob = Math.abs(Math.sin(t)) * 6.5;
    lean = 0.18;
    leftLeg = Math.sin(t) * 21;
    rightLeg = -Math.sin(t) * 21;
    armSwing = -Math.sin(t) * 16;
    scarfWave = 10 + Math.sin(t) * 8;
  } else if (mode === 'jump') {
    bob = frame === 0 ? 5 : -3;
    lean = frame === 0 ? 0.1 : -0.05;
    leftLeg = frame === 0 ? 11 : -7;
    rightLeg = frame === 0 ? -12 : 9;
    armSwing = frame === 0 ? -14 : 10;
    legLift = frame === 0 ? -6 : -2;
    scarfWave = 16;
  }

  ctx.save();
  ctx.translate(56, 70 - bob);
  ctx.rotate(lean);

  // Warm ambient lantern aura behind explorer
  const aura = ctx.createRadialGradient(22, 6, 4, 22, 6, 46);
  aura.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
  aura.addColorStop(0.5, 'rgba(56, 189, 248, 0.12)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(22, 6, 46, 0, Math.PI * 2);
  ctx.fill();

  // Flowing turquoise scarf tail (layered cloth silhouette)
  const scarfGrad = ctx.createLinearGradient(-42, -16, -4, 4);
  scarfGrad.addColorStop(0, '#0d9488');
  scarfGrad.addColorStop(0.5, '#2dd4bf');
  scarfGrad.addColorStop(1, '#99f6e4');
  ctx.fillStyle = scarfGrad;
  ctx.strokeStyle = '#042f2e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.bezierCurveTo(-24, -14 + scarfWave * 0.4, -36, -6 + scarfWave, -46, 6 + scarfWave * 0.7);
  ctx.quadraticCurveTo(-36, 14 + scarfWave * 0.5, -24, 6 + scarfWave * 0.3);
  ctx.quadraticCurveTo(-15, -2, -6, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Leather expedition backpack with brass compass & rolled map
  const packGrad = ctx.createLinearGradient(-26, -14, -8, 18);
  packGrad.addColorStop(0, '#92400e');
  packGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = packGrad;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-27, -12, 18, 30, 6);
  ctx.fill();
  ctx.stroke();

  // Bedroll / parchment tube atop backpack
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.roundRect(-29, -19, 20, 9, 4.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(-23, -19, 3, 9);
  ctx.fillRect(-15, -19, 3, 9);

  // Back Arm
  ctx.save();
  ctx.translate(-5, -8);
  ctx.rotate((-armSwing * Math.PI) / 180);
  ctx.fillStyle = '#0369a1';
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 11, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Back Leg + Boot
  ctx.save();
  ctx.translate(-6, 19 + legLift);
  ctx.rotate((rightLeg * Math.PI) / 180);
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 12, 24, 5);
  ctx.fill();
  ctx.stroke();
  // Fur-cuffed expedition boot
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.roundRect(-7, 17, 17, 11, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-6, 15, 13, 4);
  ctx.restore();

  // Front Leg + Boot
  ctx.save();
  ctx.translate(6, 19 + legLift);
  ctx.rotate((leftLeg * Math.PI) / 180);
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 12, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-6, 17, 18, 11, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-6, 15, 13, 4);
  ctx.restore();

  // Painterly Expedition Parka / Cloak (deep glacier teal to sky rim highlight)
  const coatGrad = ctx.createLinearGradient(-16, -15, 18, 22);
  coatGrad.addColorStop(0, '#075985');
  coatGrad.addColorStop(0.55, '#0ea5e9');
  coatGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(13, -14);
  ctx.quadraticCurveTo(18, 4, 17, 23);
  ctx.lineTo(-17, 23);
  ctx.quadraticCurveTo(-18, 4, -14, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered snowy fur hem & chest harness
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.roundRect(-18, 18, 36, 7, 3.5);
  ctx.fill();
  ctx.stroke();

  // Leather belt + gold chrono buckle
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-16, 8, 32, 6);
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-3, 7, 10, 8, 2);
  ctx.fill();
  ctx.stroke();

  // Scarf wrap around neck
  ctx.fillStyle = '#2dd4bf';
  ctx.strokeStyle = '#042f2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-14, -16, 28, 9, 4.5);
  ctx.fill();
  ctx.stroke();

  // Head with warm rim-lit shading
  const faceGrad = ctx.createRadialGradient(4, -32, 3, 1, -28, 18);
  faceGrad.addColorStop(0, '#fde2c4');
  faceGrad.addColorStop(0.75, '#eab38c');
  faceGrad.addColorStop(1, '#c98863');
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(2, -29, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark windswept hair tuft
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, -32, 16.5, Math.PI * 0.85, Math.PI * 2.08);
  ctx.lineTo(14, -27);
  ctx.lineTo(8, -32);
  ctx.lineTo(-14, -26);
  ctx.closePath();
  ctx.fill();

  // Explorer hood / cap with golden trim
  const capGrad = ctx.createLinearGradient(-15, -48, 15, -34);
  capGrad.addColorStop(0, '#0f766e');
  capGrad.addColorStop(1, '#14b8a6');
  ctx.fillStyle = capGrad;
  ctx.strokeStyle = '#042f2e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -34, 15.5, Math.PI * 0.96, Math.PI * 2.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass Expedition Goggles on brow
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(5, -37, 5.5, 0, Math.PI * 2);
  ctx.arc(14, -36, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(5, -37, 3.2, 0, Math.PI * 2);
  ctx.arc(14, -36, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(3.8, -38.2, 1.1, 0, Math.PI * 2);
  ctx.arc(13, -37, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Eyes & Determined Expression
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(8, -28, 2.2, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(14.5, -28, 1.8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8.6, -29, 0.8, 0, Math.PI * 2);
  ctx.arc(15, -29, 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(10.5, -23.5, 3, 0.15, Math.PI * 0.8);
  ctx.stroke();

  // Front Arm holding a Glowing Ancient Chrono-Lantern!
  ctx.save();
  ctx.translate(6, -6);
  ctx.rotate((armSwing * Math.PI) / 180);
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-4, 0, 11, 22, 5);
  ctx.fill();
  ctx.stroke();

  // Glove + Brass Lantern hanging gently from hand
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(3, 22, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(5, 22);
  ctx.lineTo(9, 28);
  ctx.stroke();

  // Lantern glowing core
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(4, 28, 10, 13, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(9, 34, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function buildLevel1PainterlyAssets(scene: Phaser.Scene): void {
  // 1. High-Res Hero Explorer Animations (Idle 4f, Walk 6f, Run 6f, Jump 2f)
  for (let i = 0; i < 4; i++) {
    createTex(scene, `hero_idle_${i}`, 112, 128, (ctx) => drawHeroExplorer(ctx, 'idle', i));
  }
  for (let i = 0; i < 6; i++) {
    createTex(scene, `hero_walk_${i}`, 112, 128, (ctx) => drawHeroExplorer(ctx, 'walk', i));
    createTex(scene, `hero_run_${i}`, 112, 128, (ctx) => drawHeroExplorer(ctx, 'run', i));
  }
  for (let i = 0; i < 2; i++) {
    createTex(scene, `hero_jump_${i}`, 112, 128, (ctx) => drawHeroExplorer(ctx, 'jump', i));
  }

  if (!scene.anims.exists('hero-idle')) {
    scene.anims.create({
      key: 'hero-idle',
      frames: [0, 1, 2, 3].map((i) => ({ key: `hero_idle_${i}` })),
      frameRate: 5,
      repeat: -1,
    });
  }
  if (!scene.anims.exists('hero-walk')) {
    scene.anims.create({
      key: 'hero-walk',
      frames: [0, 1, 2, 3, 4, 5].map((i) => ({ key: `hero_walk_${i}` })),
      frameRate: 10,
      repeat: -1,
    });
  }
  if (!scene.anims.exists('hero-run')) {
    scene.anims.create({
      key: 'hero-run',
      frames: [0, 1, 2, 3, 4, 5].map((i) => ({ key: `hero_run_${i}` })),
      frameRate: 14,
      repeat: -1,
    });
  }
  if (!scene.anims.exists('hero-jump')) {
    scene.anims.create({
      key: 'hero-jump',
      frames: [{ key: 'hero_jump_0' }],
      frameRate: 2,
      repeat: 0,
    });
  }
  if (!scene.anims.exists('hero-fall')) {
    scene.anims.create({
      key: 'hero-fall',
      frames: [{ key: 'hero_jump_1' }],
      frameRate: 2,
      repeat: 0,
    });
  }

  // 2. Painterly Cosmic Nebula Backdrop (1280x720)
  createTex(scene, 'l1_nebula_sky', 1280, 720, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#020712');
    bg.addColorStop(0.38, '#061830');
    bg.addColorStop(0.72, '#0c2d4a');
    bg.addColorStop(1, '#12415c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Rich cosmic nebula clouds (layered painterly radial washes)
    const clouds: Array<[number, number, number, string]> = [
      [260, 160, 320, 'rgba(14, 165, 233, 0.16)'],
      [480, 120, 260, 'rgba(45, 212, 191, 0.13)'],
      [860, 185, 340, 'rgba(245, 158, 11, 0.11)'],
      [1080, 130, 280, 'rgba(56, 189, 248, 0.15)'],
      [640, 260, 420, 'rgba(16, 185, 129, 0.08)'],
    ];
    clouds.forEach(([cx, cy, r, col]) => {
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    // Multi-tier starfield with subtle colour temperature variation
    const starColors = ['#ffffff', '#bae6fd', '#fde68a', '#99f6e4'];
    for (let i = 0; i < 220; i++) {
      const sx = seededNoise(i * 3.1) * w;
      const sy = seededNoise(i * 7.3) * (h * 0.62);
      const sr = 0.6 + seededNoise(i * 11.7) * 2.0;
      const alpha = 0.25 + seededNoise(i * 5.9) * 0.72;
      ctx.fillStyle = starColors[i % starColors.length];
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });

  // 3. Detailed Rotating Ancient Earth Layers (Scrolling Continental Map + 3D Shaded Sphere Mask!)
  // Wide tileable continental surface strip (720x320) scrolled inside the Earth sphere
  createTex(scene, 'l1_earth_surface_strip', 720, 320, (ctx, w, h) => {
    // Deep primordial Panthalassa ocean bathymetry
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, '#0c4a6e');
    ocean.addColorStop(0.5, '#0369a1');
    ocean.addColorStop(1, '#082f49');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Subtle ocean trenches & turquoise shallow shelves
    for (let i = 0; i < 18; i++) {
      const x = seededNoise(i * 13.4) * w;
      const y = 30 + seededNoise(i * 8.2) * (h - 60);
      const rx = 35 + seededNoise(i * 4.1) * 70;
      const ry = 14 + seededNoise(i * 9.6) * 24;
      const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
      g.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
      g.addColorStop(1, 'rgba(3, 105, 161, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Paint detailed Pangea supercontinent & drifting ridges twice for seamless wrap
    const drawPangeaCluster = (offsetX: number) => {
      ctx.save();
      ctx.translate(offsetX, 0);

      // Shallow turquoise coastal shelf halo
      ctx.fillStyle = 'rgba(45, 212, 191, 0.45)';
      ctx.beginPath();
      ctx.moveTo(115, 58);
      ctx.bezierCurveTo(185, 36, 265, 58, 285, 110);
      ctx.bezierCurveTo(250, 138, 212, 128, 232, 165);
      ctx.bezierCurveTo(275, 190, 268, 245, 195, 264);
      ctx.bezierCurveTo(128, 268, 92, 224, 98, 165);
      ctx.bezierCurveTo(78, 120, 86, 76, 115, 58);
      ctx.closePath();
      ctx.fill();

      // Main emerald & earth-ochre supercontinent landmass
      const landGrad = ctx.createLinearGradient(95, 50, 260, 260);
      landGrad.addColorStop(0, '#059669');
      landGrad.addColorStop(0.45, '#10b981');
      landGrad.addColorStop(0.72, '#84cc16');
      landGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = landGrad;
      ctx.beginPath();
      ctx.moveTo(124, 66);
      ctx.bezierCurveTo(182, 46, 250, 68, 268, 112);
      ctx.bezierCurveTo(234, 132, 200, 124, 218, 162);
      ctx.bezierCurveTo(258, 186, 252, 235, 192, 252);
      ctx.bezierCurveTo(136, 254, 106, 218, 112, 164);
      ctx.bezierCurveTo(94, 124, 100, 84, 124, 66);
      ctx.closePath();
      ctx.fill();

      // Mountain spine ridges & glowing primordial volcanic fissures
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(148, 86);
      ctx.quadraticCurveTo(184, 118, 156, 168);
      ctx.quadraticCurveTo(182, 205, 198, 232);
      ctx.stroke();

      // Glowing magma tectonic rift glow along the center of Pangea
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(140, 152);
      ctx.quadraticCurveTo(186, 146, 224, 154);
      ctx.stroke();

      // Distant drifting island arc
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.ellipse(340, 115, 22, 11, -0.3, 0, Math.PI * 2);
      ctx.ellipse(372, 185, 28, 13, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    drawPangeaCluster(0);
    drawPangeaCluster(360);

    // Polar ice mist at top and bottom edges
    const northIce = ctx.createLinearGradient(0, 0, 0, 44);
    northIce.addColorStop(0, 'rgba(240, 249, 255, 0.85)');
    northIce.addColorStop(1, 'rgba(240, 249, 255, 0)');
    ctx.fillStyle = northIce;
    ctx.fillRect(0, 0, w, 44);

    const southIce = ctx.createLinearGradient(0, h - 46, 0, h);
    southIce.addColorStop(0, 'rgba(240, 249, 255, 0)');
    southIce.addColorStop(1, 'rgba(240, 249, 255, 0.88)');
    ctx.fillStyle = southIce;
    ctx.fillRect(0, h - 46, w, 46);
  });

  // Cloud band overlay strip (720x320) scrolling at a slightly faster speed than Earth's crust
  createTex(scene, 'l1_earth_clouds_strip', 720, 320, (ctx, w, h) => {
    for (let i = 0; i < 34; i++) {
      const cx = seededNoise(i * 19.1) * w;
      const cy = 28 + seededNoise(i * 6.7) * (h - 56);
      const rx = 28 + seededNoise(i * 3.3) * 65;
      const ry = 6 + seededNoise(i * 12.1) * 12;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      grad.addColorStop(0, 'rgba(240, 249, 255, 0.55)');
      grad.addColorStop(0.6, 'rgba(224, 242, 254, 0.25)');
      grad.addColorStop(1, 'rgba(240, 249, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (seededNoise(i) - 0.5) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Earth 3D Atmospheric Rim & Terminator Shadow Overlay (380x380)
  createTex(scene, 'l1_earth_shading_ring', 380, 380, (ctx) => {
    const cx = 190;
    const cy = 190;
    const r = 148;

    // Outer luminous atmospheric glow
    const halo = ctx.createRadialGradient(cx, cy, r - 6, cx, cy, r + 40);
    halo.addColorStop(0, 'rgba(56, 189, 248, 0.52)');
    halo.addColorStop(0.45, 'rgba(45, 212, 191, 0.2)');
    halo.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 40, 0, Math.PI * 2);
    ctx.fill();

    // Inner specular sun-lit highlight (top-left) + deep spherical terminator shadow (bottom-right)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    const sphereLight = ctx.createRadialGradient(cx - 56, cy - 58, 18, cx + 18, cy + 20, r * 1.38);
    sphereLight.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
    sphereLight.addColorStop(0.42, 'rgba(56, 189, 248, 0.05)');
    sphereLight.addColorStop(0.76, 'rgba(2, 12, 27, 0.58)');
    sphereLight.addColorStop(1, 'rgba(2, 6, 18, 0.88)');
    ctx.fillStyle = sphereLight;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Crisp turquoise atmosphere rim on sunlit crescent
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, Math.PI * 0.85, Math.PI * 1.75);
    ctx.stroke();
    ctx.restore();
  });

  // 4. Organic Multi-Octave Far Mountain Range (1600x420 tileable)
  createTex(scene, 'l1_far_mountains', 1600, 420, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 40, 0, h);
    grad.addColorStop(0, '#163d5c');
    grad.addColorStop(0.55, '#0b253d');
    grad.addColorStop(1, '#061524');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) {
      const y = sampleRidge(x, 1.4, 240, 145);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit ridge snow & atmospheric rim highlights
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = sampleRidge(x, 1.4, 240, 145);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Distant primordial volcano glow at x=420 and x=1160
    [420, 1160].forEach((vx) => {
      const vy = sampleRidge(vx, 1.4, 240, 145);
      const glow = ctx.createRadialGradient(vx, vy, 2, vx, vy - 18, 90);
      glow.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
      glow.addColorStop(0.45, 'rgba(245, 158, 11, 0.16)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(vx - 100, vy - 110, 200, 160);
    });
  });

  // 5. Midground Sea Cliffs, Glacier Spires & Waterfalls (1600x400 tileable)
  createTex(scene, 'l1_mid_cliffs', 1600, 400, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 80, 0, h);
    grad.addColorStop(0, '#1e4a63');
    grad.addColorStop(0.5, '#0f2d42');
    grad.addColorStop(1, '#071828');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) {
      const y = sampleRidge(x, 4.7, 265, 120);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Highlight rocky facets & cascading waterfalls into Panthalassa
    [290, 940, 1380].forEach((wx) => {
      const wy = sampleRidge(wx, 4.7, 265, 120) + 32;
      const wf = ctx.createLinearGradient(wx, wy, wx, h);
      wf.addColorStop(0, 'rgba(186, 230, 253, 0.52)');
      wf.addColorStop(0.8, 'rgba(56, 189, 248, 0.25)');
      wf.addColorStop(1, 'rgba(224, 242, 254, 0.65)');
      ctx.fillStyle = wf;
      ctx.fillRect(wx - 4, wy, 8, h - wy);
    });
  });

  // 6. Soft Drifting Mist / Fog Ribbon (640x160)
  createTex(scene, 'l1_fog_wisp', 640, 160, (ctx, w, h) => {
    for (let i = 0; i < 6; i++) {
      const cx = 80 + i * 95;
      const cy = 85 + Math.sin(i * 1.4) * 18;
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 115);
      g.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
      g.addColorStop(0.55, 'rgba(125, 211, 252, 0.08)');
      g.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  });

  // 7. Volumetric Diagonal God-Ray Shaft (240x520)
  createTex(scene, 'l1_god_ray', 240, 520, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(224, 242, 254, 0.16)');
    g.addColorStop(0.55, 'rgba(56, 189, 248, 0.07)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(65, 0);
    ctx.lineTo(135, 0);
    ctx.lineTo(230, h);
    ctx.lineTo(10, h);
    ctx.closePath();
    ctx.fill();
  });

  // 8. Environmental Landmarks (Replacing cheap gray monolith boxes!)
  // A) Glowing Primordial Meteorite Crater (4.6 Billion Years Discovery)
  createTex(scene, 'l1_landmark_meteor', 190, 125, (ctx) => {
    const glow = ctx.createRadialGradient(95, 70, 12, 95, 70, 82);
    glow.addColorStop(0, 'rgba(251, 146, 60, 0.65)');
    glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.22)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 190, 125);

    // Jagged basalt crater rim
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(18, 108);
    ctx.lineTo(42, 74);
    ctx.lineTo(74, 82);
    ctx.lineTo(118, 82);
    ctx.lineTo(148, 70);
    ctx.lineTo(174, 108);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Embedded glowing cosmic meteorite stone
    const mGrad = ctx.createRadialGradient(88, 56, 6, 95, 68, 36);
    mGrad.addColorStop(0, '#fde68a');
    mGrad.addColorStop(0.45, '#ea580c');
    mGrad.addColorStop(1, '#431407');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.moveTo(64, 78);
    ctx.lineTo(72, 42);
    ctx.lineTo(104, 34);
    ctx.lineTo(126, 56);
    ctx.lineTo(118, 84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing magma fracture cracks
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(82, 48);
    ctx.lineTo(95, 62);
    ctx.lineTo(112, 58);
    ctx.moveTo(95, 62);
    ctx.lineTo(90, 78);
    ctx.stroke();
  });

  // B) Ancient Carved Pangea Shoreline Stone Arch (Pangea & Panthalassa Discovery)
  createTex(scene, 'l1_landmark_pangea_arch', 180, 175, (ctx) => {
    const glow = ctx.createRadialGradient(90, 88, 10, 90, 88, 78);
    glow.addColorStop(0, 'rgba(45, 212, 191, 0.55)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 180, 175);

    // Mossy weathered stone arch
    const stGrad = ctx.createLinearGradient(25, 20, 155, 165);
    stGrad.addColorStop(0, '#475569');
    stGrad.addColorStop(0.5, '#334155');
    stGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = stGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, 165);
    ctx.lineTo(36, 46);
    ctx.quadraticCurveTo(90, 6, 144, 46);
    ctx.lineTo(156, 165);
    ctx.lineTo(122, 165);
    ctx.lineTo(116, 68);
    ctx.quadraticCurveTo(90, 44, 64, 68);
    ctx.lineTo(58, 165);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floating holographic Pangea emblem inside the arch
    ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
    ctx.beginPath();
    ctx.moveTo(82, 66);
    ctx.quadraticCurveTo(106, 64, 108, 86);
    ctx.quadraticCurveTo(94, 96, 106, 114);
    ctx.quadraticCurveTo(84, 122, 74, 104);
    ctx.quadraticCurveTo(70, 82, 82, 66);
    ctx.closePath();
    ctx.fill();

    // Glowing Panthalassa orbit ring
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(90, 94, 30, 0, Math.PI * 2);
    ctx.stroke();
  });

  // C) Tectonic Fault Rift Totem (Laurasia & Gondwana Split)
  createTex(scene, 'l1_landmark_tectonic_rift', 160, 165, (ctx) => {
    const glow = ctx.createRadialGradient(80, 76, 8, 80, 76, 72);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.52)');
    glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.2)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 160, 165);

    // Split twin obsidian standing stones leaning apart
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    // Left half
    ctx.beginPath();
    ctx.moveTo(30, 155);
    ctx.lineTo(24, 52);
    ctx.lineTo(66, 26);
    ctx.lineTo(74, 155);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right half
    ctx.beginPath();
    ctx.moveTo(86, 155);
    ctx.lineTo(94, 26);
    ctx.lineTo(136, 52);
    ctx.lineTo(130, 155);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing tectonic energy beam pulsing in the gap
    const beam = ctx.createLinearGradient(80, 28, 80, 155);
    beam.addColorStop(0, '#fef3c7');
    beam.addColorStop(0.5, '#f59e0b');
    beam.addColorStop(1, '#38bdf8');
    ctx.strokeStyle = beam;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(80, 32);
    ctx.lineTo(76, 76);
    ctx.lineTo(84, 114);
    ctx.lineTo(80, 152);
    ctx.stroke();
  });

  // D) Geological Continent Compass Station (Seven Continents Discovery)
  createTex(scene, 'l1_landmark_astrolabe', 175, 175, (ctx) => {
    const glow = ctx.createRadialGradient(88, 76, 10, 88, 76, 76);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.5)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 175, 175);

    // Carved stone base
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(44, 165);
    ctx.lineTo(58, 126);
    ctx.lineTo(118, 126);
    ctx.lineTo(132, 165);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass geographical compass rings
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(88, 76, 46, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(88, 76, 46, 18, 0.35, 0, Math.PI * 2);
    ctx.ellipse(88, 76, 46, 18, -0.35, 0, Math.PI * 2);
    ctx.stroke();

    // 7 Glowing continent nodes around the globe compass
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(88 + Math.cos(a) * 32, 76 + Math.sin(a) * 32, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // E) Puncak Penemuan Bumi — Four-Aspect Geological Discovery Monument
  createTex(scene, 'l1_landmark_discovery_station', 220, 185, (ctx) => {
    const glow = ctx.createRadialGradient(110, 88, 14, 110, 88, 96);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.52)');
    glow.addColorStop(0.5, 'rgba(45, 212, 191, 0.2)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 220, 185);

    // Layered natural rock-strata observation platform
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(18, 154, 184, 24, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(38, 134, 144, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Brass survey rail trim
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(42, 137);
    ctx.lineTo(178, 137);
    ctx.stroke();

    // 4 Geological Research Markers (Bentuk Muka Bumi, Iklim, Aras Laut, Hidupan)
    const markers = [
      { x: 40, h: 74, col: '#d97706' },
      { x: 76, h: 92, col: '#38bdf8' },
      { x: 144, h: 92, col: '#2dd4bf' },
      { x: 180, h: 74, col: '#10b981' },
    ];
    markers.forEach((m) => {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(m.x - 10, 138 - m.h, 20, m.h, 4);
      ctx.fill();
      ctx.stroke();

      // Illuminated instrument panel on each research marker
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(m.x - 6, 146 - m.h, 12, 20, 2);
      ctx.fill();

      ctx.fillStyle = m.col;
      ctx.beginPath();
      ctx.arc(m.x, 156 - m.h, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Central Geological Specimen Console
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(92, 92, 36, 44, 5);
    ctx.fill();
    ctx.stroke();

    // Glowing survey display lens on central console
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.roundRect(98, 100, 24, 16, 3);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(102, 108);
    ctx.lineTo(108, 104);
    ctx.lineTo(113, 111);
    ctx.lineTo(118, 105);
    ctx.stroke();
  });

  // 9. Prehistoric Lush Fern Cluster & Foreground Silhouette Foliage
  createTex(scene, 'l1_prehistoric_fern', 110, 88, (ctx) => {
    const fronds = [
      { angle: -0.95, len: 52, col: '#065f46' },
      { angle: -0.45, len: 64, col: '#047857' },
      { angle: 0.05, len: 68, col: '#10b981' },
      { angle: 0.52, len: 62, col: '#047857' },
      { angle: 0.98, len: 48, col: '#065f46' },
    ];
    fronds.forEach((f) => {
      ctx.save();
      ctx.translate(55, 82);
      ctx.rotate(f.angle);
      ctx.strokeStyle = f.col;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(6, -f.len * 0.5, 0, -f.len);
      ctx.stroke();

      ctx.fillStyle = f.col;
      for (let d = 14; d < f.len - 6; d += 9) {
        const w = (1 - d / f.len) * 14 + 3;
        ctx.beginPath();
        ctx.ellipse(-w * 0.6, -d, w * 0.6, 3.2, -0.35, 0, Math.PI * 2);
        ctx.ellipse(w * 0.6, -d, w * 0.6, 3.2, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  });

  // Glowing Crystal Artifact Relic (Replaces plain ball)
  createTex(scene, 'l1_glowing_relic', 64, 72, (ctx) => {
    const glow = ctx.createRadialGradient(32, 34, 4, 32, 34, 30);
    glow.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
    glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.45)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 72);

    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 12);
    ctx.lineTo(44, 30);
    ctx.lineTo(38, 52);
    ctx.lineTo(26, 52);
    ctx.lineTo(20, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(32, 16);
    ctx.lineTo(37, 30);
    ctx.lineTo(32, 44);
    ctx.lineTo(27, 30);
    ctx.closePath();
    ctx.fill();
  });

  // Soft Dust / Ember Particle
  createTex(scene, 'l1_soft_mote', 18, 18, (ctx) => {
    const g = ctx.createRadialGradient(9, 9, 1, 9, 9, 9);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 18, 18);
  });
}
