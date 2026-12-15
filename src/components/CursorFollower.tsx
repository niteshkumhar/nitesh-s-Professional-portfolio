import { motion, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

interface CursorFollowerProps {
  hint: string | null;
  reducedMotion: boolean;
}

export function CursorFollower({ hint, reducedMotion }: CursorFollowerProps) {
  const [visible, setVisible] = useState(false);

  const x = useSpring(-100, { stiffness: 360, damping: 28, mass: 0.4 });
  const y = useSpring(-100, { stiffness: 360, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const handleMove = (e: PointerEvent) => {
      setVisible(true);
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [reducedMotion, x, y]);

  if (reducedMotion || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="fixed top-0 left-0 z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center"
    >
      <div
        className={`flex items-center justify-center rounded-full border transition-all duration-150 ${
          hint
            ? 'px-3 py-1 bg-[var(--accent)] border-[var(--accent)] text-[#F3F1EC] text-[10px] font-mono font-semibold whitespace-nowrap'
            : 'w-5 h-5 border-[var(--text-ink)]/50 bg-transparent'
        }`}
      >
        {hint ?? ''}
      </div>
    </motion.div>
  );
}
