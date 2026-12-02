import React from 'react';
import { motion } from 'motion/react';
import { Stethoscope, Square } from 'lucide-react';

const TypingIndicator = ({ step = 'Thinking...', onStop = null }) => {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] shadow-xs"
    >
      <div className="flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -3.5, 0], opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              delay: i * 0.14,
              ease: 'easeInOut',
            }}
            className="w-1.5 h-1.5 rounded-full bg-[var(--clinical-teal)]"
          />
        ))}
      </div>

      <div className="flex items-center gap-1.5 font-medium tracking-tight">
        <Stethoscope size={13} className="text-[var(--clinical-teal)] shrink-0" />
        <span className="t-shimmer-text">{step}</span>
      </div>

      {onStop && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={onStop}
          className="ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
          title="Stop response"
        >
          <Square size={9} className="fill-current" />
          <span>Stop</span>
        </motion.button>
      )}
    </motion.div>
  );
};

export default TypingIndicator;
