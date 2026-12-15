import { Check, Play, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import {
  AGENT_WORKFLOW_SCENARIOS,
  PCB_DEFECT_SAMPLES,
  type PcbDefectSpot,
} from '../data/portfolioData';
import {
  advanceAgentWorkflow,
  filterDetectionsByThreshold,
  type AgentStepState,
} from '../utils/portfolioLogic';

type PcbInspectionMode = 'raw' | 'aligned' | 'yolo';

export function InteractiveLab() {
  const [labTab, setLabTab] = useState<'pcb' | 'agent'>('pcb');

  // PCB-Sentry Interactive State
  const [pcbMode, setPcbMode] = useState<PcbInspectionMode>('yolo');
  const [minConfidence, setMinConfidence] = useState<number>(0.75);
  const [selectedDefect, setSelectedDefect] = useState<PcbDefectSpot>(PCB_DEFECT_SAMPLES[0]);
  const [lensPos, setLensPos] = useState({ x: 50, y: 50 });

  const visibleDefects = useMemo(
    () => filterDetectionsByThreshold(PCB_DEFECT_SAMPLES, minConfidence),
    [minConfidence]
  );

  const activeDefect =
    visibleDefects.find((d) => d.id === selectedDefect.id) ??
    visibleDefects[0] ??
    PCB_DEFECT_SAMPLES[0];

  // n8n + Gemini Autonomous Agent Interactive State
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [agentStep, setAgentStep] = useState<AgentStepState>('idle');

  const scenario = AGENT_WORKFLOW_SCENARIOS[scenarioIdx] ?? AGENT_WORKFLOW_SCENARIOS[0];

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 md:p-8">
      {/* Top Interactive Lab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
            Interactive Proof Lab
          </span>
          <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-ink)]">
            Test the Systems Live
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Interactive system demos"
          className="flex flex-wrap sm:flex-nowrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-1 self-start md:self-auto max-w-full"
        >
          <button
            role="tab"
            type="button"
            aria-selected={labTab === 'pcb'}
            onClick={() => setLabTab('pcb')}
            className={`px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              labTab === 'pcb'
                ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
            }`}
          >
            PCB-Sentry Optical Inspector
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={labTab === 'agent'}
            onClick={() => setLabTab('agent')}
            className={`px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              labTab === 'agent'
                ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
            }`}
          >
            n8n + Gemini Agent Gate
          </button>
        </div>
      </div>

      {/* TAB 1: PCB-SENTRY INTERACTIVE INSPECTOR */}
      {labTab === 'pcb' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive PCB Board Canvas */}
          <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-1 max-w-full">
                {(
                  [
                    { id: 'raw', label: 'Raw Scan' },
                    { id: 'aligned', label: 'OpenCV Aligned' },
                    { id: 'yolo', label: 'YOLOv8 Annotated' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setPcbMode(mode.id)}
                    className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      pcbMode === mode.id
                        ? 'bg-[var(--accent)] text-[#F3F1EC]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                Cursor ({lensPos.x}%, {lensPos.y}%)
              </span>
            </div>

            <div
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                setLensPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
              }}
              className="relative overflow-hidden rounded-xl border border-[#111113]/20 bg-[#141417] aspect-[16/10] select-none"
              data-testid="pcb-inspector-board"
            >
              {/* Procedural PCB Traces SVG */}
              <svg
                viewBox="0 0 640 400"
                className={`w-full h-full transition-transform duration-500 ${
                  pcbMode === 'raw' ? 'rotate-2 scale-[1.04]' : 'rotate-0 scale-100'
                }`}
                aria-hidden="true"
              >
                <rect width="640" height="400" fill="#141417" />
                <g stroke="#27272A" strokeWidth="1">
                  {[80, 160, 240, 320].map((y) => (
                    <line key={y} x1="0" y1={y} x2="640" y2={y} strokeDasharray="4 6" />
                  ))}
                  {[128, 256, 384, 512].map((x) => (
                    <line key={x} x1={x} y1="0" x2={x} y2="400" strokeDasharray="4 6" />
                  ))}
                </g>
                {/* Copper routing */}
                <g
                  stroke={pcbMode === 'aligned' ? '#38BDF8' : '#A1A1AA'}
                  strokeWidth="2.5"
                  fill="none"
                >
                  <path d="M 40 120 H 180 L 230 170 H 390 L 440 100 H 590" />
                  <path d="M 40 260 H 150 L 210 210 H 330 L 380 280 H 580" />
                  <path d="M 110 40 V 140 L 180 210 V 350" />
                  <path d="M 480 40 V 170 L 520 220 V 350" />
                </g>
                {/* Solder pads */}
                <g fill="#F3F1EC">
                  <circle cx="180" cy="120" r="6" />
                  <circle cx="390" cy="170" r="6" />
                  <circle cx="330" cy="210" r="6" />
                  <circle cx="480" cy="170" r="6" />
                </g>
              </svg>

              {/* Clickable YOLOv8 Bounding Hotspots */}
              {pcbMode === 'yolo' &&
                visibleDefects.map((spot) => {
                  const isSelected = activeDefect.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setSelectedDefect(spot)}
                      style={{
                        left: `${spot.xPercent}%`,
                        top: `${spot.yPercent}%`,
                        width: `${spot.widthPercent}%`,
                        height: `${spot.heightPercent}%`,
                      }}
                      className={`absolute rounded border-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#E63B19] bg-[#E63B19]/25'
                          : 'border-[#F59E0B]/80 bg-[#F59E0B]/10 hover:border-[#E63B19]'
                      }`}
                      aria-label={`Inspect ${spot.label} defect (${Math.round(spot.confidence * 100)}% confidence)`}
                    >
                      <span className="absolute -top-5 left-0 bg-[#E63B19] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F3F1EC] whitespace-nowrap tabular-nums">
                        {spot.label} {spot.confidence.toFixed(2)}
                      </span>
                    </button>
                  );
                })}

              {/* Optical Crosshair Reticle */}
              <div
                aria-hidden="true"
                style={{ left: `${lensPos.x}%`, top: `${lensPos.y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-[#F3F1EC]/50"
              />
            </div>

            {/* Live YOLOv8 Confidence Threshold Tuner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-4 py-2.5 text-xs">
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                <label
                  htmlFor="pcb-confidence-slider"
                  className="font-medium text-[var(--text-ink)] whitespace-nowrap"
                >
                  Confidence Threshold
                </label>
                <input
                  id="pcb-confidence-slider"
                  type="range"
                  min={50}
                  max={99}
                  value={Math.round(minConfidence * 100)}
                  onChange={(e) => {
                    setPcbMode('yolo');
                    setMinConfidence(Number(e.target.value) / 100);
                  }}
                  className="w-full max-w-[160px] accent-[#E63B19] cursor-pointer"
                />
                <span className="font-mono tabular-nums font-semibold text-[var(--accent)]">
                  {minConfidence.toFixed(2)}
                </span>
              </div>
              <span
                className="font-mono tabular-nums text-[var(--text-muted)]"
                data-testid="pcb-visible-count"
              >
                {visibleDefects.length} / {PCB_DEFECT_SAMPLES.length} Detections
              </span>
            </div>
          </div>

          {/* Right Inspection Telemetry Panel */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="text-xs font-semibold text-[var(--text-ink)]">
                  Active Detection Readout
                </span>
                <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                  Model Acc: 98.0%
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <h4 className="font-display text-2xl font-bold text-[var(--text-ink)]">
                    {activeDefect.label} Defect
                  </h4>
                  <span className="font-mono text-lg font-semibold tabular-nums text-[var(--accent)]">
                    {Math.round(activeDefect.confidence * 100)}%
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  {activeDefect.note}
                </p>
              </div>

              <div className="mt-5">
                <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
                  Select Defect Class to Inspect
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {PCB_DEFECT_SAMPLES.map((spot) => {
                    const isVisible = spot.confidence >= minConfidence;
                    const active = activeDefect.id === spot.id && isVisible;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => {
                          setPcbMode('yolo');
                          if (spot.confidence < minConfidence) {
                            setMinConfidence(Number((spot.confidence - 0.02).toFixed(2)));
                          }
                          setSelectedDefect(spot);
                        }}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[#F3F1EC]'
                            : isVisible
                              ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-ink)] hover:border-[var(--text-ink)]'
                              : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)] opacity-50 hover:opacity-100'
                        }`}
                      >
                        <span>{spot.label}</span>
                        <span className="font-mono tabular-nums">{spot.confidence.toFixed(2)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
              Trained on 1,500 DeepPCB image pairs · OpenCV homography + Flask SQLite log
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: N8N + GEMINI AUTONOMOUS AGENT SIMULATOR */}
      {labTab === 'agent' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-5">
            <div>
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Select Input Scenario
              </span>
              <div className="mt-2.5 space-y-2">
                {AGENT_WORKFLOW_SCENARIOS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setScenarioIdx(idx);
                      setAgentStep('idle');
                    }}
                    className={`w-full text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                      scenarioIdx === idx
                        ? 'border-[var(--accent)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[var(--text-ink)]">
                      {item.sourceTitle}
                    </div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">{item.sourceNotes}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setAgentStep((prev) => advanceAgentWorkflow(prev, 'run'))}
                disabled={agentStep === 'awaiting_approval'}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-inverse)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] hover:bg-[var(--accent)] hover:text-[#F3F1EC] disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {agentStep === 'idle' || agentStep === 'dispatched' || agentStep === 'rejected'
                  ? 'Start Pipeline'
                  : 'Advance Workflow'}
              </button>

              <button
                type="button"
                onClick={() => setAgentStep((prev) => advanceAgentWorkflow(prev, 'reset'))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-ink)] hover:border-[var(--text-ink)] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#111113]/15 bg-[#111113] p-5 text-[#F3F1EC]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <span className="font-mono text-xs text-[#E63B19]">
                  n8n Execution State: {agentStep.toUpperCase()}
                </span>
                <span className="text-xs text-[#A1A1AA]">Docker · Gemini API · Telegram Gate</span>
              </div>

              {/* 4-Stage Visual Pipeline */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { key: 'ingesting', label: '01. Ingest' },
                  { key: 'synthesized', label: '02. Gemini Draft' },
                  { key: 'awaiting_approval', label: '03. Telegram Gate' },
                  { key: 'dispatched', label: '04. Dispatched' },
                ].map((stage) => {
                  const active = agentStep === stage.key;
                  return (
                    <div
                      key={stage.key}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#E63B19] bg-[#E63B19] text-[#F3F1EC]'
                          : 'border-white/15 bg-white/5 text-[#A1A1AA]'
                      }`}
                    >
                      {stage.label}
                    </div>
                  );
                })}
              </div>

              {/* Output Preview */}
              <motion.div
                key={agentStep}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 rounded-lg border border-white/15 bg-[#19191D] p-4 text-xs leading-relaxed"
              >
                {agentStep === 'idle' && (
                  <p className="text-[#A1A1AA]">
                    Click &ldquo;Start Pipeline&rdquo; to simulate n8n reading project notes, drafting outreach with Gemini, and pausing for Telegram review.
                  </p>
                )}
                {agentStep === 'ingesting' && (
                  <p className="text-[#E4E4E7]">
                    <strong>Step 1:</strong> n8n trigger ingested notes: &ldquo;{scenario.sourceNotes}&rdquo;
                  </p>
                )}
                {(agentStep === 'synthesized' ||
                  agentStep === 'awaiting_approval' ||
                  agentStep === 'dispatched') && (
                  <div className="space-y-2">
                    <div className="font-semibold text-[#F3F1EC]">
                      Drafted Subject: {scenario.draftSubject}
                    </div>
                    <p className="text-[#D4D4D8]">{scenario.draftBody}</p>
                    <div className="border-t border-white/10 pt-2 text-[#A1A1AA]">
                      <strong className="text-[#F3F1EC]">LinkedIn Post:</strong> {scenario.linkedinPost}
                    </div>
                  </div>
                )}
                {agentStep === 'rejected' && (
                  <p className="text-amber-300 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    Draft rejected at Telegram approval gate. Zero messages dispatched.
                  </p>
                )}
              </motion.div>
            </div>

            {/* Telegram Approval Gate Controls */}
            {agentStep === 'awaiting_approval' && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                <span className="text-xs font-medium text-[#F3F1EC]">
                  Telegram Bot Review Required Before Dispatch:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAgentStep((prev) => advanceAgentWorkflow(prev, 'approve'))}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve &amp; Send
                  </button>
                  <button
                    type="button"
                    onClick={() => setAgentStep((prev) => advanceAgentWorkflow(prev, 'reject'))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:border-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            )}

            {agentStep === 'dispatched' && (
              <div className="mt-4 text-xs font-semibold text-emerald-400">
                Approved via Telegram — Gmail outreach &amp; LinkedIn post dispatched safely.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
