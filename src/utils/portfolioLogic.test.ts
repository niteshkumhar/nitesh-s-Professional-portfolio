import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/portfolioData';
import {
  computeActiveSectionIndex,
  dampScalar,
  filterProjects,
  getCameraPresetForStage,
  validateContactForm,
} from './portfolioLogic';

test('filterProjects returns all projects for All and filters specific categories accurately', () => {
  const all = filterProjects(PROJECTS, 'All');
  assert.equal(all.length, PROJECTS.length);

  const cv = filterProjects(PROJECTS, 'Computer Vision');
  assert.equal(cv.length, 2);
  assert.ok(cv.every((p) => p.category === 'Computer Vision'));

  const automation = filterProjects(PROJECTS, 'AI Automation');
  assert.equal(automation.length, 2);
  assert.ok(automation.every((p) => p.category === 'AI Automation'));

  const fullStack = filterProjects(PROJECTS, 'Full-Stack');
  assert.equal(fullStack.length, 1);
  assert.equal(fullStack[0]?.id, 'colivsync');
});

test('getCameraPresetForStage computes bounded presets and explode levels', () => {
  const coreStart = getCameraPresetForStage('core', 0);
  const coreEnd = getCameraPresetForStage('core', 1);
  assert.ok(coreStart.explode < coreEnd.explode);

  const exploded = getCameraPresetForStage('explode', 0.5);
  assert.equal(exploded.explode, 1);

  const optic = getCameraPresetForStage('optic', -2);
  assert.equal(optic.explode, 0.28);
});

test('dampScalar moves monotonically toward target and clamps large frame deltas', () => {
  const next = dampScalar(0, 10, 6, 0.016);
  assert.ok(next > 0 && next < 10);

  const clamped = dampScalar(0, 10, 6, 5);
  const maxStep = dampScalar(0, 10, 6, 0.1);
  assert.equal(clamped, maxStep);
});

test('computeActiveSectionIndex tracks scroll offsets cleanly', () => {
  const offsets = [0, 800, 1700, 2600, 3400];
  assert.equal(computeActiveSectionIndex(0, offsets), 0);
  assert.equal(computeActiveSectionIndex(600, offsets), 1);
  assert.equal(computeActiveSectionIndex(2450, offsets), 3);
  assert.equal(computeActiveSectionIndex(4000, offsets), 4);
});

test('validateContactForm rejects empty or invalid inputs and accepts valid submissions', () => {
  const invalid = validateContactForm({
    name: 'N',
    email: 'not-an-email',
    topic: 'Internship',
    message: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Recruiter Name',
    email: 'team@company.com',
    topic: 'ML Internship',
    message: 'Interested in discussing your YOLOv8 and n8n automation projects.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

import {
  advanceAgentWorkflow,
  calculateCardTilt,
  computeStageScrollVisibility,
  encodeNetlifyFormBody,
  filterDetectionsByThreshold,
  toggleThemeMode,
} from './portfolioLogic';
import { PCB_DEFECT_SAMPLES } from '../data/portfolioData';

test('advanceAgentWorkflow enforces Telegram approval gate before dispatch', () => {
  let state = advanceAgentWorkflow('idle', 'run');
  assert.equal(state, 'ingesting');
  state = advanceAgentWorkflow(state, 'run');
  assert.equal(state, 'synthesized');
  state = advanceAgentWorkflow(state, 'run');
  assert.equal(state, 'awaiting_approval');
  assert.equal(advanceAgentWorkflow(state, 'approve'), 'dispatched');
  assert.equal(advanceAgentWorkflow(state, 'reject'), 'rejected');
  assert.equal(advanceAgentWorkflow('idle', 'approve'), 'idle');
});

test('calculateCardTilt clamps pointer tilt within maxDeg bounds', () => {
  const rect = { left: 100, top: 100, width: 200, height: 200 };
  const center = calculateCardTilt(200, 200, rect, 12);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0 });

  const corner = calculateCardTilt(350, 50, rect, 12);
  assert.deepEqual(corner, { rotateX: 12, rotateY: 12 });
});

test('toggleThemeMode switches deterministically between day and night', () => {
  assert.equal(toggleThemeMode('day'), 'night');
  assert.equal(toggleThemeMode('night'), 'day');
});

test('filterDetectionsByThreshold filters PCB detections accurately by confidence', () => {
  const all = filterDetectionsByThreshold(PCB_DEFECT_SAMPLES, 0.7);
  assert.equal(all.length, 6);

  const strict = filterDetectionsByThreshold(PCB_DEFECT_SAMPLES, 0.9);
  assert.equal(strict.length, 4);
  assert.ok(strict.every((item) => item.confidence >= 0.9));
});

import {
  computeCylinderRingPoint,
  computeOrbitPlaqueState,
  computePortraitCutoutMask,
  computePortraitSilhouetteMask,
  computeVortexTarget,
  projectPoint3D,
  sampleParticlesFromRGBA,
} from './particlePortraitEngine';

test('computePortraitSilhouetteMask preserves center head/shoulders and strips outer studio background', () => {
  assert.equal(computePortraitSilhouetteMask(0, -0.15), 1);
  assert.ok(computePortraitSilhouetteMask(0.45, 0.68) > 0.5);
  assert.equal(computePortraitSilhouetteMask(-0.85, -0.5), 0);
  assert.equal(computePortraitSilhouetteMask(0.85, -0.5), 0);
});

test('computePortraitCutoutMask floods bright office border pixels and keeps foreground head', () => {
  const w = 60;
  const h = 60;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const inCenterHead = Math.hypot((x - 30) / 14, (y - 26) / 18) < 1;
      if (inCenterHead) {
        // Warm skin / dark hair center subject
        rgba[idx] = 175;
        rgba[idx + 1] = 125;
        rgba[idx + 2] = 95;
      } else {
        // Bright neutral studio/office background
        rgba[idx] = 225;
        rgba[idx + 1] = 228;
        rgba[idx + 2] = 232;
      }
      rgba[idx + 3] = 255;
    }
  }
  const cutout = computePortraitCutoutMask(rgba, w, h);
  // Top-left bright background should be stripped (0)
  assert.equal(cutout[2 * w + 2], 0);
  // Blurred warm tan/dark tab outside lower-left jawline (nx ~ -0.44, ny ~ +0.25) should be stripped (0)
  const outsideJawX = Math.round(((-0.44 + 1) / 2) * (w - 1));
  const outsideJawY = Math.round(((0.25 + 1) / 2) * (h - 1));
  assert.equal(cutout[outsideJawY * w + outsideJawX], 0);
  // Center of head should remain preserved (> 0.8)
  assert.ok(cutout[26 * w + 30] > 0.8);
});

test('computePortraitCutoutMask preserves native RGBA alpha transparency on Photoroom PNG cutouts', () => {
  const w = 64;
  const h = 64;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const inSubject = Math.hypot((x - 32) / 14, (y - 30) / 20) < 1;
      rgba[idx] = 240;
      rgba[idx + 1] = 240;
      rgba[idx + 2] = 240;
      rgba[idx + 3] = inSubject ? 255 : 0;
    }
  }
  const cutout = computePortraitCutoutMask(rgba, w, h);
  assert.equal(cutout[2 * w + 2], 0);
  assert.equal(cutout[30 * w + 32], 1);
});

test('sampleParticlesFromRGBA extracts bounded 3D particles from an image buffer', () => {
  const w = 80;
  const h = 80;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    rgba[i * 4] = 120;
    rgba[i * 4 + 1] = 85;
    rgba[i * 4 + 2] = 65;
    rgba[i * 4 + 3] = 255;
  }
  const particles = sampleParticlesFromRGBA(rgba, w, h, 48, 52);
  assert.ok(particles.length > 400);
  assert.ok(particles.every((p) => Number.isFinite(p.bx) && Number.isFinite(p.by) && Number.isFinite(p.bz)));
});

test('computeVortexTarget converges during funnel phase and projectPoint3D scales foreground closer', () => {
  const ringPt = computeVortexTarget(10, 1000, 1.2, 0);
  const funneledPt = computeVortexTarget(10, 1000, 1.2, 0.95);
  const ringRadius = Math.hypot(ringPt.x, ringPt.z);
  const funnelRadius = Math.hypot(funneledPt.x, funneledPt.z);
  assert.ok(funnelRadius < ringRadius);

  const front = projectPoint3D(0.2, 0, 0.4, 0, 0, 200, 200, 150);
  const back = projectPoint3D(0.2, 0, -0.4, 0, 0, 200, 200, 150);
  assert.ok(front.perspective > back.perspective);
  assert.ok(front.sx > back.sx);
});

test('computeOrbitPlaqueState sequences NITESH KUMHAR -> orbit -> MCA DATA SCIENCE -> orbit back -> settled rotate', () => {
  const s0 = computeOrbitPlaqueState(0.5, false);
  assert.equal(s0.phase, 'intro_name');
  assert.equal(s0.activeLabel, 'NITESH KUMHAR');
  assert.equal(s0.angle, 0);

  const sOrbitRole = computeOrbitPlaqueState(3.4, false);
  assert.equal(sOrbitRole.phase, 'orbit_to_role');
  assert.ok(sOrbitRole.angle > Math.PI * 0.5 && sOrbitRole.angle < Math.PI);

  const sHoldRole = computeOrbitPlaqueState(4.8, false);
  assert.equal(sHoldRole.phase, 'hold_role');
  assert.equal(sHoldRole.activeLabel, 'MCA DATA SCIENCE');
  assert.equal(sHoldRole.angle, Math.PI);

  const sOrbitBack = computeOrbitPlaqueState(7.4, false);
  assert.equal(sOrbitBack.phase, 'orbit_to_name');
  assert.ok(sOrbitBack.angle > Math.PI * 1.5 && sOrbitBack.angle < Math.PI * 2);

  const sSettled = computeOrbitPlaqueState(9.2, false);
  assert.equal(sSettled.phase, 'settled_rotate');
  assert.equal(sSettled.activeLabel, 'NITESH KUMHAR');
  assert.notEqual(computeOrbitPlaqueState(9.8, false).angle, sSettled.angle);
});

test('computeCylinderRingPoint places front (theta=0) in +z and back (theta=PI) in -z', () => {
  const front = computeCylinderRingPoint(0, 1.0, 0.5);
  const back = computeCylinderRingPoint(Math.PI, 1.0, 0.5);
  assert.ok(front.z > 0.99 && front.facing > 0.99);
  assert.ok(back.z < -0.99 && back.facing < -0.99);
});

test('computeStageScrollVisibility fades 3D background gradually without abrupt jumps', () => {
  const hero = computeStageScrollVisibility(0.04, false);
  assert.equal(hero.opacity, 0);

  const earlyScroll = computeStageScrollVisibility(0.18, false);
  const midScroll = computeStageScrollVisibility(0.32, false);
  const deepScroll = computeStageScrollVisibility(0.75, false);

  assert.ok(earlyScroll.opacity > 0 && earlyScroll.opacity < midScroll.opacity);
  assert.ok(midScroll.opacity < deepScroll.opacity);
  assert.ok(deepScroll.opacity <= 0.5);

  const focused = computeStageScrollVisibility(0.02, true);
  assert.equal(focused.opacity, 1);
  assert.equal(focused.veilAlpha, 0);
});

test('encodeNetlifyFormBody serializes form-name and fields for Netlify Forms POST', () => {
  const encoded = encodeNetlifyFormBody('portfolio-contact', {
    name: ' Hiring Lead ',
    email: 'lead@company.com',
    topic: 'Data Science / ML Internship',
    message: ' We would like to schedule an interview. ',
  });
  const parsed = new URLSearchParams(encoded);
  assert.equal(parsed.get('form-name'), 'portfolio-contact');
  assert.equal(parsed.get('name'), 'Hiring Lead');
  assert.equal(parsed.get('email'), 'lead@company.com');
  assert.equal(parsed.get('topic'), 'Data Science / ML Internship');
  assert.equal(parsed.get('message'), 'We would like to schedule an interview.');
  assert.equal(parsed.get('bot-field'), '');
});



