import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Stethoscope, BookOpen } from 'lucide-react';

const ConditionCard = ({ condition, index = 0 }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!condition) return null;

  const {
    condition_id,
    name,
    explanation,
    supporting_evidence_ids = [],
    recommended_care_setting,
  } = condition;

  const contentId = `condition-content-${condition_id || index}`;
  const buttonId = `condition-button-${condition_id || index}`;

  return (
    <div className="rounded-[10px] border bg-[var(--bg-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] t-card-lift">
      <button
        id={buttonId}
        type="button"
        aria-expanded={isExpanded}
        aria-controls={contentId}
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full text-left p-3 flex items-center justify-between gap-3 cursor-pointer rounded-[10px]"
      >
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] tracking-tight">
              {name}
            </h4>
            {recommended_care_setting && (
              <span className="text-[10px] font-medium text-[var(--text-muted)] bg-[var(--bg-app)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                {recommended_care_setting}
              </span>
            )}
          </div>
          {!isExpanded && (
            <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
              {explanation}
            </p>
          )}
        </div>

        <ChevronDown
          size={15}
          className="shrink-0 text-[var(--text-muted)] t-accordion-chevron"
          data-open={isExpanded ? 'true' : 'false'}
        />
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id={contentId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-2 space-y-2 border-t border-[var(--border-subtle)] text-xs">
              <div className="flex items-start gap-1.5 text-[var(--text-secondary)] leading-relaxed">
                <Stethoscope size={13} className="text-[var(--clinical-teal)] mt-0.5 shrink-0" />
                <p>{explanation}</p>
              </div>
              {supporting_evidence_ids.length > 0 && (
                <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                  <BookOpen size={11} />
                  <span>{supporting_evidence_ids.join(', ')}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConditionCard;
