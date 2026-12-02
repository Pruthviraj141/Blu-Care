import React from 'react';
import { Leaf, Building2, Loader2 } from 'lucide-react';

const CareActionBar = ({
  actions = [],
  onExecuteAction,
  isLoading = false,
  activeActionId = null,
}) => {
  if (!actions || actions.length === 0) return null;

  const handleClick = (actionId, conditionId) => {
    if (isLoading) return;
    if (typeof onExecuteAction === 'function') {
      onExecuteAction(actionId, conditionId);
    }
  };

  return (
    <div className="pt-3 border-t border-[#D8E6E8] space-y-2">
      <div className="text-[11px] font-semibold text-[#526D75] uppercase tracking-wider">
        Next Recommended Care Steps
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {actions.map((act) => {
          const isAyu = act.id === 'GET_AYURVEDIC_GUIDANCE';
          const isCurrentLoading = isLoading && activeActionId === act.id;

          return (
            <button
              key={act.id}
              type="button"
              disabled={isLoading}
              onClick={() => handleClick(act.id, act.condition_id)}
              className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-[8px] text-xs font-medium cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
                isAyu
                  ? 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  : 'bg-[#0E7C86] hover:bg-[#0A5C64] text-white border border-[#0E7C86] shadow-xs'
              }`}
            >
              {isCurrentLoading ? (
                <Loader2 size={14} className="animate-spin shrink-0" />
              ) : isAyu ? (
                <Leaf size={14} className="shrink-0 text-[#0E7C86]" />
              ) : (
                <Building2 size={14} className="shrink-0 text-white" />
              )}
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CareActionBar;
