import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Square } from 'lucide-react';

const TypingIndicator = ({ step = 'Thinking...', onStop = null }) => {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="inline-flex items-center gap-3 px-3.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] shadow-sm"
    >
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--clinical-teal)] animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--clinical-teal)] animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--clinical-teal)] animate-bounce" />
      </div>
      <div className="flex items-center gap-1.5 font-medium tracking-tight">
        <Sparkles size={13} className="text-[var(--clinical-teal)] opacity-80" />
        <span className="t-shimmer-text">{step}</span>
      </div>
      {onStop && (
        <button
          type="button"
          onClick={onStop}
          className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent hover:border-[var(--border-subtle)] transition-all cursor-pointer"
          title="Stop generation"
        >
          <Square size={10} className="fill-current" />
          <span>Stop</span>
        </button>
      )}
    </motion.div>
  );
};

export default TypingIndicator;
