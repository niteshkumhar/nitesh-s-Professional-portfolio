import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { ThemeMode } from '../utils/portfolioLogic';

interface NavbarProps {
  activeSection: number;
  focusMode: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenResume: () => void;
}

const NAV_LINKS = [
  { id: 'work', label: 'Work', index: 1 },
  { id: 'lab', label: 'Lab', index: 2 },
  { id: 'journey', label: 'Journey', index: 3 },
  { id: 'contact', label: 'Contact', index: 4 },
];

export function Navbar({
  activeSection,
  focusMode,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenResume,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-paper)]/95 transition-all duration-300 ${
        focusMode ? 'opacity-20 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="mx-auto flex h-14 md:h-16 max-w-[1200px] items-center justify-between gap-4 md:gap-8 px-5 md:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          className="font-display text-base md:text-lg font-bold tracking-tight text-[var(--text-ink)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          Nitesh Kumhar
        </a>

        {/* Zone 2: 4 Single-Line Nav Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.index;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                  isActive
                    ? 'text-[var(--text-ink)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[var(--accent)] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Day/Night Switch + Resume Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'day' ? 'Switch to Night mode' : 'Switch to Day mode'}
            aria-pressed={theme === 'night'}
            title={theme === 'day' ? 'Night Mode (T)' : 'Day Mode (T)'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {theme === 'day' ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Night</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden sm:inline">Day</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-[var(--bg-inverse)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent)] hover:text-[#F3F1EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Resume PDF
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center w-11 h-11 rounded-lg border border-[var(--border-subtle)] text-[var(--text-ink)] hover:border-[var(--text-ink)] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-paper)] px-5 py-4 flex flex-col gap-2"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="py-2.5 text-sm font-medium text-[var(--text-ink)] hover:text-[var(--accent)] border-b border-[var(--border-subtle)]"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenResume();
            }}
            className="mt-2 w-full rounded-lg bg-[var(--bg-inverse)] py-3 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Resume PDF
          </button>
        </nav>
      )}
    </header>
  );
}

