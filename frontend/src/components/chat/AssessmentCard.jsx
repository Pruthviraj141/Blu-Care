import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Stethoscope, AlertTriangle, CheckCircle2, ChevronDown } from 'lucide-react';
import RiskBadge from '../ui/RiskBadge';
import AssessmentSummary from './AssessmentSummary';
import ConditionCard from './ConditionCard';
import SourceAccordion from './SourceAccordion';
import CareActionBar from './CareActionBar';

const AssessmentCard = ({
  assessment,
  symptomFacts = {},
  riskLevel = 'not_assessed',
  timestamp,
  actions = [],
  onExecuteAction,
  isLoading = false,
  activeActionId = null,
  ayurvedicGuidance = null,
}) => {
  const [showAlternatives, setShowAlternatives] = useState(false);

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
  const safeRiskLevel = typeof riskLevel === 'string' ? riskLevel : (riskLevel?.level || riskLevel?.risk_level || '');
  const isAssessed = Boolean(safeRiskLevel && safeRiskLevel.toLowerCase() !== 'not_assessed');

  return (
    <motion.div
      initial={{ filter: 'blur(6px)', opacity: 0, y: 12 }}
      animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="p-4 sm:p-5 space-y-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm text-[var(--text-primary)] max-w-2xl"
    >
      {/* 1. Predicted Disease Hero Header (Clean & Sorted First) */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--clinical-teal)]">
              <Stethoscope size={13} />
              Possible Condition
            </span>
            {topCondition?.recommended_care_setting && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {topCondition.recommended_care_setting}
              </span>
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {topCondition?.name || 'Health Assessment'}
          </h3>
          {topCondition?.explanation && (
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {topCondition.explanation}
            </p>
          )}
        </div>

        {isAssessed && (
          <div className="shrink-0">
            <RiskBadge level={riskLevel} />
          </div>
        )}
      </div>

      {/* 2. Sorted Actionable Next Steps */}
      {recommended_actions.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-[var(--clinical-teal)]" />
            What to do next
          </span>
          <ol className="space-y-1.5 pl-0.5">
            {recommended_actions.slice(0, 3).map((act, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-[var(--text-secondary)] flex items-start gap-2.5 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-[var(--clinical-teal)]/12 text-[var(--clinical-teal)] font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{act.action}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* 3. Urgent Warning Signs (Theme-aware) */}
      {warning_signs.length > 0 && (
        <div className="rounded-xl bg-[var(--severity-warning)]/10 border border-[var(--severity-warning)]/25 p-3.5 space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--severity-warning)] flex items-center gap-1.5">
            <AlertTriangle size={13} />
            When to visit urgent care
          </span>
          <p className="text-xs text-[var(--text-primary)] leading-relaxed">
            {warning_signs.slice(0, 3).join(' • ')}
          </p>
        </div>
      )}

      {/* 4. Other Differential Possibilities (Collapsed by Default) */}
      {secondaryConditions.length > 0 && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowAlternatives((prev) => !prev)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] transition-colors cursor-pointer"
          >
            <span>Other Possible Conditions ({secondaryConditions.length})</span>
            <ChevronDown
              size={14}
              className="t-accordion-chevron"
              data-open={showAlternatives ? 'true' : 'false'}
            />
          </button>

          <AnimatePresence initial={false}>
            {showAlternatives && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden space-y-2"
              >
                {secondaryConditions.map((cond, idx) => (
                  <ConditionCard key={cond.condition_id || idx} condition={cond} index={idx + 1} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 5. Compact Symptom Notes (Sorted Below Actionable Guidance) */}
      <AssessmentSummary symptomFacts={symptomFacts} caseSummary={case_summary} />

      {/* 6. Ayurvedic Guidance (if user clicked Explore Ayurvedic Guidance) */}
      {ayurvedicGuidance && (
        <div className="rounded-xl bg-[var(--bot-bubble-bg)] border border-[var(--border-subtle)] p-3.5 space-y-1.5 text-xs">
          <span className="font-semibold text-[var(--clinical-teal)]">
            🌿 Supportive Ayurvedic Care — {ayurvedicGuidance.condition_name}
          </span>
          {ayurvedicGuidance.dietary_and_lifestyle_care?.length > 0 && (
            <p className="text-[var(--text-primary)]">
              <strong>Diet:</strong> {ayurvedicGuidance.dietary_and_lifestyle_care.slice(0, 2).join(' • ')}
            </p>
          )}
          {ayurvedicGuidance.traditional_herbal_wellness?.length > 0 && (
            <p className="text-[var(--text-primary)]">
              <strong>Herbal:</strong> {ayurvedicGuidance.traditional_herbal_wellness.slice(0, 2).join(' • ')}
            </p>
          )}
        </div>
      )}

      {/* 7. Action Buttons (Find Nearby Disease Hospitals & Ayurvedic) */}
      <CareActionBar
        actions={actions}
        onExecuteAction={onExecuteAction}
        isLoading={isLoading}
        activeActionId={activeActionId}
      />

      {/* 8. Compact Sources & Follow-up Hint */}
      <div className="space-y-2 pt-1 border-t border-[var(--border-subtle)]">
        <SourceAccordion sources={sources} />
        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
          Have a follow-up question about <strong>{topCondition?.name || 'this assessment'}</strong>? Ask below — this chat remembers your symptoms and assessment.
        </p>
      </div>
    </motion.div>
  );
};

export default AssessmentCard;
