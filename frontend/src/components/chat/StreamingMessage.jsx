import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Stethoscope } from 'lucide-react';

const StreamingMessage = ({ text = '', isStreaming = true }) => {
  return (
    <div className="flex items-start gap-2.5 sm:gap-3 w-full justify-start">
      <div className="w-7 h-7 rounded-full bg-[var(--clinical-teal)]/12 border border-[var(--clinical-teal)]/25 text-[var(--clinical-teal)] flex items-center justify-center shrink-0 mt-0.5">
        <Stethoscope size={14} />
      </div>

      <div className="space-y-1.5 min-w-0 max-w-[88%] sm:max-w-[85%] md:max-w-[78%]">
        <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-secondary)]">
            BluCare Doctor
          </span>
        </div>

        <div className="rounded-[16px] rounded-tl-none p-3.5 sm:p-4 text-sm leading-relaxed bg-[var(--bot-bubble-bg)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
          <div className="prose max-w-none text-sm leading-relaxed text-[var(--text-primary)] inline break-words">
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
          {isStreaming && (
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-4 ml-1 align-middle rounded-full bg-[var(--clinical-teal)] animate-pulse"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default StreamingMessage;
