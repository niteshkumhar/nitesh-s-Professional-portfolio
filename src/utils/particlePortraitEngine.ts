export type ParticleStageMode = 'morph' | 'portrait' | 'vortex' | 'disperse';

export interface PortraitParticle {
  /** Normalized 3D resting position matching true photo proportions */
  bx: number;
  by: number;
  bz: number;
  /** Current animated 3D position */
  x: number;
  y: number;
  z: number;
  /** True sampled photo RGB color channels (0..255) */
  r: number;
  g: number;
  b: number;
  /** Normalized image luminance 0..1 */
  lum: number;
  /** Foreground cutout alpha 0..1 */
  cutout: number;
  /** Deterministic phase offset per particle */
  phase: number;
}

/**
 * Computes a natural portrait cutout mask from RGBA pixels:
 * floods away bright/neutral office background pixels while respecting a natural
 * diagonal shoulder line so blurred background desks/monitors never attach to the shoulders,
 * and preserving 100% of the subject's real hair, ears, face, collar, tie, and blazer shape.
 */
export function computePortraitCutoutMask(
  data: Uint8ClampedArray,
  width: number,
  height: number
): Float32Array {
  const total = width * height;
  const mask = new Float32Array(total);
  if (width <= 4 || height <= 4 || data.length < total * 4) {
    mask.fill(1);
    return mask;
  }

  // Fast check: if image already supplies an alpha channel cutout (like a Photoroom PNG), honor it directly
  let transparentCount = 0;
  const step = Math.max(1, Math.floor(total / 1200));
  let sampledCount = 0;
  for (let p = 0; p < total; p += step) {
    sampledCount += 1;
    if (data[p * 4 + 3] < 240) transparentCount += 1;
  }

  if (transparentCount > sampledCount * 0.02) {
    for (let y = 0; y < height; y += 1) {
      const ny = (y / (height - 1)) * 2 - 1;
      const bottomFade = ny > 0.72 ? Math.max(0, 1 - (ny - 0.72) / 0.16) : 1;
      for (let x = 0; x < width; x += 1) {
        const idx = y * width + x;
        const alpha = data[idx * 4 + 3] / 255;
        mask[idx] = alpha < 0.08 ? 0 : alpha * bottomFade;
      }
    }
    return mask;
  }

  const visitedBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isProbableBackground = (idxPx: number, nx: number, ny: number): boolean => {
    const absX = Math.abs(nx);

    // Protect central face, hair crown, jaw, neck, white collar, and blue tie
    if (absX < 0.22 && ny > -0.82 && ny < 0.92) return false;
    const innerHeadDx = nx / 0.34;
    const innerHeadDy = (ny + 0.16) / 0.56;
    if (innerHeadDx * innerHeadDx + innerHeadDy * innerHeadDy < 0.9) return false;

    const i = idxPx * 4;
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const skinDiff = r - b;
    const isGreenPlant = g > r + 0.015 && g > b + 0.015;

    // Above shoulders (ny < 0.42): smooth temple-to-jaw curve removes office background & window edge without stepped notches
    if (ny < 0.42) {
      if (absX > 0.49) return true;
      if (ny < -0.66 && absX > 0.34) return true;
      const templeT = ny < -0.38 ? 0 : Math.min(1, (ny + 0.38) / 0.38);
      const smoothLimit =
        ny > 0.02
          ? Math.max(0.24, 0.35 - (ny - 0.02) * 0.38)
          : 0.415 - templeT * 0.065;
      if (ny >= -0.32 && absX > smoothLimit + 0.015) return true;
      if (isGreenPlant) return true;
      if (lum < 0.26 && absX < smoothLimit && ny > -0.88) return false;
      if (skinDiff > 0.075 && lum > 0.2 && lum < 0.85 && absX < smoothLimit) return false;
      return lum > 0.3 && skinDiff < 0.095;
    }

    // Diagonal blazer shoulder ceiling
    const shoulderCeiling = 0.44 + Math.max(0, absX - 0.22) * 0.46;
    if (absX > 0.23 && ny < shoulderCeiling) {
      return true;
    }

    // White shirt & blue tie strictly stay inside absX <= 0.23; blazer outside is dark (lum < 0.27)
    if (absX <= 0.23) return false;
    return lum > 0.27 || isGreenPlant;
  };

  const enqueue = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visitedBg[idx]) return;
    const nx = (x / (width - 1)) * 2 - 1;
    const ny = (y / (height - 1)) * 2 - 1;
    if (!isProbableBackground(idx, nx, ny)) return;
    visitedBg[idx] = 1;
    queue[tail] = idx;
    tail += 1;
  };

  for (let x = 0; x < width; x += 1) {
    enqueue(x, 0);
  }
  for (let y = 0; y < Math.floor(height * 0.9); y += 1) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const cx = curr % width;
    const cy = (curr - cx) / width;
    if (cx > 0) enqueue(cx - 1, cy);
    if (cx + 1 < width) enqueue(cx + 1, cy);
    if (cy > 0) enqueue(cx, cy - 1);
    if (cy + 1 < height) enqueue(cx, cy + 1);
  }

  for (let y = 0; y < height; y += 1) {
    const ny = (y / (height - 1)) * 2 - 1;
    const bottomFade = ny > 0.8 ? Math.max(0, 1 - (ny - 0.8) / 0.16) : 1;
    const topFade = ny < -0.92 ? Math.max(0, (ny + 0.99) / 0.07) : 1;
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      const nx = (x / (width - 1)) * 2 - 1;
      const sideFade = Math.abs(nx) > 0.88 ? Math.max(0, 1 - (Math.abs(nx) - 0.88) / 0.1) : 1;
      mask[idx] = visitedBg[idx] ? 0 : bottomFade * topFade * sideFade;
    }
  }

  const feathered = new Float32Array(total);
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const idx = y * width + x;
      feathered[idx] =
        (mask[idx - width - 1] +
          mask[idx - width] +
          mask[idx - width + 1] +
          mask[idx - 1] +
          mask[idx] * 2 +
          mask[idx + 1] +
          mask[idx + width - 1] +
          mask[idx + width] +
          mask[idx + width + 1]) /
        10;
    }
  }

  return feathered;
}

/**
 * Natural anatomical silhouette helper for synthetic buffers and bounds checks.
 */
export function computePortraitSilhouetteMask(nx: number, ny: number): number {
  if (ny > 0.9 || ny < -0.96) return 0;
  const absX = Math.abs(nx);
  if (ny < 0.4) {
    const headDx = nx / 0.5;
    const headDy = (ny + 0.18) / 0.68;
    return Math.max(0, Math.min(1, (1.03 - Math.hypot(headDx, headDy)) / 0.12));
  }
  const shoulderCeiling = 0.4 + Math.max(0, absX - 0.24) * 0.48;
  if (absX > 0.25 && ny < shoulderCeiling) return 0;
  const sideFade = absX > 0.88 ? Math.max(0, 1 - (absX - 0.88) / 0.1) : 1;
  const bottomFade = ny > 0.84 ? Math.max(0, 1 - (ny - 0.84) / 0.12) : 1;
  return sideFade * bottomFade;
}

/**
 * Subtle flat-friendly 2.5D relief depth so mouse parallax tilts smoothly
 * without ever bulging facial anatomy into a spherical/circular distortion.
 */
export function estimateBustDepth(nx: number, ny: number, lum: number): number {
  const centerFalloff = Math.max(0, 1 - Math.hypot(nx * 0.85, (ny + 0.1) * 0.85)) * 0.08;
  return centerFalloff + lum * 0.05 - 0.04;
}

/**
 * Flowing organic Lissajous / toroidal vortex target matching the opening choreography.
 */
export function computeVortexTarget(
  index: number,
  total: number,
  time: number,
  funnelProgress: number
): { x: number; y: number; z: number } {
  const safeTotal = Math.max(1, total);
  const t = (index / safeTotal) * Math.PI * 2;
  const band = index % 10;
  const hash = Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 1;

  let vx: number;
  let vy: number;
  let vz: number;

  if (band >= 7) {
    const ringTheta = t * 3 + time * 0.45;
    const ringR = 0.64 + hash * 0.22;
    vx = Math.cos(ringTheta) * ringR;
    vy = Math.sin(ringTheta) * ringR * 0.96 + 0.02;
    vz = Math.sin(ringTheta * 2 + time * 0.7) * 0.15;
  } else {
    const phase = t + time * 0.8 + (band % 2) * 0.14;
    const rMod = 0.42 + 0.2 * Math.sin(3 * phase - time * 0.45);
    const tubeScatter = (hash - 0.5) * 0.05;
    vx = Math.cos(phase) * (rMod + tubeScatter);
    vy = Math.sin(phase) * (rMod + tubeScatter) * 0.96 + 0.02;
    vz = Math.cos(3 * phase + time) * 0.2;
  }

  if (funnelProgress > 0) {
    const p = Math.max(0, Math.min(1, funnelProgress));
    const swirl = p * 5.4;
    const coneShrink = Math.max(0.08, 1 - p * 0.88);
    const cosS = Math.cos(swirl);
    const sinS = Math.sin(swirl);
    const rx = (vx * cosS - vz * sinS) * coneShrink;
    const rz = (vx * sinS + vz * cosS) * coneShrink;
    vx = rx;
    vz = rz;
    vy = vy * (1 - p * 0.55) + (1 - hash) * p * 0.34 - 0.18 * p;
  }

  return { x: vx, y: vy, z: vz };
}

/**
 * Extracts ~11,000-13,500 true-color micro-particles preserving the user's real photo proportions & lighting.
 */
export function sampleParticlesFromRGBA(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  cols = 130,
  rows = 136,
  aspectRatio = 1
): PortraitParticle[] {
  if (width <= 4 || height <= 4 || data.length < width * height * 4) {
    return buildProceduralFallbackBust();
  }

  const cutoutMask = computePortraitCutoutMask(data, width, height);
  const particles: PortraitParticle[] = [];
  const safeAspect = Math.max(0.6, Math.min(1.8, aspectRatio));
  const yScale = 0.9 / safeAspect;

  for (let row = 0; row < rows; row += 1) {
    const v = row / Math.max(1, rows - 1);
    const py = Math.min(height - 1, Math.max(0, Math.floor(v * (height - 1))));

    for (let col = 0; col < cols; col += 1) {
      const stagger = row % 2 === 0 ? 0 : 0.45 / cols;
      const u = col / Math.max(1, cols - 1) + stagger;
      const px = Math.min(width - 1, Math.max(0, Math.floor(u * (width - 1))));

      const nx = u * 2 - 1;
      const ny = v * 2 - 1;

      const cutout = cutoutMask[py * width + px] ?? 0;
      if (cutout < 0.16) continue;

      const idx = (py * width + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      const hash = Math.abs(Math.sin((row * 131 + col * 197) * 12.9898) * 43758.5453) % 1;
      const bz = estimateBustDepth(nx, ny, lum);
      const bx = nx * 0.9 + (hash - 0.5) * 0.0025;
      const by = ny * yScale;

      particles.push({
        bx,
        by,
        bz,
        x: bx,
        y: by,
        z: bz,
        r,
        g,
        b,
        lum,
        cutout,
        phase: hash * Math.PI * 2,
      });
    }
  }

  return particles.length >= 350 ? particles : buildProceduralFallbackBust();
}

/**
 * Deterministic fallback bust when image pixels are unavailable.
 */
export function buildProceduralFallbackBust(): PortraitParticle[] {
  const particles: PortraitParticle[] = [];
  const cols = 88;
  const rows = 96;
  for (let row = 0; row < rows; row += 1) {
    const ny = (row / (rows - 1)) * 2 - 1;
    for (let col = 0; col < cols; col += 1) {
      const nx = (col / (cols - 1)) * 2 - 1;
      const mask = computePortraitSilhouetteMask(nx, ny);
      if (mask < 0.15) continue;
      const radial = Math.max(0.2, 1 - Math.hypot(nx, ny + 0.12));
      const hash = Math.abs(Math.sin((row * 97 + col * 173) * 12.9898) * 43758.5453) % 1;
      const bz = estimateBustDepth(nx, ny, radial);
      const tone = Math.round(90 + radial * 110);
      particles.push({
        bx: nx * 0.9,
        by: ny * 0.9,
        bz,
        x: nx * 0.9,
        y: ny * 0.9,
        z: bz,
        r: tone,
        g: Math.round(tone * 0.9),
        b: Math.round(tone * 0.85),
        lum: radial,
        cutout: mask,
        phase: hash * Math.PI * 2,
      });
    }
  }
  return particles;
}

/**
 * Projects a 3D point rotated gently by yaw (Y) & pitch (X) with high focal length
 * so natural photo aspect ratio and facial proportions remain faithful.
 */
export function projectPoint3D(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  centerX: number,
  centerY: number,
  scale: number,
  cameraDist = 7.5
): { sx: number; sy: number; depth: number; perspective: number } {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);

  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const perspective = cameraDist / Math.max(1.2, cameraDist - z2);
  return {
    sx: centerX + x1 * scale * perspective,
    sy: centerY + y2 * scale * perspective,
    depth: z2,
    perspective,
  };
}

export type OrbitPlaquePhase =
  | 'intro_name'
  | 'orbit_to_role'
  | 'hold_role'
  | 'orbit_to_name'
  | 'settled_rotate';

export interface OrbitPlaqueState {
  angle: number;
  activeLabel: 'NITESH KUMHAR' | 'MCA DATA SCIENCE';
  phase: OrbitPlaquePhase;
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Choreographs the 3D orbital nameplate animation:
 * 1. Shows "NITESH KUMHAR" in front (0..1.6s)
 * 2. Orbits 180deg around the portrait to reveal "MCA DATA SCIENCE" (1.6..4.0s)
 * 3. Holds "MCA DATA SCIENCE" in front (4.0..5.8s)
 * 4. Orbits 180deg back around the portrait to "NITESH KUMHAR" (5.8..8.2s)
 * 5. Stays centered on "NITESH KUMHAR" with continuous gentle 3D orbital rotation (8.2s+)
 */
export function computeOrbitPlaqueState(
  orbitElapsed: number,
  reducedMotion: boolean
): OrbitPlaqueState {
  if (reducedMotion) {
    return {
      angle: 0,
      activeLabel: 'NITESH KUMHAR',
      phase: 'settled_rotate',
    };
  }

  const t = Math.max(0, orbitElapsed);

  if (t < 1.6) {
    return {
      angle: 0,
      activeLabel: 'NITESH KUMHAR',
      phase: 'intro_name',
    };
  }

  if (t < 4.0) {
    const p = easeInOutCubic((t - 1.6) / 2.4);
    const angle = p * Math.PI;
    return {
      angle,
      activeLabel: p < 0.5 ? 'NITESH KUMHAR' : 'MCA DATA SCIENCE',
      phase: 'orbit_to_role',
    };
  }

  if (t < 5.8) {
    return {
      angle: Math.PI,
      activeLabel: 'MCA DATA SCIENCE',
      phase: 'hold_role',
    };
  }

  if (t < 8.2) {
    const p = easeInOutCubic((t - 5.8) / 2.4);
    const angle = Math.PI + p * Math.PI;
    return {
      angle,
      activeLabel: p < 0.5 ? 'MCA DATA SCIENCE' : 'NITESH KUMHAR',
      phase: 'orbit_to_name',
    };
  }

  const settledT = t - 8.2;
  return {
    angle: Math.sin(settledT * 1.15) * 0.24,
    activeLabel: 'NITESH KUMHAR',
    phase: 'settled_rotate',
  };
}

/**
 * Maps an orbital angle theta onto a 3D ring encircling the portrait.
 * facing > 0 indicates the front hemisphere toward the viewer (z > 0).
 */
export function computeCylinderRingPoint(
  theta: number,
  radius: number,
  ringY: number
): { x: number; y: number; z: number; facing: number } {
  return {
    x: Math.sin(theta) * radius,
    y: ringY,
    z: Math.cos(theta) * radius,
    facing: Math.cos(theta),
  };
}
