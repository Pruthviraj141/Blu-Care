// src/components/ui/RiskBadge.jsx
import React from 'react';
import { cn } from '../../utils/cn';

const RiskBadge = ({ level = 'not_assessed', confidence, className = '' }) => {
  const normalizedLevel = (level || 'not_assessed').toLowerCase();
  if (
    normalizedLevel === 'not_assessed' ||
    normalizedLevel === 'low' ||
    normalizedLevel === 'routine' ||
    normalizedLevel === 'self_care'
  ) {
    return null;
  }

  const config = {
    medium: {
      bg: 'bg-[var(--severity-urgent)]/12',
      border: 'border-[var(--severity-urgent)]/30',
      text: 'text-[var(--severity-urgent)]',
      label: 'Prompt Evaluation',
      dot: 'bg-[var(--severity-urgent)]',
    },
    urgent: {
      bg: 'bg-[var(--severity-urgent)]/12',
      border: 'border-[var(--severity-urgent)]/30',
      text: 'text-[var(--severity-urgent)]',
      label: 'Urgent · Within 24h',
      dot: 'bg-[var(--severity-urgent)]',
    },
    high: {
      bg: 'bg-[var(--severity-emergency)]/12',
      border: 'border-[var(--severity-emergency)]/30',
      text: 'text-[var(--severity-emergency)]',
      label: 'Immediate Care',
      dot: 'bg-[var(--severity-emergency)] animate-pulse',
    },
    emergency: {
      bg: 'bg-[var(--severity-emergency)]/15',
      border: 'border-[var(--severity-emergency)]/35',
      text: 'text-[var(--severity-emergency)]',
      label: 'Emergency · Dial 108',
      dot: 'bg-[var(--severity-emergency)] animate-pulse',
    },
  };

  const style = config[normalizedLevel];
  if (!style) return null;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium select-none',
        style.bg,
        style.border,
        style.text,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', style.dot)} />
      <span>{style.label}</span>
    </div>
  );
};

export default RiskBadge;
