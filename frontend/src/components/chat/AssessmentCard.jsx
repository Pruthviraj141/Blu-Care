import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Stethoscope, AlertTriangle, CheckCircle2, ChevronDown } from 'lucide-react';
import RiskBadge from '../ui/RiskBadge';
import AssessmentSummary from './AssessmentSummary';
import ConditionCard from './ConditionCard';
import SourceAccordion from './SourceAccordion';
import CareActionBar from './CareActionBar';
import SpotlightCard from '../reactbits/SpotlightCard';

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
    <SpotlightCard
      spotlightColor="rgba(45, 212, 191, 0.08)"
      className="!p-0 !rounded-[14px] !bg-[var(--bg-card)] !border-[var(--border-strong)] shadow-base text-[var(--text-primary)] max-w-2xl t-panel-reveal"
    >
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="p-4 sm:p-5 space-y-4"
    >
      {/* 1. Primary Ranked Disease Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--clinical-teal)] t-badge-pop">
              <Stethoscope size={13} />
              Most Likely Condition
            </span>
            {topCondition?.recommended_care_setting && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {topCondition.recommended_care_setting}
              </span>
            )}
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {topCondition?.name || 'Clinical Assessment'}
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

      {/* 2. Compact Symptoms Strip */}
      <AssessmentSummary symptomFacts={symptomFacts} caseSummary={case_summary} />

      {/* 3. Simple Next Steps */}
      {recommended_actions.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-[var(--clinical-teal)]" />
            Recommended Next Steps
          </span>
          <ul className="space-y-1.5 pl-1">
            {recommended_actions.slice(0, 3).map((act, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-[var(--text-primary)] flex items-start gap-2 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--clinical-teal)] mt-2 shrink-0" />
                <span>{act.action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 4. Urgent Warning Signs (Compact) */}
      {warning_signs.length > 0 && (
        <div className="rounded-lg bg-[#DD6B20]/10 border border-[#DD6B20]/30 p-3 space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DD6B20] flex items-center gap-1.5">
            <AlertTriangle size={13} />
            Seek Urgent Care If
          </span>
          <p className="text-xs text-[#14313A] leading-relaxed">
            {warning_signs.slice(0, 3).join(' • ')}
          </p>
        </div>
      )}

      {/* 5. Other Differential Possibilities (Collapsed by Default for Readability) */}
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

      {/* 6. Ayurvedic Guidance (if user clicked Explore Ayurvedic Guidance) */}
      {ayurvedicGuidance && (
        <div className="rounded-lg bg-[#E6F4F1] border border-[#D8E6E8] p-3.5 space-y-1.5 text-xs t-panel-reveal">
          <span className="font-semibold text-[#0E7C86]">
            🌿 Ayurvedic Care — {ayurvedicGuidance.condition_name}
          </span>
          {ayurvedicGuidance.dietary_and_lifestyle_care?.length > 0 && (
            <p className="text-[#14313A]">
              <strong>Diet:</strong> {ayurvedicGuidance.dietary_and_lifestyle_care.slice(0, 2).join(' • ')}
            </p>
          )}
          {ayurvedicGuidance.traditional_herbal_wellness?.length > 0 && (
            <p className="text-[#14313A]">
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
    </SpotlightCard>
  );
};

export default AssessmentCard;
