import React from 'react';
import { motion } from 'motion/react';
import { Stethoscope, CheckCircle2 } from 'lucide-react';

const AssessmentSkeleton = ({ currentStep, currentStage = 'Preparing your health summary...' }) => {
  const activeText = currentStep || currentStage || 'Preparing your health summary...';

  const stages = [
    { label: 'Understanding your symptoms & timeline', done: true },
    { label: 'Reviewing trusted medical guidelines', done: true },
    { label: activeText, done: false },
  ];

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 space-y-4 max-w-2xl shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          <Stethoscope size={17} className="text-[var(--clinical-teal)] shrink-0" />
          <h4 className="font-semibold text-xs sm:text-sm text-[var(--text-primary)] truncate">
            Reviewing Your Health Check
          </h4>
        </div>
        <span className="text-[11px] text-[var(--text-muted)] font-medium shrink-0">
          BluCare Doctor
        </span>
      </div>

      {/* Progress Stages */}
      <div className="space-y-2 py-0.5">
        {stages.map((st, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2 text-xs"
          >
            {st.done ? (
              <CheckCircle2 size={14} className="text-[var(--severity-routine)] shrink-0" />
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-[var(--clinical-teal)] border-t-transparent animate-spin shrink-0" />
            )}
            <span
              className={
                st.done
                  ? 'text-[var(--text-muted)] line-through opacity-75'
                  : 'text-[var(--text-primary)] font-medium'
              }
            >
              {st.label}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Clean Shimmer Skeletons */}
      <div className="space-y-2.5 pt-1">
        <div className="h-3.5 w-3/4 rounded-full bg-[var(--bg-elevated)] animate-pulse" />
        <div className="h-14 w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] animate-pulse" />
      </div>
    </motion.div>
  );
};

export default AssessmentSkeleton;
