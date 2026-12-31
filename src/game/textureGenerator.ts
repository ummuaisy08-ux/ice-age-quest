import Phaser from 'phaser';

function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, width, height);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  canvasTex.refresh();
}

function drawExplorerFrame(ctx: CanvasRenderingContext2D, stepPhase: number): void {
  const bob = Math.abs(Math.sin(stepPhase)) * 2.5;
  const leftLeg = Math.sin(stepPhase) * 6;
  const rightLeg = -Math.sin(stepPhase) * 6;
  const armSwing = -Math.sin(stepPhase) * 5;

  ctx.save();
  ctx.translate(32, 34 - bob);

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 12, 24, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 24 + bob, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Explorer backpack
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -6, 10, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Gold bedroll on backpack
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.roundRect(-17, -10, 11, 5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Back leg
  ctx.fillStyle = '#1e3a5f';
  ctx.beginPath();
  ctx.roundRect(-7 + rightLeg * 0.6, 10, 7, 13, 3);
  ctx.fill();
  ctx.stroke();

  // Front leg
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(0 + leftLeg * 0.6, 10, 7, 13, 3);
  ctx.fill();
  ctx.stroke();

  // Boots
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.roundRect(-8 + rightLeg * 0.6, 19, 9, 5, 2);
  ctx.roundRect(-1 + leftLeg * 0.6, 19, 9, 5, 2);
  ctx.fill();

  // Explorer parka jacket (teal + icy trim)
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.roundRect(-10, -7, 20, 20, 6);
  ctx.fill();
  ctx.stroke();

  // Fur trim at jacket bottom
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.roundRect(-10, 9, 20, 4, 2);
  ctx.fill();

  // Gold belt buckle
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-3, 4, 6, 4);

  // Flowing turquoise scarf tail
  ctx.fillStyle = '#2dd4bf';
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.quadraticCurveTo(-18, -3 + bob * 0.6, -21, 3);
  ctx.lineTo(-14, 5);
  ctx.quadraticCurveTo(-11, 0, -6, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arm with lantern/compass cuff
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.roundRect(4 + armSwing * 0.4, -3, 7, 13, 3.5);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f4c59f';
  ctx.beginPath();
  ctx.arc(1, -15, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair + explorer beanie
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, -17, 11.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  // Explorer cap / expedition goggles
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.arc(0, -19, 10.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brass goggles on forehead
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(3, -21, 4, 0, Math.PI * 2);
  ctx.arc(9, -20, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(3, -21, 2.2, 0, Math.PI * 2);
  ctx.arc(9, -20, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(5, -14, 1.7, 0, Math.PI * 2);
  ctx.arc(9.5, -14, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Subtle smile
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(6.5, -11, 2.5, 0.15, Math.PI * 0.75);
  ctx.stroke();

  ctx.restore();
}

function drawMammothFrame(ctx: CanvasRenderingContext2D, phase: number): void {
  const legA = Math.sin(phase) * 5;
  const legB = -Math.sin(phase) * 5;

  ctx.save();
  ctx.translate(72, 62);

  // Shadow
  ctx.fillStyle = 'rgba(2, 12, 24, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#5c3317';
  const legs = [
    { x: -30 + legA, y: 12 },
    { x: -12 + legB, y: 14 },
    { x: 10 + legA, y: 12 },
    { x: 26 + legB, y: 14 },
  ];
  legs.forEach((l) => {
    ctx.beginPath();
    ctx.roundRect(l.x, l.y, 13, 24, 4);
    ctx.fill();
    ctx.stroke();
  });

  // Shaggy Woolly Body
  ctx.fillStyle = '#7c3f1c';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 42, 27, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hump & shaggy top fur
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(12, -16, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fur highlight tufts
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.ellipse(4, -14, 24, 11, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(33, -10, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ear
  ctx.fillStyle = '#5c2d16';
  ctx.beginPath();
  ctx.ellipse(23, -12, 6, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Trunk
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(46, -8);
  ctx.quadraticCurveTo(60, 4, 54, 22);
  ctx.quadraticCurveTo(50, 28, 44, 22);
  ctx.quadraticCurveTo(47, 10, 38, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Giant Curved Ivory Tusks
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.quadraticCurveTo(64, 10, 68, -14);
  ctx.quadraticCurveTo(62, 2, 42, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(38, -14, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(39, -15, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Tail
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-42, -2);
  ctx.quadraticCurveTo(-52, 6, -49, 14);
  ctx.stroke();

  ctx.restore();
}

export function generateAllGameTextures(scene: Phaser.Scene): void {
  // Explorer frames (4 walk frames + idle)
  drawExplorerTexture(scene, 'explorer_idle', 0);
  drawExplorerTexture(scene, 'explorer_walk_0', 0.4);
  drawExplorerTexture(scene, 'explorer_walk_1', 1.6);
  drawExplorerTexture(scene, 'explorer_walk_2', 3.4);
  drawExplorerTexture(scene, 'explorer_walk_3', 4.8);

  if (!scene.anims.exists('explorer-idle')) {
    scene.anims.create({
      key: 'explorer-idle',
      frames: [{ key: 'explorer_idle' }],
      frameRate: 2,
      repeat: -1,
    });
  }
  if (!scene.anims.exists('explorer-walk')) {
    scene.anims.create({
      key: 'explorer-walk',
      frames: [
        { key: 'explorer_walk_0' },
        { key: 'explorer_walk_1' },
        { key: 'explorer_walk_2' },
        { key: 'explorer_walk_3' },
      ],
      frameRate: 8,
      repeat: -1,
    });
  }

  // Woolly Mammoth (2 walk frames)
  createCanvasTexture(scene, 'mammoth_0', 148, 104, (ctx) => drawMammothFrame(ctx, 0.4));
  createCanvasTexture(scene, 'mammoth_1', 148, 104, (ctx) => drawMammothFrame(ctx, 3.5));
  if (!scene.anims.exists('mammoth-walk')) {
    scene.anims.create({
      key: 'mammoth-walk',
      frames: [{ key: 'mammoth_0' }, { key: 'mammoth_1' }],
      frameRate: 3,
      repeat: -1,
    });
  }

  // Saber-tooth Tiger (Smilodon)
  createCanvasTexture(scene, 'smilodon', 96, 68, (ctx) => {
    ctx.save();
    ctx.translate(48, 38);
    ctx.fillStyle = 'rgba(2, 12, 24, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    // Legs
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(-22, 6, 8, 16, 3);
    ctx.roundRect(-10, 8, 8, 14, 3);
    ctx.roundRect(10, 6, 8, 16, 3);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 26, 13, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stripes
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-14, -9, 4, 10);
    ctx.fillRect(-4, -10, 4, 11);
    ctx.fillRect(6, -9, 4, 9);

    // Head
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(22, -6, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Saber fangs
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(27, -1);
    ctx.lineTo(29, 9);
    ctx.lineTo(31, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(26, -9, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Early Human NPC (Pleistosen / Holosen)
  createCanvasTexture(scene, 'early_human', 64, 72, (ctx) => {
    ctx.save();
    ctx.translate(32, 38);
    ctx.fillStyle = 'rgba(2, 12, 24, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 25, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    // Wooden spear
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, 24);
    ctx.lineTo(18, -28);
    ctx.stroke();
    // Stone spear tip
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(18, -33);
    ctx.lineTo(14, -24);
    ctx.lineTo(22, -24);
    ctx.closePath();
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#b47b56';
    ctx.beginPath();
    ctx.roundRect(-7, 10, 6, 14, 2);
    ctx.roundRect(1, 10, 6, 14, 2);
    ctx.fill();
    ctx.stroke();

    // Animal-hide tunic
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(-11, -7);
    ctx.lineTo(11, -7);
    ctx.lineTo(13, 13);
    ctx.lineTo(-13, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fur shoulder wrap
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(-12, -8, 24, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Head & wild dark hair
    ctx.fillStyle = '#d2956c';
    ctx.beginPath();
    ctx.arc(0, -16, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(0, -19, 11, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-3.5, -15, 1.5, 0, Math.PI * 2);
    ctx.arc(3.5, -15, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 5 Evolution Crystals
  const crystalColors: Array<[string, string, string]> = [
    ['crystal_1', '#38bdf8', '#e0f2fe'],
    ['crystal_2', '#2dd4bf', '#ccfbf1'],
    ['crystal_3', '#60a5fa', '#dbeafe'],
    ['crystal_4', '#10b981', '#d1fae5'],
    ['crystal_5', '#f59e0b', '#fef3c7'],
  ];
  crystalColors.forEach(([key, main, hi]) => {
    createCanvasTexture(scene, key, 64, 80, (ctx) => {
      const grad = ctx.createRadialGradient(32, 40, 4, 32, 40, 30);
      grad.addColorStop(0, hi);
      grad.addColorStop(0.45, main);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 80);

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = main;
      ctx.beginPath();
      ctx.moveTo(32, 10);
      ctx.lineTo(48, 34);
      ctx.lineTo(32, 68);
      ctx.lineTo(16, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner facet highlight
      ctx.fillStyle = hi;
      ctx.beginPath();
      ctx.moveTo(32, 14);
      ctx.lineTo(40, 34);
      ctx.lineTo(32, 54);
      ctx.lineTo(26, 34);
      ctx.closePath();
      ctx.fill();
    });
  });

  // Glowing Time Portal
  createCanvasTexture(scene, 'time_portal', 110, 140, (ctx) => {
    const cx = 55;
    const cy = 70;
    const outer = ctx.createRadialGradient(cx, cy, 10, cx, cy, 56);
    outer.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
    outer.addColorStop(0.4, 'rgba(45, 212, 191, 0.85)');
    outer.addColorStop(0.75, 'rgba(14, 165, 233, 0.5)');
    outer.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 50, 66, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone ancient portal ring
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 36, 52, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Golden chrono dial ticks
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 48);
      ctx.lineTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 56);
      ctx.stroke();
    }

    // Swirl core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18, 28, 0.3, 0, Math.PI * 1.6);
    ctx.stroke();
  });

  // Artifact Discovery Marker
  createCanvasTexture(scene, 'artifact_relic', 56, 56, (ctx) => {
    const glow = ctx.createRadialGradient(28, 26, 4, 28, 26, 26);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.85)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 56, 56);

    // Stone display base
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, 34, 28, 14, 3);
    ctx.fill();
    ctx.stroke();

    // Golden artifact orb/scroll
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(28, 23, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(25, 20, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Field Research Station Console
  createCanvasTexture(scene, 'console_monolith', 72, 96, (ctx) => {
    ctx.fillStyle = 'rgba(2, 12, 24, 0.35)';
    ctx.beginPath();
    ctx.ellipse(36, 88, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(14, 86);
    ctx.lineTo(18, 18);
    ctx.lineTo(36, 8);
    ctx.lineTo(54, 18);
    ctx.lineTo(58, 86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing holographic survey display screen
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.roundRect(22, 26, 28, 34, 4);
    ctx.fill();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(36, 43, 8, 0, Math.PI * 2);
    ctx.moveTo(28, 43);
    ctx.lineTo(44, 43);
    ctx.moveTo(36, 35);
    ctx.lineTo(36, 51);
    ctx.stroke();

    // Gold trim
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(20, 68, 32, 6);
  });

  // Snowy Pine Tree
  createCanvasTexture(scene, 'pine_tree', 84, 128, (ctx) => {
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(35, 92, 14, 30);

    const layers = [
      { y: 94, w: 38, h: 38, color: '#065f46' },
      { y: 70, w: 32, h: 36, color: '#047857' },
      { y: 46, w: 25, h: 34, color: '#059669' },
    ];
    layers.forEach((l) => {
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.moveTo(42, l.y - l.h);
      ctx.lineTo(42 + l.w, l.y);
      ctx.lineTo(42 - l.w, l.y);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(42, l.y - l.h);
      ctx.lineTo(42 + l.w * 0.48, l.y - l.h * 0.46);
      ctx.lineTo(42, l.y - l.h * 0.35);
      ctx.lineTo(42 - l.w * 0.48, l.y - l.h * 0.46);
      ctx.closePath();
      ctx.fill();
    });
  });

  // Lush Tropical Tree (Holosen / Pentas Sunda)
  createCanvasTexture(scene, 'tropical_tree', 96, 132, (ctx) => {
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(42, 126);
    ctx.quadraticCurveTo(45, 86, 48, 56);
    ctx.lineTo(54, 56);
    ctx.quadraticCurveTo(54, 88, 58, 126);
    ctx.closePath();
    ctx.fill();

    const puffs = [
      { x: 48, y: 46, r: 28, c: '#059669' },
      { x: 28, y: 54, r: 20, c: '#047857' },
      { x: 68, y: 54, r: 20, c: '#047857' },
      { x: 48, y: 34, r: 22, c: '#10b981' },
    ];
    puffs.forEach((p) => {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // Cave Entrance (Pleistosen)
  createCanvasTexture(scene, 'cave_arch', 170, 128, (ctx) => {
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, 124);
    ctx.quadraticCurveTo(18, 22, 85, 16);
    ctx.quadraticCurveTo(152, 22, 160, 124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snow on cave roof
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(26, 52);
    ctx.quadraticCurveTo(85, 8, 144, 52);
    ctx.quadraticCurveTo(116, 36, 85, 42);
    ctx.quadraticCurveTo(52, 36, 26, 52);
    ctx.closePath();
    ctx.fill();

    // Dark interior
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(42, 124);
    ctx.quadraticCurveTo(46, 56, 85, 52);
    ctx.quadraticCurveTo(124, 56, 128, 124);
    ctx.closePath();
    ctx.fill();

    // Warm cave painting glow inside
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(85, 86, 10, 0, Math.PI * 2);
    ctx.moveTo(70, 96);
    ctx.lineTo(100, 96);
    ctx.stroke();
  });

  // Early Human Hut (Holosen)
  createCanvasTexture(scene, 'holosen_hut', 124, 104, (ctx) => {
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.fillRect(24, 54, 76, 46);
    ctx.strokeRect(24, 54, 76, 46);

    // Thatched roof
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(10, 58);
    ctx.lineTo(62, 14);
    ctx.lineTo(114, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Door
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.roundRect(50, 68, 24, 32, [10, 10, 0, 0]);
    ctx.fill();
  });

  // Ancient Time Machine (Level 5 finale)
  createCanvasTexture(scene, 'time_machine', 180, 190, (ctx) => {
    const cx = 90;
    const cy = 92;
    const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 86);
    halo.addColorStop(0, 'rgba(251, 191, 36, 0.85)');
    halo.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
    halo.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 180, 190);

    // Stone dais
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(24, 152, 132, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Outer brass chrono ring
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();

    // Inner cyan chrono ring
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.stroke();

    // 5 Crystal sockets around the ring
    const socketColors = ['#38bdf8', '#2dd4bf', '#60a5fa', '#10b981', '#f59e0b'];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      ctx.fillStyle = socketColors[i];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  });

  // Particle textures (snowflake & sparkle)
  createCanvasTexture(scene, 'particle_snow', 12, 12, (ctx) => {
    const g = ctx.createRadialGradient(6, 6, 1, 6, 6, 6);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 12, 12);
  });

  createCanvasTexture(scene, 'particle_sparkle', 16, 16, (ctx) => {
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(10, 6);
    ctx.lineTo(16, 8);
    ctx.lineTo(10, 10);
    ctx.lineTo(8, 16);
    ctx.lineTo(6, 10);
    ctx.lineTo(0, 8);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
  });
}

function drawExplorerTexture(scene: Phaser.Scene, key: string, phase: number): void {
  createCanvasTexture(scene, key, 64, 68, (ctx) => drawExplorerFrame(ctx, phase));
}
