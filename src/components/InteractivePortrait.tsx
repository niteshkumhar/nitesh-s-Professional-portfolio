import { Eye, Orbit, RotateCcw, Sparkles, Wind } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import {
  buildProceduralFallbackBust,
  computeCylinderRingPoint,
  computeOrbitPlaqueState,
  computeVortexTarget,
  projectPoint3D,
  sampleParticlesFromRGBA,
  type OrbitPlaquePhase,
  type ParticleStageMode,
  type PortraitParticle,
} from '../utils/particlePortraitEngine';
import { dampScalar, type ThemeMode } from '../utils/portfolioLogic';

interface InteractivePortraitProps {
  reducedMotion: boolean;
  theme: ThemeMode;
  onPulseStage: () => void;
  onCursorHint: (hint: string | null) => void;
}

export function InteractivePortrait({
  reducedMotion,
  theme,
  onPulseStage,
  onCursorHint,
}: InteractivePortraitProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mode, setMode] = useState<ParticleStageMode>(() => (reducedMotion ? 'portrait' : 'morph'));
  const [showPhotoRef, setShowPhotoRef] = useState(false);
  const [morphReplayNonce, setMorphReplayNonce] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState<string>(reducedMotion ? '3D PARTICLE BUST' : 'VORTEX_SWIRL');
  const [orbitPhase, setOrbitPhase] = useState<OrbitPlaquePhase>('intro_name');
  const [orbitLabel, setOrbitLabel] = useState<string>('NITESH KUMHAR');

  const runtimeRef = useRef({
    mode: reducedMotion ? ('portrait' as ParticleStageMode) : ('morph' as ParticleStageMode),
    theme,
    reducedMotion,
    morphElapsed: 0,
    orbitElapsed: 0,
    orbitPointerOffset: 0,
    pointerNx: 0,
    pointerNy: 0,
    pointerActive: false,
    pointerScreenX: 0,
    pointerScreenY: 0,
    yaw: 0,
    pitch: 0.02,
    pedestalAlpha: reducedMotion ? 1 : 0,
    impulseBoost: 0,
    particlesReady: false,
    particles: buildProceduralFallbackBust() as PortraitParticle[],
    lastPhaseLabel: '',
    lastOrbitPhase: '' as string,
    lastOrbitLabel: '' as string,
  });

  runtimeRef.current.mode = mode;
  runtimeRef.current.theme = theme;
  runtimeRef.current.reducedMotion = reducedMotion;

  const triggerOrbitReplay = () => {
    const r = runtimeRef.current;
    r.orbitElapsed = 0;
    r.impulseBoost = 0.35;
    setShowPhotoRef(false);
    if (mode !== 'portrait' && mode !== 'morph') {
      setMode('portrait');
    }
    onPulseStage();
  };

  const triggerMorphReplay = () => {
    const r = runtimeRef.current;
    r.morphElapsed = 0;
    r.orbitElapsed = 0;
    r.pedestalAlpha = reducedMotion ? 1 : 0;
    r.impulseBoost = 0.75;
    const total = r.particles.length;
    for (let i = 0; i < total; i += 1) {
      const p = r.particles[i];
      const v = computeVortexTarget(i, total, 0, 0);
      p.x = v.x;
      p.y = v.y;
      p.z = v.z;
    }
    setShowPhotoRef(false);
    setMode(reducedMotion ? 'portrait' : 'morph');
    setMorphReplayNonce((n) => n + 1);
    onPulseStage();
  };

  // Sample Nitesh's real portrait preserving natural aspect, proportions, and full RGB color
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = PROFILE.portraitPath;

    const applyParticles = (nextParticles: PortraitParticle[]) => {
      if (!active) return;
      const r = runtimeRef.current;
      const elapsed = r.morphElapsed;
      const inEarlyVortex = !r.reducedMotion && r.mode === 'morph' && elapsed < 0.9;
      const total = nextParticles.length;

      for (let i = 0; i < total; i += 1) {
        const p = nextParticles[i];
        if (inEarlyVortex) {
          const v = computeVortexTarget(i, total, elapsed * 1.4, 0);
          p.x = v.x;
          p.y = v.y;
          p.z = v.z;
        } else if (r.mode === 'vortex') {
          const v = computeVortexTarget(i, total, 0.8, 0);
          p.x = v.x;
          p.y = v.y;
          p.z = v.z;
        } else if (!r.reducedMotion && r.mode === 'morph') {
          const v = computeVortexTarget(i, total, elapsed, 0.72);
          p.x = v.x;
          p.y = v.y;
          p.z = v.z;
        }
      }
      r.particles = nextParticles;
      r.particlesReady = true;
    };

    img.onload = () => {
      if (!active) return;
      try {
        // Fit the full transparent Photoroom PNG cleanly with exact 2208x1920 proportions (1.15:1)
        const sampleW = 256;
        const sampleH = 224;
        const offscreen = document.createElement('canvas');
        offscreen.width = sampleW;
        offscreen.height = sampleH;
        const ctx = offscreen.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.clearRect(0, 0, sampleW, sampleH);
        const scale = Math.min(sampleW / img.width, sampleH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = (sampleW - drawW) * 0.5;
        const dy = (sampleH - drawH) * 0.5;
        ctx.drawImage(img, dx, dy, drawW, drawH);

        const imageData = ctx.getImageData(0, 0, sampleW, sampleH);
        const sampled = sampleParticlesFromRGBA(
          imageData.data,
          sampleW,
          sampleH,
          134,
          118,
          sampleW / sampleH
        );
        applyParticles(sampled);
      } catch {
        runtimeRef.current.particlesReady = true;
      }
    };

    img.onerror = () => {
      if (active) runtimeRef.current.particlesReady = true;
    };

    return () => {
      active = false;
    };
  }, []);

  // Main Full-Color Animated Particle Portrait Loop
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let width = stage.clientWidth || 500;
    let height = stage.clientHeight || 500;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      if (!stage || !canvas) return;
      width = Math.max(260, stage.clientWidth);
      height = Math.max(260, stage.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };
    syncCanvasSize();

    const resizeObserver = new ResizeObserver(syncCanvasSize);
    resizeObserver.observe(stage);

    if (!runtimeRef.current.reducedMotion && runtimeRef.current.mode === 'morph') {
      const pts = runtimeRef.current.particles;
      for (let i = 0; i < pts.length; i += 1) {
        const v = computeVortexTarget(i, pts.length, 0, 0);
        pts[i].x = v.x;
        pts[i].y = v.y;
        pts[i].z = v.z;
      }
    }

    let lastNow = performance.now();
    // Color-bucketed map for fast zero-GC batching of true photo RGB particles
    const colorBuckets = new Map<string, number[]>();

    const drawFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const r = runtimeRef.current;
      const elapsed = now * 0.001;
      const isNight = r.theme === 'night';
      r.impulseBoost = dampScalar(r.impulseBoost, 0, 4.2, dt);

      if (r.mode === 'morph' && !r.reducedMotion) {
        if (r.particlesReady) {
          r.morphElapsed += dt;
        } else {
          r.morphElapsed = Math.min(0.68, r.morphElapsed + dt);
        }
      }

      let activeBehavior: 'vortex' | 'funnel' | 'portrait' | 'disperse' = 'portrait';
      let funnelProgress = 0;

      if (r.mode === 'vortex') {
        activeBehavior = 'vortex';
      } else if (r.mode === 'disperse') {
        activeBehavior = 'disperse';
      } else if (r.mode === 'morph' && !r.reducedMotion) {
        if (!r.particlesReady || r.morphElapsed < 0.78) {
          activeBehavior = 'vortex';
        } else if (r.morphElapsed < 1.36) {
          activeBehavior = 'funnel';
          funnelProgress = (r.morphElapsed - 0.78) / 0.58;
        } else {
          activeBehavior = 'portrait';
        }
      }

      const nextLabel =
        activeBehavior === 'vortex'
          ? 'VORTEX_SWIRL'
          : activeBehavior === 'funnel'
            ? 'STREAM_CONVERGE'
            : activeBehavior === 'disperse'
              ? 'FIELD_DISPERSE'
              : '3D PARTICLE BUST';

      if (nextLabel !== r.lastPhaseLabel) {
        r.lastPhaseLabel = nextLabel;
        setPhaseLabel(nextLabel);
      }

      const targetPedestal =
        activeBehavior === 'portrait' ? 1 : activeBehavior === 'funnel' ? funnelProgress * 0.5 : 0;
      r.pedestalAlpha = dampScalar(r.pedestalAlpha, targetPedestal, 6.2, dt);

      if (activeBehavior === 'portrait' && !r.reducedMotion) {
        r.orbitElapsed += dt;
      }

      const orbitState = computeOrbitPlaqueState(r.orbitElapsed, r.reducedMotion);
      if (orbitState.phase !== r.lastOrbitPhase) {
        r.lastOrbitPhase = orbitState.phase;
        setOrbitPhase(orbitState.phase);
      }
      if (orbitState.activeLabel !== r.lastOrbitLabel) {
        r.lastOrbitLabel = orbitState.activeLabel;
        setOrbitLabel(orbitState.activeLabel);
      }

      // Smooth pointer rotation when hovering portrait/ring ("when you got there its rotate")
      const pointerRingTarget =
        r.pointerActive && !r.reducedMotion ? r.pointerNx * 0.95 : 0;
      r.orbitPointerOffset = dampScalar(r.orbitPointerOffset, pointerRingTarget, 5.2, dt);
      const totalOrbitAngle = orbitState.angle + r.orbitPointerOffset;

      const autoSwayYaw = r.reducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.045;
      const targetYaw = r.pointerActive ? r.pointerNx * 0.25 : autoSwayYaw;
      const targetPitch = r.pointerActive ? -r.pointerNy * 0.12 + 0.015 : 0.02;
      r.yaw = dampScalar(r.yaw, targetYaw, 6.4, dt);
      r.pitch = dampScalar(r.pitch, targetPitch, 6.4, dt);

      const centerX = width * 0.5;
      const centerY = height * 0.415;
      const stageScale = Math.min(width, height) * 0.455;
      // Smooth micro-particle spacing calibrated to enlarged bust scale
      const baseCellSpacing = (stageScale * 1.8) / 132;
      const particleSize = Math.max(2.05, Math.min(3.75, baseCellSpacing * 0.96));

      colorBuckets.clear();

      const pts = r.particles;
      const total = pts.length;
      const colorBlend =
        activeBehavior === 'vortex'
          ? 0.2
          : activeBehavior === 'funnel'
            ? 0.35 + funnelProgress * 0.65
            : 1.0;

      for (let i = 0; i < total; i += 1) {
        const p = pts[i];
        let tx = p.bx;
        let ty = p.by;
        let tz = p.bz;

        if (activeBehavior === 'vortex') {
          const v = computeVortexTarget(i, total, elapsed * 1.45, 0);
          tx = v.x;
          ty = v.y;
          tz = v.z;
        } else if (activeBehavior === 'funnel') {
          const v = computeVortexTarget(i, total, elapsed * 1.85, funnelProgress);
          const blend = Math.max(0, (funnelProgress - 0.5) / 0.5);
          tx = v.x * (1 - blend) + p.bx * blend;
          ty = v.y * (1 - blend) + p.by * blend;
          tz = v.z * (1 - blend) + p.bz * blend;
        } else if (activeBehavior === 'disperse') {
          const ang = p.phase + elapsed * 0.65;
          const burst = 1.38 + 0.28 * Math.sin(elapsed * 1.6 + p.phase);
          tx = p.bx * burst + Math.cos(ang) * 0.32;
          ty = p.by * burst + Math.sin(ang * 1.3) * 0.26;
          tz = p.bz * burst + Math.sin(ang) * 0.25;
        } else {
          // Subtle micro-shimmer without distorting facial features
          const breath = r.reducedMotion ? 0 : Math.sin(elapsed * 1.6 + p.phase) * 0.0028;
          tx = p.bx + breath;
          ty = p.by + (r.reducedMotion ? 0 : Math.cos(elapsed * 1.4 + p.phase) * 0.0028);
          tz = p.bz + r.impulseBoost * Math.sin(p.phase * 3) * 0.14;
        }

        if (r.reducedMotion) {
          p.x = tx;
          p.y = ty;
          p.z = tz;
        } else {
          const stiffness = activeBehavior === 'funnel' ? 12.0 : activeBehavior === 'vortex' ? 8.5 : 8.8;
          p.x = dampScalar(p.x, tx, stiffness, dt);
          p.y = dampScalar(p.y, ty, stiffness, dt);
          p.z = dampScalar(p.z, tz, stiffness, dt);
        }

        const proj = projectPoint3D(
          p.x,
          p.y,
          p.z,
          activeBehavior === 'vortex' ? r.yaw * 0.45 : r.yaw,
          activeBehavior === 'vortex' ? r.pitch * 0.35 : r.pitch,
          centerX,
          centerY,
          stageScale
        );

        let sx = proj.sx;
        let sy = proj.sy;

        // Tactile cursor scatter wave right under mouse pointer
        if (r.pointerActive && !r.reducedMotion && activeBehavior === 'portrait') {
          const dx = sx - r.pointerScreenX;
          const dy = sy - r.pointerScreenY;
          const dist2 = dx * dx + dy * dy;
          const radius = 38;
          if (dist2 < radius * radius && dist2 > 0.5) {
            const dist = Math.sqrt(dist2);
            const push = ((radius - dist) / radius) * 7.5;
            sx += (dx / dist) * push;
            sy += (dy / dist) * push;
          }
        }

        if (sx < -6 || sx > width + 6 || sy < -6 || sy > height + 6) continue;

        // Quantize true photo RGB into crisp palette buckets keeping natural warm skin tones in Day mode
        const baseMono = isNight ? 236 : 24;
        const dayTone = isNight ? 1 : 0.94;
        const rr = Math.min(255, Math.round((baseMono * (1 - colorBlend) + p.r * dayTone * colorBlend) / 18) * 18);
        const gg = Math.min(255, Math.round((baseMono * (1 - colorBlend) + p.g * dayTone * colorBlend) / 18) * 18);
        const bb = Math.min(255, Math.round((baseMono * (1 - colorBlend) + p.b * dayTone * colorBlend) / 18) * 18);
        const aa = Math.round(Math.min(1, p.cutout) * 4) / 4;
        if (aa <= 0.14) continue;

        const key = aa >= 0.95 ? `rgb(${rr},${gg},${bb})` : `rgba(${rr},${gg},${bb},${aa})`;
        let list = colorBuckets.get(key);
        if (!list) {
          list = [];
          colorBuckets.set(key, list);
        }
        list.push(sx, sy);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Position big curved orbital spelling cleanly & snugly BELOW the suit & tie
      const isNarrow = width < 440;
      const ringRadius = isNarrow ? 0.76 : 0.89;
      const ringY = 0.755;
      const ringPitch = r.pitch * 0.35 - 0.115;
      const baseFontPx = isNarrow
        ? Math.max(19, Math.min(25, Math.round(stageScale * 0.135)))
        : Math.max(26, Math.min(44, Math.round(stageScale * 0.155)));

      interface RingGlyph {
        char: string;
        sx: number;
        sy: number;
        depth: number;
        perspective: number;
        facing: number;
        isPrimary: boolean;
      }

      const backGlyphs: RingGlyph[] = [];
      const frontGlyphs: RingGlyph[] = [];

      if (r.pedestalAlpha > 0.02) {
        const segments: Array<{
          text: string;
          centerTheta: number;
          isPrimary: boolean;
        }> = [
          { text: 'NITESH KUMHAR', centerTheta: 0, isPrimary: true },
          { text: 'MCA DATA SCIENCE', centerTheta: Math.PI, isPrimary: false },
        ];

        const circumferencePx = ringRadius * stageScale;

        for (const seg of segments) {
          const segFontPx = Math.round(baseFontPx * (seg.isPrimary ? 1.0 : 0.88));
          ctx.font = `700 ${segFontPx}px "Space Grotesk", ui-sans-serif, system-ui, sans-serif`;

          const chars = seg.text.split('');
          const widths = chars.map((ch) => ctx.measureText(ch).width + segFontPx * 0.06);
          const totalPx = widths.reduce((sum, w) => sum + w, 0);
          // Natural proportional arc wrapping without stretching or squishing letters
          const arcSpan = Math.min(2.25, Math.max(1.1, totalPx / Math.max(1, circumferencePx)));

          let cursorPx = -totalPx * 0.5;
          for (let cIdx = 0; cIdx < chars.length; cIdx += 1) {
            const ch = chars[cIdx];
            const charW = widths[cIdx];
            const charCenterPx = cursorPx + charW * 0.5;
            cursorPx += charW;
            if (ch === ' ') continue;

            const localTheta = seg.centerTheta + (charCenterPx / Math.max(1, totalPx)) * arcSpan;
            const worldTheta = localTheta + totalOrbitAngle;
            const pt = computeCylinderRingPoint(worldTheta, ringRadius, ringY);
            const proj = projectPoint3D(
              pt.x,
              pt.y,
              pt.z,
              r.yaw,
              ringPitch,
              centerX,
              centerY,
              stageScale
            );
            const glyph: RingGlyph = {
              char: ch,
              sx: proj.sx,
              sy: proj.sy,
              depth: proj.depth,
              perspective: proj.perspective,
              facing: pt.facing,
              isPrimary: seg.isPrimary,
            };
            if (proj.depth < 0) {
              backGlyphs.push(glyph);
            } else {
              frontGlyphs.push(glyph);
            }
          }
        }

        backGlyphs.sort((a, b) => a.depth - b.depth);
        frontGlyphs.sort((a, b) => a.depth - b.depth);
      }

      const drawRingGlyphs = (glyphs: RingGlyph[], isFront: boolean) => {
        if (r.pedestalAlpha <= 0.02 || glyphs.length === 0) return;
        for (const g of glyphs) {
          // Hide rear letters behind solid lower suit silhouette so nothing ghosts through the bust
          let rearSilhouetteVis = 1;
          if (!isFront) {
            const distFromSpine = Math.abs(g.sx - centerX);
            const torsoHalfW = stageScale * 0.71;
            if (distFromSpine < torsoHalfW) continue;
            rearSilhouetteVis = Math.min(1, (distFromSpine - torsoHalfW) / (stageScale * 0.15));
          }

          const depthFactor = Math.max(0.22, Math.abs(g.facing));
          const fontPx = Math.round(
            baseFontPx * (g.isPrimary ? 1.0 : 0.88) * g.perspective
          );
          const alphaScale = isFront
            ? 0.65 + 0.35 * Math.max(0, g.facing)
            : (0.28 + 0.28 * Math.max(0, 1 + g.facing)) * rearSilhouetteVis;

          ctx.save();
          ctx.translate(g.sx, g.sy);
          ctx.scale(g.facing >= 0 ? depthFactor : -depthFactor, 1);
          ctx.globalAlpha = r.pedestalAlpha * alphaScale;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `700 ${fontPx}px "Space Grotesk", ui-sans-serif, system-ui, sans-serif`;
          ctx.fillStyle = isNight
            ? g.isPrimary
              ? '#F3F1EC'
              : '#E4E2DC'
            : g.isPrimary
              ? '#111113'
              : '#1D1D22';
          ctx.fillText(g.char, 0, 0);
          ctx.restore();
        }
      };

      // 1. Rear curved characters sweeping behind the lower portrait silhouette
      drawRingGlyphs(backGlyphs, false);

      // 2. Full-color photo micro-particles cleanly over an unobstructed background
      const dotSize =
        activeBehavior === 'vortex'
          ? Math.max(1.7, particleSize * 0.85)
          : isNight
            ? particleSize * 1.02
            : particleSize * 1.08;
      const half = dotSize * 0.5;
      colorBuckets.forEach((coords, fillStyle) => {
        ctx.fillStyle = fillStyle;
        for (let k = 0; k < coords.length; k += 2) {
          ctx.fillRect(coords[k] - half, coords[k + 1] - half, dotSize, dotSize);
        }
      });

      // 3. Big normal-spelled curved 3D characters cleanly below the image
      drawRingGlyphs(frontGlyphs, true);

      ctx.restore();

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [morphReplayNonce]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const r = runtimeRef.current;
    r.pointerNx = Math.max(-1, Math.min(1, nx));
    r.pointerNy = Math.max(-1, Math.min(1, ny));
    r.pointerScreenX = e.clientX - rect.left;
    r.pointerScreenY = e.clientY - rect.top;
    r.pointerActive = true;
  };

  const handlePointerLeave = () => {
    runtimeRef.current.pointerActive = false;
    onCursorHint(null);
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div
        ref={stageRef}
        data-testid="particle-portrait-stage"
        data-particle-mode={mode}
        data-phase={phaseLabel}
        data-orbit-phase={orbitPhase}
        data-orbit-label={orbitLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => {
          runtimeRef.current.impulseBoost = 0.8;
          onPulseStage();
        }}
        className="relative w-full aspect-[4/3.9] sm:aspect-[4/3.38] cursor-crosshair select-none"
      >
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D animated particle portrait of Nitesh Kumhar"
          className={`block w-full h-full transition-opacity duration-400 ${
            showPhotoRef ? 'opacity-15' : 'opacity-100'
          }`}
        />

        {showPhotoRef && (
          <img
            src={PROFILE.portraitPath}
            alt="Original cutout portrait of Nitesh Kumhar"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-x-0 top-2 mx-auto h-[88%] w-auto max-w-full object-contain object-center transition-opacity duration-300"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center lg:justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setShowPhotoRef(false);
              setMode('portrait');
              runtimeRef.current.impulseBoost = 0.5;
              onPulseStage();
            }}
            aria-pressed={mode === 'portrait' || mode === 'morph'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              (mode === 'portrait' || mode === 'morph') && !showPhotoRef
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[#F3F1EC]'
                : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-ink)] hover:border-[var(--text-ink)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Particle Face
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPhotoRef(false);
              setMode('vortex');
              onPulseStage();
            }}
            aria-pressed={mode === 'vortex' && !showPhotoRef}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'vortex' && !showPhotoRef
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[#F3F1EC]'
                : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-ink)] hover:border-[var(--text-ink)]'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            Vortex Swirl
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPhotoRef(false);
              setMode((prev) => (prev === 'disperse' ? 'portrait' : 'disperse'));
              onPulseStage();
            }}
            aria-pressed={mode === 'disperse' && !showPhotoRef}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'disperse' && !showPhotoRef
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[#F3F1EC]'
                : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-ink)] hover:border-[var(--text-ink)]'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            Disperse
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={triggerOrbitReplay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-transparent px-2.5 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Orbit className="w-3.5 h-3.5" />
            Orbit Name
          </button>

          <button
            type="button"
            onClick={triggerMorphReplay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-transparent px-2.5 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay Morph
          </button>

          <button
            type="button"
            onClick={() => setShowPhotoRef((prev) => !prev)}
            aria-pressed={showPhotoRef}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              showPhotoRef
                ? 'border-[var(--text-ink)] bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-ink)] hover:border-[var(--text-ink)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Photo Ref
          </button>
        </div>
      </div>
    </div>
  );
}
