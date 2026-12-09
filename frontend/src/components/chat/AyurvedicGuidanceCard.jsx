import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Leaf,
  Utensils,
  Sprout,
  ShieldAlert,
  BookOpen,
  FileSearch,
  Copy,
  Check,
  Sparkles,
  Info,
} from 'lucide-react';

const cleanItems = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => (typeof item === 'string' ? item.replace(/^[•\-\s]+|[•\s]+$/g, '').trim() : ''))
    .filter(Boolean);
};

/**
 * Fallback parser for historical Ayurvedic markdown messages so old chat
 * history renders in the same structured card UI.
 */
export const parseAyurvedicFromText = (text) => {
  if (!text || typeof text !== 'string') return null;

  const headerMatch = text.match(/Ayurvedic Care for\s+([^*\n(]+)(?:\*\*)?\s*(?:\(\*([^*]+)\*\)|\(([^)]+)\))?/i);
  if (!headerMatch) return null;

  const condition_name = headerMatch[1].replace(/\*+/g, '').trim();
  const traditional_classification = (headerMatch[2] || headerMatch[3] || 'Traditional Supportive Care').trim();

  const extractSection = (labelRegex) => {
    const match = text.match(
      new RegExp(`\\*\\*${labelRegex}\\*\\*\\s*([\\s\\S]*?)(?=\\n\\n\\*\\*|\\n\\*[^*]+\\*|$)`, 'i')
    );
    if (!match) return [];
    return match[1]
      .split(/\s*•\s*|\n+/)
      .map((s) => s.replace(/^[•\-\s]+|[•\s]+$/g, '').trim())
      .filter(Boolean);
  };

  const dietary_and_lifestyle_care = extractSection('Diet\\s*&\\s*Lifestyle:');
  const traditional_herbal_wellness = extractSection('Herbal\\s*Support:');
  const safety_and_contraindications = extractSection('(?:⚠️\\s*)?Contraindications\\s*&\\s*Precautions:');

  const sourcesMatch = text.match(/\*\*Sources:\*\*\s*([^\n]+)/i);
  const citations = sourcesMatch
    ? sourcesMatch[1].split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const disclaimerMatch = text.match(/\*([^*]*(?:complementary wellness|AYUSH practitioner|conventional medical care)[^*]*)\*/i);
  const clinical_disclaimer = disclaimerMatch
    ? disclaimerMatch[1].trim()
    : 'Ayurvedic guidance is provided for complementary wellness information only and does NOT replace conventional medical care, diagnostics, or physician consultation. Consult an AYUSH practitioner before taking herbal preparations.';

  return {
    condition_name,
    traditional_classification,
    dietary_and_lifestyle_care,
    traditional_herbal_wellness,
    safety_and_contraindications,
    citations,
    clinical_disclaimer,
  };
};

const AyurvedicGuidanceCard = ({
  guidance,
  fallbackText = '',
  sources = [],
  messageId,
  copiedMsgId,
  onCopyText,
  onOpenCitation,
  onAskFollowUp,
}) => {
  const [activeTab, setActiveTab] = useState('all');

  const resolved = useMemo(() => {
    if (guidance) return guidance;
    return parseAyurvedicFromText(fallbackText);
  }, [guidance, fallbackText]);

  if (!resolved) return null;

  const conditionName = resolved.condition_name || 'Supportive Care';
  const classification = resolved.traditional_classification || 'Traditional Supportive Care';
  const dietItems = cleanItems(resolved.dietary_and_lifestyle_care);
  const herbItems = cleanItems(resolved.traditional_herbal_wellness);
  const safetyItems = cleanItems(resolved.safety_and_contraindications);
  const citations = cleanItems(resolved.citations);
  const disclaimer =
    resolved.clinical_disclaimer ||
    'Ayurvedic guidance is provided for complementary wellness information only and does NOT replace conventional medical care. Consult an AYUSH practitioner before taking herbal preparations.';

  const tabs = [
    { id: 'all', label: 'Overview' },
    ...(dietItems.length > 0 ? [{ id: 'diet', label: `Diet (${dietItems.length})` }] : []),
    ...(herbItems.length > 0 ? [{ id: 'herbs', label: `Herbal (${herbItems.length})` }] : []),
    ...(safetyItems.length > 0 ? [{ id: 'safety', label: `Safety (${safetyItems.length})` }] : []),
  ];

  const showDiet = (activeTab === 'all' || activeTab === 'diet') && dietItems.length > 0;
  const showHerbs = (activeTab === 'all' || activeTab === 'herbs') && herbItems.length > 0;
  const showSafety = (activeTab === 'all' || activeTab === 'safety') && safetyItems.length > 0;

  return (
    <motion.div
      initial={{ filter: 'blur(6px)', opacity: 0, y: 12 }}
      animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm text-[var(--text-primary)] max-w-2xl"
    >
      {/* Subtle botanical top accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#0D9488] via-[var(--clinical-teal)] to-[#10B981]" />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0D9488] dark:text-[#34D399]">
                <Leaf size={13} className="shrink-0" />
                AYUSH Supportive Care
              </span>
              {classification && (
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#0D9488]/10 text-[#0D9488] dark:bg-[#34D399]/12 dark:text-[#34D399] border border-[#0D9488]/20 dark:border-[#34D399]/25">
                  {classification}
                </span>
              )}
            </div>

            <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] leading-snug">
              Ayurvedic Care for {conditionName}
            </h3>
          </div>
        </div>

        {/* Interactive Section Filter Tabs */}
        {tabs.length > 2 && (
          <div
            role="tablist"
            aria-label="Ayurvedic guidance sections"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`ayu-tab-${messageId || 'card'}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Structured Content Sections */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3.5"
          >
            {/* 1. Diet & Lifestyle (Ahara & Vihara) */}
            {showDiet && (
              <div className="rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <span className="w-6 h-6 rounded-lg bg-[var(--clinical-teal)]/12 text-[var(--clinical-teal)] flex items-center justify-center shrink-0">
                      <Utensils size={13} />
                    </span>
                    Diet &amp; Lifestyle (Ahara &amp; Vihara)
                  </span>
                </div>
                <ul className="space-y-2">
                  {dietItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-surface)] rounded-lg px-3 py-2 border border-[var(--border-subtle)]/70"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--clinical-teal)] shrink-0 mt-2" />
                      <span className="text-[var(--text-primary)]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 2. Herbal Support (Dravyaguna) */}
            {showHerbs && (
              <div className="rounded-xl bg-[#0D9488]/[0.04] dark:bg-[#34D399]/[0.05] border border-[#0D9488]/20 dark:border-[#34D399]/20 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <span className="w-6 h-6 rounded-lg bg-[#0D9488]/15 dark:bg-[#34D399]/15 text-[#0D9488] dark:text-[#34D399] flex items-center justify-center shrink-0">
                      <Sprout size={13} />
                    </span>
                    Traditional Herbal Support
                  </span>
                </div>
                <ul className="space-y-2">
                  {herbItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed bg-[var(--bg-surface)] rounded-lg px-3 py-2 border border-[#0D9488]/15 dark:border-[#34D399]/15"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#0D9488]/12 dark:bg-[#34D399]/15 text-[#0D9488] dark:text-[#34D399] font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-[var(--text-primary)]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3. Safety & Contraindications */}
            {showSafety && (
              <div className="rounded-xl bg-[var(--severity-warning)]/[0.08] border border-[var(--severity-warning)]/25 p-3.5 space-y-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--severity-warning)]">
                  <ShieldAlert size={14} className="shrink-0" />
                  Safety &amp; Contraindications
                </span>
                <ul className="space-y-1.5">
                  {safetyItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[var(--text-primary)] leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--severity-warning)] shrink-0 mt-1.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Quick Interactive Follow-up */}
        {typeof onAskFollowUp === 'function' && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() =>
                onAskFollowUp(
                  `Are these Ayurvedic remedies for ${conditionName} safe if I am taking fever medication?`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--clinical-teal)]/10 border border-[var(--border-subtle)] hover:border-[var(--clinical-teal)]/35 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--clinical-teal)] transition-colors cursor-pointer"
            >
              <Sparkles size={11} />
              <span>Check herb–medication safety</span>
            </button>
          </div>
        )}

        {/* Sources & Footer Actions */}
        <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {citations.length > 0 && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
                  <BookOpen size={11} />
                  Refs:
                </span>
              )}
              {citations.map((cid) => (
                <span
                  key={cid}
                  className="font-mono text-[10px] font-medium px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--clinical-teal)]"
                >
                  {cid}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {sources && sources.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenCitation && onOpenCitation(sources[0])}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--clinical-teal)] font-medium hover:underline cursor-pointer"
                >
                  <FileSearch size={12} />
                  <span>{sources.length} Verified Sources</span>
                </button>
              )}

              {onCopyText && (
                <button
                  type="button"
                  onClick={() => onCopyText(fallbackText || `${conditionName} Ayurvedic Care`, messageId)}
                  className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  title="Copy guidance"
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

          <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)] leading-relaxed">
            <Info size={12} className="shrink-0 mt-0.5 text-[var(--text-muted)]" />
            <p>{disclaimer}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AyurvedicGuidanceCard;
