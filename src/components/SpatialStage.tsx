import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { StageFormation } from '../data/portfolioData';
import { buildKineticSculpture } from '../three/buildKineticSculpture';
import {
  computeStageScrollVisibility,
  dampScalar,
  getCameraPresetForStage,
  type ThemeMode,
} from '../utils/portfolioLogic';

export interface SpatialStageProps {
  formation: StageFormation;
  explodeOverride: number | null;
  scrollRatio: number;
  focusMode: boolean;
  reducedMotion: boolean;
  impulseNonce: number;
  theme: ThemeMode;
}

const _dummy = new THREE.Object3D();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function SpatialStage({
  formation,
  explodeOverride,
  scrollRatio,
  focusMode,
  reducedMotion,
  impulseNonce,
  theme,
}: SpatialStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    formation,
    explodeOverride,
    scrollRatio,
    focusMode,
    reducedMotion,
    theme,
    appliedTheme: theme,
    pointerX: 0,
    pointerY: 0,
    userOrbiting: false,
    impulseEnergy: 0,
    lastImpulseNonce: impulseNonce,
  });

  stateRef.current.formation = formation;
  stateRef.current.explodeOverride = explodeOverride;
  stateRef.current.scrollRatio = scrollRatio;
  stateRef.current.focusMode = focusMode;
  stateRef.current.reducedMotion = reducedMotion;
  stateRef.current.theme = theme;

  if (impulseNonce !== stateRef.current.lastImpulseNonce) {
    stateRef.current.lastImpulseNonce = impulseNonce;
    stateRef.current.impulseEnergy = 1.0;
  }

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const dayBgColor = new THREE.Color(0xf3f1ec);
    const nightBgColor = new THREE.Color(0x0c0c0e);
    const activeBg = stateRef.current.theme === 'night' ? nightBgColor : dayBgColor;

    const scene = new THREE.Scene();
    scene.background = activeBg.clone();
    scene.fog = new THREE.FogExp2(activeBg.getHex(), 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(-1.15, 0.45, 7.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 10.5;
    controls.target.set(-1.25, 0, 0);

    const onControlStart = () => {
      stateRef.current.userOrbiting = true;
    };
    controls.addEventListener('start', onControlStart);

    // Gallery Studio 3-Point Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0xd6d3d1, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(5, 7, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe63b19, 1.15);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const rectLight = new THREE.RectAreaLight(0xffffff, 2.8, 4.5, 2.5);
      rectLight.position.set(0, 5, 4);
      rectLight.lookAt(0, 0, 0);
      scene.add(rectLight);
    }

    const sculpture = buildKineticSculpture(isSoftwareGl);
    sculpture.applyTheme(stateRef.current.theme);
    scene.add(sculpture.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentExplode = 0.08;
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -(event.clientY / window.innerHeight) * 2 + 1;
      stateRef.current.pointerX = nx;
      stateRef.current.pointerY = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const delayMs =
        !stateRef.current.focusMode && stateRef.current.scrollRatio < 0.08 ? 260 : 80;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) {
        gl.flush();
        const poll = () => {
          if (disposed) {
            gl.deleteSync(sync);
            return;
          }
          const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, delayMs);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, delayMs);
      }
    };

    const stepScene = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now * 0.001;

      const s = stateRef.current;
      s.impulseEnergy = dampScalar(s.impulseEnergy, 0, 3.2, dt);
      if (!s.focusMode && s.scrollRatio < 0.05) {
        return;
      }

      if (s.theme !== s.appliedTheme) {
        s.appliedTheme = s.theme;
        sculpture.applyTheme(s.theme);
        if (s.theme === 'night') {
          hemiLight.intensity = 0.55;
          keyLight.intensity = 1.85;
          rimLight.intensity = 2.15;
          renderer.toneMappingExposure = 1.15;
        } else {
          hemiLight.intensity = 0.9;
          keyLight.intensity = 2.0;
          rimLight.intensity = 1.15;
          renderer.toneMappingExposure = 1.08;
        }
      }

      const targetBg = s.theme === 'night' ? nightBgColor : dayBgColor;
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(targetBg, 1 - Math.exp(-7 * dt));
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(targetBg, 1 - Math.exp(-7 * dt));
      }

      controls.enabled = s.focusMode;
      controls.enableZoom = s.focusMode;
      if (!s.focusMode) {
        s.userOrbiting = false;
      }

      const preset = getCameraPresetForStage(s.formation, s.scrollRatio);
      const targetExplode =
        (s.explodeOverride !== null ? s.explodeOverride : preset.explode) + s.impulseEnergy * 0.45;
      currentExplode = dampScalar(currentExplode, targetExplode, 5.2, dt);

      if (!s.userOrbiting) {
        const pxOffset = s.reducedMotion ? 0 : s.pointerX * 0.36;
        const pyOffset = s.reducedMotion ? 0 : s.pointerY * 0.24;
        const targetOffsetX = s.focusMode ? 0 : preset.target[0];
        const posOffsetX = s.focusMode ? 0.25 : preset.position[0];
        _targetPos.set(posOffsetX + pxOffset, preset.position[1] + pyOffset, preset.position[2]);
        _targetLook.set(targetOffsetX, preset.target[1], preset.target[2]);

        const alpha = 1 - Math.exp(-4.2 * dt);
        camera.position.lerp(_targetPos, alpha);
        controls.target.lerp(_targetLook, alpha);
      }
      controls.update();

      const motionScale = s.reducedMotion ? 0.08 : 1;
      const spin = elapsed * (preset.ringSpeed + s.impulseEnergy * 1.4) * motionScale;

      sculpture.ribbonMesh.rotation.y = spin * 0.65 + s.scrollRatio * 1.1;
      sculpture.ribbonMesh.rotation.x = Math.sin(spin * 0.5) * 0.28 + s.pointerY * 0.14 * motionScale;

      sculpture.vermilionRing.rotation.z = -spin * 0.72;
      sculpture.vermilionRing.rotation.x = 0.42 + s.pointerY * 0.18 * motionScale;
      sculpture.vermilionRing.scale.setScalar(1 + currentExplode * 0.18);

      sculpture.prismCore.rotation.y = spin * 1.3;
      sculpture.prismCore.rotation.z = spin * 0.8;
      sculpture.wireframeLattice.rotation.y = -spin * 0.75;
      sculpture.wireframeLattice.scale.setScalar(1 + currentExplode * 0.32);

      // Update 8 architectural slabs smoothly in orbit
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + spin * 0.32;
        const rad = 2.25 + currentExplode * 0.9;
        _dummy.position.set(
          Math.cos(a) * rad,
          Math.sin(a) * 1.45 + Math.cos(spin + i) * 0.12,
          Math.sin(a * 2) * 0.65
        );
        _dummy.rotation.set(a * 0.45, a * 0.75 + spin * 0.2, 0.25);
        _dummy.scale.setScalar(0.85 + (i % 3) * 0.14);
        _dummy.updateMatrix();
        sculpture.orbitalSlabs.setMatrixAt(i, _dummy.matrix);
      }
      sculpture.orbitalSlabs.instanceMatrix.needsUpdate = true;

      sculpture.orbitMarkers.rotation.y = -spin * 0.4;
      sculpture.orbitMarkers.scale.setScalar(1 + currentExplode * 0.25);

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      stepScene(performance.now());
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      sculpture.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const visibility = computeStageScrollVisibility(scrollRatio, focusMode);

  return (
    <div
      className={`fixed inset-0 z-0 transition-[opacity,transform] duration-700 ease-out ${
        focusMode ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      }`}
      style={{
        opacity: visibility.opacity,
        transform: `scale(${visibility.scale})`,
      }}
      data-testid="webgl-stage"
      data-stage-opacity={visibility.opacity}
      aria-hidden={!focusMode}
    >
      <div ref={mountRef} className="w-full h-full" />

      {(webglUnavailable || contextLost) && (
        <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-paper)]">
          <svg
            viewBox="0 0 400 400"
            className="w-[320px] h-[320px] opacity-30"
            aria-label="Architectural spatial sculpture fallback"
          >
            <circle cx="200" cy="200" r="140" fill="none" stroke="var(--text-ink)" strokeWidth="1.2" />
            <circle cx="200" cy="200" r="95" fill="none" stroke="var(--accent)" strokeWidth="1.4" />
          </svg>
        </div>
      )}

      {/* Subtle atmospheric contrast veil over WebGL matching active Day or Night paper */}
      {!focusMode && (
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700 ease-out"
          style={{
            background:
              theme === 'night'
                ? `radial-gradient(circle at 50% 45%, rgba(12,12,14,${Math.max(0.76, visibility.veilAlpha - 0.1)}) 0%, rgba(12,12,14,${visibility.veilAlpha}) 76%)`
                : `radial-gradient(circle at 50% 45%, rgba(243,241,236,${Math.max(0.76, visibility.veilAlpha - 0.1)}) 0%, rgba(243,241,236,${visibility.veilAlpha}) 76%)`,
          }}
        />
      )}
    </div>
  );
}
