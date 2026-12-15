import * as THREE from 'three';

export interface NeuralOpticAssembly {
  root: THREE.Group;
  outerGimbal: THREE.Group;
  amberRing: THREE.Group;
  opticBarrel: THREE.Group;
  apertureBlades: THREE.InstancedMesh;
  neuralCore: THREE.Group;
  pcbDisc: THREE.Mesh;
  orbitalNodes: THREE.InstancedMesh;
  synapseLines: THREE.LineSegments;
  contactShadow: THREE.Mesh;
  ambientDust: THREE.Points;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 110 + ((y * 17) % 36);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createPcbTraceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0d0e13';
    ctx.fillRect(0, 0, 512, 512);

    const cx = 256;
    const cy = 256;

    // Concentric calibration rings
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 1.5;
    for (let r = 48; r <= 224; r += 44) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Radial precision traces & solder pads
    ctx.strokeStyle = 'rgba(228, 228, 231, 0.25)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2;
      const r0 = i % 2 === 0 ? 52 : 90;
      const r1 = i % 3 === 0 ? 228 : 185;
      const x0 = cx + Math.cos(angle) * r0;
      const y0 = cy + Math.sin(angle) * r0;
      const x1 = cx + Math.cos(angle) * r1;
      const y1 = cy + Math.sin(angle) * r1;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      ctx.fillStyle = i % 3 === 0 ? '#f59e0b' : '#a1a1aa';
      ctx.beginPath();
      ctx.arc(x1, y1, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildNeuralOpticCore(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): NeuralOpticAssembly {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const bumpMap = createBrushedMetalBumpTexture();
  const pcbTexture = createPcbTraceTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  textures.push(bumpMap, pcbTexture, shadowTex);

  // Shared calibrated PBR materials (roughness delta >= 0.25 between adjacent parts)
  const obsidianTitaniumMat = new THREE.MeshStandardMaterial({
    color: 0x1b1c22,
    metalness: 0.78,
    roughness: 0.52,
    bumpMap,
    bumpScale: 0.015,
  });

  const brushedAmberMat = new THREE.MeshPhysicalMaterial({
    color: 0xe69f28,
    metalness: 0.92,
    roughness: 0.2,
    anisotropy: 0.8,
    clearcoat: 0.35,
  });

  const satinSteelMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    metalness: 0.85,
    roughness: 0.32,
  });

  const matteCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x111216,
    metalness: 0.22,
    roughness: 0.78,
  });

  const opticalGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.0,
    roughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 1.0,
    ior: 1.52,
    thickness: 1.2,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const pcbSubstrateMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pcbTexture,
    metalness: 0.35,
    roughness: 0.58,
  });

  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.72,
  });

  const synapseLineMat = new THREE.LineBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.28,
  });

  materials.push(
    obsidianTitaniumMat,
    brushedAmberMat,
    satinSteelMat,
    matteCarbonMat,
    opticalGlassMat,
    pcbSubstrateMat,
    edgeLineMat,
    synapseLineMat
  );

  const root = new THREE.Group();

  // 1. Primary Silhouette: Outer Machined Gimbal Ring (Extruded octagonal chassis + lugs)
  const outerGimbal = new THREE.Group();
  const outerShape = new THREE.Shape();
  const outerR = 2.08;
  const innerR = 1.78;
  const sides = 12;
  for (let i = 0; i < sides; i += 1) {
    const a = (i / sides) * Math.PI * 2;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) outerShape.moveTo(x, y);
    else outerShape.lineTo(x, y);
  }
  outerShape.closePath();

  const holePath = new THREE.Path();
  for (let i = sides - 1; i >= 0; i -= 1) {
    const a = (i / sides) * Math.PI * 2;
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    if (i === sides - 1) holePath.moveTo(x, y);
    else holePath.lineTo(x, y);
  }
  holePath.closePath();
  outerShape.holes.push(holePath);

  const gimbalGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  gimbalGeo.center();
  geometries.push(gimbalGeo);

  const gimbalMesh = new THREE.Mesh(gimbalGeo, obsidianTitaniumMat);
  gimbalMesh.castShadow = !isSoftwareGl;
  gimbalMesh.receiveShadow = !isSoftwareGl;
  outerGimbal.add(gimbalMesh);

  // 4 Mounting Bracket Lugs around outer gimbal
  const lugGeo = new THREE.BoxGeometry(0.18, 0.36, 0.34);
  geometries.push(lugGeo);
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lug = new THREE.Mesh(lugGeo, satinSteelMat);
    lug.position.set(Math.cos(angle) * 2.04, Math.sin(angle) * 2.04, 0);
    lug.rotation.z = angle + Math.PI / 2;
    outerGimbal.add(lug);
  }
  root.add(outerGimbal);

  // 2. Brushed Amber Telemetry Ring + 36 Instanced Precision Ticks
  const amberRing = new THREE.Group();
  const torusGeo = new THREE.TorusGeometry(1.52, 0.048, 16, 72);
  geometries.push(torusGeo);
  const torusMesh = new THREE.Mesh(torusGeo, brushedAmberMat);
  amberRing.add(torusMesh);

  const tickGeo = new THREE.BoxGeometry(0.025, 0.11, 0.04);
  geometries.push(tickGeo);
  const tickCount = 36;
  const ticksInstanced = new THREE.InstancedMesh(tickGeo, satinSteelMat, tickCount);
  for (let i = 0; i < tickCount; i += 1) {
    const a = (i / tickCount) * Math.PI * 2;
    _dummy.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62, 0);
    _dummy.rotation.set(0, 0, a - Math.PI / 2);
    _dummy.scale.set(1, i % 3 === 0 ? 1.35 : 0.85, 1);
    _dummy.updateMatrix();
    ticksInstanced.setMatrixAt(i, _dummy.matrix);
  }
  ticksInstanced.instanceMatrix.needsUpdate = true;
  ticksInstanced.computeBoundingSphere();
  amberRing.add(ticksInstanced);
  root.add(amberRing);

  // 3. Stepped Optical Inspection Barrel (LatheGeometry) + Glass Lens Dome
  const opticBarrel = new THREE.Group();
  const lathePoints = [
    new THREE.Vector2(0.72, -0.35),
    new THREE.Vector2(0.95, -0.35),
    new THREE.Vector2(0.95, -0.14),
    new THREE.Vector2(1.1, -0.1),
    new THREE.Vector2(1.1, 0.12),
    new THREE.Vector2(0.88, 0.24),
    new THREE.Vector2(0.76, 0.24),
    new THREE.Vector2(0.76, -0.25),
  ];
  const barrelGeo = new THREE.LatheGeometry(lathePoints, 40);
  barrelGeo.rotateX(Math.PI / 2);
  geometries.push(barrelGeo);
  const barrelMesh = new THREE.Mesh(barrelGeo, matteCarbonMat);
  barrelMesh.castShadow = !isSoftwareGl;
  opticBarrel.add(barrelMesh);

  const lensGeo = new THREE.SphereGeometry(0.75, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42);
  lensGeo.rotateX(Math.PI / 2);
  geometries.push(lensGeo);
  const lensMesh = new THREE.Mesh(lensGeo, opticalGlassMat);
  lensMesh.position.z = -0.1;
  lensMesh.renderOrder = 2;
  opticBarrel.add(lensMesh);
  root.add(opticBarrel);

  // 4. 6 Instanced Aperture Blades (ExtrudeGeometry)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.lineTo(0.46, 0.08);
  bladeShape.lineTo(0.38, 0.3);
  bladeShape.lineTo(-0.04, 0.2);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 1,
  });
  geometries.push(bladeGeo);
  const apertureBlades = new THREE.InstancedMesh(bladeGeo, obsidianTitaniumMat, 6);
  apertureBlades.frustumCulled = false;
  root.add(apertureBlades);

  // 5. PCB Substrate Disc (back layer with high-anisotropy procedural trace texture)
  const pcbGeo = new THREE.CylinderGeometry(1.18, 1.18, 0.05, 48);
  pcbGeo.rotateX(Math.PI / 2);
  geometries.push(pcbGeo);
  const pcbDisc = new THREE.Mesh(pcbGeo, pcbSubstrateMat);
  pcbDisc.position.z = -0.45;
  root.add(pcbDisc);

  // 6. Neural Polyhedral Core + Amber Wireframe Cage
  const neuralCore = new THREE.Group();
  const coreGeo = new THREE.IcosahedronGeometry(0.46, 0);
  const cageGeo = new THREE.IcosahedronGeometry(0.58, 1);
  const cageEdges = new THREE.EdgesGeometry(cageGeo, 12);
  geometries.push(coreGeo, cageGeo, cageEdges);

  const coreMesh = new THREE.Mesh(coreGeo, brushedAmberMat);
  const cageLines = new THREE.LineSegments(cageEdges, edgeLineMat);
  neuralCore.add(coreMesh, cageLines);
  root.add(neuralCore);

  // 7. 28 Orbital Data Nodes (InstancedMesh) + Synaptic LineSegments
  const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
  geometries.push(nodeGeo);
  const nodeCount = 28;
  const orbitalNodes = new THREE.InstancedMesh(nodeGeo, satinSteelMat, nodeCount);
  orbitalNodes.frustumCulled = false;

  const nodePositions: THREE.Vector3[] = [];
  for (let i = 0; i < nodeCount; i += 1) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 2.38 + (i % 3) * 0.26;
    const pos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta) * 0.78,
      r * Math.cos(phi) * 0.65
    );
    nodePositions.push(pos);
    _dummy.position.copy(pos);
    _dummy.rotation.set(i * 0.3, i * 0.5, 0);
    const s = 0.75 + (i % 4) * 0.22;
    _dummy.scale.setScalar(s);
    _dummy.updateMatrix();
    orbitalNodes.setMatrixAt(i, _dummy.matrix);
    _tempColor.setHex(i % 4 === 0 ? 0xf59e0b : 0xd4d4d8);
    orbitalNodes.setColorAt(i, _tempColor);
  }
  orbitalNodes.instanceMatrix.needsUpdate = true;
  if (orbitalNodes.instanceColor) orbitalNodes.instanceColor.needsUpdate = true;
  orbitalNodes.computeBoundingSphere();
  root.add(orbitalNodes);

  const lineCoords: number[] = [];
  for (let i = 0; i < nodeCount; i += 1) {
    const a = nodePositions[i];
    const b = nodePositions[(i + 1) % nodeCount];
    const c = nodePositions[(i + 5) % nodeCount];
    lineCoords.push(a.x, a.y, a.z, b.x, b.y, b.z);
    if (i % 2 === 0) {
      lineCoords.push(a.x, a.y, a.z, c.x, c.y, c.z);
    }
  }
  const synapseGeo = new THREE.BufferGeometry();
  synapseGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
  geometries.push(synapseGeo);
  const synapseLines = new THREE.LineSegments(synapseGeo, synapseLineMat);
  root.add(synapseLines);

  // 8. Soft Grounding Contact Shadow Disc
  const shadowGeo = new THREE.CircleGeometry(2.6, 36);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  geometries.push(shadowGeo);
  materials.push(shadowMat);
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.set(0, -2.55, 0);
  root.add(contactShadow);

  // 9. Subtle Architectural Particle Field
  const dustCount = 140;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    const angle = (i * 2.39996) % (Math.PI * 2);
    const radius = 3.2 + (i % 9) * 0.55;
    dustPositions[i * 3] = Math.cos(angle) * radius;
    dustPositions[i * 3 + 1] = ((i % 17) - 8) * 0.48;
    dustPositions[i * 3 + 2] = Math.sin(angle) * radius - 1.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xa1a1aa,
    size: 0.032,
    transparent: true,
    opacity: 0.48,
    sizeAttenuation: true,
  });
  geometries.push(dustGeo);
  materials.push(dustMat);
  const ambientDust = new THREE.Points(dustGeo, dustMat);
  root.add(ambientDust);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    outerGimbal,
    amberRing,
    opticBarrel,
    apertureBlades,
    neuralCore,
    pcbDisc,
    orbitalNodes,
    synapseLines,
    contactShadow,
    ambientDust,
    dispose,
  };
}
