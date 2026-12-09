import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { GitCompare, FileSearch, Copy, Check, Sparkles } from 'lucide-react';

/**
 * Parses markdown/inline-pipe comparison responses (including single-line
 * `| col1 | col2 | |---|---| | row1 | ... |` LLM output) into structured
 * title, headers, rows, and summary.
 */
export const parseComparisonFromText = (text) => {
  if (!text || typeof text !== 'string') return null;

  // Must contain pipe-delimited table separator like |---|---| or | --- |
  const hasSeparator = /\|\s*:?-{3,}:?\s*\|/.test(text);
  if (!hasSeparator) return null;

  // Normalize single-line `| |` row boundaries into actual newlines
  // e.g. `| col | |---|` or `| val | | **NextRow** |`
  const normalized = text
    .replace(/\|\s+\|/g, '|\n|')
    .replace(/(?:\r\n|\r)/g, '\n');

  const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);

  const tableLines = [];
  const beforeLines = [];
  const afterLines = [];
  let inTable = false;
  let tableDone = false;

  for (const line of lines) {
    const isTableRow = line.startsWith('|') && line.endsWith('|') && line.split('|').length >= 3;
    if (isTableRow && !tableDone) {
      inTable = true;
      tableLines.push(line);
    } else if (inTable) {
      tableDone = true;
      afterLines.push(line);
    } else if (!tableDone) {
      beforeLines.push(line);
    } else {
      afterLines.push(line);
    }
  }

  if (tableLines.length < 3) return null;

  const parseRow = (rowStr) =>
    rowStr
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.replace(/\*\*/g, '').trim());

  const headers = parseRow(tableLines[0]);
  // tableLines[1] is the |---|---| separator
  const rows = tableLines
    .slice(2)
    .filter((l) => !/^\|\s*:?-{3,}:?/.test(l))
    .map(parseRow)
    .filter((cells) => cells.some(Boolean));

  if (headers.length < 2 || rows.length === 0) return null;

  const title = beforeLines
    .map((l) => l.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim())
    .filter(Boolean)
    .join(' ');

  const summaryText = afterLines
    .join('\n')
    .replace(/^(?:\*\*)?Summary(?:\*\*)?:?\s*/i, '')
    .trim();

  return {
    title: title || 'Condition Comparison',
    headers,
    rows,
    summary: summaryText,
  };
};

const ConditionComparisonCard = ({
  text,
  sources = [],
  messageId,
  copiedMsgId,
  onCopyText,
  onOpenCitation,
}) => {
  const [selectedFeatureIdx, setSelectedFeatureIdx] = useState(null);

  const parsed = useMemo(() => parseComparisonFromText(text), [text]);
  if (!parsed) return null;

  const { title, headers, rows, summary } = parsed;
  // Clean "(S1)" / "(S2)" tags from headers for cleaner display while keeping condition names prominent
  const cleanHeaders = headers.map((h) => h.replace(/\s*\(S\d+\)\s*/gi, '').trim());

  return (
    <motion.div
      initial={{ filter: 'blur(6px)', opacity: 0, y: 12 }}
      animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm text-[var(--text-primary)] max-w-3xl"
    >
      <div className="h-1 w-full bg-gradient-to-r from-[var(--clinical-teal)] to-[var(--accent-hover)]" />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--clinical-teal)]">
              <GitCompare size={13} />
              Side-by-Side Comparison
            </span>
            <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {title}
            </h3>
          </div>
        </div>

        {/* Clean Responsive Comparison Table */}
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-subtle)]">
                {cleanHeaders.map((header, idx) => (
                  <th
                    key={idx}
                    className={`px-3.5 py-2.5 font-semibold text-xs uppercase tracking-wider ${
                      idx === 0
                        ? 'text-[var(--text-muted)] w-[22%] min-w-[120px]'
                        : idx === 1
                        ? 'text-[var(--clinical-teal)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((cells, rIdx) => {
                const isSelected = selectedFeatureIdx === rIdx;
                return (
                  <tr
                    key={rIdx}
                    onClick={() => setSelectedFeatureIdx(isSelected ? null : rIdx)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--clinical-teal)]/[0.06]'
                        : 'hover:bg-[var(--bg-subtle)]/60'
                    }`}
                  >
                    {cleanHeaders.map((_, cIdx) => {
                      const val = cells[cIdx] || '—';
                      return (
                        <td
                          key={cIdx}
                          className={`px-3.5 py-3 align-top leading-relaxed ${
                            cIdx === 0
                              ? 'font-semibold text-[var(--text-primary)] bg-[var(--bg-subtle)]/35'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Clinical Summary */}
        {summary && (
          <div className="rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] p-3.5 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--clinical-teal)]">
              <Sparkles size={12} />
              Key Takeaway
            </span>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {summary}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            {sources && sources.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenCitation && onOpenCitation(sources[0])}
                className="inline-flex items-center gap-1 text-[var(--clinical-teal)] font-medium hover:underline cursor-pointer"
              >
                <FileSearch size={12} />
                <span>{sources.length} Verified Sources</span>
              </button>
            )}
          </div>

          {onCopyText && (
            <button
              type="button"
              onClick={() => onCopyText(text, messageId)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Copy comparison"
            >
              {copiedMsgId === messageId ? (
                <Check size={13} className="text-[#38A169]" />
              ) : (
                <Copy size={13} />
              )}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ConditionComparisonCard;
