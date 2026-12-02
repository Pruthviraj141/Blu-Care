import React from 'react';
import { motion } from 'motion/react';
import { Activity, ShieldCheck, Thermometer } from 'lucide-react';

const AssessmentSummary = ({ symptomFacts = {}, caseSummary = '' }) => {
  const symptomsObj = symptomFacts?.symptoms || {};
  const deniedList = symptomFacts?.denied_symptoms || [];

  const presentSymptoms = Object.entries(symptomsObj).filter(
    ([, data]) => data?.status === 'present' || (!data?.status && data?.name)
  );

  const hasAnyData = presentSymptoms.length > 0 || deniedList.length > 0 || caseSummary;
  if (!hasAnyData) return null;

  return (
    <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5 space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
        <Activity size={14} className="text-[var(--clinical-teal)] shrink-0" />
        <span>Reported Symptoms</span>
      </div>

      {caseSummary && (
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-primary)]">
          {caseSummary}
        </p>
      )}

      {presentSymptoms.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {presentSymptoms.map(([key, data], idx) => {
            const name = data?.name || key;
            const duration = data?.duration ? `${data.duration}` : null;
            const severity = data?.severity ? `${data.severity}` : null;
            const temp = data?.measured_value || null;
            const details = [temp, severity, duration].filter(Boolean).join(' · ');

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              >
                {temp ? (
                  <Thermometer size={12} className="text-[var(--severity-urgent)] shrink-0" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--clinical-teal)] shrink-0" />
                )}
                <span className="font-medium capitalize">{name}</span>
                {details && (
                  <span className="text-[11px] text-[var(--text-muted)] font-mono">
                    ({details})
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {deniedList.length > 0 && (
        <div className="pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <ShieldCheck size={12} className="text-[var(--severity-routine)] shrink-0" />
            <span className="font-medium uppercase tracking-wider">Ruled Out:</span>
            <span className="text-[var(--text-secondary)] capitalize">
              {deniedList
                .map((d) => (typeof d === 'string' ? d : d?.name || d?.symptom || ''))
                .filter(Boolean)
                .join(', ')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentSummary;
