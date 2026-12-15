import type { ProjectItem } from '../data/portfolioData';

interface ProjectCardVisualProps {
  pattern: ProjectItem['visualPattern'];
}

export function ProjectCardVisual({ pattern }: ProjectCardVisualProps) {
  if (pattern === 'pcb') {
    return (
      <svg viewBox="0 0 360 180" className="w-full h-full" aria-hidden="true">
        <rect width="360" height="180" fill="#0D0E12" />
        <g stroke="#27272A" strokeWidth="1" fill="none">
          <path d="M 0 45 H 360 M 0 90 H 360 M 0 135 H 360" strokeDasharray="3 5" />
          <path d="M 60 0 V 180 M 180 0 V 180 M 300 0 V 180" strokeDasharray="3 5" />
        </g>
        {/* Copper PCB Traces */}
        <g stroke="#71717A" strokeWidth="1.5" fill="none">
          <path d="M 28 135 H 110 L 145 95 H 225 L 255 60 H 330" />
          <path d="M 28 60 H 90 L 125 115 H 255" />
          <path d="M 90 155 V 125 L 130 85 H 200" />
        </g>
        {/* YOLOv8 Bounding Detection Frame */}
        <g stroke="#F59E0B" strokeWidth="1.5" fill="rgba(245, 158, 11, 0.08)">
          <rect x="132" y="64" width="88" height="54" rx="2" />
        </g>
        <circle cx="176" cy="91" r="6" fill="#F59E0B" />
        <text
          x="136"
          y="56"
          fill="#F59E0B"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          SHORT_DEFECT 0.98
        </text>
      </svg>
    );
  }

  if (pattern === 'agent') {
    return (
      <svg viewBox="0 0 360 180" className="w-full h-full" aria-hidden="true">
        <rect width="360" height="180" fill="#0D0E12" />
        {/* Node connection lines */}
        <g stroke="#3F3F46" strokeWidth="1.5" fill="none">
          <path d="M 68 90 C 110 90, 115 52, 158 52" />
          <path d="M 68 90 C 110 90, 115 128, 158 128" />
          <path d="M 206 52 H 264" stroke="#F59E0B" />
          <path d="M 206 128 H 264" />
        </g>
        {/* Workflow Nodes */}
        <rect x="30" y="72" width="44" height="36" rx="4" fill="#18181B" stroke="#52525B" />
        <rect x="158" y="34" width="48" height="36" rx="4" fill="#18181B" stroke="#F59E0B" />
        <rect x="158" y="110" width="48" height="36" rx="4" fill="#18181B" stroke="#52525B" />
        <rect x="264" y="34" width="66" height="36" rx="4" fill="#18181B" stroke="#F59E0B" />
        <rect x="264" y="110" width="66" height="36" rx="4" fill="#18181B" stroke="#52525B" />
        <g fill="#E4E4E7" fontSize="9" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          <text x="52" y="93">n8n</text>
          <text x="182" y="55" fill="#F59E0B">Gemini</text>
          <text x="182" y="131">Drafts</text>
          <text x="297" y="55" fill="#F59E0B">Approve</text>
          <text x="297" y="131">Publish</text>
        </g>
      </svg>
    );
  }

  if (pattern === 'ledger') {
    return (
      <svg viewBox="0 0 360 180" className="w-full h-full" aria-hidden="true">
        <rect width="360" height="180" fill="#0D0E12" />
        <g stroke="#27272A" strokeWidth="1" fill="#141418">
          <rect x="36" y="28" width="132" height="124" rx="4" />
          <rect x="192" y="28" width="132" height="56" rx="4" stroke="#F59E0B" />
          <rect x="192" y="96" width="132" height="56" rx="4" />
        </g>
        <g fill="#52525B">
          <rect x="52" y="48" width="68" height="6" rx="2" fill="#A1A1AA" />
          <rect x="52" y="68" width="96" height="4" rx="2" />
          <rect x="52" y="84" width="82" height="4" rx="2" />
          <rect x="52" y="100" width="90" height="4" rx="2" />
          <rect x="52" y="120" width="52" height="12" rx="2" fill="#F59E0B" />
        </g>
        <text x="208" y="61" fill="#F4F4F5" fontSize="11" fontFamily="JetBrains Mono, monospace">
          REST / SQLite
        </text>
        <text x="208" y="129" fill="#A1A1AA" fontSize="11" fontFamily="JetBrains Mono, monospace">
          Room &amp; Split Sync
        </text>
      </svg>
    );
  }

  if (pattern === 'leaf') {
    return (
      <svg viewBox="0 0 360 180" className="w-full h-full" aria-hidden="true">
        <rect width="360" height="180" fill="#0D0E12" />
        <g stroke="#27272A" strokeWidth="1" fill="none">
          <circle cx="180" cy="90" r="64" />
          <circle cx="180" cy="90" r="40" strokeDasharray="4 4" />
        </g>
        <path
          d="M 180 40 C 220 55, 224 115, 180 142 C 136 115, 140 55, 180 40 Z"
          fill="#18181B"
          stroke="#A1A1AA"
          strokeWidth="1.5"
        />
        <path d="M 180 48 V 140 M 180 78 L 200 66 M 180 100 L 160 88" stroke="#F59E0B" strokeWidth="1.4" />
        <circle cx="195" cy="84" r="10" fill="rgba(245,158,11,0.16)" stroke="#F59E0B" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 180" className="w-full h-full" aria-hidden="true">
      <rect width="360" height="180" fill="#0D0E12" />
      <g stroke="#52525B" strokeWidth="2" strokeLinecap="round">
        {[40, 65, 90, 115, 140, 165, 190, 215, 240, 265, 290, 315].map((x, idx) => {
          const heights = [18, 34, 24, 54, 76, 46, 84, 52, 32, 60, 26, 16];
          const h = heights[idx] ?? 24;
          const isAccent = idx >= 4 && idx <= 7;
          return (
            <line
              key={x}
              x1={x}
              y1={90 - h / 2}
              x2={x}
              y2={90 + h / 2}
              stroke={isAccent ? '#F59E0B' : '#52525B'}
            />
          );
        })}
      </g>
    </svg>
  );
}
