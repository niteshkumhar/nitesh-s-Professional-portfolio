import { Download, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { PROFILE } from '../data/portfolioData';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111113]/85 p-4 md:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col w-full max-w-4xl h-[86vh] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-4">
              <div>
                <h2 id="resume-modal-title" className="font-display text-lg font-bold text-[var(--text-ink)]">
                  Nitesh Kumhar — Curriculum Vitae
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Data Science · Machine Learning · Deep Learning · Automation
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={PROFILE.resumePath}
                  download="Nitesh_Kumhar_Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#F3F1EC] hover:bg-[var(--bg-inverse)] hover:text-[var(--text-inverse)] transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume viewer"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-subtle)] text-[var(--text-ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-[var(--bg-elevated)]">
              <iframe
                src={PROFILE.resumePath}
                title="Nitesh Kumhar Resume PDF"
                className="w-full h-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
