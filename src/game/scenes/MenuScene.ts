import Phaser from 'phaser';

interface OrbitCrystal {
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  angleOffset: number;
}

interface ParallaxEntry {
  obj: Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite | Phaser.GameObjects.Container;
  baseX: number;
  baseY: number;
  depthFactorX: number;
  depthFactorY: number;
}

export class MenuScene extends Phaser.Scene {
  private farMountains!: Phaser.GameObjects.TileSprite;
  private iceCliffs!: Phaser.GameObjects.TileSprite;
  private tundraMid!: Phaser.GameObjects.TileSprite;
  private fogFar!: Phaser.GameObjects.TileSprite;
  private fogNear!: Phaser.GameObjects.TileSprite;
  private auroraCurtainA!: Phaser.GameObjects.Image;
  private auroraCurtainB!: Phaser.GameObjects.Image;
  private waterShimmerGfx!: Phaser.GameObjects.Graphics;

  private portal!: Phaser.GameObjects.Image;
  private portalAuraOuter!: Phaser.GameObjects.Arc;
  private portalAuraCore!: Phaser.GameObjects.Arc;
  private crystals: OrbitCrystal[] = [];
  private mammoth!: Phaser.GameObjects.Sprite;
  private mammothShadow!: Phaser.GameObjects.Ellipse;
  private explorer!: Phaser.GameObjects.Sprite;
  private explorerLantern!: Phaser.GameObjects.Arc;

  private parallaxItems: ParallaxEntry[] = [];
  private pointerNormX = 0;
  private pointerNormY = 0;
  private smoothParX = 0;
  private smoothParY = 0;
  private elapsed = 0;

  private readonly portalX = 1048;
  private readonly portalY = 408;

  constructor() {
    super('MenuScene');
  }

  public create(): void {
    const w = 1280;
    const h = 720;

    this.elapsed = 0;
    this.crystals = [];
    this.parallaxItems = [];
    this.pointerNormX = 0;
    this.pointerNormY = 0;
    this.smoothParX = 0;
    this.smoothParY = 0;

    this.ensureMenuPainterlyTextures();

    // 1. Rich Twilight Aurora Sky & Starfield (reusing Level 4 painterly sky texture)
    this.add.image(w / 2, h / 2, 'l4_aurora_sky').setDepth(0);

    // Subtle twinkling stars over upper midnight dome
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: 40, max: w - 40 },
        y: { min: 16, max: 210 },
        lifespan: { min: 2600, max: 4800 },
        scale: { start: 0.14, end: 0 },
        alpha: { start: 0.65, end: 0 },
        frequency: 170,
        tint: [0xe0f2fe, 0xbae6fd, 0xfef3c7],
      })
      .setDepth(1);

    // 2. Silky Layered Aurora Borealis Curtains (animated organic ribbons, zero flat lines)
    this.auroraCurtainA = this.add
      .image(w * 0.54, 165, 'menu_aurora_curtain')
      .setDepth(2)
      .setAlpha(0.74)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.auroraCurtainB = this.add
      .image(w * 0.68, 195, 'menu_aurora_curtain')
      .setDepth(3)
      .setScale(1.18, 0.82)
      .setFlipX(true)
      .setAlpha(0.46)
      .setTint(0x38bdf8)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Luminous Glacial Moon with atmospheric ice halo
    const moonContainer = this.add.container(945, 118).setDepth(3);
    const moonHaloFar = this.add
      .circle(0, 0, 128, 0x38bdf8, 0.1)
      .setBlendMode(Phaser.BlendModes.ADD);
    const moonHaloMid = this.add
      .circle(0, 0, 74, 0xbae6fd, 0.18)
      .setBlendMode(Phaser.BlendModes.ADD);
    const moonBody = this.add.image(0, 0, 'menu_glacial_moon');
    moonContainer.add([moonHaloFar, moonHaloMid, moonBody]);
    this.registerParallax(moonContainer, 945, 118, 4, 2);

    // 3. Majestic Snow-Covered Mountain Ranges (reusing painterly Level 3 alpine texture)
    this.farMountains = this.add
      .tileSprite(w / 2, 344, 1360, 400, 'l3_mountains_far')
      .setDepth(5)
      .setTint(0xbce3fa);
    this.registerParallax(this.farMountains, w / 2, 344, 8, 3);

    // Distant atmospheric valley fog separating mountains and glaciers
    this.fogFar = this.add
      .tileSprite(w / 2, 468, 1360, 170, 'l1_fog_wisp')
      .setDepth(6)
      .setAlpha(0.46)
      .setTint(0xbae6fd);

    // 4. Detailed Faceted Glaciers & Ice Cliffs (reusing painterly Level 3 ice cliffs)
    this.iceCliffs = this.add
      .tileSprite(w / 2, 442, 1360, 360, 'l3_ice_cliffs_mid')
      .setDepth(8)
      .setTint(0xdbeafe);
    this.registerParallax(this.iceCliffs, w / 2, 442, 14, 4);

    // Frozen glacial bay with animated moonlit shimmer & drifting ice floes
    this.add.image(w / 2, 545, 'menu_frozen_bay').setDepth(9);
    this.waterShimmerGfx = this.add.graphics().setDepth(10);

    // Painterly snowy tundra foothills
    this.tundraMid = this.add
      .tileSprite(w / 2, 496, 1360, 360, 'l4_tundra_mid')
      .setDepth(11)
      .setAlpha(0.92);
    this.registerParallax(this.tundraMid, w / 2, 496, 18, 5);

    // Volumetric atmospheric light rays descending onto the glacier & portal
    const rayConfigs = [
      { x: 640, y: 230, alpha: 0.16, tint: 0x99f6e4, scale: 1.05 },
      { x: 890, y: 220, alpha: 0.22, tint: 0xbae6fd, scale: 1.15 },
      { x: 1065, y: 235, alpha: 0.28, tint: 0x5eead4, scale: 1.22 },
    ];
    rayConfigs.forEach((rc, idx) => {
      const ray = this.add
        .image(rc.x, rc.y, 'l1_god_ray')
        .setDepth(12)
        .setScale(rc.scale)
        .setAlpha(rc.alpha)
        .setTint(rc.tint)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: ray,
        alpha: { from: rc.alpha * 0.55, to: rc.alpha * 1.45 },
        duration: 3100 + idx * 550,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // 5. Sculpted Painterly Foreground Snow Cliff & Glacial Overlook
    const foregroundRidge = this.add
      .image(w / 2, h - 145, 'menu_foreground_ridge')
      .setDepth(16);
    this.registerParallax(foregroundRidge, w / 2, h - 145, 22, 6);

    // Organic snow-dusted conifers & tundra shrubs (reusing upgraded HD Level 2–4 foliage)
    const pines = [
      { x: 562, y: 586, s: 0.72, d: 15, alpha: 0.82 },
      { x: 622, y: 598, s: 0.86, d: 17, alpha: 0.94 },
      { x: 1196, y: 582, s: 0.94, d: 17, alpha: 0.95 },
      { x: 1252, y: 608, s: 1.08, d: 19, alpha: 1 },
    ];
    pines.forEach((p) => {
      const tree = this.add
        .image(p.x, p.y, 'hd_pine_tree')
        .setOrigin(0.5, 0.94)
        .setScale(p.s)
        .setAlpha(p.alpha)
        .setDepth(p.d);
      this.registerParallax(tree, p.x, p.y, 20, 5);
    });

    [
      { x: 668, y: 606, s: 0.92 },
      { x: 838, y: 616, s: 0.85 },
      { x: 1148, y: 604, s: 0.96 },
    ].forEach((sh) => {
      const shrub = this.add
        .image(sh.x, sh.y, 'hd_tundra_shrub')
        .setOrigin(0.5, 0.86)
        .setScale(sh.s)
        .setDepth(18);
      this.registerParallax(shrub, sh.x, sh.y, 22, 6);
    });

    // 6. Cinematic Glowing Time Portal Surrounded by Five Orbiting Evolution Crystals
    this.portalAuraOuter = this.add
      .circle(this.portalX, this.portalY, 134, 0x2dd4bf, 0.16)
      .setDepth(19)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.portalAuraCore = this.add
      .circle(this.portalX, this.portalY, 72, 0x38bdf8, 0.28)
      .setDepth(20)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Sculpted ice pedestal grounding the Time Portal into the cliff
    const portalBase = this.add.graphics().setDepth(20);
    portalBase.fillStyle(0x0c243b, 0.92);
    portalBase.fillEllipse(this.portalX, this.portalY + 94, 152, 30);
    portalBase.lineStyle(2, 0x5eead4, 0.65);
    portalBase.strokeEllipse(this.portalX, this.portalY + 94, 152, 30);

    this.portal = this.add
      .image(this.portalX, this.portalY, 'hd_time_portal')
      .setDepth(24)
      .setScale(1.18);

    // Subtle rising golden-turquoise portal energy sparks
    this.add
      .particles(this.portalX, this.portalY + 20, 'l1_soft_mote', {
        x: { min: -58, max: 58 },
        y: { min: -60, max: 65 },
        lifespan: { min: 2200, max: 3800 },
        speedY: { min: -34, max: -12 },
        speedX: { min: -12, max: 12 },
        scale: { start: 0.44, end: 0 },
        alpha: { start: 0.72, end: 0 },
        frequency: 110,
        tint: [0x5eead4, 0x38bdf8, 0xfbbf24],
      })
      .setDepth(25);

    // 5 Floating Evolution Crystals orbiting gracefully in 3D depth around the Time Portal
    const crystalHexes = [0x38bdf8, 0x2dd4bf, 0x60a5fa, 0x34d399, 0xfbbf24];
    for (let i = 1; i <= 5; i++) {
      const halo = this.add
        .circle(this.portalX, this.portalY, 22, crystalHexes[i - 1], 0.3)
        .setDepth(26)
        .setBlendMode(Phaser.BlendModes.ADD);
      const sprite = this.add
        .image(this.portalX, this.portalY, `crystal_${i}`)
        .setDepth(27)
        .setScale(0.68);
      this.crystals.push({
        sprite,
        halo,
        angleOffset: ((i - 1) * Math.PI * 2) / 5,
      });
    }

    // 7. Detailed Painterly Woolly Mammoth (reusing upgraded HD mammoth sprite + animation)
    this.mammothShadow = this.add
      .ellipse(738, 608, 128, 22, 0x020617, 0.42)
      .setDepth(21);

    this.mammoth = this.add
      .sprite(738, 606, 'hd_mammoth_0')
      .setOrigin(0.5, 0.92)
      .setScale(1.16)
      .setDepth(23);
    this.mammoth.play('hd-mammoth-walk');

    // 8. Larger, Recognizable Animated Explorer Character with Warm Lantern Glow
    const heroX = 908;
    const heroY = 612;
    this.add.ellipse(heroX, heroY + 2, 58, 14, 0x020617, 0.48).setDepth(25);

    this.explorerLantern = this.add
      .circle(heroX + 26, heroY - 58, 118, 0xfbbf24, 0.19)
      .setDepth(27)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.explorer = this.add
      .sprite(heroX, heroY, 'hero_idle_0')
      .setOrigin(0.5, 0.94)
      .setScale(1.22)
      .setDepth(28);
    this.explorer.play('hero-idle');

    // 9. Layered Atmospheric Fog & Two-Depth Drifting Snow Particles
    this.fogNear = this.add
      .tileSprite(w / 2, 668, 1360, 170, 'l1_fog_wisp')
      .setDepth(32)
      .setAlpha(0.36)
      .setTint(0xdbeafe);

    // Distant slow snow
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: -40, max: w + 40 },
        y: -14,
        lifespan: 9200,
        speedY: { min: 22, max: 46 },
        speedX: { min: -22, max: -4 },
        scale: { start: 0.24, end: 0.1 },
        alpha: { start: 0.48, end: 0.05 },
        frequency: 90,
        quantity: 1,
        tint: [0xe0f2fe, 0xbae6fd],
      })
      .setDepth(14);

    // Nearer drifting snow flakes
    this.add
      .particles(0, 0, 'l1_soft_mote', {
        x: { min: -60, max: w + 60 },
        y: -16,
        lifespan: 6800,
        speedY: { min: 44, max: 88 },
        speedX: { min: -38, max: -10 },
        scale: { start: 0.46, end: 0.16 },
        alpha: { start: 0.78, end: 0.08 },
        frequency: 62,
        quantity: 2,
        tint: [0xffffff, 0xe0f2fe, 0xbae6fd],
      })
      .setDepth(34);

    // Subtle mouse-driven parallax (gracefully inert on touch / static screens)
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      this.pointerNormX = Phaser.Math.Clamp((p.x / w - 0.5) * 2, -1, 1);
      this.pointerNormY = Phaser.Math.Clamp((p.y / h - 0.5) * 2, -1, 1);
    });
  }

  private registerParallax(
    obj: Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite | Phaser.GameObjects.Container,
    baseX: number,
    baseY: number,
    depthFactorX: number,
    depthFactorY: number
  ): void {
    this.parallaxItems.push({ obj, baseX, baseY, depthFactorX, depthFactorY });
  }

  private ensureMenuPainterlyTextures(): void {
    // 1. Silky Vertical Aurora Borealis Curtain
    if (!this.textures.exists('menu_aurora_curtain')) {
      const tex = this.textures.createCanvas('menu_aurora_curtain', 1100, 320);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 1100, 320);

        for (let i = 0; i < 62; i++) {
          const t = i / 61;
          const x = 40 + t * 1020;
          const waveY = 128 + Math.sin(t * Math.PI * 2.4) * 42 + Math.cos(t * Math.PI * 5.2) * 16;
          const beamH = 120 + Math.sin(t * Math.PI * 3.1) * 44;
          const edgeFade = Math.sin(t * Math.PI);

          const grad = ctx.createLinearGradient(x, waveY - beamH * 0.7, x, waveY + beamH * 0.45);
          grad.addColorStop(0, 'rgba(45, 212, 191, 0)');
          grad.addColorStop(0.28, `rgba(45, 212, 191, ${(0.22 * edgeFade).toFixed(3)})`);
          grad.addColorStop(0.62, `rgba(56, 189, 248, ${(0.28 * edgeFade).toFixed(3)})`);
          grad.addColorStop(0.84, `rgba(110, 231, 183, ${(0.18 * edgeFade).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(110, 231, 183, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(x, waveY, 26, beamH * 0.55, -0.08, 0, Math.PI * 2);
          ctx.fill();
        }
        tex.refresh();
      }
    }

    // 2. Soft Painterly Glacial Moon
    if (!this.textures.exists('menu_glacial_moon')) {
      const tex = this.textures.createCanvas('menu_glacial_moon', 96, 96);
      if (tex) {
        const ctx = tex.getContext();
        const cx = 48;
        const cy = 48;
        const g = ctx.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, 40);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.55, '#e0f2fe');
        g.addColorStop(0.88, '#93c5fd');
        g.addColorStop(1, 'rgba(147, 197, 253, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, 40, 0, Math.PI * 2);
        ctx.fill();

        // Delicate moon surface shading
        ctx.fillStyle = 'rgba(125, 211, 252, 0.18)';
        ctx.beginPath();
        ctx.arc(cx + 9, cy - 6, 9, 0, Math.PI * 2);
        ctx.arc(cx - 8, cy + 10, 12, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy + 12, 6, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
      }
    }

    // 3. Frozen Glacial Bay Water Surface
    if (!this.textures.exists('menu_frozen_bay')) {
      const tex = this.textures.createCanvas('menu_frozen_bay', 1280, 160);
      if (tex) {
        const ctx = tex.getContext();
        const g = ctx.createLinearGradient(0, 0, 0, 160);
        g.addColorStop(0, 'rgba(7, 36, 62, 0.92)');
        g.addColorStop(0.45, 'rgba(12, 74, 110, 0.88)');
        g.addColorStop(1, 'rgba(4, 19, 34, 0.98)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1280, 160);

        // Soft moonlit turquoise reflection path on water
        const refl = ctx.createRadialGradient(945, 36, 12, 945, 52, 240);
        refl.addColorStop(0, 'rgba(186, 230, 253, 0.38)');
        refl.addColorStop(0.5, 'rgba(45, 212, 191, 0.16)');
        refl.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = refl;
        ctx.fillRect(620, 0, 660, 140);
        tex.refresh();
      }
    }

    // 4. Sculpted Painterly Foreground Snow Cliff & Glacial Overlook
    if (!this.textures.exists('menu_foreground_ridge')) {
      const tex = this.textures.createCanvas('menu_foreground_ridge', 1280, 290);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 1280, 290);

        // Compute organic multi-harmonic ridge profile
        const pts: Array<{ x: number; y: number }> = [];
        for (let x = 0; x <= 1280; x += 12) {
          const t = x / 1280;
          // Gently descends on the left for clear menu space, rises into a scenic snow overlook on the right
          const baseSlope = 144 - Math.sin(t * Math.PI * 0.95) * 24 - t * 22;
          const drift =
            Math.sin(t * Math.PI * 5.2 + 0.6) * 9 +
            Math.cos(t * Math.PI * 11.4) * 3.5;
          pts.push({ x, y: baseSlope + drift });
        }

        // Deep basalt & glacial rock mass
        const rockGrad = ctx.createLinearGradient(0, 88, 0, 290);
        rockGrad.addColorStop(0, '#163858');
        rockGrad.addColorStop(0.32, '#0c243d');
        rockGrad.addColorStop(0.75, '#071729');
        rockGrad.addColorStop(1, '#030b15');
        ctx.fillStyle = rockGrad;
        ctx.beginPath();
        ctx.moveTo(0, 290);
        pts.forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.lineTo(1280, 290);
        ctx.closePath();
        ctx.fill();

        // Subtle organic rock strata & glacial ice cracks inside cliff
        ctx.save();
        ctx.clip();
        for (let s = 0; s < 5; s++) {
          ctx.fillStyle = s % 2 === 0 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(2, 10, 22, 0.34)';
          ctx.beginPath();
          ctx.moveTo(0, 155 + s * 28);
          for (let x = 0; x <= 1280; x += 32) {
            const sy = 152 + s * 28 + Math.sin(x * 0.008 + s * 1.4) * 11;
            ctx.lineTo(x, sy);
          }
          ctx.lineTo(1280, 290);
          ctx.lineTo(0, 290);
          ctx.closePath();
          ctx.fill();
        }

        // Thick painterly wind-swept snow blanket hugging the upper ridge
        const snowGrad = ctx.createLinearGradient(0, 82, 0, 188);
        snowGrad.addColorStop(0, '#f0f9ff');
        snowGrad.addColorStop(0.38, '#bae6fd');
        snowGrad.addColorStop(0.78, '#60a5fa');
        snowGrad.addColorStop(1, 'rgba(30, 58, 95, 0)');
        ctx.fillStyle = snowGrad;
        ctx.beginPath();
        ctx.moveTo(0, pts[0].y);
        pts.forEach((p) => ctx.lineTo(p.x, p.y));
        for (let i = pts.length - 1; i >= 0; i--) {
          const p = pts[i];
          const thick = 48 + Math.sin(p.x * 0.014) * 16 + Math.cos(p.x * 0.032) * 7;
          ctx.lineTo(p.x, p.y + thick);
        }
        ctx.closePath();
        ctx.fill();

        // Warm golden lantern pool on snow beneath Explorer (x ~ 908)
        const lanternPool = ctx.createRadialGradient(912, 178, 8, 912, 178, 125);
        lanternPool.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
        lanternPool.addColorStop(0.55, 'rgba(251, 191, 36, 0.09)');
        lanternPool.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = lanternPool;
        ctx.fillRect(770, 90, 290, 170);

        // Luminous turquoise portal spill on snow (x ~ 1048)
        const portalPool = ctx.createRadialGradient(1048, 142, 10, 1048, 142, 155);
        portalPool.addColorStop(0, 'rgba(45, 212, 191, 0.34)');
        portalPool.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)');
        portalPool.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = portalPool;
        ctx.fillRect(880, 75, 340, 160);
        ctx.restore();

        // Crisp moonlit ice rim highlight along crest
        ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y + 1);
          else ctx.lineTo(p.x, p.y + 1);
        });
        ctx.stroke();

        tex.refresh();
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 40) * 0.001;
    this.elapsed += dt;

    // Smooth ambient + gentle pointer parallax
    const ambientDriftX = Math.sin(this.elapsed * 0.28) * 0.24;
    const ambientDriftY = Math.cos(this.elapsed * 0.22) * 0.16;
    const targetX = this.pointerNormX * 0.65 + ambientDriftX;
    const targetY = this.pointerNormY * 0.55 + ambientDriftY;
    this.smoothParX = Phaser.Math.Linear(this.smoothParX, targetX, Math.min(1, dt * 2.5));
    this.smoothParY = Phaser.Math.Linear(this.smoothParY, targetY, Math.min(1, dt * 2.5));

    for (const item of this.parallaxItems) {
      item.obj.x = item.baseX - this.smoothParX * item.depthFactorX;
      item.obj.y = item.baseY - this.smoothParY * item.depthFactorY;
    }

    // Slow atmospheric cloud/fog & distant mountain drift
    this.fogFar.tilePositionX += 9 * dt;
    this.fogNear.tilePositionX -= 16 * dt;

    // Silky aurora curtains gently swaying and breathing
    this.auroraCurtainA.x = 690 + Math.sin(this.elapsed * 0.34) * 32 - this.smoothParX * 6;
    this.auroraCurtainA.setAlpha(0.62 + Math.sin(this.elapsed * 0.65) * 0.16);
    this.auroraCurtainB.x = 870 + Math.cos(this.elapsed * 0.28) * 28 - this.smoothParX * 9;
    this.auroraCurtainB.setAlpha(0.38 + Math.cos(this.elapsed * 0.52) * 0.14);

    // Subtle animated glacial bay shimmer & ice floes
    this.waterShimmerGfx.clear();
    this.waterShimmerGfx.lineStyle(1.8, 0xbae6fd, 0.32);
    for (let row = 0; row < 4; row++) {
      const wy = 496 + row * 15;
      const sx = 820 + Math.sin(this.elapsed * 0.9 + row * 1.4) * 26;
      const sw = 185 - row * 22;
      this.waterShimmerGfx.lineBetween(sx, wy, sx + sw, wy);
    }

    // Natural Woolly Mammoth pacing gently across the snowy ridge
    if (this.mammoth) {
      const offset = Math.sin(this.elapsed * 0.26) * 38;
      const mx = 738 + offset - this.smoothParX * 22;
      this.mammoth.x = mx;
      this.mammoth.setFlipX(Math.cos(this.elapsed * 0.26) < 0);
      this.mammothShadow.x = mx;
    }

    // Subtle explorer lantern warm breathing flicker
    if (this.explorerLantern && this.explorer) {
      this.explorer.x = 908 - this.smoothParX * 22;
      this.explorerLantern.x = this.explorer.x + 26;
      this.explorerLantern.setAlpha(0.16 + Math.sin(this.elapsed * 4.2) * 0.045);
      this.explorerLantern.setScale(0.96 + Math.sin(this.elapsed * 3.1) * 0.05);
    }

    // Cinematic Time Portal breathing & 5 Evolution Crystals orbiting in 3D depth
    const px = this.portalX - this.smoothParX * 20;
    const py = this.portalY - this.smoothParY * 5;
    if (this.portal) {
      this.portal.setPosition(px, py);
      this.portal.setScale(1.16 + Math.sin(this.elapsed * 2.1) * 0.04);
      this.portal.setAlpha(0.92 + Math.sin(this.elapsed * 2.8) * 0.08);
    }
    this.portalAuraOuter.setPosition(px, py);
    this.portalAuraOuter.setScale(0.95 + Math.sin(this.elapsed * 1.6) * 0.08);
    this.portalAuraCore.setPosition(px, py);
    this.portalAuraCore.setScale(0.96 + Math.cos(this.elapsed * 2.3) * 0.07);

    this.crystals.forEach((c) => {
      const a = this.elapsed * 0.72 + c.angleOffset;
      const rx = 104;
      const ry = 52;
      const cx = px + Math.cos(a) * rx;
      const cy = py + Math.sin(a) * ry - 8;
      const depthNorm = (Math.sin(a) + 1) * 0.5; // 0 = behind portal, 1 = front of portal
      const scale = 0.54 + depthNorm * 0.34;
      const isFront = Math.sin(a) >= 0;

      c.sprite.setPosition(cx, cy);
      c.sprite.setScale(scale);
      c.sprite.setAlpha(0.74 + depthNorm * 0.26);
      c.sprite.setDepth(isFront ? 29 : 21);

      c.halo.setPosition(cx, cy);
      c.halo.setScale(0.65 + depthNorm * 0.48);
      c.halo.setAlpha(0.18 + depthNorm * 0.24);
      c.halo.setDepth(isFront ? 28 : 20);
    });
  }
}
