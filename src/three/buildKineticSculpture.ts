import * as THREE from 'three';
import type { ThemeMode } from '../utils/portfolioLogic';

export interface KineticSculptureAssembly {
  root: THREE.Group;
  ribbonMesh: THREE.Mesh;
  vermilionRing: THREE.Group;
  orbitalSlabs: THREE.InstancedMesh;
  prismCore: THREE.Mesh;
  wireframeLattice: THREE.LineSegments;
  orbitMarkers: THREE.InstancedMesh;
  contactShadow: THREE.Mesh;
  applyTheme: (theme: ThemeMode) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();

function createGalleryShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(17, 17, 19, 0.24)');
    grad.addColorStop(0.55, 'rgba(17, 17, 19, 0.08)');
    grad.addColorStop(1, 'rgba(17, 17, 19, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMicroGrainBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i += 1) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const v = 112 + (i % 32);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function buildKineticSculpture(isSoftwareGl: boolean): KineticSculptureAssembly {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const grainBump = createMicroGrainBumpTexture();
  const shadowTex = createGalleryShadowTexture();
  textures.push(grainBump, shadowTex);

  // Contrasting museum-grade PBR materials (roughness delta >= 0.5)
  const glossyInkCeramicMat = new THREE.MeshPhysicalMaterial({
    color: 0x141417,
    metalness: 0.28,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });

  const matteTravertineMat = new THREE.MeshStandardMaterial({
    color: 0xe4dfd5,
    metalness: 0.04,
    roughness: 0.86,
    bumpMap: grainBump,
    bumpScale: 0.012,
  });

  const brushedVermilionMat = new THREE.MeshPhysicalMaterial({
    color: 0xe63b19,
    metalness: 0.55,
    roughness: 0.28,
    clearcoat: 0.4,
  });

  const opticalPrismMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.0,
    roughness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.92,
    transparent: true,
    opacity: isSoftwareGl ? 0.32 : 1.0,
    ior: 1.54,
    thickness: 1.3,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const latticeLineMat = new THREE.LineBasicMaterial({
    color: 0x111113,
    transparent: true,
    opacity: 0.22,
  });

  materials.push(
    glossyInkCeramicMat,
    matteTravertineMat,
    brushedVermilionMat,
    opticalPrismMat,
    latticeLineMat
  );

  const root = new THREE.Group();

  // 1. Primary Silhouette: Continuous Sculptural Parametric Lissajous Ribbon
  const curvePoints: THREE.Vector3[] = [];
  const segments = 96;
  for (let i = 0; i < segments; i += 1) {
    const t = (i / segments) * Math.PI * 2;
    const x = Math.sin(t) * 1.48 + Math.sin(t * 2) * 0.32;
    const y = Math.cos(t) * 1.18 + Math.sin(t * 3) * 0.22;
    const z = Math.sin(t * 2) * 0.72;
    curvePoints.push(new THREE.Vector3(x, y, z));
  }
  const ribbonCurve = new THREE.CatmullRomCurve3(curvePoints, true);
  const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 140, 0.13, 18, true);
  geometries.push(ribbonGeo);

  const ribbonMesh = new THREE.Mesh(ribbonGeo, glossyInkCeramicMat);
  ribbonMesh.castShadow = !isSoftwareGl;
  ribbonMesh.receiveShadow = !isSoftwareGl;
  root.add(ribbonMesh);

  // 2. Secondary Read: Brushed Vermilion Orbital Ring + Precision Lugs
  const vermilionRing = new THREE.Group();
  const ringGeo = new THREE.TorusGeometry(1.95, 0.032, 16, 84);
  geometries.push(ringGeo);
  const ringMesh = new THREE.Mesh(ringGeo, brushedVermilionMat);
  vermilionRing.add(ringMesh);

  const lugGeo = new THREE.BoxGeometry(0.12, 0.24, 0.12);
  geometries.push(lugGeo);
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, glossyInkCeramicMat);
    lug.position.set(Math.cos(a) * 1.95, Math.sin(a) * 1.95, 0);
    lug.rotation.z = a;
    vermilionRing.add(lug);
  }
  root.add(vermilionRing);

  // 3. Secondary Read: 8 Matte Travertine Architectural Slabs (ExtrudeGeometry)
  const slabShape = new THREE.Shape();
  slabShape.moveTo(-0.22, -0.34);
  slabShape.lineTo(0.22, -0.34);
  slabShape.lineTo(0.22, 0.34);
  slabShape.lineTo(-0.22, 0.34);
  slabShape.closePath();

  const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  slabGeo.center();
  geometries.push(slabGeo);

  const slabCount = 8;
  const orbitalSlabs = new THREE.InstancedMesh(slabGeo, matteTravertineMat, slabCount);
  orbitalSlabs.frustumCulled = false;
  orbitalSlabs.castShadow = !isSoftwareGl;
  orbitalSlabs.receiveShadow = !isSoftwareGl;
  for (let i = 0; i < slabCount; i += 1) {
    const a = (i / slabCount) * Math.PI * 2;
    _dummy.position.set(Math.cos(a) * 2.35, Math.sin(a) * 1.55, Math.sin(a * 2) * 0.65);
    _dummy.rotation.set(a * 0.4, a * 0.7, 0.25);
    _dummy.scale.setScalar(0.85 + (i % 3) * 0.14);
    _dummy.updateMatrix();
    orbitalSlabs.setMatrixAt(i, _dummy.matrix);
  }
  orbitalSlabs.instanceMatrix.needsUpdate = true;
  orbitalSlabs.computeBoundingSphere();
  root.add(orbitalSlabs);

  // 4. Accent Detail: Optical Glass Prism Core + Architectural Wireframe Cage
  const prismGeo = new THREE.OctahedronGeometry(0.68, 0);
  const cageGeo = new THREE.IcosahedronGeometry(0.95, 1);
  const cageEdges = new THREE.EdgesGeometry(cageGeo, 10);
  geometries.push(prismGeo, cageGeo, cageEdges);

  const prismCore = new THREE.Mesh(prismGeo, opticalPrismMat);
  prismCore.renderOrder = 2;
  const wireframeLattice = new THREE.LineSegments(cageEdges, latticeLineMat);
  root.add(prismCore, wireframeLattice);

  // 5. Accent Detail: 24 Tiny Orbiting Calibration Spheres (InstancedMesh)
  const markerGeo = new THREE.SphereGeometry(0.036, 12, 12);
  geometries.push(markerGeo);
  const markerCount = 24;
  const orbitMarkers = new THREE.InstancedMesh(markerGeo, brushedVermilionMat, markerCount);
  orbitMarkers.frustumCulled = false;
  for (let i = 0; i < markerCount; i += 1) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / markerCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 2.65 + (i % 3) * 0.22;
    _dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta) * 0.78,
      r * Math.cos(phi) * 0.6
    );
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(0.8 + (i % 4) * 0.2);
    _dummy.updateMatrix();
    orbitMarkers.setMatrixAt(i, _dummy.matrix);
  }
  orbitMarkers.instanceMatrix.needsUpdate = true;
  orbitMarkers.computeBoundingSphere();
  root.add(orbitMarkers);

  // 6. Gallery Ground Contact Shadow Disc
  const shadowGeo = new THREE.CircleGeometry(2.8, 36);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  geometries.push(shadowGeo);
  materials.push(shadowMat);
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.set(0, -2.35, 0);
  root.add(contactShadow);

  const applyTheme = (theme: ThemeMode) => {
    if (theme === 'night') {
      glossyInkCeramicMat.color.setHex(0xd6d2c9);
      glossyInkCeramicMat.metalness = 0.62;
      glossyInkCeramicMat.roughness = 0.2;
      matteTravertineMat.color.setHex(0x232329);
      matteTravertineMat.roughness = 0.78;
      brushedVermilionMat.color.setHex(0xff4f2b);
      latticeLineMat.color.setHex(0xf3f1ec);
      latticeLineMat.opacity = 0.28;
      shadowMat.opacity = 0.28;
    } else {
      glossyInkCeramicMat.color.setHex(0x141417);
      glossyInkCeramicMat.metalness = 0.28;
      glossyInkCeramicMat.roughness = 0.16;
      matteTravertineMat.color.setHex(0xe4dfd5);
      matteTravertineMat.roughness = 0.86;
      brushedVermilionMat.color.setHex(0xe63b19);
      latticeLineMat.color.setHex(0x111113);
      latticeLineMat.opacity = 0.22;
      shadowMat.opacity = 0.7;
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    ribbonMesh,
    vermilionRing,
    orbitalSlabs,
    prismCore,
    wireframeLattice,
    orbitMarkers,
    contactShadow,
    applyTheme,
    dispose,
  };
}
