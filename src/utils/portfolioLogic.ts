import type { ProjectCategory, ProjectItem, StageFormation } from '../data/portfolioData';

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  explode: number;
  ringSpeed: number;
}

export interface ContactFormInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export interface SavedInquiry extends ContactFormInput {
  id: string;
  createdAt: string;
}

export function filterProjects(projects: ProjectItem[], category: ProjectCategory): ProjectItem[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getCameraPresetForStage(
  formation: StageFormation,
  scrollRatio: number
): CameraPreset {
  const clampedScroll = Math.max(0, Math.min(1, scrollRatio));
  const scrollSweepX = Math.sin(clampedScroll * Math.PI) * 1.4;
  const scrollSweepY = (0.5 - clampedScroll) * 1.1;

  switch (formation) {
    case 'optic':
      return {
        position: [-0.6 + scrollSweepX * 0.35, 0.75 + scrollSweepY * 0.25, 6.4],
        target: [-1.05, 0, 0],
        explode: 0.28,
        ringSpeed: 0.55,
      };
    case 'network':
      return {
        position: [-1.8 + scrollSweepX * 0.4, 1.15 + scrollSweepY * 0.25, 7.0],
        target: [-0.95, 0.05, 0],
        explode: 0.58,
        ringSpeed: 0.85,
      };
    case 'explode':
      return {
        position: [1.4, 1.35, 7.6],
        target: [0, 0, 0],
        explode: 1.0,
        ringSpeed: 0.4,
      };
    case 'core':
    default:
      return {
        position: [-1.15 + scrollSweepX * 0.55, 0.45 + scrollSweepY * 0.5, 7.2 - clampedScroll * 0.5],
        target: [-1.25 + clampedScroll * 0.65, 0, 0],
        explode: 0.08 + clampedScroll * 0.25,
        ringSpeed: 0.38,
      };
  }
}

export function dampScalar(current: number, target: number, lambda: number, delta: number): number {
  const safeDelta = Math.max(0, Math.min(0.1, delta));
  return current + (target - current) * (1 - Math.exp(-lambda * safeDelta));
}

export function computeActiveSectionIndex(scrollY: number, sectionOffsets: number[]): number {
  if (sectionOffsets.length === 0) return 0;
  let active = 0;
  for (let i = 0; i < sectionOffsets.length; i += 1) {
    if (scrollY >= sectionOffsets[i] - 260) {
      active = i;
    }
  }
  return active;
}

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please include a short note (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type AgentStepState = 'idle' | 'ingesting' | 'synthesized' | 'awaiting_approval' | 'dispatched' | 'rejected';

export function advanceAgentWorkflow(
  current: AgentStepState,
  action: 'run' | 'approve' | 'reject' | 'reset'
): AgentStepState {
  if (action === 'reset') return 'idle';
  if (action === 'run') {
    if (current === 'idle' || current === 'rejected' || current === 'dispatched') return 'ingesting';
    if (current === 'ingesting') return 'synthesized';
    if (current === 'synthesized') return 'awaiting_approval';
  }
  if (current === 'awaiting_approval') {
    if (action === 'approve') return 'dispatched';
    if (action === 'reject') return 'rejected';
  }
  return current;
}

export function calculateCardTilt(
  pointerX: number,
  pointerY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg = 12
): { rotateX: number; rotateY: number } {
  if (rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0 };
  }
  const nx = Math.max(-1, Math.min(1, ((pointerX - rect.left) / rect.width) * 2 - 1));
  const ny = Math.max(-1, Math.min(1, ((pointerY - rect.top) / rect.height) * 2 - 1));
  return {
    rotateX: Number((-ny * maxDeg).toFixed(2)) || 0,
    rotateY: Number((nx * maxDeg).toFixed(2)) || 0,
  };
}

export type ThemeMode = 'day' | 'night';

export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === 'day' ? 'night' : 'day';
}

export function filterDetectionsByThreshold<T extends { confidence: number }>(
  detections: T[],
  minConfidence: number
): T[] {
  const clamped = Math.max(0, Math.min(1, minConfidence));
  return detections.filter((item) => item.confidence >= clamped);
}

export interface StageScrollVisibility {
  /** Ambient visibility 0..1 of the WebGL 3D background sculpture */
  opacity: number;
  /** Subtle contrast veil opacity over the 3D scene when not in focus mode */
  veilAlpha: number;
  /** Gentle entrance scale so the structure eases in smoothly */
  scale: number;
}

/**
 * Gradually reveals the 3D background sculpture as the user scrolls past the hero
 * so it fades in slowly and remains atmospheric rather than snapping in distractingly.
 */
export function computeStageScrollVisibility(
  scrollRatio: number,
  focusMode: boolean
): StageScrollVisibility {
  if (focusMode) {
    return { opacity: 1, veilAlpha: 0, scale: 1 };
  }

  const clamped = Math.max(0, Math.min(1, scrollRatio));
  if (clamped <= 0.08) {
    return { opacity: 0, veilAlpha: 0.96, scale: 0.88 };
  }

  // Smoothstep ramp across scroll 0.08 -> 0.45 capped at gentle 0.46 ambient opacity
  const linear = Math.min(1, (clamped - 0.08) / 0.37);
  const eased = linear * linear * (3 - 2 * linear);
  return {
    opacity: Number((eased * 0.46).toFixed(3)),
    veilAlpha: Number((0.96 - eased * 0.1).toFixed(3)),
    scale: Number((0.88 + eased * 0.12).toFixed(3)),
  };
}

/**
 * Encodes contact form data for Netlify Forms URL-encoded POST submissions.
 */
export function encodeNetlifyFormBody(
  formName: string,
  input: ContactFormInput,
  botField = ''
): string {
  const params = new URLSearchParams();
  params.set('form-name', formName);
  params.set('bot-field', botField);
  params.set('name', input.name.trim());
  params.set('email', input.email.trim());
  params.set('topic', input.topic);
  params.set('message', input.message.trim());
  return params.toString();
}


