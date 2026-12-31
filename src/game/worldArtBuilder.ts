import Phaser from 'phaser';

function createTex(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  tex.refresh();
}

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawMountainRangeLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cfg: {
    baseY: number;
    amp1: number;
    amp2: number;
    amp3: number;
    phase: number;
    topColor: string;
    midColor: string;
    botColor: string;
    snowCap?: boolean;
    snowThreshold?: number;
    rimColor?: string;
    waterfallXs?: number[];
  }
): void {
  const grad = ctx.createLinearGradient(0, cfg.baseY - cfg.amp1 - cfg.amp2, 0, h);
  grad.addColorStop(0, cfg.topColor);
  grad.addColorStop(0.55, cfg.midColor);
  grad.addColorStop(1, cfg.botColor);
  ctx.fillStyle = grad;

  const ridge: Array<{ x: number; y: number }> = [];
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 10) {
    const t = (x / w) * Math.PI * 2;
    const y =
      cfg.baseY -
      Math.abs(Math.sin(t * 2 + cfg.phase)) * cfg.amp1 -
      Math.sin(t * 5 + cfg.phase * 1.6) * cfg.amp2 -
      Math.cos(t * 11 + cfg.phase * 0.8) * cfg.amp3;
    ridge.push({ x, y });
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Soft snow-draped upper flanks or sunlit crest rim
  if (cfg.snowCap) {
    const threshold = cfg.snowThreshold ?? cfg.baseY - cfg.amp1 * 0.52;
    ctx.save();
    ctx.clip();
    for (let i = 0; i < ridge.length - 1; i++) {
      const p = ridge[i];
      const next = ridge[i + 1];
      if (p.y < threshold) {
        const depth = Math.min(90, (threshold - p.y) * 1.55);
        const snowGrad = ctx.createLinearGradient(p.x, p.y, p.x + 12, p.y + depth);
        snowGrad.addColorStop(0, 'rgba(240, 249, 255, 0.86)');
        snowGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.45)');
        snowGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = snowGrad;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(next.x, next.y);
        ctx.lineTo(next.x + 18, next.y + depth);
        ctx.lineTo(p.x - 10, p.y + depth);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (cfg.rimColor) {
    ctx.strokeStyle = cfg.rimColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ridge.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y + 1);
      else ctx.lineTo(p.x, p.y + 1);
    });
    ctx.stroke();
  }

  if (cfg.waterfallXs) {
    cfg.waterfallXs.forEach((wx) => {
      const wfGrad = ctx.createLinearGradient(wx, cfg.baseY - 35, wx, h - 18);
      wfGrad.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
      wfGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.42)');
      wfGrad.addColorStop(1, 'rgba(224, 242, 254, 0.06)');
      ctx.fillStyle = wfGrad;
      ctx.fillRect(wx - 4, cfg.baseY - 26, 9, h - (cfg.baseY - 26) - 10);

      // Base mist puff
      const mist = ctx.createRadialGradient(wx, h - 18, 2, wx, h - 18, 30);
      mist.addColorStop(0, 'rgba(240, 249, 255, 0.5)');
      mist.addColorStop(1, 'rgba(240, 249, 255, 0)');
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.arc(wx, h - 18, 30, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function drawWoollyMammothHD(ctx: CanvasRenderingContext2D, frame: number): void {
  const phase = (frame / 4) * Math.PI * 2;
  const strideA = Math.sin(phase) * 9;
  const strideB = Math.sin(phase + Math.PI) * 9;
  const bodyBob = Math.abs(Math.cos(phase)) * 3;
  const trunkSway = Math.sin(phase) * 5;

  ctx.save();
  ctx.translate(78, 72 - bodyBob);

  // Ground ambient shadow
  ctx.fillStyle = 'rgba(2, 12, 24, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 44 + bodyBob, 54, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Far legs (darker warm brown)
  ctx.fillStyle = '#3b2010';
  ctx.strokeStyle = '#1c0f08';
  ctx.lineWidth = 2;
  const drawLeg = (x: number, swing: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x - 10 + swing * 0.4, 8, 20, 36, 7);
    ctx.fill();
    ctx.stroke();
    // Toenails
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(x - 7 + swing * 0.4, 40, 5, 4);
    ctx.fillRect(x + 1 + swing * 0.4, 40, 5, 4);
  };
  drawLeg(-28, strideB, '#3b2010');
  drawLeg(18, strideA, '#3b2010');

  // Shaggy tail
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-48, -6);
  ctx.quadraticCurveTo(-60, 4, -56, 18);
  ctx.stroke();

  // Thick shaggy torso with rich multi-tone fur gradient
  const furGrad = ctx.createLinearGradient(0, -44, 0, 26);
  furGrad.addColorStop(0, '#92400e');
  furGrad.addColorStop(0.55, '#6c3214');
  furGrad.addColorStop(1, '#3f1d0b');
  ctx.fillStyle = furGrad;
  ctx.strokeStyle = '#1c0f08';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-48, 8);
  ctx.bezierCurveTo(-52, -24, -22, -40, 12, -40);
  ctx.bezierCurveTo(36, -40, 48, -22, 46, 6);
  ctx.bezierCurveTo(32, 24, -28, 26, -48, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shaggy hanging belly fur tufts
  ctx.fillStyle = '#4a2310';
  for (let x = -38; x <= 26; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 12);
    ctx.lineTo(x + 6, 25);
    ctx.lineTo(x + 12, 12);
    ctx.closePath();
    ctx.fill();
  }

  // Rim highlight snow frost on high back hump
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, -28);
  ctx.quadraticCurveTo(6, -42, 26, -34);
  ctx.stroke();

  // Near legs
  drawLeg(-18, strideA, '#5c2b12');
  drawLeg(24, strideB, '#5c2b12');

  // High-domed woolly head
  const headGrad = ctx.createRadialGradient(42, -32, 4, 38, -24, 26);
  headGrad.addColorStop(0, '#a14d1a');
  headGrad.addColorStop(1, '#54260f');
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = '#1c0f08';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(38, -26, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Small woolly ear
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.ellipse(26, -24, 7, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping shaggy trunk
  ctx.strokeStyle = '#5c2b12';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(52, -18);
  ctx.bezierCurveTo(66, -4, 66 + trunkSway, 18, 56 + trunkSway, 28);
  ctx.stroke();
  ctx.strokeStyle = '#1c0f08';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(57, -18);
  ctx.bezierCurveTo(71, -4, 71 + trunkSway, 18, 60 + trunkSway, 29);
  ctx.stroke();

  // Massive Curved Ivory Tusks with highlight
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, -12);
  ctx.bezierCurveTo(64, 4, 76, -8, 72, -32);
  ctx.stroke();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(46, -9);
  ctx.bezierCurveTo(64, 8, 79, -6, 75, -32);
  ctx.stroke();

  // Expressive eye
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(46, -28, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(47, -29, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function buildWorldPainterlyAssets(scene: Phaser.Scene): void {
  // 1. LEVEL 2 FOUR-ERA PARALLAX LAYERS (1340px seamless)
  createTex(scene, 'l2_miosen_far', 1340, 380, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 270,
      amp1: 95,
      amp2: 26,
      amp3: 9,
      phase: 0.6,
      topColor: '#115e59',
      midColor: '#0f766e',
      botColor: '#064e3b',
      rimColor: 'rgba(253, 230, 138, 0.32)',
      waterfallXs: [310, 920],
    });
  });

  createTex(scene, 'l2_pliosen_far', 1340, 380, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 275,
      amp1: 128,
      amp2: 32,
      amp3: 11,
      phase: 1.4,
      topColor: '#475569',
      midColor: '#334155',
      botColor: '#1e293b',
      snowCap: true,
      snowThreshold: 190,
      rimColor: 'rgba(224, 242, 254, 0.45)',
    });
  });

  createTex(scene, 'l2_pleistosen_far', 1340, 380, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 280,
      amp1: 158,
      amp2: 38,
      amp3: 13,
      phase: 2.1,
      topColor: '#7dd3fc',
      midColor: '#0284c7',
      botColor: '#0c4a6e',
      snowCap: true,
      snowThreshold: 235,
      rimColor: 'rgba(240, 249, 255, 0.72)',
    });
  });

  createTex(scene, 'l2_holosen_far', 1340, 380, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 268,
      amp1: 105,
      amp2: 24,
      amp3: 8,
      phase: 3.1,
      topColor: '#059669',
      midColor: '#047857',
      botColor: '#064e3b',
      rimColor: 'rgba(254, 240, 138, 0.4)',
      waterfallXs: [480, 1080],
    });
  });

  // 2. LEVEL 3 MELTING GLACIAL VALLEY ASSETS
  createTex(scene, 'l3_glacial_sky', 1280, 720, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#071b30');
    grad.addColorStop(0.4, '#0c3b61');
    grad.addColorStop(0.75, '#38bdf8');
    grad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Soft pale sub-arctic sun halo
    const sun = ctx.createRadialGradient(940, 145, 14, 940, 145, 220);
    sun.addColorStop(0, 'rgba(254, 249, 195, 0.85)');
    sun.addColorStop(0.35, 'rgba(186, 230, 253, 0.35)');
    sun.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(680, 0, 520, 400);

    // High cirrus ice clouds
    for (let i = 0; i < 16; i++) {
      const cx = seededNoise(i * 7.3) * w;
      const cy = 40 + seededNoise(i * 3.9) * 200;
      const rx = 60 + seededNoise(i * 9.1) * 110;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, 'rgba(240, 249, 255, 0.3)');
      cg.addColorStop(1, 'rgba(240, 249, 255, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  createTex(scene, 'l3_mountains_far', 1340, 400, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 290,
      amp1: 155,
      amp2: 36,
      amp3: 12,
      phase: 0.9,
      topColor: '#334155',
      midColor: '#1e3a5f',
      botColor: '#0f172a',
      snowCap: true,
      snowThreshold: 210,
      rimColor: 'rgba(224, 242, 254, 0.55)',
    });
  });

  createTex(scene, 'l3_ice_cliffs_mid', 1340, 360, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 265,
      amp1: 96,
      amp2: 28,
      amp3: 10,
      phase: 2.3,
      topColor: '#0ea5e9',
      midColor: '#0369a1',
      botColor: '#082f49',
      snowCap: true,
      snowThreshold: 220,
      rimColor: 'rgba(240, 249, 255, 0.65)',
      waterfallXs: [240, 680, 1120],
    });
  });

  // 3. LEVEL 4 AURORA FROZEN TUNDRA ASSETS (SP 2.1.4)
  createTex(scene, 'l4_aurora_sky', 1280, 720, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#030b19');
    grad.addColorStop(0.35, '#07223d');
    grad.addColorStop(0.7, '#0f3d63');
    grad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Crisp winter twilight stars
    for (let i = 0; i < 120; i++) {
      const sx = seededNoise(i * 4.2) * w;
      const sy = seededNoise(i * 8.1) * (h * 0.52);
      const r = 0.6 + seededNoise(i * 1.7) * 1.6;
      ctx.globalAlpha = 0.25 + seededNoise(i * 9.3) * 0.65;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Sweeping Northern Lights Aurora ribbons
    const bands = [
      { y: 120, colA: 'rgba(45, 212, 191, 0.34)', colB: 'rgba(56, 189, 248, 0.08)' },
      { y: 185, colA: 'rgba(52, 211, 153, 0.26)', colB: 'rgba(14, 165, 233, 0.06)' },
    ];
    bands.forEach((b, idx) => {
      const ag = ctx.createLinearGradient(0, b.y - 70, 0, b.y + 90);
      ag.addColorStop(0, 'rgba(0,0,0,0)');
      ag.addColorStop(0.45, b.colA);
      ag.addColorStop(0.8, b.colB);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, b.y + 70);
      for (let x = 0; x <= w; x += 24) {
        const wave = Math.sin(x * 0.0055 + idx * 1.8) * 38 + Math.cos(x * 0.012) * 16;
        ctx.lineTo(x, b.y - 45 + wave);
      }
      ctx.lineTo(w, b.y + 90);
      ctx.closePath();
      ctx.fill();
    });
  });

  createTex(scene, 'l4_tundra_mid', 1340, 360, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 265,
      amp1: 110,
      amp2: 30,
      amp3: 10,
      phase: 1.7,
      topColor: '#1e3a5f',
      midColor: '#0f2942',
      botColor: '#071828',
      snowCap: true,
      snowThreshold: 215,
      rimColor: 'rgba(153, 246, 228, 0.5)',
    });
  });

  // 4. LEVEL 5 SOUTHEAST ASIA TROPICAL SUNRISE ASSETS (SP 2.1.5)
  createTex(scene, 'l5_tropical_sky', 1280, 720, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#042f2e');
    grad.addColorStop(0.32, '#0f766e');
    grad.addColorStop(0.64, '#2dd4bf');
    grad.addColorStop(0.86, '#fde68a');
    grad.addColorStop(1, '#fef3c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Warm golden equatorial sun glow
    const sun = ctx.createRadialGradient(980, 210, 22, 980, 210, 290);
    sun.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
    sun.addColorStop(0.25, 'rgba(251, 191, 36, 0.5)');
    sun.addColorStop(0.65, 'rgba(251, 146, 60, 0.16)');
    sun.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(620, 0, 660, 520);

    // Warm sunlit clouds
    for (let i = 0; i < 14; i++) {
      const cx = seededNoise(i * 11.4) * w;
      const cy = 65 + seededNoise(i * 5.2) * 190;
      const rx = 65 + seededNoise(i * 6.7) * 95;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, 'rgba(254, 243, 199, 0.42)');
      cg.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  createTex(scene, 'l5_volcanic_far', 1340, 390, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 280,
      amp1: 138,
      amp2: 34,
      amp3: 10,
      phase: 0.4,
      topColor: '#065f46',
      midColor: '#047857',
      botColor: '#022c22',
      rimColor: 'rgba(253, 224, 71, 0.42)',
      waterfallXs: [380, 1020],
    });
  });

  createTex(scene, 'l5_rainforest_mid', 1340, 350, (ctx, w, h) => {
    drawMountainRangeLayer(ctx, w, h, {
      baseY: 262,
      amp1: 72,
      amp2: 24,
      amp3: 14,
      phase: 2.5,
      topColor: '#059669',
      midColor: '#065f46',
      botColor: '#022c22',
      rimColor: 'rgba(167, 243, 208, 0.45)',
      waterfallXs: [640],
    });
  });

  // 5. HIGH-DETAIL ILLUSTRATED TREES & FOLIAGE (Replacing geometric triangles!)
  createTex(scene, 'hd_pine_tree', 124, 176, (ctx) => {
    // Ground shadow
    ctx.fillStyle = 'rgba(2, 12, 24, 0.34)';
    ctx.beginPath();
    ctx.ellipse(62, 168, 38, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Textured bark trunk with roots
    const barkGrad = ctx.createLinearGradient(52, 0, 72, 0);
    barkGrad.addColorStop(0, '#3b1d0c');
    barkGrad.addColorStop(0.5, '#6b3417');
    barkGrad.addColorStop(1, '#2b1307');
    ctx.fillStyle = barkGrad;
    ctx.beginPath();
    ctx.moveTo(54, 65);
    ctx.lineTo(70, 65);
    ctx.lineTo(74, 168);
    ctx.lineTo(50, 168);
    ctx.closePath();
    ctx.fill();

    // Layered organic conifer boughs with snow frost
    const tiers = [
      { y: 132, w: 50, h: 42, col: '#064e3b' },
      { y: 102, w: 44, h: 40, col: '#065f46' },
      { y: 74, w: 36, h: 38, col: '#047857' },
      { y: 48, w: 26, h: 34, col: '#0f766e' },
      { y: 26, w: 16, h: 26, col: '#115e59' },
    ];
    tiers.forEach((t) => {
      ctx.fillStyle = t.col;
      ctx.beginPath();
      ctx.moveTo(62, t.y - t.h);
      ctx.quadraticCurveTo(62 + t.w * 0.55, t.y - t.h * 0.3, 62 + t.w, t.y);
      for (let x = 62 + t.w; x >= 62 - t.w; x -= 12) {
        const dip = Math.sin(x * 0.35) * 5;
        ctx.lineTo(x, t.y + dip);
      }
      ctx.quadraticCurveTo(62 - t.w * 0.55, t.y - t.h * 0.3, 62, t.y - t.h);
      ctx.closePath();
      ctx.fill();

      // Sunlit snow frost on upper bough branches
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.beginPath();
      ctx.moveTo(62, t.y - t.h);
      ctx.quadraticCurveTo(62 + t.w * 0.4, t.y - t.h * 0.42, 62 + t.w * 0.65, t.y - 10);
      ctx.quadraticCurveTo(62, t.y - t.h * 0.25, 62 - t.w * 0.55, t.y - 12);
      ctx.closePath();
      ctx.fill();
    });
  });

  createTex(scene, 'hd_tropical_tree', 156, 194, (ctx) => {
    ctx.fillStyle = 'rgba(2, 18, 14, 0.32)';
    ctx.beginPath();
    ctx.ellipse(78, 184, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted tropical trunk with buttress roots & twisting branches
    const trunkGrad = ctx.createLinearGradient(64, 0, 92, 0);
    trunkGrad.addColorStop(0, '#451a03');
    trunkGrad.addColorStop(0.55, '#78350f');
    trunkGrad.addColorStop(1, '#3b1605');
    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(58, 184);
    ctx.quadraticCurveTo(68, 145, 70, 88);
    ctx.lineTo(86, 88);
    ctx.quadraticCurveTo(88, 145, 100, 184);
    ctx.closePath();
    ctx.fill();

    // Hanging rainforest lianas/vines
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.2;
    [46, 62, 102, 114].forEach((vx, idx) => {
      ctx.beginPath();
      ctx.moveTo(vx, 82);
      ctx.quadraticCurveTo(vx + (idx % 2 === 0 ? -8 : 8), 116, vx + 2, 142 - idx * 6);
      ctx.stroke();
    });

    // Multi-layered painterly foliage canopy
    const puffs = [
      { x: 46, y: 74, r: 34, c: '#064e3b' },
      { x: 112, y: 76, r: 32, c: '#065f46' },
      { x: 78, y: 58, r: 42, c: '#047857' },
      { x: 56, y: 52, r: 30, c: '#059669' },
      { x: 102, y: 54, r: 28, c: '#10b981' },
      { x: 78, y: 38, r: 26, c: '#34d399' },
    ];
    puffs.forEach((p) => {
      const g = ctx.createRadialGradient(p.x - 8, p.y - 10, 4, p.x, p.y, p.r);
      g.addColorStop(0, p.c);
      g.addColorStop(1, '#022c22');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  createTex(scene, 'hd_tundra_shrub', 88, 52, (ctx) => {
    const tufts = [
      { x: 24, y: 38, rx: 18, ry: 11, col: '#065f46' },
      { x: 46, y: 34, rx: 24, ry: 14, col: '#047857' },
      { x: 66, y: 39, rx: 16, ry: 10, col: '#059669' },
    ];
    tufts.forEach((t) => {
      ctx.fillStyle = t.col;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, t.rx, t.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    // Frost-tipped hardy grass blades
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const bx = 18 + i * 8;
      ctx.beginPath();
      ctx.moveTo(bx, 42);
      ctx.quadraticCurveTo(bx + (i % 2 === 0 ? -6 : 6), 24, bx + (i % 2 === 0 ? -9 : 9), 18);
      ctx.stroke();
    }
  });

  // 6. HIGH-DETAIL PREHISTORIC FAUNA & HUMANS
  for (let i = 0; i < 4; i++) {
    createTex(scene, `hd_mammoth_${i}`, 156, 124, (ctx) => drawWoollyMammothHD(ctx, i));
  }
  if (!scene.anims.exists('hd-mammoth-walk')) {
    scene.anims.create({
      key: 'hd-mammoth-walk',
      frames: [0, 1, 2, 3].map((i) => ({ key: `hd_mammoth_${i}` })),
      frameRate: 5,
      repeat: -1,
    });
  }

  createTex(scene, 'hd_smilodon', 118, 78, (ctx) => {
    ctx.fillStyle = 'rgba(2, 12, 24, 0.32)';
    ctx.beginPath();
    ctx.ellipse(58, 70, 42, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Muscular golden-tawny body
    const coat = ctx.createLinearGradient(20, 22, 95, 62);
    coat.addColorStop(0, '#f59e0b');
    coat.addColorStop(0.6, '#d97706');
    coat.addColorStop(1, '#92400e');
    ctx.fillStyle = coat;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.2;

    // Legs
    ctx.beginPath();
    ctx.roundRect(24, 46, 12, 24, 4);
    ctx.roundRect(42, 48, 11, 22, 4);
    ctx.roundRect(68, 46, 12, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Torso
    ctx.beginPath();
    ctx.ellipse(54, 42, 34, 16, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spots
    ctx.fillStyle = 'rgba(120, 53, 15, 0.55)';
    [36, 48, 60, 44, 56].forEach((sx, idx) => {
      ctx.beginPath();
      ctx.arc(sx, 36 + (idx % 2) * 8, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Head & Mane
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(88, 30, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ears
    ctx.beginPath();
    ctx.arc(80, 17, 4.5, 0, Math.PI * 2);
    ctx.arc(92, 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iconic Long Curved Saber Fangs
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.moveTo(93, 35);
    ctx.lineTo(97, 52);
    ctx.lineTo(99, 36);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(99, 34);
    ctx.lineTo(103, 50);
    ctx.lineTo(104, 35);
    ctx.closePath();
    ctx.fill();

    // Fierce Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(93, 27, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  createTex(scene, 'hd_early_human', 96, 118, (ctx) => {
    ctx.fillStyle = 'rgba(2, 12, 24, 0.32)';
    ctx.beginPath();
    ctx.ellipse(48, 110, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flint-tipped wooden spear
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(74, 108);
    ctx.lineTo(78, 16);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(78, 6);
    ctx.lineTo(72, 22);
    ctx.lineTo(84, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fur-wrapped boots & legs
    ctx.fillStyle = '#5c2b12';
    ctx.strokeStyle = '#1c0f08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(35, 76, 11, 32, 4);
    ctx.roundRect(50, 76, 11, 32, 4);
    ctx.fill();
    ctx.stroke();

    // Layered animal-hide cloak
    const cloak = ctx.createLinearGradient(30, 38, 66, 86);
    cloak.addColorStop(0, '#b45309');
    cloak.addColorStop(1, '#78350f');
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(32, 44);
    ctx.lineTo(64, 44);
    ctx.lineTo(69, 86);
    ctx.lineTo(28, 86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fur collar trim
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.roundRect(30, 40, 36, 9, 4);
    ctx.fill();

    // Head & windswept hair
    ctx.fillStyle = '#d99b72';
    ctx.beginPath();
    ctx.arc(48, 28, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(47, 24, 14, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(52, 28, 2, 0, Math.PI * 2);
    ctx.arc(45, 28, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 7. HIGH-DETAIL STRUCTURES & LANDMARKS (Caves, Huts, Stations, Portals, Time Machine)
  createTex(scene, 'hd_cave_shelter', 210, 168, (ctx) => {
    // Rock cliff arch with snow & icicles
    const rock = ctx.createLinearGradient(105, 12, 105, 165);
    rock.addColorStop(0, '#475569');
    rock.addColorStop(0.6, '#334155');
    rock.addColorStop(1, '#1e293b');
    ctx.fillStyle = rock;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, 164);
    ctx.lineTo(22, 68);
    ctx.quadraticCurveTo(56, 16, 105, 14);
    ctx.quadraticCurveTo(156, 18, 192, 72);
    ctx.lineTo(204, 164);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snow cap over cave roof
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(28, 62);
    ctx.quadraticCurveTo(105, 6, 184, 62);
    ctx.quadraticCurveTo(145, 36, 105, 42);
    ctx.quadraticCurveTo(64, 34, 28, 62);
    ctx.closePath();
    ctx.fill();

    // Deep dark cavern interior
    ctx.fillStyle = '#050c17';
    ctx.beginPath();
    ctx.moveTo(52, 164);
    ctx.quadraticCurveTo(54, 72, 105, 68);
    ctx.quadraticCurveTo(156, 72, 158, 164);
    ctx.closePath();
    ctx.fill();

    // Warm prehistoric campfire glow inside cave shelter!
    const fireGlow = ctx.createRadialGradient(105, 146, 4, 105, 142, 54);
    fireGlow.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
    fireGlow.addColorStop(0.35, 'rgba(249, 115, 22, 0.55)');
    fireGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.arc(105, 142, 54, 0, Math.PI * 2);
    ctx.fill();

    // Campfire logs & flame
    ctx.fillStyle = '#78350f';
    ctx.fillRect(90, 152, 30, 7);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(96, 154);
    ctx.quadraticCurveTo(105, 124, 114, 154);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(100, 154);
    ctx.quadraticCurveTo(105, 134, 110, 154);
    ctx.closePath();
    ctx.fill();
  });

  createTex(scene, 'hd_holosen_hut', 186, 154, (ctx) => {
    ctx.fillStyle = 'rgba(2, 18, 14, 0.32)';
    ctx.beginPath();
    ctx.ellipse(93, 146, 76, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Woven timber cabin walls
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(38, 76, 110, 68, 4);
    ctx.fill();
    ctx.stroke();

    // Horizontal timber logs shading
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.45)';
    for (let y = 88; y < 140; y += 11) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(146, y);
      ctx.stroke();
    }

    // Warm lit doorway
    ctx.fillStyle = '#291508';
    ctx.beginPath();
    ctx.roundRect(78, 102, 30, 42, 6);
    ctx.fill();
    const doorGlow = ctx.createRadialGradient(93, 124, 2, 93, 124, 22);
    doorGlow.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
    doorGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = doorGlow;
    ctx.fillRect(70, 100, 46, 44);

    // Rich thatched palm/straw roof
    const roof = ctx.createLinearGradient(93, 16, 93, 86);
    roof.addColorStop(0, '#eab308');
    roof.addColorStop(0.55, '#ca8a04');
    roof.addColorStop(1, '#854d0e');
    ctx.fillStyle = roof;
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(16, 84);
    ctx.quadraticCurveTo(56, 42, 93, 16);
    ctx.quadraticCurveTo(130, 42, 170, 84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roof straw texture ribs
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.lineWidth = 1.6;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(93, 22);
      ctx.lineTo(93 + i * 22, 82);
      ctx.stroke();
    }
  });

  createTex(scene, 'hd_research_station', 112, 132, (ctx) => {
    const glow = ctx.createRadialGradient(56, 54, 6, 56, 54, 54);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 112, 132);

    // Heavy geological survey tripod base
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(22, 108, 68, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Brushed slate pillar & brass frame
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(32, 34, 48, 76, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(36, 38, 40, 68);

    // Luminous holographic data display
    const screen = ctx.createLinearGradient(39, 44, 73, 82);
    screen.addColorStop(0, '#0284c7');
    screen.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = screen;
    ctx.beginPath();
    ctx.roundRect(39, 44, 34, 36, 4);
    ctx.fill();

    // Scientific waveform / contour lines
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(43, 66);
    ctx.lineTo(50, 56);
    ctx.lineTo(56, 64);
    ctx.lineTo(63, 50);
    ctx.lineTo(69, 60);
    ctx.stroke();

    // Top survey beacon lantern
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(56, 26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(56, 26, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  createTex(scene, 'hd_time_portal', 132, 168, (ctx) => {
    const cx = 66;
    const cy = 84;
    const outer = ctx.createRadialGradient(cx, cy, 12, cx, cy, 66);
    outer.addColorStop(0, 'rgba(240, 253, 250, 0.96)');
    outer.addColorStop(0.35, 'rgba(45, 212, 191, 0.72)');
    outer.addColorStop(0.7, 'rgba(14, 165, 233, 0.35)');
    outer.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, 132, 168);

    // Carved stone/brass temporal arch
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 62, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 62, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Swirl rings
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30, 44, 0.2, 0, Math.PI * 1.65);
    ctx.stroke();
    ctx.strokeStyle = '#5eead4';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18, 28, -0.3, 0, Math.PI * 1.5);
    ctx.stroke();
  });

  createTex(scene, 'hd_time_machine', 196, 212, (ctx) => {
    const cx = 98;
    const cy = 104;

    // Radiant chrono aura
    const aura = ctx.createRadialGradient(cx, cy, 16, cx, cy, 94);
    aura.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
    aura.addColorStop(0.45, 'rgba(45, 212, 191, 0.35)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 196, 212);

    // Heavy stepped expedition platform base
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(24, 172, 148, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(44, 152, 108, 22, 5);
    ctx.fill();
    ctx.stroke();

    // Outer brass gyroscopic time rings
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 60, 26, 0.45, 0, Math.PI * 2);
    ctx.ellipse(cx, cy, 60, 26, -0.45, 0, Math.PI * 2);
    ctx.stroke();

    // Luminous inner temporal vortex core
    const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.45, '#5eead4');
    core.addColorStop(1, '#0369a1');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();

    // 5 Crystal sockets around the brass ring
    const colors = ['#38bdf8', '#2dd4bf', '#60a5fa', '#34d399', '#fbbf24'];
    colors.forEach((col, i) => {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.cos(a) * 62;
      const sy = cy + Math.sin(a) * 62;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(sx, sy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}
