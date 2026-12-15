import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Layers,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { CursorFollower } from './components/CursorFollower';
import { InteractiveLab } from './components/InteractiveLab';
import { InteractivePortrait } from './components/InteractivePortrait';
import { KineticProjectIndex } from './components/KineticProjectIndex';
import { Navbar } from './components/Navbar';
import { ResumeModal } from './components/ResumeModal';
import { SpatialStage } from './components/SpatialStage';
import { StageControlDock } from './components/StageControlDock';
import {
  EDUCATION,
  HERO_METRICS,
  PROFILE,
  PROJECTS,
  RECOGNITIONS,
  SKILL_GROUPS,
  type ProjectCategory,
  type ProjectItem,
  type StageFormation,
} from './data/portfolioData';
import {
  computeActiveSectionIndex,
  encodeNetlifyFormBody,
  filterProjects,
  getCameraPresetForStage,
  toggleThemeMode,
  validateContactForm,
  type ContactFormInput,
  type SavedInquiry,
  type ThemeMode,
} from './utils/portfolioLogic';

const CATEGORIES: ProjectCategory[] = ['All', 'Computer Vision', 'AI Automation', 'Full-Stack'];
const INQUIRY_STORAGE_KEY = 'nitesh_portfolio_inquiries_v1';
const THEME_STORAGE_KEY = 'nitesh_portfolio_theme_v1';

export default function App() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'night' ? 'night' : 'day';
    } catch {
      return 'day';
    }
  });
  const [formation, setFormation] = useState<StageFormation>('core');
  const [explodeOverride, setExplodeOverride] = useState<number | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [impulseNonce, setImpulseNonce] = useState(0);
  const [cursorHint, setCursorHint] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(true);

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeSkillGroupId, setActiveSkillGroupId] = useState<string>(SKILL_GROUPS[0].id);
  const [resumeOpen, setResumeOpen] = useState(false);

  const [scrollRatio, setScrollRatio] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  const [formInput, setFormInput] = useState<ContactFormInput>({
    name: '',
    email: '',
    topic: 'Data Science / ML Internship',
    message: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(() => {
    try {
      const raw = localStorage.getItem(INQUIRY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedInquiry[]) : [];
    } catch {
      return [];
    }
  });
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [botField, setBotField] = useState('');

  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
      setScrollRatio(ratio);
      const offsets = sectionRefs.current.map((el) => (el ? el.offsetTop : 0));
      setActiveSection(computeActiveSectionIndex(window.scrollY, offsets));
    };

    const onScroll = () => {
      if (!raf) {
        raf = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isInput) return;

      const key = e.key.toLowerCase();
      if (key === 't') {
        setTheme((prev) => toggleThemeMode(prev));
        setImpulseNonce((n) => n + 1);
      } else if (key === 'p' || (e.code === 'Space' && focusMode)) {
        if (e.code === 'Space') e.preventDefault();
        setImpulseNonce((n) => n + 1);
      } else if (key === '1') {
        setFormation('core');
        setExplodeOverride(null);
        setImpulseNonce((n) => n + 1);
      } else if (key === '2') {
        setFormation('optic');
        setExplodeOverride(null);
        setImpulseNonce((n) => n + 1);
      } else if (key === '3') {
        setFormation('network');
        setExplodeOverride(null);
        setImpulseNonce((n) => n + 1);
      } else if (key === '4') {
        setFormation('explode');
        setExplodeOverride(null);
        setImpulseNonce((n) => n + 1);
      } else if (e.key === 'Escape' && focusMode) {
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode]);

  const filteredProjects = useMemo(
    () => filterProjects(PROJECTS, activeCategory),
    [activeCategory]
  );

  const activeSkillGroup = useMemo(
    () => SKILL_GROUPS.find((g) => g.id === activeSkillGroupId) ?? SKILL_GROUPS[0],
    [activeSkillGroupId]
  );

  const presetExplode = getCameraPresetForStage(formation, scrollRatio).explode;
  const effectiveExplode = explodeOverride !== null ? explodeOverride : presetExplode;

  const triggerPulse = () => {
    setImpulseNonce((n) => n + 1);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => toggleThemeMode(prev));
    triggerPulse();
  };

  const navigateToSection = (id: string) => {
    setFocusMode(false);
    triggerPulse();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleFormationChange = (next: StageFormation) => {
    setFormation(next);
    setExplodeOverride(null);
    triggerPulse();
  };

  const handleResetStage = () => {
    setFormation('core');
    setExplodeOverride(null);
    setFocusMode(false);
    triggerPulse();
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(formInput);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      setSubmitSuccess(false);
      return;
    }

    setIsSubmitting(true);
    try {
      if (!import.meta.env.DEV) {
        await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: encodeNetlifyFormBody('portfolio-contact', formInput, botField),
        });
      }
    } catch {
      // Keep local persistence working if offline
    } finally {
      setIsSubmitting(false);
    }

    const nextInquiry: SavedInquiry = {
      ...formInput,
      id: `inq_${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    const updated = [nextInquiry, ...savedInquiries].slice(0, 5);
    setSavedInquiries(updated);
    try {
      localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }

    setFormErrors({});
    setSubmitSuccess(true);
    setBotField('');
    setFormInput({
      name: '',
      email: '',
      topic: 'Data Science / ML Internship',
      message: '',
    });
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-paper)] text-[var(--text-ink)] overflow-x-clip transition-colors duration-300">
      <CursorFollower hint={cursorHint} reducedMotion={prefersReducedMotion} />

      {/* Top Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-[var(--accent)] origin-left z-50 pointer-events-none"
        style={{ scaleX: smoothProgress }}
      />

      {/* Interactive Light/Night Kinetic 3D Ribbon Stage */}
      <SpatialStage
        formation={formation}
        explodeOverride={explodeOverride}
        scrollRatio={scrollRatio}
        focusMode={focusMode}
        reducedMotion={prefersReducedMotion}
        impulseNonce={impulseNonce}
        theme={theme}
      />

      {/* Clean 3-Zone Top Bar */}
      <Navbar
        activeSection={activeSection}
        focusMode={focusMode}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={navigateToSection}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main
        data-theme-mode={theme}
        data-stage-formation={formation}
        data-explode={Math.round(effectiveExplode * 100)}
        data-focus-mode={String(focusMode)}
        data-active-section={activeSection}
        className={`relative z-10 transition-opacity duration-300 ${
          focusMode ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
        }`}
      >
        {/* 01. HERO SPLIT WITH INTERACTIVE 3D PORTRAIT & KINETIC TYPOGRAPHY */}
        <section
          id="hero"
          ref={(el) => {
            sectionRefs.current[0] = el;
          }}
          className="mx-auto max-w-[1260px] px-5 md:px-8 pt-18 md:pt-18 pb-8 md:pb-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Typographic Anchor */}
            <div className="lg:col-span-5">
              <p className="text-xs md:text-sm font-medium text-[var(--text-muted)] mb-4">
                {PROFILE.kicker}
              </p>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.06] text-[var(--text-ink)]">
                {PROFILE.headline}
              </h1>

              <p className="mt-5 max-w-xl text-sm md:text-base leading-relaxed text-[var(--text-body)]">
                {PROFILE.objective}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigateToSection('work')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[#F3F1EC] hover:bg-[var(--bg-inverse)] hover:text-[var(--text-inverse)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  Explore Selected Work
                  <ArrowDownRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection('lab')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-ink)] hover:border-[var(--text-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Launch Live Lab
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFocusMode(true);
                    setDockCollapsed(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)]/90 px-4 py-2.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-ink)] hover:border-[var(--text-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  Orbit 3D Sculpture
                </button>
              </div>
            </div>

            {/* Right Interactive 3D Animated Particle Bust (Sampled from Nitesh's Real Photo) */}
            <div className="lg:col-span-7 max-w-xl lg:max-w-none mx-auto w-full">
              <InteractivePortrait
                reducedMotion={prefersReducedMotion}
                theme={theme}
                onPulseStage={triggerPulse}
                onCursorHint={setCursorHint}
              />
            </div>
          </div>

          {/* Full-Width 4-Column Quantitative Metrics Strip */}
          <div className="mt-8 md:mt-10 grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--border-subtle)] bg-[var(--bg-paper)]/90">
            {HERO_METRICS.map((metric, idx) => (
              <div
                key={metric.label}
                className={`py-4 md:py-5 px-4 md:px-6 ${
                  idx % 2 !== 0 ? 'border-l border-[var(--border-subtle)]' : ''
                } ${idx >= 2 ? 'border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)]' : ''}`}
              >
                <div className="font-display text-2xl md:text-3xl font-bold tabular-nums text-[var(--text-ink)]">
                  {metric.value}
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Kinetic Marquee Band */}
        <div
          aria-hidden="true"
          className="border-y border-[var(--border-subtle)] bg-[#141418] text-[#F3F1EC] py-3 overflow-hidden select-none"
        >
          <div className="animate-marquee text-xs font-medium tracking-wider">
            <span className="mx-6">YOLOv8 Computer Vision · 98% Defect Accuracy</span>
            <span className="mx-6 text-[#E63B19]">·</span>
            <span className="mx-6">n8n &amp; Gemini Autonomous Workflows</span>
            <span className="mx-6 text-[#E63B19]">·</span>
            <span className="mx-6">DeepPCB Optical Inspection</span>
            <span className="mx-6 text-[#E63B19]">·</span>
            <span className="mx-6">Docker · Kubernetes · Full-Stack REST APIs</span>
            <span className="mx-6 text-[#E63B19]">·</span>
            <span className="mx-6">YOLOv8 Computer Vision · 98% Defect Accuracy</span>
            <span className="mx-6 text-[#E63B19]">·</span>
            <span className="mx-6">n8n &amp; Gemini Autonomous Workflows</span>
            <span className="mx-6 text-[#E63B19]">·</span>
            <span className="mx-6">DeepPCB Optical Inspection</span>
            <span className="mx-6 text-[#E63B19]">·</span>
            <span className="mx-6">Docker · Kubernetes · Full-Stack REST APIs</span>
          </div>
        </div>

        {/* 02. INTERACTIVE PROJECT INDEX */}
        <section
          id="work"
          ref={(el) => {
            sectionRefs.current[1] = el;
          }}
          className="mx-auto max-w-[1200px] px-5 md:px-8 py-16 md:py-24"
        >
          <KineticProjectIndex
            projects={filteredProjects}
            activeCategory={activeCategory}
            categories={CATEGORIES}
            reducedMotion={prefersReducedMotion}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              triggerPulse();
            }}
            onInspectProject={(proj) => setSelectedProject(proj)}
            onHoverFormation={(form) => {
              if (!focusMode) setFormation(form);
            }}
            onCursorHint={setCursorHint}
          />
        </section>

        {/* 03. INTERACTIVE LIVE PROOF LAB (PCB-SENTRY + N8N SIMULATOR) */}
        <section
          id="lab"
          ref={(el) => {
            sectionRefs.current[2] = el;
          }}
          className="mx-auto max-w-[1200px] px-5 md:px-8 py-16 md:py-24 border-t border-[var(--border-subtle)]"
        >
          <div className="mb-8 max-w-2xl">
            <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
              02. Interactive Engineering Playground
            </span>
            <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-ink)]">
              Experience the Models &amp; Workflows Firsthand
            </h2>
            <p className="mt-3 text-sm md:text-base leading-relaxed text-[var(--text-muted)]">
              Tune YOLOv8 confidence thresholds on PCB-Sentry AOI or execute the Telegram-gated n8n + Gemini outreach pipeline step by step.
            </p>
          </div>

          <InteractiveLab />

          {/* Interactive Technical Matrix */}
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {SKILL_GROUPS.map((group) => {
                const isActive = group.id === activeSkillGroup.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => {
                      setActiveSkillGroupId(group.id);
                      triggerPulse();
                    }}
                    className={`flex items-center justify-between gap-4 py-4 px-3 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                        : 'hover:bg-[var(--bg-surface)] text-[var(--text-ink)]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {group.index}
                      </span>
                      <span className="font-display text-base font-semibold">{group.title}</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                <span className="font-mono text-xs tabular-nums text-[var(--accent)] font-semibold">
                  Discipline {activeSkillGroup.index}
                </span>
                <span className="text-xs text-[var(--text-muted)]">{activeSkillGroup.appliedIn}</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold text-[var(--text-ink)]">
                {activeSkillGroup.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-body)]">
                {activeSkillGroup.focus}
              </p>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {activeSkillGroup.items.map((skill) => (
                  <div
                    key={skill}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-ink)]"
                  >
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 04. EDUCATION & RECOGNITION */}
        <section
          id="journey"
          ref={(el) => {
            sectionRefs.current[3] = el;
          }}
          className="mx-auto max-w-[1200px] px-5 md:px-8 py-16 md:py-24 border-t border-[var(--border-subtle)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                03. Academic Foundation
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-ink)] mb-8">
                Education Timeline
              </h2>

              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {EDUCATION.map((edu) => (
                  <div key={edu.id} className="py-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-mono tabular-nums text-[var(--accent)] font-semibold">
                        {edu.period}
                      </span>
                      <span>{edu.location}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-ink)]">
                      {edu.degree}
                    </h3>
                    <p className="text-sm font-medium text-[var(--text-body)] mt-0.5">{edu.institution}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{edu.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                04. Recognition &amp; Credentials
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-ink)] mb-8">
                Hackathons &amp; Certifications
              </h2>

              <div className="space-y-4">
                {RECOGNITIONS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                      <span>{item.category}</span>
                      <span className="font-mono tabular-nums text-[var(--accent)] font-semibold">
                        {item.yearOrScore}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[var(--text-ink)]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-body)]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 05. CONTACT & COLLABORATION */}
        <section
          id="contact"
          ref={(el) => {
            sectionRefs.current[4] = el;
          }}
          className="mx-auto max-w-[1200px] px-5 md:px-8 py-16 md:py-24 border-t border-[var(--border-subtle)] pb-32"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                05. Contact &amp; Internships
              </span>
              <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-ink)]">
                Let&apos;s Build Intelligent Systems Together.
              </h2>
              <p className="mt-4 text-sm md:text-base leading-relaxed text-[var(--text-muted)]">
                Open to Data Science, Machine Learning, Computer Vision, and AI Automation internships and collaborative engineering builds.
              </p>

              <div className="mt-8 space-y-4 border-t border-[var(--border-subtle)] pt-6 text-sm">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-3 text-[var(--text-ink)] hover:text-[var(--accent)] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span>{PROFILE.email}</span>
                </a>
                <a
                  href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 text-[var(--text-ink)] hover:text-[var(--accent)] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span>{PROFILE.phone}</span>
                </a>
                <div className="flex items-center gap-3 text-[var(--text-muted)]">
                  <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span>Bengaluru, Karnataka, India</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
                >
                  LinkedIn Profile
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-inverse)] px-4 py-2.5 text-xs font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent)] hover:text-[#F3F1EC] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Open Resume PDF
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8">
              <h3 className="font-display text-xl font-bold text-[var(--text-ink)]">
                Send an Opportunity or Project Note
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Save a local inquiry note or connect directly via {PROFILE.email}.
              </p>

              <form
                name="portfolio-contact"
                method="POST"
                data-netlify="true"
                data-netlify-honeypot="bot-field"
                onSubmit={handleContactSubmit}
                noValidate
                className="mt-6 space-y-5"
              >
                <input type="hidden" name="form-name" value="portfolio-contact" />
                <p className="hidden" aria-hidden="true">
                  <label>
                    Leave this field empty:
                    <input
                      name="bot-field"
                      value={botField}
                      onChange={(e) => setBotField(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </label>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[var(--text-ink)] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={formInput.name}
                      onChange={(e) => {
                        setFormInput((prev) => ({ ...prev, name: e.target.value }));
                        if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Recruiter or Team Lead"
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    {formErrors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-[var(--accent)]">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[var(--text-ink)] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formInput.email}
                      onChange={(e) => {
                        setFormInput((prev) => ({ ...prev, email: e.target.value }));
                        if (formErrors.email)
                          setFormErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@company.com"
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    {formErrors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-[var(--accent)]">
                        {formErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-[var(--text-ink)] mb-1.5"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    name="topic"
                    value={formInput.topic}
                    onChange={(e) => setFormInput((prev) => ({ ...prev, topic: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--text-ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="Data Science / ML Internship">Data Science / ML Internship</option>
                    <option value="Computer Vision Engineering">Computer Vision Engineering</option>
                    <option value="AI Workflow Automation (n8n / LLM)">
                      AI Workflow Automation (n8n / LLM)
                    </option>
                    <option value="Full-Stack Collaboration">Full-Stack Collaboration</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[var(--text-ink)] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={formInput.message}
                    onChange={(e) => {
                      setFormInput((prev) => ({ ...prev, message: e.target.value }));
                      if (formErrors.message)
                        setFormErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Share role details, timeline, or project goals..."
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--text-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {formErrors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-[var(--accent)]">
                      {formErrors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[#F3F1EC] hover:bg-[var(--bg-inverse)] hover:text-[var(--text-inverse)] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {isSubmitting ? 'Sending...' : 'Send Inquiry'}
                  </button>

                  {submitSuccess && (
                    <div
                      role="status"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-500"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Inquiry submitted and saved. Thank you for reaching out!</span>
                    </div>
                  )}
                </div>
              </form>

              {savedInquiries.length > 0 && (
                <div className="mt-8 border-t border-[var(--border-subtle)] pt-5" data-testid="saved-inquiries">
                  <h4 className="text-xs font-semibold text-[var(--text-muted)] mb-3">
                    Recent Saved Notes ({savedInquiries.length})
                  </h4>
                  <div className="space-y-2.5">
                    {savedInquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-4 py-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--text-ink)]">
                            {inq.name} · {inq.topic}
                          </span>
                          <span className="font-mono tabular-nums text-[var(--text-muted)]">
                            {inq.createdAt}
                          </span>
                        </div>
                        <p className="mt-1 text-[var(--text-muted)]">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <footer className="mt-20 border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <span>Nitesh Kumhar · Bengaluru, India · Press T for Day/Night</span>
            <div className="flex items-center gap-6">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[var(--text-ink)] transition-colors"
              >
                LinkedIn
              </a>
              <a href={`mailto:${PROFILE.email}`} className="hover:text-[var(--text-ink)] transition-colors">
                Email
              </a>
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="hover:text-[var(--text-ink)] transition-colors cursor-pointer"
              >
                Resume PDF
              </button>
            </div>
          </footer>
        </section>
      </main>

      {/* Collapsible Bottom 3D Stage Dock */}
      <StageControlDock
        formation={formation}
        explodeValue={effectiveExplode}
        focusMode={focusMode}
        collapsed={dockCollapsed}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onChangeFormation={handleFormationChange}
        onChangeExplode={(val) => setExplodeOverride(val)}
        onToggleFocusMode={() =>
          setFocusMode((prev) => {
            const next = !prev;
            if (next) setDockCollapsed(false);
            return next;
          })
        }
        onToggleCollapsed={() => setDockCollapsed((prev) => !prev)}
        onPulseStage={triggerPulse}
        onResetStage={handleResetStage}
      />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSyncStage={(stage) => {
          handleFormationChange(stage);
          setFocusMode(true);
          setDockCollapsed(false);
        }}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
