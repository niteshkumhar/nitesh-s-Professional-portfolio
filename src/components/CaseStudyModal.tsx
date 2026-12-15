import { ArrowUpRight, Layers, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import type { ProjectItem, StageFormation } from '../data/portfolioData';
import { ProjectCardVisual } from './ProjectCardVisual';

interface CaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSyncStage: (formation: StageFormation) => void;
}

export function CaseStudyModal({ project, onClose, onSyncStage }: CaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111113]/85 p-4 md:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-6 md:p-10 text-[var(--text-ink)] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-6 border-b border-[var(--border-subtle)] pb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] mb-2">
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
                <h2 id="case-study-title" className="font-display text-2xl md:text-3xl font-bold tracking-tight">
                  {project.title}
                </h2>
                <p className="mt-1 text-sm md:text-base text-[var(--text-muted)]">{project.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-subtle)] text-[var(--text-ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <div className="md:col-span-2 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#141417] aspect-[2/1]">
                <ProjectCardVisual pattern={project.visualPattern} />
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div>
                  <span className="text-xs text-[var(--text-muted)]">{project.metricLabel}</span>
                  <div className="mt-2 font-display text-4xl font-bold tabular-nums text-[var(--accent)]">
                    {project.metricValue}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSyncStage(project.stageFormation);
                    onClose();
                  }}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--bg-inverse)] px-3 py-2 text-xs font-medium text-[var(--text-inverse)] hover:bg-[var(--accent)] hover:text-[#F3F1EC] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Sync 3D Stage
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-[var(--text-muted)] mb-2">
                  Problem Context
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-body)]">{project.problem}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-[var(--text-muted)] mb-2">
                  System Architecture
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-body)]">{project.architecture}</p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-semibold tracking-wide text-[var(--text-muted)] mb-3">
                Execution Pipeline
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {project.pipeline.map((step) => (
                  <div
                    key={step.label}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="text-xs font-semibold text-[var(--accent)] mb-1">{step.label}</div>
                    <p className="text-xs leading-relaxed text-[var(--text-body)]">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-semibold tracking-wide text-[var(--text-muted)] mb-3">
                Key Deliverables
              </h3>
              <ul className="space-y-2.5 text-sm text-[var(--text-body)]">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <ArrowUpRight className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-[var(--border-subtle)] pt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[var(--text-muted)]">
                <span className="text-[var(--text-ink)] font-semibold mr-2">Stack:</span>
                {project.stack.join(' · ')}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[var(--bg-inverse)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent)] hover:text-[#F3F1EC] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
