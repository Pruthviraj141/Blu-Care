import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Stethoscope,
  AlertTriangle,
  CheckCircle2,
  Check,
  ChevronDown,
  MessageSquarePlus,
  Building2,
  Leaf,
  BookOpen,
  ClipboardList,
} from 'lucide-react';
import RiskBadge from '../ui/RiskBadge';
import AssessmentSummary from './AssessmentSummary';
import SourceAccordion from './SourceAccordion';
import CareActionBar from './CareActionBar';

const getTopAccentClass = (riskLevel) => {
  const norm = (riskLevel || '').toLowerCase();
  if (norm === 'high' || norm === 'emergency') {
    return 'from-[var(--severity-emergency)] via-rose-500 to-amber-500';
  }
  if (norm === 'medium' || norm === 'urgent') {
    return 'from-[var(--severity-warning)] via-amber-400 to-[var(--clinical-teal)]';
  }
  return 'from-[var(--clinical-teal)] via-[#0D9488] to-[var(--severity-routine)]';
};

const AssessmentCard = ({
  assessment,
  symptomFacts = {},
  riskLevel = 'not_assessed',
  timestamp,
  actions = [],
  onExecuteAction,
  onAskFollowUp,
  onOpenCitation,
  isLoading = false,
  activeActionId = null,
  ayurvedicGuidance = null,
}) => {
  const [completedSteps, setCompletedSteps] = useState({});
  const [expandedCondIdx, setExpandedCondIdx] = useState(null);
  const [showReportedSymptoms, setShowReportedSymptoms] = useState(false);

  if (!assessment) return null;

  const {
    case_summary = '',
    possible_conditions = [],
    recommended_actions = [],
    warning_signs = [],
    sources = [],
  } = assessment;

  const topCondition = possible_conditions[0] || null;
  const secondaryConditions = possible_conditions.slice(1);
  const safeRiskLevel =
    typeof riskLevel === 'string'
      ? riskLevel
      : riskLevel?.level || riskLevel?.risk_level || '';
  const isAssessed = Boolean(
    safeRiskLevel && safeRiskLevel.toLowerCase() !== 'not_assessed'
  );

  const visibleActions = recommended_actions.slice(0, 3);
  const completedCount = visibleActions.filter((_, idx) => completedSteps[idx]).length;

  const toggleStep = (idx) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const resolveCitationSource = (token, idx = 0) => {
    const clean = String(token || '').replace(/^\[|\]$/g, '').trim().toLowerCase();
    const matched = sources.find(
      (s) =>
        String(s?.id || '').toLowerCase() === clean ||
        String(s?.ref_id || '').toLowerCase() === clean
    );
    if (matched) return matched;
    if (sources[idx]) return sources[idx];
    if (sources[0]) {
      return {
        ...sources[0],
        id: clean ? clean.toUpperCase() : sources[0].id,
      };
    }
    return {
      id: clean ? clean.toUpperCase() : 'MED-REF',
      title: `${topCondition?.name || 'Clinical'} Practice Guideline`,
      tag: 'Clinical Reference',
      snippet: topCondition?.explanation || case_summary,
    };
  };

  const primaryCitations =
    topCondition?.supporting_evidence_ids?.length > 0
      ? topCondition.supporting_evidence_ids
      : sources.slice(0, 2).map((s) => s.id || s.ref_id).filter(Boolean);

  const presentSymptomCount = Object.values(symptomFacts?.symptoms || {}).filter(
    (s) => s?.status === 'present' || (!s?.status && s?.name)
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm text-[var(--text-primary)] max-w-2xl"
    >
      {/* Risk-aware clinical top accent bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${getTopAccentClass(safeRiskLevel)}`} />

      <div className="p-4 sm:p-5 space-y-4">
        {/* 1. Predicted Disease Hero Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--clinical-teal)]">
                <Stethoscope size={13} />
                Possible Condition
              </span>
              {topCondition?.recommended_care_setting && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] leading-snug">
                  <Building2 size={11} className="text-[var(--clinical-teal)] shrink-0" />
                  {topCondition.recommended_care_setting}
                </span>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)] leading-snug">
              {topCondition?.name || 'Health Assessment'}
            </h3>
            {topCondition?.explanation && (
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {topCondition.explanation}
              </p>
            )}

            {/* Interactive Clickable RAG Citation Badges */}
            {primaryCitations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {primaryCitations.map((tok, cIdx) => {
                  const cleanTok = String(tok).replace(/^\[|\]$/g, '');
                  const srcObj = resolveCitationSource(cleanTok, cIdx);
                  return (
                    <button
                      key={`${cleanTok}-${cIdx}`}
                      type="button"
                      onClick={() => onOpenCitation && onOpenCitation(srcObj)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--clinical-teal)]/10 hover:bg-[var(--clinical-teal)]/20 border border-[var(--clinical-teal)]/25 text-[var(--clinical-teal)] font-mono tabular-nums text-[10.5px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
                      title="Open clinical guideline reference"
                    >
                      <BookOpen size={10} />
                      <span>{cleanTok}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isAssessed && (
            <div className="shrink-0">
              <RiskBadge level={safeRiskLevel} />
            </div>
          )}
        </div>

        {/* 2. Interactive Care Checklist ("What to do next") */}
        {visibleActions.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[var(--clinical-teal)]" />
                What to do next
              </span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                {completedCount}/{visibleActions.length} done
              </span>
            </div>
            <div className="space-y-1.5">
              {visibleActions.map((act, idx) => {
                const isDone = Boolean(completedSteps[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleStep(idx)}
                    aria-pressed={isDone}
                    className={`w-full text-left flex items-start gap-2.5 px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                      isDone
                        ? 'bg-[var(--clinical-teal)]/[0.06] border-[var(--clinical-teal)]/30'
                        : 'bg-[var(--bg-subtle)]/65 hover:bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isDone
                          ? 'bg-[var(--clinical-teal)] text-white'
                          : 'bg-[var(--clinical-teal)]/12 text-[var(--clinical-teal)]'
                      }`}
                    >
                      {isDone ? <Check size={12} strokeWidth={2.5} /> : idx + 1}
                    </span>
                    <span
                      className={`text-xs sm:text-sm leading-relaxed transition-colors ${
                        isDone
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {act.action}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Scannable Urgent Care Warning Signs */}
        {warning_signs.length > 0 && (
          <div className="rounded-xl bg-[var(--severity-warning)]/[0.08] border border-[var(--severity-warning)]/25 p-3.5 space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--severity-warning)] flex items-center gap-1.5">
              <AlertTriangle size={13} className="shrink-0" />
              When to visit urgent care
            </span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {warning_signs.slice(0, 4).map((sign, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-[var(--text-primary)] leading-snug"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--severity-warning)] shrink-0 mt-1.5" />
                  <span>{sign}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 4. Interactive Other Possible Conditions */}
        {secondaryConditions.length > 0 && (
          <div className="space-y-2 pt-0.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Also Possible
            </span>
            <div className="space-y-1.5">
              {secondaryConditions.slice(0, 2).map((cond, idx) => {
                const isExpanded = expandedCondIdx === idx;
                return (
                  <div
                    key={cond.condition_id || idx}
                    className="rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] overflow-hidden transition-colors hover:border-[var(--border-strong)]"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedCondIdx(isExpanded ? null : idx)}
                      aria-expanded={isExpanded}
                      className="w-full text-left flex items-start gap-2.5 px-3 py-2.5 cursor-pointer"
                    >
                      <span className="w-5 h-5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-mono font-semibold text-[var(--text-secondary)] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 2}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] leading-snug">
                          {cond.name}
                        </p>
                        {cond.explanation && (
                          <p
                            className={`text-[11px] sm:text-xs text-[var(--text-secondary)] leading-relaxed mt-0.5 ${
                              isExpanded ? '' : 'line-clamp-2'
                            }`}
                          >
                            {cond.explanation}
                          </p>
                        )}
                      </div>
                      <ChevronDown
                        size={15}
                        className={`text-[var(--text-muted)] shrink-0 mt-1 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-[var(--clinical-teal)]' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && typeof onAskFollowUp === 'function' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-3 pb-2.5 pt-1 border-t border-[var(--border-subtle)]/70 flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                onAskFollowUp(
                                  `How does ${cond.name} differ from ${topCondition?.name || 'the primary condition'}?`
                                )
                              }
                              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--clinical-teal)] hover:underline cursor-pointer"
                            >
                              <MessageSquarePlus size={12} />
                              <span>Ask about {cond.name}</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Reported Symptoms Summary (Quiet Collapsible Footer for Cleaner Mobile View) */}
        {(presentSymptomCount > 0 || (symptomFacts?.denied_symptoms?.length || 0) > 0 || case_summary) && (
          <div className="rounded-xl bg-[var(--bg-subtle)]/60 border border-[var(--border-subtle)] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowReportedSymptoms((prev) => !prev)}
              aria-expanded={showReportedSymptoms}
              className="w-full min-h-[40px] px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/40 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <ClipboardList size={13} className="text-[var(--clinical-teal)] shrink-0" />
                <span>Reported Symptoms</span>
                {presentSymptomCount > 0 && (
                  <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                    {presentSymptomCount}
                  </span>
                )}
              </span>
              <ChevronDown
                size={15}
                className={`text-[var(--text-muted)] transition-transform duration-200 ${
                  showReportedSymptoms ? 'rotate-180 text-[var(--clinical-teal)]' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {showReportedSymptoms && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden border-t border-[var(--border-subtle)]"
                >
                  <div className="p-3">
                    <AssessmentSummary symptomFacts={symptomFacts} caseSummary={case_summary} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* 6. Inline Ayurvedic Guidance Preview (if attached to assessment) */}
        {ayurvedicGuidance && (
          <div className="rounded-xl bg-[#0D9488]/[0.05] dark:bg-[#34D399]/[0.06] border border-[#0D9488]/20 dark:border-[#34D399]/20 p-3.5 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#0D9488] dark:text-[#34D399]">
              <Leaf size={13} />
              <span>Supportive Ayurvedic Care — {ayurvedicGuidance.condition_name}</span>
            </div>
            {ayurvedicGuidance.dietary_and_lifestyle_care?.length > 0 && (
              <div className="space-y-1">
                <span className="font-semibold text-[var(--text-primary)]">Diet &amp; Lifestyle:</span>
                <ul className="space-y-1 pl-1">
                  {ayurvedicGuidance.dietary_and_lifestyle_care.slice(0, 2).map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-[var(--text-secondary)]">
                      <span className="w-1 h-1 rounded-full bg-[#0D9488] dark:bg-[#34D399] shrink-0 mt-1.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ayurvedicGuidance.traditional_herbal_wellness?.length > 0 && (
              <div className="space-y-1">
                <span className="font-semibold text-[var(--text-primary)]">Herbal Support:</span>
                <ul className="space-y-1 pl-1">
                  {ayurvedicGuidance.traditional_herbal_wellness.slice(0, 2).map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-[var(--text-secondary)]">
                      <span className="w-1 h-1 rounded-full bg-[#0D9488] dark:bg-[#34D399] shrink-0 mt-1.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* 7. Action Buttons (Explore Ayurvedic Guidance & Find Nearby Clinics) */}
        <CareActionBar
          actions={actions}
          onExecuteAction={onExecuteAction}
          isLoading={isLoading}
          activeActionId={activeActionId}
        />

        {/* 8. Compact Sources & Follow-up Hint */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
          <SourceAccordion sources={sources} onOpenCitation={onOpenCitation} />
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            Have a follow-up question about{' '}
            <strong className="text-[var(--text-secondary)]">
              {topCondition?.name || 'this assessment'}
            </strong>
            ? Ask below — this chat remembers your symptoms and assessment.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default AssessmentCard;
