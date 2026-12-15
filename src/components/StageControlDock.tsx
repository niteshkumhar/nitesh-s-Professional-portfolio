import { ChevronDown, ChevronUp, Eye, EyeOff, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import type { StageFormation } from '../data/portfolioData';
import type { ThemeMode } from '../utils/portfolioLogic';

interface StageControlDockProps {
  formation: StageFormation;
  explodeValue: number;
  focusMode: boolean;
  collapsed: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeFormation: (formation: StageFormation) => void;
  onChangeExplode: (value: number) => void;
  onToggleFocusMode: () => void;
  onToggleCollapsed: () => void;
  onPulseStage: () => void;
  onResetStage: () => void;
}

const FORMATIONS: { id: StageFormation; label: string }[] = [
  { id: 'core', label: 'Flow' },
  { id: 'optic', label: 'Optic' },
  { id: 'network', label: 'Orbit' },
  { id: 'explode', label: 'Disperse' },
];

export function StageControlDock({
  formation,
  explodeValue,
  focusMode,
  collapsed,
  theme,
  onToggleTheme,
  onChangeFormation,
  onChangeExplode,
  onToggleFocusMode,
  onToggleCollapsed,
  onPulseStage,
  onResetStage,
}: StageControlDockProps) {
  const activeLabel = FORMATIONS.find((f) => f.id === formation)?.label ?? 'Flow';

  return (
    <div
      className={`fixed bottom-3 z-40 flex flex-col max-w-[94vw] pointer-events-none ${
        collapsed ? 'right-4 items-end' : 'left-1/2 -translate-x-1/2 items-center'
      }`}
    >
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        className={`pointer-events-auto inline-flex items-center gap-1.5 border border-[#F3F1EC]/25 bg-[#111113] px-3.5 py-1.5 text-[11px] font-medium text-[#F3F1EC] hover:text-[#E63B19] transition-colors whitespace-nowrap cursor-pointer shadow-lg ${
          collapsed ? 'rounded-lg' : 'rounded-t-lg border-b-0'
        }`}
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-[#E63B19]" />
            <span>3D Stage · {activeLabel}</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Hide 3D Controls</span>
          </>
        )}
      </button>

      {!collapsed && (
        <div
          className="pointer-events-auto flex flex-wrap md:flex-nowrap items-center justify-center gap-2.5 md:gap-3.5 rounded-xl border border-[#F3F1EC]/20 bg-[#111113] px-3.5 py-2 text-[#F3F1EC] shadow-2xl"
          role="region"
          aria-label="Interactive 3D scene controls"
        >
          <div className="flex items-center gap-1 rounded-lg bg-white/10 p-0.5">
            {FORMATIONS.map((f) => {
              const active = formation === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChangeFormation(f.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E63B19] text-[#F3F1EC]'
                      : 'text-[#D4D4D8] hover:text-[#F3F1EC]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="explode-slider" className="text-[11px] font-medium text-[#D4D4D8] whitespace-nowrap">
              Spread
            </label>
            <input
              id="explode-slider"
              type="range"
              min={0}
              max={100}
              value={Math.round(explodeValue * 100)}
              onChange={(e) => onChangeExplode(Number(e.target.value) / 100)}
              className="w-16 md:w-20 accent-[#E63B19] cursor-pointer"
            />
            <span className="font-mono text-[11px] tabular-nums text-[#F3F1EC] w-8 text-right">
              {Math.round(explodeValue * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPulseStage}
              className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-2.5 py-1.5 text-xs font-medium text-[#F3F1EC] hover:border-[#E63B19] hover:text-[#E63B19] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Pulse
            </button>

            <button
              type="button"
              onClick={onToggleFocusMode}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                focusMode
                  ? 'bg-[#E63B19] text-[#F3F1EC]'
                  : 'bg-[#F3F1EC] text-[#111113] hover:bg-[#E63B19] hover:text-[#F3F1EC]'
              }`}
            >
              {focusMode ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Exit 3D Orbit
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  Orbit 3D Stage
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'day' ? 'Switch 3D stage to Night mode' : 'Switch 3D stage to Day mode'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 text-[#D4D4D8] hover:text-[#F3F1EC] hover:border-[#E63B19] transition-colors cursor-pointer"
            >
              {theme === 'day' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-[#E63B19]" />}
            </button>

            <button
              type="button"
              onClick={onResetStage}
              aria-label="Reset 3D stage defaults"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/15 text-[#D4D4D8] hover:text-[#F3F1EC] hover:border-white/40 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

