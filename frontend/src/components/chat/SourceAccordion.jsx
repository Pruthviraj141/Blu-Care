import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, ChevronDown, ExternalLink } from 'lucide-react';

const SourceAccordion = ({ sources = [], onOpenCitation }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!sources || sources.length === 0) {
    return null;
  }

  const sectionId = 'sources-content';
  const buttonId = 'sources-button';

  return (
    <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] overflow-hidden">
      <button
        id={buttonId}
        type="button"
        aria-expanded={isExpanded}
        aria-controls={sectionId}
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full min-h-[44px] text-left px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-[var(--bg-elevated)]/60 transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen size={14} className="text-[var(--clinical-teal)] shrink-0" />
          <span className="text-xs font-semibold text-[var(--text-primary)] tracking-tight truncate">
            Medical References & Guidelines
          </span>
          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] shrink-0">
            {sources.length}
          </span>
        </div>

        <ChevronDown
          size={16}
          className={`text-[var(--text-muted)] shrink-0 transition-transform duration-200 ${
            isExpanded ? 'rotate-180 text-[var(--text-primary)]' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id={sectionId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="p-3.5 pt-2 space-y-2 text-xs border-t border-[var(--border-subtle)]">
              {sources.map((src, idx) => {
                const title = src?.title || 'Clinical Practice Guideline';
                const id = src?.id || src?.ref_id || `REF-${idx + 1}`;
                const tag = src?.tag || src?.publisher || 'Verified';
                const url = src?.url || null;

                return (
                  <div
                    key={id || idx}
                    className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenCitation && onOpenCitation(src)}
                          className="font-mono text-[10px] font-semibold text-[var(--clinical-teal)] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--clinical-teal)]/50 transition-colors cursor-pointer"
                          title="Inspect guideline excerpt"
                        >
                          {id}
                        </button>
                        <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-medium">
                          {tag}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenCitation && onOpenCitation(src)}
                        className="text-left font-medium text-[var(--text-primary)] hover:text-[var(--clinical-teal)] text-xs leading-snug transition-colors cursor-pointer"
                      >
                        {title}
                      </button>
                    </div>

                    {url && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--clinical-teal)] hover:underline shrink-0 pt-0.5"
                      >
                        <span>View</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SourceAccordion;
