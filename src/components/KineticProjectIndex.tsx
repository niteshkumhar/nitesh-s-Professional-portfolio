import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { ProjectCategory, ProjectItem, StageFormation } from '../data/portfolioData';
import { ProjectCardVisual } from './ProjectCardVisual';

interface KineticProjectIndexProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  categories: ProjectCategory[];
  reducedMotion: boolean;
  onSelectCategory: (category: ProjectCategory) => void;
  onInspectProject: (project: ProjectItem) => void;
  onHoverFormation: (formation: StageFormation) => void;
  onCursorHint: (hint: string | null) => void;
}

export function KineticProjectIndex({
  projects,
  activeCategory,
  categories,
  reducedMotion,
  onSelectCategory,
  onInspectProject,
  onHoverFormation,
  onCursorHint,
}: KineticProjectIndexProps) {
  const [hoveredId, setHoveredId] = useState<string>(projects[0]?.id ?? 'pcb-sentry');
  const activePreview = projects.find((p) => p.id === hoveredId) ?? projects[0] ?? null;

  return (
    <div>
      {/* Header + Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--border-subtle)] pb-7">
        <div>
          <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
            01. Selected Work Index
          </span>
          <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-ink)]">
            Interactive Systems &amp; Case Studies
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter projects by discipline"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 self-start lg:self-auto"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Interactive Index List + Sticky Live Schematic Preview */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" data-testid="projects-grid">
        {/* Left Oversized Interactive Row Index */}
        <div className="lg:col-span-7 divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
          <AnimatePresence mode="popLayout">
            {projects.map((project) => {
              const isHighlighted = activePreview?.id === project.id;
              return (
                <motion.article
                  key={project.id}
                  layout={!reducedMotion}
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  onMouseEnter={() => {
                    setHoveredId(project.id);
                    onHoverFormation(project.stageFormation);
                    onCursorHint('Inspect');
                  }}
                  onMouseLeave={() => onCursorHint(null)}
                  className={`py-6 transition-colors ${
                    isHighlighted ? 'bg-[var(--bg-surface)]/85 px-3 -mx-3 rounded-xl' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="font-mono tabular-nums text-[var(--accent)] font-semibold">
                          {project.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.status}</span>
                      </div>

                      <h3 className="mt-2 font-display text-2xl md:text-[1.75rem] font-bold tracking-tight text-[var(--text-ink)]">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[var(--text-body)]">
                        {project.subtitle}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                        {project.summary}
                      </p>
                      <div className="mt-3 text-xs text-[var(--text-muted)]">
                        {project.stack.join(' · ')}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectProject(project)}
                      aria-label={`Inspect ${project.title} case study`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-4 py-2.5 text-xs font-semibold text-[var(--text-ink)] hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[#F3F1EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Inspect
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Right Live Hover-Synced Preview Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          {activePreview && (
            <motion.div
              key={activePreview.id}
              initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-white/15 bg-[#141418] p-5 text-[#F3F1EC] shadow-xl"
            >
              <div className="flex items-center justify-between text-xs text-[#A1A1AA] mb-3">
                <span className="font-mono tabular-nums text-[#FF4F2B]">
                  {activePreview.index} · {activePreview.category}
                </span>
                <span className="tabular-nums">
                  {activePreview.metricValue} {activePreview.metricLabel}
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/10 aspect-[2/1]">
                <ProjectCardVisual pattern={activePreview.visualPattern} />
              </div>

              <div className="mt-4">
                <h4 className="font-display text-lg font-bold">{activePreview.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                  {activePreview.architecture}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between">
                <span className="text-xs text-[#A1A1AA]">
                  {activePreview.pipeline.length} pipeline stages
                </span>
                <button
                  type="button"
                  onClick={() => onInspectProject(activePreview)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E63B19] px-4 py-2 text-xs font-semibold text-[#F3F1EC] hover:bg-[#ff4f2b] transition-colors cursor-pointer"
                >
                  Open Case Study
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

